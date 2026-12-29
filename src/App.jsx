import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Sun,
  Sunset,
  Moon,
  RotateCcw,
  Tag,
  ChevronRight,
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
} from 'lucide-react';
import CampusScene from './CampusScene.jsx';
import {
  MASTER_METRICS,
  CAMPUSES,
  CATEGORIES,
  ZONES,
  SEED_BUILDINGS,
  CAMERA_PRESETS,
  DEFAULT_SETTINGS,
} from './data.js';

const SETTINGS_KEY = 'thaiba-campus-explorer-prefs-v1';

function readPrefs() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export default function App() {
  const [settings, setSettings] = useState(readPrefs);
  const [activeCampus, setActiveCampus] = useState('all');
  const [activeCategory, setActiveCategory] = useState('all');
  const [selectedId, setSelectedId] = useState(null);
  const [selectedFloor, setSelectedFloor] = useState(null);
  const [hoveredBuilding, setHoveredBuilding] = useState(null);
  const [activePreset, setActivePreset] = useState('master');
  const [flyoverActive, setFlyoverActive] = useState(false);
  const [measurePoints, setMeasurePoints] = useState([]);
  const [sheetExpanded, setSheetExpanded] = useState(false);

  const [search, setSearch] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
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

  const zoneMap = useMemo(() => Object.fromEntries(ZONES.map((z) => [z.id, z])), []);
  const selectedBuilding = useMemo(
    () => SEED_BUILDINGS.find((b) => b.id === selectedId) || null,
    [selectedId]
  );

  const filteredBuildings = useMemo(() => {
    const q = search.trim().toLowerCase();
    return SEED_BUILDINGS.filter((b) => {
      if (activeCampus !== 'all' && b.campus !== activeCampus) return false;
      if (activeCategory !== 'all' && b.category !== activeCategory) return false;
      if (!q) return true;
      return (
        b.name.toLowerCase().includes(q) ||
        b.description?.toLowerCase().includes(q) ||
        b.facilities?.some((f) => f.toLowerCase().includes(q))
      );
    });
  }, [activeCampus, activeCategory, search]);

  const toggleSetting = (key) => setSettings((s) => ({ ...s, [key]: !s[key] }));
  const updateSetting = (key, val) => setSettings((s) => ({ ...s, [key]: val }));

  const cycleLighting = () => {
    const order = ['day', 'golden', 'night'];
    const idx = order.indexOf(settings.lighting);
    updateSetting('lighting', order[(idx + 1) % order.length]);
  };

  const selectBuilding = (b) => {
    setFlyoverActive(false);
    setSelectedId(b.id);
    setSelectedFloor(null);
    setSheetExpanded(false);
    setActivePreset('');
    setMenuOpen(false);
    const x = Number(b.x) || 0;
    const z = Number(b.z) || 0;
    const dist = Math.max(44, Math.max(b.w || 24, b.d || 18) * 1.4);
    const dirZ = b.campus === 'girls_campus' ? -1 : 1;
    sceneApi?.flyTo([x, 4, z], [x + dist * 0.45, dist * 0.7, z + dirZ * dist]);
  };

  const openFloorInterior = (b, floor) => {
    if (!b) return;
    setFlyoverActive(false);
    setSelectedFloor(floor);
    setSheetExpanded(false);
    const x = Number(b.x) || 0;
    const z = Number(b.z) || 0;
    if (floor === null) {
      const dist = Math.max(44, Math.max(b.w || 24, b.d || 18) * 1.4);
      const dirZ = b.campus === 'girls_campus' ? -1 : 1;
      sceneApi?.flyTo([x, 4, z], [x + dist * 0.45, dist * 0.7, z + dirZ * dist]);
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

  const applyPreset = (p) => {
    setFlyoverActive(false);
    setSelectedId(null);
    setSelectedFloor(null);
    setActivePreset(p.id);
    if (p.id === 'girls') setActiveCampus('girls_campus');
    else if (p.id === 'main') setActiveCampus('main_campus');
    else if (p.id === 'master') setActiveCampus('all');
    sceneApi?.flyTo(p.target, p.pos);
  };

  const toggleWalkMode = () => {
    const next = !settings.walkMode;
    setFlyoverActive(false);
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
            onClick={() => updateSetting('lighting', 'day')}
          >
            <Sun size={14} /> <span>Daylight</span>
          </button>
          <button
            className={settings.lighting === 'golden' ? 'active' : ''}
            onClick={() => updateSetting('lighting', 'golden')}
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
          <button
            className={`icon-btn ${settings.walkMode ? 'btn-active' : ''}`}
            title="Walk mode"
            onClick={toggleWalkMode}
          >
            <Footprints size={17} />
          </button>
          <button
            className={`icon-btn ${flyoverActive ? 'btn-active' : ''}`}
            title="Aerial flyover"
            onClick={() => setFlyoverActive((v) => !v)}
          >
            <Plane size={17} />
          </button>
          <button
            className={`icon-btn ${settings.autoOrbit ? 'btn-active' : ''}`}
            title={settings.autoOrbit ? 'Pause scenic orbit' : 'Auto-orbit view'}
            onClick={() => toggleSetting('autoOrbit')}
          >
            {settings.autoOrbit ? <Pause size={17} /> : <Play size={17} />}
          </button>
          <button
            className={`icon-btn ${settings.measureMode ? 'btn-active' : ''}`}
            title="Measure distance"
            onClick={toggleMeasureMode}
          >
            <Ruler size={17} />
          </button>
          <button
            className="icon-btn desktop-only"
            title="Reset overview"
            onClick={() => applyPreset(CAMERA_PRESETS[0])}
          >
            <RotateCcw size={17} />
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

          <div className="section-row">
            <span className="section-label">
              BUILDINGS &amp; PRECINCTS ({filteredBuildings.length})
            </span>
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
                      {b.campus === 'girls_campus' ? 'Girls Campus · 18°' : z?.short} · {b.floors}F
                    </span>
                  </div>
                  <ChevronRight size={14} className="landmark-arrow" />
                </button>
              );
            })}
            {!filteredBuildings.length && (
              <p className="empty-note">No buildings match the selected filter.</p>
            )}
          </div>

          <div className="side-bottom">
            <div className="section-label">PRESENTATION &amp; LAYERS</div>
            <div className="mode-select-row">
              <label>
                <Layers size={13} /> View Mode
              </label>
              <select
                value={settings.viewMode}
                onChange={(e) => updateSetting('viewMode', e.target.value)}
              >
                <option value="standard">Realistic Master Plan</option>
                <option value="architectural">Architectural White</option>
                <option value="wireframe">Wireframe Mesh</option>
                <option value="boundary">Boundary &amp; Plots</option>
                <option value="buildings_only">Buildings Only</option>
                <option value="landscape_only">Landscape Only</option>
              </select>
            </div>
            <div className="mode-select-row">
              <label>
                <Compass size={13} /> Stadium Mode
              </label>
              <select
                value={settings.sportsMode}
                onChange={(e) => updateSetting('sportsMode', e.target.value)}
              >
                <option value="sports">Football &amp; Athletics</option>
                <option value="event">Institutional Event Stage</option>
              </select>
            </div>

            <div className="layer-grid">
              <button
                className={`layer-chip ${settings.labels ? 'on' : ''}`}
                onClick={() => toggleSetting('labels')}
              >
                <Tag size={13} /> Labels
              </button>
              <button
                className={`layer-chip ${settings.showPrivacyWall ? 'on' : ''}`}
                onClick={() => toggleSetting('showPrivacyWall')}
              >
                <ShieldCheck size={13} /> Privacy Wall
              </button>
              <button
                className={`layer-chip ${settings.showTrees ? 'on' : ''}`}
                onClick={() => toggleSetting('showTrees')}
              >
                <Trees size={13} /> Landscape
              </button>
              <button
                className={`layer-chip ${settings.showDimensions ? 'on' : ''}`}
                onClick={() => toggleSetting('showDimensions')}
              >
                <Ruler size={13} /> Plot Grid
              </button>
            </div>
          </div>
        </aside>

        {menuOpen && <div className="drawer-scrim" onClick={() => setMenuOpen(false)} />}

        <section className="viewport">
          <CampusScene
            buildings={SEED_BUILDINGS}
            zones={ZONES}
            selectedBuilding={selectedBuilding}
            selectedFloor={selectedFloor}
            activeCategory={activeCategory}
            settings={settings}
            flyoverActive={flyoverActive}
            onSelectBuilding={selectBuilding}
            onHoverBuilding={setHoveredBuilding}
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
          </div>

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
                  <button
                    aria-label="Close"
                    onClick={() => {
                      setSelectedId(null);
                      setSelectedFloor(null);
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
                    <button
                      className={`inside-cta ${selectedFloor ? 'active' : ''}`}
                      onClick={() =>
                        openFloorInterior(selectedBuilding, selectedFloor ? null : 1)
                      }
                    >
                      {selectedFloor ? 'Exit Inside' : 'View Inside'}
                    </button>
                  </div>
                  <div className="floor-chips">
                    <button
                      className={selectedFloor === null ? 'active' : ''}
                      onClick={() => openFloorInterior(selectedBuilding, null)}
                    >
                      Exterior
                    </button>
                    {Array.from({ length: selectedBuilding.floors }, (_, i) => i + 1).map((f) => (
                      <button
                        key={f}
                        className={selectedFloor === f ? 'active' : ''}
                        onClick={() => openFloorInterior(selectedBuilding, f)}
                      >
                        Floor {f}
                      </button>
                    ))}
                  </div>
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
              <span>Drag to orbit · Pinch/Scroll to zoom · Tap any building for inside rooms</span>
            )}
          </div>

          {/* Mobile Quick Dock */}
          <div className="mobile-dock">
            <button onClick={() => setMenuOpen(true)}>
              <Building2 size={16} />
              <span>Explore</span>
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
              <span>Overview</span>
            </button>
          </div>
        </section>
      </main>

      <footer className="footer">
        <span>© THAIBA GARDEN GROUP OF INSTITUTIONS</span>
        <span>25-ACRE DUAL-CAMPUS MASTER PLAN · MAIN (20 AC) &amp; GIRLS (5 AC · FACING GATES)</span>
        <span>3D ARCHITECTURAL EXPLORER</span>
      </footer>

      {toast && (
        <div className="toast">
          <ShieldCheck size={15} /> {toast}
        </div>
      )}
    </div>
  );
}
