# October 2026 update verification

## Preview and release workflow

The updated build is previewed at http://127.0.0.1:4175/ using `npm run preview` (serves `dist/`). The full index is `/archive.html?view=research`. The owner approved pushing and deploying the completed update on 24 October 2026. Production delivery uses the existing GitHub-to-Vercel integration on `main`, with research.ibrahimqasmi.com as the target. The final release result is reported in the task handoff after checking the deployed content. Existing production settings and domains are unchanged by this work.

## Production verification: 24 October 2026

- Content release `2b4c757` was pushed to `main`. GitHub's Vercel check reports success: [deployment result](https://vercel.com/muhammadibrahim313s-projects/research-portfolio/58h673w9huPqg3ca153VTUkB5juS).
- The live homepage and archive HTML, current data, client scripts/styles and legacy PDF match the tested `dist/` files byte-for-byte. Both pages return HTTP 200.
- The `/archive.html` redirect resolves to `/archive` while retaining `view` and `q` query parameters. Live browser search for LoRA shows five matching entries and hides empty/error states.
- Authenticated Vercel project inspection was unavailable to this connector's team scope. Release confirmation uses the successful GitHub Vercel check and direct public-site verification; no claim is made about private runtime logs or monitoring configuration.

## Checks completed

- `npm run check`, `npm run build`, and `git diff --check` pass.
- Built HTML resolves all profile tokens. Primary CV links, including mobile, error and noscript links, use the canonical Drive URL. Contact links use the updated email.
- Public PDF opened/downloaded. Response filename is `Ibrahim's CV.pdf`; extracted text confirms name, email, 3.50/4.00 and expected September 2027 completion.
- The legacy PDF and built compatibility copy match the downloaded public PDF byte-for-byte.
- Browser inspections at 1440px desktop and 390px/320px mobile widths: no horizontal page overflow; long manuscript titles and author lines wrap.
- Light and dark themes work; the choice persists through navigation/reload.
- Native paper disclosure works by keyboard. Mobile menu opens, exposes the CV link, closes with Escape and restores focus to Menu.
- All six archive tabs update query-string navigation and computed counts. Browser Back restores the prior collection. Search persists through reload; no-match results show the empty state and matching results hide it.
- Observed counts: research 13 (7 preprints + 4 manuscripts + 2 collaborations), projects 27, competitions 22, education 1, background 10, community 16. These are archive-entry counts, not publication or career-total claims.
- Populated collections hide both the no-match and load-error messages. Intentionally blocking the local data request shows the load-error/CV fallback, not the empty state. Unblocking and reloading restores the collection.
- Reduced-motion emulation disables entrance animation and smooth scrolling. Temporary request blocking and motion/viewport overrides were removed after testing.
- Homepage internal anchors all resolve. Metadata and name spacing were inspected.

## Evidence limits

See `RESEARCH-SOURCES.md` for exact source checks. SSRN denied automated requests, and Kaggle responses did not independently verify the supplied credentials. These links were preserved, not labeled broken. Journal review statuses follow the owner's CV/handoff; no private editorial system was accessed. Blue Whale Studios is used provisionally instead of the old BluWhale spelling. Unsupported historical ranks and broad counters are omitted. Existing application-demo uptime was not exhaustively audited.
