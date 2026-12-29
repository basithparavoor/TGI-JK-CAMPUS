import * as THREE from 'three';

export function makeMaterialSet(tex, lighting = 'day', viewMode = 'standard') {
  const isNight = lighting === 'night';
  const isGolden = lighting === 'golden';
  const wire = viewMode === 'wireframe';
  const archPresentation = viewMode === 'architectural';

  const mat = (color, roughness = 0.82, metalness = 0.04, extra = {}) =>
    new THREE.MeshStandardMaterial({
      color: archPresentation ? '#f2ede2' : color,
      roughness,
      metalness,
      wireframe: wire,
      ...extra,
    });

  return {
    isNight,
    isGolden,
    wire,
    archPresentation,
    grass: mat('#ffffff', 0.92, 0, { map: archPresentation ? null : tex.grassTex }),
    lawnBright: mat(isNight ? '#2b4f35' : '#639b4f', 0.9, 0),
    forestGround: mat(isNight ? '#172a1d' : '#3d6936', 0.96, 0),
    asphalt: mat('#ffffff', 0.86, 0.05, { map: archPresentation ? null : tex.asphaltTex }),
    sidewalk: mat('#ded2bc', 0.82, 0.02, { bumpMap: tex.stoneBumpTex, bumpScale: 0.08 }),
    roadLine: new THREE.MeshBasicMaterial({ color: '#efe9d7', wireframe: wire }),
    plaza: mat('#ffffff', 0.64, 0.06, {
      map: archPresentation ? null : tex.plazaTex,
      bumpMap: tex.stoneBumpTex,
      bumpScale: 0.05,
    }),
    // Uzbek fired brick & sandstone palette
    sandstone: mat('#dfc195', 0.76, 0.04, { bumpMap: tex.stoneBumpTex, bumpScale: 0.14 }),
    sandstoneDark: mat('#c49c69', 0.76, 0.05, { bumpMap: tex.stoneBumpTex, bumpScale: 0.16 }),
    wallPanel: mat('#ffffff', 0.78, 0.03, {
      map: archPresentation ? null : tex.wallPanelTex,
      bumpMap: tex.stoneBumpTex,
      bumpScale: 0.12,
    }),
    ivory: mat('#f1e6d2', 0.7, 0.04),
    roof: mat('#d6c6ac', 0.84, 0.02),
    bronze: mat('#695239', 0.42, 0.55),
    mosaic: mat('#ffffff', 0.42, 0.15, { map: archPresentation ? null : tex.mosaicTileTex }),
    turquoiseDome: mat('#ffffff', 0.2, 0.35, {
      map: archPresentation ? null : tex.turquoiseDomeTex,
      emissive: isNight ? new THREE.Color('#0c4352') : new THREE.Color('#000000'),
      emissiveIntensity: isNight ? 0.45 : 0,
    }),
    facade: mat('#ffffff', 0.62, 0.08, {
      map: archPresentation ? null : tex.facadeTex,
      bumpMap: tex.stoneBumpTex,
      bumpScale: 0.08,
      emissive: isNight ? new THREE.Color('#4a3110') : new THREE.Color('#000000'),
      emissiveIntensity: isNight ? 0.55 : 0,
    }),
    glass: mat(isNight ? '#ffd584' : '#3a6c7e', 0.12, 0.42, {
      emissive: isNight ? new THREE.Color('#ffbe55') : isGolden ? new THREE.Color('#a47134') : new THREE.Color('#122a36'),
      emissiveIntensity: isNight ? 0.85 : isGolden ? 0.25 : 0.08,
    }),
    goldTrim: mat('#dfb85e', 0.24, 0.85),
    solar: mat('#ffffff', 0.18, 0.55, { map: archPresentation ? null : tex.solarTex }),
    water: mat('#3fa0b5', 0.06, 0.38, {
      emissive: isNight ? new THREE.Color('#194c57') : new THREE.Color('#0c2830'),
      emissiveIntensity: 0.35,
    }),
    track: mat('#bc503e', 0.84, 0.02),
    pitch: mat('#ffffff', 0.86, 0, { map: archPresentation ? null : tex.pitchTex }),
    court: mat('#ffffff', 0.8, 0.02, { map: archPresentation ? null : tex.courtTex }),
    steel: mat('#b8bec2', 0.32, 0.78),
    iron: mat('#2b3230', 0.42, 0.68),
    gateSign: mat('#ffffff', 0.35, 0.18, { map: tex.gateSignTex }),
    lampGlow: new THREE.MeshBasicMaterial({ color: isNight ? '#ffe399' : '#f7efd6' }),
    pinkTree: mat(isNight ? '#874b63' : '#e47ba4', 0.85, 0),
    treeDark: mat(isNight ? '#1f4228' : '#2d6336', 0.88, 0),
    treeMid: mat(isNight ? '#2a5634' : '#407e46', 0.88, 0),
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
  const pw = Math.min(7.5, (w * 0.62) / countX);
  const pd = Math.min(3.8, (d * 0.42) / countZ);
  for (let ix = 0; ix < countX; ix++) {
    for (let iz = 0; iz < countZ; iz++) {
      const x = countX === 1 ? 0 : (ix - (countX - 1) / 2) * (pw + 1.5);
      const z = countZ === 1 ? 0 : (iz - (countZ - 1) / 2) * (pd + 1.3);
      const panel = new THREE.Mesh(new THREE.BoxGeometry(pw, 0.2, pd), M.solar);
      panel.position.set(x, y + 0.35, z);
      panel.rotation.x = 0.22;
      panel.castShadow = true;
      parent.add(panel);
    }
  }
}

/**
 * Iconic Uzbek ribbed turquoise melon dome on an octagonal/cylindrical mosaic drum.
 */
function addTurquoiseDome(parent, x, y, z, radius, M, withDrum = true) {
  if (withDrum) {
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.98, radius * 1.04, radius * 0.48, 16), M.mosaic);
    drum.position.set(x, y + radius * 0.24, z);
    drum.castShadow = true;
    parent.add(drum);
  }
  const baseY = y + (withDrum ? radius * 0.46 : 0);
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.54),
    M.turquoiseDome
  );
  dome.position.set(x, baseY, z);
  dome.scale.set(1, 1.18, 1);
  dome.castShadow = true;
  parent.add(dome);

  const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.22, radius * 0.42, 8), M.goldTrim);
  finial.position.set(x, baseY + radius * 1.32, z);
  parent.add(finial);
}

/**
 * Tall Uzbek Pishtaq (monumental framed iwan portal with cobalt/turquoise tile inlay & flanking guldasta turrets).
 */
function addPishtaqIwan(parent, x, z, rotY, width, height, depth, M) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  parent.add(g);

  addBox(g, width, height, depth, M.sandstone, 0, height / 2, 0);
  addBox(g, width + 0.5, 0.55, depth + 0.5, M.sandstoneDark, 0, height + 0.25, 0);
  // Recessed mosaic spandrel panel
  addBox(g, width * 0.76, height * 0.78, 0.35, M.mosaic, 0, height * 0.48, depth / 2 + 0.08, false);
  // Pointed-arch glass portal opening
  addBox(g, width * 0.44, height * 0.56, 0.45, M.glass, 0, height * 0.28, depth / 2 + 0.22, false);
  // Flanking corner guldasta turrets
  for (const sx of [-width / 2, width / 2]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, height + 1.8, 10), M.sandstoneDark);
    col.position.set(sx, (height + 1.8) / 2, depth / 2);
    col.castShadow = true;
    g.add(col);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.62, 12, 8), M.turquoiseDome);
    cap.position.set(sx, height + 2.0, depth / 2);
    g.add(cap);
  }
}

function buildStoryWing(parent, opts, M) {
  const { x = 0, z = 0, w = 24, d = 14, floors = 3, solar = false, cornerTurrets = false } = opts;
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  parent.add(g);

  const floorH = 3.1;
  const h = floors * floorH;

  addBox(g, w + 1.0, 0.55, d + 1.0, M.sandstoneDark, 0, 0.28, 0);
  for (let f = 0; f < floors; f++) {
    const fy = 0.55 + f * floorH + floorH / 2;
    addBox(g, w, floorH, d, M.facade, 0, fy, 0);
    addBox(g, w + 0.45, 0.25, d + 0.45, M.sandstone, 0, 0.55 + (f + 1) * floorH, 0, false);
  }

  // Brick pilasters
  for (const px of [-w / 2, -w * 0.22, w * 0.22, w / 2]) {
    addBox(g, 0.8, h + 0.5, 0.8, M.sandstone, px, 0.55 + h / 2, d / 2 + 0.04);
    addBox(g, 0.8, h + 0.5, 0.8, M.sandstone, px, 0.55 + h / 2, -d / 2 - 0.04);
  }

  const roofY = 0.55 + h;
  addBox(g, w + 0.7, 0.35, d + 0.7, M.roof, 0, roofY + 0.18, 0);
  addBox(g, w + 0.7, 0.65, 0.45, M.sandstone, 0, roofY + 0.65, d / 2 + 0.12);
  addBox(g, w + 0.7, 0.65, 0.45, M.sandstone, 0, roofY + 0.65, -d / 2 - 0.12);

  if (cornerTurrets) {
    for (const [tx, tz] of [[-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2]]) {
      const t = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.7, h + 1.6, 10), M.sandstoneDark);
      t.position.set(tx, (h + 1.6) / 2, tz);
      g.add(t);
    }
  }
  if (solar) {
    addSolarArray(g, w, d, roofY + 0.36, M, w > 28 ? 3 : 2, 1);
  }
  return g;
}

/**
 * Traditional Uzbek Madrasa Courtyard Complex (College of Integrated Studies Girls & Boys).
 */
function buildMadrasa(parent, w, d, floors, M, hasDomes = true) {
  const wing = Math.max(6.2, Math.min(9.5, Math.min(w, d) * 0.24));
  // Inner landscaped madrasa courtyard
  addBox(parent, w - wing * 1.4, 0.22, d - wing * 1.4, M.plaza, 0, 0.11, 0, false);
  addBox(parent, w - wing * 2.1, 0.28, d - wing * 2.1, M.lawnBright, 0, 0.14, 0, false);
  const basin = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.7, 0.45, 20), M.ivory);
  basin.position.set(0, 0.34, 0);
  parent.add(basin);
  const water = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 0.15, 20), M.water);
  water.position.set(0, 0.54, 0);
  parent.add(water);

  buildStoryWing(parent, { x: 0, z: d / 2 - wing / 2, w, d: wing, floors, cornerTurrets: true }, M);
  buildStoryWing(parent, { x: 0, z: -d / 2 + wing / 2, w, d: wing, floors, solar: true, cornerTurrets: true }, M);
  buildStoryWing(parent, { x: -w / 2 + wing / 2, z: 0, w: wing, d: d - wing * 1.85, floors }, M);
  buildStoryWing(parent, { x: w / 2 - wing / 2, z: 0, w: wing, d: d - wing * 1.85, floors }, M);

  const roofY = floors * 3.1 + 1.0;
  // Monumental front Pishtaq Iwan
  addPishtaqIwan(parent, 0, d / 2 - wing / 2 + 1.2, 0, Math.min(13, w * 0.28), floors * 3.1 + 3.6, wing + 1.8, M);

  if (hasDomes) {
    addTurquoiseDome(parent, -w * 0.28, roofY, d / 2 - wing / 2, 3.2, M);
    addTurquoiseDome(parent, w * 0.28, roofY, d / 2 - wing / 2, 3.2, M);
  }
}

/**
 * Multi-Courtyard Caravanserai Complex (Thaiba Public School KG-12) with 2 courtyards & playground.
 */
function buildCaravanserai(parent, w, d, floors, M) {
  const wing = 8.4;
  // Twin inner landscaped courtyards
  for (const cx of [-w * 0.23, w * 0.23]) {
    addBox(parent, w * 0.36, 0.22, d - wing * 1.6, M.plaza, cx, 0.11, 0, false);
    addBox(parent, w * 0.26, 0.28, d - wing * 2.2, M.lawnBright, cx, 0.14, 0, false);
  }
  // Outer rectangle + central dividing gallery wing
  buildStoryWing(parent, { x: 0, z: d / 2 - wing / 2, w, d: wing, floors, cornerTurrets: true }, M);
  buildStoryWing(parent, { x: 0, z: -d / 2 + wing / 2, w, d: wing, floors, solar: true, cornerTurrets: true }, M);
  buildStoryWing(parent, { x: -w / 2 + wing / 2, z: 0, w: wing, d: d - wing * 1.85, floors }, M);
  buildStoryWing(parent, { x: 0, z: 0, w: wing, d: d - wing * 1.85, floors }, M);
  buildStoryWing(parent, { x: w / 2 - wing / 2, z: 0, w: wing, d: d - wing * 1.85, floors, solar: true }, M);

  const roofY = floors * 3.1 + 1.0;
  addPishtaqIwan(parent, 0, d / 2 - wing / 2 + 1.2, 0, 14.5, floors * 3.1 + 4.2, wing + 2.0, M);
  addTurquoiseDome(parent, -w * 0.25, roofY, d / 2 - wing / 2, 3.3, M);
  addTurquoiseDome(parent, w * 0.25, roofY, d / 2 - wing / 2, 3.3, M);

  // Front Early-Childhood Playground Lawn (just in front of the school)
  addBox(parent, w * 0.85, 0.2, 12, M.lawnBright, 0, 0.1, d / 2 + 8, false);
  for (const [px, col] of [[-12, '#e16a5e'], [-4, '#efb34c'], [4, '#3ea8b8'], [12, '#62b368']]) {
    const shade = new THREE.Mesh(new THREE.ConeGeometry(2.0, 2.0, 6), new THREE.MeshStandardMaterial({ color: col, roughness: 0.6 }));
    shade.position.set(px, 2.2, d / 2 + 8);
    shade.castShadow = true;
    parent.add(shade);
  }
}

/**
 * State Central Office (TISC HQ) — Grand 3-storey Uzbek Administrative Palace.
 */
function buildCentralHQ(parent, w, d, floors, M) {
  buildStoryWing(parent, { x: 0, z: 0, w, d, floors, solar: false, cornerTurrets: true }, M);
  addPishtaqIwan(parent, 0, d / 2 - 1.5, 0, 13.5, floors * 3.1 + 3.8, 5.2, M);
  const roofY = floors * 3.1 + 1.0;
  addBox(parent, w * 0.36, 1.4, d * 0.36, M.sandstone, 0, roofY + 0.7, 0);
  addTurquoiseDome(parent, 0, roofY + 1.4, 0, 3.4, M);
}

/**
 * Convention Auditorium — Octagonal/Circular Uzbek Hall crowned by iconic Ribbed Turquoise Dome.
 */
function buildConventionAuditorium(parent, w, d, M) {
  addBox(parent, w + 4, 0.22, d + 4, M.plaza, 0, 0.11, 0, false);
  const r = Math.min(w, d) * 0.42;

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(r + 1.2, r + 1.8, 0.8, 16), M.sandstoneDark);
  plinth.position.y = 0.4;
  parent.add(plinth);

  const drumBody = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.02, 7.6, 16), M.facade);
  drumBody.position.y = 4.6;
  drumBody.castShadow = true;
  parent.add(drumBody);

  const cornice = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.6, r + 0.4, 1.0, 16), M.sandstone);
  cornice.position.y = 8.9;
  parent.add(cornice);

  // Iconic Ribbed Turquoise Dome
  addTurquoiseDome(parent, 0, 9.4, 0, r * 0.74, M, true);

  // Grand Arched Pishtaq Entrance Iwan facing front-left toward visitor plaza
  addPishtaqIwan(parent, 0, r - 0.8, 0, 11.5, 11.2, 4.6, M);
}

/**
 * The Grand Masjid — Traditional Uzbekistan Congregational Mosque with Pishtaq Iwan,
 * Ribbed Turquoise Main Dome + Flanking Domes, 4 Soaring Minarets, and Ablution Courtyard.
 */
function buildGrandMasjid(parent, w, d, M) {
  addBox(parent, w + 6, 0.3, d + 6, M.plaza, 0, 0.15, 0, false);

  // South/West Open Ablution Courtyard with reflection fountain
  addBox(parent, 12, 0.45, 8.5, M.ivory, 0, 0.38, d * 0.3, true);
  addBox(parent, 10.4, 0.2, 7.0, M.water, 0, 0.56, d * 0.3, false);

  // Main Prayer Hall Block (North half of plaza)
  addBox(parent, 38, 1.0, 28, M.sandstoneDark, 0, 0.65, -8);
  addBox(parent, 35, 10.2, 25, M.facade, 0, 6.2, -8);
  addBox(parent, 36.6, 0.9, 26.6, M.sandstone, 0, 11.6, -8);

  // Cloister Arcades framing the open courtyard on West & East sides
  addBox(parent, 4.2, 5.4, 24, M.facade, -16.5, 3.0, 14);
  addBox(parent, 4.2, 5.4, 24, M.facade, 16.5, 3.0, 14);

  // Ornate Monumental Iwan Entry facing the open courtyard
  addPishtaqIwan(parent, 0, 5.0, 0, 14.5, 16.5, 5.2, M);

  // Grand Central Ribbed Turquoise Dome + Twin Flanking Domes
  addTurquoiseDome(parent, 0, 12.1, -9, 7.8, M, true);
  addTurquoiseDome(parent, -11.5, 12.1, -9, 3.1, M, true);
  addTurquoiseDome(parent, 11.5, 12.1, -9, 3.1, M, true);

  // 4 Soaring Brick & Turquoise-Banded Minarets
  for (const [mx, mz] of [[-19.5, -21], [19.5, -21], [-19.5, 25], [19.5, 25]]) {
    addBox(parent, 3.6, 3.8, 3.6, M.sandstoneDark, mx, 1.9, mz);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.55, 19, 12), M.sandstone);
    shaft.position.set(mx, 13.2, mz);
    shaft.castShadow = true;
    parent.add(shaft);
    // Decorative turquoise mosaic rings
    for (const ry of [9.5, 15.5, 21.0]) {
      const band = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.42, 1.2, 12), M.mosaic);
      band.position.set(mx, ry, mz);
      parent.add(band);
    }
    const lantern = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.2, 2.6, 10), M.ivory);
    lantern.position.set(mx, 23.8, mz);
    parent.add(lantern);
    addTurquoiseDome(parent, mx, 25.1, mz, 1.45, M, false);
  }
}

/**
 * Dual-Wing Hostel & Dining Residential Complex (Girls' & Boys' Hostels).
 */
function buildHostelCluster(parent, w, d, floors, M) {
  addBox(parent, w + 4, 0.2, d + 4, M.lawnBright, 0, 0.1, 0, false);
  // North & South parallel residential wings with central landscaped courtyard + dining wing
  const wingD = d * 0.28;
  buildStoryWing(parent, { x: 0, z: -d * 0.32, w, d: wingD, floors, solar: true, cornerTurrets: true }, M);
  buildStoryWing(parent, { x: 0, z: d * 0.04, w, d: wingD, floors, cornerTurrets: true }, M);
  // Dining & Warden Pavilion on south end
  buildStoryWing(parent, { x: 0, z: d * 0.36, w: w * 0.85, d: d * 0.2, floors: 2 }, M);
  addPishtaqIwan(parent, 0, d * 0.04 + wingD / 2 + 0.8, 0, 8.5, floors * 3.1 + 1.8, 2.6, M);
}

function buildQuranPavilion(parent, w, d, floors, M) {
  const wing = 6.8;
  addBox(parent, w - wing * 1.4, 0.2, d - wing * 1.4, M.plaza, 0, 0.1, 0, false);
  addBox(parent, w - wing * 2.0, 0.26, d - wing * 2.0, M.lawnBright, 0, 0.13, 0, false);
  buildStoryWing(parent, { x: 0, z: d / 2 - wing / 2, w, d: wing, floors, cornerTurrets: true }, M);
  buildStoryWing(parent, { x: 0, z: -d / 2 + wing / 2, w, d: wing, floors }, M);
  buildStoryWing(parent, { x: -w / 2 + wing / 2, z: 0, w: wing, d: d - wing * 1.85, floors }, M);
  buildStoryWing(parent, { x: w / 2 - wing / 2, z: 0, w: wing, d: d - wing * 1.85, floors }, M);

  const roofY = floors * 3.1 + 1.0;
  addPishtaqIwan(parent, 0, d / 2 - wing / 2 + 1.0, 0, 10, floors * 3.1 + 2.5, wing + 1.4, M);
  addTurquoiseDome(parent, 0, roofY, -d / 2 + wing / 2, 2.8, M);
}

function buildUtilitiesAndKitchen(parent, w, d, M) {
  addBox(parent, w + 4, 0.22, d + 4, M.plaza, 0, 0.11, 0, false);
  buildStoryWing(parent, { x: 0, z: -4, w: w * 0.78, d: d * 0.56, floors: 2, solar: true }, M);
  // Rainwater Harvesting Pond & Landscaped Edge just south of kitchen
  addBox(parent, w * 0.62, 0.35, 12, M.sandstoneDark, 0, 0.18, d * 0.48, false);
  addBox(parent, w * 0.56, 0.2, 10, M.water, 0, 0.32, d * 0.48, false);
}

function buildStadium(parent, w, d, M) {
  addBox(parent, w + 4, 0.2, d + 4, M.plaza, 0, 0.1, 0, false);
  const makeOval = (straightHalf, outerR, innerR = 0) => {
    const s = new THREE.Shape();
    s.absarc(-straightHalf, 0, outerR, Math.PI / 2, Math.PI * 1.5, false);
    s.lineTo(straightHalf, -outerR);
    s.absarc(straightHalf, 0, outerR, -Math.PI / 2, Math.PI / 2, false);
    s.lineTo(-straightHalf, outerR);
    if (innerR > 0) {
      const h = new THREE.Path();
      h.absarc(-straightHalf, 0, innerR, Math.PI / 2, Math.PI * 1.5, false);
      h.lineTo(straightHalf, -innerR);
      h.absarc(straightHalf, 0, innerR, -Math.PI / 2, Math.PI / 2, false);
      h.lineTo(-straightHalf, innerR);
      s.holes.push(h);
    }
    return new THREE.ShapeGeometry(s, 36);
  };

  const track = new THREE.Mesh(makeOval(17, 19.5, 14.0), M.track);
  track.rotation.x = -Math.PI / 2;
  track.position.y = 0.24;
  track.receiveShadow = true;
  parent.add(track);

  const infield = new THREE.Mesh(makeOval(17, 14.0), M.lawnBright);
  infield.rotation.x = -Math.PI / 2;
  infield.position.y = 0.23;
  parent.add(infield);

  const pitch = new THREE.Mesh(new THREE.PlaneGeometry(38, 22), M.pitch);
  pitch.rotation.x = -Math.PI / 2;
  pitch.position.y = 0.27;
  pitch.receiveShadow = true;
  parent.add(pitch);

  for (const gx of [-17.5, 17.5]) {
    addBox(parent, 0.2, 2.2, 0.2, M.steel, gx, 1.3, -2.5, true);
    addBox(parent, 0.2, 2.2, 0.2, M.steel, gx, 1.3, 2.5, true);
    addBox(parent, 0.2, 0.2, 5.2, M.steel, gx, 2.4, 0, true);
  }
}

function buildCourts(parent, w, d, M) {
  addBox(parent, w + 2, 0.2, d + 2, M.plaza, 0, 0.1, 0, false);
  const cw = w * 0.44;
  const cd = d * 0.84;
  for (const cx of [-w * 0.24, w * 0.24]) {
    const court = new THREE.Mesh(new THREE.PlaneGeometry(cw, cd), M.court);
    court.rotation.x = -Math.PI / 2;
    court.position.set(cx, 0.25, 0);
    court.receiveShadow = true;
    parent.add(court);
    addBox(parent, cw * 0.78, 0.95, 0.14, M.roadLine, cx, 0.72, 0, false);
  }
}

export function buildBuildingEntity(parent, b, M) {
  const group = new THREE.Group();
  group.position.set(Number(b.x) || 0, 0, Number(b.z) || 0);
  group.rotation.y = ((Number(b.rotDeg) || 0) * Math.PI) / 180;
  group.userData.buildingId = b.id;
  parent.add(group);

  const w = Math.max(8, Number(b.w) || 24);
  const d = Math.max(8, Number(b.d) || 18);
  const floors = Math.max(1, Number(b.floors) || 2);

  switch (b.archType) {
    case 'masjid':
      buildGrandMasjid(group, w, d, M);
      break;
    case 'madrasa':
      buildMadrasa(group, w, d, floors, M, true);
      break;
    case 'caravanserai':
      buildCaravanserai(group, w, d, floors, M);
      break;
    case 'hq':
      buildCentralHQ(group, w, d, floors, M);
      break;
    case 'auditorium':
      buildConventionAuditorium(group, w, d, M);
      break;
    case 'hostelCluster':
      buildHostelCluster(group, w, d, floors, M);
      break;
    case 'quran':
      buildQuranPavilion(group, w, d, floors, M);
      break;
    case 'utilities':
      buildUtilitiesAndKitchen(group, w, d, M);
      break;
    case 'stadium':
      buildStadium(group, w, d, M);
      break;
    case 'courts':
      buildCourts(group, w, d, M);
      break;
    case 'pitch': {
      addBox(group, w + 2, 0.2, d + 2, M.lawnBright, 0, 0.1, 0, false);
      const pitch = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.88, d * 0.84), M.pitch);
      pitch.rotation.x = -Math.PI / 2;
      pitch.position.y = 0.24;
      pitch.receiveShadow = true;
      group.add(pitch);
      break;
    }
    default:
      buildStoryWing(group, { x: 0, z: 0, w, d, floors, cornerTurrets: true }, M);
      break;
  }

  const hitH = b.archType === 'masjid' ? 28 : floors * 3.4 + 4;
  const hit = new THREE.Mesh(
    new THREE.BoxGeometry(w + 1, hitH, d + 1),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  hit.position.set(0, hitH / 2, 0);
  hit.userData.building = b;
  group.add(hit);

  return { group, hit };
}

function buildGatehouse(parent, x, z, M, wide = true) {
  const gate = new THREE.Group();
  gate.position.set(x, 0, z);
  parent.add(gate);

  const span = wide ? 13 : 9;
  for (const gx of [-span, span]) {
    addBox(gate, 5.2, 8.6, 4.4, M.sandstone, gx, 4.3, 0);
    addBox(gate, 5.8, 0.65, 5.0, M.sandstoneDark, gx, 8.8, 0);
    addTurquoiseDome(gate, gx, 9.1, 0, 1.9, M, false);
  }
  addBox(gate, span * 2, 3.6, 3.0, M.sandstone, 0, 9.2, 0);
  addBox(gate, span * 1.4, 3.2, 0.5, M.gateSign, 0, 9.2, 1.65, false);
  addBox(gate, 3.8, 3.8, 0.3, M.iron, -span * 0.42, 2.0, -1.2);
  addBox(gate, 3.8, 3.8, 0.3, M.iron, span * 0.42, 2.0, -1.2);
}

/**
 * 20-Acre Perimeter Wall, Girls' High-Privacy Enclave Wall (Left 30%), Boys' Boundary, and Gates.
 */
export function buildPerimeterAndGates(parent, showPrivacyWall, M) {
  const g = new THREE.Group();
  parent.add(g);

  const wallSeg = (w, h, d, x, z) => {
    addBox(g, w, h, d, M.wallPanel, x, h / 2, z);
    addBox(g, w + 0.35, 0.38, d + 0.35, M.sandstoneDark, x, h + 0.19, z);
  };

  // Outer 20-Acre Square Boundary (X in [-142.3, 142.3], Z in [-142.3, 142.3])
  const h = 3.5;
  wallSeg(284.6, h, 1.4, 0, -142.3);
  wallSeg(1.4, h, 284.6, -142.3, 0);
  wallSeg(1.4, h, 284.6, 142.3, 0);

  // Front South Wall along Highway (Z = 142.3) with 3 gates: Girls (-102), Main (-12), Boys (+92)
  wallSeg(30, h, 1.4, -127.3, 142.3);
  wallSeg(66, h, 1.4, -57, 142.3);
  wallSeg(80, h, 1.4, 41, 142.3);
  wallSeg(38, h, 1.4, 123.3, 142.3);

  for (const [cx, cz] of [[-142.3, -142.3], [142.3, -142.3], [-142.3, 142.3], [142.3, 142.3]]) {
    addBox(g, 3.6, 6.8, 3.6, M.sandstone, cx, 3.4, cz);
    addTurquoiseDome(g, cx, 6.8, cz, 1.6, M, false);
  }

  // Main Gatehouse (General Campus Buffer Zone), Girls' Gatehouse, and Boys' Security Gate
  buildGatehouse(g, -12, 142.3, M, true);
  buildGatehouse(g, -102, 142.3, M, false);
  buildGatehouse(g, 92, 142.3, M, false);

  // Girls' Campus High-Priority Internal Privacy Wall (separating Left 30% at X = -54)
  if (showPrivacyWall) {
    const ph = 5.4;
    wallSeg(1.4, ph, 284.6, -54, 0);
    for (let z = -120; z <= 120; z += 48) {
      addBox(g, 2.8, ph + 1.4, 2.8, M.sandstone, -54, (ph + 1.4) / 2, z);
    }
  }
}

/**
 * Front Highway, Monumental Drop-Off Roundabout, Visitor Parking, and Internal Service Roads.
 */
export function buildRoadsAndSite(parent, M) {
  const g = new THREE.Group();
  parent.add(g);

  // Front South-West Highway (Z = 158)
  addBox(g, 560, 0.24, 22, M.asphalt, 0, 0.12, 158, false);
  addBox(g, 560, 0.28, 4.5, M.sidewalk, 0, 0.14, 145, false);
  addBox(g, 560, 0.36, 2.2, M.lawnBright, 0, 0.18, 158, false);
  for (let x = -220; x <= 220; x += 12) {
    addBox(g, 5, 0.04, 0.22, M.roadLine, x, 0.25, 153, false);
    addBox(g, 5, 0.04, 0.22, M.roadLine, x, 0.25, 163, false);
  }

  // Main Gate Arrival Boulevard -> Drop-Off Roundabout (x = -12, z = 114)
  addBox(g, 14, 0.22, 46, M.asphalt, -12, 0.11, 128, false);
  const rAsphalt = new THREE.Mesh(new THREE.CylinderGeometry(14, 14, 0.24, 36), M.asphalt);
  rAsphalt.position.set(-12, 0.12, 114);
  g.add(rAsphalt);
  const rGarden = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 5.8, 0.55, 28), M.lawnBright);
  rGarden.position.set(-12, 0.28, 114);
  g.add(rGarden);
  const rFountain = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 0.2, 24), M.water);
  rFountain.position.set(-12, 0.55, 114);
  g.add(rFountain);

  // Visitor Parking Plaza (South of Public School & Central HQ)
  addBox(g, 82, 0.2, 20, M.asphalt, 18, 0.1, 124, false);
  for (let px = -12; px <= 54; px += 5) {
    addBox(g, 0.18, 0.04, 4.2, M.roadLine, px, 0.22, 120, false);
  }

  // Central Internal Circulation & Service Road linking Kitchen to Boys' & Girls' Zones
  addBox(g, 8, 0.2, 210, M.asphalt, 38, 0.1, -18, false); // North-South Spine east of Sports Ground
  addBox(g, 185, 0.2, 7.5, M.asphalt, 24, 0.1, -124, false); // Rear Service Corridor
  addBox(g, 100, 0.2, 7.5, M.asphalt, -4, 0.1, 20, false); // Mid Cross Avenue

  // Girls' Private Access Lane (inside far-left enclave)
  addBox(g, 7.5, 0.2, 230, M.asphalt, -66, 0.1, 12, false);
  addBox(g, 38, 0.2, 7.5, M.asphalt, -84, 0.1, 128, false);

  // Boys' East Access Lane (to Masjid & Hostels)
  addBox(g, 7.5, 0.2, 180, M.asphalt, 92, 0.1, 46, false);

  // Stylized Buses & Cars
  const addVehicle = (x, z, rotY, color, bus = false) => {
    const v = new THREE.Group();
    v.position.set(x, 0.24, z);
    v.rotation.y = rotY;
    const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.4, metalness: 0.3, wireframe: M.wire });
    addBox(v, bus ? 2.4 : 1.8, bus ? 2.2 : 1.1, bus ? 7.6 : 3.6, mat, 0, bus ? 1.2 : 0.65, 0);
    addBox(v, bus ? 2.2 : 1.6, 0.65, bus ? 6.6 : 2.0, M.glass, 0, bus ? 1.7 : 1.0, 0, false);
    g.add(v);
  };
  addVehicle(-68, 163, Math.PI / 2, '#efe5cf', true);
  addVehicle(72, 153, -Math.PI / 2, '#efe5cf', true);
  addVehicle(-18, 153, -Math.PI / 2, '#d5dde2', false);
  for (let px = -8; px <= 46; px += 6.5) {
    addVehicle(px, 128, 0, px % 13 === 0 ? '#c2ced6' : '#e4dccb', false);
  }
}

export function buildLandscape(parent, M) {
  const g = new THREE.Group();
  parent.add(g);

  const palms = [];
  const shades = [];
  const pinks = [];
  const forest = [];

  for (let x = -210; x <= 210; x += 15) {
    palms.push([x, 146, 0.92]);
    palms.push([x, 170, 0.92]);
  }

  // Courtyard & Lawn shade trees (verified clear of buildings & roads)
  const gardenSpots = [
    [-132, 130], [-132, 74], [-132, -16], [-132, -124], [-96, -128],
    [-46, 128], [-46, 86], [-46, -4], [-46, -64], [-46, -126],
    [12, 100], [18, 86], [28, -42], [28, -104],
    [68, 128], [130, 128], [134, 42], [134, -118], [52, -112],
  ];
  gardenSpots.forEach(([x, z], idx) => (idx % 3 === 0 ? pinks : shades).push([x, z, 0.92]));

  // Outer lush surrounding forest
  let seed = 7777;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 420; i++) {
    const x = (rand() - 0.5) * 560;
    const z = (rand() - 0.5) * 480;
    const insideCampus = Math.abs(x) < 150 && Math.abs(z) < 149;
    const onHighway = z > 144 && z < 173;
    if (!insideCampus && !onHighway) forest.push([x, z, 0.9 + rand() * 0.95]);
  }

  const spawnClustered = (coords, mat, rad = 2.0, th = 2.5) => {
    if (!coords.length) return;
    const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.22, 0.36, th, 7), M.trunk, coords.length);
    const c1 = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(rad, 1), mat, coords.length);
    const c2 = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(rad * 0.78, 1), mat, coords.length);
    trunks.castShadow = true;
    c1.castShadow = true;
    c2.castShadow = true;
    const dummy = new THREE.Object3D();
    coords.forEach(([x, z, s], i) => {
      dummy.position.set(x, (th * s) / 2, z);
      dummy.scale.set(s, s, s);
      dummy.rotation.set(0, i * 0.8, 0);
      dummy.updateMatrix();
      trunks.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x, th * s + rad * 0.7 * s, z);
      dummy.scale.set(s * 1.05, s * 0.9, s * 1.05);
      dummy.updateMatrix();
      c1.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x + rad * 0.5 * s, th * s + rad * 0.45 * s, z - rad * 0.3 * s);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      c2.setMatrixAt(i, dummy.matrix);
    });
    g.add(trunks, c1, c2);
  };

  spawnClustered(shades, M.treeMid, 2.0, 2.5);
  spawnClustered(pinks, M.pinkTree, 1.85, 2.2);
  spawnClustered(forest, M.treeDark, 3.2, 3.3);

  if (palms.length) {
    const pTrunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.16, 0.32, 6.4, 7), M.trunk, palms.length);
    pTrunks.castShadow = true;
    const frondGeom = new THREE.BoxGeometry(0.65, 0.1, 3.2);
    frondGeom.translate(0, 0, 1.5);
    const frondMeshes = Array.from({ length: 5 }, () => {
      const im = new THREE.InstancedMesh(frondGeom, M.treeMid, palms.length);
      im.castShadow = true;
      return im;
    });
    const dummy = new THREE.Object3D();
    palms.forEach(([x, z, s], i) => {
      dummy.position.set(x, 3.2 * s, z);
      dummy.scale.set(s, s, s);
      dummy.rotation.set(0, i * 0.5, 0);
      dummy.updateMatrix();
      pTrunks.setMatrixAt(i, dummy.matrix);
      frondMeshes.forEach((fm, fi) => {
        dummy.position.set(x, 6.35 * s, z);
        dummy.scale.set(s, s, s);
        dummy.rotation.set(0.38, (fi / 5) * Math.PI * 2 + i * 0.4, 0);
        dummy.updateMatrix();
        fm.setMatrixAt(i, dummy.matrix);
      });
    });
    g.add(pTrunks, ...frondMeshes);
  }
}

export function createBuildingLabel(b, color) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 112;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'rgba(13, 30, 24, 0.90)';
  ctx.strokeStyle = color || '#2a9bb0';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(6, 12, 500, 88, 20);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f6f0e0';
  ctx.font = '700 26px Manrope, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(b.name).slice(0, 31), 256, 56);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  const y = b.archType === 'masjid' ? 33 : (Number(b.floors) || 2) * 3.3 + 9;
  sprite.position.set(Number(b.x) || 0, y, Number(b.z) || 0);
  sprite.scale.set(25, 5.4, 1);
  sprite.userData.building = b;
  return sprite;
}
