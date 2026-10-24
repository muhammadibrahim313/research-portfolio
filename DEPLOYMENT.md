# Deployment

This is a static website with no application dependencies, backend, database, environment variables, or paid service requirements.

## Vercel

The `research-portfolio` Vercel project is connected to `muhammadibrahim313/research-portfolio`.

- Live domain: [research.ibrahimqasmi.com](https://research.ibrahimqasmi.com/)
- Vercel fallback: [research-portfolio-navy.vercel.app](https://research-portfolio-navy.vercel.app/)
- [Vercel dashboard](https://vercel.com/muhammadibrahim313s-projects/research-portfolio)

The owner-confirmed research subdomain is attached to Production with Valid Configuration. The existing academic site and its domain have not been moved or changed.

- Production branch: `main`
- Framework preset: Other
- Root directory: repository root (`./`)
- Build command: `npm run build`
- Output directory: `dist`
- Install command: empty (no dependencies)

`vercel.json` supplies these build settings and enables clean URLs. `/archive.html` redirects to `/archive`, preserving collection query parameters. The local preview uses `/archive.html`. Run `npm run preview` to build the profile tokens and serve `dist/` on port 4175; do not serve the source HTML directly.

With Vercel's GitHub integration, each push to `main` produces a new production deployment; branch pushes get previews. No CI token needs to be stored in this repository.

Use `research.ibrahimqasmi.com` when sharing the portfolio. The generated Vercel domain remains a fallback. Do not attach or transfer the existing academic website's domain unless the owner explicitly requests it.

## Checks

```sh
npm run check
npm run build
```

The `dist/` directory contains only allowlisted website files. Maintainer documentation, the unedited source portrait, build scripts and local configuration are not part of the production output.

The repository's initial commits are grouped by component; they do not represent an invented development timeline.
