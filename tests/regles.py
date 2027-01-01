"""Règles de outils/prix.py, sans réseau : python tests/regles.py"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'outils')); sys.dont_write_bytecode = True
import prix
d = lambda k, q, txt, name='X': prix.denied({'product_name': txt}, {'product_name': name}, k, q)
for k, q, txt, want in [('shrimp', 200, 'CREVETTES CRUES 200G', True), ('shrimp', 200, 'CREVETTES CUITES 200G', False), ('bread', 500, "E D'OR P MIE LGUE CONS 280G", True), ('bread', 280, 'P MIE 280G', False), ('bread', 500, None, False),
                        ('flour', 1000, 'FARINE T150 1KG', True), ('cheese', 200, 'EMMENTAL 4X50G', False), ('cheese', 500, 'EMMENTAL 4X50G', True), ('milk', 1000, 'LAIT 1L', False), ('ham', 160, 'JAMBON ANTIGASPI', True)]:
    if k not in prix.FOODS: print('clé absente', k, [z for z in prix.FOODS if z[:3] == k[:3]]); continue
    assert d(k, q, txt) is want, (k, q, txt)
assert prix.odd(3.14, [5.58, 5.58, 5.49, 5.45, 2, 3.14]) and not prix.odd(5.45, [5.58, 5.58, 5.45]) and not prix.odd(1, [9, 1]) and prix.odd(10, [5, 5, 5])
for n, q, want in [("4 Gros Œufs", '6', None), ('6 gros œufs', '6 pcs', 6), ('Œufs frais', '12 œufs', 12), ('Œufs', '', None)]: assert (prix.pack({'product_name': n, 'quantity': q}, 'pc') or None) == want, n
for n, b, want in [('Auchan BIO lait demi ECREMEOrigine France', 'Auchan', 'Auchan BIO lait demi écrémé Origine France'), ('Lait uht 1/2 ecreme bio bt', 'Pâturages', 'Lait UHT 1/2 écrémé bio, Pâturages'), ('PÂTES COMPLÈTES DE BLÉ 500g', 'U', 'Pâtes complètes de BLÉ, U')]: assert prix.tidy({'product_name': n, 'brands': b}) == want, prix.tidy({'product_name': n, 'brands': b})
for n, b, want in [('Auchan Supermarché', 'Auchan', 'auchansup'), ('Auchan', 'Auchan', 'auchan'), ('Spar', 'Intermarché', None), ('Intermarché Express', '', 'interexp'), ('Super U', '', 'u'), ('U Express', '', 'uexpress')]: assert prix.chain({'osm_name': n, 'osm_brand': b}) == want, n
print('REGLES OK')
