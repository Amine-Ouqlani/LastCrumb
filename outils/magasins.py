"""The LastCrumb: makes magasins.json, the supermarkets of the towns that have a Crous place.

    python outils/magasins.py        about 10 minutes, once or twice a year is enough

A shop belongs to a town only when it stands inside the official limits of the commune.
Towns: ru.json. Limits: geo.api.gouv.fr, missing streets: Base Adresse Nationale (both Licence Ouverte). Shops: OpenStreetMap contributors (ODbL), through Overpass.
"""
import collections, csv, io, json, math, os, re, sys, tempfile, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from prix import HERE, chain, plain

UA = {'User-Agent': 'TheLastCrumb/10 (open data reader)'}
WORDS = 'leclerc|carrefour|auchan|intermarch|super u|hyper u|u express|utile|march. u|monop|franprix|lidl|aldi'
DEPTS = [f'{i:02}' for i in range(1, 96) if i != 20] + ['2A', '2B']


def read(url, data=None, wait=100):
    return json.load(urllib.request.urlopen(urllib.request.Request(url, data=data, headers=UA), timeout=wait))


def in_ring(x, y, ring):
    ok, j = False, len(ring) - 1
    for i, a in enumerate(ring):
        b = ring[j]
        if (a[1] > y) != (b[1] > y) and x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]: ok = not ok
        j = i
    return ok


def shapes(c): return [c['coordinates']] if c['type'] == 'Polygon' else c['coordinates']


def inside(lat, lon, c): return any(in_ring(lon, lat, p[0]) and not any(in_ring(lon, lat, h) for h in p[1:]) for p in shapes(c))


def box(c):
    xs, ys = [q[0] for p in shapes(c) for q in p[0]], [q[1] for p in shapes(c) for q in p[0]]
    return min(xs), max(xs), min(ys), max(ys)


def towns(points):
    def one(d):
        for t in range(4):
            try: l = read(f'https://geo.api.gouv.fr/communes?codeDepartement={d}&fields=nom,code,population,contour', wait=30); break
            except Exception: time.sleep(2)
        else: sys.exit(f'No answer for department {d}')
        out = []
        for z in l:
            a, b, c, e = box(z['contour'])
            if any(a <= lon <= b and c <= lat <= e and inside(lat, lon, z['contour']) for lat, lon in points): out.append(z)
        return out
    with ThreadPoolExecutor(5) as ex: return {z['code']: z for l in ex.map(one, DEPTS) for z in l}


def shops(codes):
    ask = f'nwr(area.a)["shop"~"^(supermarket|convenience|hypermarket|discount)$"]'
    keep = os.path.join(tempfile.gettempdir(), f'lastcrumb-shops-{codes[0]}-{time.strftime("%Y%m%d")}.json')    # a stopped run starts again where it was
    if os.path.exists(keep): return json.load(open(keep, encoding='utf8'))
    q = f'[out:json][timeout:90];area["ref:INSEE"~"^({"|".join(codes)})$"]["admin_level"="8"]->.a;({ask}["brand"~"{WORDS}",i];{ask}[!"brand"]["name"~"{WORDS}",i];);out tags center;'
    for t in range(8):
        try:
            r = read('https://overpass-api.de/api/interpreter', urllib.parse.urlencode({'data': q}).encode())
            if r.get('remark'): raise OSError(r['remark'])
            out = r['elements'], r['osm3s']['timestamp_osm_base'][:10]
            with open(keep, 'w', encoding='utf8') as f: json.dump(out, f)
            return out
        except Exception as e: print('  waiting:', str(e)[:70], flush=True); time.sleep(20 + 15 * t)
    sys.exit('Overpass does not answer: try again later. Nothing written.')


def brand(tags):
    c = chain({'osm_name': tags.get('name'), 'osm_brand': tags.get('brand')})
    s = (tags.get('name') or tags.get('brand') or '').lower()
    return c or ('lidl' if 'lidl' in s else 'aldi' if re.search(r'\baldi\b', s) else None)


NOT_A_SHOP = r'station.?(service|essence)|\bdrive\b|\brelais\b|click|pi[ée]ton'          # petrol stations and pick-up points: nobody shops there


def once(l):
    """The same shop drawn twice on the map: same name, less than 50 m apart. The one with its street is kept."""
    out = []
    for s in sorted(l, key=lambda s: s[1][:1] in ('', '~')):
        if not any(plain(s[0]) == plain(z[0]) and math.hypot(s[2] - z[2], (s[3] - z[3]) * math.cos(math.radians(s[2]))) * 111320 < 50 for z in out): out.append(s)
    return out


def near(out):
    """Half of the shops have no street in OpenStreetMap: the national address base gives the nearest one, marked « ~ » (« near… »)."""
    todo = [s for bs in out.values() for l in bs.values() for s in l if not s[1]]
    for i in range(0, len(todo), 900):
        part = todo[i:i + 900]; edge = 'lastcrumb-shops'
        text = 'n,lat,lon\n' + '\n'.join(f'{n},{s[2]},{s[3]}' for n, s in enumerate(part))
        body = f'--{edge}\r\nContent-Disposition: form-data; name="data"; filename="s.csv"\r\nContent-Type: text/csv\r\n\r\n{text}\r\n--{edge}--\r\n'.encode()
        r = urllib.request.urlopen(urllib.request.Request('https://data.geopf.fr/geocodage/reverse/csv', data=body, headers={**UA, 'Content-Type': f'multipart/form-data; boundary={edge}'}), timeout=100).read().decode('utf8')
        for z in csv.DictReader(io.StringIO(r)):
            if z.get('result_name') and z.get('result_distance') and float(z['result_distance']) < 150: part[int(z['n'])][1] = '~' + z['result_name'][:60]


def split():
    """One small file per town, and the list of towns: a phone only downloads its own. `python outils/magasins.py --split` does it without the network."""
    m = json.load(open(os.path.join(HERE, 'magasins.json'), encoding='utf8')); folder = os.path.join(HERE, 'villes'); os.makedirs(folder, exist_ok=True)
    write = lambda p, o: open(p, 'w', encoding='utf8', newline='\n').write(json.dumps(o, ensure_ascii=False, separators=(',', ':')))
    for f in set(os.listdir(folder)) - {k + '.json' for k in m['v']}: os.remove(os.path.join(folder, f))
    for k, (_, by) in m['v'].items(): write(os.path.join(folder, k + '.json'), by)
    write(os.path.join(HERE, 'villes.json'), {**{k: m[k] for k in ('source', 'licence', 'date')}, 'v': {k: n for k, (n, _) in m['v'].items()}})


def main():
    points = {(r[5], r[6]) for r in json.load(open(os.path.join(HERE, 'ru.json'), encoding='utf8'))['r'] if r[5] and 41 < r[5] < 52 and -6 < r[6] < 10}
    T = towns(points); print(len(points), 'Crous places in', len(T), 'towns', flush=True)
    order = sorted(T, key=lambda k: -T[k]['population']); groups = [order[:1], order[1:4]] + [order[i:i + 17] for i in range(4, len(order), 17)]
    out, seen, day = {k: collections.defaultdict(list) for k in order}, set(), ''
    for n, g in enumerate(groups):
        l, day = shops(g); print(n + 1, '/', len(groups), len(l), flush=True)
        for e in l:
            t, p = e.get('tags', {}), e.get('center') or e; b = brand(t)
            if not b or (e['type'], e['id']) in seen or t.get('opening_hours') == 'closed' or any(k.startswith('disused') for k in t) or re.search(NOT_A_SHOP, t.get('name') or '', re.I): continue
            k = next((k for k in g if inside(p['lat'], p['lon'], T[k]['contour'])), None)
            if not k: continue
            seen.add((e['type'], e['id']))
            street = ' '.join(filter(None, [t.get('addr:housenumber'), t.get('addr:street')])) or t.get('contact:street') or ''
            out[k][b].append([(t.get('name') or t.get('brand'))[:40], street[:60], round(p['lat'], 4), round(p['lon'], 4), *([t['addr:postcode']] if k == '75056' and t.get('addr:postcode') else [])])
        time.sleep(6)
    for by in out.values():
        for b in by: by[b] = once(by[b])
    near(out)
    v = {k: [T[k]['nom'], {b: sorted(l, key=lambda s: (s[1][:1] in ('', '~'), s[1])) for b, l in sorted(out[k].items())}] for k in sorted(order, key=lambda k: plain(T[k]['nom'])) if out[k]}
    if len(v) < 200 or len(seen) < 2500: sys.exit(f'Not written, too few shops: {len(v)} towns, {len(seen)} shops')
    with open(os.path.join(HERE, 'magasins.json'), 'w', encoding='utf8', newline='\n') as f: json.dump({'source': '© OpenStreetMap contributors, https://www.openstreetmap.org/copyright', 'licence': 'ODbL 1.0, https://opendatacommons.org/licenses/odbl/1-0/', 'date': day, 'v': v}, f, ensure_ascii=False, separators=(',', ':'))
    split()
    print(len(v), 'towns,', len(seen), 'shops, OpenStreetMap of', day)


if __name__ == '__main__': split() if '--split' in sys.argv else main()
