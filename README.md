# The LastCrumb – pocket web guide

*Cook smart. Waste zero. Feed each other.*


A static PWA for students, in **French and English** (it follows the phone's language; FR/EN switch at the top). No server, no account, no tracking, works offline. About 710 KB of files, about 280 KB once compressed.

| Tab | What it does |
|---|---|
| **Ce soir / Today** | The open fridge shows what to finish first. When it is empty, it asks what you have: tap 2 or 3 foods, three recipes appear just below. « J'ai cuisiné » starts a countdown (put leftovers away within 2 hours), one per dish, then the leftovers land in the fridge by themselves. « Mangé » and « Jeté » can be undone for 8 seconds. Quick « Encore bon ? » search |
| **Cuisiner / Cook** | 190 recipes from 30 countries. « Tu as quoi ? »: the recipes that use the most of it first, with what is missing; never an empty answer. Filters: equipment (hob, microwave, nothing), time, vegetarian, vegan, no pork, favourites. Eight collections (end of the month, night before an exam, protein, fibre, to take away…). Portions for 1 to 4, step-by-step mode with amounts and timers that survive closing the page, « Prévoir mes dîners » (3, 5 or 7 evenings that finish opened cans) |
| **Shopping list** (`#/cook/list`) | One list with amounts, by shelf, opened from a button in the header on every page while it is not empty |
| **Cuisiner en avance / Cook ahead** (`#/cook/prep`) | Meal prep: 5 lunches, or lunches and dinners, in one or two cooking sessions. Every box has a day, and never passes the 48 hours or 3 days limit; past that it must go in a ★★★★ freezer. The countdown starts with the first dish cooked, a dish that is not cooked has no box yet, then each box is tracked, with « take it out tonight » on the home page |
| **What's inside** | Energy, protein, carbohydrates, fat, fibre and allergens of each recipe, ingredient by ingredient, and a searchable table (`#/cook/food`). Calories can be hidden everywhere |
| **Passport** (`#/cook/world`) | A country is stamped when one of its dishes is cooked to the last step |
| **Frigo / Fridge** | What needs eating first, with eaten / thrown away. The name picks the length of time from « Encore bon ? »; for a bought product, the date on the pack or the days after opening (the nearest wins). A name the app does not know gets no date: cooked or bought, you say. « Tu pars ? » lists what will not wait. Fridge map |
| **Bons plans / Deals** | €1 meal, 961 Crous places by name or distance, unsold food, food aid, student discounts, produce in season |
| **Plus / More** | « Journal des repas » (optional food diary), « Encore bon ? » (38 foods), « Laver ? », the project (who, why, state of the workshops and the food drive, share button), backup file, sources |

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

Prices are estimates (French supermarket, Dec 2026), from the unit prices at the top of `recipes.js`.

Lemon, mustard, soy sauce and baking powder have a price but no nutrition value: they are not in the Ciqual lines we copied. The page of the recipe says « Non compté ». A test (`COND` in `data.js`) allows this for seasonings only.

## Nutrition (`food.js`, `nutri.js`)

| Value | Source | Checked? |
|---|---|---|
| Energy, protein, carbohydrates, fat and fibre of 141 foods | ANSES, Ciqual 2025 table | **Read directly** on ciqual.anses.fr (Dec 2026) |
| Weekly and daily benchmarks (fruit and veg, pulses, wholegrains, fish, dairy, nuts, meat, cured meat, sugary drinks) | Manger Bouger, Santé publique France | **Read directly** |
| Activity levels 1.40 to 2.40 | FAO/WHO/UNU 2004, table 5.3 | **Read directly** |
| Resting energy | Mifflin-St Jeor 1990 | Abstract and secondary sources: to verify |
| Protein 0.83 g per kg a day | ANSES | Page blocked by its anti-bot check: to verify by hand |

**Our own estimates, not official figures:** grams per portion, weight of a piece, a can or a spoon, weight of dry food once cooked, what each dish contains, small and large portions, a 200 ml glass.

Choices made on purpose:

- Daily results use only the days ticked « J'ai tout noté ». A weekly minimum is judged once the week is over, with meals logged on at least 5 days. A maximum is flagged as soon as it is passed.
- Energy is a range. The app only says « probably not enough »; above the range it stays neutral. No BMI, no target weight, no weight-loss advice. Calories can be hidden.
- Low weight for the height: the app never says that energy or protein is reached, and a note points to the student health service. Under 18: no benchmarks and no calculation, only ideas. Over 59: no calculation.
- Vegetarians never get meat or fish ideas.

## Deals (`deals.js`, `ru.json`)

- Each offer shows its conditions, its source and the day it was checked. `sure: 0` shows « À vérifier ». After its `end` date, an offer disappears by itself.
- `ru.json`: CNOUS open data (Licence Ouverte 2.0), copied on 26 December 2026. Hours can change and many places close in the holidays: the page says so.
- « Autour de moi » computes distances on the phone. The position is never sent.
- Seasons: ADEME, Impact CO2, copied on 26 December 2026.
- Weekly supermarket promotions are left out: we found no reliable free source.

## Files

`app.js` (router, Check, More), `today.js` (home, countdown), `cook.js` (recipes, step-by-step, plan, list), `recipes.js` (recipes 37 and up, one line each), `portion.js` (grams, nutrition, allergens, days a recipe keeps), `nutrition.js` (what's inside), `boxes.js` (which dish on which day, with the time limits), `prep.js` (meal prep page), `world.js` (passport), `fridge.js` (tracker, map), `deals.js` (offers, Crous, seasons), `week.js` (journal, results, profile), `nutri.js` (calculation only, no page code), `food.js` (foods, dishes, upgrades), `data.js` (hygiene rules, recipes, sources), `ui.js` (helpers and all texts), `art.js` (products, drawn from the side), `dish.js` (every recipe seen from above or in its lunch box, drawn in code from a short sentence of ingredients; pictures load when they come near the screen), `sw.js` (offline), `fonts/` (Bagel Fat One and Figtree, SIL Open Font License), `relais/` (prototype for push reminders, not connected to the app).
Everything the student enters stays in the browser's `localStorage`, under keys starting with `lc.`.

## Before publishing

1. Open the « To verify » sources in a browser and check the wording.
2. Fill in `EV` (dates, places, sign-up links). An event gets its card only once its link `l` is filled; without a link it is just named under « À propos ».
3. Check every offer in `deals.js` again and update `CHECKED`.
4. Increase `VERSION` in `sw.js` every time a file changes.
