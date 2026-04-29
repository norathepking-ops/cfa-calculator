# CFA Financial Calculator

A professional, full-featured financial calculator for CFA candidates — Levels I, II, and III. Built as a Progressive Web App (PWA) so you can install it on your phone and use it offline.

> **Important:** This app is for **study and practice only**. The CFA Institute permits only specific approved calculators (Texas Instruments BA II Plus / BA II Plus Professional, and HP 12C / HP 12C Platinum) inside the actual exam room. Do not bring this app to the exam.

## Features

**Level I core** — matches BA II Plus functionality
- TVM (N, I/Y, PV, PMT, FV, P/Y, C/Y, BGN/END)
- Cash Flow worksheet (NPV, IRR, MIRR, payback)
- Bond pricing & YTM with duration and convexity
- Amortization schedule
- Depreciation (SL, DDB, SYD)
- Statistics (descriptive + linear regression)
- Interest conversion (NOM ↔ EFF)
- Date calculator (ACT/ACT, 30/360)
- Breakeven, profit margin
- FX cross rate

**Levels II / III bonus**
- Black-Scholes with full Greeks (Δ Γ ν Θ ρ)
- Forward rates from spot curve
- CAPM
- WACC
- Performance ratios (Sharpe, Treynor, Jensen's α, Information Ratio)

## Quick start (deploy to your own GitHub Pages)

1. **Create a new repo on GitHub** — e.g. `cfa-calculator`
2. **Push this code** to the repo:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/<YOUR_USERNAME>/cfa-calculator.git
   git push -u origin main
   ```
3. **Update the `base` path in `vite.config.js`** to match your repo name:
   ```js
   base: '/cfa-calculator/',
   ```
   (Or leave as `'./'` if you're deploying to a custom domain or to `<user>.github.io`.)
4. **Enable GitHub Pages**: Repo → Settings → Pages → Source: **GitHub Actions**.
5. Push again. The included workflow `.github/workflows/deploy.yml` builds and deploys automatically. After ~2 minutes your app is live at:
   ```
   https://<YOUR_USERNAME>.github.io/cfa-calculator/
   ```

## Install on your phone

### iPhone (Safari)
1. Open the URL in **Safari**
2. Tap the **Share** button → **Add to Home Screen**
3. The icon appears on your home screen — opens full-screen, works offline

### Android (Chrome)
1. Open the URL in **Chrome**
2. Tap the **⋮ menu** → **Install app** (or **Add to Home screen**)
3. Confirm — the app installs like a native app

## Local development

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # output to dist/
npm run preview  # preview production build
```

## Tech stack

- React 18 + Vite 5
- Tailwind CSS (dark/light themes)
- vite-plugin-pwa (offline support, installable)
- Pure JS financial math (Newton-Raphson solvers for IRR / YTM / I/Y)

## Project structure

```
src/
├── App.jsx                  # Main shell with theme toggle and nav
├── main.jsx
├── index.css
├── components/
│   └── UI.jsx               # Field, Button, Card, Tabs, Result, Section
├── lib/
│   └── finance.js           # All financial math primitives
└── calculators/
    ├── TVM.jsx
    ├── CashFlow.jsx
    ├── Bond.jsx
    ├── Amortization.jsx
    ├── Depreciation.jsx
    ├── Statistics.jsx
    ├── MoreTools.jsx        # ICONV, Breakeven, Profit, Date, FX
    └── Advanced.jsx         # BSM, Forward, CAPM, WACC, Performance
```

## License

MIT — use it however you want.
