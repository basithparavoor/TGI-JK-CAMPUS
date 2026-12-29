import * as THREE from 'three';

function makeCanvas(w, h, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function makeDataCanvas(w, h, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  return tex;
}

export function createCampusTextures(lighting = 'day') {
  const isNight = lighting === 'night';
  const isGolden = lighting === 'golden';
  const textures = [];
  const track = (t) => {
    textures.push(t);
    return t;
  };

  // Sky Dome
  const skyTex = track(
    makeCanvas(1024, 512, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      if (isNight) {
        g.addColorStop(0, '#040b14');
        g.addColorStop(0.45, '#0b1c2c');
        g.addColorStop(0.68, '#17303c');
        g.addColorStop(1, '#0b1815');
      } else if (isGolden) {
        g.addColorStop(0, '#3a5780');
        g.addColorStop(0.32, '#8b7986');
        g.addColorStop(0.54, '#ee9b63');
        g.addColorStop(0.68, '#ffd491');
        g.addColorStop(1, '#6a5b46');
      } else {
        g.addColorStop(0, '#5a94c9');
        g.addColorStop(0.36, '#96c7e6');
        g.addColorStop(0.56, '#d9ecec');
        g.addColorStop(0.7, '#eef2ea');
        g.addColorStop(1, '#6b876a');
      }
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      if (isNight) {
        for (let i = 0; i < 240; i++) {
          const sx = (Math.sin(i * 91.7) * 0.5 + 0.5) * w;
          const sy = (Math.cos(i * 47.3) * 0.5 + 0.5) * h * 0.55;
          const sr = (i % 3) * 0.55 + 0.6;
          ctx.fillStyle = `rgba(255,250,235,${0.35 + (i % 5) * 0.14})`;
          ctx.beginPath();
          ctx.arc(sx, sy, sr, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        for (let i = 0; i < 22; i++) {
          const cx = (i * 173) % w;
          const cy = 95 + ((i * 59) % 155);
          const rx = 55 + (i % 4) * 35;
          const ry = 14 + (i % 3) * 7;
          const cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
          cg.addColorStop(0, isGolden ? 'rgba(255,222,175,0.4)' : 'rgba(255,255,255,0.42)');
          cg.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = cg;
          ctx.beginPath();
          ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    })
  );

  // Lush Grass Turf
  const grassTex = track(
    makeCanvas(512, 512, (ctx, w, h) => {
      ctx.fillStyle = isNight ? '#1e3a27' : isGolden ? '#527e42' : '#5b9249';
      ctx.fillRect(0, 0, w, h);
      let s = 99;
      const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
      for (let i = 0; i < 3800; i++) {
        const x = rnd() * w;
        const y = rnd() * h;
        const r = 1 + rnd() * 3.5;
        ctx.fillStyle =
          i % 3 === 0
            ? isNight ? 'rgba(42,78,52,0.45)' : 'rgba(116,174,84,0.34)'
            : isNight ? 'rgba(18,36,24,0.45)' : 'rgba(58,108,48,0.28)';
        ctx.fillRect(x, y, r, r * 1.4);
      }
    })
  );
  grassTex.wrapS = THREE.RepeatWrapping;
  grassTex.wrapT = THREE.RepeatWrapping;
  grassTex.repeat.set(14, 14);

  // Asphalt Grain
  const asphaltTex = track(
    makeCanvas(256, 256, (ctx, w, h) => {
      ctx.fillStyle = isNight ? '#21262a' : '#3a4044';
      ctx.fillRect(0, 0, w, h);
      let s = 41;
      const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
      for (let i = 0; i < 1800; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.12)';
        ctx.fillRect(rnd() * w, rnd() * h, 2, 2);
      }
    })
  );
  asphaltTex.wrapS = THREE.RepeatWrapping;
  asphaltTex.wrapT = THREE.RepeatWrapping;
  asphaltTex.repeat.set(10, 10);

  // Uzbek Brick & Masonry Bump Map
  const stoneBumpTex = track(
    makeDataCanvas(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#828282';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#525252';
      ctx.lineWidth = 2;
      const rowH = 24;
      for (let y = 0; y < h; y += rowH) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
        const offset = (y / rowH) % 2 === 0 ? 0 : 24;
        for (let x = offset; x < w; x += 48) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x, y + rowH);
          ctx.stroke();
        }
      }
    })
  );
  stoneBumpTex.wrapS = THREE.RepeatWrapping;
  stoneBumpTex.wrapT = THREE.RepeatWrapping;
  stoneBumpTex.repeat.set(4, 2);

  // Traditional Uzbek Ribbed Turquoise Glazed Dome Texture (Samarkand style)
  const turquoiseDomeTex = track(
    makeCanvas(512, 256, (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#62d4e2');
      grad.addColorStop(0.45, '#259eb3');
      grad.addColorStop(0.85, '#176e84');
      grad.addColorStop(1, '#144c63');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Vertical fluted ribs
      const ribs = 24;
      const rw = w / ribs;
      for (let i = 0; i < ribs; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(10,38,54,0.16)';
        ctx.fillRect(i * rw, 0, rw * 0.5, h);
      }
      // Subtle turquoise diamond tile mesh
      ctx.strokeStyle = 'rgba(202,248,255,0.22)';
      ctx.lineWidth = 1.5;
      for (let x = -h; x < w + h; x += 24) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + h, h);
        ctx.moveTo(x + h, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      // Gold geometric band near base
      ctx.fillStyle = '#d7af53';
      ctx.fillRect(0, h - 24, w, 10);
      ctx.fillStyle = '#1b4a6e';
      ctx.fillRect(0, h - 14, w, 14);
    })
  );

  // Samarkand Cobalt & Turquoise Mosaic Tilework for Pishtaq Iwan Portals & Minaret Bands
  const mosaicTileTex = track(
    makeCanvas(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#164266';
      ctx.fillRect(0, 0, w, h);
      // Outer gold/sandstone border
      ctx.strokeStyle = '#dfbe7e';
      ctx.lineWidth = 10;
      ctx.strokeRect(8, 8, w - 16, h - 16);
      // Turquoise geometric octagram pattern
      const step = 64;
      for (let y = 32; y < h; y += step) {
        for (let x = 32; x < w; x += step) {
          ctx.strokeStyle = '#33b3c7';
          ctx.lineWidth = 3;
          ctx.strokeRect(x - 18, y - 18, 36, 36);
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(Math.PI / 4);
          ctx.strokeStyle = '#f2d38b';
          ctx.strokeRect(-16, -16, 32, 32);
          ctx.restore();
          ctx.fillStyle = '#299db0';
          ctx.beginPath();
          ctx.arc(x, y, 7, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    })
  );
  mosaicTileTex.wrapS = THREE.RepeatWrapping;
  mosaicTileTex.wrapT = THREE.RepeatWrapping;

  // Traditional Uzbek Brick & Pointed-Arch Madrasa Facade
  const facadeTex = track(
    makeCanvas(1024, 256, (ctx, w, h) => {
      // Warm buff Uzbekistan fired brick base
      ctx.fillStyle = '#e5c99e';
      ctx.fillRect(0, 0, w, h);
      // Horizontal brick bandings
      ctx.fillStyle = '#c89f69';
      ctx.fillRect(0, 0, w, 24);
      ctx.fillRect(0, h - 22, w, 22);
      // Turquoise tile frieze accent line
      ctx.fillStyle = '#238ba0';
      ctx.fillRect(0, 24, w, 7);

      const cols = 10;
      const cell = w / cols;
      for (let i = 0; i < cols; i++) {
        const cx = i * cell + cell / 2;
        const aw = cell * 0.62;
        const ah = 148;
        const top = 46;

        // Recessed brick iwan frame
        ctx.fillStyle = '#cca26c';
        ctx.beginPath();
        ctx.roundRect(cx - aw / 2 - 6, top - 6, aw + 12, ah + 12, [aw / 2 + 6, aw / 2 + 6, 3, 3]);
        ctx.fill();

        // Turquoise/cobalt tile spandrel arch header
        ctx.fillStyle = '#1b5878';
        ctx.beginPath();
        ctx.roundRect(cx - aw / 2, top, aw, ah, [aw / 2, aw / 2, 2, 2]);
        ctx.fill();

        // Glazed arch window inside
        const winW = aw * 0.72;
        const winH = ah * 0.82;
        const winTop = top + 18;
        const g = ctx.createLinearGradient(0, winTop, 0, winTop + winH);
        if (isNight) {
          g.addColorStop(0, '#ffe29c');
          g.addColorStop(1, '#c9822c');
        } else if (isGolden) {
          g.addColorStop(0, '#ffdf9e');
          g.addColorStop(1, '#557882');
        } else {
          g.addColorStop(0, '#23424f');
          g.addColorStop(1, '#4f7a88');
        }
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.roundRect(cx - winW / 2, winTop, winW, winH, [winW / 2, winW / 2, 2, 2]);
        ctx.fill();

        // Lattice wooden panjara mullions
        ctx.strokeStyle = 'rgba(244,228,196,0.78)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx, winTop + 6);
        ctx.lineTo(cx, winTop + winH);
        ctx.moveTo(cx - winW / 2, winTop + winH * 0.45);
        ctx.lineTo(cx + winW / 2, winTop + winH * 0.45);
        ctx.moveTo(cx - winW / 2, winTop + winH * 0.72);
        ctx.lineTo(cx + winW / 2, winTop + winH * 0.72);
        ctx.stroke();
      }
    })
  );
  facadeTex.wrapS = THREE.RepeatWrapping;
  facadeTex.wrapT = THREE.RepeatWrapping;

  const pitchTex = track(
    makeCanvas(1024, 512, (ctx, w, h) => {
      const stripes = 16;
      const sw = w / stripes;
      for (let i = 0; i < stripes; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#3a8635' : '#479a41';
        ctx.fillRect(i * sw, 0, sw + 1, h);
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.95)';
      ctx.lineWidth = 4;
      const m = 28;
      ctx.strokeRect(m, m, w - m * 2, h - m * 2);
      ctx.beginPath();
      ctx.moveTo(w / 2, m);
      ctx.lineTo(w / 2, h - m);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 62, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 5, 0, Math.PI * 2);
      ctx.fill();
      const pbW = 135;
      const pbH = 260;
      const gbW = 50;
      const gbH = 126;
      ctx.strokeRect(m, (h - pbH) / 2, pbW, pbH);
      ctx.strokeRect(m, (h - gbH) / 2, gbW, gbH);
      ctx.strokeRect(w - m - pbW, (h - pbH) / 2, pbW, pbH);
      ctx.strokeRect(w - m - gbW, (h - gbH) / 2, gbW, gbH);
      ctx.beginPath();
      ctx.arc(m + 96, h / 2, 52, -0.65, 0.65);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(w - m - 96, h / 2, 52, Math.PI - 0.65, Math.PI + 0.65);
      ctx.stroke();
    })
  );

  const courtTex = track(
    makeCanvas(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#bc5c49';
      ctx.fillRect(0, 0, w, h);
      const pad = 42;
      ctx.fillStyle = '#2a7d59';
      ctx.fillRect(pad, pad, w - pad * 2, h - pad * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.94)';
      ctx.lineWidth = 4;
      ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
      ctx.strokeRect(pad + 34, pad, w - (pad + 34) * 2, h - pad * 2);
      ctx.beginPath();
      ctx.moveTo(pad, h / 2);
      ctx.lineTo(w - pad, h / 2);
      ctx.moveTo(pad + 34, h * 0.28);
      ctx.lineTo(w - pad - 34, h * 0.28);
      ctx.moveTo(pad + 34, h * 0.72);
      ctx.lineTo(w - pad - 34, h * 0.72);
      ctx.moveTo(w / 2, h * 0.28);
      ctx.lineTo(w / 2, h * 0.72);
      ctx.stroke();
    })
  );

  const plazaTex = track(
    makeCanvas(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#e8dcc3';
      ctx.fillRect(0, 0, w, h);
      const step = 64;
      for (let y = 0; y < h; y += step) {
        for (let x = 0; x < w; x += step) {
          ctx.fillStyle = (x / step + y / step) % 2 === 0 ? '#eee4cf' : '#dfd1b6';
          ctx.fillRect(x, y, step, step);
          ctx.strokeStyle = 'rgba(155,126,86,0.34)';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(x, y, step, step);
        }
      }
    })
  );
  plazaTex.wrapS = THREE.RepeatWrapping;
  plazaTex.wrapT = THREE.RepeatWrapping;
  plazaTex.repeat.set(5, 5);

  const solarTex = track(
    makeCanvas(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#142b4d';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#84b7f0';
      ctx.lineWidth = 2;
      for (let x = 0; x <= w; x += 32) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y <= h; y += 32) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
    })
  );

  const wallPanelTex = track(
    makeCanvas(512, 128, (ctx, w, h) => {
      ctx.fillStyle = '#dfc396';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#c59d65';
      ctx.fillRect(0, 0, w, 14);
      ctx.fillRect(0, h - 12, w, 12);
      for (let i = 0; i < 8; i++) {
        const cx = i * 64 + 32;
        ctx.fillStyle = '#b9905a';
        ctx.beginPath();
        ctx.roundRect(cx - 21, 24, 42, 78, [21, 21, 2, 2]);
        ctx.fill();
        ctx.fillStyle = '#d6b482';
        ctx.beginPath();
        ctx.roundRect(cx - 16, 30, 32, 68, [16, 16, 2, 2]);
        ctx.fill();
        ctx.fillStyle = '#237f94';
        ctx.fillRect(cx - 8, 36, 16, 6);
      }
    })
  );
  wallPanelTex.wrapS = THREE.RepeatWrapping;

  const tileFloorTex = track(
    makeCanvas(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#ece5d6';
      ctx.fillRect(0, 0, w, h);
      const s = 64;
      for (let y = 0; y < h; y += s) {
        for (let x = 0; x < w; x += s) {
          ctx.fillStyle = (x / s + y / s) % 2 === 0 ? '#f4efe2' : '#e4dccb';
          ctx.fillRect(x, y, s, s);
          ctx.strokeStyle = 'rgba(155,140,115,0.28)';
          ctx.strokeRect(x, y, s, s);
        }
      }
    })
  );
  tileFloorTex.wrapS = THREE.RepeatWrapping;
  tileFloorTex.wrapT = THREE.RepeatWrapping;
  tileFloorTex.repeat.set(4, 4);

  const woodFloorTex = track(
    makeCanvas(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#b98d5c';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 32) {
        ctx.fillStyle = (y / 32) % 2 === 0 ? '#c49866' : '#b28452';
        ctx.fillRect(0, y, w, 31);
        ctx.fillStyle = 'rgba(85,52,22,0.24)';
        ctx.fillRect(0, y + 30, w, 2);
      }
    })
  );
  woodFloorTex.wrapS = THREE.RepeatWrapping;
  woodFloorTex.wrapT = THREE.RepeatWrapping;
  woodFloorTex.repeat.set(3, 3);

  const carpetTex = track(
    makeCanvas(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#185a47';
      ctx.fillRect(0, 0, w, h);
      const rows = 6;
      const rh = h / rows;
      for (let r = 0; r < rows; r++) {
        const y = r * rh;
        ctx.fillStyle = r % 2 === 0 ? '#1b6754' : '#155444';
        ctx.fillRect(0, y, w, rh);
        ctx.fillStyle = '#d8b45c';
        ctx.fillRect(0, y, w, 4);
        for (let x = 0; x < w; x += 64) {
          ctx.strokeStyle = 'rgba(232,199,115,0.48)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(x + 8, y + 12, 48, rh - 18, [24, 24, 2, 2]);
          ctx.stroke();
        }
      }
    })
  );
  carpetTex.wrapS = THREE.RepeatWrapping;
  carpetTex.wrapT = THREE.RepeatWrapping;
  carpetTex.repeat.set(2, 2);

  const gateSignTex = track(
    makeCanvas(512, 128, (ctx, w, h) => {
      ctx.fillStyle = '#143c54';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#dfbe72';
      ctx.lineWidth = 4;
      ctx.strokeRect(6, 6, w - 12, h - 12);
      ctx.fillStyle = '#f8e9c1';
      ctx.textAlign = 'center';
      ctx.font = 'bold 34px Georgia, serif';
      ctx.fillText('THAIBA GARDEN', w / 2, 56);
      ctx.fillStyle = '#62d0e0';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText('JHARKHAND STATE CENTRAL CAMPUS', w / 2, 92);
    })
  );

  return {
    skyTex,
    grassTex,
    asphaltTex,
    stoneBumpTex,
    turquoiseDomeTex,
    mosaicTileTex,
    pitchTex,
    courtTex,
    plazaTex,
    facadeTex,
    solarTex,
    wallPanelTex,
    tileFloorTex,
    woodFloorTex,
    carpetTex,
    gateSignTex,
    disposeAll: () => textures.forEach((t) => t.dispose()),
  };
}
