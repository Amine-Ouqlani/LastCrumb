# The LastCrumb – pocket web guide

*Cook smart. Waste zero. Feed each other.*

A static PWA for students, in **French and English** (it follows the phone's language; FR/EN switch at the top). No server, no account, no tracking, works offline. About 71 KB of files, about 25 KB once compressed by the host.

| Tab | What it does |
|---|---|
| **Vérifier / Check** | Search 31 foods (French or English words) or filter by category. Each food is a "label" with a big verdict (48 h, 3 jours, DLC…), where to store it, freezer advice, whether to wash it, and the rules with their sources |
| **Cuisiner / Cook** | Pick 2–4 ingredients, grouped by starch, protein, veg and dairy. Filters: vegetarian, 10 min max. 15 recipes, cost per portion, a balance check |
| **Mon frigo / My fridge** | A tracker for leftovers and opened products (counts down the days, stays on the phone), plus the interactive mini-fridge map |
| **Laver / Wash** | What to wash and what never to wash (raw chicken, eggs, ready-to-eat salad), with the reasons |
| **Plus / More** | Workshops, food drive, where to get help, every source with its status, about |

## Run it

From the `Ouqlani_tree` folder: `python -m http.server 8768 --directory "Side projects/lastcrumb"`, then open http://localhost:8768.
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

## Before publishing

1. Open the 4 « To verify » sources in a browser and check the wording.
2. Fill in `EV` (dates, places, sign-up links).
3. Increase `VERSION` in `sw.js` every time a file changes.
