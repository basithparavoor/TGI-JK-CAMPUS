import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Sun,
  Sunset,
  Moon,
  RotateCcw,
  Tag,
  ChevronRight,
  ChevronLeft,
  ChevronUp,
  ChevronDown,
  X,
  Menu,
  Compass,
  Move3D,
  ShieldCheck,
  Trees,
  Ruler,
  Footprints,
  Plane,
  Building2,
  Layers,
  DoorOpen,
  Play,
  Pause,
  Camera,
  Share2,
  Route,
  Sparkles,
  Rows3,
  Clock,
  BarChart3,
  CloudFog,
  HelpCircle,
  RefreshCw,
  MapPin,
  SlidersHorizontal,
  Eye,
  Grid,
  Box,
  Leaf,
  Orbit,
  Trophy,
  Calendar,
  Zap,
} from 'lucide-react';
import CampusScene from './CampusScene.jsx';
import {
  MASTER_METRICS,
  CAMPUSES,
  CATEGORIES,
  ZONES,
  SEED_BUILDINGS,
  CAMERA_PRESETS,
  TOUR_STOPS,
  DEFAULT_SETTINGS,
} from './data.js';

const SETTINGS_KEY = 'thaiba-campus-explorer-prefs-v3';

const FACILITY_FILTERS = ['Lab', 'Library', 'Dining', 'Dormitory', 'Parking', 'First Aid'];

const VIEW_MODE_OPTIONS = [
  { id: 'standard', label: 'Realistic', sub: 'Master Plan', icon: Eye },
  { id: 'zoning', label: 'Zoning Map', sub: 'Precinct Colors', icon: Layers },
  { id: 'architectural', label: 'Arch White', sub: 'Studio Clay', icon: Box },
  { id: 'wireframe', label: 'Wireframe', sub: 'Structural Mesh', icon: Grid },
  { id: 'boundary', label: 'Plot Grid', sub: '20 & 5 Ac Plots', icon: Ruler },
  { id: 'buildings_only', label: 'Structures', sub: 'Buildings Only', icon: Building2 },
  { id: 'landscape_only', label: 'Botanical', sub: 'Greens Only', icon: Leaf },
];

const LAYER_TOGGLES = [
  { key: 'labels', label: '3D Building Labels', sub: 'Floating precinct & hall callouts', icon: Tag },
  { key: 'showTrees', label: 'Botanical Landscape', sub: 'Palms, shade trees & courtyards', icon: Trees },
  { key: 'showPrivacyWall', label: 'Privacy Walls & Gates', sub: "Girls' Campus 18° & precinct walls", icon: ShieldCheck },
  { key: 'showDimensions', label: 'Plot Dimensions Grid', sub: '284.6 m & 142.3 m plot bounds', icon: Ruler },
  { key: 'showCirculation', label: 'Food & Logistics Flows', sub: 'Central Kitchen delivery routes', icon: Route },
  { key: 'autoOrbit', label: 'Scenic Auto-Orbit', sub: 'Continuous slow orbital showcase', icon: Orbit },
];

function readPrefs() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function formatHour(h) {
  const hrs = Math.floor(h);
  const mins = Math.round((h - hrs) * 60);
  const suffix = hrs >= 12 ? 'PM' : 'AM';
  const h12 = hrs % 12 === 0 ? 12 : hrs % 12;
  return `${h12}:${String(mins).padStart(2, '0')} ${suffix}`;
}

export default function App() {
  const [settings, setSettings] = useState(readPrefs);
  const [activeCampus, setActiveCampus] = useState('all');
  const [activeCategory, setActiveCategory] = useState('all');
  const [selectedId, setSelectedId] = useState(() => {
    const p = new URLSearchParams(window.location.search);
    return p.get('building') || null;
  });
  const [selectedFloor, setSelectedFloor] = useState(() => {
    const f = Number(new URLSearchParams(window.location.search).get('floor'));
    return f >= 1 ? f : null;
  });
  const [explodeFloors, setExplodeFloors] = useState(false);
  const [interiorRooms, setInteriorRooms] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(null);

  const [hoveredBuilding, setHoveredBuilding] = useState(null);
  const [activePreset, setActivePreset] = useState('master');
  const [flyoverActive, setFlyoverActive] = useState(false);
  const [tourIndex, setTourIndex] = useState(null);
  const [tourPlaying, setTourPlaying] = useState(false);
  const [measurePoints, setMeasurePoints] = useState([]);
  const [sheetExpanded, setSheetExpanded] = useState(false);

  const [search, setSearch] = useState('');
  const [facilityFilter, setFacilityFilter] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [focusSpin, setFocusSpin] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [insightsOpen, setInsightsOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [sceneApi, setSceneApi] = useState(null);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors
    }
  }, [settings]);

  // Sync deep-link query params cleanly
  useEffect(() => {
    const params = new URLSearchParams();
    if (selectedId) params.set('building', selectedId);
    if (selectedFloor) params.set('floor', String(selectedFloor));
    if (activePreset && !selectedId) params.set('preset', activePreset);
    if (settings.viewMode !== 'standard') params.set('view', settings.viewMode);
    const qs = params.toString();
    const url = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    window.history.replaceState(null, '', url);
  }, [selectedId, selectedFloor, activePreset, settings.viewMode]);

  // Auto-advance Guided Master Plan Tour
  useEffect(() => {
    if (tourIndex === null || !tourPlaying) return;
    const t = setTimeout(() => {
      const next = (tourIndex + 1) % TOUR_STOPS.length;
      setTourIndex(next);
      const stop = TOUR_STOPS[next];
      sceneApi?.flyTo(stop.target, stop.pos);
    }, 5500);
    return () => clearTimeout(t);
  }, [tourIndex, tourPlaying, sceneApi]);

  const zoneMap = useMemo(() => Object.fromEntries(ZONES.map((z) => [z.id, z])), []);
  const selectedBuilding = useMemo(
    () => SEED_BUILDINGS.find((b) => b.id === selectedId) || null,
    [selectedId]
  );

  // Focus deep-linked building once sceneApi is ready
  useEffect(() => {
    if (!sceneApi) return;
    const p = new URLSearchParams(window.location.search);
    const bId = p.get('building');
    const presetId = p.get('preset');
    if (bId) {
      const b = SEED_BUILDINGS.find((x) => x.id === bId);
      if (b) {
        const dist = Math.max(44, Math.max(b.w || 24, b.d || 18) * 1.4);
        const dirZ = b.campus === 'girls_campus' ? -1 : 1;
        sceneApi.flyTo([b.x, 4, b.z], [b.x + dist * 0.45, dist * 0.7, b.z + dirZ * dist]);
      }
    } else if (presetId) {
      const pr = CAMERA_PRESETS.find((x) => x.id === presetId);
      if (pr) sceneApi.flyTo(pr.target, pr.pos);
    }
  }, [sceneApi]);

  // Global Keyboard Shortcuts (1-6 presets, T tour, M measure, Space orbit, ? help, Esc close)
  useEffect(() => {
    const onKey = (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
      if (e.key >= '1' && e.key <= '6') {
        const pr = CAMERA_PRESETS[Number(e.key) - 1];
        if (pr) applyPreset(pr);
      } else if (e.key.toLowerCase() === 't') {
        tourIndex !== null ? (setTourIndex(null), setTourPlaying(false)) : startGuidedTour();
      } else if (e.key.toLowerCase() === 'm') {
        toggleMeasureMode();
      } else if (e.key === ' ') {
        e.preventDefault();
        toggleSetting('autoOrbit');
      } else if (e.key.toLowerCase() === 'o') {
        setSettingsOpen((v) => !v);
      } else if (e.key === '?' || e.key.toLowerCase() === 'h') {
        setHelpOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setSettingsOpen(false);
        setInsightsOpen(false);
        setHelpOpen(false);
        setFocusSpin(false);
        setSelectedId(null);
        setSelectedFloor(null);
        setExplodeFloors(false);
        setSelectedRoom(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [tourIndex, settings.measureMode]);

  const filteredBuildings = useMemo(() => {
    const q = search.trim().toLowerCase();
    const f = facilityFilter.toLowerCase();
    return SEED_BUILDINGS.filter((b) => {
      if (activeCampus !== 'all' && b.campus !== activeCampus) return false;
      if (activeCategory !== 'all' && b.category !== activeCategory) return false;
      if (f && !b.facilities?.some((item) => item.toLowerCase().includes(f)) && !b.name.toLowerCase().includes(f)) {
        return false;
      }
      if (!q) return true;
      return (
        b.name.toLowerCase().includes(q) ||
        b.description?.toLowerCase().includes(q) ||
        b.facilities?.some((item) => item.toLowerCase().includes(q))
      );
    });
  }, [activeCampus, activeCategory, search, facilityFilter]);

  const campusStats = useMemo(() => {
    const totalFootprint = SEED_BUILDINGS.reduce((s, b) => s + b.w * b.d, 0);
    const totalGFA = SEED_BUILDINGS.reduce((s, b) => s + b.w * b.d * b.floors, 0);
    const totalSiteArea = 101171; // 25 acres in m²
    const openSpacePct = Math.max(0, Math.round((1 - totalFootprint / totalSiteArea) * 100));
    const mainCount = SEED_BUILDINGS.filter((b) => b.campus === 'main_campus').length;
    const girlsCount = SEED_BUILDINGS.filter((b) => b.campus === 'girls_campus').length;
    const byCat = CATEGORIES.filter((c) => c.id !== 'all').map((c) => {
      const items = SEED_BUILDINGS.filter((b) => b.category === c.id);
      const area = items.reduce((s, b) => s + b.w * b.d * b.floors, 0);
      return { ...c, count: items.length, area };
    });
    return { totalFootprint, totalGFA, openSpacePct, mainCount, girlsCount, byCat };
  }, []);

  const proximity = useMemo(() => {
    if (!selectedBuilding) return [];
    const distTo = (tx, tz) => {
      const m = Math.round(Math.hypot((selectedBuilding.x || 0) - tx, (selectedBuilding.z || 0) - tz));
      const min = Math.max(1, Math.round(m / 75));
      return { m, min };
    };
    const gateZ = selectedBuilding.campus === 'girls_campus' ? 20 : -20;
    return [
      { label: selectedBuilding.campus === 'girls_campus' ? 'Girls Gate' : 'Main Gate', ...distTo(0, gateZ) },
      { label: 'Grand Masjid', ...distTo(48, -152) },
      { label: 'Central Canteen', ...distTo(114, -46) },
    ];
  }, [selectedBuilding]);

  const toggleSetting = (key) => setSettings((s) => ({ ...s, [key]: !s[key] }));
  const updateSetting = (key, val) => setSettings((s) => ({ ...s, [key]: val }));
  const resetDefaultSettings = () => {
    setSettings(DEFAULT_SETTINGS);
    notify('Display options & scene settings restored to defaults.');
  };

  const cycleLighting = () => {
    const order = ['day', 'golden', 'night'];
    const idx = order.indexOf(settings.lighting);
    const next = order[(idx + 1) % order.length];
    setSettings((s) => ({
      ...s,
      lighting: next,
      sunHour: next === 'golden' ? 18.2 : next === 'day' ? 11.5 : s.sunHour,
    }));
  };

  const selectBuilding = (b) => {
    setFlyoverActive(false);
    setSettingsOpen(false);
    setTourIndex(null);
    setTourPlaying(false);
    setSelectedId(b.id);
    setSelectedFloor(null);
    setExplodeFloors(false);
    setSelectedRoom(null);
    setSheetExpanded(false);
    setActivePreset('');
    setMenuOpen(false);
    const x = Number(b.x) || 0;
    const z = Number(b.z) || 0;
    const dist = Math.max(44, Math.max(b.w || 24, b.d || 18) * 1.4);
    const dirZ = b.campus === 'girls_campus' ? -1 : 1;
    sceneApi?.flyTo([x, 4, z], [x + dist * 0.45, dist * 0.7, z + dirZ * dist]);
  };

  const stepBuilding = (dir) => {
    const list = filteredBuildings.length ? filteredBuildings : SEED_BUILDINGS;
    if (!list.length) return;
    const idx = list.findIndex((x) => x.id === selectedId);
    const nextIdx = idx === -1 ? 0 : (idx + dir + list.length) % list.length;
    selectBuilding(list[nextIdx]);
  };

  const openFloorInterior = (b, floor, explode = false) => {
    if (!b) return;
    setFlyoverActive(false);
    setTourIndex(null);
    setTourPlaying(false);
    setSelectedFloor(floor);
    setExplodeFloors(explode);
    setSelectedRoom(null);
    setSheetExpanded(false);
    const x = Number(b.x) || 0;
    const z = Number(b.z) || 0;
    if (floor === null && !explode) {
      const dist = Math.max(44, Math.max(b.w || 24, b.d || 18) * 1.4);
      const dirZ = b.campus === 'girls_campus' ? -1 : 1;
      sceneApi?.flyTo([x, 4, z], [x + dist * 0.45, dist * 0.7, z + dirZ * dist]);
    } else if (explode) {
      const midY = (b.floors * 7.8) / 2;
      const dist = Math.max(36, Math.max(b.w || 24, b.d || 18) * 1.35);
      const dirZ = b.campus === 'girls_campus' ? -1 : 1;
      sceneApi?.flyTo([x, midY, z], [x + dist * 0.65, midY + dist * 0.55, z + dirZ * dist]);
    } else {
      const baseY = 0.6 + (floor - 1) * 3.2;
      const dist = Math.max(22, Math.max(b.w || 24, b.d || 18) * 0.92);
      const dirZ = b.campus === 'girls_campus' ? -1 : 1;
      sceneApi?.flyTo(
        [x, baseY + 1.2, z],
        [x + dist * 0.35, baseY + dist * 0.85, z + dirZ * dist * 0.75]
      );
    }
  };

  const focusRoom = (room) => {
    setSelectedRoom(room);
    if (room?.worldPos) {
      const [wx, wy, wz] = room.worldPos;
      sceneApi?.flyTo([wx, wy, wz], [wx + 6, wy + 7.5, wz + 7]);
    }
  };

  const enterRoomWalk = () => {
    if (!selectedBuilding) return;
    const f = selectedFloor || 1;
    setExplodeFloors(false);
    setSelectedFloor(f);
    const x = Number(selectedBuilding.x) || 0;
    const z = Number(selectedBuilding.z) || 0;
    const eyeY = 0.6 + (f - 1) * 3.2 + 1.65;
    updateSetting('walkMode', true);
    sceneApi?.enterWalkMode([x - 4, eyeY, z + 0.2], [x + 6, eyeY, z]);
    notify(`Walking inside Floor ${f} · Use WASD/Arrows or Touch D-Pad`);
  };

  const applyPreset = (p) => {
    setFlyoverActive(false);
    setTourIndex(null);
    setTourPlaying(false);
    setSelectedId(null);
    setSelectedFloor(null);
    setExplodeFloors(false);
    setSelectedRoom(null);
    setActivePreset(p.id);
    if (p.id === 'girls') setActiveCampus('girls_campus');
    else if (p.id === 'main') setActiveCampus('main_campus');
    else if (p.id === 'master') setActiveCampus('all');
    sceneApi?.flyTo(p.target, p.pos);
  };

  const startGuidedTour = () => {
    setFlyoverActive(false);
    setSelectedId(null);
    setSelectedFloor(null);
    setExplodeFloors(false);
    setActivePreset('');
    setMenuOpen(false);
    setTourIndex(0);
    setTourPlaying(true);
    const stop = TOUR_STOPS[0];
    sceneApi?.flyTo(stop.target, stop.pos);
  };

  const stepTour = (dir) => {
    const idx = tourIndex === null ? 0 : (tourIndex + dir + TOUR_STOPS.length) % TOUR_STOPS.length;
    setTourIndex(idx);
    const stop = TOUR_STOPS[idx];
    sceneApi?.flyTo(stop.target, stop.pos);
  };

  const toggleWalkMode = () => {
    const next = !settings.walkMode;
    setFlyoverActive(false);
    setTourPlaying(false);
    updateSetting('walkMode', next);
    if (next) {
      sceneApi?.enterWalkMode();
      notify('Walk Mode active: Use WASD/Arrows or on-screen controls.');
    }
  };

  const toggleMeasureMode = () => {
    const next = !settings.measureMode;
    updateSetting('measureMode', next);
    if (!next) {
      sceneApi?.clearMeasure();
      setMeasurePoints([]);
    } else {
      notify('Measurement Mode: Tap two points on the ground to measure.');
    }
  };

  const handleSnapshot = () => {
    const dataUrl = sceneApi?.takeSnapshot();
    if (!dataUrl) return;
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `thaiba-garden-${selectedId || activePreset || 'campus'}.png`;
    a.click();
    notify('3D snapshot downloaded.');
  };

  const handleShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      notify('Shareable view link copied to clipboard.');
    } catch {
      notify('Copy the link from your browser address bar.');
    }
  };

  const measuredDistance = useMemo(() => {
    if (measurePoints.length !== 2) return null;
    const dx = measurePoints[1].x - measurePoints[0].x;
    const dz = measurePoints[1].z - measurePoints[0].z;
    const m = Math.hypot(dx, dz);
    return { metres: m.toFixed(1), feet: (m * 3.28084).toFixed(0) };
  }, [measurePoints]);

  const isIndoorCapable =
    selectedBuilding && !['stadium', 'courts', 'pitch'].includes(selectedBuilding.archType);
  const isDarkViewport = settings.lighting === 'night';
  const activeTourStop = tourIndex !== null ? TOUR_STOPS[tourIndex] : null;
  const activeLayerCount = LAYER_TOGGLES.filter((l) => settings[l.key]).length;
  const currentViewOption =
    VIEW_MODE_OPTIONS.find((v) => v.id === settings.viewMode) || VIEW_MODE_OPTIONS[0];
  const hasActiveFilters =
    activeCampus !== 'all' ||
    activeCategory !== 'all' ||
    Boolean(facilityFilter) ||
    Boolean(search.trim());

  const sendWalkKey = (code, down) => {
    window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code }));
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">TG</div>
          <div>
            <strong>THAIBA GARDEN</strong>
            <span>JHARKHAND STATE CENTRAL CAMPUS · 25-ACRE DUAL-CAMPUS MASTER PLAN</span>
          </div>
        </div>

        <div className="lighting-switch" role="group" aria-label="Atmosphere lighting">
          <button
            className={settings.lighting === 'day' ? 'active' : ''}
            onClick={() =>
              setSettings((s) => ({ ...s, lighting: 'day', sunHour: 11.5 }))
            }
          >
            <Sun size={14} /> <span>Daylight</span>
          </button>
          <button
            className={settings.lighting === 'golden' ? 'active' : ''}
            onClick={() =>
              setSettings((s) => ({ ...s, lighting: 'golden', sunHour: 18.2 }))
            }
          >
            <Sunset size={14} /> <span>Sunset</span>
          </button>
          <button
            className={settings.lighting === 'night' ? 'active' : ''}
            onClick={() => updateSetting('lighting', 'night')}
          >
            <Moon size={14} /> <span>Night</span>
          </button>
        </div>

        <div className="top-actions">
          <div className="action-cluster desktop-only">
            <button
              className={`icon-btn ${tourIndex !== null ? 'btn-active' : ''}`}
              title="Guided Campus Tour (T)"
              onClick={() =>
                tourIndex !== null ? (setTourIndex(null), setTourPlaying(false)) : startGuidedTour()
              }
            >
              <Sparkles size={16} />
            </button>
            <button
              className={`icon-btn ${settings.walkMode ? 'btn-active' : ''}`}
              title="Walk mode"
              onClick={toggleWalkMode}
            >
              <Footprints size={16} />
            </button>
          </div>
          <button
            className={`icon-btn ${flyoverActive ? 'btn-active' : ''}`}
            title="Aerial flyover"
            onClick={() => setFlyoverActive((v) => !v)}
          >
            <Plane size={16} />
          </button>
          <button
            className={`icon-btn ${settings.measureMode ? 'btn-active' : ''}`}
            title="Measure distance (M)"
            onClick={toggleMeasureMode}
          >
            <Ruler size={16} />
          </button>
          <span className="action-divider desktop-only" />
          <div className="action-cluster desktop-only">
            <button
              className={`icon-btn ${insightsOpen ? 'btn-active' : ''}`}
              title="Campus Analytics & Insights"
              onClick={() => setInsightsOpen((v) => !v)}
            >
              <BarChart3 size={16} />
            </button>
            <button
              className="icon-btn"
              title="Save 3D PNG Snapshot"
              onClick={handleSnapshot}
            >
              <Camera size={16} />
            </button>
            <button
              className="icon-btn"
              title="Copy shareable link"
              onClick={handleShareLink}
            >
              <Share2 size={16} />
            </button>
            <button
              className={`icon-btn ${helpOpen ? 'btn-active' : ''}`}
              title="Keyboard shortcuts (?)"
              onClick={() => setHelpOpen((v) => !v)}
            >
              <HelpCircle size={16} />
            </button>
          </div>
          <button
            className={`options-btn ${settingsOpen ? 'btn-active' : ''}`}
            title="Display Options & Scene Settings (O)"
            onClick={() => setSettingsOpen((v) => !v)}
          >
            <SlidersHorizontal size={15} />
            <span>Options</span>
          </button>
          <button
            className="icon-btn desktop-only"
            title="Reset overview"
            onClick={() => {
              setFocusSpin(false);
              applyPreset(CAMERA_PRESETS[0]);
            }}
          >
            <RotateCcw size={16} />
          </button>
          <button
            className="menu-btn"
            aria-label="Open campus menu"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <Menu size={18} />
          </button>
        </div>
      </header>

      <main className="workspace">
        <aside className={`sidebar ${menuOpen ? 'open' : ''}`}>
          <div className="side-heading">
            <div>
              <span className="eyebrow">25-ACRE DUAL-CAMPUS MASTER PLAN</span>
              <h1>Explore Both Campuses</h1>
              <p>Facing Gatehouses · Main (20 Ac) &amp; Girls (5 Ac · 18°)</p>
            </div>
            <button className="close-menu" onClick={() => setMenuOpen(false)}>
              <X size={18} />
            </button>
          </div>

          <div className="stats">
            {MASTER_METRICS.map((m) => (
              <div key={m.label}>
                <strong>{m.value}</strong>
                <span>{m.sub}</span>
              </div>
            ))}
          </div>

          <div className="campus-tabs">
            <button
              className={activeCampus === 'all' ? 'active' : ''}
              onClick={() => setActiveCampus('all')}
            >
              All ({SEED_BUILDINGS.length})
            </button>
            {CAMPUSES.map((c) => (
              <button
                key={c.id}
                className={activeCampus === c.id ? 'active' : ''}
                onClick={() => {
                  setActiveCampus(c.id);
                  const preset = CAMERA_PRESETS.find((p) =>
                    c.id === 'girls_campus' ? p.id === 'girls' : p.id === 'main'
                  );
                  if (preset) applyPreset(preset);
                }}
              >
                {c.name.replace(' Campus', '')} ({c.area})
              </button>
            ))}
          </div>

          <div className="search-wrap">
            <Search size={15} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search 32 buildings, rooms, labs..."
            />
            {search && (
              <button onClick={() => setSearch('')}>
                <X size={14} />
              </button>
            )}
          </div>

          <div className="category-pills">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                className={activeCategory === cat.id ? 'active' : ''}
                onClick={() => setActiveCategory(cat.id)}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="facility-finder">
            <span>FACILITY FINDER:</span>
            {FACILITY_FILTERS.map((f) => (
              <button
                key={f}
                className={facilityFilter === f ? 'active' : ''}
                onClick={() => setFacilityFilter(facilityFilter === f ? '' : f)}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="section-row">
            <span className="section-label">
              BUILDINGS &amp; PRECINCTS ({filteredBuildings.length})
            </span>
            {hasActiveFilters && (
              <button
                className="clear-filters-btn"
                onClick={() => {
                  setActiveCampus('all');
                  setActiveCategory('all');
                  setFacilityFilter('');
                  setSearch('');
                }}
              >
                Reset
              </button>
            )}
          </div>

          <div className="landmark-list">
            {filteredBuildings.map((b) => {
              const z = zoneMap[b.zone];
              const isSelected = selectedId === b.id;
              return (
                <button
                  key={b.id}
                  className={`landmark-item ${isSelected ? 'active' : ''}`}
                  onClick={() => selectBuilding(b)}
                >
                  <span
                    className="zone-dot-pill"
                    style={{ background: z?.color || '#d4af5a' }}
                  />
                  <div className="landmark-meta">
                    <strong>{b.name}</strong>
                    <span>
                      {b.campus === 'girls_campus' ? 'Girls Campus · 18° Facing' : z?.short}
                    </span>
                  </div>
                  <span className="floors-badge">{b.floors}F</span>
                  <ChevronRight size={14} className="landmark-arrow" />
                </button>
              );
            })}
            {!filteredBuildings.length && (
              <p className="empty-note">No buildings match the selected filter.</p>
            )}
          </div>

          <div className="side-bottom">
            <button
              className={`settings-launcher ${settingsOpen ? 'active' : ''}`}
              onClick={() => {
                setSettingsOpen((v) => !v);
                setMenuOpen(false);
              }}
            >
              <div className="launcher-icon">
                <SlidersHorizontal size={16} />
              </div>
              <div className="launcher-meta">
                <strong>Display Options &amp; Settings</strong>
                <span>
                  {settings.lighting === 'golden'
                    ? 'Sunset'
                    : settings.lighting === 'night'
                    ? 'Night'
                    : 'Daylight'}{' '}
                  · {currentViewOption.label} · {activeLayerCount}/{LAYER_TOGGLES.length} Layers
                </span>
              </div>
              <ChevronRight size={15} className="launcher-arrow" />
            </button>
          </div>
        </aside>

        {menuOpen && <div className="drawer-scrim" onClick={() => setMenuOpen(false)} />}

        <section className="viewport">
          <CampusScene
            buildings={SEED_BUILDINGS}
            zones={ZONES}
            selectedBuilding={selectedBuilding}
            selectedFloor={selectedFloor}
            explodeFloors={explodeFloors}
            activeCategory={activeCategory}
            settings={settings}
            flyoverActive={flyoverActive}
            focusSpin={focusSpin}
            onSelectBuilding={selectBuilding}
            onHoverBuilding={setHoveredBuilding}
            onSelectRoom={focusRoom}
            onInteriorRooms={setInteriorRooms}
            onMeasurePoints={setMeasurePoints}
            onReady={setSceneApi}
          />

          <div className="view-toolbar">
            {CAMERA_PRESETS.map((p) => (
              <button
                key={p.id}
                className={activePreset === p.id ? 'selected-tool' : ''}
                onClick={() => applyPreset(p)}
              >
                {p.id === 'master' && <Compass size={13} />}
                <span>{p.label}</span>
              </button>
            ))}
            <button
              className={settings.showCirculation ? 'selected-tool' : ''}
              onClick={() => toggleSetting('showCirculation')}
            >
              <Route size={13} /> <span>Flows</span>
            </button>
            <button
              className={settings.viewMode === 'zoning' ? 'selected-tool' : ''}
              onClick={() =>
                updateSetting('viewMode', settings.viewMode === 'zoning' ? 'standard' : 'zoning')
              }
            >
              <Layers size={13} /> <span>Zoning</span>
            </button>
          </div>

          {activeTourStop && (
            <div className="tour-card">
              <div className="tour-progress">
                <div style={{ width: `${((tourIndex + 1) / TOUR_STOPS.length) * 100}%` }} />
              </div>
              <div className="tour-head">
                <span className="eyebrow">
                  GUIDED TOUR · {tourIndex + 1} / {TOUR_STOPS.length}
                </span>
                <div className="tour-controls">
                  <button
                    title={tourPlaying ? 'Pause tour' : 'Resume tour'}
                    onClick={() => setTourPlaying((p) => !p)}
                  >
                    {tourPlaying ? <Pause size={13} /> : <Play size={13} />}
                  </button>
                  <button title="Previous stop" onClick={() => stepTour(-1)}>
                    <ChevronLeft size={14} />
                  </button>
                  <button title="Next stop" onClick={() => stepTour(1)}>
                    <ChevronRight size={14} />
                  </button>
                  <button
                    title="End tour"
                    onClick={() => {
                      setTourIndex(null);
                      setTourPlaying(false);
                    }}
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>
              <h3>{activeTourStop.title}</h3>
              <p>{activeTourStop.description}</p>
            </div>
          )}

          {settings.measureMode && (
            <div className="measure-banner">
              <Ruler size={14} />
              <span>
                {measuredDistance
                  ? `Distance: ${measuredDistance.metres} m (${measuredDistance.feet} ft)`
                  : measurePoints.length === 1
                  ? 'Tap second point...'
                  : 'Tap two points to measure'}
              </span>
              <button
                onClick={() => {
                  sceneApi?.clearMeasure();
                  setMeasurePoints([]);
                }}
              >
                Clear
              </button>
            </div>
          )}

          {settings.walkMode && (
            <>
              <div className="walk-banner">
                <Footprints size={14} />
                <span>Walk Mode · Drag to look</span>
                <button onClick={toggleWalkMode}>Exit</button>
              </div>
              <div className="touch-walk-pad" aria-label="Touch walking controls">
                <button
                  onPointerDown={() => sendWalkKey('KeyW', true)}
                  onPointerUp={() => sendWalkKey('KeyW', false)}
                  onPointerLeave={() => sendWalkKey('KeyW', false)}
                >
                  ▲
                </button>
                <div className="pad-mid">
                  <button
                    onPointerDown={() => sendWalkKey('KeyA', true)}
                    onPointerUp={() => sendWalkKey('KeyA', false)}
                    onPointerLeave={() => sendWalkKey('KeyA', false)}
                  >
                    ◀
                  </button>
                  <button
                    onPointerDown={() => sendWalkKey('KeyS', true)}
                    onPointerUp={() => sendWalkKey('KeyS', false)}
                    onPointerLeave={() => sendWalkKey('KeyS', false)}
                  >
                    ▼
                  </button>
                  <button
                    onPointerDown={() => sendWalkKey('KeyD', true)}
                    onPointerUp={() => sendWalkKey('KeyD', false)}
                    onPointerLeave={() => sendWalkKey('KeyD', false)}
                  >
                    ▶
                  </button>
                </div>
              </div>
            </>
          )}

          {settingsOpen && (
            <>
              <div className="settings-scrim" onClick={() => setSettingsOpen(false)} />
              <div className="settings-drawer" role="dialog" aria-label="Display Options and Settings">
                <div className="settings-head">
                  <div>
                    <span className="eyebrow">SCENE &amp; RENDER CONTROLS</span>
                    <h2>Display Options &amp; Settings</h2>
                  </div>
                  <div className="settings-head-actions">
                    <button
                      className="settings-reset-btn"
                      title="Restore default settings"
                      onClick={resetDefaultSettings}
                    >
                      <RotateCcw size={13} /> Reset
                    </button>
                    <button
                      className="settings-close-btn"
                      aria-label="Close settings"
                      onClick={() => setSettingsOpen(false)}
                    >
                      <X size={16} />
                    </button>
                  </div>
                </div>

                <div className="settings-body">
                  {/* Atmosphere & Sun Path */}
                  <div className="settings-card">
                    <div className="settings-card-title">
                      <Sun size={13} /> ATMOSPHERE &amp; SUN PATH
                    </div>
                    <div className="segmented-3">
                      <button
                        className={settings.lighting === 'day' ? 'active' : ''}
                        onClick={() =>
                          setSettings((s) => ({ ...s, lighting: 'day', sunHour: 11.5 }))
                        }
                      >
                        <Sun size={14} /> Daylight
                      </button>
                      <button
                        className={settings.lighting === 'golden' ? 'active' : ''}
                        onClick={() =>
                          setSettings((s) => ({ ...s, lighting: 'golden', sunHour: 18.2 }))
                        }
                      >
                        <Sunset size={14} /> Sunset
                      </button>
                      <button
                        className={settings.lighting === 'night' ? 'active' : ''}
                        onClick={() => updateSetting('lighting', 'night')}
                      >
                        <Moon size={14} /> Night
                      </button>
                    </div>

                    {settings.lighting !== 'night' && (
                      <div className="sun-slider-box refined">
                        <div className="sun-slider-head">
                          <span>
                            <Clock size={12} /> Solar Elevation Time
                          </span>
                          <strong>{formatHour(settings.sunHour)}</strong>
                        </div>
                        <input
                          type="range"
                          min="6"
                          max="19.5"
                          step="0.25"
                          value={settings.sunHour}
                          onChange={(e) => updateSetting('sunHour', Number(e.target.value))}
                        />
                        <div className="sun-presets">
                          <button onClick={() => setSettings((s) => ({ ...s, lighting: 'day', sunHour: 7.5 }))}>
                            Dawn 7:30
                          </button>
                          <button onClick={() => setSettings((s) => ({ ...s, lighting: 'day', sunHour: 12 }))}>
                            Noon 12:00
                          </button>
                          <button onClick={() => setSettings((s) => ({ ...s, lighting: 'golden', sunHour: 17.75 }))}>
                            Golden 5:45
                          </button>
                        </div>
                      </div>
                    )}

                    <button
                      type="button"
                      role="switch"
                      aria-checked={settings.mist}
                      className="toggle-row compact-row"
                      onClick={() => toggleSetting('mist')}
                    >
                      <div className="toggle-row-left">
                        <span className="toggle-icon">
                          <CloudFog size={14} />
                        </span>
                        <div>
                          <strong>Morning Atmospheric Mist</strong>
                          <small>Soft depth haze across distant trees &amp; hills</small>
                        </div>
                      </div>
                      <span className={`toggle-pill ${settings.mist ? 'on' : ''}`}>
                        <i />
                      </span>
                    </button>
                  </div>

                  {/* Visual Render Mode */}
                  <div className="settings-card">
                    <div className="settings-card-title">
                      <Layers size={13} /> VISUAL RENDER MODE
                    </div>
                    <div className="viewmode-grid">
                      {VIEW_MODE_OPTIONS.map((opt) => {
                        const Icon = opt.icon;
                        const active = settings.viewMode === opt.id;
                        return (
                          <button
                            key={opt.id}
                            className={`viewmode-card ${active ? 'active' : ''}`}
                            onClick={() => updateSetting('viewMode', opt.id)}
                          >
                            <Icon size={15} />
                            <div>
                              <strong>{opt.label}</strong>
                              <span>{opt.sub}</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Precinct Mode & Graphics Quality */}
                  <div className="settings-card">
                    <div className="settings-card-title">
                      <Compass size={13} /> PRECINCT &amp; PERFORMANCE
                    </div>
                    <div className="setting-sublabel">Sports &amp; Events Ground Configuration</div>
                    <div className="segmented-2">
                      <button
                        className={settings.sportsMode === 'sports' ? 'active' : ''}
                        onClick={() => updateSetting('sportsMode', 'sports')}
                      >
                        <Trophy size={13} /> Football &amp; Track
                      </button>
                      <button
                        className={settings.sportsMode === 'event' ? 'active' : ''}
                        onClick={() => updateSetting('sportsMode', 'event')}
                      >
                        <Calendar size={13} /> Event Canopy Stage
                      </button>
                    </div>

                    <div className="setting-sublabel" style={{ marginTop: 10 }}>
                      3D Rendering Fidelity
                    </div>
                    <div className="segmented-2">
                      <button
                        className={settings.quality === 'high' ? 'active' : ''}
                        onClick={() => updateSetting('quality', 'high')}
                      >
                        <Sparkles size={13} /> High FX Shadows
                      </button>
                      <button
                        className={settings.quality === 'balanced' ? 'active' : ''}
                        onClick={() => updateSetting('quality', 'balanced')}
                      >
                        <Zap size={13} /> 60fps Eco Mode
                      </button>
                    </div>

                    {settings.quality === 'high' && (
                      <div className="toggle-list" style={{ marginTop: 10 }}>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={settings.bloom !== false}
                          className="toggle-row"
                          onClick={() => updateSetting('bloom', settings.bloom === false)}
                        >
                          <div className="toggle-row-left">
                            <span className={`toggle-icon ${settings.bloom !== false ? 'on' : ''}`}>
                              <Sparkles size={14} />
                            </span>
                            <div>
                              <strong>Emissive HDR Bloom</strong>
                              <small>Selective glow on lamps, domes &amp; night glass</small>
                            </div>
                          </div>
                          <span className={`toggle-pill ${settings.bloom !== false ? 'on' : ''}`}>
                            <i />
                          </span>
                        </button>

                        <button
                          type="button"
                          role="switch"
                          aria-checked={settings.volumetrics !== false}
                          className="toggle-row"
                          onClick={() => updateSetting('volumetrics', settings.volumetrics === false)}
                        >
                          <div className="toggle-row-left">
                            <span className={`toggle-icon ${settings.volumetrics !== false ? 'on' : ''}`}>
                              <Sun size={14} />
                            </span>
                            <div>
                              <strong>Volumetric Light Shafts</strong>
                              <small>Dynamic solar god-rays &amp; gate light cones</small>
                            </div>
                          </div>
                          <span className={`toggle-pill ${settings.volumetrics !== false ? 'on' : ''}`}>
                            <i />
                          </span>
                        </button>

                        <button
                          type="button"
                          role="switch"
                          aria-checked={settings.colorGrading !== false}
                          className="toggle-row"
                          onClick={() => updateSetting('colorGrading', settings.colorGrading === false)}
                        >
                          <div className="toggle-row-left">
                            <span className={`toggle-icon ${settings.colorGrading !== false ? 'on' : ''}`}>
                              <Eye size={14} />
                            </span>
                            <div>
                              <strong>Filmic Color Grading</strong>
                              <small>ACES tone contrast, vibrance &amp; architectural vignette</small>
                            </div>
                          </div>
                          <span className={`toggle-pill ${settings.colorGrading !== false ? 'on' : ''}`}>
                            <i />
                          </span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Architectural Layers & Guides */}
                  <div className="settings-card">
                    <div className="settings-card-title">
                      <SlidersHorizontal size={13} /> LAYERS &amp; ARCHITECTURAL GUIDES
                    </div>
                    <div className="toggle-list">
                      {LAYER_TOGGLES.map((item) => {
                        const Icon = item.icon;
                        const checked = Boolean(settings[item.key]);
                        return (
                          <button
                            key={item.key}
                            type="button"
                            role="switch"
                            aria-checked={checked}
                            className="toggle-row"
                            onClick={() => toggleSetting(item.key)}
                          >
                            <div className="toggle-row-left">
                              <span className={`toggle-icon ${checked ? 'on' : ''}`}>
                                <Icon size={14} />
                              </span>
                              <div>
                                <strong>{item.label}</strong>
                                <small>{item.sub}</small>
                              </div>
                            </div>
                            <span className={`toggle-pill ${checked ? 'on' : ''}`}>
                              <i />
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {selectedBuilding && (
            <div className={`detail-card ${sheetExpanded ? 'expanded' : ''}`}>
              <button
                className="sheet-grab"
                aria-label="Expand or collapse building details"
                onClick={() => setSheetExpanded((v) => !v)}
              >
                <span />
                {sheetExpanded ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
              </button>

              <div className="detail-top">
                <span className="eyebrow">
                  {selectedBuilding.campus === 'girls_campus'
                    ? 'GIRLS CAMPUS · 5 ACRES · 18°'
                    : 'MAIN CAMPUS · 20 ACRES'}
                </span>
                <div className="detail-nav">
                  <button title="Previous building" onClick={() => stepBuilding(-1)}>
                    <ChevronLeft size={14} />
                  </button>
                  <button title="Next building" onClick={() => stepBuilding(1)}>
                    <ChevronRight size={14} />
                  </button>
                  <button
                    className={focusSpin ? 'nav-spin-active' : ''}
                    title="360° Building Inspect Orbit"
                    onClick={() => setFocusSpin((v) => !v)}
                  >
                    <RefreshCw size={14} />
                  </button>
                  <button title="Share building view" onClick={handleShareLink}>
                    <Share2 size={14} />
                  </button>
                  <button
                    aria-label="Close"
                    onClick={() => {
                      setFocusSpin(false);
                      setSelectedId(null);
                      setSelectedFloor(null);
                      setExplodeFloors(false);
                      setSelectedRoom(null);
                    }}
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>

              <h2>{selectedBuilding.name}</h2>

              {isIndoorCapable && (
                <div className="floor-bar">
                  <div className="floor-bar-head">
                    <span>
                      <DoorOpen size={13} /> INSIDE CUTAWAY &amp; ROOMS
                    </span>
                    <div className="inside-btn-group">
                      {selectedBuilding.floors > 1 && (
                        <button
                          className={`inside-mini ${explodeFloors ? 'active' : ''}`}
                          title="Explode all floors vertically"
                          onClick={() =>
                            openFloorInterior(
                              selectedBuilding,
                              explodeFloors ? null : 1,
                              !explodeFloors
                            )
                          }
                        >
                          <Rows3 size={12} /> Explode
                        </button>
                      )}
                      {(selectedFloor || explodeFloors) && (
                        <button
                          className="inside-mini"
                          title="Walk inside at eye level"
                          onClick={enterRoomWalk}
                        >
                          <Footprints size={12} /> Walk Room
                        </button>
                      )}
                      <button
                        className={`inside-cta ${selectedFloor || explodeFloors ? 'active' : ''}`}
                        onClick={() =>
                          openFloorInterior(
                            selectedBuilding,
                            selectedFloor || explodeFloors ? null : 1,
                            false
                          )
                        }
                      >
                        {selectedFloor || explodeFloors ? 'Exit Inside' : 'View Inside'}
                      </button>
                    </div>
                  </div>
                  <div className="floor-chips">
                    <button
                      className={selectedFloor === null && !explodeFloors ? 'active' : ''}
                      onClick={() => openFloorInterior(selectedBuilding, null, false)}
                    >
                      Exterior
                    </button>
                    {Array.from({ length: selectedBuilding.floors }, (_, i) => i + 1).map((f) => (
                      <button
                        key={f}
                        className={selectedFloor === f && !explodeFloors ? 'active' : ''}
                        onClick={() => openFloorInterior(selectedBuilding, f, false)}
                      >
                        Floor {f}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Interactive 2D SVG Floor-Plan Minimap */}
              {interiorRooms.length > 0 && (
                <div className="floorplan-box">
                  <div className="floorplan-head">
                    <span>
                      2D FLOOR SCHEMATIC · FLOOR {selectedFloor || 1}
                    </span>
                    <small>Tap room to inspect</small>
                  </div>
                  <svg
                    className="floorplan-svg"
                    viewBox={`${-interiorRooms[0].w / 2 - 1} ${-interiorRooms[0].d / 2 - 1} ${
                      interiorRooms[0].w + 2
                    } ${interiorRooms[0].d + 2}`}
                  >
                    <rect
                      x={-interiorRooms[0].w / 2}
                      y={-interiorRooms[0].d / 2}
                      width={interiorRooms[0].w}
                      height={interiorRooms[0].d}
                      fill="rgba(16, 40, 29, 0.9)"
                      stroke="#d6b66b"
                      strokeWidth="0.4"
                    />
                    {interiorRooms.map((rm) => {
                      const active = selectedRoom?.id === rm.id;
                      return (
                        <g
                          key={rm.id}
                          style={{ cursor: 'pointer' }}
                          onClick={() => focusRoom(rm)}
                        >
                          <rect
                            x={rm.lx - rm.rw / 2}
                            y={rm.lz - rm.rd / 2}
                            width={rm.rw}
                            height={rm.rd}
                            rx="0.5"
                            fill={active ? 'rgba(214, 182, 107, 0.35)' : 'rgba(37, 74, 56, 0.85)'}
                            stroke={active ? '#ffe399' : 'rgba(214, 182, 107, 0.45)'}
                            strokeWidth={active ? '0.5' : '0.25'}
                          />
                          <text
                            x={rm.lx}
                            y={rm.lz + 0.4}
                            textAnchor="middle"
                            fill="#f6efe0"
                            fontSize="1.35"
                            fontWeight="700"
                          >
                            {rm.name.slice(0, 14)}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>
              )}

              {selectedRoom && (
                <div className="room-info-box">
                  <div className="room-info-head">
                    <strong>{selectedRoom.name}</strong>
                    <button onClick={() => setSelectedRoom(null)}>
                      <X size={13} />
                    </button>
                  </div>
                  <div className="room-info-meta">
                    <span>{selectedRoom.area} m²</span>
                    <span>·</span>
                    <span>{selectedRoom.capacity}</span>
                  </div>
                  <small>{selectedRoom.equipment}</small>
                </div>
              )}

              <p className="detail-summary">{selectedBuilding.description}</p>

              <div className="building-specs">
                <div>
                  <span>FOOTPRINT</span>
                  <strong>
                    {selectedBuilding.w} × {selectedBuilding.d} m
                  </strong>
                </div>
                <div>
                  <span>AREA</span>
                  <strong>
                    {Math.round(selectedBuilding.w * selectedBuilding.d).toLocaleString()} m²
                  </strong>
                </div>
                <div>
                  <span>ORIENTATION</span>
                  <strong>
                    {selectedBuilding.floors}F · {selectedBuilding.rotDeg || 0}°
                  </strong>
                </div>
              </div>

              <div className="proximity-row">
                {proximity.map((p) => (
                  <div key={p.label}>
                    <MapPin size={11} />
                    <span>
                      {p.label}: <strong>{p.m} m</strong> ({p.min} min)
                    </span>
                  </div>
                ))}
              </div>

              <div className="section-label" style={{ marginTop: 12, marginBottom: 7 }}>
                INTERNAL SPACES &amp; FACILITIES
              </div>
              <div className="facility-grid">
                {(selectedBuilding.facilities || []).map((item) => (
                  <div key={item}>
                    <span />
                    {item}
                  </div>
                ))}
              </div>

              <div className="card-foot">
                <button className="foot-link" onClick={() => selectBuilding(selectedBuilding)}>
                  <Compass size={13} /> Focus Exterior
                </button>
                <span>{selectedBuilding.status || 'Master Plan'}</span>
              </div>
            </div>
          )}

          <div className={`north ${isDarkViewport ? 'light-ink' : ''}`}>
            <span>N</span>
            <div />
          </div>
          <div className={`scale ${isDarkViewport ? 'light-ink' : ''}`}>
            <span>0</span>
            <i />
            <span>50 m</span>
          </div>

          <div className="scene-hint">
            <Move3D size={14} />
            {hoveredBuilding ? (
              <span>
                Tap to inspect <strong>{hoveredBuilding.name}</strong>
              </span>
            ) : (
              <span>Drag to orbit · Scroll to zoom · Tap any building or inside room</span>
            )}
          </div>

          <div className="mobile-dock">
            <button onClick={() => setMenuOpen(true)}>
              <Building2 size={16} />
              <span>Explore</span>
            </button>
            <button
              className={tourIndex !== null ? 'active' : ''}
              onClick={() =>
                tourIndex !== null ? (setTourIndex(null), setTourPlaying(false)) : startGuidedTour()
              }
            >
              <Sparkles size={16} />
              <span>Tour</span>
            </button>
            <button onClick={cycleLighting}>
              {settings.lighting === 'night' ? (
                <Moon size={16} />
              ) : settings.lighting === 'golden' ? (
                <Sunset size={16} />
              ) : (
                <Sun size={16} />
              )}
              <span>{settings.lighting}</span>
            </button>
            <button className={settings.walkMode ? 'active' : ''} onClick={toggleWalkMode}>
              <Footprints size={16} />
              <span>Walk</span>
            </button>
            <button onClick={() => applyPreset(CAMERA_PRESETS[0])}>
              <RotateCcw size={16} />
              <span>Reset</span>
            </button>
          </div>
        </section>
      </main>

      <footer className="footer">
        <span>© THAIBA GARDEN GROUP OF INSTITUTIONS</span>
        <span>25-ACRE DUAL-CAMPUS MASTER PLAN · MAIN (20 AC) &amp; GIRLS (5 AC · FACING GATES)</span>
        <span>3D ARCHITECTURAL EXPLORER</span>
      </footer>

      {insightsOpen && (
        <div className="modal-backdrop" onClick={() => setInsightsOpen(false)}>
          <div className="info-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <div>
                <span className="eyebrow">MASTER PLAN ANALYTICS</span>
                <h2>25-Acre Dual-Campus Insights</h2>
              </div>
              <button onClick={() => setInsightsOpen(false)}>
                <X size={17} />
              </button>
            </div>
            <div className="insight-kpis">
              <div>
                <strong>25 Acres</strong>
                <span>101,171 m² Total Site</span>
              </div>
              <div>
                <strong>{Math.round(campusStats.totalGFA).toLocaleString()} m²</strong>
                <span>Gross Built-Up Area</span>
              </div>
              <div>
                <strong>{campusStats.openSpacePct}%</strong>
                <span>Open Green &amp; Plaza Space</span>
              </div>
              <div>
                <strong>
                  {campusStats.mainCount} / {campusStats.girlsCount}
                </strong>
                <span>Main / Girls Buildings</span>
              </div>
            </div>
            <div className="section-label" style={{ margin: '14px 0 8px' }}>
              GROSS AREA BY PRECINCT CATEGORY
            </div>
            <div className="cat-bars">
              {campusStats.byCat.map((c) => {
                const pct = Math.min(100, Math.round((c.area / campusStats.totalGFA) * 100));
                return (
                  <div key={c.id} className="cat-bar-row">
                    <div className="cat-bar-label">
                      <span>
                        {c.label} ({c.count})
                      </span>
                      <strong>
                        {Math.round(c.area).toLocaleString()} m² · {pct}%
                      </strong>
                    </div>
                    <div className="cat-bar-track">
                      <div style={{ width: `${Math.max(4, pct)}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {helpOpen && (
        <div className="modal-backdrop" onClick={() => setHelpOpen(false)}>
          <div className="info-modal compact" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <div>
                <span className="eyebrow">NAVIGATION GUIDE</span>
                <h2>Keyboard &amp; 3D Shortcuts</h2>
              </div>
              <button onClick={() => setHelpOpen(false)}>
                <X size={17} />
              </button>
            </div>
            <div className="shortcut-grid">
              <div><kbd>1</kbd>–<kbd>6</kbd><span>Camera Presets</span></div>
              <div><kbd>WASD</kbd><span>Walk Mode Movement</span></div>
              <div><kbd>T</kbd><span>Start / Stop Guided Tour</span></div>
              <div><kbd>Space</kbd><span>Toggle Scenic Auto-Orbit</span></div>
              <div><kbd>M</kbd><span>Measure Point Distance</span></div>
              <div><kbd>O</kbd><span>Display Options &amp; Settings</span></div>
              <div><kbd>?</kbd><span>Toggle Shortcuts Guide</span></div>
              <div><kbd>Esc</kbd><span>Close Selection / Modal</span></div>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="toast">
          <ShieldCheck size={15} /> {toast}
        </div>
      )}
    </div>
  );
}
