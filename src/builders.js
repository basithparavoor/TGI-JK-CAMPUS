import * as THREE from 'three';

export function makeMaterialSet(tex, mode) {
  const isNight = mode === 'night';
  const isGolden = mode === 'golden';
  const mat = (color, roughness = 0.82, metalness = 0.04, extra = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });

  return {
    isNight,
    isGolden,
    grass: mat(isNight ? '#24412d' : isGolden ? '#4c7b43' : '#568d4c', 0.94, 0),
    lawnBright: mat(isNight ? '#2e5237' : '#65a255', 0.9, 0),
    forestGround: mat(isNight ? '#1b3123' : '#406f3b', 0.96, 0),
    asphalt: mat(isNight ? '#24292d' : '#383e42', 0.88, 0.04),
    roadLine: new THREE.MeshBasicMaterial({ color: '#ece7d5' }),
    curb: mat('#dfd3bc', 0.8, 0.02),
    plaza: mat('#ffffff', 0.72, 0.04, { map: tex.plazaTex }),
    sandstone: mat('#e6cba0', 0.76, 0.05),
    sandstoneDark: mat('#cba46d', 0.75, 0.06),
    wallPanel: mat('#ffffff', 0.78, 0.03, { map: tex.wallPanelTex }),
    ivory: mat('#f4ebda', 0.72, 0.03),
    roof: mat('#dcd2be', 0.82, 0.02),
    facade: mat('#ffffff', 0.65, 0.08, {
      map: tex.facadeTex,
      emissive: isNight ? new THREE.Color('#4a3110') : new THREE.Color('#000000'),
      emissiveIntensity: isNight ? 0.55 : 0,
    }),
    glass: mat(isNight ? '#ffd584' : '#7eb0be', 0.16, 0.25, {
      emissive: isNight ? new THREE.Color('#ffbe55') : isGolden ? new THREE.Color('#a47134') : new THREE.Color('#183642'),
      emissiveIntensity: isNight ? 0.85 : isGolden ? 0.25 : 0.08,
    }),
    gold: mat('#d7ad4e', 0.28, 0.72, {
      map: tex.domeTex,
      emissive: isNight ? new THREE.Color('#5a4212') : new THREE.Color('#000000'),
      emissiveIntensity: isNight ? 0.35 : 0,
    }),
    goldTrim: mat('#dfb85e', 0.26, 0.78),
    solar: mat('#ffffff', 0.24, 0.45, { map: tex.solarTex }),
    water: mat('#4ea6b8', 0.12, 0.22, {
      emissive: isNight ? new THREE.Color('#194c57') : new THREE.Color('#0c2830'),
      emissiveIntensity: 0.35,
    }),
    track: mat('#bd4d3e', 0.84, 0.02),
    pitch: mat('#ffffff', 0.86, 0, { map: tex.pitchTex }),
    court: mat('#ffffff', 0.8, 0.02, { map: tex.courtTex }),
    canopy: mat('#f8f5ee', 0.52, 0.05, {
      side: THREE.DoubleSide,
      emissive: isNight ? new THREE.Color('#4f422b') : new THREE.Color('#000000'),
      emissiveIntensity: isNight ? 0.4 : 0,
    }),
    steel: mat('#b8bec2', 0.35, 0.75),
    iron: mat('#2b3230', 0.45, 0.65),
    sign: mat('#ffffff', 0.4, 0.15, { map: tex.signTex }),
    lampGlow: new THREE.MeshBasicMaterial({ color: isNight ? '#ffe399' : '#f7efd6' }),
    pinkTree: mat(isNight ? '#874b63' : '#e47ba4', 0.85, 0),
    treeDark: mat(isNight ? '#1f4228' : '#2e6538', 0.88, 0),
    treeMid: mat(isNight ? '#2a5634' : '#407c45', 0.88, 0),
    trunk: mat('#6a4f38', 0.92, 0),
  };
}

export function addBox(parent, w, h, d, material, x, y, z, cast = true, receive = true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  m.position.set(x, y, z);
  m.castShadow = cast;
  m.receiveShadow = receive;
  parent.add(m);
  return m;
}

function addSolarArray(parent, w, d, y, M, countX = 2, countZ = 1) {
  const pw = Math.min(8, (w * 0.65) / countX);
  const pd = Math.min(4.2, (d * 0.45) / countZ);
  for (let ix = 0; ix < countX; ix++) {
    for (let iz = 0; iz < countZ; iz++) {
      const x = countX === 1 ? 0 : (ix - (countX - 1) / 2) * (pw + 1.8);
      const z = countZ === 1 ? 0 : (iz - (countZ - 1) / 2) * (pd + 1.4);
      const panel = new THREE.Mesh(new THREE.BoxGeometry(pw, 0.2, pd), M.solar);
      panel.position.set(x, y + 0.35, z);
      panel.rotation.x = 0.22;
      panel.castShadow = true;
      parent.add(panel);
    }
  }
}

/**
 * Architectural multi-story block with tiled arched window facade, sandstone pilasters,
 * recessed parapet roof, rooftop solar array, and golden entrance portico.
 */
export function buildArchitecturalBlock(parent, opts, M) {
  const {
    x = 0,
    z = 0,
    w = 24,
    d = 16,
    floors = 3,
    rotY = 0,
    solar = true,
    portico = true,
    porticoDir = 1, // 1 = +Z, -1 = -Z
    accent = false,
  } = opts;

  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  parent.add(g);

  const floorH = 3.2;
  const h = floors * floorH;

  // Plinth
  addBox(g, w + 1.2, 0.6, d + 1.2, M.sandstoneDark, 0, 0.3, 0);

  // Main body per floor so facade texture repeats cleanly per storey
  for (let f = 0; f < floors; f++) {
    const fy = 0.6 + f * floorH + floorH / 2;
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, floorH, d), M.facade);
    body.position.set(0, fy, 0);
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);
    // Belt cornice
    addBox(g, w + 0.45, 0.28, d + 0.45, M.sandstone, 0, 0.6 + (f + 1) * floorH, 0, false);
  }

  // Corner & intermediate sandstone pilasters
  const pxPositions = [-w / 2, -w * 0.22, w * 0.22, w / 2];
  for (const px of pxPositions) {
    addBox(g, 0.9, h + 0.5, 0.9, M.sandstone, px, 0.6 + h / 2, d / 2 + 0.05);
    addBox(g, 0.9, h + 0.5, 0.9, M.sandstone, px, 0.6 + h / 2, -d / 2 - 0.05);
  }
  for (const pz of [-d / 2, d / 2]) {
    addBox(g, 0.9, h + 0.5, 0.9, M.sandstone, -w / 2 - 0.05, 0.6 + h / 2, pz);
    addBox(g, 0.9, h + 0.5, 0.9, M.sandstone, w / 2 + 0.05, 0.6 + h / 2, pz);
  }

  // Roof deck & parapet
  const roofY = 0.6 + h;
  addBox(g, w + 0.8, 0.4, d + 0.8, M.roof, 0, roofY + 0.2, 0);
  // Parapet trim
  addBox(g, w + 0.8, 0.7, 0.5, M.sandstone, 0, roofY + 0.75, d / 2 + 0.15);
  addBox(g, w + 0.8, 0.7, 0.5, M.sandstone, 0, roofY + 0.75, -d / 2 - 0.15);
  addBox(g, 0.5, 0.7, d + 0.8, M.sandstone, -w / 2 - 0.15, roofY + 0.75, 0);
  addBox(g, 0.5, 0.7, d + 0.8, M.sandstone, w / 2 + 0.15, roofY + 0.75, 0);

  if (accent) {
    // Central rooftop pavilion / skylight crest
    addBox(g, w * 0.34, 1.4, d * 0.34, M.ivory, 0, roofY + 1.0, 0);
    addBox(g, w * 0.38, 0.3, d * 0.38, M.goldTrim, 0, roofY + 1.8, 0);
  }

  if (solar) {
    addSolarArray(g, w, d, roofY + 0.45, M, w > 24 ? 3 : 2, 1);
  }

  if (portico) {
    const pz = porticoDir * (d / 2 + 1.2);
    const pw = Math.min(8.5, w * 0.32);
    addBox(g, pw, 0.4, 2.8, M.sandstoneDark, 0, 0.2, pz, false);
    addBox(g, pw * 0.88, Math.min(h, 6.2), 2.1, M.ivory, 0, Math.min(h, 6.2) / 2 + 0.4, pz - porticoDir * 0.3);
    addBox(g, pw * 0.52, 3.6, 0.35, M.glass, 0, 2.4, pz + porticoDir * 0.78, false);
    addBox(g, pw + 0.6, 0.55, 2.6, M.goldTrim, 0, Math.min(h, 6.2) + 0.6, pz - porticoDir * 0.2);
  }

  return g;
}

/**
 * Courtyard building (hollow rectangle with lush central garden or fountain court).
 */
export function buildCourtyardComplex(parent, opts, M) {
  const { x, z, w, d, floors = 3, wing = 8.5, hasFountain = true, porticoSide = 'south', solar = true } = opts;
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  parent.add(g);

  // Inner courtyard paving & garden
  addBox(g, w - wing * 1.4, 0.25, d - wing * 1.4, M.plaza, 0, 0.12, 0, false);
  addBox(g, w - wing * 2.1, 0.32, d - wing * 2.1, M.lawnBright, 0, 0.16, 0, false);

  if (hasFountain) {
    const basin = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.8, 0.65, 24), M.ivory);
    basin.position.set(0, 0.45, 0);
    g.add(basin);
    const water = new THREE.Mesh(new THREE.CylinderGeometry(2.9, 2.9, 0.2, 24), M.water);
    water.position.set(0, 0.74, 0);
    g.add(water);
    const tier = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.75, 1.8, 12), M.goldTrim);
    tier.position.set(0, 1.2, 0);
    g.add(tier);
  }

  // 4 wings around the courtyard
  buildArchitecturalBlock(g, { x: 0, z: d / 2 - wing / 2, w, d: wing, floors, solar, portico: porticoSide === 'south', porticoDir: 1, accent: true }, M);
  buildArchitecturalBlock(g, { x: 0, z: -d / 2 + wing / 2, w, d: wing, floors, solar, portico: porticoSide === 'north', porticoDir: -1 }, M);
  buildArchitecturalBlock(g, { x: -w / 2 + wing / 2, z: 0, w: wing, d: d - wing * 1.9, floors, solar: false, portico: false }, M);
  buildArchitecturalBlock(g, { x: w / 2 - wing / 2, z: 0, w: wing, d: d - wing * 1.9, floors, solar: false, portico: false }, M);

  return g;
}

/**
 * The Grand Masjid with 4 soaring minarets, ribbed golden dome, arched pishtaq portal,
 * marble prayer plaza, and twin reflection fountains.
 */
export function buildGrandMasjid(parent, M) {
  const g = new THREE.Group();
  g.position.set(46, 0, 2);
  parent.add(g);

  // Expansive Marble Prayer Courtyard & Plaza
  addBox(g, 66, 0.36, 66, M.plaza, 0, 0.18, 0, false);
  addBox(g, 67.2, 0.25, 67.2, M.sandstoneDark, 0, 0.08, 0, false);

  // Twin symmetric turquoise ablution / reflection fountains in south forecourt
  for (const fx of [-16, 16]) {
    addBox(g, 11, 0.45, 7.5, M.ivory, fx, 0.45, 24, true);
    addBox(g, 9.6, 0.2, 6.1, M.water, fx, 0.65, 24, false);
    const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.55, 1.3, 12), M.goldTrim);
    spout.position.set(fx, 1.05, 24);
    g.add(spout);
  }

  // Main elevated prayer plinth
  addBox(g, 38, 1.1, 34, M.sandstone, 0, 0.75, -3);
  addBox(g, 34, 10.5, 30, M.ivory, 0, 6.5, -3);

  // Recessed arched colonnade bays along all 4 sides
  for (let i = -2; i <= 2; i++) {
    if (i !== 0) {
      addBox(g, 3.6, 7.2, 0.5, M.glass, i * 6.2, 5.6, 12.1, false);
      addBox(g, 3.6, 7.2, 0.5, M.glass, i * 6.2, 5.6, -18.1, false);
    }
    addBox(g, 0.5, 7.2, 3.6, M.glass, -17.1, 5.6, -3 + i * 5.2, false);
    addBox(g, 0.5, 7.2, 3.6, M.glass, 17.1, 5.6, -3 + i * 5.2, false);
  }

  // Grand Southern Arched Pishtaq Entrance Portal (+Z)
  addBox(g, 11.5, 13.8, 3.4, M.sandstone, 0, 7.5, 12.8);
  addBox(g, 7.4, 9.8, 0.9, M.glass, 0, 5.9, 14.3, false);
  addBox(g, 12.2, 0.8, 3.8, M.goldTrim, 0, 14.6, 12.8);

  // Roof terrace & ornamental parapet
  addBox(g, 36.2, 1.0, 32.2, M.sandstone, 0, 12.1, -3);
  addBox(g, 36.4, 0.6, 32.4, M.goldTrim, 0, 12.9, -3);

  // Octagonal drum + Main Golden Ribbed Dome
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(8.6, 9.2, 3.8, 16), M.ivory);
  drum.position.set(0, 14.5, -3);
  drum.castShadow = true;
  g.add(drum);

  const mainDome = new THREE.Mesh(new THREE.SphereGeometry(8.4, 36, 22, 0, Math.PI * 2, 0, Math.PI / 2), M.gold);
  mainDome.position.set(0, 16.2, -3);
  mainDome.scale.set(1, 1.18, 1);
  mainDome.castShadow = true;
  g.add(mainDome);

  // Dome finial spire
  const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.35, 3.8, 10), M.goldTrim);
  finial.position.set(0, 27.2, -3);
  g.add(finial);
  const crescent = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.14, 8, 18, Math.PI * 1.45), M.goldTrim);
  crescent.position.set(0, 29.4, -3);
  crescent.rotation.z = Math.PI * 0.28;
  g.add(crescent);

  // 4 Smaller Secondary Corner Domes
  for (const [dx, dz] of [[-11, -13], [11, -13], [-11, 7], [11, 7]]) {
    const sDrum = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.6, 1.4, 12), M.ivory);
    sDrum.position.set(dx, 13.2, dz);
    g.add(sDrum);
    const sDome = new THREE.Mesh(new THREE.SphereGeometry(2.4, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2), M.gold);
    sDome.position.set(dx, 13.9, dz);
    sDome.scale.y = 1.15;
    sDome.castShadow = true;
    g.add(sDome);
  }

  // 4 Towering Ornate Corner Minarets
  for (const [mx, mz] of [[-18.5, -19.5], [18.5, -19.5], [-18.5, 13.5], [18.5, 13.5]]) {
    // Base pedestal
    addBox(g, 3.8, 4.5, 3.8, M.sandstone, mx, 2.25, mz);
    // Lower shaft
    const shaft1 = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.6, 14, 12), M.ivory);
    shaft1.position.set(mx, 11.5, mz);
    shaft1.castShadow = true;
    g.add(shaft1);
    // Balcony 1
    const bal1 = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 1.5, 1.0, 12), M.sandstoneDark);
    bal1.position.set(mx, 18.8, mz);
    g.add(bal1);
    // Upper shaft
    const shaft2 = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.25, 7.5, 12), M.ivory);
    shaft2.position.set(mx, 22.8, mz);
    shaft2.castShadow = true;
    g.add(shaft2);
    // Balcony 2
    const bal2 = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.15, 0.8, 12), M.goldTrim);
    bal2.position.set(mx, 26.8, mz);
    g.add(bal2);
    // Lantern & Golden Spire
    const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 2.4, 8), M.glass);
    lantern.position.set(mx, 28.4, mz);
    g.add(lantern);
    const spire = new THREE.Mesh(new THREE.ConeGeometry(1.15, 3.8, 12), M.gold);
    spire.position.set(mx, 31.4, mz);
    spire.castShadow = true;
    g.add(spire);
  }

  return g;
}

/**
 * Sports & Events Stadium: true 400m oval track (straightaways + semicircular ends),
 * striped football pitch, 3D goalposts, North Grandstand with undulating tensile wave canopy,
 * South Event Pavilion, 4 Floodlight Towers, and West Twin Multi-Sport Courts.
 */
export function buildSportsGround(parent, M) {
  const g = new THREE.Group();
  g.position.set(-72, 0, 4);
  parent.add(g);

  // Paved Event Plaza surrounding the stadium
  addBox(g, 122, 0.2, 70, M.plaza, 0, 0.1, 0, false);

  // True stadium oval track using ShapeGeometry (straightaways = 40m, outerR = 22m, innerR = 15m)
  const makeStadiumTrack = (straightHalf, outerR, innerR) => {
    const shape = new THREE.Shape();
    shape.absarc(-straightHalf, 0, outerR, Math.PI / 2, Math.PI * 1.5, false);
    shape.lineTo(straightHalf, -outerR);
    shape.absarc(straightHalf, 0, outerR, -Math.PI / 2, Math.PI / 2, false);
    shape.lineTo(-straightHalf, outerR);

    const hole = new THREE.Path();
    hole.absarc(-straightHalf, 0, innerR, Math.PI / 2, Math.PI * 1.5, false);
    hole.lineTo(straightHalf, -innerR);
    hole.absarc(straightHalf, 0, innerR, -Math.PI / 2, Math.PI / 2, false);
    hole.lineTo(-straightHalf, innerR);
    shape.holes.push(hole);
    return new THREE.ShapeGeometry(shape, 40);
  };

  const trackMesh = new THREE.Mesh(makeStadiumTrack(22, 20.5, 14.5), M.track);
  trackMesh.rotation.x = -Math.PI / 2;
  trackMesh.position.set(8, 0.24, 1);
  trackMesh.receiveShadow = true;
  g.add(trackMesh);

  // White lane divider rings on track
  for (const r of [16.5, 18.5]) {
    const lane = new THREE.Mesh(makeStadiumTrack(22, r + 0.1, r - 0.1), M.roadLine);
    lane.rotation.x = -Math.PI / 2;
    lane.position.set(8, 0.26, 1);
    g.add(lane);
  }

  // Football pitch infield
  const makeOvalInfield = (straightHalf, r) => {
    const s = new THREE.Shape();
    s.absarc(-straightHalf, 0, r, Math.PI / 2, Math.PI * 1.5, false);
    s.lineTo(straightHalf, -r);
    s.absarc(straightHalf, 0, r, -Math.PI / 2, Math.PI / 2, false);
    s.lineTo(-straightHalf, r);
    return new THREE.ShapeGeometry(s, 36);
  };
  const infield = new THREE.Mesh(makeOvalInfield(22, 14.5), M.lawnBright);
  infield.rotation.x = -Math.PI / 2;
  infield.position.set(8, 0.23, 1);
  infield.receiveShadow = true;
  g.add(infield);

  const pitch = new THREE.Mesh(new THREE.PlaneGeometry(46, 24), M.pitch);
  pitch.rotation.x = -Math.PI / 2;
  pitch.position.set(8, 0.27, 1);
  pitch.receiveShadow = true;
  g.add(pitch);

  // 3D Football Goalposts
  for (const gx of [-13.5, 29.5]) {
    addBox(g, 0.2, 2.2, 0.2, M.steel, gx, 1.3, -1.8, true);
    addBox(g, 0.2, 2.2, 0.2, M.steel, gx, 1.3, 3.8, true);
    addBox(g, 0.2, 0.2, 5.8, M.steel, gx, 2.4, 1.0, true);
  }

  // North Grandstand & Undulating Tensile Wave Canopy (5,000+ Capacity)
  const stand = new THREE.Group();
  stand.position.set(8, 0, -24.5);
  g.add(stand);

  // Stepped spectator tiers
  for (let tier = 0; tier < 5; tier++) {
    addBox(stand, 54, 1.1, 2.2, tier % 2 === 0 ? M.sandstone : M.ivory, 0, 0.6 + tier * 0.9, -tier * 1.7, true);
  }
  addBox(stand, 56, 5.6, 1.4, M.sandstoneDark, 0, 2.8, -8.8);

  // Sculptural undulating tensile canopy peaks
  const canopyGeom = new THREE.PlaneGeometry(58, 13, 32, 8);
  const posAttr = canopyGeom.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const vx = posAttr.getX(i);
    const vy = posAttr.getY(i);
    // 5 scalloped tensile peaks along X, arched forward toward pitch
    const wave = Math.abs(Math.sin((vx / 58) * Math.PI * 5)) * 2.4;
    const arch = (1 - Math.abs(vy / 6.5)) * 1.4;
    posAttr.setZ(i, wave + arch);
  }
  canopyGeom.computeVertexNormals();
  const canopy = new THREE.Mesh(canopyGeom, M.canopy);
  canopy.rotation.x = -Math.PI / 2 + 0.14;
  canopy.position.set(0, 7.6, -4.4);
  canopy.castShadow = true;
  stand.add(canopy);

  // Canopy support masts
  for (let mx = -24; mx <= 24; mx += 12) {
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 8.8, 8), M.steel);
    mast.position.set(mx, 4.4, -7.8);
    stand.add(mast);
  }

  // South Event Canopy Pavilion
  const vip = new THREE.Group();
  vip.position.set(8, 0, 26);
  g.add(vip);
  addBox(vip, 22, 1.0, 7.5, M.ivory, 0, 0.5, 0);
  const vipCanopy = new THREE.Mesh(new THREE.ConeGeometry(9.5, 3.6, 4), M.canopy);
  vipCanopy.rotation.y = Math.PI / 4;
  vipCanopy.scale.set(1.6, 1, 0.65);
  vipCanopy.position.set(0, 5.2, 0);
  vipCanopy.castShadow = true;
  vip.add(vipCanopy);
  for (const [px, pz] of [[-9, -3], [9, -3], [-9, 3], [9, 3]]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 4.2, 8), M.steel);
    p.position.set(px, 2.2, pz);
    vip.add(p);
  }

  // 4 Floodlight Towers
  for (const [lx, lz] of [[-29, -20], [45, -20], [-29, 22], [45, 22]]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.45, 19, 8), M.steel);
    pole.position.set(lx, 9.5, lz);
    pole.castShadow = true;
    g.add(pole);
    const head = addBox(g, 3.6, 1.5, 0.8, M.lampGlow, lx, 19.2, lz, false);
    head.lookAt(8, 0, 1);
  }

  // West Twin Multi-Sport Courts (Tennis & Volleyball/Basketball)
  for (const cz of [-12.5, 12.5]) {
    const court = new THREE.Mesh(new THREE.PlaneGeometry(24, 21), M.court);
    court.rotation.x = -Math.PI / 2;
    court.position.set(-45, 0.27, cz);
    court.receiveShadow = true;
    g.add(court);
    // Net
    addBox(g, 0.14, 1.0, 15, M.roadLine, -45, 0.75, cz, false);
  }

  return g;
}

/**
 * Zone 10: Circular Glass Rotunda Canteen + Central Production Kitchen Wing.
 */
export function buildCanteenRotunda(parent, M) {
  const g = new THREE.Group();
  g.position.set(112, 0, 96);
  parent.add(g);

  // Paved plaza apron
  addBox(g, 42, 0.24, 54, M.plaza, 0, 0.12, 0, false);

  // Circular Rotunda Hall (South side, z = +11 relative to group)
  const rotZ = 11;
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(16.2, 16.8, 0.8, 40), M.sandstoneDark);
  plinth.position.set(0, 0.4, rotZ);
  g.add(plinth);

  const glassDrum = new THREE.Mesh(new THREE.CylinderGeometry(14.8, 14.8, 6.2, 36), M.glass);
  glassDrum.position.set(0, 3.8, rotZ);
  glassDrum.castShadow = true;
  g.add(glassDrum);

  // Radial sandstone colonnade piers around the glass drum
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    addBox(g, 0.85, 6.8, 0.85, M.sandstone, Math.cos(a) * 15.1, 4.0, rotZ + Math.sin(a) * 15.1);
  }

  // Tiered circular roof & skylight dome
  const roofRing = new THREE.Mesh(new THREE.CylinderGeometry(16.0, 16.0, 1.1, 40), M.ivory);
  roofRing.position.set(0, 7.4, rotZ);
  roofRing.castShadow = true;
  g.add(roofRing);

  const roofUpper = new THREE.Mesh(new THREE.CylinderGeometry(12.2, 13.5, 1.5, 36), M.sandstone);
  roofUpper.position.set(0, 8.6, rotZ);
  roofUpper.castShadow = true;
  g.add(roofUpper);

  const domeCap = new THREE.Mesh(new THREE.SphereGeometry(9.5, 28, 14, 0, Math.PI * 2, 0, Math.PI * 0.35), M.roof);
  domeCap.position.set(0, 7.2, rotZ);
  g.add(domeCap);

  // Connected Central Production Kitchen & Logistics Wing (North side, z = -16 relative to group)
  buildArchitecturalBlock(g, { x: 0, z: -16, w: 34, d: 18, floors: 2, solar: true, portico: false, accent: true }, M);
  // Covered breezeway connector
  addBox(g, 10, 4.4, 9, M.ivory, 0, 2.4, -4);

  return g;
}

/**
 * Grand South Entrance Gatehouse + Ornate Perimeter Boundary Wall with Corner Turrets.
 */
export function buildPerimeterAndGate(parent, M) {
  const g = new THREE.Group();
  parent.add(g);

  const wallH = 3.4;
  const sideLen = 284;

  // Back (North), West, East walls using carved panel texture
  const addWallSeg = (w, d, x, z) => {
    const m = addBox(g, w, wallH, d, M.wallPanel, x, wallH / 2, z);
    // Coping cap
    addBox(g, w + 0.4, 0.4, d + 0.4, M.sandstoneDark, x, wallH + 0.2, z);
    return m;
  };

  addWallSeg(sideLen, 1.4, 0, -142);
  addWallSeg(1.4, sideLen, -142, 0);
  addWallSeg(1.4, sideLen, 142, 0);
  // Front (South) wall split on either side of the Grand Gate opening (x in [-16, 16])
  addWallSeg(126, 1.4, -79, 142);
  addWallSeg(126, 1.4, 79, 142);

  // Rhythmic ornamental wall pilasters & 4 Corner Towers
  for (let p = -142; p <= 142; p += 28.4) {
    const isCorner = Math.abs(p) > 140;
    const h = isCorner ? 6.4 : 4.4;
    const s = isCorner ? 3.2 : 2.1;
    addBox(g, s, h, s, M.sandstone, -142, h / 2, p);
    addBox(g, s, h, s, M.sandstone, 142, h / 2, p);
    addBox(g, s, h, s, M.sandstone, p, h / 2, -142);
    if (Math.abs(p) > 20) {
      addBox(g, s, h, s, M.sandstone, p, h / 2, 142);
    }
    if (isCorner) {
      for (const [cx, cz] of [[-142, p], [142, p]]) {
        const cap = new THREE.Mesh(new THREE.SphereGeometry(1.5, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), M.goldTrim);
        cap.position.set(cx, h, cz);
        g.add(cap);
      }
    }
  }

  // Grand Entrance Gatehouse (x = 0, z = 142)
  const gate = new THREE.Group();
  gate.position.set(0, 0, 142);
  g.add(gate);

  // Flanking arched gatehouse pavilions
  for (const gx of [-15, 15]) {
    addBox(gate, 6.2, 8.8, 4.6, M.sandstone, gx, 4.4, 0);
    addBox(gate, 6.8, 0.7, 5.2, M.goldTrim, gx, 9.0, 0);
    const turret = new THREE.Mesh(new THREE.SphereGeometry(2.2, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), M.gold);
    turret.position.set(gx, 9.3, 0);
    gate.add(turret);
  }

  // Grand spanning arch bridge over entry road
  addBox(gate, 26, 3.6, 3.2, M.ivory, 0, 9.2, 0);
  addBox(gate, 27, 0.7, 3.8, M.sandstoneDark, 0, 11.2, 0);
  // Pediment & Sign Plaque facing South
  addBox(gate, 17, 3.8, 0.5, M.sign, 0, 9.3, 1.75, false);
  // Wrought-iron gate piers & open ornamental gate wings
  for (const ix of [-8.5, 8.5]) {
    addBox(gate, 1.2, 5.2, 1.2, M.iron, ix, 2.6, -0.4);
  }
  addBox(gate, 4.2, 4.0, 0.3, M.iron, -6.2, 2.2, -1.8);
  addBox(gate, 4.2, 4.0, 0.3, M.iron, 6.2, 2.2, -1.8);
}

/**
 * Girls' Campus High-Priority Privacy Wall enclosure.
 */
export function buildPrivacyWall(parent, M) {
  const g = new THREE.Group();
  parent.add(g);
  const h = 5.4;
  // Enclosure around Girls Campus: x in [-136, -11], z in [-136, -45]
  const addSeg = (w, d, x, z) => {
    addBox(g, w, h, d, M.wallPanel, x, h / 2, z);
    addBox(g, w + 0.4, 0.5, d + 0.4, M.sandstoneDark, x, h + 0.25, z);
  };
  addSeg(125, 1.4, -73.5, -45); // Southern wall facing Stadium
  addSeg(125, 1.4, -73.5, -136);
  addSeg(1.4, 91, -136, -90.5);
  addSeg(1.4, 91, -11, -90.5);

  for (const [tx, tz] of [[-136, -45], [-11, -45], [-136, -136], [-11, -136], [-73.5, -45]]) {
    addBox(g, 2.6, h + 1.4, 2.6, M.sandstone, tx, (h + 1.4) / 2, tz);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(1.15, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), M.goldTrim);
    dome.position.set(tx, h + 1.4, tz);
    g.add(dome);
  }
  return g;
}

/**
 * Roads, central planted spine median, roundabout, crosswalks, and parking bays.
 */
export function buildRoadsAndBoulevard(parent, M) {
  const g = new THREE.Group();
  parent.add(g);

  // Outer South Highway (outside campus gate)
  addBox(g, 520, 0.22, 16, M.asphalt, 0, 0.11, 159, false);
  addBox(g, 520, 0.34, 2.2, M.lawnBright, 0, 0.17, 159, false);
  // Entry apron & external roundabout circle
  const outerApron = new THREE.Mesh(new THREE.CylinderGeometry(16, 16, 0.24, 36), M.asphalt);
  outerApron.position.set(0, 0.12, 148);
  g.add(outerApron);
  const outerIsland = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 5.8, 0.45, 24), M.lawnBright);
  outerIsland.position.set(0, 0.24, 152);
  g.add(outerIsland);

  // Main North-South Spine Avenue
  addBox(g, 15, 0.22, 286, M.asphalt, 0, 0.11, 2, false);
  // Central planted median along Spine (split around the central roundabout at z = 45)
  addBox(g, 2.2, 0.38, 76, M.lawnBright, 0, 0.19, -2, false);
  addBox(g, 2.2, 0.38, 76, M.lawnBright, 0, 0.19, 98, false);
  addBox(g, 2.2, 0.38, 86, M.lawnBright, 0, 0.19, -92, false);

  // Central East-West Cross Avenue (z = 45) & Upper Cross Avenue (z = -39)
  addBox(g, 278, 0.22, 10, M.asphalt, 0, 0.11, 45, false);
  addBox(g, 278, 0.2, 8.5, M.asphalt, 0, 0.1, -39, false);

  // Central Grand Roundabout at (0, 45)
  const rOuter = new THREE.Mesh(new THREE.CylinderGeometry(14.5, 14.5, 0.26, 40), M.asphalt);
  rOuter.position.set(0, 0.13, 45);
  g.add(rOuter);
  const rCurb = new THREE.Mesh(new THREE.CylinderGeometry(6.5, 7.0, 0.55, 32), M.ivory);
  rCurb.position.set(0, 0.28, 45);
  g.add(rCurb);
  const rGarden = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.6, 0.65, 32), M.lawnBright);
  rGarden.position.set(0, 0.32, 45);
  g.add(rGarden);
  const rCenter = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.8, 1.8, 16), M.goldTrim);
  rCenter.position.set(0, 1.1, 45);
  g.add(rCenter);

  // Internal Campus Loop & Service Lanes
  addBox(g, 5.5, 0.18, 82, M.asphalt, 86, 0.09, 2, false); // Between Masjid & Guest Residence
  addBox(g, 5.5, 0.18, 78, M.asphalt, 86, 0.09, 88, false); // Between Central Office & Canteen
  addBox(g, 132, 0.18, 5, M.asphalt, 72, 0.09, 126, false); // South East visitor parking lane
  addBox(g, 128, 0.18, 5, M.asphalt, -72, 0.09, 122, false); // South West school drop-off lane

  // Dashed lane markings along Spine & South Highway
  for (let z = -132; z <= 136; z += 8) {
    if (Math.abs(z - 45) > 15) {
      addBox(g, 0.22, 0.04, 3.6, M.roadLine, -4.2, 0.23, z, false);
      addBox(g, 0.22, 0.04, 3.6, M.roadLine, 4.2, 0.23, z, false);
    }
  }
  for (let x = -220; x <= 220; x += 10) {
    addBox(g, 4.5, 0.04, 0.22, M.roadLine, x, 0.23, 155, false);
    addBox(g, 4.5, 0.04, 0.22, M.roadLine, x, 0.23, 163, false);
  }

  // Stylized Campus Buses & Cars for living scale
  const addVehicle = (x, z, rotY, color, bus = false) => {
    const v = new THREE.Group();
    v.position.set(x, 0.22, z);
    v.rotation.y = rotY;
    const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.4, metalness: 0.3 });
    addBox(v, bus ? 2.4 : 1.8, bus ? 2.2 : 1.1, bus ? 7.4 : 3.6, mat, 0, bus ? 1.2 : 0.65, 0);
    addBox(v, bus ? 2.2 : 1.6, 0.65, bus ? 6.6 : 2.0, M.glass, 0, bus ? 1.7 : 1.0, 0, false);
    g.add(v);
  };
  addVehicle(-62, 163, Math.PI / 2, '#efe5cf', true);
  addVehicle(74, 155, -Math.PI / 2, '#efe5cf', true);
  addVehicle(-28, 155, Math.PI / 2, '#d4dce2', false);
  addVehicle(4.2, 86, 0, '#d8c9a8', false);
  addVehicle(-4.2, 12, Math.PI, '#c7d3d8', false);
  // Parked cars at Central Office & Guest Residence
  for (let px = 30; px <= 68; px += 4.5) {
    addVehicle(px, 125, 0, px % 9 === 0 ? '#cad3d8' : '#dfd7c5', false);
  }
  for (let pz = -10; pz <= 20; pz += 5.5) {
    addVehicle(86, pz, Math.PI / 2, pz % 11 === 0 ? '#b7c4cc' : '#e4dcc9', false);
  }
}

/**
 * Instanced trees & lush surrounding forest + ornamental palms and pink blossom trees.
 */
export function buildLandscape(parent, M) {
  const g = new THREE.Group();
  parent.add(g);

  // Collect transforms for instancing (super fast rendering!)
  const palmPositions = [];
  const shadePositions = [];
  const pinkPositions = [];
  const forestPositions = [];

  // Spine avenue palms
  for (let z = -128; z <= 134; z += 11) {
    if (Math.abs(z - 45) > 15) {
      palmPositions.push([0, z, 0.95]);
    }
    palmPositions.push([-9.2, z, 0.9]);
    palmPositions.push([9.2, z, 0.9]);
  }
  // South Highway palms
  for (let x = -210; x <= 210; x += 14) {
    if (Math.abs(x) > 18) {
      palmPositions.push([x, 148, 0.95]);
      palmPositions.push([x, 169, 0.95]);
    }
  }
  // Grand Masjid courtyard palms
  for (const x of [18, 25, 67, 74]) {
    for (const z of [-24, -10, 6, 20, 31]) {
      palmPositions.push([x, z, 0.92]);
    }
  }
  // Cross avenue palms & pink flowering trees
  for (let x = -130; x <= 130; x += 15) {
    if (Math.abs(x) > 16) {
      palmPositions.push([x, 38, 0.85]);
      pinkPositions.push([x + 6, 52, 0.85]);
    }
  }
  // Girls Campus fountain plaza greenery
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const target = i % 2 === 0 ? pinkPositions : shadePositions;
    target.push([-73 + Math.cos(a) * 14, -90 + Math.sin(a) * 12, 0.85]);
  }
  // Girls & Boys Campus inner gardens + South Academic park
  const scatter = [
    [-124, -124], [-92, -128], [-55, -128], [-22, -124], [-126, -54], [-22, -54],
    [22, -128], [50, -128], [88, -128], [126, -128], [22, -54], [92, -52],
    [-126, 130], [-92, 132], [-48, 132], [-18, 130], [22, 132], [78, 132], [130, 130],
    [-126, 62], [-48, 62], [22, 62], [132, 34], [132, -26],
  ];
  scatter.forEach(([x, z], idx) => {
    (idx % 3 === 0 ? pinkPositions : shadePositions).push([x, z, 0.95]);
  });

  // Dense Surrounding Forest outside the 284.6m perimeter wall
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 420; i++) {
    const x = (rand() - 0.5) * 520;
    const z = (rand() - 0.5) * 480;
    const insideCampus = Math.abs(x) < 149 && Math.abs(z) < 149;
    const onHighway = z > 145 && z < 173;
    if (!insideCampus && !onHighway) {
      forestPositions.push([x, z, 0.9 + rand() * 0.95]);
    }
  }

  // Helper to spawn InstancedMesh foliage
  const spawnShadeGroup = (coords, crownMat, baseRadius = 2.4, trunkH = 2.8) => {
    if (!coords.length) return;
    const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.24, 0.36, trunkH, 7), M.trunk, coords.length);
    const crowns = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(baseRadius, 1), crownMat, coords.length);
    trunks.castShadow = true;
    crowns.castShadow = true;
    crowns.receiveShadow = true;
    const dummy = new THREE.Object3D();
    coords.forEach(([x, z, s], idx) => {
      dummy.position.set(x, (trunkH * s) / 2, z);
      dummy.scale.set(s, s, s);
      dummy.rotation.set(0, idx * 0.7, 0);
      dummy.updateMatrix();
      trunks.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(x, trunkH * s + baseRadius * 0.68 * s, z);
      dummy.scale.set(s * 1.05, s * 0.9, s * 1.05);
      dummy.updateMatrix();
      crowns.setMatrixAt(idx, dummy.matrix);
    });
    g.add(trunks, crowns);
  };

  spawnShadeGroup(shadePositions, M.treeMid, 2.3, 2.5);
  spawnShadeGroup(pinkPositions, M.pinkTree, 2.1, 2.2);
  spawnShadeGroup(forestPositions, M.treeDark, 3.6, 3.4);

  // Palm trees (slender trunk + splayed frond crown)
  if (palmPositions.length) {
    const pTrunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.18, 0.32, 6.2, 6), M.trunk, palmPositions.length);
    const pCrowns = new THREE.InstancedMesh(new THREE.ConeGeometry(2.5, 2.1, 7), M.treeMid, palmPositions.length);
    pTrunks.castShadow = true;
    pCrowns.castShadow = true;
    const dummy = new THREE.Object3D();
    palmPositions.forEach(([x, z, s], idx) => {
      dummy.position.set(x, 3.1 * s, z);
      dummy.scale.set(s, s, s);
      dummy.rotation.set(0, idx * 1.1, 0);
      dummy.updateMatrix();
      pTrunks.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(x, 6.3 * s, z);
      dummy.scale.set(s, -s * 0.8, s); // inverted umbrella fronds
      dummy.updateMatrix();
      pCrowns.setMatrixAt(idx, dummy.matrix);
    });
    g.add(pTrunks, pCrowns);
  }

  return g;
}

/**
 * Populates all 10 numbered Master Plan zones with bespoke architectural assemblies
 * and returns clickable hit meshes + 3D marker sprites.
 */
export function buildCampusArchitecture(root, landmarks, zones, settings, M) {
  const zoneColorMap = Object.fromEntries(zones.map((z) => [z.id, z.color]));
  const clickable = [];

  // ---- ZONE 1: GIRLS' CAMPUS (5 blocks + central circular fountain park) ----
  const girlsGroup = new THREE.Group();
  root.add(girlsGroup);
  // Central Fountain Garden Plaza at (-73, -90)
  addBox(girlsGroup, 42, 0.2, 32, M.plaza, -73, 0.1, -90, false);
  const gLawn = new THREE.Mesh(new THREE.CylinderGeometry(11, 11, 0.28, 32), M.lawnBright);
  gLawn.position.set(-73, 0.14, -90);
  girlsGroup.add(gLawn);
  const gFountain = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 3.8, 0.7, 24), M.water);
  gFountain.position.set(-73, 0.4, -90);
  girlsGroup.add(gFountain);
  // 5 Buildings inside Privacy Wall
  buildCourtyardComplex(girlsGroup, { x: -112, z: -114, w: 32, d: 24, floors: 3, wing: 7.5, hasFountain: false }, M); // Academic & Qur'an
  buildArchitecturalBlock(girlsGroup, { x: -73, z: -116, w: 28, d: 18, floors: 4, accent: true }, M); // Hostel A
  buildArchitecturalBlock(girlsGroup, { x: -34, z: -114, w: 30, d: 20, floors: 4, accent: true }, M); // Hostel B
  buildArchitecturalBlock(girlsGroup, { x: -110, z: -67, w: 32, d: 20, floors: 4, porticoDir: -1 }, M); // Hostel C & Study
  buildArchitecturalBlock(girlsGroup, { x: -36, z: -67, w: 32, d: 20, floors: 3, porticoDir: -1, accent: true }, M); // Dining & Office

  // ---- ZONE 2: BOYS' RESIDENTIAL CAMPUS (Hostels, Academic, Sports Annex) ----
  const boysGroup = new THREE.Group();
  root.add(boysGroup);
  addBox(boysGroup, 118, 0.18, 84, M.lawnBright, 75, 0.09, -88, false);
  // 3 North Hostel Blocks
  buildArchitecturalBlock(boysGroup, { x: 30, z: -118, w: 28, d: 18, floors: 4, accent: true }, M);
  buildArchitecturalBlock(boysGroup, { x: 68, z: -118, w: 28, d: 18, floors: 4, accent: true }, M);
  buildArchitecturalBlock(boysGroup, { x: 108, z: -118, w: 30, d: 18, floors: 4, accent: true }, M);
  // Academic, Qur'an, Dining & Health Row
  buildArchitecturalBlock(boysGroup, { x: 36, z: -79, w: 38, d: 22, floors: 3, accent: true }, M); // Academic & Qur'an
  buildArchitecturalBlock(boysGroup, { x: 76, z: -79, w: 24, d: 20, floors: 3 }, M); // Office & Dining
  buildArchitecturalBlock(boysGroup, { x: 113, z: -91, w: 26, d: 16, floors: 2 }, M); // Health & Recreation
  // Boys' Outdoor Football Sports Annex (East)
  const boysPitch = new THREE.Mesh(new THREE.PlaneGeometry(34, 22), M.pitch);
  boysPitch.rotation.x = -Math.PI / 2;
  boysPitch.position.set(113, 0.24, -62);
  boysPitch.receiveShadow = true;
  boysGroup.add(boysPitch);

  // ---- ZONE 3: THE GRAND MASJID ----
  buildGrandMasjid(root, M);

  // ---- ZONE 4: SPORTS & EVENTS GROUND ----
  buildSportsGround(root, M);

  // ---- ZONES 5, 6, 7: PUBLIC SCHOOL, ARTS COLLEGE, SCIENCE COLLEGE ----
  const acadGroup = new THREE.Group();
  root.add(acadGroup);
  addBox(acadGroup, 122, 0.18, 72, M.plaza, -69, 0.09, 94, false);
  // 5: Public School (KG-12) + front playground
  buildCourtyardComplex(acadGroup, { x: -111, z: 92, w: 40, d: 34, floors: 3, wing: 8.5, hasFountain: false }, M);
  addBox(acadGroup, 36, 0.24, 14, M.lawnBright, -111, 0.12, 124, false);
  // Playground colourful shade canopy & play frames
  for (const [px, col] of [[-118, '#e16a5e'], [-111, '#efb34c'], [-104, '#56a3b8']]) {
    const play = new THREE.Mesh(new THREE.ConeGeometry(2.4, 2.2, 6), new THREE.MeshStandardMaterial({ color: col, roughness: 0.6 }));
    play.position.set(px, 2.4, 124);
    play.castShadow = true;
    acadGroup.add(play);
  }
  // 6: Arts College
  buildCourtyardComplex(acadGroup, { x: -67, z: 92, w: 32, d: 34, floors: 3, wing: 8, hasFountain: true }, M);
  // 7: Science College
  buildCourtyardComplex(acadGroup, { x: -29, z: 92, w: 30, d: 34, floors: 3, wing: 7.6, hasFountain: false }, M);

  // ---- ZONE 8: GUEST & STAFF RESIDENCE (Twin 5-storey Luxury Apartments) ----
  const guestGroup = new THREE.Group();
  root.add(guestGroup);
  addBox(guestGroup, 42, 0.22, 54, M.plaza, 113, 0.11, 2, false);
  buildArchitecturalBlock(guestGroup, { x: 113, z: -11, w: 34, d: 18, floors: 5, accent: true }, M);
  buildArchitecturalBlock(guestGroup, { x: 113, z: 15, w: 34, d: 18, floors: 5, porticoDir: -1, accent: true }, M);
  // Landscaped inner terrace between wings
  addBox(guestGroup, 26, 0.3, 8, M.lawnBright, 113, 0.16, 2, false);

  // ---- ZONE 9: CENTRAL OFFICE & ADMINISTRATIVE COMPLEX (TISC HQ) ----
  buildCourtyardComplex(root, { x: 48, z: 93, w: 58, d: 42, floors: 4, wing: 10, hasFountain: true, porticoSide: 'south' }, M);

  // ---- ZONE 10: CENTRAL CANTEEN & FOOD SERVICE ROTUNDA ----
  buildCanteenRotunda(root, M);

  // ---- INTERACTIVE LANDMARK HITBOXES & FLOATING NUMBERED PINS (1–10) ----
  landmarks.forEach((lm) => {
    const lmH = lm.id === 'grand-masjid' ? 30 : lm.floors * 3.5 + 4;
    const hit = new THREE.Mesh(
      new THREE.BoxGeometry(lm.w, lmH, lm.d),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    hit.position.set(lm.x, lmH / 2, lm.z);
    hit.userData.landmark = lm;
    root.add(hit);
    clickable.push(hit);

    if (settings.markers || settings.labels) {
      const zCol = zoneColorMap[lm.zone] || '#d4af5a';
      const canvas = document.createElement('canvas');
      canvas.width = settings.labels ? 540 : 128;
      canvas.height = 128;
      const ctx = canvas.getContext('2d');

      if (settings.labels) {
        // Luxury pill with numbered badge + title
        ctx.fillStyle = 'rgba(11, 28, 21, 0.90)';
        ctx.strokeStyle = zCol;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.roundRect(8, 22, 524, 84, 42);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = zCol;
        ctx.beginPath();
        ctx.arc(52, 64, 30, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#0d1c15';
        ctx.font = '800 32px Manrope, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(lm.number), 52, 65);

        ctx.fillStyle = '#f4efe2';
        ctx.font = '700 26px Manrope, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(lm.name.split('(')[0].trim().slice(0, 27), 96, 65);
      } else {
        // Clean circular numbered master-plan pin (1..10)
        ctx.fillStyle = 'rgba(13, 30, 22, 0.92)';
        ctx.beginPath();
        ctx.arc(64, 64, 52, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = zCol;
        ctx.lineWidth = 8;
        ctx.stroke();

        ctx.fillStyle = '#f8f2e2';
        ctx.font = '800 54px Manrope, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(lm.number), 64, 67);
      }

      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      const sprite = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false })
      );
      const badgeY = lm.id === 'grand-masjid' ? 34 : lm.floors * 3.4 + 9;
      sprite.position.set(lm.x, badgeY, lm.z);
      sprite.scale.set(settings.labels ? 36 : 10.5, settings.labels ? 8.5 : 10.5, 1);
      sprite.userData.landmark = lm;
      root.add(sprite);
      clickable.push(sprite);
    }
  });

  return clickable;
}
