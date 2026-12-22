# Personal website

Built with [Astro](https://astro.build), TypeScript and [Tailwind CSS](https://tailwindcss.com).

## Run it locally

Needs Node 22.23.4 or newer.

```sh
npm install
npm run dev
```

`npm run build` type-checks the code and builds the site into `dist/`.

## Add your content

- Name, email, LinkedIn and resume file: `src/site.ts`
- Projects: one Markdown file each in `src/content/projects/`
- Page text: `src/pages/`

## Change the look

Colors and fonts are set in `src/styles/global.css`. The moving background is in `src/scripts/glow.ts`.

## Versions

Versions count up in steps of 0.01 from 0.10, and 1.00 marks the finished site.
Each one is listed in `CHANGELOG.md` and named in its commit message.
`package.json` needs three numbers, so 0.10 is written there as 0.10.0.

## Publishing

Every push to `main` builds and publishes the site through `.github/workflows/deploy.yml`.
This needs a public repository (on GitHub's free plan) and, under Settings > Pages,
the source set to **GitHub Actions**.
