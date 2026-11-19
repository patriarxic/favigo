# Favigo

[![Vue.js](https://img.shields.io/badge/vue.js-3.x-brightgreen.svg)](https://vuejs.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
![GitHub repo size](https://img.shields.io/github/repo-size/patriarxis/favigo)

Upload a logo, get a complete favicon pack — every PNG size, a Windows ICO, an
SVG, the Apple touch icon, a web app manifest and the markup to paste. Every
pixel is made in your browser; nothing is uploaded to a server.

## What you get

Upload a PNG, JPG, WebP, GIF, SVG or ICO (up to 12 MB) and Favigo builds a zip
with 13 files:

| File                     | What it is for                                          |
| ------------------------ | ------------------------------------------------------- |
| `favicon.ico`            | 48 / 32 / 16 px, 32 bpp BMP entries with an alpha mask  |
| `favicon.svg`            | Your vector when untouched, otherwise a 512 px SVG plate |
| `favicon-16x16.png` … `favicon-96x96.png` | The classic sizes (16 / 32 / 48 / 96)    |
| `apple-touch-icon.png`   | 180 px, iPhone and iPad home screen                     |
| `web-app-manifest-192x192.png` / `512x512.png` | PWA and Android icons               |
| `maskable-icon-192x192.png` / `512x512.png`    | Full-bleed adaptive icons, art inside the safe zone |
| `site.webmanifest`       | Manifest with your names, colours and favicon path      |
| `html-tags.html`         | The `<head>` lines, ready to copy                       |

Optional extras, on request: `android-chrome-192/512` PNGs and
`browserconfig.xml` + `mstile-150x150.png` for legacy Windows tiles.

## Features

- Drag-and-drop or file picker upload, previews while you choose
- Customise: plain background plate, margins, brightness, opaque Apple icon,
  manifest name / short name / theme + background colour, favicon path
- Live previews drawn from the real output: browser tab in light and dark,
  16 / 32 / 48 / 64 px, a search-result row, the iOS tile and the Android
  adaptive-icon safe zone
- Applies the icon to this tab while you work, so you see it for real
- Download the whole zip or any single file
- Framework snippets with copy buttons: HTML, React, Next.js, Nuxt, Astro,
  SvelteKit, Express, and a CLI unpack line
- Light / dark theme, keyboard accessible, no network calls

## How it works

No backend and no image library. `src/lib/` decodes the upload (`decode.ts`),
paints each variant with stepped high-quality downscaling (`render.ts`), writes
the ICO container by hand (`ico.ts`), wraps SVG output (`svg.ts`), builds the
manifest (`manifest.ts`) and zips it with
[fflate](https://github.com/101arrowz/fflate) (`pack.ts`). File names follow the
[realfavicongenerator](https://realfavicongenerator.net) conventions, so
existing guides apply as they are.

## Develop

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

Built assets use base path `/` (Vercel / custom domain root).
