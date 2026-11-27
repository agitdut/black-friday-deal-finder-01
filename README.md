# Deal Lantern — Black Friday Deal Finder

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/agitdut/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/agitdut/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

**Deal Lantern** is a Black Friday and Cyber Monday deal finder that only lists
deals that were actually checked: 27 real deals from Amazon, Best Buy,
Walmart, Apple and Disney+, each with its store, a link to the product at that
store, its sale price, its usual price, its discount, when the price was
checked, and the source that reported it. Every deal also carries an honest
verdict — **New low**, **Strong deal**, **Good deal** or **Routine sale** — so a
shopper can tell a true bargain from a routine markdown at a glance.

Search, filter by category, store and minimum discount, sort by biggest
discount, biggest saving or lowest price, and open any deal for its full
detail page, including the same product's price at other stores where it was
tracked. The site is static files only: it runs in any browser from `app/`
with no network request and no build step, on desktop and on a phone.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Hand it in (writes `out/` with the site, screenshots and dossier):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## How the deals were checked

Every price was read from a deals source that names the store — 9to5Mac,
Popular Science, CNN Underscored, Tom's Guide, DealNews, Mobility Digest —
on **27 November 2026, 06:30 UTC**, and is shown with that check time and its
source on the deal's card and detail page. Prices can move or sell out; the
site says so and tells the shopper to verify at the store before buying.
Nothing here is invented: a deal whose price no source showed is not listed,
and the two smallest cuts on the board (MacBook Neo, Switch 2 bundle) are
labelled **Routine sale** instead of being dressed up as bargains.

## Layout

- `main.ts` — the entrypoint: copies `app/` and `screenshots/` to the
  hand-in folder and writes `dossier.json`.
- `app/index.html` — the page shell.
- `app/style.css` — the whole design, one stylesheet.
- `app/data.js` — the 27 checked deals.
- `app/verdict.js` — the verdict labels and the deal scoring.
- `app/filters.js` — search, filter and sort.
- `app/views.js` — the list view and the deal detail view.
- `app/main.js` — the router and the wiring.
- `vendor/makefun-frontend.ts` — the kit's dossier library, unchanged.
- `screenshots/` — real renders of the site in a browser.

---

<sub>Entered on [make.fun](https://make.fun/?ref=git&utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
