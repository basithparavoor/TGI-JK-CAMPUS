import * as THREE from 'three';

function box(parent, w, h, d, mat, x, y, z, cast = true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = cast;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function addRoomTag(parent, text, x, y, z, accent = '#2a9bb0') {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 56;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'rgba(11, 28, 22, 0.90)';
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(4, 4, 248, 48, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f6f0e0';
  ctx.font = '700 19px Manrope, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text.slice(0, 21), 128, 29);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  sp.position.set(x, y, z);
  sp.scale.set(5.2, 1.15, 1);
  parent.add(sp);
}

function addIndoorPlant(parent, x, z, potMat, leafMat) {
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.2, 0.48, 10), potMat);
  pot.position.set(x, 0.24, z);
  parent.add(pot);
  const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 1), leafMat);
  bush.position.set(x, 0.72, z);
  bush.castShadow = true;
  parent.add(bush);
}

function addBookcase(parent, x, z, rotY, woodMat) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  box(g, 1.8, 1.95, 0.45, woodMat, 0, 0.98, 0);
  const colors = ['#b3473e', '#2c6e85', '#c89b44', '#2e6b4e'];
  for (let s = 0; s < 3; s++) {
    const sy = 0.42 + s * 0.55;
    box(g, 1.62, 0.34, 0.34, new THREE.MeshStandardMaterial({ color: colors[s % 4], roughness: 0.7 }), 0, sy, 0.05);
  }
  parent.add(g);
}

function addDeskChair(parent, x, z, rotY, woodMat, darkMat, screenMat = null) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  box(g, 1.4, 0.08, 0.74, woodMat, 0, 0.72, 0);
  box(g, 0.08, 0.7, 0.64, darkMat, -0.62, 0.35, 0);
  box(g, 0.08, 0.7, 0.64, darkMat, 0.62, 0.35, 0);
  // Chair seat, backrest & stem
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.16, 0.4, 8), darkMat);
  stem.position.set(0, 0.2, 0.56);
  g.add(stem);
  box(g, 0.48, 0.08, 0.46, darkMat, 0, 0.44, 0.56);
  box(g, 0.48, 0.5, 0.08, darkMat, 0, 0.7, 0.76);
  if (screenMat) {
    box(g, 0.68, 0.42, 0.05, screenMat, 0, 1.0, -0.18);
    box(g, 0.12, 0.2, 0.08, darkMat, 0, 0.82, -0.18);
  }
  parent.add(g);
}

function addBedSuite(parent, x, z, rotY, woodMat, sheetMat, blanketMat, pillowMat, lampMat) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  // Wood frame + headboard
  box(g, 1.35, 0.3, 2.25, woodMat, 0, 0.15, 0);
  box(g, 1.35, 0.85, 0.12, woodMat, 0, 0.43, -1.08);
  // Mattress + folded duvet blanket + twin pillows
  box(g, 1.24, 0.2, 2.08, sheetMat, 0, 0.38, 0.02);
  box(g, 1.26, 0.14, 1.25, blanketMat, 0, 0.48, 0.42);
  box(g, 0.48, 0.13, 0.38, pillowMat, -0.3, 0.54, -0.74);
  box(g, 0.48, 0.13, 0.38, pillowMat, 0.3, 0.54, -0.74);
  // Nightstand + warm bedside lamp
  box(g, 0.52, 0.52, 0.48, woodMat, 1.02, 0.26, -0.82);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.22, 10), lampMat);
  shade.position.set(1.02, 0.68, -0.82);
  g.add(shade);
  parent.add(g);
}

function addLoungeSet(parent, x, z, rotY, fabricMat, cushionMat, rugMat, woodMat) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  // Woven area rug
  box(g, 3.2, 0.03, 2.4, rugMat, 0, 0.015, 0.4, false);
  // L-shaped sofa
  box(g, 2.6, 0.36, 0.9, fabricMat, 0, 0.18, -0.35);
  box(g, 2.6, 0.52, 0.2, fabricMat, 0, 0.52, -0.7);
  box(g, 0.85, 0.36, 1.4, fabricMat, -0.88, 0.18, 0.45);
  // Cushions
  box(g, 0.4, 0.28, 0.18, cushionMat, -0.5, 0.48, -0.5);
  box(g, 0.4, 0.28, 0.18, cushionMat, 0.5, 0.48, -0.5);
  // Coffee table
  box(g, 1.25, 0.08, 0.72, woodMat, 0.35, 0.38, 0.68);
  box(g, 1.0, 0.34, 0.5, woodMat, 0.35, 0.17, 0.68);
  parent.add(g);
}

function addDiningTable(parent, x, z, woodMat, seatMat, plateMat, round = true) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  if (round) {
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.08, 20), woodMat);
    top.position.y = 0.74;
    g.add(top);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.24, 0.72, 10), woodMat);
    leg.position.y = 0.36;
    g.add(leg);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      box(g, 0.44, 0.44, 0.44, seatMat, Math.cos(a) * 1.15, 0.22, Math.sin(a) * 1.15);
      box(g, 0.26, 0.03, 0.26, plateMat, Math.cos(a) * 0.52, 0.79, Math.sin(a) * 0.52, false);
    }
  } else {
    box(g, 2.3, 0.08, 1.05, woodMat, 0, 0.74, 0);
    for (const cx of [-0.68, 0.68]) {
      box(g, 0.44, 0.44, 0.44, seatMat, cx, 0.22, 0.8);
      box(g, 0.44, 0.44, 0.44, seatMat, cx, 0.22, -0.8);
      box(g, 0.28, 0.03, 0.28, plateMat, cx, 0.79, 0.28, false);
      box(g, 0.28, 0.03, 0.28, plateMat, cx, 0.79, -0.28, false);
    }
  }
  parent.add(g);
}

function addStaircase(parent, x, z, w, d, woodMat, bronzeMat) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const steps = 8;
  for (let i = 0; i < steps; i++) {
    box(g, w, 0.28, d / steps, woodMat, 0, 0.14 + i * 0.28, -d / 2 + (i + 0.5) * (d / steps));
  }
  box(g, 0.08, 0.9, d, bronzeMat, w / 2 - 0.1, 1.35, 0, false);
  box(g, 0.08, 0.9, d, bronzeMat, -w / 2 + 0.1, 1.35, 0, false);
  parent.add(g);
}

/**
 * Photorealistic Architectural Cutaway Interior with warm room lighting,
 * glass partitions, doors, rugs, appliances, and specialized Uzbek furnishings.
 */
export function buildBuildingInterior(parent, b, floorNum, tex, M) {
  const g = new THREE.Group();
  g.position.set(Number(b.x) || 0, 0, Number(b.z) || 0);
  g.rotation.y = ((Number(b.rotDeg) || 0) * Math.PI) / 180;
  parent.add(g);

  const w = Math.max(12, Math.min(46, Number(b.w) || 26));
  const d = Math.max(12, Math.min(38, Number(b.d) || 20));
  const floorH = 3.1;
  const baseY = 0.6 + (floorNum - 1) * floorH;
  const wallH = 2.65;

  const interior = new THREE.Group();
  interior.position.y = baseY;
  g.add(interior);

  // Dual warm interior point lights for realistic soft indoor ambience
  const warmLight = new THREE.PointLight('#ffe5b8', 22, Math.max(w, d) * 1.4, 1.25);
  warmLight.position.set(-w * 0.2, 4.4, 0);
  interior.add(warmLight);
  const warmLight2 = new THREE.PointLight('#fff1d4', 18, Math.max(w, d) * 1.4, 1.25);
  warmLight2.position.set(w * 0.22, 4.4, 0);
  interior.add(warmLight2);

  const wallIn = new THREE.MeshStandardMaterial({ color: '#f4ede0', roughness: 0.78 });
  const wallTrim = M.sandstoneDark;
  const glassPart = new THREE.MeshStandardMaterial({
    color: '#9fd2de',
    transparent: true,
    opacity: 0.36,
    roughness: 0.12,
    metalness: 0.2,
  });
  const woodMat = new THREE.MeshStandardMaterial({ color: '#8a5730', roughness: 0.52 });
  const darkMetal = new THREE.MeshStandardMaterial({ color: '#273035', roughness: 0.38, metalness: 0.55 });
  const fabricGreen = new THREE.MeshStandardMaterial({ color: '#1f6450', roughness: 0.85 });
  const fabricTurq = new THREE.MeshStandardMaterial({ color: '#258799', roughness: 0.8 });
  const fabricGold = new THREE.MeshStandardMaterial({ color: '#c89b44', roughness: 0.75 });
  const rugMat = new THREE.MeshStandardMaterial({ color: '#b4483a', roughness: 0.92 });
  const sheetMat = new THREE.MeshStandardMaterial({ color: '#f8f4ec', roughness: 0.85 });
  const pillowMat = new THREE.MeshStandardMaterial({ color: '#e1c584', roughness: 0.8 });
  const boardMat = new THREE.MeshStandardMaterial({ color: '#18442f', roughness: 0.55 });
  const potMat = new THREE.MeshStandardMaterial({ color: '#b8764f', roughness: 0.8 });
  const leafMat = new THREE.MeshStandardMaterial({ color: '#397843', roughness: 0.8 });
  const lampGlow = new THREE.MeshStandardMaterial({
    color: '#fff1c4',
    emissive: new THREE.Color('#ffbe55'),
    emissiveIntensity: 0.9,
  });
  const screenMat = new THREE.MeshStandardMaterial({
    color: '#6ec4da',
    emissive: new THREE.Color('#27657a'),
    emissiveIntensity: 0.55,
    roughness: 0.18,
  });

  const floorTex =
    b.archType === 'masjid' || b.archType === 'quran'
      ? tex.carpetTex
      : b.category === 'residential'
      ? tex.woodFloorTex
      : tex.tileFloorTex;

  const floorMat = new THREE.MeshStandardMaterial({
    map: floorTex,
    roughness: b.archType === 'masjid' || b.archType === 'quran' ? 0.85 : 0.24,
    metalness: b.archType === 'masjid' || b.archType === 'quran' ? 0.02 : 0.1,
  });

  // Finished Floor Slab
  box(interior, w - 0.5, 0.18, d - 0.5, floorMat, 0, 0.09, 0, false);

  // Outer Section-Cut Walls with Glazed Panoramic Window Bays, Baseboards & Front Doorway
  const wt = 0.38;
  const doorGap = 4.6;
  const sideW = (w - doorGap) / 2;
  // Lower wainscot wall + glazed upper strip + gold top rim
  box(interior, w, 0.95, wt, wallIn, 0, 0.48, -d / 2 + wt / 2);
  box(interior, w - 1.2, 1.45, 0.14, glassPart, 0, 1.68, -d / 2 + wt / 2, false);
  box(interior, sideW, wallH, wt, wallIn, -w / 2 + sideW / 2, wallH / 2, d / 2 - wt / 2);
  box(interior, sideW, wallH, wt, wallIn, w / 2 - sideW / 2, wallH / 2, d / 2 - wt / 2);
  box(interior, wt, 0.95, d, wallIn, -w / 2 + wt / 2, 0.48, 0);
  box(interior, 0.14, 1.45, d - 1.2, glassPart, -w / 2 + wt / 2, 1.68, 0, false);
  box(interior, wt, 0.95, d, wallIn, w / 2 - wt / 2, 0.48, 0);
  box(interior, 0.14, 1.45, d - 1.2, glassPart, w / 2 - wt / 2, 1.68, 0, false);
  // Corner wall piers
  for (const [px, pz] of [[-w / 2 + wt / 2, -d / 2 + wt / 2], [w / 2 - wt / 2, -d / 2 + wt / 2], [-w / 2 + wt / 2, d / 2 - wt / 2], [w / 2 - wt / 2, d / 2 - wt / 2]]) {
    box(interior, wt * 1.4, wallH, wt * 1.4, wallTrim, px, wallH / 2, pz);
  }

  // Turquoise-and-Gold Cutaway Top Rim
  box(interior, w + 0.1, 0.12, wt + 0.1, M.goldTrim, 0, wallH + 0.06, -d / 2 + wt / 2, false);
  box(interior, wt + 0.1, 0.12, d + 0.1, M.goldTrim, -w / 2 + wt / 2, wallH + 0.06, 0, false);
  box(interior, wt + 0.1, 0.12, d + 0.1, M.goldTrim, w / 2 - wt / 2, wallH + 0.06, 0, false);

  // ---- GRAND MASJID & QUR'AN SCHOOL INTERIORS ----
  if (b.archType === 'masjid' || b.archType === 'quran') {
    const hw = Math.min(w, 30);
    const hd = Math.min(d, 26);
    for (const cx of [-hw * 0.28, hw * 0.28]) {
      for (const cz of [-hd * 0.22, hd * 0.18]) {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.42, wallH, 14), M.ivory);
        col.position.set(cx, wallH / 2, cz);
        col.castShadow = true;
        interior.add(col);
        box(interior, 1.0, 0.25, 1.0, M.goldTrim, cx, 0.15, cz, false);
      }
    }
    // Ornate Mosaic Mihrab Niche
    box(interior, 4.2, wallH, 1.2, M.mosaic, 0, wallH / 2, -d / 2 + 0.9);
    box(interior, 2.2, 2.2, 0.5, M.goldTrim, 0, 1.1, -d / 2 + 1.45);
    // Stepped Wooden Minbar
    for (let s = 0; s < 5; s++) {
      box(interior, 1.2, 0.32 + s * 0.3, 0.52, woodMat, 3.2, (0.32 + s * 0.3) / 2, -d / 2 + 1.1 + s * 0.48);
    }
    // Hanging Brass Chandelier Ring
    const chand = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.12, 8, 24), M.goldTrim);
    chand.rotation.x = Math.PI / 2;
    chand.position.set(0, 3.2, 0);
    interior.add(chand);
    // Wooden Qur'an Rehal Stands
    for (const rx of [-4, 0, 4]) {
      box(interior, 0.65, 0.38, 0.45, woodMat, rx, 0.19, -2);
      box(interior, 0.65, 0.38, 0.45, woodMat, rx, 0.19, 3);
    }
    // Library Bookshelves & Marble Wudu Station
    for (let r = -1; r <= 1; r++) addBookcase(interior, -w / 2 + 1.2, r * 3.2, Math.PI / 2, woodMat);
    box(interior, 2.4, 0.6, hd * 0.5, M.ivory, w / 2 - 2.0, 0.3, 2);
    box(interior, 1.5, 0.2, hd * 0.44, M.water, w / 2 - 2.0, 0.62, 2, false);

    addRoomTag(interior, b.archType === 'masjid' ? 'Main Prayer Hall' : "Qur'an Hall", 0, 3.1, 0);
    addRoomTag(interior, 'Mihrab & Minbar', 0, 3.0, -d / 2 + 2.4);
    addRoomTag(interior, 'Islamic Library', -w / 2 + 3.4, 2.8, 0);
    addRoomTag(interior, 'Wudu & Ablution', w / 2 - 3.4, 2.8, 2);
    return g;
  }

  // ---- CONVENTION AUDITORIUM ----
  if (b.archType === 'auditorium') {
    box(interior, w * 0.6, 0.9, 6.4, woodMat, 0, 0.45, -d / 2 + 4.4);
    box(interior, w * 0.46, 2.2, 0.2, screenMat, 0, 2.0, -d / 2 + 1.2);
    // Stage curtains
    box(interior, 2.4, 2.4, 0.4, rugMat, -w * 0.26, 1.6, -d / 2 + 1.3);
    box(interior, 2.4, 2.4, 0.4, rugMat, w * 0.26, 1.6, -d / 2 + 1.3);
    box(interior, 1.1, 1.15, 0.7, woodMat, 0, 1.45, -d / 2 + 6.6);

    for (let r = 0; r < 5; r++) {
      const rz = -d / 2 + 9.4 + r * 2.3;
      const ry = 0.22 + r * 0.26;
      box(interior, w * 0.72, ry, 1.9, M.ivory, 0, ry / 2, rz);
      for (let c = -3; c <= 3; c++) {
        if (c === 0) continue;
        box(interior, 1.65, 0.68, 0.72, fabricTurq, c * 2.5, ry + 0.36, rz);
      }
    }
    box(interior, 6.8, wallH, 3.6, glassPart, 0, wallH / 2, d / 2 - 2.3);
    addDeskChair(interior, 0, d / 2 - 2.3, Math.PI, woodMat, darkMetal, screenMat);
    addRoomTag(interior, 'Convention Stage', 0, 3.2, -d / 2 + 4.4);
    addRoomTag(interior, 'Tiered Seating', 0, 3.0, 2);
    addRoomTag(interior, 'AV Control Room', 0, 3.0, d / 2 - 2.3);
    return g;
  }

  // ---- CENTRAL KITCHEN & UTILITIES ----
  if (b.archType === 'utilities' || b.category === 'utilities') {
    const splitZ = -d * 0.08;
    box(interior, w - 1, wallH, 0.28, wallIn, 0, wallH / 2, splitZ);
    // Serving counter & stainless steel commercial prep islands
    box(interior, w * 0.58, 1.0, 1.35, M.sandstone, 0, 0.5, splitZ + 1.5);
    for (const tx of [-w * 0.28, 0, w * 0.28]) {
      addDiningTable(interior, tx, d * 0.24, woodMat, fabricGold, sheetMat, tx !== 0);
    }
    for (const kx of [-w * 0.26, 0, w * 0.26]) {
      box(interior, 3.6, 0.92, 1.5, M.steel, kx, 0.46, -d * 0.3);
      box(interior, 3.4, 0.4, 1.3, darkMetal, kx, 2.35, -d * 0.3); // Exhaust hood
    }
    addRoomTag(interior, 'Central Kitchen & Hoods', 0, 3.0, -d * 0.3);
    addRoomTag(interior, 'Food Dispatch & Staff Dining', 0, 3.0, d * 0.24);
    return g;
  }

  // ---- STANDARD MODULAR 6-ROOM ARCHITECTURAL LAYOUT WITH CORRIDOR ----
  const corrW = 2.8;
  for (const side of [-1, 1]) {
    const cz = side * (corrW / 2);
    const segLen = (w - 4.8) / 3;
    for (let i = -1; i <= 1; i++) {
      box(interior, segLen * 0.68, wallH, 0.2, i === 0 ? glassPart : wallIn, i * (w / 3), wallH / 2, cz);
    }
  }
  for (const dx of [-w * 0.17, w * 0.17]) {
    box(interior, 0.2, wallH, (d - corrW) / 2 - 0.3, wallIn, dx, wallH / 2, -(d + corrW) / 4);
    box(interior, 0.2, wallH, (d - corrW) / 2 - 0.3, wallIn, dx, wallH / 2, (d + corrW) / 4);
  }
  addStaircase(interior, -w / 2 + 2.4, 0, 1.9, corrW - 0.3, woodMat, M.bronze);

  const northZ = -(d + corrW) / 4;
  const southZ = (d + corrW) / 4;

  if (b.category === 'residential') {
    for (const rx of [-w * 0.33, 0, w * 0.33]) {
      addBedSuite(interior, rx - 1.3, northZ, 0, woodMat, sheetMat, fabricTurq, pillowMat, lampGlow);
      addBedSuite(interior, rx + 1.3, northZ, 0, woodMat, sheetMat, fabricGold, pillowMat, lampGlow);
      box(interior, 1.4, 2.0, 0.55, woodMat, rx, 1.0, -d / 2 + 0.65); // Wardrobe
    }
    addLoungeSet(interior, -w * 0.33, southZ, 0, fabricGreen, pillowMat, rugMat, woodMat);
    addDiningTable(interior, 0, southZ, woodMat, fabricGold, sheetMat, false);
    addDeskChair(interior, w * 0.33, southZ, 0, woodMat, darkMetal, screenMat);
    addIndoorPlant(interior, -w * 0.45, southZ + 1.4, potMat, leafMat);
    addIndoorPlant(interior, w * 0.45, southZ + 1.4, potMat, leafMat);

    addRoomTag(interior, `Dorm Suite ${floorNum}A`, -w * 0.33, 3.0, northZ);
    addRoomTag(interior, `Dorm Suite ${floorNum}B`, 0, 3.0, northZ);
    addRoomTag(interior, `Dorm Suite ${floorNum}C`, w * 0.33, 3.0, northZ);
    addRoomTag(interior, 'Common Lounge', -w * 0.33, 3.0, southZ);
    addRoomTag(interior, 'Dining & Study', 0, 3.0, southZ);
    addRoomTag(interior, 'Warden Suite', w * 0.33, 3.0, southZ);
  } else if (b.category === 'administrative') {
    // Mahogany Conference Table + Executive Chairs + Reception Desk
    box(interior, 4.8, 0.12, 1.9, woodMat, 0, 0.74, northZ);
    box(interior, 2.6, 1.5, 0.12, screenMat, 0, 1.5, -d / 2 + 0.55);
    for (const cx of [-1.6, 0, 1.6]) {
      box(interior, 0.52, 0.58, 0.52, darkMetal, cx, 0.45, northZ - 1.25);
      box(interior, 0.52, 0.58, 0.52, darkMetal, cx, 0.45, northZ + 1.25);
    }
    addDeskChair(interior, -w * 0.33, northZ, 0, woodMat, darkMetal, screenMat);
    addDeskChair(interior, w * 0.33, northZ, 0, woodMat, darkMetal, screenMat);
    box(interior, 3.6, 1.05, 0.9, M.sandstone, 0, 0.52, southZ);
    addLoungeSet(interior, -w * 0.33, southZ, 0, fabricTurq, pillowMat, rugMat, woodMat);
    addDeskChair(interior, w * 0.33, southZ, Math.PI, woodMat, darkMetal, screenMat);
    addIndoorPlant(interior, -2.5, southZ + 1.2, potMat, leafMat);
    addIndoorPlant(interior, 2.5, southZ + 1.2, potMat, leafMat);

    addRoomTag(interior, 'Executive Office', -w * 0.33, 3.0, northZ);
    addRoomTag(interior, 'Boardroom', 0, 3.0, northZ);
    addRoomTag(interior, 'Accounts & HR', w * 0.33, 3.0, northZ);
    addRoomTag(interior, 'Visitor Lounge', -w * 0.33, 3.0, southZ);
    addRoomTag(interior, 'Reception Lobby', 0, 3.0, southZ);
    addRoomTag(interior, 'IT & Records', w * 0.33, 3.0, southZ);
  } else {
    // Academic Classrooms, Labs, Library & Student Commons
    for (const rx of [-w * 0.33, 0]) {
      box(interior, 3.4, 1.25, 0.12, boardMat, rx, 1.5, -d / 2 + 0.55);
      for (const dz of [-0.5, 1.1]) {
        addDeskChair(interior, rx - 1.1, northZ + dz, Math.PI, woodMat, darkMetal);
        addDeskChair(interior, rx + 1.1, northZ + dz, Math.PI, woodMat, darkMetal);
      }
    }
    // Science / Computer Lab Bench
    box(interior, 3.8, 0.88, 1.25, darkMetal, w * 0.33, 0.44, northZ - 0.7);
    addDeskChair(interior, w * 0.33 - 1.05, northZ + 1.05, Math.PI, woodMat, darkMetal, screenMat);
    addDeskChair(interior, w * 0.33 + 1.05, northZ + 1.05, Math.PI, woodMat, darkMetal, screenMat);

    addBookcase(interior, -w * 0.33 - 1.2, southZ, Math.PI / 2, woodMat);
    addBookcase(interior, -w * 0.33 + 1.2, southZ, -Math.PI / 2, woodMat);
    addLoungeSet(interior, 0, southZ, 0, fabricGreen, pillowMat, rugMat, woodMat);
    addDeskChair(interior, w * 0.33, southZ, 0, woodMat, darkMetal, screenMat);
    addIndoorPlant(interior, -w * 0.45, southZ + 1.4, potMat, leafMat);
    addIndoorPlant(interior, w * 0.45, southZ + 1.4, potMat, leafMat);

    addRoomTag(interior, `Classroom ${floorNum}01`, -w * 0.33, 3.0, northZ);
    addRoomTag(interior, `Lecture Hall ${floorNum}02`, 0, 3.0, northZ);
    addRoomTag(interior, 'Science & Tech Lab', w * 0.33, 3.0, northZ);
    addRoomTag(interior, 'Library & Study', -w * 0.33, 3.0, southZ);
    addRoomTag(interior, 'Student Commons', 0, 3.0, southZ);
    addRoomTag(interior, 'Faculty Suite', w * 0.33, 3.0, southZ);
  }

  return g;
}
