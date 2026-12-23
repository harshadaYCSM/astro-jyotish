# astro-jyotish

A personal Vedic astrology (Jyotish) tool.

## Principles

- **Positions are calculated, never invented.** Charts come from Swiss Ephemeris, running locally. If something can't be calculated, the app shows an error.
- **Interpretations come only from my own entries**, each with its source. Where there is no entry, the app says so.

Sources: कुंडली तंत्र आणि मंत्र (व. दा. भट), Sampurna Jyotish (Krushnaji Vitthal Soman).

## Run

Needs a current version of Node.js. In one terminal:

```bash
cd server
npm install
npm run dev
```

In a second terminal, then open http://localhost:5173:

```bash
cd client
npm install
npm run dev
```

Run `npm test` in `server` to check the calculations against independent astronomy.

## Conventions

| Setting | Value | Where |
|---|---|---|
| Ayanamsa | Lahiri (or Raman, Krishnamurti) | `server/src/config/tradition.ts` |
| Rahu/Ketu | Mean node (or true) | `server/src/config/tradition.ts` |
| Dignities | Seven grahas; none for Rahu/Ketu, as traditions differ | `server/src/config/dignity.ts` |
| Houses | Whole sign | |
| Positions | Geocentric | |
| Transits | Noon at the birth place's timezone | |

These are provisional until checked against the source books. Dates from 1800 to 2399 are supported.

## Licence note

Swiss Ephemeris (via `swisseph-wasm`) is AGPL-3.0. That is fine for private use; offering the app to others carries obligations.
