# Thaiba Garden – 25-Acre Dual-Campus 3D Explorer

Interactive React + Three.js 3D Master Plan Explorer for **Thaiba Garden Group of Institutions — Jharkhand State Central Campus**.

## Dual-Campus Master Plan (25 Acres Total)

- **Main Campus (20 Acres · 284.6 m × 284.6 m)** on the north side of the landscaped public boulevard:
  - **Zone 01 – Boys' Residential & Academic Campus**: Boys College of Integrated Studies, Boys School of Qur'an, Junior & Senior Residential Blocks, Boys Administration, Boys Dining Hall, Boys Staff Quarters, Indoor Recreation Centre, and Outdoor Sports Annex.
  - **Zone 02 – The Grand Masjid**: Central spiritual landmark with ribbed golden dome, four minarets, marble plaza, and twin reflection fountains.
  - **Zone 03 – Guest & Staff Residences**: Scholar, Dignitary, Higher Authorities & Senior Staff apartment wings immediately east of the Grand Masjid.
  - **Zone 04 – Sports & Events Ground**: Adaptable 400 m track, football pitch, tensile-canopy grandstand, event stage mode, and multi-sport courts.
  - **Zone 05 – Public School & Colleges Precinct**: Medium-height landscaped perimeter enclosing three separate institutions — Thaiba Public School (KG–12), Thaiba Arts College, and Thaiba Science College.
  - **Zone 06 – Central Office, Convention & Canteen**: State Central Office (TISC HQ), Central Reception, Administration Support, Convention Auditorium, Guest Dining, and the circular-rotunda Central Canteen & Food Production Complex.
  - **Zone 07 – Central Utilities**: Solar grid, rainwater harvesting, substation, and maintenance workshop.
- **Girls' Campus (5 Acres · 176 m × 115 m)** directly opposite the Main Campus across the boulevard:
  - **Aligned Facing Gatehouses**: North Grand Entrance Gate on `X = 0` directly facing the Main Campus South Gate across the central boulevard roundabout and pedestrian crosswalks.
  - **18° Architectural Orientation**: All 8 buildings inside the Girls' Campus (Girls College of Integrated Studies, Girls School of Qur'an, Junior & Senior Dormitories, Girls Admin, Dining Pavilion, Female Staff Complex, and Recreation/Courts) are rotated at `18°` within a high-priority privacy perimeter.

## Features

- **3D Navigation**: Orbit/Pan/Zoom, First-Person Walk Mode (`WASD` / Arrow keys), Aerial Flyover Mode, and preset campus camera views.
- **Building & Floor Inspection**: Click any of the 32 buildings to inspect specs, area, orientation, facilities, and explore individual floor elevations.
- **Visual & Operational Modes**: Daylight, Sunset, Night, Architectural White, Wireframe, Boundary & Plots, Buildings Only, Landscape Only, plus Football/Event stadium modes.
- **Interactive Measurement Tool**: Click any two points on the site to measure exact distances in metres and feet.
- **Local Persistence & Backup (IndexedDB + LocalStorage)**: Non-destructive schema migration, editable building metadata/positions/rotations/colors, image & `.glb`/`.gltf` model uploads, plus JSON and ZIP backup/restore.

## Local Development & Vercel Deployment

```bash
npm install
npm run dev
npm run build
```

Deploy on **Vercel** with Framework Preset **Vite**, Build Command `npm run build`, Output Directory `dist` (no backend or environment variables required).
