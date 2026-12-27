# Asset sources

All runtime assets are local. Nothing is loaded from another website.

## The portrait

`src/3d/assets/face.bin` is a 3D model of the owner, made for this site from the owner's own photos and, since December 27, 2026, from the recording of the owner's intro film, and meant to look true to life. The photos and the recording are not in this repository and are not part of the model: skin, hair and glasses are drawn by code (`src/3d/face.js`).

The starting shape was the canonical face mesh of [MediaPipe](https://github.com/google-ai-edge/mediapipe) (Copyright The MediaPipe Authors, Apache License 2.0), reshaped to the owner's photos and to the film, and refined from there. No MediaPipe code runs on the site.

## The project objects

Modelled in code in `src/3d/scenes.js`. The pictures printed on them come from the projects:

| File in `src/3d/assets/` | What it is |
| --- | --- |
| `koala.webp` | Kiyoo's own mascot sticker |
| `quote.webp`, `mark.json` | An OpenCraft price quote with prices, client name and contacts covered, and the OpenCraft mark |
| `zelka.webp`, `yvylora.webp` | The finished ZELKA Labs and YVYLORA pages |

The robot arm, stamp, ink pad and application of the closing screen (every page except the home page) are modelled and printed by code as well, without outside material.

So are the five work badges. They are not copies of real badges: names, roles and years are the owner's own (`src/content/experience.ts`), and the colours of the cards only tell the jobs apart. The pins on them, and the tiles in the job list of the About page, show the companies' real logos (`src/content/logos.js`). The logos belong to the companies and are there only to say where the owner worked. LinkedIn refuses automated reading, so they come from other places of the companies themselves, on December 27, 2026:

| Company | Source |
| --- | --- |
| Potenlab | the 460 pixel picture of its GitHub account `potenlab`, redrawn as outlines, the gradients measured from it. The company also uses a flat black and white P, the favicon of potenlab.dev; the owner confirmed that the blue one is right |
| Disketsa Digital Consultant Agency | `solutif-yellow.svg` of its website, which the owner built (public repository `mrayandika15/disketsa_website`), the same as the picture of its GitHub account: two circles in its yellow, here on black |
| Braga Technologies | `nav-icon-light.svg` of braga.co.id, numbers rounded to two decimals |
| Sovware Data Mandiri | the 512 pixel icon of sovware.co.id, redrawn as outlines, more white around it |
| AKASIA (PT Akal Karya Indonesia) | the 512 pixel icon of akasia.id, redrawn as outlines; the owner confirmed that this is the company |

`public/images/3d/` holds still pictures of the same models, made with the site's own renderer. The small squares, `tile-*.webp`, show the same models; `tile-hello.webp` is cut from `hello-phone.webp` below.

## The intro film

Made by the owner, who also speaks in it. The recording and the sources of the film are not in this repository. The music was written for the film by code, so nobody has to be named.

| File in `public/video/` | What it is |
| --- | --- |
| `intro.mp4`, `intro-720.mp4` | `renders/intro-3-2026-12-27.mp4`, encoded smaller: 16.1 MB in Full HD, and 9 MB in 1280 × 720 for phones |
| `intro.en.vtt` | The spoken words, from the captions of the second version of the film, which has the same voice |
| `hello-wide.*`, `hello-phone.*` | The closing screen: the last second of the same recording in the room of the film, in two framings, as a clip without sound and as a still picture. The program that made them is not in this repository |

## Photos

| File | Source |
| --- | --- |
| `public/images/rayandika.webp` | Frame 2601 of the raw recording of the intro film, only cropped (480 x 576 pixels from 338, 16). On December 27, 2026 it replaced, on request of the owner, the portrait photo of September 27 |
| `public/images/scrapbook/setup.webp` | The owner's own desk |

## Project screenshots

Folders `kiyoo`, `opencraft-docs`, `trina-ax` and `landing-pages` in `public/images/`. Customer names are masked. In the OpenCraft letters the prices, the client name and the contact details are covered in black.

## Code and fonts

- Three.js r188, MIT licence, stored in `src/3d/assets/`.
- Manrope, SIL Open Font License, installed through Fontsource.
