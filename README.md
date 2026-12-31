# CurioQuest

A concept website that helps collectors plan trips around the things they love. Every route, stop, and listing is fictional sample data. There is no backend, no API key, and nothing is stored after a refresh.

Built with Expo, Expo Router, React Native Web, React Native Reanimated, and react-native-svg. It targets the browser only.

## Run it

```bash
npm install
npm start          # dev server at http://localhost:8081
```

```bash
npm run build      # static files in dist/ (serve with any static host)
npm run typecheck
npm test           # planning, date, and route-path logic (needs Node 22.18 or newer)
```

## Change the brand

Edit `src/config/brand.json`. The page title, logo text, footer, and in-page copy all read from it. The logo symbol is in `src/components/illustrations/Logo.tsx`, with a matching `public/favicon.svg`. Colours and fonts are in `src/theme/tokens.ts`.

## Where things are

| Path | What it holds |
| --- | --- |
| `src/app/` | The Expo Router layout and the landing page |
| `src/components/sections/` | One file per page section |
| `src/components/layout/` | Announcement strip, header, footer |
| `src/components/ui/` | Buttons, fields, drawer and dialog, toast, and motion helpers |
| `src/components/illustrations/` | All artwork, drawn as SVG |
| `src/data/` | Fictional sample trips, stops, wishlist, and collection |
| `src/lib/` | Pure logic: matching trips, building routes, dates, curves |
| `src/state/` | In-memory saved trips, wishlist, and collection |

Motion goes through `src/components/ui/Motion.tsx`, which switches everything off when the visitor prefers reduced motion.
