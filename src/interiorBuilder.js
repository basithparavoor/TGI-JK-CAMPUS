import * as THREE from 'three';

function box(parent, w, h, d, mat, x, y, z, cast = true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = cast;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function addRoomTag(parent, text, x, y, z, accent = '#d6b66b') {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 56;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'rgba(11, 28, 21, 0.90)';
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
    box(g, 1.62, 0.34, 0.34, new THREE.MeshStandardMaterial({ color: colors[s % 4], roughness: 0.7 }), 0, 0.42 + s * 0.55, 0.05);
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
  box(g, 1.35, 0.3, 2.25, woodMat, 0, 0.15, 0);
  box(g, 1.35, 0.85, 0.12, woodMat, 0, 0.43, -1.08);
  box(g, 1.24, 0.2, 2.08, sheetMat, 0, 0.38, 0.02);
  box(g, 1.26, 0.14, 1.25, blanketMat, 0, 0.48, 0.42);
  box(g, 0.48, 0.13, 0.38, pillowMat, -0.3, 0.54, -0.74);
  box(g, 0.48, 0.13, 0.38, pillowMat, 0.3, 0.54, -0.74);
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
  box(g, 3.2, 0.03, 2.4, rugMat, 0, 0.015, 0.4, false);
  box(g, 2.6, 0.36, 0.9, fabricMat, 0, 0.18, -0.35);
  box(g, 2.6, 0.52, 0.2, fabricMat, 0, 0.52, -0.7);
  box(g, 0.85, 0.36, 1.4, fabricMat, -0.88, 0.18, 0.45);
  box(g, 0.4, 0.28, 0.18, cushionMat, -0.5, 0.48, -0.5);
  box(g, 0.4, 0.28, 0.18, cushionMat, 0.5, 0.48, -0.5);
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
 * Builds either a single floor cutaway OR an exploded multi-floor stack.
 * Returns { rooms, roomHitboxes } for interactive room inspection and 2D floorplan SVG.
 */
export function buildBuildingInterior(parent, b, floorNum, tex, M, explodeFloors = false) {
  const g = new THREE.Group();
  const bx = Number(b.x) || 0;
  const bz = Number(b.z) || 0;
  const rotRad = ((Number(b.rotDeg) || 0) * Math.PI) / 180;
  g.position.set(bx, 0, bz);
  g.rotation.y = rotRad;
  parent.add(g);

  const w = Math.max(12, Math.min(46, Number(b.w) || 26));
  const d = Math.max(12, Math.min(38, Number(b.d) || 20));
  const totalFloors = Math.max(1, Number(b.floors) || 2);
  const floorsToRender = explodeFloors
    ? Array.from({ length: totalFloors }, (_, i) => i + 1)
    : [floorNum];

  const rooms = [];
  const roomHitboxes = [];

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

  const cosR = Math.cos(rotRad);
  const sinR = Math.sin(rotRad);
  const toWorld = (lx, ly, lz) => [
    bx + lx * cosR + lz * sinR,
    ly,
    bz - lx * sinR + lz * cosR,
  ];

  floorsToRender.forEach((fNum) => {
    const baseY = explodeFloors ? 0.6 + (fNum - 1) * 7.8 : 0.6 + (fNum - 1) * 3.2;
    const wallH = 2.65;
    const interior = new THREE.Group();
    interior.position.y = baseY;
    g.add(interior);

    // Warm interior lights on active/primary floor (avoid over-lighting when exploded)
    if (!explodeFloors || fNum === 1 || fNum === totalFloors) {
      const warmLight = new THREE.PointLight('#ffe5b8', 18, Math.max(w, d) * 1.4, 1.25);
      warmLight.position.set(-w * 0.2, 4.4, 0);
      interior.add(warmLight);
      const warmLight2 = new THREE.PointLight('#fff1d4', 14, Math.max(w, d) * 1.4, 1.25);
      warmLight2.position.set(w * 0.22, 4.4, 0);
      interior.add(warmLight2);
    }

    box(interior, w - 0.5, 0.18, d - 0.5, floorMat, 0, 0.09, 0, false);

    // Glazed Section-Cut Perimeter Walls
    const wt = 0.38;
    const doorGap = 4.6;
    const sideW = (w - doorGap) / 2;
    box(interior, w, 0.95, wt, wallIn, 0, 0.48, -d / 2 + wt / 2);
    box(interior, w - 1.2, 1.45, 0.14, glassPart, 0, 1.68, -d / 2 + wt / 2, false);
    box(interior, sideW, wallH, wt, wallIn, -w / 2 + sideW / 2, wallH / 2, d / 2 - wt / 2);
    box(interior, sideW, wallH, wt, wallIn, w / 2 - sideW / 2, wallH / 2, d / 2 - wt / 2);
    box(interior, wt, 0.95, d, wallIn, -w / 2 + wt / 2, 0.48, 0);
    box(interior, 0.14, 1.45, d - 1.2, glassPart, -w / 2 + wt / 2, 1.68, 0, false);
    box(interior, wt, 0.95, d, wallIn, w / 2 - wt / 2, 0.48, 0);
    box(interior, 0.14, 1.45, d - 1.2, glassPart, w / 2 - wt / 2, 1.68, 0, false);
    for (const [px, pz] of [[-w / 2 + wt / 2, -d / 2 + wt / 2], [w / 2 - wt / 2, -d / 2 + wt / 2], [-w / 2 + wt / 2, d / 2 - wt / 2], [w / 2 - wt / 2, d / 2 - wt / 2]]) {
      box(interior, wt * 1.4, wallH, wt * 1.4, wallTrim, px, wallH / 2, pz);
    }

    box(interior, w + 0.1, 0.12, wt + 0.1, M.goldTrim, 0, wallH + 0.06, -d / 2 + wt / 2, false);
    box(interior, wt + 0.1, 0.12, d + 0.1, M.goldTrim, -w / 2 + wt / 2, wallH + 0.06, 0, false);
    box(interior, wt + 0.1, 0.12, d + 0.1, M.goldTrim, w / 2 - wt / 2, wallH + 0.06, 0, false);

    const registerRoom = (id, name, lx, lz, rw, rd, capacity, equipment) => {
      const [wx, wy, wz] = toWorld(lx, baseY + 1.4, lz);
      const roomMeta = {
        id: `f${fNum}-${id}`,
        floor: fNum,
        name,
        area: Math.round(rw * rd),
        capacity,
        equipment,
        lx,
        lz,
        rw,
        rd,
        w,
        d,
        worldPos: [wx, wy, wz],
      };
      if (fNum === floorNum || !explodeFloors) {
        rooms.push(roomMeta);
      }
      const hit = new THREE.Mesh(
        new THREE.BoxGeometry(rw * 0.9, 2.4, rd * 0.9),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
      );
      hit.position.set(lx, 1.2, lz);
      hit.userData.room = roomMeta;
      interior.add(hit);
      roomHitboxes.push(hit);
    };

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
      box(interior, 4.2, wallH, 1.2, M.goldTrim, 0, wallH / 2, -d / 2 + 0.9);
      for (let s = 0; s < 5; s++) {
        box(interior, 1.2, 0.32 + s * 0.3, 0.52, woodMat, 3.2, (0.32 + s * 0.3) / 2, -d / 2 + 1.1 + s * 0.48);
      }
      const chand = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.12, 8, 24), M.goldTrim);
      chand.rotation.x = Math.PI / 2;
      chand.position.set(0, 3.2, 0);
      interior.add(chand);
      for (const rx of [-4, 0, 4]) {
        box(interior, 0.65, 0.38, 0.45, woodMat, rx, 0.19, -2);
        box(interior, 0.65, 0.38, 0.45, woodMat, rx, 0.19, 3);
      }
      for (let r = -1; r <= 1; r++) addBookcase(interior, -w / 2 + 1.2, r * 3.2, Math.PI / 2, woodMat);
      box(interior, 2.4, 0.6, hd * 0.5, M.ivory, w / 2 - 2.0, 0.3, 2);
      box(interior, 1.5, 0.2, hd * 0.44, M.water, w / 2 - 2.0, 0.62, 2, false);

      addRoomTag(interior, b.archType === 'masjid' ? 'Main Prayer Hall' : "Qur'an Hall", 0, 3.1, 0);
      addRoomTag(interior, 'Mihrab & Minbar', 0, 3.0, -d / 2 + 2.4);
      addRoomTag(interior, 'Islamic Library', -w / 2 + 3.4, 2.8, 0);
      addRoomTag(interior, 'Wudu & Ablution', w / 2 - 3.4, 2.8, 2);

      registerRoom('prayer-hall', b.archType === 'masjid' ? 'Main Prayer Hall' : "Qur'an Study Hall", 0, 0, w * 0.55, d * 0.65, '850 worshippers', 'Acoustic Dome, Prayer Carpet Rows, Brass Chandelier');
      registerRoom('mihrab', 'Mihrab & Minbar Sanctuary', 0, -d / 2 + 2.4, w * 0.36, 4.5, 'Imam & Khateeb', 'Carved Wooden Minbar, Qibla Mihrab Niche, PA System');
      registerRoom('library', 'Islamic Library & Study', -w / 2 + 3.4, 0, 6.2, d * 0.6, '48 readers', 'Bookcase Racks, Qur’an Rehal Stands, Reading Desks');
      registerRoom('wudu', 'Wudu & Ablution Wing', w / 2 - 3.4, 2, 6.2, d * 0.6, '40 stations', 'Marble Ablution Basins, Seated Faucets, Drainage Deck');
      return;
    }

    if (b.archType === 'auditorium') {
      box(interior, w * 0.6, 0.9, 6.4, woodMat, 0, 0.45, -d / 2 + 4.4);
      box(interior, w * 0.46, 2.2, 0.2, screenMat, 0, 2.0, -d / 2 + 1.2);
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

      registerRoom('stage', 'Convention Stage & Screen', 0, -d / 2 + 4.4, w * 0.72, 7.5, '25 speakers', 'LED Cinema Screen, Lectern, Stage Curtains');
      registerRoom('seating', 'Tiered Auditorium Seating', 0, 1.5, w * 0.78, d * 0.45, '1,200 seats', 'Raked Acoustic Risers, Upholstered Seating');
      registerRoom('av', 'AV & Lighting Control', 0, d / 2 - 2.3, 8, 4.5, '6 technicians', 'Sound Mixing Console, Lighting Rack, Projection');
      return;
    }

    if (b.archType === 'rotunda' || b.archType === 'dining' || b.archType === 'utilities' || b.category === 'hospitality') {
      const splitZ = -d * 0.08;
      box(interior, w - 1, wallH, 0.28, wallIn, 0, wallH / 2, splitZ);
      box(interior, w * 0.58, 1.0, 1.35, M.sandstone, 0, 0.5, splitZ + 1.5);
      for (const tx of [-w * 0.28, 0, w * 0.28]) {
        addDiningTable(interior, tx, d * 0.24, woodMat, fabricGold, sheetMat, tx !== 0);
      }
      for (const kx of [-w * 0.26, 0, w * 0.26]) {
        box(interior, 3.6, 0.92, 1.5, M.steel, kx, 0.46, -d * 0.3);
        box(interior, 3.4, 0.4, 1.3, darkMetal, kx, 2.35, -d * 0.3);
      }
      addRoomTag(interior, 'Central Kitchen & Prep', 0, 3.0, -d * 0.3);
      addRoomTag(interior, 'Dining & Servery', 0, 3.0, d * 0.24);

      registerRoom('kitchen', 'High-Capacity Central Kitchen', 0, -d * 0.3, w * 0.85, d * 0.42, '24 chefs', 'Steel Prep Islands, Exhaust Hoods, Cold Storage');
      registerRoom('dining', 'Public & Campus Dining Hall', 0, d * 0.24, w * 0.85, d * 0.44, '320 diners', 'Serving Counter, Round & Banquet Dining Tables');
      return;
    }

    // Standard 6-Room Modular Layout with Central Corridor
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
    const rw = w * 0.31;
    const rd = (d - corrW) / 2 - 0.6;

    if (b.category === 'residential') {
      for (const rx of [-w * 0.33, 0, w * 0.33]) {
        addBedSuite(interior, rx - 1.3, northZ, 0, woodMat, sheetMat, fabricTurq, pillowMat, lampGlow);
        addBedSuite(interior, rx + 1.3, northZ, 0, woodMat, sheetMat, fabricGold, pillowMat, lampGlow);
        box(interior, 1.4, 2.0, 0.55, woodMat, rx, 1.0, -d / 2 + 0.65);
      }
      addLoungeSet(interior, -w * 0.33, southZ, 0, fabricGreen, pillowMat, rugMat, woodMat);
      addDiningTable(interior, 0, southZ, woodMat, fabricGold, sheetMat, false);
      addDeskChair(interior, w * 0.33, southZ, 0, woodMat, darkMetal, screenMat);
      addIndoorPlant(interior, -w * 0.45, southZ + 1.4, potMat, leafMat);
      addIndoorPlant(interior, w * 0.45, southZ + 1.4, potMat, leafMat);

      addRoomTag(interior, `Suite ${fNum}A`, -w * 0.33, 3.0, northZ);
      addRoomTag(interior, `Suite ${fNum}B`, 0, 3.0, northZ);
      addRoomTag(interior, `Suite ${fNum}C`, w * 0.33, 3.0, northZ);
      addRoomTag(interior, 'Common Lounge', -w * 0.33, 3.0, southZ);
      addRoomTag(interior, 'Study & Dining', 0, 3.0, southZ);
      addRoomTag(interior, 'Supervisor Suite', w * 0.33, 3.0, southZ);

      registerRoom('suite-a', `Residential Suite ${fNum}A`, -w * 0.33, northZ, rw, rd, '2–4 residents', 'Twin Beds, Wardrobe, Bedside Lamps, En-suite');
      registerRoom('suite-b', `Residential Suite ${fNum}B`, 0, northZ, rw, rd, '2–4 residents', 'Twin Beds, Wardrobe, Study Desk, Lamps');
      registerRoom('suite-c', `Residential Suite ${fNum}C`, w * 0.33, northZ, rw, rd, '2–4 residents', 'Twin Beds, Wardrobe, Storage Lockers');
      registerRoom('lounge', 'Common Lounge', -w * 0.33, southZ, rw, rd, '14 residents', 'L-Shaped Sofa, Area Rug, Coffee Table');
      registerRoom('dining-study', 'Dining & Group Study', 0, southZ, rw, rd, '12 residents', 'Banquet Table, Study Seating');
      registerRoom('supervisor', 'Supervisor / Warden Room', w * 0.33, southZ, rw, rd, '2 staff', 'Workstation, Monitoring Desk, Records');
    } else if (b.category === 'administrative') {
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

      registerRoom('exec', 'Executive Office', -w * 0.33, northZ, rw, rd, '4 executives', 'Director Desk, Dual Monitors, Meeting Corner');
      registerRoom('boardroom', 'Governance Boardroom', 0, northZ, rw, rd, '16 members', 'Mahogany Board Table, Glass Wall, AV Display');
      registerRoom('accounts', 'Accounts & HR Wing', w * 0.33, northZ, rw, rd, '8 staff', 'Workstations, Financial Filing, Printers');
      registerRoom('visitor', 'Visitor Waiting Lounge', -w * 0.33, southZ, rw, rd, '12 guests', 'Sofa Lounge, Woven Rug, Indoor Plants');
      registerRoom('reception', 'Reception & Info Lobby', 0, southZ, rw, rd, '30 visitors', 'Sandstone Reception Desk, Guest Registration');
      registerRoom('it', 'IT & Digital Archives', w * 0.33, southZ, rw, rd, '6 engineers', 'Server Terminal, Document Archives');
    } else {
      for (const rx of [-w * 0.33, 0]) {
        box(interior, 3.4, 1.25, 0.12, boardMat, rx, 1.5, -d / 2 + 0.55);
        for (const dz of [-0.5, 1.1]) {
          addDeskChair(interior, rx - 1.1, northZ + dz, Math.PI, woodMat, darkMetal);
          addDeskChair(interior, rx + 1.1, northZ + dz, Math.PI, woodMat, darkMetal);
        }
      }
      box(interior, 3.8, 0.88, 1.25, darkMetal, w * 0.33, 0.44, northZ - 0.7);
      addDeskChair(interior, w * 0.33 - 1.05, northZ + 1.05, Math.PI, woodMat, darkMetal, screenMat);
      addDeskChair(interior, w * 0.33 + 1.05, northZ + 1.05, Math.PI, woodMat, darkMetal, screenMat);

      addBookcase(interior, -w * 0.33 - 1.2, southZ, Math.PI / 2, woodMat);
      addBookcase(interior, -w * 0.33 + 1.2, southZ, -Math.PI / 2, woodMat);
      addLoungeSet(interior, 0, southZ, 0, fabricGreen, pillowMat, rugMat, woodMat);
      addDeskChair(interior, w * 0.33, southZ, 0, woodMat, darkMetal, screenMat);
      addIndoorPlant(interior, -w * 0.45, southZ + 1.4, potMat, leafMat);
      addIndoorPlant(interior, w * 0.45, southZ + 1.4, potMat, leafMat);

      addRoomTag(interior, `Classroom ${fNum}01`, -w * 0.33, 3.0, northZ);
      addRoomTag(interior, `Lecture Hall ${fNum}02`, 0, 3.0, northZ);
      addRoomTag(interior, 'Science & Tech Lab', w * 0.33, 3.0, northZ);
      addRoomTag(interior, 'Library & Study', -w * 0.33, 3.0, southZ);
      addRoomTag(interior, 'Student Commons', 0, 3.0, southZ);
      addRoomTag(interior, 'Faculty Suite', w * 0.33, 3.0, southZ);

      registerRoom('cls1', `Classroom ${fNum}01`, -w * 0.33, northZ, rw, rd, '40 students', 'Smart Chalkboard, Student Desks, Acoustic Wall');
      registerRoom('cls2', `Lecture Hall ${fNum}02`, 0, northZ, rw, rd, '60 students', 'Presentation Board, Tiered Seating, Glass Corridor');
      registerRoom('lab', b.archType === 'science' ? 'Advanced Science Lab' : 'Computer & Tech Lab', w * 0.33, northZ, rw, rd, '30 students', 'Lab Workbenches, Workstation Monitors, Safety Kit');
      registerRoom('lib', 'Library & Resource Room', -w * 0.33, southZ, rw, rd, '36 readers', 'Dual Bookcase Stacks, Quiet Reading Zone');
      registerRoom('commons', 'Student Commons', 0, southZ, rw, rd, '24 students', 'Lounge Sofas, Study Tables, Indoor Plants');
      registerRoom('faculty', 'Faculty & Principal Suite', w * 0.33, southZ, rw, rd, '4 faculty', 'Faculty Desks, Workstation, Consultation Area');
    }
  });

  return { rooms, roomHitboxes };
}
