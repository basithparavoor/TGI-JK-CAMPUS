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
    forestGround: mat(isNight ? '#172a1d' : '#3e6a37', 0.96, 0),
    asphalt: mat('#ffffff', 0.86, 0.05, { map: archPresentation ? null : tex.asphaltTex }),
    sidewalk: mat('#ded2bc', 0.82, 0.02, { bumpMap: tex.stoneBumpTex, bumpScale: 0.08 }),
    roadLine: new THREE.MeshBasicMaterial({ color: '#efe9d7', wireframe: wire }),
    plaza: mat('#ffffff', 0.62, 0.06, {
      map: archPresentation ? null : tex.plazaTex,
      bumpMap: tex.stoneBumpTex,
      bumpScale: 0.05,
    }),
    sandstone: mat('#e1c497', 0.75, 0.04, { bumpMap: tex.stoneBumpTex, bumpScale: 0.14 }),
    sandstoneDark: mat('#c39a66', 0.75, 0.05, { bumpMap: tex.stoneBumpTex, bumpScale: 0.16 }),
    wallPanel: mat('#ffffff', 0.76, 0.03, {
      map: archPresentation ? null : tex.wallPanelTex,
      bumpMap: tex.stoneBumpTex,
      bumpScale: 0.12,
    }),
    ivory: mat('#f2e7d3', 0.68, 0.04),
    roof: mat('#d6c6ac', 0.84, 0.02),
    bronze: mat('#695239', 0.42, 0.55),
    mosaic: mat('#ffffff', 0.36, 0.18, { map: archPresentation ? null : tex.mosaicTileTex }),
    turquoiseDome: mat('#ffffff', 0.16, 0.42, {
      map: archPresentation ? null : tex.turquoiseDomeTex,
      emissive: isNight ? new THREE.Color('#0d4a5a') : new THREE.Color('#000000'),
      emissiveIntensity: isNight ? 0.45 : 0,
    }),
    facade: mat('#ffffff', 0.6, 0.08, {
      map: archPresentation ? null : tex.facadeTex,
      bumpMap: tex.stoneBumpTex,
      bumpScale: 0.08,
      emissive: isNight ? new THREE.Color('#4a3110') : new THREE.Color('#000000'),
      emissiveIntensity: isNight ? 0.55 : 0,
    }),
    glass: mat(isNight ? '#ffd584' : '#32667a', 0.1, 0.48, {
      emissive: isNight ? new THREE.Color('#ffbe55') : isGolden ? new THREE.Color('#a47134') : new THREE.Color('#122a36'),
      emissiveIntensity: isNight ? 0.85 : isGolden ? 0.25 : 0.08,
    }),
    goldTrim: mat('#dfb85e', 0.22, 0.86),
    solar: mat('#ffffff', 0.16, 0.58, { map: archPresentation ? null : tex.solarTex }),
    water: mat('#389cb3', 0.05, 0.42, {
      emissive: isNight ? new THREE.Color('#194c57') : new THREE.Color('#0c2830'),
      emissiveIntensity: 0.38,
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
  const pw = Math.min(8.0, (w * 0.66) / countX);
  const pd = Math.min(4.2, (d * 0.44) / countZ);
  for (let ix = 0; ix < countX; ix++) {
    for (let iz = 0; iz < countZ; iz++) {
      const x = countX === 1 ? 0 : (ix - (countX - 1) / 2) * (pw + 1.4);
      const z = countZ === 1 ? 0 : (iz - (countZ - 1) / 2) * (pd + 1.2);
      const panel = new THREE.Mesh(new THREE.BoxGeometry(pw, 0.2, pd), M.solar);
      panel.position.set(x, y + 0.35, z);
      panel.rotation.x = 0.2;
      panel.castShadow = true;
      parent.add(panel);
    }
  }
}

// Shared Timurid Bulbous/Ogival Melon Dome LatheGeometry (normalized to radius=1)
const UZBEK_DOME_GEOM = (() => {
  const pts = [
    new THREE.Vector2(0.92, 0.0),
    new THREE.Vector2(1.02, 0.22),
    new THREE.Vector2(1.03, 0.46),
    new THREE.Vector2(0.94, 0.74),
    new THREE.Vector2(0.75, 0.98),
    new THREE.Vector2(0.45, 1.18),
    new THREE.Vector2(0.16, 1.32),
    new THREE.Vector2(0.0, 1.38),
  ];
  return new THREE.LatheGeometry(pts, 32);
})();

/**
 * Iconic Timurid ribbed bulbous turquoise dome on mosaic drum + tiered gold alam finial.
 */
function addTurquoiseDome(parent, x, y, z, radius, M, withDrum = true) {
  if (withDrum) {
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.06, radius * 1.1, radius * 0.14, 24), M.sandstoneDark);
    collar.position.set(x, y + radius * 0.07, z);
    parent.add(collar);

    const drum = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.94, radius * 0.98, radius * 0.45, 24), M.mosaic);
    drum.position.set(x, y + radius * 0.36, z);
    drum.castShadow = true;
    parent.add(drum);
  }
  const baseY = y + (withDrum ? radius * 0.56 : 0);
  const dome = new THREE.Mesh(UZBEK_DOME_GEOM, M.turquoiseDome);
  dome.position.set(x, baseY, z);
  dome.scale.setScalar(radius);
  dome.castShadow = true;
  parent.add(dome);

  // Golden tiered alam finial
  const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.2, radius * 0.42, 8), M.goldTrim);
  finial.position.set(x, baseY + radius * 1.56, z);
  parent.add(finial);
  const orb = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.1, 10, 8), M.goldTrim);
  orb.position.set(x, baseY + radius * 1.5, z);
  parent.add(orb);
}

/**
 * Tall Uzbek Pishtaq (monumental framed iwan portal with cobalt/turquoise mosaic tile inlay & guldasta turrets).
 */
function addPishtaqIwan(parent, x, z, rotY, width, height, depth, M) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  parent.add(g);

  addBox(g, width, height, depth, M.sandstone, 0, height / 2, 0);
  addBox(g, width + 0.6, 0.55, depth + 0.6, M.sandstoneDark, 0, height + 0.25, 0);
  // Mosaic tile spandrel frame
  addBox(g, width * 0.78, height * 0.8, 0.35, M.mosaic, 0, height * 0.48, depth / 2 + 0.08, false);
  // Deep recessed pointed-arch glass portal
  addBox(g, width * 0.44, height * 0.58, 0.45, M.glass, 0, height * 0.29, depth / 2 + 0.22, false);
  // Flanking corner guldasta columns
  for (const sx of [-width / 2, width / 2]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.66, height + 2.0, 10), M.sandstoneDark);
    col.position.set(sx, (height + 2.0) / 2, depth / 2);
    col.castShadow = true;
    g.add(col);
    const cap = new THREE.Mesh(UZBEK_DOME_GEOM, M.turquoiseDome);
    cap.position.set(sx, height + 2.0, depth / 2);
    cap.scale.setScalar(0.65);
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

  addBox(g, w + 1.2, 0.6, d + 1.2, M.sandstoneDark, 0, 0.3, 0);
  for (let f = 0; f < floors; f++) {
    const fy = 0.6 + f * floorH + floorH / 2;
    addBox(g, w, floorH, d, M.facade, 0, fy, 0);
    // Projecting brick string-course ledge between floors for crisp 3D shadow lines
    addBox(g, w + 0.55, 0.28, d + 0.55, M.sandstone, 0, 0.6 + (f + 1) * floorH, 0);
  }

  // Deep 3D brick pilasters along facade bays
  const bayCount = Math.max(3, Math.round(w / 7));
  for (let i = 0; i <= bayCount; i++) {
    const px = -w / 2 + (i / bayCount) * w;
    addBox(g, 0.72, h + 0.6, 0.72, M.sandstone, px, 0.6 + h / 2, d / 2 + 0.08);
    addBox(g, 0.72, h + 0.6, 0.72, M.sandstone, px, 0.6 + h / 2, -d / 2 - 0.08);
  }

  const roofY = 0.6 + h;
  addBox(g, w + 0.7, 0.35, d + 0.7, M.roof, 0, roofY + 0.18, 0);
  addBox(g, w + 0.7, 0.7, 0.48, M.sandstone, 0, roofY + 0.7, d / 2 + 0.14);
  addBox(g, w + 0.7, 0.7, 0.48, M.sandstone, 0, roofY + 0.7, -d / 2 - 0.14);

  if (cornerTurrets) {
    for (const [tx, tz] of [[-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2]]) {
      const t = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.74, h + 1.8, 10), M.sandstoneDark);
      t.position.set(tx, (h + 1.8) / 2, tz);
      t.castShadow = true;
      g.add(t);
      const cap = new THREE.Mesh(UZBEK_DOME_GEOM, M.turquoiseDome);
      cap.position.set(tx, h + 1.8, tz);
      cap.scale.setScalar(0.65);
      g.add(cap);
    }
  }
  if (solar) {
    addSolarArray(g, w, d, roofY + 0.38, M, w > 28 ? 3 : 2, 1);
  }
  return g;
}

function buildMadrasa(parent, w, d, floors, M, fourDomes = false) {
  const wing = Math.max(6.2, Math.min(9.2, Math.min(w, d) * 0.24));
  addBox(parent, w - wing * 1.4, 0.22, d - wing * 1.4, M.plaza, 0, 0.11, 0, false);
  addBox(parent, w - wing * 2.1, 0.28, d - wing * 2.1, M.lawnBright, 0, 0.14, 0, false);
  const basin = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.7, 0.45, 20), M.ivory);
  basin.position.set(0, 0.34, 0);
  parent.add(basin);
  const water = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 0.15, 20), M.water);
  water.position.set(0, 0.54, 0);
  parent.add(water);

  buildStoryWing(parent, { x: 0, z: d / 2 - wing / 2, w, d: wing, floors, cornerTurrets: true }, M);
  buildStoryWing(parent, { x: 0, z: -d / 2 + wing / 2, w, d: wing, floors, solar: !fourDomes, cornerTurrets: true }, M);
  buildStoryWing(parent, { x: -w / 2 + wing / 2, z: 0, w: wing, d: d - wing * 1.85, floors }, M);
  buildStoryWing(parent, { x: w / 2 - wing / 2, z: 0, w: wing, d: d - wing * 1.85, floors }, M);

  const roofY = floors * 3.1 + 1.0;
  addPishtaqIwan(parent, 0, d / 2 - wing / 2 + 1.2, 0, Math.min(13, w * 0.28), floors * 3.1 + 3.8, wing + 1.8, M);

  addTurquoiseDome(parent, -w * 0.28, roofY, d / 2 - wing / 2, 3.0, M);
  addTurquoiseDome(parent, w * 0.28, roofY, d / 2 - wing / 2, 3.0, M);
  if (fourDomes) {
    addTurquoiseDome(parent, -w * 0.28, roofY, -d / 2 + wing / 2, 2.6, M);
    addTurquoiseDome(parent, w * 0.28, roofY, -d / 2 + wing / 2, 2.6, M);
  }
}

function buildCaravanserai(parent, w, d, floors, M) {
  const wing = 8.2;
  for (const cx of [-w * 0.23, w * 0.23]) {
    addBox(parent, w * 0.36, 0.22, d - wing * 1.6, M.plaza, cx, 0.11, 0, false);
    addBox(parent, w * 0.26, 0.28, d - wing * 2.2, M.lawnBright, cx, 0.14, 0, false);
  }
  buildStoryWing(parent, { x: 0, z: d / 2 - wing / 2, w, d: wing, floors, cornerTurrets: true }, M);
  buildStoryWing(parent, { x: 0, z: -d / 2 + wing / 2, w, d: wing, floors, solar: true, cornerTurrets: true }, M);
  buildStoryWing(parent, { x: -w / 2 + wing / 2, z: 0, w: wing, d: d - wing * 1.85, floors }, M);
  buildStoryWing(parent, { x: 0, z: 0, w: wing, d: d - wing * 1.85, floors }, M);
  buildStoryWing(parent, { x: w / 2 - wing / 2, z: 0, w: wing, d: d - wing * 1.85, floors, solar: true }, M);

  const roofY = floors * 3.1 + 1.0;
  addPishtaqIwan(parent, 0, d / 2 - wing / 2 + 1.2, 0, 14.5, floors * 3.1 + 4.4, wing + 2.0, M);
  addTurquoiseDome(parent, -w * 0.24, roofY, d / 2 - wing / 2, 3.2, M);
  addTurquoiseDome(parent, w * 0.24, roofY, d / 2 - wing / 2, 3.2, M);

  // Early-childhood playground tucked cleanly on the front lawn
  addBox(parent, w * 0.72, 0.2, 10, M.lawnBright, 0, 0.1, d / 2 + 7, false);
  for (const [px, col] of [[-11, '#e16a5e'], [-3.5, '#efb34c'], [3.5, '#3ea8b8'], [11, '#62b368']]) {
    const shade = new THREE.Mesh(new THREE.ConeGeometry(1.9, 1.9, 6), new THREE.MeshStandardMaterial({ color: col, roughness: 0.6 }));
    shade.position.set(px, 2.1, d / 2 + 7);
    shade.castShadow = true;
    parent.add(shade);
  }
}

function buildCentralHQ(parent, w, d, floors, M) {
  buildStoryWing(parent, { x: 0, z: 0, w, d, floors, solar: false, cornerTurrets: true }, M);
  addPishtaqIwan(parent, 0, d / 2 - 1.4, 0, 13.5, floors * 3.1 + 3.8, 5.2, M);
  const roofY = floors * 3.1 + 1.0;
  addBox(parent, w * 0.34, 1.3, d * 0.34, M.sandstone, 0, roofY + 0.65, 0);
  addTurquoiseDome(parent, 0, roofY + 1.3, 0, 3.2, M);
}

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

  addTurquoiseDome(parent, 0, 9.4, 0, r * 0.72, M, true);
  addPishtaqIwan(parent, 0, r - 0.8, 0, 11.5, 11.4, 4.6, M);
}

function buildGrandMasjid(parent, w, d, M) {
  addBox(parent, w + 6, 0.3, d + 6, M.plaza, 0, 0.15, 0, false);

  addBox(parent, 12, 0.45, 8.5, M.ivory, 0, 0.38, d * 0.3, true);
  addBox(parent, 10.4, 0.2, 7.0, M.water, 0, 0.56, d * 0.3, false);

  addBox(parent, 38, 1.0, 27, M.sandstoneDark, 0, 0.65, -8);
  addBox(parent, 35, 10.2, 24, M.facade, 0, 6.2, -8);
  addBox(parent, 36.6, 0.9, 25.6, M.sandstone, 0, 11.6, -8);

  addBox(parent, 4.2, 5.4, 24, M.facade, -16.5, 3.0, 14);
  addBox(parent, 4.2, 5.4, 24, M.facade, 16.5, 3.0, 14);
  // Twin smaller domes on front arcade wings
  addTurquoiseDome(parent, -16.5, 5.8, 22, 2.2, M, false);
  addTurquoiseDome(parent, 16.5, 5.8, 22, 2.2, M, false);

  addPishtaqIwan(parent, 0, 5.0, 0, 14.5, 16.8, 5.2, M);
  addTurquoiseDome(parent, 0, 12.1, -9, 7.6, M, true);
  addTurquoiseDome(parent, -11.5, 12.1, -9, 3.0, M, true);
  addTurquoiseDome(parent, 11.5, 12.1, -9, 3.0, M, true);

  for (const [mx, mz] of [[-19.5, -21], [19.5, -21], [-19.5, 25], [19.5, 25]]) {
    addBox(parent, 3.6, 3.8, 3.6, M.sandstoneDark, mx, 1.9, mz);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.55, 19, 12), M.sandstone);
    shaft.position.set(mx, 13.2, mz);
    shaft.castShadow = true;
    parent.add(shaft);
    for (const ry of [9.5, 15.5, 21.0]) {
      const band = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.42, 1.2, 12), M.mosaic);
      band.position.set(mx, ry, mz);
      parent.add(band);
    }
    const lantern = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.2, 2.6, 10), M.ivory);
    lantern.position.set(mx, 23.8, mz);
    parent.add(lantern);
    addTurquoiseDome(parent, mx, 25.1, mz, 1.4, M, false);
  }
}

function buildHostelCluster(parent, w, d, floors, M) {
  addBox(parent, w + 4, 0.2, d + 4, M.lawnBright, 0, 0.1, 0, false);
  const wingD = d * 0.26;
  buildStoryWing(parent, { x: 0, z: -d * 0.34, w, d: wingD, floors, solar: true, cornerTurrets: true }, M);
  buildStoryWing(parent, { x: 0, z: d * 0.02, w, d: wingD, floors, cornerTurrets: true }, M);
  buildStoryWing(parent, { x: 0, z: d * 0.35, w: w * 0.85, d: d * 0.2, floors: 2 }, M);
  addPishtaqIwan(parent, 0, d * 0.02 + wingD / 2 + 0.8, 0, 8.5, floors * 3.1 + 1.8, 2.6, M);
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
  addTurquoiseDome(parent, 0, roofY, -d / 2 + wing / 2, 2.6, M);
}

function buildUtilitiesAndKitchen(parent, w, d, M) {
  addBox(parent, w + 4, 0.22, d + 4, M.plaza, 0, 0.11, 0, false);
  buildStoryWing(parent, { x: 0, z: -4, w: w * 0.84, d: d * 0.6, floors: 2, solar: true }, M);
  // Full solar roof canopy
  addSolarArray(parent, w * 0.84, d * 0.6, 2 * 3.1 + 1.0, M, 4, 2);
  // Rainwater Harvesting Pond surrounded by sandstone coping
  addBox(parent, w * 0.68, 0.35, 13, M.sandstoneDark, 0, 0.18, d * 0.52, false);
  addBox(parent, w * 0.62, 0.2, 11, M.water, 0, 0.32, d * 0.52, false);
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

  const track = new THREE.Mesh(makeOval(16, 18.5, 13.0), M.track);
  track.rotation.x = -Math.PI / 2;
  track.position.y = 0.24;
  track.receiveShadow = true;
  parent.add(track);

  const infield = new THREE.Mesh(makeOval(16, 13.0), M.lawnBright);
  infield.rotation.x = -Math.PI / 2;
  infield.position.y = 0.23;
  parent.add(infield);

  const pitch = new THREE.Mesh(new THREE.PlaneGeometry(36, 20), M.pitch);
  pitch.rotation.x = -Math.PI / 2;
  pitch.position.y = 0.27;
  pitch.receiveShadow = true;
  parent.add(pitch);

  for (const gx of [-16.5, 16.5]) {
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
      buildMadrasa(group, w, d, floors, M, b.zone === 'girls');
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

  const span = wide ? 12 : 8.5;
  for (const gx of [-span, span]) {
    addBox(gate, 5.0, 8.6, 4.4, M.sandstone, gx, 4.3, 0);
    addBox(gate, 5.6, 0.65, 5.0, M.sandstoneDark, gx, 8.8, 0);
    addTurquoiseDome(gate, gx, 9.1, 0, 1.8, M, false);
  }
  addBox(gate, span * 2, 3.6, 3.0, M.sandstone, 0, 9.2, 0);
  addBox(gate, span * 1.4, 3.2, 0.5, M.gateSign, 0, 9.2, 1.65, false);
  addBox(gate, 3.8, 3.8, 0.3, M.iron, -span * 0.42, 2.0, -1.2);
  addBox(gate, 3.8, 3.8, 0.3, M.iron, span * 0.42, 2.0, -1.2);
}

export function buildPerimeterAndGates(parent, showPrivacyWall, M) {
  const g = new THREE.Group();
  parent.add(g);

  const wallSeg = (w, h, d, x, z) => {
    addBox(g, w, h, d, M.wallPanel, x, h / 2, z);
    addBox(g, w + 0.35, 0.38, d + 0.35, M.sandstoneDark, x, h + 0.19, z);
  };

  const h = 3.5;
  wallSeg(284.6, h, 1.4, 0, -142.3);
  wallSeg(1.4, h, 284.6, -142.3, 0);
  wallSeg(1.4, h, 284.6, 142.3, 0);

  // Front South Wall along Highway (Z = 142.3) with Girls Gate (-100), Main Gate (-26), Boys Gate (+116)
  wallSeg(32, h, 1.4, -126.3, 142.3);
  wallSeg(50, h, 1.4, -64, 142.3);
  wallSeg(116, h, 1.4, 46, 142.3);
  wallSeg(16, h, 1.4, 134.3, 142.3);

  for (const [cx, cz] of [[-142.3, -142.3], [142.3, -142.3], [-142.3, 142.3], [142.3, 142.3]]) {
    addBox(g, 3.6, 6.8, 3.6, M.sandstone, cx, 3.4, cz);
    addTurquoiseDome(g, cx, 6.8, cz, 1.5, M, false);
  }

  buildGatehouse(g, -26, 142.3, M, true);
  buildGatehouse(g, -100, 142.3, M, false);
  buildGatehouse(g, 116, 142.3, M, false);

  // Girls' Campus High-Priority Internal Privacy Wall (separating Left 30% at X = -52)
  if (showPrivacyWall) {
    const ph = 5.4;
    wallSeg(1.4, ph, 284.6, -52, 0);
    for (let z = -120; z <= 120; z += 48) {
      addBox(g, 2.8, ph + 1.4, 2.8, M.sandstone, -52, (ph + 1.4) / 2, z);
    }
  }
}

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

  // Main Gate Arrival -> Drop-Off Roundabout (x = -12, z = 114) & Visitor Parking Plaza
  addBox(g, 13, 0.22, 46, M.asphalt, -26, 0.11, 130, false);
  addBox(g, 22, 0.22, 12, M.asphalt, -16, 0.11, 114, false);
  const rAsphalt = new THREE.Mesh(new THREE.CylinderGeometry(13, 13, 0.24, 36), M.asphalt);
  rAsphalt.position.set(-10, 0.12, 112);
  g.add(rAsphalt);
  const rGarden = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.5, 0.55, 28), M.lawnBright);
  rGarden.position.set(-10, 0.28, 112);
  g.add(rGarden);
  const rFountain = new THREE.Mesh(new THREE.CylinderGeometry(3.0, 3.0, 0.2, 24), M.water);
  rFountain.position.set(-10, 0.55, 112);
  g.add(rFountain);

  // Visitor Parking Lot in front of Public School & TISC HQ
  addBox(g, 64, 0.2, 18, M.asphalt, 12, 0.1, 126, false);
  for (let px = -14; px <= 40; px += 5) {
    addBox(g, 0.18, 0.04, 4.2, M.roadLine, px, 0.22, 122, false);
  }

  // Internal Circulation & Kitchen Service Roads
  addBox(g, 7.5, 0.2, 210, M.asphalt, 38, 0.1, -18, false);
  addBox(g, 185, 0.2, 7.5, M.asphalt, 24, 0.1, -124, false);
  addBox(g, 90, 0.2, 7.5, M.asphalt, -4, 0.1, 18, false);

  // Girls' Private Access Lane & Boys' East Gate Lane
  addBox(g, 7.5, 0.2, 224, M.asphalt, -64, 0.1, 16, false);
  addBox(g, 42, 0.2, 7.5, M.asphalt, -84, 0.1, 128, false);
  addBox(g, 7.5, 0.2, 168, M.asphalt, 116, 0.1, 56, false);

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
  for (let px = -10; px <= 36; px += 6.5) {
    addVehicle(px, 129, 0, px % 13 === 0 ? '#c2ced6' : '#e4dccb', false);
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

  const gardenSpots = [
    [-132, 130], [-132, 74], [-132, -16], [-132, -124], [-96, -128],
    [-44, 128], [-44, 86], [-44, -4], [-44, -64], [-44, -126],
    [12, 98], [14, 82], [28, -42], [28, -104],
    [68, 128], [130, 128], [134, 42], [134, -118], [52, -112],
  ];
  gardenSpots.forEach(([x, z], idx) => (idx % 3 === 0 ? pinks : shades).push([x, z, 0.92]));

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
