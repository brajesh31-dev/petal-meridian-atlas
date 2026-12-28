# Petal Meridian Atlas

**An interactive field journal for flowering-season observations.**

[Open the atlas](https://brajesh31-dev.github.io/petal-meridian-atlas/) · [Methodology](docs/methodology.md) · [Accessibility](docs/accessibility.md)

![Original illustrative flowering meadow](assets/meadow.webp)

## What it does

- Compare six fictional observation sites across two sample years, with 252 deterministic sample records.
- Inspect the real calculated peak week, change in peak timing, first observed bloom above a chosen threshold, and each weekly observation.
- Explore an accessible line chart and week panel; missing weeks are not interpolated.
- Bring an observation CSV into the local browser, reject malformed or duplicate observations without losing existing records, and download the exact selected rows.

This is an independent educational concept inspired by [NASA Space Apps 2025: BloomWatch](https://www.spaceappschallenge.org/2025/challenges/bloomwatch-an-earth-observation-application-for-global-flowering-phenology/), not a hackathon submission, NASA-affiliated application, live satellite feed, or validated forecasting product.

## Quick start

```sh
python -m http.server 8000
node --test tests/*.test.mjs
```

Open localhost:8000 in a browser. No dependencies are required for runtime. The optional browser test harness uses Python Playwright; run `python tests/browser.py` after installing Chromium.

## Import schema

```csv
site,year,week,bloom
Example Plot,2025,10,12.5
Example Plot,2026,11,31
```

Use plain comma-separated values, site names containing letters, digits, spaces and hyphens, four-digit years 1900–2100, week index 1–53 and bloom percent 0–100. The site/year/week key must be unique. Limit: 2,000 rows or 300 KB. Imported data remain on the device and are explicitly labeled unverified.

## Project files

| File | Purpose |
|---|---|
| `index.html` | Responsive field journal and interactive atlas |
| `app.mjs` | Browser UI, chart, selection, imports and exports |
| `core.mjs` | Pure deterministic sample generator, validation and calculations |
| `data/sample-observations.csv` | Inspectable fictional dataset |
| `tests/` | Unit and six-configuration browser checks |
| `assets/meadow.webp` | Original illustrative artwork |

MIT code. See [NOTICE](NOTICE.md) for source and scope.
