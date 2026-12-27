# Muhammad Rayandika's portfolio

A static portfolio for an AI Agent Developer, built with Astro, TypeScript and one CSS file. The owner's face, one object per project, five work badges and the robot arm that closes the inner pages are live Three.js models in full colour; the interface around them is frosted glass. The home page closes with the owner in person and their intro film. The rules behind the look are in [DESIGN.md](DESIGN.md), the people and wording in [PRODUCT.md](PRODUCT.md).

## Run locally

Requires Node.js 22.12 or newer (Node 24 recommended) and npm.

```sh
npm ci
npm run dev
```

Open **http://localhost:4321/rayandika/**. The `/rayandika/` prefix matches this GitHub Pages project.

```sh
npm run check
npm run build
npm run test:static
npm run preview
```

The production output is static HTML, CSS, JavaScript, fonts and images in `dist/`. No backend is required.

## Pages

| Page | Path under `/rayandika/` |
| --- | --- |
| Home | `/` |
| Selected work | `/work/` |
| Case studies | `/work/kiyoo/`, `/work/opencraft-docs/`, `/work/trina-ax/`, `/work/landing-pages/` |
| Small projects | `/work/harness-agent-canvas/`, `/work/korean-halal-map/`, `/work/a-little-less-to-do/` |
| About | `/about/` |
| Contact | `/contact/` |

## Edit content

| What | File |
| --- | --- |
| Name, role, LinkedIn, Upwork and GitHub links, starting prices, tools | `src/content/profile.ts` |
| Projects: titles, key numbers, short texts | `src/content/projects.ts` |
| Services and experience | `src/content/experience.ts`. The badges on the home page name the same five jobs: `badges` in `src/3d/scenes.js`, then new still pictures |
| Logos of the companies, on the badges and in the job list | `src/content/logos.js` (outlines of an SVG), then new still pictures of the badges |
| What each 3D object shows (text for screen readers) and how far it stands open | `src/content/scenes.ts` |
| Texts, drawings, numbers and screenshots of a project page | `src/pages/work/*.astro`. The frame around them: `CaseStudy.astro` (with a 3D object) or `SmallStudy.astro`; shared pieces: `src/styles/case.css` |
| The dots of the Korean Halal Map | `src/content/halal-map.json`, made by `scripts/halal-map.mjs` from the project's own data |
| Navigation and page shell | `src/components/Header.astro`, `src/layouts/BaseLayout.astro` |
| Colours, type, glass, layouts, phone rules, motion | `src/styles/global.css` |
| Header colours, menu, hire button on phones, starting the 3D | `src/scripts/page.ts` |
| The lines on the right of the home page | names, pictures and order: `screens` in `src/pages/index.astro`; movement: `src/scripts/rail.ts` |
| The intro film and the owner waving, on the last screen of the home page | files: `public/video/`; what a click does and when the wave plays: `src/scripts/film.ts`; words and button: `src/components/Closing.astro`. A new film keeps the names `intro.mp4` (Full HD), `intro-720.mp4` (phones) and `intro.en.vtt` (captions); change the length on the button too. |
| Loading screen: who sees it and for how long at most | the script in `src/pages/index.astro` |
| Hosting URL and base path | `astro.config.mjs` |

People get in touch on LinkedIn (a role) or on Upwork (a project): no email address, phone number, form or chat link. Use only numbers that are confirmed, and say what they cover.

## The 3D

| File | Job |
| --- | --- |
| `src/3d/show.js` | Puts live 3D over the still pictures. Each object opens by itself when its screen arrives; the closing plays once |
| `src/3d/face.js` + `assets/face.bin` | The portrait: skin, hair, glasses and lights |
| `src/3d/scenes.js` | The four project objects, the five work badges and the robot arm that closes the inner pages |
| `src/3d/stage.js` | The photo studio they stand in: soft light, shadows, reflections |
| `src/3d/prepare.js` | Gets the graphics card ready ahead of time, in small steps, so nothing stutters on first sight. Also keeps the downloaded 3D files in the visitor's browser |
| `src/3d/assets/three.*` | Three.js r188, stored here so its version never changes the look |

Every screen starts as a still picture (`public/images/3d/`). Live 3D fades in on top after the page has loaded, or after the first touch on a phone. On computers the opening of the home page doubles as the loading screen: it downloads and prepares the portrait and the five objects of the page, and opens when everything is live. The 3D files (2.3 MB) stay in the visitor's browser (Cache Storage, named `3d`), so later visits do not download them again; a file that changed is replaced by itself. This works in the built site only, not in development. Without JavaScript or fast WebGL, with reduced motion, with data saver on or on a 2G connection (on phones also 3G), the pictures simply stay. If an object changes, make new still pictures too, otherwise the two no longer match: `window.shot(y)` in the browser console draws one finished frame at scroll position `y`.

## GitHub Pages deployment

Configured URL: **https://mrayandika15.github.io/rayandika/**.

Every push to `main` checks, builds and publishes the site. Pull requests are checked and built without publishing. The workflow uses the [official Astro Pages action](https://docs.astro.build/en/guides/deploy/github/).

For another repository, update `site` and `base` in `astro.config.mjs`. Use base `/` for an account site or custom domain; configure DNS and `public/CNAME` separately if adding a domain.

## Verification

Run `npm run check`, `npm run build`, `npm run test:static` and `npm run test:wheel` (one gesture moves one screen). The static check verifies local page and asset links, fragment targets, repository base paths, heading counts, and that the lines on the right name every screen of the home page in order. Browser checks, accessibility results and known limits are recorded in [docs/validation.md](docs/validation.md); where every image comes from is in [docs/asset-sources.md](docs/asset-sources.md).
