"""Are the links of the app still alive?  python outils/liens.py
One request per address, a second between two requests to the same site, and a plain name. Three answers:
  ok       the page answers
  by hand  the site refuses robots (401, 403, 429), is closed for now (5xx), or does not want to be read by a script: open it yourself
  DEAD     404, 410 or no such site: the link must be changed. Only this one makes the command fail.
It reads the address, never what is on the page: a source whose text has changed is for a person to read again, twice a year."""
import glob, os, re, sys, time, urllib.error, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# Sites we open by hand: their terms do not want robots, or they always refuse them.
HAND = ('auchan.fr', 'lidl.fr', 'aldi.fr', 'quechoisir.org')
SKIP = ('localhost', '127.0.0.1', 'www.w3.org')


def addresses():
    found = {}
    for f in sorted(glob.glob(os.path.join(HERE, '*.js')) + glob.glob(os.path.join(HERE, '*.html')) + glob.glob(os.path.join(HERE, 'kit', '*.html')) + [os.path.join(HERE, 'README.md')]):
        s = open(f, encoding='utf8').read()
        for name, base in re.findall(r"const (\w+) = '(https?://[^']+)'", s): s = s.replace(name + " + '", "'" + base)
        for u in re.findall(r"https?://[^'\"`<>\s)]+", s):
            u = u.rstrip('.,;')
            if '${' in u or '{' in u or urllib.parse.urlsplit(u).hostname in SKIP: continue
            found.setdefault(u.split('#')[0], os.path.basename(f))
    return found


def ask(u):
    host = urllib.parse.urlsplit(u).hostname
    if any(host == h or host.endswith('.' + h) for h in HAND): return 'by hand', 'not read by a script'
    for turn in range(2):
        try:
            q = urllib.request.Request(urllib.parse.quote(u, safe=':/?&=%+,;@~()!$*'), headers={'User-Agent': 'Mozilla/5.0 (compatible; link check)', 'Accept': 'text/html,*/*'})
            with urllib.request.urlopen(q, timeout=20) as r: return 'ok', str(r.status)
        except urllib.error.HTTPError as e:
            if e.code in (404, 410): return 'DEAD', str(e.code)
            if e.code < 500 or turn: return 'by hand', str(e.code)
        except (urllib.error.URLError, OSError, ValueError) as e:
            why = str(getattr(e, 'reason', e))
            if turn: return ('DEAD' if 'getaddrinfo' in why or 'Name or service' in why or 'nodename' in why else 'by hand'), why[:80]
        time.sleep(3)


def main():
    todo = addresses(); by = {}
    for u in todo: by.setdefault(urllib.parse.urlsplit(u).hostname, []).append(u)

    def site(l):
        out = []
        for i, u in enumerate(l):
            if i: time.sleep(1)
            out.append((u, *ask(u)))
        return out
    with ThreadPoolExecutor(8) as p: res = [r for l in p.map(site, by.values()) for r in l]
    for state in ('DEAD', 'by hand'):
        for u, s, why in res:
            if s == state: print(f'{s:8} {why:22} {todo[u]:14} {u}')
            if s == state == 'DEAD' and os.environ.get('GITHUB_ACTIONS'): print(f'::error title=Dead link::{why} in {todo[u]}: {u}')
    n = {s: sum(r[1] == s for r in res) for s in ('ok', 'by hand', 'DEAD')}; print(f"{len(res)} links: {n['ok']} ok, {n['by hand']} by hand, {n['DEAD']} dead"); return n['DEAD'] > 0


if __name__ == '__main__': sys.exit(main())
