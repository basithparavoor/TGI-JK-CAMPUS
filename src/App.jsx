import React, { useMemo, useState } from 'react';
import {
  Search,
  Sun,
  Sunset,
  Moon,
  RotateCcw,
  Tag,
  Hash,
  ChevronRight,
  ChevronLeft,
  X,
  Menu,
  Compass,
  Move3D,
  ShieldCheck,
  Trees,
  Grid3X3,
  Play,
  Pause,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import CampusScene from './CampusScene.jsx';
import {
  CAMPUS_METRICS,
  PLANNING_PRINCIPLES,
  ZONES,
  LANDMARKS,
  CAMERA_PRESETS,
  DEFAULT_SETTINGS,
} from './data.js';

export default function App() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [selectedId, setSelectedId] = useState(null);
  const [hoveredLandmark, setHoveredLandmark] = useState(null);
  const [activePreset, setActivePreset] = useState('hero');
  const [search, setSearch] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [showPrinciples, setShowPrinciples] = useState(false);
  const [sceneApi, setSceneApi] = useState(null);

  const zoneMap = useMemo(() => Object.fromEntries(ZONES.map((z) => [z.id, z])), []);
  const selectedLandmark = useMemo(
    () => LANDMARKS.find((l) => l.id === selectedId) || null,
    [selectedId]
  );

  const filteredLandmarks = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return LANDMARKS;
    return LANDMARKS.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.category.toLowerCase().includes(q) ||
        String(l.number) === q ||
        l.highlights.some((h) => h.toLowerCase().includes(q))
    );
  }, [search]);

  const toggleSetting = (key) => setSettings((s) => ({ ...s, [key]: !s[key] }));
  const setLighting = (lighting) => setSettings((s) => ({ ...s, lighting }));

  const selectLandmark = (lm) => {
    setSelectedId(lm.id);
    setActivePreset('');
    setMenuOpen(false);
    if (lm.focus) {
      sceneApi?.flyTo(lm.focus.target, lm.focus.pos);
    }
  };

  const stepLandmark = (dir) => {
    const idx = selectedLandmark
      ? LANDMARKS.findIndex((l) => l.id === selectedLandmark.id)
      : -1;
    const nextIdx =
      idx === -1 ? 0 : (idx + dir + LANDMARKS.length) % LANDMARKS.length;
    selectLandmark(LANDMARKS[nextIdx]);
  };

  const applyPreset = (preset) => {
    setSelectedId(null);
    setActivePreset(preset.id);
    sceneApi?.flyTo(preset.target, preset.pos);
  };

  const resetOverview = () => {
    setSelectedId(null);
    setActivePreset('hero');
    sceneApi?.overview();
  };

  const activeZone = selectedLandmark?.zone || null;
  const isDarkViewport = settings.lighting === 'night';

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">TG</div>
          <div>
            <strong>THAIBA GARDEN</strong>
            <span>JHARKHAND STATE CENTRAL CAMPUS · 20-ACRE MASTER PLAN</span>
          </div>
        </div>

        <div className="lighting-switch" role="group" aria-label="Atmosphere lighting">
          <button
            className={settings.lighting === 'day' ? 'active' : ''}
            onClick={() => setLighting('day')}
            title="Daylight view"
          >
            <Sun size={14} /> <span>Daylight</span>
          </button>
          <button
            className={settings.lighting === 'golden' ? 'active' : ''}
            onClick={() => setLighting('golden')}
            title="Golden hour view"
          >
            <Sunset size={14} /> <span>Golden</span>
          </button>
          <button
            className={settings.lighting === 'night' ? 'active' : ''}
            onClick={() => setLighting('night')}
            title="Night illumination"
          >
            <Moon size={14} /> <span>Night</span>
          </button>
        </div>

        <div className="top-actions">
          <button
            className={`icon-btn ${settings.markers ? 'btn-active' : ''}`}
            title="Toggle numbered landmark pins (1–10)"
            onClick={() => toggleSetting('markers')}
          >
            <Hash size={17} />
          </button>
          <button
            className={`icon-btn ${settings.labels ? 'btn-active' : ''}`}
            title="Toggle full landmark titles"
            onClick={() => toggleSetting('labels')}
          >
            <Tag size={17} />
          </button>
          <button
            className={`icon-btn ${settings.autoOrbit ? 'btn-active' : ''}`}
            title={settings.autoOrbit ? 'Pause scenic orbit' : 'Start scenic orbit'}
            onClick={() => toggleSetting('autoOrbit')}
          >
            {settings.autoOrbit ? <Pause size={17} /> : <Play size={17} />}
          </button>
          <button
            className="icon-btn"
            title="Reset to Master Plan overview"
            onClick={resetOverview}
          >
            <RotateCcw size={17} />
          </button>
          <button
            className="menu-btn"
            aria-label="Toggle master plan guide"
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
              <span className="eyebrow">TRI-CAMPUS MASTER PLAN</span>
              <h1>Explore the Campus</h1>
              <p>Academic · Residential · Research · Community</p>
            </div>
            <button
              className="close-menu"
              aria-label="Close guide"
              onClick={() => setMenuOpen(false)}
            >
              <X size={18} />
            </button>
          </div>

          <div className="stats">
            {CAMPUS_METRICS.slice(0, 3).map((m) => (
              <div key={m.label}>
                <strong>{m.value}</strong>
                <span>{m.sub}</span>
              </div>
            ))}
          </div>

          <div className="search-wrap">
            <Search size={15} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search 10 landmarks or facilities..."
            />
            {search && (
              <button aria-label="Clear search" onClick={() => setSearch('')}>
                <X size={14} />
              </button>
            )}
          </div>

          <div className="section-row">
            <span className="section-label">MASTER PLAN LANDMARKS (1–10)</span>
            <button
              className="tour-pill"
              onClick={() => stepLandmark(1)}
              title="Guided tour through all 10 landmarks"
            >
              <Sparkles size={12} /> Tour
            </button>
          </div>

          <div className="landmark-list">
            {filteredLandmarks.map((lm) => {
              const z = zoneMap[lm.zone];
              const isSelected = selectedId === lm.id;
              return (
                <button
                  key={lm.id}
                  className={`landmark-item ${isSelected ? 'active' : ''}`}
                  onClick={() => selectLandmark(lm)}
                >
                  <span
                    className="landmark-num"
                    style={{ background: z?.color || '#d4af5a' }}
                  >
                    {lm.number}
                  </span>
                  <div className="landmark-meta">
                    <strong>{lm.name}</strong>
                    <span>{lm.category}</span>
                  </div>
                  <ChevronRight size={15} className="landmark-arrow" />
                </button>
              );
            })}
            {!filteredLandmarks.length && (
              <p className="empty-note">No matching campus landmarks found.</p>
            )}
          </div>

          <div className="side-bottom">
            <div className="section-label">DISPLAY LAYERS</div>
            <div className="layer-grid">
              <button
                className={`layer-chip ${settings.showPrivacyWall ? 'on' : ''}`}
                onClick={() => toggleSetting('showPrivacyWall')}
              >
                <ShieldCheck size={14} /> Privacy Wall
              </button>
              <button
                className={`layer-chip ${settings.showTrees ? 'on' : ''}`}
                onClick={() => toggleSetting('showTrees')}
              >
                <Trees size={14} /> Landscaping
              </button>
              <button
                className={`layer-chip ${settings.showGrid ? 'on' : ''}`}
                onClick={() => toggleSetting('showGrid')}
              >
                <Grid3X3 size={14} /> Site Grid
              </button>
              <button
                className={`layer-chip ${settings.labels ? 'on' : ''}`}
                onClick={() => toggleSetting('labels')}
              >
                <Tag size={14} /> Full Labels
              </button>
            </div>

            <button
              className="principles-toggle"
              onClick={() => setShowPrinciples((v) => !v)}
            >
              <span>Campus Planning Principles</span>
              <ChevronRight
                size={14}
                style={{
                  transform: showPrinciples ? 'rotate(90deg)' : 'none',
                  transition: 'transform 0.2s',
                }}
              />
            </button>
            {showPrinciples && (
              <ul className="principles-list">
                {PLANNING_PRINCIPLES.map((p) => (
                  <li key={p}>
                    <CheckCircle2 size={12} /> <span>{p}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>

        <section className="viewport">
          <CampusScene
            landmarks={LANDMARKS}
            zones={ZONES}
            selectedLandmark={selectedLandmark}
            activeZone={activeZone}
            settings={settings}
            onSelectLandmark={selectLandmark}
            onHoverLandmark={setHoveredLandmark}
            onReady={setSceneApi}
          />

          <div className="view-toolbar">
            {CAMERA_PRESETS.map((preset) => (
              <button
                key={preset.id}
                className={activePreset === preset.id ? 'selected-tool' : ''}
                onClick={() => applyPreset(preset)}
              >
                {preset.id === 'hero' && <Compass size={14} />}
                <span>{preset.label}</span>
              </button>
            ))}
          </div>

          {selectedLandmark && (
            <div className="detail-card">
              <div className="detail-top">
                <div className="detail-badge-row">
                  <span
                    className="detail-num"
                    style={{
                      background: zoneMap[selectedLandmark.zone]?.color || '#d4af5a',
                    }}
                  >
                    {selectedLandmark.number}
                  </span>
                  <span className="eyebrow">{selectedLandmark.category}</span>
                </div>
                <div className="detail-nav">
                  <button
                    aria-label="Previous landmark"
                    title="Previous landmark"
                    onClick={() => stepLandmark(-1)}
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    aria-label="Next landmark"
                    title="Next landmark"
                    onClick={() => stepLandmark(1)}
                  >
                    <ChevronRight size={16} />
                  </button>
                  <button
                    aria-label="Close card"
                    onClick={() => setSelectedId(null)}
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>

              <h2>{selectedLandmark.name}</h2>
              <p className="detail-summary">{selectedLandmark.summary}</p>

              <div className="building-specs">
                <div>
                  <span>PRECINCT</span>
                  <strong>{zoneMap[selectedLandmark.zone]?.short}</strong>
                </div>
                <div>
                  <span>ZONE FOOTPRINT</span>
                  <strong>
                    {selectedLandmark.w} × {selectedLandmark.d} m
                  </strong>
                </div>
                <div>
                  <span>ELEVATION</span>
                  <strong>{selectedLandmark.floors} Storeys</strong>
                </div>
              </div>

              <div className="section-label" style={{ marginTop: 14, marginBottom: 8 }}>
                KEY FACILITIES & FEATURES
              </div>
              <div className="facility-grid">
                {selectedLandmark.highlights.map((item) => (
                  <div key={item}>
                    <span />
                    {item}
                  </div>
                ))}
              </div>

              <div className="card-foot">
                <button className="foot-link" onClick={resetOverview}>
                  <Compass size={13} /> Master Plan Overview
                </button>
                <span>
                  Landmark {selectedLandmark.number} of {LANDMARKS.length}
                </span>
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
            {hoveredLandmark ? (
              <span>
                Click to explore{' '}
                <strong>
                  #{hoveredLandmark.number} {hoveredLandmark.name}
                </strong>
              </span>
            ) : (
              <span>Drag to orbit · Scroll to zoom · Click any building or pin (1–10)</span>
            )}
          </div>
        </section>
      </main>

      <footer className="footer">
        <span>© THAIBA GARDEN GROUP OF INSTITUTIONS</span>
        <span>20-ACRE TRI-CAMPUS MASTER PLAN · JHARKHAND STATE CENTRAL CAMPUS</span>
        <span>INTERACTIVE 3D EXPLORER</span>
      </footer>
    </div>
  );
}
