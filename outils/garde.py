"""The LastCrumb: nobody reads the prices before they go online on Mondays. This does.

    python outils/garde.py old.json new.json

Compares the new price file with the one already online. One sign of a broken export, and it stops: the old prices stay. Normal weeks pass.
"""
import json, statistics, sys

CORE = {'leclerc', 'carrefour', 'auchan', 'u', 'inter'}


def each(f):
    """{food: {chain: [price of one gram, ml or piece]}}"""
    return {k: {c: [z[2] / z[1] for z in l] for c, l in by.items()} for k, (u, by) in f['foods'].items()}


def check(old, new):
    bad, count = [], lambda f: sum(len(l) for _, by in f['foods'].values() for l in by.values())
    if new['date'] < old['date']: bad.append(f"older than the file online: {new['date']} < {old['date']}")
    if count(new) < .75 * count(old): bad.append(f'a quarter of the products gone: {count(old)} -> {count(new)}')
    gone = set(old['foods']) - set(new['foods'])
    if len(gone) > 4: bad.append(f'{len(gone)} foods gone: {", ".join(sorted(gone))}')
    if lost := CORE - set(new['chains']): bad.append(f'chains gone: {", ".join(sorted(lost))}')
    for c, (gap, _) in new['chains'].items():
        if c in old['chains'] and abs(gap - old['chains'][c][0]) > 15: bad.append(f"{c}: +{old['chains'][c][0]} % -> +{gap} % in a week")
    a, b = each(old), each(new)
    for k in a.keys() & b.keys():
        if old['foods'][k][0] != new['foods'][k][0]: bad.append(f'{k}: another unit'); continue
        both = a[k].keys() & b[k].keys(); v = [statistics.median(b[k][c]) / statistics.median(a[k][c]) for c in both]
        if len(v) > 2 and not 1 / 1.5 < statistics.median(v) < 1.5: bad.append(f'{k}: price × {statistics.median(v):.2f} in a week')
        # Same reading, same number: its price can never change by itself.
        was = {z[5]: z[2] for l in old['foods'][k][1].values() for z in l}
        for l in new['foods'][k][1].values():
            for z in l:
                if z[5] in was and was[z[5]] and not .5 < z[2] / was[z[5]] < 2: bad.append(f'{k}, reading {z[5]}: {was[z[5]]} -> {z[2]}')
    for k in old['veg'].keys() & new['veg'].keys():
        if not .4 < new['veg'][k][1] / old['veg'][k][1] < 2.5: bad.append(f"{k}: {old['veg'][k][1]} -> {new['veg'][k][1]} a {new['veg'][k][0]}")
    return bad


if __name__ == '__main__':
    bad = check(*(json.load(open(p, encoding='utf8')) for p in sys.argv[1:3]))
    print('\n'.join(['The new prices are refused, the old ones stay online:', *bad]) if bad else 'The new prices look right.'); sys.exit(1 if bad else 0)
