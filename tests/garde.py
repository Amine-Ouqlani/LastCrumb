"""Le garde-fou des prix, avec de faux fichiers abîmés : python tests/garde.py"""
import copy, json, os, sys
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); sys.path.insert(0, os.path.join(R, 'outils')); sys.dont_write_bytecode = True
import datetime, garde, prix
old = json.load(open(os.path.join(R, 'prix.json'), encoding='utf8'))


def broken(f): n = copy.deepcopy(old); f(n); return garde.check(old, n)
def times(k, x, n):
    for l in n['foods'][k][1].values():
        for z in l: z[2] = round(z[2] * x, 2); z[5] += 9_000_000          # other readings, twice as dear
def half(n):
    for _, by in n['foods'].values():
        for c in list(by)[::2]: del by[c]
def one(n): next(iter(n['foods']['rice'][1].values()))[0][2] *= 3


assert broken(lambda n: None) == []
assert broken(lambda n: times('rice', 1.12, n)) == []                       # 12 % in a week: it happens
for what, f in {'prix doublé': lambda n: times('rice', 2, n), 'prix divisé': lambda n: times('milk', .4, n), 'la moitié des produits': half, 'un relevé changé': one, 'aliments disparus': lambda n: [n['foods'].pop(k) for k in list(n['foods'])[:8]],
                'une enseigne disparue': lambda n: n['chains'].pop('leclerc'), 'fichier plus ancien': lambda n: n.update(date='2020-01-01'), 'classement bouleversé': lambda n: n['chains']['u'].__setitem__(0, 60), 'légume': lambda n: n['veg']['onion'].__setitem__(1, 20)}.items(): assert broken(f), what
T = datetime.date(2027, 1, 1)
l = {(i, 'u'): [('2026-01-10', 2.0), ('2026-12-01', 2.1)] for i in range(5)}
assert prix.trend(l, T) == [5, 5] and prix.trend(dict(list(l.items())[:4]), T) is None and prix.trend({i: [('2026-12-01', 2)] for i in range(9)}, T) is None
print('GARDE OK')
