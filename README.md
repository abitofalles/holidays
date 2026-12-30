# Holidays & long weekends

Long-weekend planner at **https://abitofalles.com/holidays/** (English) and **https://abitofalles.com/brueckentage/** (German, page lives in the `brueckentage` repo and loads its code and data from here).

- No build step for the site: plain HTML, CSS and JavaScript modules.
- `data/*.json` is generated from the open [date-holidays](https://github.com/commenthol/date-holidays) dataset (CC BY-SA 4.0): `npm install && npm run data`.
- `npm test` checks the planner against hand-verified Berlin 2027 results.
- Both pages come from one template: run `python3 holidays/scripts/gen_pages.py` from the folder that holds both repos.
- Settings live only in the page address; nothing is stored on the visitor's device.

Countries (25): Germany, Austria, Switzerland, UK, US, Netherlands, Belgium, France, Spain, Italy, Poland, Ireland, Portugal, Denmark, Sweden, Norway, Luxembourg, Canada, Australia, New Zealand, India, UAE, Saudi Arabia, Turkey, Singapore. India and the UAE are hand-checked in `scripts/manual-data.mjs` (sources listed there); lunar-calendar dates that may still move are marked "tentative". Each year, add the new official lists there.
