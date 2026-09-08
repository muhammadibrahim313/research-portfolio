# Ibrahim Qasmi — Editorial academic portfolio

A standalone research portfolio for Muhammad Ibrahim Qasmi. This repository is separate from the existing academic website.

Source: [muhammadibrahim313/research-portfolio](https://github.com/muhammadibrahim313/research-portfolio).

Live website: [research.ibrahimqasmi.com](https://research.ibrahimqasmi.com/).

## Run

From this folder:

```sh
python3 -m http.server 4175 --bind 127.0.0.1
```

Open http://127.0.0.1:4175/ . The full collection is at `/archive.html`.

No package installation or build is required for local preview. HTML, CSS, and native JavaScript keep the site small and portable. Fonts, portrait, and CV are served locally. Font licenses are in `assets/`.

For production, run `npm run build` with Node.js 22 or newer. It checks JavaScript, JSON and local references, then copies only public files into `dist/`. See [deployment instructions](DEPLOYMENT.md).

## Content

`data.json` contains the English content of the nine existing portfolio pages. The home page curates this material; the searchable index includes all 24 projects, research and writing, 21 competition/hackathon entries, professional background, skills, and community roles. Edit the JSON to maintain the collection. The landing page's introduction and selected overview text are in `index.html`.

The public email comes from the saved original portfolio export at `REALTED FILES/IBRAHIM/ibrahimqasmi.com.2026-02-03T17_06_27.225Z.md`.

`sourceNotes` documents inherited ambiguities and does not appear in the UI. Two papers are preprints and one is accepted; none has been reclassified as peer reviewed or published. Ambiguous project placement labels are omitted. Degree status remains in progress. Statistics come from the existing portfolio, not a new independent audit.

## Design

- Instrument Serif for large identity and section headings; Manrope for sustained reading and controls.
- Warm charcoal, ivory, and muted brass. Dark opens by default in this separate concept; a visitor's light/dark choice is saved locally.
- Real scrolling, responsive layout, progressive disclosures, keyboard-friendly navigation, reduced-motion support, and a searchable collection with bookmarkable filters.
- No language or font selectors; no analytics, forms, or new external services.

### Design references

- [W3C: contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)
- [W3C: readable visual presentation](https://www.w3.org/WAI/WCAG22/Understanding/visual-presentation.html)
- [W3C: reduced motion](https://www.w3.org/WAI/WCAG21/Techniques/css/C39.html)
- [Instrument Serif](https://fonts.google.com/specimen/Instrument+Serif)
- [Manrope](https://fonts.google.com/specimen/Manrope)

The palette is an aesthetic choice with high luminance contrast, not a claim that a hue has a universal psychological effect.
