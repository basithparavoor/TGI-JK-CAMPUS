# Thaiba Garden – 25-Acre Dual-Campus 3D Explorer

An interactive, read-only React + Three.js 3D architectural master plan explorer for **Thaiba Garden Group of Institutions — Jharkhand State Central Campus**.

## Dual-Campus Master Plan (25 Acres Total)

- **Main Campus (20 Acres · 284.6 m × 284.6 m)** north of the landscaped public boulevard:
  - **Boys' Residential & Academic Zone**: Boys College of Integrated Studies, Boys School of Qur'an, Junior & Senior Residential Blocks, Boys Administration, Boys Dining Hall, Boys Staff Quarters, Indoor Recreation Centre, and Outdoor Sports Annex.
  - **The Grand Masjid**: Central spiritual landmark with ribbed golden dome, four minarets, marble plaza, and twin reflection fountains.
  - **Guest & Staff Residences**: Scholar, Dignitary, Higher Authorities & Senior Staff apartment wings east of the Grand Masjid.
  - **Sports & Events Ground**: Adaptable 400 m track, football pitch, tensile-canopy grandstand, event stage mode, and multi-sport courts.
  - **Public School & Colleges Precinct**: Medium-height landscaped perimeter enclosing three separate institutions — Thaiba Public School (KG–12), Thaiba Arts College, and Thaiba Science College.
  - **Central Office, Convention & Canteen**: State Central Office (TISC HQ), Central Reception, Administration Support, Convention Auditorium, Guest Dining, and circular-rotunda Central Canteen & Food Production Complex.
  - **Central Utilities**: Solar grid, rainwater harvesting, substation, and maintenance workshop.
- **Girls' Campus (5 Acres · 176 m × 115 m)** directly opposite the Main Campus across the boulevard:
  - **Facing Gatehouses**: North Grand Entrance Gate on `X = 0` directly facing the Main Campus South Gate across the boulevard roundabout and pedestrian crosswalks.
  - **18° Orientation**: All 8 buildings inside the Girls' Campus are rotated at `18°` within a high-priority privacy perimeter.

## Interactive Exploration Features

- **3D Navigation**: Orbit/Pan/Zoom, First-Person Walk Mode (`WASD` / Arrow keys + touch D-pad on mobile), Aerial Flyover Mode, Scenic Auto-Orbit, and preset campus camera views.
- **Inside Building Cutaways**: Tap any building and choose **View Inside** or any floor (`Floor 1..N`) to inspect furnished rooms, corridors, staircases, classrooms, labs, suites, prayer halls, and dining interiors.
- **Visual & Operational Modes**: Daylight, Sunset, Night, Architectural White, Wireframe, Boundary & Plots, Buildings Only, Landscape Only, plus Football / Institutional Event Stage modes.
- **Interactive Measurement Tool**: Click any two points on the site to measure distance in metres and feet.
- **Mobile-First UI**: Collapsible bottom sheet, swipeable floor chips, mobile quick dock, and touch walking controls.

## Local Development & Vercel Deployment

```bash
npm install
npm run dev
npm run build
```

Deploy on **Vercel** with Framework Preset **Vite**, Build Command `npm run build`, and Output Directory `dist`.
