# CurioQuest

A concept website that helps collectors plan trips around the things they love. Every route, stop, and listing is fictional sample data. There is no backend, no API key, and nothing is stored after a refresh.

Built with Expo, Expo Router, React Native Web, React Native Reanimated, WebGL, and Lenis for smooth scrolling. It targets the browser only.

## Run it

Needs Node 22.18 or newer.

```bash
npm install
npm start          # dev server at http://localhost:8081
```

```bash
npm run build      # static files in dist/ (serve with any static host)
npm run typecheck
npm test           # trip matching, itinerary, and date logic
```

## Change things

| To change | Edit |
| --- | --- |
| Brand name and lines | `src/config/brand.json` |
| Colours, fonts, easing | `src/theme/tokens.ts` |
| Trips, wishlist, collection | `src/data/trips.ts`, `src/data/samples.ts` |
| Photographs, alt text, crops | `public/photos/`, `src/data/photos.ts` |

## Where things are

| Path | What it holds |
| --- | --- |
| `src/app/` | The Expo Router layout and the homepage |
| `src/components/sections/` | One file per homepage section, plus the trip panel |
| `src/components/layout/` | Header, footer, FAQ panel |
| `src/components/ui/` | Type, buttons, fields, full-screen panels, motion |
| `src/film/` | The film: one canvas behind the page that moves through the photographs, opens each scene like a lens, and draws the loupe |
| `src/components/ui/Scene.tsx` | A stretch of page that plays one shot of the film |
| `src/lib/` | Pure logic: matching trips, building itineraries, dates |
| `src/state/` | In-memory saved trips, wishlist, and collection |

All motion switches off when the visitor prefers reduced motion, and each scene becomes a still photograph.

## Photographs

The photographs come from Adobe Stock's free collection and were licensed through the project owner's Adobe account, then colour graded. Adobe Stock licence terms apply: they may be used on this site, but not redistributed as stand-alone files.

For that reason `public/photos/` is ignored by git while this repository is public. Copy the photos into that folder to see the site as designed. Without them, each picture falls back to a dark tone and everything still works. If the repository becomes private, remove the line from `.gitignore` and commit them.
