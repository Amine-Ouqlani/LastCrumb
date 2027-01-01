"""The LastCrumb: makes prix.json, the price file of « Où l'acheter ? ».

    python outils/prix.py            reads the nightly export of Open Prices and writes prix.json
    python outils/prix.py --list     also prints every product kept, to be read by a person

Source: Open Prices (Open Food Facts), licence ODbL, https://prices.openfoodfacts.org. Every price is one real reading,
with its shop, its day and its number. Nothing is computed, filled in or guessed: no reading, no price.
Left out: promotions (they have no end date), duplicates, readings whose receipt or shelf label contradicts the product or its size, overseas departments, prices older than 6 months.
"""
import collections, datetime, json, math, os, re, statistics, sys, unicodedata, urllib.request, zlib

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EXPORT = 'https://prices.openfoodfacts.org/data/%s.jsonl.gz'
DAYS, VEG_DAYS, TOP = 183, 92, 3

# food of the app: (unit, smallest pack, largest pack, categories (one is enough),
#     words the name must have, words the name must not have, categories that rule it out)
FOODS = {
    'pasta': ('g', 400, 1100, 'pastas|dry-pastas|durum-wheat-pasta',
        '',
        r'stuffed|farci|raviol|tortellin|fresh-pasta|frais|fraîche|gnocchi|meal|prepared|dish|lasagn|cannelloni|gluten|lentill|pois chiche|légumineuse|légume|konjac|sauce|tricolore|prot[eé]in|riz|rice|chinois|noodle|nouille|couscous|œuf|oeuf|egg|truffe|alphabet|vermicel|compl[eè]t|semi|whole|bolognais|ail\b|persil|curry|spicy|épic|sarrasin|cèpe|chanterelle|épinard|croziflette|tomat|poulet|fromage',
        'stuffed|fresh-pasta|gluten-free|legume|egg-pasta|whole|rice'),
    'rice': ('g', 400, 1100, 'rices',
        r'\briz\b|rice|basmati',
        r'meal|dish|cooked|pre-cooked|pré-?cuit|express|micro|galette|cake|boisson|drink|lait|risotto|arborio|sushi|gluant|noir|rouge|sauvage|wild|mélange|quinoa|vinaig|farine|soufflé|dessert|vermicel|nouille|noodle|pudding|complet|brown|rond|camargue|couleur|sélection|cantonais|poulet|curry|paella',
        'cooked|express|flour|cakes|drinks|noodle|risotto|brown'),
    'egg': ('pc', 6, 30, 'chicken-eggs|eggs',
        'œuf|oeuf|egg',
        r'choc|caille|quail|boiled|dur\b|durs|liquid|(?<!bleu )(?<!bleu-)blanc|surprise|mayo|kinder|omelet|fried|easter|pâques|candy|confiser|pasta|pâte',
        ''),
    'milk': ('ml', 900, 1100, 'milks|semi-skimmed-milks|uht-milks',
        'lait|milk|demi',
        'choco|soja|soy|amande|avoine|oat|plant-based|coco|flavou?red|aromat|fraise|vanille|concentr|poudre|powder|fermenté|ferment|ribot|entier|whole|écrémé 0|(?<!demi[- ])(?<!demi)(?<!1/2 )écrémé|infant|croissance|bébé|baby|sans lactose|lactose|chèvre|brebis|goat|cacao|shake|calin|âge|p.tits',
        'plant|flavou|whole-milk|goat|sheep|condensed|^powder|fermented|(?<!semi-)skimmed|lactose'),
    'tomato': ('g', 380, 440, 'canned-tomatoes|peeled-tomatoes|tomato-pulps|chopped-tomatoes|canned-peeled-tomatoes|crushed-tomatoes',
        'tomat|pulpe',
        r'sauce|concentr|coulis|passata|purée|basilic|ail\b|oignon|herbe|cerise|cherry|séch|dried|olive|cuisiné|farci|confit|soup|basil',
        'sauce|concentrate|passata|coulis'),
    'chickpeas': ('g', 235, 670, 'canned-chickpeas|canned-legumes',
        'pois.?chiche|chickpea',
        r'houmous|hummus|farine|flour|apéri|grillé|snack|sec\b|secs|dried|pasta|pâte|salad|couscous|curry|cuisin|épic|sauce|falafel|meal|chips|croustill|mélange|lentil',
        '^dried|snack|dips'),
    'beans': ('g', 235, 430, 'canned-common-beans|canned-red-beans|red-beans|canned-kidney-beans|kidney-beans|canned-legumes|canned-beans',
        'haricots? rouge|red kidney|kidney|red bean',
        r'sec\b|secs|dried|chili|chilli|meal|salad|cuisin|sauce|mélange|soup|sauge',
        '^dried'),
    'wbeans': ('g', 235, 670, 'canned-common-beans|canned-white-beans|canned-legumes|canned-beans',
        'haricots? blanc|lingot|white bean|flageolet blanc|coco',
        r'sec\b|secs|dried|sauce|tomat|graisse|cassoulet|cuisin|meal|salad|baked|saucisse|lentil|mijot',
        '^dried'),
    'clentils': ('g', 235, 430, 'canned-lentils|canned-legumes',
        'lentil',
        r'sec\b|secs|dried|vertes du puy|corail|soup|salad|cuisin|saucisse|meal|curry|dahl|dal\b|chips|pasta|pâte|carott|petit salé|lardon|moutard|micro|express|pois chiche|chickpea',
        '^dried'),
    'redlentils': ('g', 350, 1100, 'red-lentils|lentils|dried-lentils',
        'corail|red lentil|split red',
        r'canned|soup|pasta|pâte|penne|fusilli|torsad|coquill|chips|curry|dahl|dal\b|meal|cuisin|mélange|express|micro|boulgour|quinoa',
        ''),
    'tuna': ('g', 100, 220, 'canned-tunas|tunas-in-brine|tunas-in-water|tunas',
        'thon|tuna',
        'huile|oil|tomat|salad|rillette|mayo|catalan|citron|piment|sauce|pesto|steak|frais|fumé|smoked|meal|sandwich|mousse|cat|chat|marin(é|ade)|basilic|légume|miette',
        'in-oil|spread'),
    'sardine': ('g', 80, 150, 'canned-sardines|sardines',
        'sardine',
        r'rillette|mousse|tomat|piment|citron|pâté|frais|surgel|beurre|escabèche|filet|sans ar[êe]te|sans peau|aromat|chorizo|ratatouille|pissaladi|fenouil|échalote|herbes',
        'spread'),
    'cheese': ('g', 150, 520, 'grated-cheese|emmentaler|grated-emmentaler|french-emmental|grated-french-emmental|sliced-cheeses',
        'emmental|râpé|rapé|gruyère',
        r'tranche|slice|mozza|pizza|3 fromages|quatre|4 fromages|parmes|cheddar|chèvre|comté|raclette|brebis|allégé|light|végétal|vegan|sticks|gratin|pâtes|italien|coeur|cœur|portion|morceau|bloc|29 ?% mg$|croustill',
        'mozzarella|goat|sheep|cheddar|sliced'),
    'yogurt': ('g', 450, 1050, 'plain-yogurts|plain-fermented-dairy-desserts|natural-yogurts|yogurts|plain-fermented-milk-products',
        'nature|natural',
        r'sucré|vanill|fruit|brebis|chèvre|soja|soy|coco|plant-based|végétal|grec|greek|skyr|boire|miel|citron|protein|protéin|fromage blanc|petit.?suisse|bifid|sweetened|arôm|saveur|lactose|kéfir|kefir|fraise|abricot|pêche|skyr|fromage frais|perle|malo|spécialité',
        'fruit|vanilla|sweetened|soy|sheep|goat|greek|drink|flavou'),
    'bread': ('g', 400, 820, 'sliced-breads|white-breads|sandwich-breads|breads',
        'pain de mie|mie|sandwich|toast',
        'brioch|burger|hot.?dog|baguette|grillé|biscott|sans gluten|gluten|pita|wrap|lait|sans croûte|graine|céréale|seigle|suédois|polaire|croûton|bagel|panini|c[ée]r[ée]ales|complet',
        'brioche|burger|rusks|pita|whole|gluten'),
    'oats': ('g', 400, 1100, 'rolled-oats|oat-flakes|rolled-flakes|cereal-flakes',
        'avoine|oat',
        'muesli|granola|chocol|fruit|miel|boisson|drink|crunch|sachet|sucre|biscuit|son d|bran|bébé|noisette|amande|banane|protein|protéin',
        ''),
    'couscous': ('g', 450, 1100, 'couscous|durum-wheat-semolinas-for-couscous|wheat-semolinas-for-couscous|cereal-semolinas',
        'couscous',
        r'meal|dish|légume|royal|poulet|merguez|sauce|épic|précuit au|perle|complet|whole|fine pour|dessert|lait|boulette|garniture|tabou|bouillon|orge|maïs|extra fine|fine|marocain|semoule au lait',
        ''),
    'bulgur': ('g', 400, 1100, 'bulgur|bulgurs',
        'boulg|bulg',
        'quinoa|lentil|mélange|légume|meal|express|micro|cuisin|petit.épeautre|tabou',
        ''),
    'flour': ('g', 900, 1100, 'wheat-flours|flours|white-wheat-flours',
        'farine|flour',
        'complèt|sarrasin|riz|maïs|seigle|épeautre|châtaigne|gluten|pain|g[aâ]teau|levure|t ?(?:80|110|150)|type ?(?:80|110|150)|blé noir|pois|coco|avoine|lentil|pizza|brioche|crêpe',
        ''),
    'tortilla': ('g', 220, 450, 'wheat-tortillas|tortillas|flatbreads|wraps',
        'tortilla|wrap',
        'chips|maïs|corn|espagnol|omelette|oignon|potato|kit|poulet|complet|whole|céréale|sans gluten|triman-only|spinach|épinard|betterave|meal|jambon|fajita kit|mini',
        ''),
    'ham': ('g', 80, 460, 'white-hams|cooked-hams|hams|superior-cooked-ham',
        'jambon',
        r'cru\b|sec\b|serrano|parme|bayonne|dinde|poulet|volaille|turkey|chicken|dés|allumette|fumé|smoked|végétal|vegan|persillé|pâté|croque|sandwich|pizza|salad|braisé|truffe|speck|rouelle|chiffonnade|forêt|italien|herbes|tortell|pasta|coppa|délice|delice|râpé|auvergne|jambonneau|réserve|po[eê]ler',
        'cured|dried-hams|raw|turkey|chicken'),
    'mince': ('g', 250, 1050, 'ground-beef|ground-beef-steaks|ground-meats|beef-preparations|steaks',
        'steaks? hach|viande hach|haché pur|hachée? pur',
        'végétal|vegan|plant|porc|agneau|veau|volaille|dinde|poulet|bolog|sauce|boulette|kebab|burger pain|tartare|carpaccio|cheese|parmentier|egren|égrené|soja|oignon|moelleux|museau|burger',
        'poultry|pork|plant|veal'),
    'chicken': ('g', 200, 1100, 'chicken-breasts|chicken-fillets|chickens|raw-poultry|poultries|chicken-cutlets|raw-chicken-breasts',
        'filet|escalope|blanc|aiguillette',
        'pané|breaded|nugget|cordon|rôti|roti|cuit|cooked|grill|tranche|slice|jambon|charcuter|ham|dinde|turkey|canard|marin|curry|tikka|fum|citron|émincé|meal|végétal|sandwich|cuisse|aile|herb|croust|crousti|wings|plancha|sauce|cube|brochette|[eé]minc|paprika|cumin',
        'breaded|cooked|turkey|hams|cured'),
    'lardons': ('g', 150, 320, 'lardons|bacon|smoked-lardons|pork-lardons|allumettes-de-porc',
        'lardon|allumette',
        'dinde|volaille|poulet|végétal|vegan|saumon|canard|oignon|quiche|pizza|chips|flavou|bacon',
        ''),
    'sausage': ('g', 130, 900, 'sausages|french-sausages|frankfurter|strasbourg-sausages|knacks',
        'knack|strasbourg|francfort',
        r'dinde|volaille|poulet|végétal|vegan|sec\b|sèche|morteau|montbéliard|lentil|cassoulet|cocktail|apér|merguez|canard|veau|chien|meal|toulouse|choucroute|hot.?dog|fromage|bœuf|boeuf|herbe|végé|veggie',
        'chicken|turkey|dry|vegetarian'),
    'spinach': ('g', 400, 1100, 'frozen-spinachs|frozen-spinach|spinachs|chopped-spinachs|frozen-vegetables',
        'épinard|epinard|spinach',
        'crème|creme|cream|crém|canned|boîte|béch|conserve|pousse|salad|lasagn|gnocchi|ricotta|chèvre|cuisin|galette|saumon|tart',
        'canned|creamed'),
    'peas': ('g', 400, 1100, 'frozen-peas|frozen-green-peas|frozen-vegetables',
        'petits? pois|peas',
        'carott|jardin|cuisin|lardon|canned|purée|mélange',
        'canned'),
    'greenb': ('g', 400, 1100, 'frozen-green-beans|frozen-vegetables',
        'haricots? verts?|green bean',
        'cuisin|beurre|plat|poêl|mélange|persill|canned|flageolet|carott',
        'canned'),
    'mixveg': ('g', 400, 1100, 'frozen-mixed-vegetables|frozen-vegetables|vegetable-mixes|mixed-vegetables',
        'jardinière|macédoine|légumes|julienne|printani|ratatouille|poêlée|wok|brunoise',
        'canned|cuisin|crème|riz|pâtes|pomme|soup|soupe|potage|pot-au|couscous|fromage|poulet|sauce|frite|grill|galette',
        'canned'),
    'corn': ('g', 220, 460, 'canned-sweet-corn|canned-corn|sweet-corn|canned-corn-kernels|corn',
        r'maïs|mais\b|corn',
        r'pop|épi|frozen|surgel|farine|semoule|galette|chips|tortilla|salad|mexic|poivron|pâte|tortill|souff|amidon|soup|flocon|grill|\bpain\b|cracker|3 x|3x|2 x|x3|x 3',
        'frozen|popcorn|chips|flour|cob'),
    'coco': ('ml', 160, 520, 'coconut-milks|coconut-milks-for-cooking|canned-coconut-milk|coconut-milks-and-creams',
        'lait.*coco|coco.*lait|coconut milk',
        'boisson|drink|eau de|water|crème|cream|rapé|râpé|riz|amande|yaourt|dessert|huile|beurre|poudre|barre|bounty|chocolat|light|allégé',
        'drink|coconut-creams'),
    'cream': ('ml', 190, 620, 'creams|fresh-creams|liquid-creams|uht-creams|light-creams',
        r'(?:crème|creme).*(?:l[eé]g[eè]re|\b1[0-8] ?%|\b[45] ?%)|l[eé]g[eè]re.*(?:crème|creme)',
        'plant|végétal|soja|avoine|coco|riz|dessert|chantilly|fouett|glace|montée|sucr|vanill|anglaise|champignon|fromage|marron|poivre|saveur|amande|brûlée|sauce|entière épaisse d.isigny|bombe',
        'plant|whipped|dessert'),
    'butter': ('g', 200, 260, 'butters|unsalted-butters|sweet-cream-butters|semi-salted-butters',
        'beurre|butter',
        r'cacahu|peanut|allégé|tendre|léger|light|végétal|margar|sel\b|salé|cuisson|escargot|ail\b|biscuit|amande|noisette|karité|cacao|persil|tartinable|facile|citron|cru\b|crue|baratte|galette|sablé|croissant|croquant|pépite',
        '(?<!un)salted|nut|light|margarine'),
    'feta': ('g', 150, 260, 'feta|salted-cheeses|greek-cheeses|brined-cheeses',
        'feta|féta',
        'dés|cube|huile|épic|tomat|olive|light|allég|salad|grill|végétal|crème|tartin',
        ''),
    'mozza': ('g', 110, 410, 'mozzarella|fresh-mozzarella|italian-cheeses',
        'mozzarel',
        r'râp|rap[ée]|bille|mini|cerise|buff|bufala|di bufala|tranche|slice|stick|pané|pizza|burrata|light|allég|fum|cossette|tomat|pesto|cuisine|végétal|basilic',
        ''),
    'goat': ('g', 150, 320, 'goat-cheeses|goat-cheese-logs|bûche',
        'bûche|buche',
        'miel|figue|ail|herbe|mélange|vache|salad|tranche|toast|cendr|mini|légère|légere',
        ''),
    'tofu': ('g', 150, 520, 'tofu|plain-tofu|firm-tofu|natural-tofu',
        'tofu',
        r'fum|smoked|soyeux|silken|basilic|herb|marin|curry|olive|tomat|épic|galette|pané|grill|provenç|japon|amande|sésame|saucisse|burger|paprika|ail|cor[eé]|korea|nugget|sriracha|p[oô][eêë]l|cuisiné(?!r)|mexic|thaï|chili',
        ''),
    'peanut': ('g', 300, 520, 'peanut-butters',
        'cacahu|peanut|arachide',
        r'cho|reese|m&m|bar\b|biscuit|crisp|miel|noisette|poudre|cacao|tartiner',
        ''),
    'honey': ('g', 240, 1050, 'honeys|flower-honeys',
        'miel|honey',
        r'acacia|lavande|sapin|châtaign|moutarde|pain|bonbon|nougat|thym|montagne|manuka|oranger|tilleul|corse|gelée|sauge|forêt|bruyère|garrigue|tournesol|colza|vinaig|fruité|chataign',
        ''),
    'sugar': ('g', 900, 1100, 'white-sugars|sugars|granulated-sugars|beet-sugars|caster-sugar',
        'sucre|sugar',
        'vanill|glace|roux|canne|brun|complet|morceau|gélif|confitur|coco|perl|vergeoise|casson|cube|stevia|rapadura|muscovado|dés',
        ''),
    'choc': ('g', 90, 420, 'dark-chocolates|dark-chocolate-bar|baking-chocolates|cooking-chocolates',
        'noir|dessert|dark|pâtissier|patissier',
        r'lait|blanc|noisette|amande|orange|menthe|caramel|framboise|praliné|fourré|biscuit|café|fleur de sel|pointe|sésame|nougat|riz|poudre|pépite|sucres|sans sucre|ganache|truffe|mousse|glace|cerise|citron|pistache|coco|gingemb|cranberr|fruit|(?:8[5-9]|9\d|100) ?%|crêpe|mangue|quinoa|f[eè]ves|cajou|\bsel\b|dentelle|carrés',
        'milk-choc|white-choc|filled'),
    'cocoa': ('g', 200, 1100, 'cocoa-powders|cocoa-and-its-products|unsweetened-cocoa-powders',
        'cacao.*poudre|poudre.*cacao|pur cacao|van houten',
        r'instant|petit.déj|(?<!non )sucré|nesquik|banania|32 ?%|chocolaté|tablet|pâte|beurre|chocolat|tartiner|biscuit|céréal|bar\b|noisette|boisson|déjeuner|pudding|sugar',
        'spreads|bars|sweetened(?<!unsweetened)'),
    'soy': ('ml', 120, 520, 'soy-sauces',
        'soja|soy|shoyu',
        r'sucr|sushi|yakitori|teriyaki|wok|miel|sweet|tamari|ponzu|réduit|less salt|gluten|dark|épicée|allég|sans sel|caram',
        ''),
    'mustard': ('g', 180, 900, 'mustards|dijon-mustards',
        'moutard|mustard',
        r'ancienne|miel|estragon|vinaig|mayo|sauce|cassis|noix|poivre|graine|savora|figue|basilic|mi-?forte|douce|curry|provenç|pain|chips|violette|americ|améric|mi ?-?forte|gourmande|fruit|jaune|yellow|\bail\b|gourmets|en grains|condiment',
        ''),
    'powder': ('g', 30, 120, 'baking-powders|leaveners|chemical-leaveners|baking-powder-or-raising-agent|poudres-a-lever|cooking-helpers|baking-mixes',
        'levure chimique|baking powder|poudre à lever',
        'boulang|bière|malt|fraîche|sèche|gluten',
        ''),
    'raisin': ('g', 200, 520, 'raisins|dried-raisins|dried-fruits|sultanas',
        'raisin|sultan',
        'duo|choco|noix|amande|mélange|mix|muesli|cranberr|frais|jus|pain|rhum',
        ''),
    'nuts': ('g', 100, 260, 'walnut-kernels|walnuts|nuts',
        r'cerneau|noix\b(?! de)|walnut',
        'cajou|coco|pécan|pecan|macadam|brésil|bresil|mélange|mix|huile|salad|pain|chocol|caramel|fromage|saucisson|muscad|coque|miel|raisin|trio|sèches',
        ''),
    'olive': ('g', 110, 420, 'green-olives|black-olives|olives|pickled-olives',
        'olive',
        r'huile|tapenade|farci|anchois|poivron|amande|tartin|pâté|pain|épic|piment|citron|ail\b|herb|crème|chorizo|fromage|basilic|cocktail|mélange|farce|thon|kalam|(?<!tropic )(?<!trop)ap[eé]r|tajine|violette|maroc|chili|orient|provenç|persillade|all[ée]g|m[ée]diterran|sicilien',
        ''),
    'pesto': ('g', 120, 220, 'pestos|green-pestos|pestos-alla-genovese|pesto-alla-genovese',
        'pesto',
        r'rosso|rouge|tomat|ricotta|pistach|noix|poivron|pasta|pâte|poulet|pizza|gnocchi|roquette|calabr|piment|trofie|cr[ée]meux|truffe|rucola|mozzar|chili|pistac|pomodor|artichaut|limon|vegan',
        ''),
    'houmous': ('g', 150, 320, 'hummus|houmous|chickpea-spreads',
        'houmm?ous|hummus|houmos',
        'betterave|pesto|poivron|citron confit|avocat|cumin|trio|mix|chips|lentil|falafel|curry|paprika|olive|truffe|tomat|piment|courge|carott|dip|butternut|artichaut|aubergine|menthe|basilic|zaatar|épice|thym|libanais',
        ''),
    'gnocchi': ('g', 350, 1100, 'gnocchi|potato-gnocchi',
        'gnocchi',
        'farci|fromage|tomat|épinard|sauce|meal|poêler|à poêler|mozza|surgel|gorgonzol|patate douce|sarde|truffe|pesto|quinoa|lentil|crème|spinaci|ricotta',
        ''),
    'noodles': ('g', 55, 125, 'instant-noodles|noodles|dried-instant-noodles|instant-pasta',
        'nouille|noodle|yum|ramen|mama|mi goreng',
        r'cup|bowl|bol\b|pot\b|udon|soba|wok|œuf|riz|vermicel|sauté|frais|konjac|korean fire|potato|coup |hamayaki|nissin',
        'cup'),
    'ricenood': ('g', 200, 520, 'rice-noodles|rice-vermicelli|rice-pasta',
        'riz|rice',
        'instant|soup|sauce|gluten|corail|maïs|quinoa|feuille|galette|gnocchi|konjac',
        ''),
    'polenta': ('g', 400, 1100, 'polenta|corn-semolinas|corn-meals',
        'polenta|semoule de maïs',
        'précuit au|frite|fromage|galet|tranche|cuisin',
        ''),
    'shrimp': ('g', 100, 1050, 'shrimps|frozen-shrimps|cooked-shrimps|peeled-shrimps|prawns',
        '(?:crevette|shrimp).*(?:cuit|cooked)|cuite?s?.*crevette',
        r'beignet|pané|tempura|sauce|nouille|ravioli|gyoza|ail|salad|chips|brochette|rillette|marin|crust|entière|grise|meal|riz|samou|nem|curry|cocktail|torpedo|entiere|brochette|plateau|roses|\bcrue?s?\b|\braw\b',
        'breaded'),
    'fish': ('g', 350, 1050, 'frozen-fishes|frozen-white-fishes|white-fishes|colins|frozen-fish-fillets|pollock|pollocks|pollock-fillets|cod-fillets|frozen-cods',
        'colin|merlu|cabillaud|lieu|hoki|filets? de',
        r'pané|breaded|meuni|beurre|citron|sauce|saumon|thon|crumble|bordel|bâtonnet|fumé|panure|gratin|brandade|sardine|hareng|maquereau|poulet|dinde|soupe|provenç|cuisin|croust|truite|basquaise|provenc',
        'breaded|salmon|smoked|canned'),
    'salmon': ('g', 200, 1050, 'frozen-salmons|salmons|salmon-fillets|frozen-salmon-fillets',
        'saumon',
        r'fum|smoked|gravlax|rillette|sauce|sushi|tartare|carpaccio|tarte|pané|meal|burger|terrine|boulette|pâte|lasagn|croust|aneth|citron|canned|brochette|mousse|gratin|quiche|cuisin|rose|sockeye|sauvage|pea\b|k[eé]ta',
        'smoked|canned|breaded'),
    'mackerel': ('g', 100, 200, 'canned-mackerels|mackerels|mackerel-fillets',
        'maquereau.*moutard|moutard.*maquereau',
        r'rillette|fum|frais|mousse|sel\b|grill|salad|thaï|escab|piment|sauce',
        ''),
}
# One can is one can: the weight on it is sometimes net, sometimes drained. From 500 g, it is a double one.
CANS = {'tomato', 'chickpeas', 'beans', 'wbeans', 'clentils', 'corn'}
NEVER = r'prepared-rice|sandwich|baby|pet-food|pizza|salads'
MEAL, MEAL_OK = r'^meals$|meat-substitutes|analogues', {'pasta', 'rice', 'couscous', 'bulgur', 'houmous', 'gnocchi', 'noodles', 'tofu', 'wbeans', 'clentils', 'chickpeas', 'fish'}   # shelf staples often carry these tags
# Loose fruit and vegetables: too few readings to compare the chains, so only a range for France. [tags, unit]
VEG = {
    'onion': ('yellow-onions onions', 'kg'), 'carrot': ('carrots', 'kg'), 'potato': ('potatoes agata-potatoes bintje-potatoes amandine-potatoes', 'kg'), 'courgette': ('zucchini fresh-zucchini', 'kg'),
    'ftomato': ('tomatoes round-tomatoes vine-tomatoes', 'kg'), 'banana': ('bananas cavendish-bananas', 'kg'),
    'apple': ('apples golden-delicious-apples gala-apples granny-smith-apples', 'kg'), 'leek': ('leeks', 'kg'), 'aubergine': ('aubergines', 'kg'),
    'pepper': ('red-bell-peppers green-sweet-peppers peppers sweet-peppers green-bell-peppers', 'kg'), 'sweetpot': ('sweet-potatoes', 'kg'),
    'mushroom': ('mushrooms champignon-mushrooms button-mushrooms', 'kg'), 'pumpkin': ('pumpkins red-kuri-squash butternut-squashes', 'kg'),
    'cucumber': ('cucumbers', 'pc'), 'avocado': ('avocados hass-avocados', 'pc'), 'salad': ('lettuces leaf-salads batavia-lettuces', 'pc'), 'lemon': ('lemons', 'kg'), 'garlic': ('garlic garlics', 'kg'),
}


GROUP = r'leclerc|carrefour|auchan|intermarch|monop|franprix|lidl|aldi|\bu\b|\butile\b'


def chain(place):
    """The shop's chain. Small city-centre shops are apart, and so are the supermarkets of Auchan: the same products cost more there.
    The name on the front decides: a « Spar » or an « Intermarché » registered under another brand does not get the prices of that brand."""
    name, brand = (place.get('osm_name') or '').lower(), (place.get('osm_brand') or '').lower()
    if name and not re.search(GROUP, name): return None
    s = f'{name} {brand}' if not name or set(re.findall(GROUP, name)) & set(re.findall(GROUP, brand)) else name
    if 'leclerc' in s: return 'leclerc'
    if 'carrefour' in s: return 'carcity' if re.search(r'city|express|contact|montagne', s) else 'carrefour'
    if 'auchan' in s: return 'auchansup' if re.search(r'superma|pi[ée]ton|my auchan', s) else 'auchan'
    if re.search(r'\bu express|\butile\b', s): return 'uexpress'
    if re.search(r'\b(super|hyper|marché|marche) u\b', s): return 'u'
    if 'intermarch' in s: return 'interexp' if 'express' in s else 'inter'
    if 'monop' in s: return 'monoprix'
    if 'franprix' in s: return 'franprix'


def rows(name):
    """One line of the export at a time, without writing the export to the disk."""
    r = urllib.request.urlopen(urllib.request.Request(EXPORT % name, headers={'User-Agent': 'TheLastCrumb/10 (open data reader)'}), timeout=90)
    z, rest = zlib.decompressobj(31), b''
    while chunk := r.read(1 << 18):
        *lines, rest = (rest + z.decompress(chunk)).split(b'\n')
        yield from (json.loads(l) for l in lines if l)
    if rest.strip(): yield json.loads(rest)


def pack(p, unit):
    """Size of the pack in the unit of the food. Eggs: the number written on the box."""
    if unit == 'pc':
        m = re.search(r'\b(6|10|12|15|18|20|24|30)\b\s*(?:œufs?|oeufs?|eggs?|unit|pcs?|pi[eè]ces?|$|x\b|gros|moyen)|\bx\s?(6|10|12|15|18|20|24|30)\b', f"{p.get('quantity') or ''} {p.get('product_name') or ''}", re.I)
        n = re.search(r'\b(\d{1,2}) (?:(?:tr[eè]s )?gros |moyens |petits )?(?:œufs|oeufs|eggs)\b', p.get('product_name') or '', re.I)      # « 4 gros œufs » in a box of 6: we do not know
        return m and (not n or n[1] == (m[1] or m[2])) and int(m[1] or m[2])
    q, u = p.get('product_quantity'), (p.get('product_quantity_unit') or '').lower()
    return float(q) if q and u in ('g', 'ml') else None


def foods_of(p):
    name, tags = (p.get('product_name') or '').lower(), {c.split(':')[-1] for c in p.get('categories_tags') or []}
    for k, (unit, low, high, want, must, no, out) in FOODS.items():
        if tags & set(want.split('|')) and re.search(must, name) and not re.search(no, name) and not any(re.search(NEVER, c) or k not in MEAL_OK and re.search(MEAL, c) or out and re.search(out, c) for c in tags):
            q = pack(p, unit)
            if q and low <= q <= high: yield k, q


def denied(o, p, k, q):
    """The words on the receipt or on the shelf say it is another product, another size, or a markdown."""
    t = (o['product_name'] or '').lower().replace(',', '.')
    if re.search(FOODS[k][5], t) or re.search(r'anti.?gaspi', t): return True
    if k in CANS | {'tuna', 'sardine', 'mackerel', 'olive'} or FOODS[k][0] == 'pc': return False       # net or drained weight
    for s in (t, (p['product_name'] or '').lower().replace(',', '.')):
        s = re.sub(r'(\d+ ?(?:g|ml|cl)) ?x ?(\d+)\b', r'\2x\1', s)
        l = [int(n or 1) * float(w) * {'kg': 1000, 'l': 1000, 'litre': 1000, 'cl': 10}.get(u, 1) for n, w, u in re.findall(r'(?:(\d+) ?(?:x|(?:tablettes|sachets)[^\d]{0,12}) ?)?(\d+(?:\.\d+)?) ?(kg|gr?|litre|l|cl|ml)\b', s)]
        if l and not any(abs(v - q) <= .12 * q for v in l): return True
    return False


def odd(v, l):
    """The same bar code at less than 60 % of its usual price, or more than 170 %: another pack was read under this code. Three readings at least to say so."""
    return len(l) > 2 and not .6 < v / statistics.median(l) < 1.7


def gaps(seen):
    """How much more the same products cost, chain by chain. Same bar code only, medians only: {chain: [% above the cheapest, products]}"""
    P = {c: {e: math.log(statistics.median(v)) for e, v in by.items()} for c, by in seen.items() if len(by) > 1}
    E = sorted({e for by in P.values() for e in by})
    f = dict.fromkeys(E, 0.0)
    for _ in range(60):
        g = collections.defaultdict(list)
        for by in P.values():
            for e in by: g[e].append(by[e] - statistics.median(by[o] - f[o] for o in by if o != e))
        f = {e: statistics.median(g[e]) for e in E}
        low = min(f.values()); f = {e: v - low for e, v in f.items()}
    return {e: [round((math.exp(f[e]) - 1) * 100), len(g[e])] for e in sorted(E, key=f.get)}


def trend(l, today):
    """Dearer or cheaper than last winter? l: {(product, chain): [(day, price)]}. The same bar code in the same chain, read in the last three months
    and read 8 to 16 months ago. The middle of these changes, in %, and how many products say it. Fewer than five: nothing is said."""
    day = lambda n: (today - datetime.timedelta(n)).isoformat(); out = []
    for v in l.values():
        new, old = [p for d, p in v if d >= day(92)], [p for d, p in v if day(490) <= d <= day(240)]
        if new and old: out.append(statistics.median(new) / statistics.median(old))
    return [round((statistics.median(out) - 1) * 100), len(out)] if len(out) >= 5 else None


plain = lambda s: re.sub(r'[^a-z]+', ' ', unicodedata.normalize('NFD', s or '').encode('ascii', 'ignore').decode().lower()).strip()


def tidy(p):
    """Name and brand as a person would write them: no stars, no words in capitals."""
    low = lambda s: re.sub(r'\b[A-ZÀ-Þ]{4,}\b', lambda m: m[0].lower(), re.sub(r'\s+', ' ', re.sub(r'(?<=[A-ZÀ-Þ]{3})(?=[A-ZÀ-Þ][a-zà-ÿ]{3})', ' ', re.sub(r'[\\*\ufffd]', ' ', s or '')))).strip()
    name, brand = low(p.get('product_name')), re.sub(r'\b[a-zà-ÿ]', lambda m: m[0].upper(), low((p.get('brands') or '').split(',')[0]), count=1)
    if len(re.findall(r'\b[A-ZÀ-Þ]{4,}\b', p.get('product_name') or '')) > 1: name = re.sub(r'\b(À|AU|AUX|DE|DES|DU|EN|ET|LA|LE|LES|SUR)\b', lambda m: m[0].lower(), name)
    name = re.sub(r'(?<=\w)(?:[\s,-]+(?:paquet|pot|sachet|bo[iî]te|étui|bocal|poche|flacon|doseur))?(?: de)?[\s,-]+\d+ ?(?:gr?|kg|ml|cl|l)$', '', name, flags=re.I)                 # its size is shown next to it
    name = re.sub(r'\s+(?:bt|btl|bk|brk)\b\.?', '', re.sub(r'\buht\b', 'UHT', re.sub(r'\b(demi|1/2)[ -]?ecreme\b', r'\1 écrémé', name, flags=re.I), flags=re.I), flags=re.I)          # short words of the receipt
    name = name[:1].upper() + name[1:]
    return (name if not brand or plain(brand) in plain(name) else f'{name}, {brand}')[:60].rstrip(' ,-(')


def dept(code): return '20' if code[:2] in ('2A', '2B') else code[:2]


def where(l):
    """Town name and department: two towns can have the same name."""
    return plain(re.sub(r'\d.*', '', l.get('osm_address_city') or '')), dept(l.get('osm_address_postcode') or '')


def main():
    today = datetime.date.today(); since = (today - datetime.timedelta(DAYS)).isoformat(); recent = (today - datetime.timedelta(VEG_DAYS)).isoformat()
    place = {l['id']: l for l in rows('locations') if l.get('osm_address_country_code') == 'FR' and (l.get('osm_address_postcode') or '')[:2] not in ('97', '98')}
    full = [o for o in rows('prices') if o['location_id'] in place and (o['date'] or '') <= today.isoformat() and o['currency'] == 'EUR' and not o['price_is_discounted'] and not o['duplicate_of'] and float(o['price']) > 0]
    code = collections.defaultdict(list)                                                  # what each product usually costs, all years
    for o in full: code[o['product_id']].append(float(o['price']))
    price = [o for o in full if since <= (o['date'] or '')]
    need = {o['product_id'] for o in price}
    product = {p['id']: p for p in rows('products') if p['id'] in need}
    try: towns = {(plain(t[0]), dept(code)): code for code, t in json.load(open(os.path.join(HERE, 'magasins.json'), encoding='utf8'))['v'].items()}
    except FileNotFoundError: towns = {}

    seen, reads, memo = collections.defaultdict(lambda: collections.defaultdict(list)), collections.defaultdict(lambda: collections.defaultdict(lambda: collections.defaultdict(list))), {}
    for o in price:
        l = place[o['location_id']]; e = chain(l); p = product.get(o['product_id'])
        if o['type'] != 'PRODUCT' or not e or not p: continue
        if p.get('source') == 'off' and o['product_code']: seen[o['product_code']][e].append(float(o['price']))
        if p['id'] not in memo: memo[p['id']] = list(foods_of(p))
        for k, q in memo[p['id']]:
            if not denied(o, p, k, q): reads[k][e][(p['id'], q)].append((o['date'], o['id'], float(o['price']), l.get('osm_address_city') or '', where(l)))
    chains = {e: v for e, v in gaps(seen).items() if v[1] >= 150}                    # too few common products: the chain is not ranked

    foods, shown = {}, []
    for k, by in reads.items():
        per = (lambda v, q: v / (800 if q >= 500 else 400)) if k in CANS else (lambda v, q: v / q)
        each = [per(r[2], q) for c in by.values() for (_, q), l in c.items() for r in l]
        mid = statistics.median(each); kept = {}
        for e, prods in by.items():
            l = []
            for (pid, q), r in prods.items():
                d, i, v, city, _ = max(r)                                             # the latest reading, as it is
                fair = lambda v: .2 * mid < per(v, q) < 4 * mid
                if not fair(v) or odd(v, code[pid]): continue                         # one piece, a pack of six read as one, a typing mistake
                here = {}
                for z in sorted(r):
                    if (c := towns.get(z[4])) and fair(z[2]) and not odd(z[2], code[pid]): here[c] = [z[2], z[0], z[1]]
                l.append((per(v, q), [tidy(product[pid]), int(q) if q == int(q) else q, v, city, d, i, here]))
            if l and e in chains: kept[e] = sorted(l, key=lambda z: (z[0], z[1][5]))[:TOP]
        # A chain where only a much dearer kind was seen is not compared: it would look expensive for no reason.
        # « Much dearer » is measured against the second cheapest chain, or the one in the middle, so that a few very cheap packs do not empty the list.
        level = {e: l[0][0] / (1 + chains.get(e, [0])[0] / 100) for e, l in kept.items()}
        second = (sorted(level.values()) + [0, 0])[1] or max(level.values(), default=0)
        most = max(1.8 * second, 1.5 * statistics.median(level.values())) if level else 0
        kept = {e: l for e, l in kept.items() if level[e] <= most}
        if kept: foods[k] = [FOODS[k][0], {e: [z[1] for z in kept[e]] for e in chains if e in kept}]
        shown += [(k, e, z) for e in kept for z in kept[e]]

    moves = collections.defaultdict(lambda: collections.defaultdict(list))                # a year of readings of the products kept above
    for o in full:
        e, p = chain(place[o['location_id']]), product.get(o['product_id'])
        if o['type'] != 'PRODUCT' or not e or not p or odd(float(o['price']), code[p['id']]): continue
        for k, q in memo.get(p['id'], []):
            if k in foods and not denied(o, p, k, q): moves[k][p['id'], e].append((o['date'] or '', float(o['price'])))
    move = {k: z for k in FOODS if k in foods and (z := trend(moves[k], today))}

    veg = {}
    for k, (tags, unit) in VEG.items():
        t = set(tags.split())
        v = sorted((float(o['price']), o['date']) for o in price if o['type'] == 'CATEGORY' and o['date'] >= recent and (o['category_tag'] or '').split(':')[-1] in t
                   and o['price_per'] == {'kg': 'KILOGRAM', 'pc': 'UNIT'}[unit] and not any('organic' in z for z in o['labels_tags'] or []))
        if len(v) >= 5: veg[k] = [unit, v[len(v) // 4][0], v[(3 * len(v)) // 4][0], len(v), max(z[1] for z in v)]

    # A broken export must never replace a good file.
    if len(foods) < 25 or not {'leclerc', 'carrefour', 'auchan', 'u', 'inter'} <= set(chains) or any(g > 90 for g, _ in chains.values()):
        sys.exit(f'Not written, the export looks wrong: {len(foods)} foods, {chains}')
    out = {'source': 'Open Prices, Open Food Facts, https://prices.openfoodfacts.org', 'licence': 'ODbL 1.0, https://opendatacommons.org/licenses/odbl/1-0/', 'date': max(o['date'] for o in price), 'since': since, 'chains': chains, 'foods': {k: foods[k] for k in FOODS if k in foods}, 'veg': veg, 'trend': move}
    with open(os.path.join(HERE, 'prix.json'), 'w', encoding='utf8', newline='\n') as f: json.dump(out, f, ensure_ascii=False, separators=(',', ':'))
    print(f'{len(price)} prices read, {len(foods)} foods, {len(shown)} products, {len(veg)} vegetables and fruit, {len(move)} trends, until {out["date"]}\n{chains}')
    if '--list' in sys.argv:
        for k, e, (u, z) in shown: print(f'{k:11}{e:10}{u * (1 if FOODS[k][0] == "pc" else 1000):7.2f}  {z[2]:6.2f} € {z[1]:>5} {z[0]}  {z[3]} {z[4]}{" +" + str(len(z[6])) if z[6] else ""}')
        for k, v in veg.items(): print(k, v)


if __name__ == '__main__': main()
