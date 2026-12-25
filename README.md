# SmartCampus – College Leave Management System

A responsive, frontend-only college leave management portal for students, faculty, class advisors, heads of departments (HODs), principals, and administrators. It runs entirely in the browser with `localStorage` persistence — no backend, database, API keys, or sign-in credentials are required.

## Features

- **Public website**: home, about, departments, campus gallery with keyboard-accessible lightbox, contact form, and appearance customizer (light/dark mode + color themes).
- **Student leave application**: quick-fill from student directory, date-range and duration calculation, document attachment (PDF/JPG/PNG, max 4 MB), validation, confirmation step, and printable receipt.
- **Role-based dashboards**: student, class advisor, HOD, principal, faculty, and administrator views with live KPI counters and Chart.js analytics.
- **Leave approval workflow**: student applications move from *Pending with Class Advisor* → *Pending with HOD* → *Approved/Rejected*; staff applications move from *Pending with HOD* → *Pending with Principal/Admin* → *Approved/Rejected*, with mandatory rejection reasons and decision history.
- **Directories & analytics**: student and faculty CRUD, class-advisor assignments, department overview, CSV exports (UTF-8 with BOM), and filterable reports.
- **Notifications & activity log**: role-scoped in-app notifications and recent activity feed.
- **GitHub Pages ready**: relative build base (`./`) and hash-based routing, so all pages and images work at a domain root or under `https://<username>.github.io/<repo>/`, including direct links and page refresh.

## Technologies

- React 19 + TypeScript
- Vite 8
- Tailwind CSS v4 (`@tailwindcss/vite`)
- Chart.js + react-chartjs-2
- Lucide React icons
- Browser `localStorage` for demo data persistence

## Installation

Prerequisites: [Node.js](https://nodejs.org/) 20.19+ (or 22.12+ / 24+) and npm.

```bash
git clone https://github.com/<your-username>/smartcampus.git
cd smartcampus
npm install
```

## How to Run

```bash
npm run dev
```

Open `http://localhost:3000/`.

Other commands:

```bash
npm run lint    # TypeScript type check (tsc --noEmit)
npm run build   # Production build to dist/
npm run preview # Preview the production build locally
```

No environment variables or secrets are needed. Use **Reset Demo Data** in the appearance settings panel to restore the original sample records.

## Screenshots

| Home page | Admin dashboard |
| --- | --- |
| ![SmartCampus home page](docs/screenshots/home.png) | ![Admin dashboard with charts](docs/screenshots/dashboard.png) |

| Student leave application | Reports & analytics |
| --- | --- |
| ![Student leave application form](docs/screenshots/apply.png) | ![Reports and analytics](docs/screenshots/reports.png) |

| Mobile layout |
| --- |
| ![Mobile navigation and layout](docs/screenshots/mobile.png) |

## Project Structure

```text
public/               # favicon.svg and static public files
src/
  assets/images/      # Campus photographs (bundled by Vite)
  components/         # Layouts, UI primitives, charts helpers
  data/               # Seed data, presets, leave guide content
  lib/                # Store/workflow, bundled assets, exports, dates, hooks
  pages/              # Public and role-based portal pages
  types/              # TypeScript domain types
  App.tsx             # Hash-based route rendering
  index.css           # Tailwind entry + shared design tokens
index.html
vite.config.ts        # base: './' for GitHub Pages subpaths
```

## Deploying to GitHub Pages

1. Push this repository to GitHub.
2. In the repository, open **Settings → Pages → Build and deployment**.
3. Set **Source** to **GitHub Actions** (recommended) and add `.github/workflows/deploy.yml`:

```yaml
name: Deploy to GitHub Pages
on:
  push:
    branches: [main]
  workflow_dispatch:
permissions:
  contents: read
  pages: write
  id-token: write
concurrency:
  group: pages
  cancel-in-progress: true
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npm run build
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist
  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

4. After the workflow finishes, open the URL shown in **Settings → Pages** (for example `https://<username>.github.io/smartcampus/`).

Alternatively, choose **Source: Deploy from a branch → `main` / `/ (root)`** with a manually committed `dist/` folder; however, the GitHub Actions workflow above keeps the repository clean of build output.
