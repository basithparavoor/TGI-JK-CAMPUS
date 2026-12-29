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
  ctx.fillStyle = 'rgba(11, 28, 21, 0.88)';
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(4, 4, 248, 48, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f6f0e0';
  ctx.font = '700 20px Manrope, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text.slice(0, 20), 128, 29);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  sp.position.set(x, y, z);
  sp.scale.set(5.4, 1.2, 1);
  parent.add(sp);
}

function addDeskChair(parent, x, z, rotY, woodMat, darkMat, screenMat = null) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  box(g, 1.35, 0.08, 0.72, woodMat, 0, 0.72, 0);
  box(g, 0.1, 0.7, 0.65, darkMat, -0.58, 0.35, 0);
  box(g, 0.1, 0.7, 0.65, darkMat, 0.58, 0.35, 0);
  // Chair
  box(g, 0.5, 0.08, 0.48, darkMat, 0, 0.44, 0.55);
  box(g, 0.5, 0.48, 0.08, darkMat, 0, 0.68, 0.76);
  if (screenMat) {
    box(g, 0.62, 0.38, 0.06, screenMat, 0, 0.98, -0.15);
  }
  parent.add(g);
}

function addBed(parent, x, z, rotY, woodMat, sheetMat, pillowMat) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  box(g, 1.3, 0.32, 2.2, woodMat, 0, 0.16, 0);
  box(g, 1.2, 0.18, 2.05, sheetMat, 0, 0.4, 0);
  box(g, 0.85, 0.12, 0.42, pillowMat, 0, 0.54, -0.72);
  box(g, 1.3, 0.78, 0.1, woodMat, 0, 0.39, -1.06);
  parent.add(g);
}

function addSofaSet(parent, x, z, rotY, fabricMat, woodMat) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  box(g, 2.4, 0.38, 0.9, fabricMat, 0, 0.19, 0);
  box(g, 2.4, 0.55, 0.22, fabricMat, 0, 0.52, -0.34);
  // Coffee table
  box(g, 1.3, 0.08, 0.75, woodMat, 0, 0.38, 1.05);
  parent.add(g);
}

function addDiningTable(parent, x, z, woodMat, seatMat, round = true) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  if (round) {
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.08, 18), woodMat);
    top.position.y = 0.74;
    g.add(top);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.22, 0.72, 10), woodMat);
    leg.position.y = 0.36;
    g.add(leg);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      box(g, 0.42, 0.44, 0.42, seatMat, Math.cos(a) * 1.15, 0.22, Math.sin(a) * 1.15);
    }
  } else {
    box(g, 2.2, 0.08, 1.0, woodMat, 0, 0.74, 0);
    for (const cx of [-0.65, 0.65]) {
      box(g, 0.42, 0.44, 0.42, seatMat, cx, 0.22, 0.8);
      box(g, 0.42, 0.44, 0.42, seatMat, cx, 0.22, -0.8);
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
 * Generates an interactive 3D architectural floor cutaway (walls, doors, corridor,
 * staircase, floor finish, and room-specific furniture + labels) inside building `b`.
 */
export function buildBuildingInterior(parent, b, floorNum, tex, M) {
  const g = new THREE.Group();
  g.position.set(Number(b.x) || 0, 0, Number(b.z) || 0);
  g.rotation.y = ((Number(b.rotDeg) || 0) * Math.PI) / 180;
  parent.add(g);

  const w = Math.max(10, Number(b.w) || 24);
  const d = Math.max(10, Number(b.d) || 18);
  const floorH = 3.2;
  const baseY = 0.6 + (floorNum - 1) * floorH;
  const wallH = 2.55;

  const interior = new THREE.Group();
  interior.position.y = baseY;
  g.add(interior);

  // Materials for interior furnishings
  const wallIn = new THREE.MeshStandardMaterial({ color: '#f5efe1', roughness: 0.78 });
  const wallTrim = M.sandstoneDark;
  const woodMat = new THREE.MeshStandardMaterial({ color: '#8f5d34', roughness: 0.55 });
  const darkMetal = new THREE.MeshStandardMaterial({ color: '#2b3337', roughness: 0.4, metalness: 0.5 });
  const fabricGreen = new THREE.MeshStandardMaterial({ color: '#2b6a4b', roughness: 0.85 });
  const fabricGold = new THREE.MeshStandardMaterial({ color: '#c49b4a', roughness: 0.75 });
  const sheetMat = new THREE.MeshStandardMaterial({ color: '#f7f3ea', roughness: 0.85 });
  const pillowMat = new THREE.MeshStandardMaterial({ color: '#d8b770', roughness: 0.8 });
  const boardMat = new THREE.MeshStandardMaterial({ color: '#1b4731', roughness: 0.6 });
  const screenMat = new THREE.MeshStandardMaterial({
    color: '#6ec0d6',
    emissive: new THREE.Color('#275f73'),
    emissiveIntensity: 0.45,
    roughness: 0.2,
  });

  const floorTex =
    b.archType === 'masjid' || b.archType === 'quran'
      ? tex.carpetTex
      : b.category === 'residential'
      ? tex.woodFloorTex
      : tex.tileFloorTex;

  const floorMat = new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.62, metalness: 0.04 });

  // Floor Slab
  box(interior, w - 0.6, 0.16, d - 0.6, floorMat, 0, 0.08, 0, false);

  // Cutaway Outer Perimeter Walls (with doorway gap on front)
  const wt = 0.36;
  const doorGap = 4.2;
  const sideW = (w - doorGap) / 2;
  box(interior, w, wallH, wt, wallIn, 0, wallH / 2, -d / 2 + wt / 2);
  box(interior, sideW, wallH, wt, wallIn, -w / 2 + sideW / 2, wallH / 2, d / 2 - wt / 2);
  box(interior, sideW, wallH, wt, wallIn, w / 2 - sideW / 2, wallH / 2, d / 2 - wt / 2);
  box(interior, wt, wallH, d, wallIn, -w / 2 + wt / 2, wallH / 2, 0);
  box(interior, wt, wallH, d, wallIn, w / 2 - wt / 2, wallH / 2, 0);
  // Gold section-cut top cap on outer walls
  box(interior, w + 0.1, 0.12, wt + 0.1, M.goldTrim, 0, wallH + 0.06, -d / 2 + wt / 2, false);
  box(interior, wt + 0.1, 0.12, d + 0.1, M.goldTrim, -w / 2 + wt / 2, wallH + 0.06, 0, false);
  box(interior, wt + 0.1, 0.12, d + 0.1, M.goldTrim, w / 2 - wt / 2, wallH + 0.06, 0, false);

  // Interior layout specialized by building archetype / category
  if (b.archType === 'masjid' || b.archType === 'quran') {
    // Open Grand Prayer Hall with columns, Mihrab, Minbar, Wudu & Study Corner
    const hw = Math.min(w, 30);
    const hd = Math.min(d, 26);
    // Decorative columns
    for (const cx of [-hw * 0.28, hw * 0.28]) {
      for (const cz of [-hd * 0.22, hd * 0.18]) {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, wallH, 12), M.ivory);
        col.position.set(cx, wallH / 2, cz);
        interior.add(col);
      }
    }
    // Mihrab niche on Qibla (-Z) wall
    box(interior, 3.6, wallH, 1.1, wallTrim, 0, wallH / 2, -d / 2 + 0.9);
    box(interior, 2.0, 2.1, 0.5, M.goldTrim, 0, 1.05, -d / 2 + 1.35);
    // Stepped Minbar pulpit
    for (let s = 0; s < 4; s++) {
      box(interior, 1.2, 0.35 + s * 0.32, 0.55, woodMat, 2.8, (0.35 + s * 0.32) / 2, -d / 2 + 1.2 + s * 0.5);
    }
    // Book racks along west wall & Wudu bench on east wall
    for (let r = -1; r <= 1; r++) {
      box(interior, 0.5, 1.7, 2.6, woodMat, -w / 2 + 1.2, 0.85, r * 3.5);
    }
    box(interior, 2.2, 0.55, hd * 0.5, M.ivory, w / 2 - 2.0, 0.28, 2);
    box(interior, 1.4, 0.18, hd * 0.45, M.water, w / 2 - 2.0, 0.58, 2, false);

    addRoomTag(interior, b.archType === 'masjid' ? 'Main Prayer Hall' : "Qur'an Hall", 0, 3.0, 0);
    addRoomTag(interior, 'Mihrab & Minbar', 0, 2.9, -d / 2 + 2.4);
    addRoomTag(interior, 'Islamic Library', -w / 2 + 3.4, 2.7, 0);
    addRoomTag(interior, 'Wudu & Ablution', w / 2 - 3.4, 2.7, 2);
    return g;
  }

  if (b.archType === 'auditorium') {
    // Stage + Projection Screen + Stepped Seating Rows + AV Booth
    box(interior, w * 0.58, 0.85, 6.2, woodMat, 0, 0.42, -d / 2 + 4.2);
    box(interior, w * 0.42, 2.1, 0.2, screenMat, 0, 1.9, -d / 2 + 1.2);
    box(interior, 1.0, 1.1, 0.7, woodMat, 0, 1.4, -d / 2 + 6.4); // Podium

    const rows = 5;
    for (let r = 0; r < rows; r++) {
      const rz = -d / 2 + 9.2 + r * 2.2;
      const ry = 0.2 + r * 0.25;
      box(interior, w * 0.72, ry, 1.8, M.ivory, 0, ry / 2, rz);
      for (let c = -3; c <= 3; c++) {
        if (c === 0) continue;
        box(interior, 1.6, 0.65, 0.7, fabricGreen, c * 2.4, ry + 0.35, rz);
      }
    }
    // AV Control room at rear
    box(interior, 6.5, wallH, 3.5, wallIn, 0, wallH / 2, d / 2 - 2.2);
    addRoomTag(interior, 'Convention Stage', 0, 3.1, -d / 2 + 4.2);
    addRoomTag(interior, 'Auditorium Seating', 0, 3.0, 2);
    addRoomTag(interior, 'AV Control Room', 0, 3.0, d / 2 - 2.2);
    return g;
  }

  if (b.archType === 'rotunda' || b.archType === 'dining' || b.category === 'hospitality') {
    // Food Court / Dining Hall + Central Kitchen Prep Zone
    const splitZ = -d * 0.1;
    box(interior, w - 1, wallH, 0.25, wallIn, 0, wallH / 2, splitZ);
    // Serving counter
    box(interior, w * 0.55, 0.95, 1.3, M.sandstone, 0, 0.48, splitZ + 1.4);
    // Dining tables in front half
    for (const tx of [-w * 0.28, 0, w * 0.28]) {
      for (const tz of [d * 0.16, d * 0.34]) {
        addDiningTable(interior, tx, tz, woodMat, fabricGold, tx !== 0);
      }
    }
    // Kitchen prep islands & cold storage in rear half
    for (const kx of [-w * 0.25, 0, w * 0.25]) {
      box(interior, 3.4, 0.9, 1.4, M.steel, kx, 0.45, -d * 0.3);
    }
    addRoomTag(interior, 'Dining Hall', 0, 3.0, d * 0.25);
    addRoomTag(interior, 'Kitchen & Prep', 0, 3.0, -d * 0.3);
    return g;
  }

  // Standard Modular Multi-Room Layout with Central Corridor (Academic, Residential, Administrative)
  const corrW = 2.6;
  // Corridor partition walls with doorway openings
  for (const side of [-1, 1]) {
    const cz = side * (corrW / 2);
    const segLen = (w - 4.5) / 3;
    for (let i = -1; i <= 1; i++) {
      box(interior, segLen * 0.72, wallH, 0.2, wallIn, i * (w / 3), wallH / 2, cz);
    }
  }
  // Cross dividers creating 3 rooms on North (-Z) and 3 rooms on South (+Z)
  for (const dx of [-w * 0.17, w * 0.17]) {
    box(interior, 0.2, wallH, (d - corrW) / 2 - 0.3, wallIn, dx, wallH / 2, -(d + corrW) / 4);
    box(interior, 0.2, wallH, (d - corrW) / 2 - 0.3, wallIn, dx, wallH / 2, (d + corrW) / 4);
  }
  // Staircase core in West corridor end
  addStaircase(interior, -w / 2 + 2.4, 0, 1.9, corrW - 0.3, woodMat, M.bronze);

  const northZ = -(d + corrW) / 4;
  const southZ = (d + corrW) / 4;

  if (b.category === 'residential') {
    // Student Dormitory / Guest Suites + Study & Common Lounge
    for (const rx of [-w * 0.33, 0, w * 0.33]) {
      addBed(interior, rx - 1.3, northZ, 0, woodMat, sheetMat, pillowMat);
      addBed(interior, rx + 1.3, northZ, 0, woodMat, sheetMat, pillowMat);
      addDeskChair(interior, rx, northZ + 1.6, Math.PI, woodMat, darkMetal);
    }
    addSofaSet(interior, -w * 0.33, southZ - 0.6, 0, fabricGreen, woodMat);
    addDiningTable(interior, 0, southZ, woodMat, fabricGold, false);
    addDeskChair(interior, w * 0.33, southZ, 0, woodMat, darkMetal, screenMat);

    addRoomTag(interior, `Suite ${floorNum}A`, -w * 0.33, 2.9, northZ);
    addRoomTag(interior, `Suite ${floorNum}B`, 0, 2.9, northZ);
    addRoomTag(interior, `Suite ${floorNum}C`, w * 0.33, 2.9, northZ);
    addRoomTag(interior, 'Common Lounge', -w * 0.33, 2.9, southZ);
    addRoomTag(interior, 'Study & Dining', 0, 2.9, southZ);
    addRoomTag(interior, 'Supervisor Room', w * 0.33, 2.9, southZ);
  } else if (b.category === 'administrative') {
    // Executive Office, Boardroom, Reception & IT Workstations
    // Boardroom in center north
    box(interior, 4.6, 0.1, 1.8, woodMat, 0, 0.74, northZ);
    for (const cx of [-1.5, 0, 1.5]) {
      box(interior, 0.5, 0.55, 0.5, darkMetal, cx, 0.45, northZ - 1.2);
      box(interior, 0.5, 0.55, 0.5, darkMetal, cx, 0.45, northZ + 1.2);
    }
    addDeskChair(interior, -w * 0.33, northZ, 0, woodMat, darkMetal, screenMat);
    addDeskChair(interior, w * 0.33, northZ, 0, woodMat, darkMetal, screenMat);
    // Reception & Waiting Lounge on south
    box(interior, 3.2, 1.05, 0.85, M.sandstone, 0, 0.52, southZ);
    addSofaSet(interior, -w * 0.33, southZ - 0.5, 0, fabricGold, woodMat);
    addDeskChair(interior, w * 0.33, southZ, Math.PI, woodMat, darkMetal, screenMat);

    addRoomTag(interior, 'Director Office', -w * 0.33, 2.9, northZ);
    addRoomTag(interior, 'Boardroom', 0, 2.9, northZ);
    addRoomTag(interior, 'Accounts & HR', w * 0.33, 2.9, northZ);
    addRoomTag(interior, 'Waiting Lounge', -w * 0.33, 2.9, southZ);
    addRoomTag(interior, 'Reception Lobby', 0, 2.9, southZ);
    addRoomTag(interior, 'IT & Records', w * 0.33, 2.9, southZ);
  } else {
    // Academic / School / College / Lab / Library layout
    // Classrooms on North side with chalkboards & desk rows
    for (const rx of [-w * 0.33, 0]) {
      box(interior, 3.2, 1.2, 0.12, boardMat, rx, 1.5, -d / 2 + 0.55);
      for (const dz of [-0.6, 1.0]) {
        addDeskChair(interior, rx - 1.1, northZ + dz, Math.PI, woodMat, darkMetal);
        addDeskChair(interior, rx + 1.1, northZ + dz, Math.PI, woodMat, darkMetal);
      }
    }
    // Science / Computer Lab on North-East
    box(interior, 3.6, 0.85, 1.2, darkMetal, w * 0.33, 0.42, northZ - 0.6);
    addDeskChair(interior, w * 0.33 - 1.0, northZ + 1.1, Math.PI, woodMat, darkMetal, screenMat);
    addDeskChair(interior, w * 0.33 + 1.0, northZ + 1.1, Math.PI, woodMat, darkMetal, screenMat);

    // Library bookshelves on South-West, Faculty office on South-East, Lobby center
    for (const bx of [-0.9, 0.9]) {
      box(interior, 0.55, 1.85, 2.6, woodMat, -w * 0.33 + bx, 0.92, southZ);
    }
    addSofaSet(interior, 0, southZ - 0.5, 0, fabricGreen, woodMat);
    addDeskChair(interior, w * 0.33, southZ, 0, woodMat, darkMetal, screenMat);

    addRoomTag(interior, `Classroom ${floorNum}01`, -w * 0.33, 2.9, northZ);
    addRoomTag(interior, `Lecture Hall ${floorNum}02`, 0, 2.9, northZ);
    addRoomTag(interior, b.archType === 'science' ? 'Science Lab' : 'Computer Lab', w * 0.33, 2.9, northZ);
    addRoomTag(interior, 'Library & Study', -w * 0.33, 2.9, southZ);
    addRoomTag(interior, 'Student Commons', 0, 2.9, southZ);
    addRoomTag(interior, 'Faculty Office', w * 0.33, 2.9, southZ);
  }

  return g;
}
