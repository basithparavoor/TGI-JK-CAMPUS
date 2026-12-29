# Thaiba Garden – 25-Acre Dual-Campus 3D Explorer

An interactive, read-only React + Three.js 3D architectural master plan explorer for **Thaiba Garden Group of Institutions — Jharkhand State Central Campus**.

## Dual-Campus Master Plan (25 Acres Total)

- **Main Campus (20 Acres · 284.6 m × 284.6 m)** north of the landscaped public boulevard:
  - Boys' Residential & Academic Zone, The Grand Masjid, Guest & Staff Residences, Sports & Events Ground (Football & Event Stage modes), Public School & Colleges Precinct (Thaiba Public School KG–12, Arts College, Science College), State Central Office (TISC HQ), Convention Auditorium, Circular Rotunda Canteen & Central Kitchen, and Central Utilities.
- **Girls' Campus (5 Acres · 176 m × 115 m)** directly opposite across the boulevard:
  - North Grand Entrance Gate on `X = 0` facing the Main Campus Gate, with all 8 internal buildings rotated at `18°` within a high-priority privacy perimeter.

## Features

- **Studio Graphics**: Procedural normal maps (`stoneNormalTex`, `plazaNormalTex`, animated `waterNormalTex`), `EffectComposer` + `UnrealBloomPass`, `ExtrudeGeometry` pointed-arch porticos, 4-lobe botanical trees with per-instance tinting, cypress spires, boxwood hedges, animated fountain sprays, moving boulevard traffic, and a **High FX / 60fps Eco** quality toggle.
- **Inside Building Exploration**: **View Inside** floor cutaways, **Explode Floors** vertical maquette view, **Walk Room** first-person eye-level walkthrough, clickable 3D room hotspots, and an interactive **2D SVG Floor-Plan Minimap**.
- **Storytelling, Analytics & Engineering Tools**: **Guided Campus Tour** (8 stops), **Campus Insights Analytics** (built-up area, open green space %, category breakdown), **Proximity & Walk-Time Estimator** (distances to Gate, Masjid & Canteen), **360° Building Inspect**, **Facility Finder**, **Sun Path Slider** (`6:00 AM – 7:30 PM`), **Morning Mist**, **Zoning Color Map**, **Kitchen Circulation Flows**, **Distance Measurement**, **PNG Snapshot Export**, **Keyboard Shortcuts (`?`)**, and **Shareable Deep Links** (`?building=...&floor=...`).

## Local Development & Vercel Deployment

```bash
npm install
npm run dev
npm run build
```

Deploy on **Vercel** with Framework Preset **Vite**, Build Command `npm run build`, and Output Directory `dist`.
