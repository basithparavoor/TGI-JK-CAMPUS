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

  const physMat = (color, extra = {}) =>
    new THREE.MeshPhysicalMaterial({
      color: archPresentation ? '#f2ede2' : color,
      wireframe: wire,
      ...extra,
    });

  return {
    isNight,
    isGolden,
    wire,
    archPresentation,
    zoningMode: viewMode === 'zoning',
    grass: mat('#ffffff', 0.9, 0, { map: archPresentation ? null : tex.grassTex }),
    lawnBright: mat(isNight ? '#274931' : '#5e964a', 0.88, 0),
    hedge: mat(isNight ? '#1c3824' : '#326939', 0.86, 0),
    forestGround: mat(isNight ? '#172a1d' : '#3b6735', 0.96, 0),
    asphalt: mat('#ffffff', 1.0, 0.06, {
      map: archPresentation ? null : tex.asphaltTex,
      roughnessMap: archPresentation ? null : tex.asphaltRoughnessTex,
      envMapIntensity: 0.72,
    }),
    sidewalk: mat('#ded2bc', 0.92, 0.04, {
      normalMap: tex.plazaNormalTex,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughnessMap: archPresentation ? null : tex.stoneRoughnessTex,
    }),
    roadLine: new THREE.MeshBasicMaterial({ color: '#efe9d7', wireframe: wire }),
    plaza: mat('#ffffff', 1.0, 0.08, {
      map: archPresentation ? null : tex.plazaTex,
      roughnessMap: archPresentation ? null : tex.plazaRoughnessTex,
      normalMap: tex.plazaNormalTex,
      normalScale: new THREE.Vector2(0.55, 0.55),
      envMapIntensity: 1.25,
    }),
    sandstone: mat('#e6cba0', 0.92, 0.04, {
      normalMap: tex.stoneNormalTex,
      normalScale: new THREE.Vector2(0.7, 0.7),
      roughnessMap: archPresentation ? null : tex.stoneRoughnessTex,
      envMapIntensity: 0.85,
    }),
    sandstoneDark: mat('#caa26b', 0.94, 0.05, {
      normalMap: tex.stoneNormalTex,
      normalScale: new THREE.Vector2(0.8, 0.8),
      roughnessMap: archPresentation ? null : tex.stoneRoughnessTex,
      envMapIntensity: 0.82,
    }),
    wallPanel: mat('#ffffff', 0.92, 0.04, {
      map: archPresentation ? null : tex.wallPanelTex,
      normalMap: tex.stoneNormalTex,
      normalScale: new THREE.Vector2(0.65, 0.65),
      roughnessMap: archPresentation ? null : tex.stoneRoughnessTex,
      envMapIntensity: 0.85,
    }),
    ivory: mat('#f4ebda', 0.64, 0.05, { envMapIntensity: 0.95 }),
    roof: mat('#ffffff', 0.88, 0.03, {
      map: archPresentation ? null : tex.roofTex,
      normalMap: tex.plazaNormalTex,
      normalScale: new THREE.Vector2(0.32, 0.32),
    }),
    bronze: mat('#695239', 0.3, 0.72, { envMapIntensity: 1.35 }),
    facade: mat('#ffffff', 1.0, 0.14, {
      map: archPresentation ? null : tex.facadeTex,
      roughnessMap: archPresentation ? null : tex.facadeRoughnessTex,
      normalMap: tex.stoneNormalTex,
      normalScale: new THREE.Vector2(0.5, 0.5),
      envMapIntensity: 1.32,
      emissive: isNight ? new THREE.Color('#8c5718') : new THREE.Color('#000000'),
      emissiveIntensity: isNight ? 0.92 : 0,
    }),
    glass: physMat(isNight ? '#ffd584' : '#3a7284', {
      roughness: 0.05,
      metalness: 0.22,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      reflectivity: 1.0,
      envMapIntensity: 2.2,
      emissive: isNight ? new THREE.Color('#ffbe4a') : isGolden ? new THREE.Color('#c27d32') : new THREE.Color('#122d38'),
      emissiveIntensity: isNight ? 2.15 : isGolden ? 0.62 : 0.08,
    }),
    gold: physMat('#d7ad4e', {
      roughness: 0.16,
      metalness: 0.92,
      clearcoat: 0.45,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.95,
      map: archPresentation ? null : tex.domeTex,
      emissive: isNight ? new THREE.Color('#704d12') : new THREE.Color('#000000'),
      emissiveIntensity: isNight ? 0.58 : 0,
    }),
    goldTrim: mat('#e6be60', 0.14, 0.94, {
      envMapIntensity: 2.0,
      emissive: isNight ? new THREE.Color('#523a10') : new THREE.Color('#000000'),
      emissiveIntensity: isNight ? 0.45 : 0,
    }),
    solar: physMat('#ffffff', {
      roughness: 0.11,
      metalness: 0.72,
      clearcoat: 0.85,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.85,
      map: archPresentation ? null : tex.solarTex,
    }),
    water: physMat('#3298b2', {
      roughness: 0.035,
      metalness: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      reflectivity: 1.0,
      envMapIntensity: 2.4,
      normalMap: tex.waterNormalTex,
      normalScale: new THREE.Vector2(0.95, 0.95),
      emissive: isNight ? new THREE.Color('#1b5866') : new THREE.Color('#0c2830'),
      emissiveIntensity: isNight ? 0.65 : 0.35,
    }),
    track: mat('#bd4d3e', 0.84, 0.02),
    pitch: mat('#ffffff', 0.86, 0, { map: archPresentation ? null : tex.pitchTex }),
    court: mat('#ffffff', 0.8, 0.02, { map: archPresentation ? null : tex.courtTex }),
    canopy: mat('#f8f5ee', 0.48, 0.06, {
      side: THREE.DoubleSide,
      emissive: isNight ? new THREE.Color('#614f32') : new THREE.Color('#000000'),
      emissiveIntensity: isNight ? 0.55 : 0,
    }),
    steel: mat('#b8bec2', 0.24, 0.86, { envMapIntensity: 1.4 }),
    iron: mat('#272e2c', 0.34, 0.76, { envMapIntensity: 1.1 }),
    mainSign: mat('#ffffff', 0.32, 0.2, { map: tex.mainGateSignTex }),
    girlsSign: mat('#ffffff', 0.32, 0.2, { map: tex.girlsGateSignTex }),
    lampGlow: new THREE.MeshStandardMaterial({
      color: '#fff6d8',
      emissive: isNight ? new THREE.Color('#ffcc57') : isGolden ? new THREE.Color('#ffd97a') : new THREE.Color('#fff1bd'),
      emissiveIntensity: isNight ? 3.4 : isGolden ? 1.85 : 0.65,
      roughness: 0.2,
      metalness: 0.1,
      toneMapped: false,
      wireframe: wire,
    }),
    aoSkirt: new THREE.MeshBasicMaterial({ color: '#142014', transparent: true, opacity: 0.2, depthWrite: false }),
    pinkTree: mat(isNight ? '#874b63' : '#e47ba4', 0.84, 0),
    treeDark: mat(isNight ? '#1f4228' : '#2d6336', 0.86, 0),
    treeMid: mat('#ffffff', 0.86, 0),
    trunk: mat('#654a34', 0.92, 0),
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
  const pw = Math.min(8, (w * 0.62) / countX);
  const pd = Math.min(4.2, (d * 0.42) / countZ);
  for (let ix = 0; ix < countX; ix++) {
    for (let iz = 0; iz < countZ; iz++) {
      const x = countX === 1 ? 0 : (ix - (countX - 1) / 2) * (pw + 1.8);
      const z = countZ === 1 ? 0 : (iz - (countZ - 1) / 2) * (pd + 1.4);
      addBox(parent, pw * 0.9, 0.3, 0.22, M.steel, x, y + 0.16, z - pd * 0.26, false);
      const panel = new THREE.Mesh(new THREE.BoxGeometry(pw, 0.18, pd), M.solar);
      panel.position.set(x, y + 0.36, z);
      panel.rotation.x = 0.22;
      panel.castShadow = true;
      parent.add(panel);
    }
  }
}

/**
 * True Hollow 3D Pointed-Arch Entrance Portico (ExtrudeGeometry).
 */
function addArchedPortico(parent, pw, ph, dirZ, zPos, M) {
  const g = new THREE.Group();
  g.position.set(0, 0, zPos);
  if (dirZ < 0) g.rotation.y = Math.PI;
  parent.add(g);

  const hw = pw / 2;
  const aw = pw * 0.32;
  const ah = ph * 0.72;

  const shape = new THREE.Shape();
  shape.moveTo(-hw, 0);
  shape.lineTo(hw, 0);
  shape.lineTo(hw, ph);
  shape.lineTo(-hw, ph);
  shape.closePath();

  const hole = new THREE.Path();
  hole.moveTo(-aw, 0);
  hole.lineTo(aw, 0);
  hole.lineTo(aw, ah * 0.6);
  hole.quadraticCurveTo(aw * 0.9, ah * 0.9, 0, ah);
  hole.quadraticCurveTo(-aw * 0.9, ah * 0.9, -aw, ah * 0.6);
  hole.closePath();
  shape.holes.push(hole);

  const archGeom = new THREE.ExtrudeGeometry(shape, {
    depth: 2.2,
    bevelEnabled: true,
    bevelThickness: 0.12,
    bevelSize: 0.12,
    bevelSegments: 2,
  });
  archGeom.translate(0, 0, -1.1);
  const arch = new THREE.Mesh(archGeom, M.ivory);
  arch.castShadow = true;
  arch.receiveShadow = true;
  g.add(arch);

  addBox(g, aw * 1.9, ah * 0.85, 0.35, M.glass, 0, ah * 0.42, -0.5, false);
  addBox(g, pw + 0.6, 0.55, 2.5, M.goldTrim, 0, ph + 0.28, 0);
}

function buildStoryBlock(parent, opts, M, zoneTintMat = null) {
  const {
    x = 0,
    z = 0,
    w = 24,
    d = 16,
    floors = 3,
    solar = true,
    portico = true,
    porticoDir = 1,
    balconies = false,
    accent = false,
  } = opts;

  const g = new THREE.Group();
  g.position.set(x, 0, z);
  parent.add(g);

  const floorH = 3.2;
  const h = floors * floorH;
  const fMat = zoneTintMat || M.facade;

  // Ambient-occlusion base skirt + plinth
  addBox(g, w + 1.8, 0.06, d + 1.8, M.aoSkirt, 0, 0.03, 0, false, false);
  addBox(g, w + 1.4, 0.6, d + 1.4, M.sandstoneDark, 0, 0.3, 0);

  for (const px of [-w * 0.44, -w * 0.22, w * 0.22, w * 0.44]) {
    addBox(g, 0.75, 3.2, 0.9, M.ivory, px, 2.2, d / 2 + 0.35);
    addBox(g, 0.75, 3.2, 0.9, M.ivory, px, 2.2, -d / 2 - 0.35);
  }

  for (let f = 0; f < floors; f++) {
    const fy = 0.6 + f * floorH + floorH / 2;
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, floorH, d), fMat);
    body.position.set(0, fy, 0);
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);
    addBox(g, w + 0.55, 0.26, d + 0.55, M.sandstone, 0, 0.6 + (f + 1) * floorH, 0, false);

    if (balconies && f > 0) {
      for (const bx of [-w * 0.28, 0, w * 0.28]) {
        addBox(g, w * 0.18, 0.2, 1.15, M.ivory, bx, fy - 1.15, d / 2 + 0.58);
        addBox(g, w * 0.18, 0.68, 0.12, M.bronze, bx, fy - 0.75, d / 2 + 1.08, false);
        addBox(g, w * 0.18, 0.2, 1.15, M.ivory, bx, fy - 1.15, -d / 2 - 0.58);
        addBox(g, w * 0.18, 0.68, 0.12, M.bronze, bx, fy - 0.75, -d / 2 - 1.08, false);
      }
    }
  }

  for (const px of [-w / 2, -w * 0.22, w * 0.22, w / 2]) {
    addBox(g, 0.9, h + 0.6, 0.9, M.sandstone, px, 0.6 + h / 2, d / 2 + 0.08);
    addBox(g, 0.9, h + 0.6, 0.9, M.sandstone, px, 0.6 + h / 2, -d / 2 - 0.08);
  }

  const roofY = 0.6 + h;
  addBox(g, w + 0.9, 0.42, d + 0.9, M.roof, 0, roofY + 0.2, 0);
  addBox(g, w + 0.9, 0.72, 0.5, M.sandstone, 0, roofY + 0.76, d / 2 + 0.18);
  addBox(g, w + 0.9, 0.72, 0.5, M.sandstone, 0, roofY + 0.76, -d / 2 - 0.18);
  addBox(g, 0.5, 0.72, d + 0.9, M.sandstone, -w / 2 - 0.18, roofY + 0.76, 0);
  addBox(g, 0.5, 0.72, d + 0.9, M.sandstone, w / 2 + 0.18, roofY + 0.76, 0);

  if (accent) {
    addBox(g, w * 0.34, 1.3, d * 0.34, M.ivory, 0, roofY + 0.95, 0);
    addBox(g, w * 0.38, 0.28, d * 0.38, M.goldTrim, 0, roofY + 1.7, 0);
  }
  if (solar) {
    addSolarArray(g, w, d, roofY + 0.45, M, w > 24 ? 3 : 2, 1);
  }
  if (portico) {
    const pz = porticoDir * (d / 2 + 0.9);
    const pw = Math.min(9.0, w * 0.36);
    addArchedPortico(g, pw, Math.min(h + 0.6, 6.8), porticoDir, pz, M);
  }
  return g;
}

function buildCourtyard(parent, w, d, floors, M, zoneTintMat, porticoDir = 1, hasAtrium = false) {
  const wing = Math.max(6.2, Math.min(9.5, Math.min(w, d) * 0.27));
  addBox(parent, w - wing * 1.4, 0.24, d - wing * 1.4, M.plaza, 0, 0.12, 0, false);
  addBox(parent, w - wing * 2.1, 0.3, d - wing * 2.1, M.lawnBright, 0, 0.15, 0, false);

  const basin = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.0, 0.55, 24), M.ivory);
  basin.position.set(0, 0.4, 0);
  parent.add(basin);
  const water = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 0.18, 24), M.water);
  water.position.set(0, 0.66, 0);
  parent.add(water);

  buildStoryBlock(parent, { x: 0, z: d / 2 - wing / 2, w, d: wing, floors, solar: true, portico: porticoDir === 1, porticoDir: 1, accent: true }, M, zoneTintMat);
  buildStoryBlock(parent, { x: 0, z: -d / 2 + wing / 2, w, d: wing, floors, solar: true, portico: porticoDir === -1, porticoDir: -1 }, M, zoneTintMat);
  buildStoryBlock(parent, { x: -w / 2 + wing / 2, z: 0, w: wing, d: d - wing * 1.9, floors, solar: false, portico: false }, M, zoneTintMat);
  buildStoryBlock(parent, { x: w / 2 - wing / 2, z: 0, w: wing, d: d - wing * 1.9, floors, solar: false, portico: false }, M, zoneTintMat);

  if (hasAtrium) {
    const atrium = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.6, 2.2, 8), M.glass);
    atrium.position.set(0, floors * 3.2 + 1.5, 0);
    parent.add(atrium);
  }
}

function buildMasjid(parent, w, d, M, fountainSprays) {
  addBox(parent, w + 10, 0.36, d + 10, M.plaza, 0, 0.18, 0, false);
  addBox(parent, w + 11.2, 0.25, d + 11.2, M.sandstoneDark, 0, 0.08, 0, false);

  for (const fx of [-16, 16]) {
    addBox(parent, 11, 0.45, 7.2, M.ivory, fx, 0.45, d / 2 - 4, true);
    addBox(parent, 9.6, 0.2, 5.8, M.water, fx, 0.65, d / 2 - 4, false);
    const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.52, 1.3, 12), M.goldTrim);
    spout.position.set(fx, 1.05, d / 2 - 4);
    parent.add(spout);
    const jet = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.6, 10), M.water);
    jet.position.set(fx, 2.1, d / 2 - 4);
    parent.add(jet);
    fountainSprays.push(jet);
  }

  addBox(parent, 38, 1.1, 34, M.sandstone, 0, 0.75, -3);
  addBox(parent, 34, 10.5, 30, M.ivory, 0, 6.5, -3);

  for (let i = -2; i <= 2; i++) {
    if (i !== 0) {
      addBox(parent, 3.6, 7.2, 0.5, M.glass, i * 6.2, 5.6, 12.1, false);
      addBox(parent, 3.6, 7.2, 0.5, M.glass, i * 6.2, 5.6, -18.1, false);
    }
    addBox(parent, 0.5, 7.2, 3.6, M.glass, -17.1, 5.6, -3 + i * 5.2, false);
    addBox(parent, 0.5, 7.2, 3.6, M.glass, 17.1, 5.6, -3 + i * 5.2, false);
  }

  // Grand Hollow Pointed-Arch Southern Portal
  addArchedPortico(parent, 12, 14.2, 1, 13.0, M);

  addBox(parent, 36.2, 1.0, 32.2, M.sandstone, 0, 12.1, -3);
  addBox(parent, 36.4, 0.6, 32.4, M.goldTrim, 0, 12.9, -3);

  const drum = new THREE.Mesh(new THREE.CylinderGeometry(8.6, 9.2, 3.8, 24), M.ivory);
  drum.position.set(0, 14.5, -3);
  drum.castShadow = true;
  parent.add(drum);

  const mainDome = new THREE.Mesh(new THREE.SphereGeometry(8.4, 36, 22, 0, Math.PI * 2, 0, Math.PI / 2), M.gold);
  mainDome.position.set(0, 16.2, -3);
  mainDome.scale.set(1, 1.18, 1);
  mainDome.castShadow = true;
  parent.add(mainDome);

  const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.35, 3.8, 10), M.goldTrim);
  finial.position.set(0, 27.2, -3);
  parent.add(finial);
  const crescent = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.14, 8, 18, Math.PI * 1.45), M.goldTrim);
  crescent.position.set(0, 29.4, -3);
  crescent.rotation.z = Math.PI * 0.28;
  parent.add(crescent);

  for (const [dx, dz] of [[-11, -13], [11, -13], [-11, 7], [11, 7]]) {
    const sDrum = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.6, 1.4, 16), M.ivory);
    sDrum.position.set(dx, 13.2, dz);
    parent.add(sDrum);
    const sDome = new THREE.Mesh(new THREE.SphereGeometry(2.4, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), M.gold);
    sDome.position.set(dx, 13.9, dz);
    sDome.scale.y = 1.15;
    parent.add(sDome);
  }

  for (const [mx, mz] of [[-18.5, -19.5], [18.5, -19.5], [-18.5, 13.5], [18.5, 13.5]]) {
    addBox(parent, 3.8, 4.5, 3.8, M.sandstone, mx, 2.25, mz);
    const shaft1 = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.6, 14, 14), M.ivory);
    shaft1.position.set(mx, 11.5, mz);
    shaft1.castShadow = true;
    parent.add(shaft1);
    const bal1 = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 1.5, 1.0, 14), M.sandstoneDark);
    bal1.position.set(mx, 18.8, mz);
    parent.add(bal1);
    const shaft2 = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.25, 7.5, 14), M.ivory);
    shaft2.position.set(mx, 22.8, mz);
    parent.add(shaft2);
    const bal2 = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.15, 0.8, 14), M.goldTrim);
    bal2.position.set(mx, 26.8, mz);
    parent.add(bal2);
    const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 2.4, 10), M.glass);
    lantern.position.set(mx, 28.4, mz);
    parent.add(lantern);
    const spire = new THREE.Mesh(new THREE.ConeGeometry(1.15, 3.8, 14), M.gold);
    spire.position.set(mx, 31.4, mz);
    parent.add(spire);
  }
}

function buildStadium(parent, w, d, M, sportsMode = 'sports') {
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
    return new THREE.ShapeGeometry(s, 40);
  };

  const track = new THREE.Mesh(makeOval(20, 19.5, 14.0), M.track);
  track.rotation.x = -Math.PI / 2;
  track.position.set(0, 0.24, 1);
  track.receiveShadow = true;
  parent.add(track);

  const infield = new THREE.Mesh(makeOval(20, 14.0), M.lawnBright);
  infield.rotation.x = -Math.PI / 2;
  infield.position.set(0, 0.23, 1);
  parent.add(infield);

  const pitch = new THREE.Mesh(new THREE.PlaneGeometry(42, 22), M.pitch);
  pitch.rotation.x = -Math.PI / 2;
  pitch.position.set(0, 0.27, 1);
  pitch.receiveShadow = true;
  parent.add(pitch);

  if (sportsMode === 'event') {
    addBox(parent, 18, 1.4, 10, M.ivory, 0, 0.9, -6);
    addBox(parent, 16, 0.4, 8, M.goldTrim, 0, 1.8, -6);
    for (const sx of [-12, 0, 12]) {
      for (const sz of [3, 9]) addBox(parent, 8, 0.6, 4.2, M.sandstone, sx, 0.5, sz);
    }
  } else {
    for (const gx of [-19.5, 19.5]) {
      addBox(parent, 0.2, 2.2, 0.2, M.steel, gx, 1.3, -1.8, true);
      addBox(parent, 0.2, 2.2, 0.2, M.steel, gx, 1.3, 3.8, true);
      addBox(parent, 0.2, 0.2, 5.8, M.steel, gx, 2.4, 1.0, true);
    }
  }

  const stand = new THREE.Group();
  stand.position.set(0, 0, -21);
  parent.add(stand);
  for (let t = 0; t < 4; t++) {
    addBox(stand, 50, 1.0, 2.1, t % 2 === 0 ? M.sandstone : M.ivory, 0, 0.5 + t * 0.85, -t * 1.6);
  }
  const canopyGeom = new THREE.PlaneGeometry(54, 12, 28, 6);
  const pos = canopyGeom.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    pos.setZ(i, Math.abs(Math.sin((vx / 54) * Math.PI * 5)) * 2.2 + (1 - Math.abs(vy / 6)) * 1.2);
  }
  canopyGeom.computeVertexNormals();
  const canopy = new THREE.Mesh(canopyGeom, M.canopy);
  canopy.rotation.x = -Math.PI / 2 + 0.14;
  canopy.position.set(0, 7.2, -3.5);
  canopy.castShadow = true;
  stand.add(canopy);

  const vip = new THREE.Group();
  vip.position.set(0, 0, 23);
  parent.add(vip);
  addBox(vip, 20, 0.9, 6.5, M.ivory, 0, 0.45, 0);
  const vipCanopy = new THREE.Mesh(new THREE.ConeGeometry(8.5, 3.2, 4), M.canopy);
  vipCanopy.rotation.y = Math.PI / 4;
  vipCanopy.scale.set(1.5, 1, 0.65);
  vipCanopy.position.set(0, 4.8, 0);
  vip.add(vipCanopy);

  for (const [lx, lz] of [[-35, -18], [35, -18], [-35, 20], [35, 20]]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.4, 18, 8), M.steel);
    pole.position.set(lx, 9, lz);
    pole.castShadow = true;
    parent.add(pole);
    addBox(parent, 3.2, 1.3, 0.7, M.lampGlow, lx, 18.2, lz, false);
  }
}

function buildCourts(parent, w, d, M) {
  addBox(parent, w + 2, 0.2, d + 2, M.plaza, 0, 0.1, 0, false);
  const count = d > 36 ? 2 : 1;
  const cw = Math.min(20, w * 0.84);
  const cd = count === 2 ? d * 0.42 : d * 0.82;
  for (let i = 0; i < count; i++) {
    const cz = count === 2 ? (i === 0 ? -d * 0.24 : d * 0.24) : 0;
    const court = new THREE.Mesh(new THREE.PlaneGeometry(cw, cd), M.court);
    court.rotation.x = -Math.PI / 2;
    court.position.set(0, 0.25, cz);
    court.receiveShadow = true;
    parent.add(court);
    addBox(parent, cw * 0.75, 0.95, 0.14, M.roadLine, 0, 0.72, cz, false);
  }
}

function buildRotunda(parent, w, d, M, zoneTintMat) {
  addBox(parent, w + 4, 0.22, d + 4, M.plaza, 0, 0.11, 0, false);
  const r = Math.min(w, d) * 0.38;
  const rotZ = d * 0.16;

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(r + 1.2, r + 1.8, 0.8, 36), M.sandstoneDark);
  plinth.position.set(0, 0.4, rotZ);
  parent.add(plinth);
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 5.8, 36), M.glass);
  drum.position.set(0, 3.5, rotZ);
  drum.castShadow = true;
  parent.add(drum);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    addBox(parent, 0.75, 6.4, 0.75, M.sandstone, Math.cos(a) * (r + 0.25), 3.7, rotZ + Math.sin(a) * (r + 0.25));
  }
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(r + 1.1, r + 1.1, 1.0, 36), M.ivory);
  roof.position.set(0, 6.9, rotZ);
  parent.add(roof);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(r * 0.75, 26, 12, 0, Math.PI * 2, 0, Math.PI * 0.35), zoneTintMat || M.roof);
  dome.position.set(0, 6.8, rotZ);
  parent.add(dome);

  buildStoryBlock(parent, { x: 0, z: -d * 0.28, w: w * 0.88, d: d * 0.36, floors: 2, solar: true, portico: false, accent: true }, M, zoneTintMat);
}

function buildAuditorium(parent, w, d, M, zoneTintMat) {
  addBox(parent, w + 4, 0.22, d + 4, M.plaza, 0, 0.11, 0, false);
  const rx = w * 0.44;
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(rx, rx + 0.8, 0.8, 36), M.sandstoneDark);
  plinth.scale.set(1, 1, d / w);
  plinth.position.set(0, 0.4, 0);
  parent.add(plinth);

  const shell = new THREE.Mesh(new THREE.CylinderGeometry(rx * 0.94, rx * 0.96, 6.8, 36), zoneTintMat || M.ivory);
  shell.scale.set(1, 1, d / w);
  shell.position.set(0, 4.2, 0);
  shell.castShadow = true;
  parent.add(shell);

  const glassFoyer = new THREE.Mesh(new THREE.CylinderGeometry(rx * 0.96, rx * 0.96, 4.4, 36, 1, false, -0.7, 1.4), M.glass);
  glassFoyer.scale.set(1, 1, d / w);
  glassFoyer.position.set(0, 2.8, 0.15);
  parent.add(glassFoyer);

  const roof = new THREE.Mesh(new THREE.SphereGeometry(rx * 0.94, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.32), M.sandstone);
  roof.scale.set(1, 0.65, d / w);
  roof.position.set(0, 7.2, 0);
  roof.castShadow = true;
  parent.add(roof);
}

function buildQuranAcademy(parent, w, d, floors, M, zoneTintMat, porticoDir = 1) {
  buildStoryBlock(parent, { x: 0, z: 0, w, d, floors, solar: false, portico: true, porticoDir }, M, zoneTintMat);
  const y = floors * 3.2 + 0.8;
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.6, 1.6, 16), M.ivory);
  drum.position.set(0, y + 0.8, 0);
  parent.add(drum);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(3.2, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), M.gold);
  dome.position.set(0, y + 1.6, 0);
  dome.scale.y = 1.15;
  parent.add(dome);
}

function buildUtilities(parent, w, d, M, zoneTintMat) {
  addBox(parent, w, 0.25, d, M.plaza, 0, 0.12, 0, false);
  buildStoryBlock(parent, { x: -w * 0.24, z: 0, w: w * 0.42, d: d * 0.72, floors: 1, solar: true, portico: false }, M, zoneTintMat);
  for (const tz of [-d * 0.2, d * 0.2]) {
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 4.2, 20), M.ivory);
    tank.position.set(w * 0.24, 2.2, tz);
    tank.castShadow = true;
    parent.add(tank);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(2.7, 2.7, 0.35, 20), M.steel);
    cap.position.set(w * 0.24, 4.4, tz);
    parent.add(cap);
  }
}

export function buildBuildingEntity(parent, b, M, zoneColor, sportsMode = 'sports', fountainSprays = []) {
  const group = new THREE.Group();
  group.position.set(Number(b.x) || 0, 0, Number(b.z) || 0);
  group.rotation.y = ((Number(b.rotDeg) || 0) * Math.PI) / 180;
  group.userData.buildingId = b.id;
  parent.add(group);

  const w = Math.max(8, Number(b.w) || 24);
  const d = Math.max(8, Number(b.d) || 18);
  const floors = Math.max(1, Number(b.floors) || 2);
  const isGirls = b.campus === 'girls_campus';
  const porticoDir = isGirls ? -1 : 1;

  const zoneTintMat = M.zoningMode
    ? new THREE.MeshStandardMaterial({ color: zoneColor || '#d4af5a', roughness: 0.65, metalness: 0.08, wireframe: M.wire })
    : null;

  switch (b.archType) {
    case 'masjid':
      buildMasjid(group, w, d, M, fountainSprays);
      break;
    case 'stadium':
      buildStadium(group, w, d, M, sportsMode);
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
    case 'rotunda':
      buildRotunda(group, w, d, M, zoneTintMat);
      break;
    case 'auditorium':
      buildAuditorium(group, w, d, M, zoneTintMat);
      break;
    case 'courtyard':
      buildCourtyard(group, w, d, floors, M, zoneTintMat, porticoDir, false);
      break;
    case 'science':
      buildCourtyard(group, w, d, floors, M, zoneTintMat, porticoDir, true);
      break;
    case 'quran':
      buildQuranAcademy(group, w, d, floors, M, zoneTintMat, porticoDir);
      break;
    case 'apartment':
      buildStoryBlock(group, { x: 0, z: 0, w, d, floors, solar: true, portico: true, porticoDir, balconies: true, accent: true }, M, zoneTintMat);
      break;
    case 'utilities':
      buildUtilities(group, w, d, M, zoneTintMat);
      break;
    case 'dining':
    case 'pavilion':
      buildStoryBlock(group, { x: 0, z: 0, w, d, floors, solar: true, portico: true, porticoDir, accent: true }, M, zoneTintMat);
      break;
    default:
      buildStoryBlock(group, { x: 0, z: 0, w, d, floors, solar: true, portico: true, porticoDir, balconies: floors >= 3 }, M, zoneTintMat);
      break;
  }

  const hitH = b.archType === 'masjid' ? 30 : floors * 3.4 + 3;
  const hit = new THREE.Mesh(
    new THREE.BoxGeometry(w + 1, hitH, d + 1),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  hit.position.set(0, hitH / 2, 0);
  hit.userData.building = b;
  group.add(hit);

  return { group, hit };
}

function buildGatehouse(parent, x, z, rotY, signMat, M) {
  const gate = new THREE.Group();
  gate.position.set(x, 0, z);
  gate.rotation.y = rotY;
  parent.add(gate);

  for (const gx of [-15, 15]) {
    addBox(gate, 6.4, 9.0, 4.8, M.sandstone, gx, 4.5, 0);
    addBox(gate, 7.0, 0.7, 5.4, M.goldTrim, gx, 9.2, 0);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(2.3, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), M.gold);
    dome.position.set(gx, 9.5, 0);
    gate.add(dome);
  }
  addBox(gate, 26, 3.8, 3.2, M.ivory, 0, 9.4, 0);
  addBox(gate, 27.2, 0.7, 3.8, M.sandstoneDark, 0, 11.5, 0);
  addBox(gate, 17, 3.8, 0.5, signMat, 0, 9.4, 1.75, false);
  for (const ix of [-8.5, 8.5]) addBox(gate, 1.2, 5.2, 1.2, M.iron, ix, 2.6, -0.4);
  addBox(gate, 4.4, 4.0, 0.3, M.iron, -6.2, 2.2, -1.8);
  addBox(gate, 4.4, 4.0, 0.3, M.iron, 6.2, 2.2, -1.8);
}

export function buildCampusBoundariesAndGates(parent, showPrivacyWall, M) {
  const g = new THREE.Group();
  parent.add(g);

  const wallSeg = (w, h, d, x, z) => {
    addBox(g, w, h, d, M.wallPanel, x, h / 2, z);
    addBox(g, w + 0.35, 0.38, d + 0.35, M.sandstoneDark, x, h + 0.19, z);
  };

  // Main Campus (20 Acres)
  const mh = 3.5;
  wallSeg(126.3, mh, 1.4, -79.15, -20);
  wallSeg(126.3, mh, 1.4, 79.15, -20);
  wallSeg(128, mh, 1.4, -78, -304.6);
  wallSeg(128, mh, 1.4, 78, -304.6);
  wallSeg(1.4, mh, 284.6, -142.3, -162.3);
  wallSeg(1.4, mh, 284.6, 142.3, -162.3);

  for (const [cx, cz] of [[-142.3, -20], [142.3, -20], [-142.3, -304.6], [142.3, -304.6]]) {
    addBox(g, 3.6, 6.8, 3.6, M.sandstone, cx, 3.4, cz);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(1.6, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), M.goldTrim);
    cap.position.set(cx, 6.8, cz);
    g.add(cap);
  }
  buildGatehouse(g, 0, -20, 0, M.mainSign, M);
  buildGatehouse(g, 0, -304.6, Math.PI, M.mainSign, M);

  // Medium-height Academic Precinct Wall
  const medH = 2.4;
  wallSeg(122, medH, 0.9, -75, -106);
  wallSeg(0.9, medH, 74, -14, -69);
  wallSeg(0.9, medH, 74, -136, -69);
  wallSeg(44, medH, 0.9, -114, -32);
  wallSeg(42, medH, 0.9, -35, -32);
  for (const px of [-92, -56]) {
    addBox(g, 2.0, 3.6, 2.0, M.sandstone, px, 1.8, -32);
  }

  // Girls' Campus (5 Acres)
  const gh = showPrivacyWall ? 5.6 : 3.2;
  wallSeg(72, gh, 1.5, -52, 20);
  wallSeg(72, gh, 1.5, 52, 20);
  wallSeg(176, gh, 1.5, 0, 135);
  wallSeg(1.5, gh, 115, -88, 77.5);
  wallSeg(1.5, gh, 115, 88, 77.5);

  for (const [cx, cz] of [[-88, 20], [88, 20], [-88, 135], [88, 135]]) {
    addBox(g, 3.6, gh + 2.2, 3.6, M.sandstone, cx, (gh + 2.2) / 2, cz);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(1.6, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), M.goldTrim);
    cap.position.set(cx, gh + 2.2, cz);
    g.add(cap);
  }
  buildGatehouse(g, 0, 20, Math.PI, M.girlsSign, M);
}

export function buildRoadsAndBoulevard(parent, M) {
  const g = new THREE.Group();
  parent.add(g);

  const animatedVehicles = [];
  const fountainSprays = [];

  addBox(g, 560, 0.24, 24, M.asphalt, 0, 0.12, 0, false);
  addBox(g, 560, 0.28, 5, M.sidewalk, 0, 0.14, -15, false);
  addBox(g, 560, 0.28, 5, M.sidewalk, 0, 0.14, 15, false);
  addBox(g, 240, 0.4, 2.6, M.lawnBright, -142, 0.2, 0, false);
  addBox(g, 240, 0.4, 2.6, M.lawnBright, 142, 0.2, 0, false);

  const rAsphalt = new THREE.Mesh(new THREE.CylinderGeometry(18, 18, 0.26, 40), M.asphalt);
  rAsphalt.position.set(0, 0.13, 0);
  g.add(rAsphalt);
  const rCurb = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 7.6, 0.52, 32), M.ivory);
  rCurb.position.set(0, 0.26, 0);
  g.add(rCurb);
  const rLawn = new THREE.Mesh(new THREE.CylinderGeometry(6.2, 6.2, 0.62, 32), M.lawnBright);
  rLawn.position.set(0, 0.31, 0);
  g.add(rLawn);
  const rSpire = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.9, 2.2, 16), M.goldTrim);
  rSpire.position.set(0, 1.2, 0);
  g.add(rSpire);

  for (const cx of [-21, 21]) {
    for (let z = -9; z <= 9; z += 2.2) addBox(g, 3.6, 0.04, 1.0, M.roadLine, cx, 0.25, z, false);
  }

  addBox(g, 15, 0.22, 286, M.asphalt, 0, 0.11, -162, false);
  addBox(g, 2.2, 0.38, 74, M.lawnBright, 0, 0.19, -66, false);
  addBox(g, 2.2, 0.38, 74, M.lawnBright, 0, 0.19, -158, false);
  addBox(g, 2.2, 0.38, 76, M.lawnBright, 0, 0.19, -252, false);
  addBox(g, 278, 0.22, 10, M.asphalt, 0, 0.11, -114, false);
  addBox(g, 278, 0.22, 9, M.asphalt, 0, 0.11, -196, false);

  const mrOuter = new THREE.Mesh(new THREE.CylinderGeometry(14, 14, 0.26, 40), M.asphalt);
  mrOuter.position.set(0, 0.13, -114);
  g.add(mrOuter);
  const mrGarden = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 5.8, 0.56, 32), M.lawnBright);
  mrGarden.position.set(0, 0.28, -114);
  g.add(mrGarden);

  addBox(g, 5.5, 0.18, 76, M.asphalt, 87, 0.09, -154, false);
  addBox(g, 5.5, 0.18, 76, M.asphalt, 87, 0.09, -68, false);
  addBox(g, 126, 0.18, 5, M.asphalt, 74, 0.09, -29, false);

  addBox(g, 34, 0.2, 12, M.lawnBright, -113, 0.1, -46, false);
  addBox(g, 114, 0.18, 4.5, M.plaza, -74, 0.09, -54, false);

  // Girls' Campus Fountains + Animated Sprays
  addBox(g, 18, 0.2, 34, M.plaza, 0, 0.1, 38, false);
  const gFountainOuter = new THREE.Mesh(new THREE.CylinderGeometry(7.0, 7.4, 0.55, 32), M.ivory);
  gFountainOuter.position.set(0, 0.28, 44);
  g.add(gFountainOuter);
  const gFountainWater = new THREE.Mesh(new THREE.CylinderGeometry(5.8, 5.8, 0.2, 32), M.water);
  gFountainWater.position.set(0, 0.52, 44);
  g.add(gFountainWater);
  const gJet = new THREE.Mesh(new THREE.ConeGeometry(0.6, 1.8, 10), M.water);
  gJet.position.set(0, 1.4, 44);
  g.add(gJet);
  fountainSprays.push(gJet);

  addBox(g, 148, 0.18, 5.5, M.plaza, 0, 0.09, 80, false);
  addBox(g, 8, 0.18, 46, M.plaza, 0, 0.09, 64, false);
  for (const fx of [-52, 52]) {
    const sf = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.2, 0.5, 24), M.water);
    sf.position.set(fx, 0.25, 80);
    g.add(sf);
  }

  // Instanced Ornamental Street Lamps across Boulevard, Central Avenue, & Gate Plazas
  const lampCoords = [];
  for (let x = -210; x <= 210; x += 24) {
    if (Math.abs(x) > 22) {
      lampCoords.push([x, 0]);
      lampCoords.push([x, -13]);
      lampCoords.push([x, 13]);
    }
  }
  for (let z = -286; z <= -34; z += 26) {
    if (Math.abs(z + 114) > 18) lampCoords.push([0, z]);
  }
  if (lampCoords.length) {
    const lampPoles = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.14, 0.24, 5.6, 8), M.iron, lampCoords.length);
    const lampCaps = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.55, 0.12, 0.35, 8), M.goldTrim, lampCoords.length);
    const lampBulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.45, 10, 8), M.lampGlow, lampCoords.length);
    lampPoles.castShadow = true;
    const dummy = new THREE.Object3D();
    lampCoords.forEach(([lx, lz], i) => {
      dummy.position.set(lx, 2.8, lz);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      lampPoles.setMatrixAt(i, dummy.matrix);

      dummy.position.set(lx, 6.18, lz);
      dummy.updateMatrix();
      lampCaps.setMatrixAt(i, dummy.matrix);

      dummy.position.set(lx, 5.82, lz);
      dummy.updateMatrix();
      lampBulbs.setMatrixAt(i, dummy.matrix);
    });
    g.add(lampPoles, lampCaps, lampBulbs);
  }

  // Instanced Promenade Bollard Lights & Plaza Benches
  const bollardCoords = [];
  for (const x of [-12, 12, -32, 32]) {
    for (const z of [-130, -148, -166, -184, 34, 48, 62, 76]) bollardCoords.push([x, z]);
  }
  for (const x of [-66, -42, -18, 18, 42, 66]) {
    bollardCoords.push([x, -32], [x, 82]);
  }
  if (bollardCoords.length) {
    const bPosts = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.18, 0.22, 1.05, 8), M.iron, bollardCoords.length);
    const bGlows = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.2, 0.2, 0.26, 8), M.lampGlow, bollardCoords.length);
    const dummy = new THREE.Object3D();
    bollardCoords.forEach(([bx, bz], i) => {
      dummy.position.set(bx, 0.55, bz);
      dummy.updateMatrix();
      bPosts.setMatrixAt(i, dummy.matrix);
      dummy.position.set(bx, 1.15, bz);
      dummy.updateMatrix();
      bGlows.setMatrixAt(i, dummy.matrix);
    });
    g.add(bPosts, bGlows);
  }

  const benchCoords = [
    [-16, -144, Math.PI / 2], [16, -144, -Math.PI / 2],
    [-16, -168, Math.PI / 2], [16, -168, -Math.PI / 2],
    [-22, 44, Math.PI / 2], [22, 44, -Math.PI / 2],
    [-36, 77, 0], [36, 77, 0],
    [-38, -28, 0], [38, -28, 0],
  ];
  if (benchCoords.length) {
    const benchSeats = new THREE.InstancedMesh(new THREE.BoxGeometry(2.6, 0.48, 0.82), M.sandstoneDark, benchCoords.length);
    benchSeats.castShadow = true;
    const dummy = new THREE.Object3D();
    benchCoords.forEach(([bx, bz, ry], i) => {
      dummy.position.set(bx, 0.36, bz);
      dummy.rotation.set(0, ry, 0);
      dummy.updateMatrix();
      benchSeats.setMatrixAt(i, dummy.matrix);
    });
    g.add(benchSeats);
  }

  // Multi-Part Detailed Vehicles (with moving lane metadata!)
  const addVehicle = (x, z, rotY, color, bus = false, speed = 0) => {
    const v = new THREE.Group();
    v.position.set(x, 0.24, z);
    v.rotation.y = rotY;
    const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.38, wireframe: M.wire });
    const len = bus ? 7.8 : 3.8;
    const wid = bus ? 2.4 : 1.8;
    addBox(v, wid, bus ? 2.1 : 0.85, len, mat, 0, bus ? 1.35 : 0.72, 0);
    addBox(v, wid * 0.92, bus ? 0.75 : 0.55, bus ? len * 0.9 : len * 0.55, M.glass, 0, bus ? 1.85 : 1.25, -0.1, false);
    if (bus) addBox(v, 1.2, 0.25, 2.2, M.ivory, 0, 2.5, 0, false);
    for (const [wx, wz] of [[-wid / 2, len * 0.3], [wid / 2, len * 0.3], [-wid / 2, -len * 0.3], [wid / 2, -len * 0.3]]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.26, 12), M.iron);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, 0.36, wz);
      v.add(wheel);
    }
    g.add(v);
    if (speed !== 0) {
      v.userData.speed = speed;
      animatedVehicles.push(v);
    }
  };
  addVehicle(-72, 6.5, Math.PI / 2, '#f1e7d2', true, 12);
  addVehicle(82, -6.5, -Math.PI / 2, '#f1e7d2', true, -12);
  addVehicle(-40, -6.5, -Math.PI / 2, '#c5d1d8', false, -16);
  addVehicle(36, 6.5, Math.PI / 2, '#e2d7be', false, 15);
  addVehicle(4.2, -72, 0, '#d8c9a8', false, 0);
  addVehicle(-4.2, -162, Math.PI, '#c7d3d8', false, 0);

  return { animatedVehicles, fountainSprays };
}

/**
 * Multi-Lobe Botanical Foliage + Per-Instance Color Tinting + Cypress Spires + Hedges.
 */
export function buildLandscape(parent, M) {
  const g = new THREE.Group();
  parent.add(g);

  const palms = [];
  const shades = [];
  const pinks = [];
  const cypress = [];
  const forest = [];

  for (let x = -230; x <= 230; x += 14) {
    if (Math.abs(x) > 20) {
      palms.push([x, -16, 0.95]);
      palms.push([x, 16, 0.95]);
      if (Math.abs(x) > 26) palms.push([x, 0, 0.85]);
    }
  }
  for (let z = -294; z <= -32; z += 12) {
    if (Math.abs(z + 114) > 15) palms.push([0, z, 0.9]);
    palms.push([-9.2, z, 0.88]);
    palms.push([9.2, z, 0.88]);
  }
  for (const x of [22, 28, 68, 74]) {
    for (const z of [-178, -164, -150, -136, -124]) palms.push([x, z, 0.9]);
  }

  // Cypress spires flanking the Facing Gatehouses & Grand Masjid
  for (const [cx, cz] of [
    [-22, -26], [22, -26], [-22, 26], [22, 26],
    [16, -126], [80, -126], [16, -178], [80, -178],
  ]) {
    cypress.push([cx, cz, 1.0]);
  }

  // Courtyard hedges along Girls' promenade
  for (const [hx, hz, hw, hd] of [[-26, 36, 12, 1.5], [26, 36, 12, 1.5], [-26, 80, 12, 1.5], [26, 80, 12, 1.5]]) {
    addBox(g, hw, 1.0, hd, M.hedge, hx, 0.5, hz);
  }

  const gardenSpots = [
    [-64, -292], [-18, -292], [18, -292], [74, -292], [128, -292],
    [-126, -214], [-68, -214], [-18, -214], [18, -214], [74, -214],
    [-126, -98], [-92, -98], [-54, -98], [-22, -98], [20, -98], [76, -98],
    [-126, -38], [-92, -38], [-54, -38], [-22, -38], [20, -38], [76, -38],
    [-76, 30], [-46, 30], [-18, 30], [18, 30], [46, 30], [76, 30],
    [-74, 80], [-28, 80], [28, 80], [74, 80],
    [-76, 127], [-42, 127], [0, 127], [42, 127], [76, 127],
  ];
  gardenSpots.forEach(([x, z], idx) => (idx % 3 === 0 ? pinks : shades).push([x, z, 0.92]));

  let seed = 4242;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 460; i++) {
    const x = (rand() - 0.5) * 560;
    const z = -85 + (rand() - 0.5) * 540;
    const inMain = Math.abs(x) < 150 && z > -312 && z < -12;
    const inGirls = Math.abs(x) < 96 && z > 12 && z < 143;
    const onBoulevard = z > -22 && z < 22;
    if (!inMain && !inGirls && !onBoulevard) forest.push([x, z, 0.9 + rand() * 0.95]);
  }

  const leafPalette = [
    new THREE.Color('#3b7841'),
    new THREE.Color('#4d8e4b'),
    new THREE.Color('#2f6637'),
    new THREE.Color('#639e53'),
  ];

  const spawnBotanical = (coords, usePalette, solidMat, rad = 2.0, th = 2.5) => {
    if (!coords.length) return;
    const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.2, 0.36, th, 8), M.trunk, coords.length);
    const mat = usePalette ? M.treeMid : solidMat;
    const lobes = [
      new THREE.InstancedMesh(new THREE.IcosahedronGeometry(rad, 1), mat, coords.length),
      new THREE.InstancedMesh(new THREE.IcosahedronGeometry(rad * 0.8, 1), mat, coords.length),
      new THREE.InstancedMesh(new THREE.IcosahedronGeometry(rad * 0.75, 1), mat, coords.length),
      new THREE.InstancedMesh(new THREE.IcosahedronGeometry(rad * 0.68, 1), mat, coords.length),
    ];
    trunks.castShadow = true;
    lobes.forEach((l) => {
      l.castShadow = true;
      l.receiveShadow = true;
    });
    const dummy = new THREE.Object3D();
    coords.forEach(([x, z, s], i) => {
      dummy.position.set(x, (th * s) / 2, z);
      dummy.scale.setScalar(s);
      dummy.rotation.set(0, i * 0.8, 0);
      dummy.updateMatrix();
      trunks.setMatrixAt(i, dummy.matrix);

      const offsets = [
        [0, th * s + rad * 0.7 * s, 0, 1.05, 0.88],
        [rad * 0.52 * s, th * s + rad * 0.45 * s, -rad * 0.25 * s, 1, 1],
        [-rad * 0.48 * s, th * s + rad * 0.5 * s, rad * 0.32 * s, 1, 1],
        [0, th * s + rad * 1.1 * s, 0.2 * s, 0.9, 0.9],
      ];
      const col = leafPalette[i % leafPalette.length];
      lobes.forEach((l, li) => {
        const [ox, oy, oz, sx, sy] = offsets[li];
        dummy.position.set(x + ox, oy, z + oz);
        dummy.scale.set(s * sx, s * sy, s * sx);
        dummy.updateMatrix();
        l.setMatrixAt(i, dummy.matrix);
        if (usePalette) l.setColorAt(i, col);
      });
    });
    g.add(trunks, ...lobes);
  };

  spawnBotanical(shades, true, M.treeMid, 2.0, 2.5);
  spawnBotanical(pinks, false, M.pinkTree, 1.85, 2.1);
  spawnBotanical(forest, false, M.treeDark, 3.2, 3.3);

  if (cypress.length) {
    const cTrunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.18, 0.28, 1.6, 7), M.trunk, cypress.length);
    const cCones = new THREE.InstancedMesh(new THREE.ConeGeometry(1.15, 7.6, 10), M.hedge, cypress.length);
    cCones.castShadow = true;
    const dummy = new THREE.Object3D();
    cypress.forEach(([x, z, s], i) => {
      dummy.position.set(x, 0.8 * s, z);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      cTrunks.setMatrixAt(i, dummy.matrix);
      dummy.position.set(x, 5.1 * s, z);
      dummy.updateMatrix();
      cCones.setMatrixAt(i, dummy.matrix);
    });
    g.add(cTrunks, cCones);
  }

  if (palms.length) {
    const pTrunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.16, 0.32, 6.4, 7), M.trunk, palms.length);
    pTrunks.castShadow = true;
    const frondGeom = new THREE.BoxGeometry(0.65, 0.1, 3.2);
    frondGeom.translate(0, 0, 1.5);
    const frondMeshes = Array.from({ length: 6 }, () => {
      const im = new THREE.InstancedMesh(frondGeom, M.hedge, palms.length);
      im.castShadow = true;
      return im;
    });
    const dummy = new THREE.Object3D();
    palms.forEach(([x, z, s], i) => {
      dummy.position.set(x, 3.2 * s, z);
      dummy.scale.setScalar(s);
      dummy.rotation.set(0, i * 0.5, 0);
      dummy.updateMatrix();
      pTrunks.setMatrixAt(i, dummy.matrix);
      frondMeshes.forEach((fm, fi) => {
        dummy.position.set(x, 6.35 * s, z);
        dummy.scale.setScalar(s);
        dummy.rotation.set(0.38, (fi / 6) * Math.PI * 2 + i * 0.4, 0);
        dummy.updateMatrix();
        fm.setMatrixAt(i, dummy.matrix);
      });
    });
    g.add(pTrunks, ...frondMeshes);
  }
}

/**
 * Glowing 3D Circulation & Food Distribution Flow Ribbons.
 */
export function buildCirculationOverlay(parent) {
  const g = new THREE.Group();
  parent.add(g);

  const makeTube = (pts, color, radius = 0.65) => {
    const curve = new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
    const geom = new THREE.TubeGeometry(curve, 36, radius, 8, false);
    const mat = new THREE.MeshStandardMaterial({
      color,
      emissive: new THREE.Color(color),
      emissiveIntensity: 1.6,
      transparent: true,
      opacity: 0.9,
      toneMapped: false,
    });
    const mesh = new THREE.Mesh(geom, mat);
    g.add(mesh);
  };

  // Food Distribution Routes from Central Production Kitchen (114, -56) -> Boys, Girls & Guest Dining (Amber/Gold)
  makeTube([[114, 1.8, -56], [87, 1.8, -68], [87, 1.8, -114], [0, 1.8, -114], [0, 1.8, -196], [-96, 1.8, -196], [-96, 1.8, -228]], '#f5b841');
  makeTube([[114, 1.8, -56], [87, 1.8, -46], [87, 1.8, -29], [0, 1.8, -29], [0, 2.2, 0], [0, 1.8, 36], [22, 1.8, 110]], '#f5b841');
  makeTube([[114, 1.8, -56], [87, 1.8, -68], [71, 1.8, -84]], '#f5b841');

  // Facing Gates Pedestrian Promenade Axis (Cyan/Turquoise)
  makeTube([[0, 2.0, -304], [0, 2.0, -114], [0, 2.0, 0], [0, 2.0, 80]], '#42d4eb', 0.85);

  return g;
}

export function createBuildingLabel(b, color) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 112;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'rgba(11, 28, 21, 0.88)';
  ctx.strokeStyle = color || '#d4af5a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(6, 12, 500, 88, 20);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f6f0e0';
  ctx.font = '700 28px Manrope, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(b.name).slice(0, 30), 256, 56);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  const y = b.archType === 'masjid' ? 35 : (Number(b.floors) || 2) * 3.4 + 7;
  sprite.position.set(Number(b.x) || 0, y, Number(b.z) || 0);
  sprite.scale.set(24, 5.2, 1);
  sprite.userData.building = b;
  return sprite;
}
