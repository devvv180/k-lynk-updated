# Klynx Risk Radar

A risk analysis dashboard built with React, TypeScript, and Vite. Features interactive charts, a 3D globe visualization, and sector-level risk exploration.

## Tech Stack

- React 19 + TypeScript
- Vite 8
- Recharts (charts)
- React Simple Maps (SVG maps)
- React Globe.gl + Three.js (3D globe)
- Framer Motion (animations)
- Lucide React (icons)
- React Router DOM (routing)

## Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher (LTS recommended)
- npm (comes with Node.js)

Verify your installation:

```bash
node --version
npm --version
```

## Getting Started

1. Clone the repository:

```bash
git clone https://github.com/<your-username>/klynx-risk-radar.git
cd klynx-risk-radar
```

2. Install dependencies:

```bash
npm install --legacy-peer-deps
```

> `--legacy-peer-deps` is needed because `react-simple-maps` hasn't updated its peer dependency to support React 19 yet. It works fine.

3. Start the development server:

```bash
npm run dev
```

4. Open your browser and go to:

```
http://localhost:5173
```

## Available Scripts

| Command           | Description                          |
| ----------------- | ------------------------------------ |
| `npm run dev`     | Start dev server with hot reload     |
| `npm run build`   | Type-check and build for production  |
| `npm run preview` | Preview the production build locally |
| `npm run lint`    | Run ESLint                           |

## Project Structure

```
src/
├── assets/          # Static images
├── components/      # Reusable UI components
│   ├── ClientRiskAnalysis.tsx
│   ├── GlobalRiskMap.tsx
│   ├── OverviewReport.tsx
│   ├── RiskWorldMap.tsx
│   └── SectorExplorer.tsx
├── data/            # Mock data and risk datasets
├── pages/           # Route-level page components
│   ├── Dashboard.tsx
│   ├── LandingPage.tsx
│   └── SignInPage.tsx
├── App.tsx          # Root component with routing
├── main.tsx         # Entry point
└── index.css        # Global styles
```

## Building for Production

```bash
npm run build
```

The output will be in the `dist/` folder, ready to deploy to any static hosting service (Vercel, Netlify, GitHub Pages, etc.).

## Browser Support

Requires a modern browser with WebGL support (for the 3D globe):

- Chrome 90+
- Firefox 90+
- Safari 15+
- Edge 90+

## License

MIT
