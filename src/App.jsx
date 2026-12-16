import React, { useEffect, useMemo, useRef, useState } from 'react';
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
  Settings2,
  Plus,
  Download,
  Upload,
  Save,
  Trash2,
  Building2,
  Layers,
  Archive,
  Box,
  Image as ImageIcon,
  DoorOpen,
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
import {
  CURRENT_SCHEMA_VERSION,
  readLocalSettings,
  writeLocalSettings,
  readWorkspace,
  writeWorkspace,
  saveMigrationBackup,
  saveAsset,
  readAllAssets,
  deleteAsset,
  downloadJSONBackup,
  downloadZIPBackup,
  readJSONBackup,
} from './storage.js';

export default function App() {
  const [buildings, setBuildings] = useState(SEED_BUILDINGS);
  const [zones, setZones] = useState(ZONES);
  const [presets, setPresets] = useState(CAMERA_PRESETS);
  const [assets, setAssets] = useState({});
  const [settings, setSettings] = useState(() => readLocalSettings(DEFAULT_SETTINGS));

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
  const [adminOpen, setAdminOpen] = useState(false);
  const [editor, setEditor] = useState(null);
  const [toast, setToast] = useState('');
  const [ready, setReady] = useState(false);
  const [sceneApi, setSceneApi] = useState(null);
  const importRef = useRef(null);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  useEffect(() => {
    (async () => {
      try {
        const [saved, loadedAssets] = await Promise.all([readWorkspace(), readAllAssets()]);
        if (loadedAssets) setAssets(loadedAssets);

        if (saved && Array.isArray(saved.buildings)) {
          const isOldSchema =
            !saved.schemaVersion ||
            saved.schemaVersion < CURRENT_SCHEMA_VERSION ||
            !saved.buildings.some((b) => b.campus === 'girls_campus');

          if (isOldSchema) {
            await saveMigrationBackup(saved);
            const oldById = Object.fromEntries(saved.buildings.map((b) => [b.id, b]));
            const merged = SEED_BUILDINGS.map((seed) => {
              const prev = oldById[seed.id];
              return prev
                ? {
                    ...seed,
                    name: prev.name || seed.name,
                    description:
                      prev.description && !prev.description.includes('Conceptual building massing')
                        ? prev.description
                        : seed.description,
                    status: prev.status && prev.status !== 'Conceptual' ? prev.status : seed.status,
                    customImage: prev.customImage || '',
                    customModelName: prev.customModelName || '',
                  }
                : seed;
            });
            const seedIds = new Set(SEED_BUILDINGS.map((s) => s.id));
            const customBuildings = saved.buildings
              .filter((b) => !seedIds.has(b.id))
              .map((b) => ({
                ...b,
                campus: b.campus || 'main_campus',
                category: b.category || 'academic',
                rotDeg: b.rotDeg || 0,
              }));
            setBuildings([...merged, ...customBuildings]);
          } else {
            setBuildings(saved.buildings);
          }
          if (Array.isArray(saved.zones) && saved.zones.length && (saved.schemaVersion || 0) >= CURRENT_SCHEMA_VERSION) {
            setZones(saved.zones);
          }
          if (Array.isArray(saved.presets) && saved.presets.length) {
            setPresets(saved.presets);
          }
        }
      } catch (e) {
        console.warn('Workspace load warning:', e);
      } finally {
        setReady(true);
      }
    })();
  }, []);

  useEffect(() => {
    writeLocalSettings(settings);
  }, [settings]);

  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => {
      writeWorkspace({ buildings, zones, presets }).catch((err) => {
        notify(err.message || 'Could not save workspace locally.');
      });
    }, 300);
    return () => clearTimeout(t);
  }, [buildings, zones, presets, ready]);

  const zoneMap = useMemo(() => Object.fromEntries(zones.map((z) => [z.id, z])), [zones]);
  const selectedBuilding = useMemo(
    () => buildings.find((b) => b.id === selectedId) || null,
    [buildings, selectedId]
  );

  const filteredBuildings = useMemo(() => {
    const q = search.trim().toLowerCase();
    return buildings.filter((b) => {
      if (activeCampus !== 'all' && b.campus !== activeCampus) return false;
      if (activeCategory !== 'all' && b.category !== activeCategory) return false;
      if (!q) return true;
      return (
        b.name.toLowerCase().includes(q) ||
        b.description?.toLowerCase().includes(q) ||
        b.facilities?.some((f) => f.toLowerCase().includes(q))
      );
    });
  }, [buildings, activeCampus, activeCategory, search]);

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
      sceneApi?.flyTo([x, baseY + 1.2, z], [x + dist * 0.35, baseY + dist * 0.85, z + dirZ * dist * 0.75]);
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

  const openEditor = (b = null) => {
    if (b) {
      setEditor({ ...b, facilitiesText: (b.facilities || []).join('\n') });
    } else {
      setEditor({
        id: `custom-${Date.now()}`,
        name: 'New Campus Building',
        campus: activeCampus === 'girls_campus' ? 'girls_campus' : 'main_campus',
        zone: activeCampus === 'girls_campus' ? 'girls_campus_zone' : 'central_office',
        category: 'academic',
        archType: 'block',
        x: 0,
        z: activeCampus === 'girls_campus' ? 80 : -150,
        w: 24,
        d: 18,
        floors: 3,
        rotDeg: activeCampus === 'girls_campus' ? 18 : 0,
        color: '',
        status: 'Proposed',
        description: 'Enter architectural description and purpose.',
        facilitiesText: 'Reception\nClassrooms\nFaculty Room',
        customImage: '',
        customModelName: '',
      });
    }
  };

  const saveEditor = () => {
    if (!editor.name.trim()) {
      notify('Building name is required.');
      return;
    }
    const clean = {
      ...editor,
      x: Number(editor.x) || 0,
      z: Number(editor.z) || 0,
      w: Math.max(8, Number(editor.w) || 20),
      d: Math.max(8, Number(editor.d) || 16),
      floors: Math.max(1, Math.min(20, Number(editor.floors) || 2)),
      rotDeg: Number(editor.rotDeg) || 0,
      facilities: (editor.facilitiesText || '')
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
    };
    delete clean.facilitiesText;

    setBuildings((prev) =>
      prev.some((b) => b.id === clean.id)
        ? prev.map((b) => (b.id === clean.id ? clean : b))
        : [...prev, clean]
    );
    setSelectedId(clean.id);
    setEditor(null);
    notify('Building saved locally in IndexedDB.');
  };

  const removeBuilding = async (id) => {
    if (!confirm('Delete this building from your local workspace?')) return;
    setBuildings((prev) => prev.filter((b) => b.id !== id));
    if (assets[id]) {
      await deleteAsset(id);
      setAssets((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    }
    setSelectedId(null);
    setSelectedFloor(null);
    notify('Building removed locally.');
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setEditor((ed) => ({ ...ed, customImage: reader.result }));
    reader.readAsDataURL(file);
  };

  const handleGLBUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !editor) return;
    try {
      const buffer = await file.arrayBuffer();
      const record = { name: file.name, buffer, updatedAt: new Date().toISOString() };
      await saveAsset(editor.id, record);
      setAssets((prev) => ({ ...prev, [editor.id]: record }));
      setEditor((ed) => ({ ...ed, customModelName: file.name }));
      notify(`3D model "${file.name}" linked in IndexedDB.`);
    } catch (err) {
      notify(err.message || 'Could not store 3D model.');
    }
  };

  const exportJSON = () => {
    downloadJSONBackup({ buildings, zones, presets, settings });
    notify('JSON backup exported.');
  };

  const exportZIP = () => {
    downloadZIPBackup({ buildings, zones, presets, settings }, assets);
    notify('ZIP backup with assets exported.');
  };

  const importBackup = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const data = await readJSONBackup(file);
      if (!confirm('Restore campus workspace from this JSON backup?')) return;
      setBuildings(data.buildings);
      if (Array.isArray(data.zones)) setZones(data.zones);
      if (Array.isArray(data.presets)) setPresets(data.presets);
      if (data.settings) setSettings({ ...DEFAULT_SETTINGS, ...data.settings });
      setSelectedId(null);
      setSelectedFloor(null);
      notify('Campus workspace restored from backup.');
    } catch (err) {
      notify(err.message || 'Invalid backup file.');
    } finally {
      e.target.value = '';
    }
  };

  const resetMasterPlan = () => {
    if (!confirm('Restore the default 25-acre Dual-Campus Master Plan? Export a backup first if needed.')) return;
    setBuildings(SEED_BUILDINGS);
    setZones(ZONES);
    setPresets(CAMERA_PRESETS);
    setSettings(DEFAULT_SETTINGS);
    setSelectedId(null);
    setSelectedFloor(null);
    notify('Default 25-acre Master Plan restored.');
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
            className={`icon-btn ${settings.measureMode ? 'btn-active' : ''}`}
            title="Measure distance"
            onClick={toggleMeasureMode}
          >
            <Ruler size={17} />
          </button>
          <button
            className={`icon-btn ${adminOpen ? 'btn-active' : ''}`}
            title="Manage & backups"
            onClick={() => setAdminOpen((v) => !v)}
          >
            <Settings2 size={17} />
          </button>
          <button
            className="icon-btn desktop-only"
            title="Reset overview"
            onClick={() => applyPreset(presets[0])}
          >
            <RotateCcw size={17} />
          </button>
          <button className="menu-btn" aria-label="Open campus menu" onClick={() => setMenuOpen(!menuOpen)}>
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
              All ({buildings.length})
            </button>
            {CAMPUSES.map((c) => (
              <button
                key={c.id}
                className={activeCampus === c.id ? 'active' : ''}
                onClick={() => {
                  setActiveCampus(c.id);
                  const preset = presets.find((p) =>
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
            buildings={buildings}
            zones={zones}
            assets={assets}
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
            {presets.map((p) => (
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
                  {adminOpen && (
                    <>
                      <button title="Edit building" onClick={() => openEditor(selectedBuilding)}>
                        <Settings2 size={15} />
                      </button>
                      <button
                        title="Delete building"
                        onClick={() => removeBuilding(selectedBuilding.id)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </>
                  )}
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

              {selectedBuilding.customImage && (
                <img
                  src={selectedBuilding.customImage}
                  alt={selectedBuilding.name}
                  className="building-photo"
                />
              )}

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
                <span>
                  {selectedBuilding.customModelName
                    ? `GLB: ${selectedBuilding.customModelName}`
                    : selectedBuilding.status || 'Master Plan'}
                </span>
              </div>
            </div>
          )}

          {adminOpen && (
            <div className="admin-panel">
              <div className="admin-head">
                <div>
                  <span className="eyebrow">INDEXEDDB WORKSPACE</span>
                  <h3>Campus Manager</h3>
                </div>
                <button onClick={() => setAdminOpen(false)}>
                  <X size={16} />
                </button>
              </div>
              <p>All building edits, images &amp; GLB models persist locally in your browser.</p>
              <div className="admin-actions">
                <button onClick={() => openEditor()}>
                  <Plus size={14} /> Add Building
                </button>
                <button onClick={exportJSON}>
                  <Download size={14} /> JSON Backup
                </button>
                <button onClick={exportZIP}>
                  <Archive size={14} /> ZIP + Assets
                </button>
                <button onClick={() => importRef.current?.click()}>
                  <Upload size={14} /> Restore JSON
                </button>
              </div>
              <button className="reset-link" onClick={resetMasterPlan}>
                <RotateCcw size={13} /> Reset to Default 25-Acre Plan
              </button>
              <div className="admin-count">{buildings.length} buildings · IndexedDB active</div>
              <div className="admin-list">
                {buildings.map((b) => (
                  <button key={b.id} onClick={() => openEditor(b)}>
                    <Building2 size={13} />
                    <span>{b.name}</span>
                    <ChevronRight size={13} />
                  </button>
                ))}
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
            <button
              className={settings.walkMode ? 'active' : ''}
              onClick={toggleWalkMode}
            >
              <Footprints size={16} />
              <span>Walk</span>
            </button>
            <button onClick={() => applyPreset(presets[0])}>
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

      {editor && (
        <div className="modal-backdrop">
          <div className="editor-modal">
            <div className="modal-head">
              <div>
                <span className="eyebrow">LOCAL BUILDING RECORD</span>
                <h2>
                  {buildings.some((b) => b.id === editor.id) ? 'Edit Building' : 'Add Building'}
                </h2>
              </div>
              <button onClick={() => setEditor(null)}>
                <X size={18} />
              </button>
            </div>
            <div className="form-grid">
              <label className="wide">
                Building Name
                <input
                  value={editor.name}
                  onChange={(e) => setEditor({ ...editor, name: e.target.value })}
                />
              </label>
              <label>
                Campus
                <select
                  value={editor.campus}
                  onChange={(e) => setEditor({ ...editor, campus: e.target.value })}
                >
                  <option value="main_campus">Main Campus (20 Acres)</option>
                  <option value="girls_campus">Girls Campus (5 Acres)</option>
                </select>
              </label>
              <label>
                Category
                <select
                  value={editor.category}
                  onChange={(e) => setEditor({ ...editor, category: e.target.value })}
                >
                  {CATEGORIES.filter((c) => c.id !== 'all').map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Architectural Style
                <select
                  value={editor.archType}
                  onChange={(e) => setEditor({ ...editor, archType: e.target.value })}
                >
                  {[
                    'courtyard',
                    'block',
                    'apartment',
                    'quran',
                    'science',
                    'masjid',
                    'stadium',
                    'courts',
                    'pitch',
                    'auditorium',
                    'rotunda',
                    'dining',
                    'pavilion',
                    'utilities',
                  ].map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Custom Color (optional)
                <input
                  placeholder="#e6cba0"
                  value={editor.color || ''}
                  onChange={(e) => setEditor({ ...editor, color: e.target.value })}
                />
              </label>
              <label>
                X Position (m)
                <input
                  type="number"
                  value={editor.x}
                  onChange={(e) => setEditor({ ...editor, x: Number(e.target.value) })}
                />
              </label>
              <label>
                Z Position (m)
                <input
                  type="number"
                  value={editor.z}
                  onChange={(e) => setEditor({ ...editor, z: Number(e.target.value) })}
                />
              </label>
              <label>
                Width (m)
                <input
                  type="number"
                  min="8"
                  value={editor.w}
                  onChange={(e) => setEditor({ ...editor, w: Number(e.target.value) })}
                />
              </label>
              <label>
                Depth (m)
                <input
                  type="number"
                  min="8"
                  value={editor.d}
                  onChange={(e) => setEditor({ ...editor, d: Number(e.target.value) })}
                />
              </label>
              <label>
                Floors
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={editor.floors}
                  onChange={(e) => setEditor({ ...editor, floors: Number(e.target.value) })}
                />
              </label>
              <label>
                Rotation (°)
                <input
                  type="number"
                  value={editor.rotDeg || 0}
                  onChange={(e) => setEditor({ ...editor, rotDeg: Number(e.target.value) })}
                />
              </label>
              <label className="wide">
                Description
                <textarea
                  rows="2"
                  value={editor.description || ''}
                  onChange={(e) => setEditor({ ...editor, description: e.target.value })}
                />
              </label>
              <label className="wide">
                Facilities (one per line)
                <textarea
                  rows="3"
                  value={editor.facilitiesText || ''}
                  onChange={(e) => setEditor({ ...editor, facilitiesText: e.target.value })}
                />
              </label>
              <label>
                Attach Reference Image
                <div className="file-upload-box">
                  <ImageIcon size={14} />
                  <span>{editor.customImage ? 'Image attached' : 'Choose image'}</span>
                  <input type="file" accept="image/*" hidden onChange={handleImageUpload} />
                </div>
              </label>
              <label>
                Attach 3D GLB/GLTF Model
                <div className="file-upload-box">
                  <Box size={14} />
                  <span>{editor.customModelName || 'Choose .glb / .gltf'}</span>
                  <input type="file" accept=".glb,.gltf" hidden onChange={handleGLBUpload} />
                </div>
              </label>
            </div>
            <div className="modal-actions">
              <button className="cancel-btn" onClick={() => setEditor(null)}>
                Cancel
              </button>
              <button className="save-btn" onClick={saveEditor}>
                <Save size={14} /> Save Building
              </button>
            </div>
          </div>
        </div>
      )}

      <input
        ref={importRef}
        type="file"
        accept="application/json,.json"
        hidden
        onChange={importBackup}
      />
      {toast && (
        <div className="toast">
          <ShieldCheck size={15} /> {toast}
        </div>
      )}
      {!ready && <div className="loading-screen">Loading 25-Acre Master Plan…</div>}
    </div>
  );
}
