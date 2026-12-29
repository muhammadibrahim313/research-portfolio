# research.ibrahimqasmi.com

The research website of Muhammad Ibrahim Qasmi. Plain HTML, CSS and JavaScript, with nothing to install.

## Add or change something

Open `site/data.js` and edit one line. Each list has one entry per paper, competition, project, lesson, talk or article, and the page, the search and the counts all update from it.

| To add | Edit |
| --- | --- |
| A paper | `PAPERS`. `s` is `Published`, `Preprints` or `In review`. `also` adds a second link, such as `["The organisers’ paper", "https://…"]` |
| A research topic at the top | `TOPICS` |
| A Kaggle result | `KAGGLE` |
| My rank on Kaggle, with the post it comes from | `CLIMB` |
| A hackathon, contest or award | `AWARDS` |
| A project | `MADE`. `pic` is a picture of its first screen, 760 × 475, in `site/assets/` |
| A certificate | put the picture in `site/assets/` and its name in `proof`, in `AWARDS` or `ROOMS` |
| A lesson, talk or community | `LESSONS`, `ROOMS` |
| An article, notebook or dataset | `WRITING`, `SHELF` |

The opening lines and section introductions are in `site/index.html`.

## See it on your computer

```sh
npm run preview
```

Then open http://127.0.0.1:4175/. You need Node.js 22 or newer and Python 3.

## Publish

Push to `main`. Vercel runs `npm run build` and updates the live site. The build first checks every list, link and image, and stops if something is missing, so a typo can't break the live page.

## What's where

- `site/`: everything that gets published
  - `data.js` content, `lists.js` turns it into HTML, `site.js` pens, highlighting and search
  - `tokens.js` real token counts from [CPM-Bench](https://github.com/muhammadibrahim313/cpm-bench)
  - `assets/Ibrahim-Qasmi-Research-CV.pdf` is the CV behind the button here and on academic.ibrahimqasmi.com. `assets/My_CV.pdf` is the same file, for old links
- `scripts/`: the build and its checks
- `RESEARCH-SOURCES.md`: where each fact comes from

Links to the old `/archive` page, including searches, lead to the search on the new page.

The fonts are free under the SIL Open Font License, included in `site/assets/fonts/OFL.txt`. Logos come from [Simple Icons](https://simpleicons.org/).
