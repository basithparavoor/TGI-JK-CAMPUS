# Thaiba Garden – 3D Campus Explorer

A Vercel-ready React + Three.js campus exploration website. The website is hosted online, while each visitor's edits, settings and campus records are saved locally in that visitor's browser using IndexedDB. There is no Supabase, hosted database, login service or server-side data storage in this edition.

## Included

- Interactive 3D conceptual master plan for the 20-acre square campus.
- Orbit, pan and zoom controls; click/double-click building selection; zone focus and overview.
- Six precincts: Girls' Residential, Boys' Residential, Public School & Colleges, Central Office & Convention, Grand Masjid & Guest Residence, and Sports & Events.
- Separate Public School, Arts College and Science College buildings.
- High-priority Girls' Campus privacy wall toggle.
- Sports and events ground with athletics track and pitch markings.
- Central office, convention auditorium, public canteen and central production kitchen massing.
- Guest, staff and higher-authority apartment building beside the Masjid.
- Day/night lighting, building labels, landscape, road and dimension toggles.
- Local editor: add, edit and delete building records; adjust zone, location, footprint, floor count, status and description.
- IndexedDB autosave on the current browser/device.
- JSON backup export and restore.
- Responsive desktop and mobile interface.
- Vercel static deployment configuration.
- Included reference images in `public/assets/`.

## Important local-storage behaviour

1. Hosting the site on Vercel makes the application available online.
2. Each browser/device stores its own copy of the edited campus data in IndexedDB.
3. Changes made on one device do **not** automatically appear on another device or for another visitor.
4. Browser clearing, private/incognito mode, profile removal or device failure can remove local data. Use **Local editor → Backup** regularly.
5. Use **Restore** to import a JSON backup on another browser/device.
6. The project does not upload building edits, personal information or local backups to Vercel.
7. The local editor is not password protected. It is a planning tool, not a secure multi-user CMS. Anyone using the same browser profile can edit its local copy.

## Run locally

Requirements: Node.js 20 LTS or newer and npm.

```bash
npm install
npm run dev
```

Open the local URL shown by Vite, usually `http://localhost:5173`.

To test the production build:

```bash
npm run build
npm run preview
```

The generated production website is in `dist/`.

## Deploy to Vercel

### Option A – GitHub (recommended)

1. Extract this project ZIP.
2. Create a new **private** GitHub repository.
3. Upload the project files (the contents of this folder, not the ZIP itself).
4. In Vercel, choose **Add New → Project** and import the repository.
5. Use these settings:
   - Framework preset: **Vite**
   - Build command: `npm run build`
   - Output directory: `dist`
   - Install command: `npm install`
6. Click **Deploy**. No environment variables are required.

### Option B – Vercel CLI

```bash
npm install
npm run build
npx vercel
```

Follow the CLI prompts. For a production deployment:

```bash
npx vercel --prod
```

## How local data works

- `src/storage.js` opens an IndexedDB database named `thaiba-campus-explorer`.
- The main workspace record contains buildings, precincts and view settings.
- Changes are autosaved after a short debounce.
- Backup creates a downloadable JSON file; restore validates the file before replacing the current browser's data.
- The 3D reference models and web application files are static assets served by Vercel. Only visitor edits remain local.

## Project structure

```text
thaiba-campus-explorer/
├── index.html
├── package.json
├── vercel.json
├── README.md
├── public/
│   └── assets/
│       ├── campus-visual-reference.png
│       └── zoning-sketch.webp
└── src/
    ├── data.js       # Seed precincts and conceptual building data
    ├── main.jsx      # React interface and Three.js scene
    ├── storage.js    # IndexedDB and JSON backup/restore
    └── style.css     # Premium responsive interface
```

## Accuracy and architectural production note

This release is a navigable conceptual 3D massing model, not a survey-accurate BIM/CAD model or a construction drawing. The 20-acre square is represented as approximately 284.6 m × 284.6 m. Building footprints, placement, roads, setbacks and heights are illustrative planning placeholders based on the supplied zoning sketch and concept images. They must be replaced or verified against a land survey, dimensioned site plan and architect/engineer-approved drawings before any construction, statutory submission or cost estimate.

The current building editor changes each building's local massing footprint, location and height (via floor count), and its information record. It does not yet provide detailed architectural interiors, room-by-room models, GLB model uploads, photogrammetry, multi-user collaboration, shared cloud administration or real CAD/BIM import. These can be added in a later production phase.

## Suggested next development phase

- Replace conceptual masses with individually modelled GLB assets created in Blender, Revit or SketchUp.
- Add detailed Masjid, school, college, hostel, kitchen, auditorium and apartment architecture.
- Add floor-by-floor interior navigation, room hotspots and 360° views.
- Add optimized LOD models, texture compression and lazy-loaded precincts for mobile performance.
- Add an optional secure shared backend only if administrators need common edits across devices/users.
