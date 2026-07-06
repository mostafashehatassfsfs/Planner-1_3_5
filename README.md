# 1-3-5 Planner

A calm, minimal daily planner built on the 1-3-5 productivity rule — 1 most important task, 3 important tasks, 5 small tasks.

This app is **local-first**: all data is stored in the browser's `localStorage`, so there are no cloud services, API keys, or paid dependencies required to run or deploy it. It also works as an installable PWA (offline-ready, add-to-home-screen).

## Stack

- React 19 + TypeScript
- Vite 6
- Tailwind CSS 4
- lucide-react (icons), motion (animations), html2pdf.js (print/export)

## Run locally

```bash
npm install
npm run dev
```

Open the local URL Vite prints in your terminal (defaults to `http://localhost:3000`).

## Build

```bash
npm run build
npm run preview   # optional: preview the production build locally
```

The build output goes to `dist/` — a plain static site with no server required.

## Deploy

Since this is a static site with no backend, any static host works out of the box:

- **Vercel**: import the GitHub repo, framework preset "Vite", no environment variables needed.
- **Netlify**: build command `npm run build`, publish directory `dist`.
- **GitHub Pages**: run `npm run build` and publish the `dist/` folder (e.g. via the `gh-pages` package or a GitHub Actions workflow).

No `.env` file, API keys, or database setup are required.

## Notes on data persistence

- Plans are keyed per calendar day (`135_planner_plan_YYYY-MM-DD`) in `localStorage`, so each day has its own permanent record on that browser/device.
- Because storage is local to the browser, data does not sync across devices. If you later want cross-device sync, swap `src/lib/plans.ts`'s `fetchDailyPlan`/`saveDailyPlan` for calls to a backend of your choice — the rest of the app is agnostic to where the data lives.
