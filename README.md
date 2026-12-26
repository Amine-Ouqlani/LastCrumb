# The LastCrumb – pocket web guide

*Cook smart. Waste zero. Feed each other.*

A static PWA for students, in **French and English** (it follows the phone's language; FR/EN switch at the top). No server, no account, no tracking, works offline. About 172 KB of files, about 64 KB once compressed by the host.

| Tab | What it does |
|---|---|
| **Vérifier / Check** | Search 31 foods (French or English words) or filter by category: how long it keeps, where to store it, freezer advice, whether to wash it, and the rules with their sources. A second view, « Laver ? », says what to wash and what never to wash |
| **Cuisiner / Cook** | Pick 2–4 ingredients, get matching recipes out of 21, with cost per portion. Each recipe page can add the dish to the week, put the leftovers in the fridge tracker and fill a shopping list |
| **Ma semaine / My week** | Meal journal: 79 dishes, the 21 recipes, and « Composer un plat » for anything else, in small, normal or large portions. The plate fills up by food group. « Bilan » gives up to three improvements for dishes really eaten, says which benchmarks are reached, estimates whether the student eats enough (age, height, weight, activity), and suggests twists |
| **Mon frigo / My fridge** | Interactive fridge map, and a tracker that counts down the days for leftovers and opened products, with eaten / thrown away counters |
| **Plus / More** | Workshops, food drive, where to get help, every source with its status, about |

## Run it

From the `Ouqlani_tree` folder: `python -m http.server 8768 --directory "5-projets/lastcrumb"`, then open http://localhost:8768.
The service worker does not work if you open `index.html` directly as a file.

## Where the data comes from (`data.js`)

Each safety rule (`R`) cites its source (`S`). Foods (`I`) only point to rules, so no day count is invented per food.

| Rule | Source | Checked? |
|---|---|---|
| Leftovers within 3 days; fridge within 2 h; small portions; raw-egg dishes within 24 h; fridge zones; −18 °C freezer; never refreeze; bulging cans; cleaning once a month | Santé.fr guide and Santé.fr ANSES page | **Read directly** (Dec 2026) |
| DLC = strict / DDM = quality | ANSES, DGCCRF | Confirmed through search results. The ANSES and DGCCRF pages could not be loaded automatically (bot protection) |
| Rice, pasta, soups, purées: **48 h**; reheat **above 70 °C** at the core | ANSES opinion (2013) and « Hygiène domestique » fact sheet, as **quoted by secondary sources** | **To verify** on anses.fr before publishing |
| Bacillus cereus: spores survive cooking, toxin resists reheating | ANSES Bacillus cereus page (search result) | To verify |
| Wash fruit and veg (pre-packed: unless marked ready to eat); hands, boards after raw meat; cook through > 65 °C | Santé.fr (ANSES) lavage, Santé publique France | **Read directly** |
| Don't rinse raw poultry | UFC-Que Choisir (no official French page found) | To verify |
| Eggs class A never washed | EU Regulation 589/2008 | Page didn't load: check the article |
| Freezer stars ★ −6 °C, ★★ −12 °C, ★★★ −18 °C, ★★★★ can freeze fresh food | UFC-Que Choisir (not an official body) | Consistent across several sources |

**Not covered on purpose:** day counts for raw products (the label decides), mould rules, and lists of foods to avoid when pregnant. Add them only from an official page.

Prices are estimates (French supermarket, Dec 2026).

## Nutrition (`food.js`, `nutri.js`)

| Value | Source | Checked? |
|---|---|---|
| Energy and protein of 115 foods | ANSES, Ciqual 2025 table | **Read directly** on ciqual.anses.fr (Dec 2026) |
| Weekly and daily benchmarks (fruit and veg, pulses, wholegrains, fish, dairy, nuts, meat, cured meat, sugary drinks) | Manger Bouger, Santé publique France | **Read directly** |
| Activity levels 1.40 to 2.40 | FAO/WHO/UNU 2004, table 5.3 | **Read directly** |
| Resting energy | Mifflin-St Jeor 1990 | Abstract and secondary sources: to verify |
| Protein 0.83 g per kg a day | ANSES | Page blocked by its anti-bot check: to verify by hand |

**Our own estimates, not official figures:** grams per portion, what each dish contains, small and large portions, a 200 ml glass.

Choices made on purpose:

- Daily results use only the days ticked « J'ai tout noté ». A weekly minimum is judged once the week is over, with meals logged on at least 5 days. A maximum is flagged as soon as it is passed.
- Energy is a range. The app only says « probably not enough »; above the range it stays neutral. No BMI, no target weight, no weight-loss advice. Calories can be hidden.
- Low weight for the height: the app never says that energy or protein is reached, and a note points to the student health service. Under 18: no benchmarks and no calculation, only ideas. Over 59: no calculation.
- Vegetarians never get meat or fish ideas.

## Files

`app.js` (router, Check, Cook, Fridge, More), `week.js` (journal, results, profile), `nutri.js` (calculation only, no page code), `food.js` (foods, dishes, upgrades), `data.js` (hygiene rules, recipes, sources), `ui.js` (helpers and all texts), `art.js` (drawings), `sw.js` (offline).
Everything the student enters stays in the browser's `localStorage`, under keys starting with `lc.`.

## Before publishing

1. Open the « To verify » sources in a browser and check the wording.
2. Fill in `EV` (dates, places, sign-up links).
3. Increase `VERSION` in `sw.js` every time a file changes.
