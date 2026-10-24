# Ibrahim Qasmi | Editorial academic portfolio

A standalone research portfolio for Muhammad Ibrahim Qasmi. This repository is separate from the existing academic website.

Source: [muhammadibrahim313/research-portfolio](https://github.com/muhammadibrahim313/research-portfolio).

Live website: [research.ibrahimqasmi.com](https://research.ibrahimqasmi.com/).

## Run

From this folder:

```sh
npm run preview
```

Open http://127.0.0.1:4175/ . The full collection is at `/archive.html`.

No package installation is needed. The preview command builds the static files and serves `dist/` on port 4175. Node.js 22+ and Python 3 are required. After an edit, run `npm run build` and reload the preview. Do not serve the source HTML directly: its profile tokens are resolved during the build. Fonts and portrait stay local. Every primary CV action opens the shared public Drive PDF; `assets/My_CV.pdf` is a current copy retained only for old bookmarks. Font licenses are in `assets/`.

For production, run `npm run build` with Node.js 22 or newer. It checks JavaScript, JSON and local references, then copies only public files into `dist/`. See [deployment instructions](DEPLOYMENT.md).

## Content

`data.json` is the content source for both pages. Its `profile` record owns the email, CV URL, introductory copy, metadata and primary social links. The build resolves `{{profile.field}}` tokens in the HTML, including error/noscript destinations. Never maintain a separate CV URL in page markup.

`content.js` supplies shared renderers and the six archive collections. `app.js` handles navigation, theme, search and disclosures. Archive counts are computed from filtered records. The homepage selects paper/project IDs through `data.home`; the archive keeps the complete record.

Preprints and manuscripts have separate `type` and editorial `status` fields. Collaborations are a separate collection, not employment or extra publications. Research software and datasets precede the retained application projects. See [research sources](RESEARCH-SOURCES.md) for the October 2026 CV reconciliation, source checks and unresolved evidence. These maintainer notes are not included in deployments.

## Design

- Instrument Serif for large identity and section headings; Manrope for sustained reading and controls.
- Warm charcoal, ivory, and muted brass. Dark opens by default in this separate concept; a visitor's light/dark choice is saved locally.
- Real scrolling, responsive layout, progressive disclosures, keyboard-friendly navigation, reduced-motion support, and a searchable collection with bookmarkable filters.
- Body copy uses a 16px reading size and publication topic labels use 13px. Education has its own section and collection. Important actions use descriptive text rather than oversized arrows.
- No language or font selectors; no analytics, forms, or new external services.

### Design references

- [W3C: contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)
- [W3C: readable visual presentation](https://www.w3.org/WAI/WCAG22/Understanding/visual-presentation.html)
- [W3C: reduced motion](https://www.w3.org/WAI/WCAG21/Techniques/css/C39.html)
- [Instrument Serif](https://fonts.google.com/specimen/Instrument+Serif)
- [Manrope](https://fonts.google.com/specimen/Manrope)

The palette is an aesthetic choice with high luminance contrast, not a claim that a hue has a universal psychological effect.
