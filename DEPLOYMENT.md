# Deployment

This is a static website with no application dependencies, backend, database, environment variables, or paid service requirements.

## Vercel

Import `muhammadibrahim313/research-portfolio` as a **new** Vercel project.

- Production branch: `main`
- Framework preset: Other
- Root directory: repository root (`./`)
- Build command: `npm run build`
- Output directory: `dist`
- Install command: empty (no dependencies)

`vercel.json` supplies these build settings and enables clean URLs. `/archive.html` redirects to `/archive`, preserving collection query parameters. The local Python preview can continue using `/archive.html`.

With Vercel's GitHub integration, each push to `main` produces a new production deployment; branch pushes get previews. No CI token needs to be stored in this repository.

Use the new project's generated Vercel domain. Do not attach or transfer the existing academic website's domain unless the owner explicitly requests it.

## Checks

```sh
npm run check
npm run build
```

The `dist/` directory contains only allowlisted website files. Maintainer documentation, the unedited source portrait, build scripts and local configuration are not part of the production output.

The repository's initial commits are grouped by component; they do not represent an invented development timeline.
