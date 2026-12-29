import * as THREE from 'three';

function makeCanvas(w, h, draw, srgb = true) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(canvas);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Converts a grayscale height canvas into a tangent-space normal map Texture.
 */
function heightToNormalTexture(w, h, drawHeight, strength = 2.4, repeatX = 1, repeatY = 1) {
  const hCanvas = document.createElement('canvas');
  hCanvas.width = w;
  hCanvas.height = h;
  const hCtx = hCanvas.getContext('2d');
  drawHeight(hCtx, w, h);
  const src = hCtx.getImageData(0, 0, w, h).data;

  const nCanvas = document.createElement('canvas');
  nCanvas.width = w;
  nCanvas.height = h;
  const nCtx = nCanvas.getContext('2d');
  const out = nCtx.createImageData(w, h);
  const dst = out.data;

  const sample = (x, y) => {
    const wx = ((x % w) + w) % w;
    const wy = ((y % h) + h) % h;
    return src[(wy * w + wx) * 4] / 255;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = (sample(x + 1, y) - sample(x - 1, y)) * strength;
      const dy = (sample(x, y + 1) - sample(x, y - 1)) * strength;
      const nx = -dx;
      const ny = -dy;
      const nz = 1.0;
      const len = Math.hypot(nx, ny, nz);
      const idx = (y * w + x) * 4;
      dst[idx] = Math.round(((nx / len) * 0.5 + 0.5) * 255);
      dst[idx + 1] = Math.round(((ny / len) * 0.5 + 0.5) * 255);
      dst[idx + 2] = Math.round(((nz / len) * 0.5 + 0.5) * 255);
      dst[idx + 3] = 255;
    }
  }
  nCtx.putImageData(out, 0, 0);
  const tex = new THREE.CanvasTexture(nCanvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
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

  // Studio Equirectangular Sky Dome with sun bloom halo
  const skyTex = track(
    makeCanvas(1024, 512, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      if (isNight) {
        g.addColorStop(0, '#030811');
        g.addColorStop(0.45, '#091827');
        g.addColorStop(0.68, '#132a36');
        g.addColorStop(1, '#091512');
      } else if (isGolden) {
        g.addColorStop(0, '#2e4c78');
        g.addColorStop(0.32, '#8b7280');
        g.addColorStop(0.54, '#ee9459');
        g.addColorStop(0.68, '#ffd48c');
        g.addColorStop(1, '#5e503d');
      } else {
        g.addColorStop(0, '#4482c2');
        g.addColorStop(0.34, '#88bee3');
        g.addColorStop(0.55, '#d8ecec');
        g.addColorStop(0.68, '#f4f6ee');
        g.addColorStop(1, '#5d7c5e');
      }
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      if (isNight) {
        for (let i = 0; i < 280; i++) {
          const sx = (Math.sin(i * 91.7) * 0.5 + 0.5) * w;
          const sy = (Math.cos(i * 47.3) * 0.5 + 0.5) * h * 0.54;
          const sr = (i % 3) * 0.5 + 0.55;
          ctx.fillStyle = `rgba(255,250,235,${0.32 + (i % 5) * 0.14})`;
          ctx.beginPath();
          ctx.arc(sx, sy, sr, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // Warm sun glow disc in sky for realistic PMREM reflection highlights
        const sunX = w * 0.25;
        const sunY = isGolden ? h * 0.5 : h * 0.3;
        const sg = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 160);
        sg.addColorStop(0, 'rgba(255,252,235,0.95)');
        sg.addColorStop(0.25, isGolden ? 'rgba(255,195,115,0.55)' : 'rgba(255,248,220,0.4)');
        sg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = sg;
        ctx.fillRect(0, 0, w, h);

        for (let i = 0; i < 24; i++) {
          const cx = (i * 173) % w;
          const cy = 90 + ((i * 59) % 160);
          const rx = 60 + (i % 4) * 35;
          const ry = 14 + (i % 3) * 7;
          const cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
          cg.addColorStop(0, isGolden ? 'rgba(255,222,175,0.38)' : 'rgba(255,255,255,0.38)');
          cg.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = cg;
          ctx.beginPath();
          ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    })
  );

  // Tangent-Space Uzbek Fired Brick Normal Map
  const brickNormalTex = track(
    heightToNormalTexture(
      256,
      256,
      (ctx, w, h) => {
        ctx.fillStyle = '#c8c8c8';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#505050';
        ctx.lineWidth = 3;
        const rowH = 24;
        for (let y = 0; y < h; y += rowH) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
          ctx.stroke();
          const off = (y / rowH) % 2 === 0 ? 0 : 24;
          for (let x = off; x < w; x += 48) {
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x, y + rowH);
            ctx.stroke();
          }
        }
      },
      2.6,
      4,
      2
    )
  );

  // Animated Rippling Water Normal Map
  const waterNormalTex = track(
    heightToNormalTexture(
      256,
      256,
      (ctx, w, h) => {
        ctx.fillStyle = '#808080';
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 90; i++) {
          const x = (Math.sin(i * 19.3) * 0.5 + 0.5) * w;
          const y = (Math.cos(i * 31.7) * 0.5 + 0.5) * h;
          const r = 14 + (i % 5) * 8;
          const rg = ctx.createRadialGradient(x, y, 1, x, y, r);
          rg.addColorStop(0, 'rgba(215,215,215,0.4)');
          rg.addColorStop(0.6, 'rgba(85,85,85,0.3)');
          rg.addColorStop(1, 'rgba(128,128,128,0)');
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      },
      2.2,
      4,
      4
    )
  );

  // Stone Plaza Normal Map
  const plazaNormalTex = track(
    heightToNormalTexture(
      256,
      256,
      (ctx, w, h) => {
        ctx.fillStyle = '#d0d0d0';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#5a5a5a';
        ctx.lineWidth = 3;
        for (let y = 0; y < h; y += 32) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
          ctx.stroke();
        }
        for (let x = 0; x < w; x += 32) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, h);
          ctx.stroke();
        }
      },
      2.2,
      5,
      5
    )
  );

  // Detailed Botanical Grass Turf
  const grassTex = track(
    makeCanvas(512, 512, (ctx, w, h) => {
      ctx.fillStyle = isNight ? '#1c3825' : isGolden ? '#4c793d' : '#538c44';
      ctx.fillRect(0, 0, w, h);
      let s = 107;
      const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
      for (let i = 0; i < 6500; i++) {
        const x = rnd() * w;
        const y = rnd() * h;
        const r = 1 + rnd() * 2.8;
        ctx.fillStyle =
          i % 3 === 0
            ? isNight ? 'rgba(42,78,52,0.45)' : 'rgba(116,174,82,0.36)'
            : i % 3 === 1
            ? isNight ? 'rgba(15,30,20,0.45)' : 'rgba(54,102,42,0.30)'
            : 'rgba(152,188,100,0.16)';
        ctx.fillRect(x, y, r, r * 1.5);
      }
    })
  );
  grassTex.wrapS = THREE.RepeatWrapping;
  grassTex.wrapT = THREE.RepeatWrapping;
  grassTex.repeat.set(16, 16);

  // Fine Asphalt Aggregate
  const asphaltTex = track(
    makeCanvas(256, 256, (ctx, w, h) => {
      ctx.fillStyle = isNight ? '#21262a' : '#383e42';
      ctx.fillRect(0, 0, w, h);
      let s = 41;
      const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
      for (let i = 0; i < 2400; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.14)';
        ctx.fillRect(rnd() * w, rnd() * h, 1.8, 1.8);
      }
    })
  );
  asphaltTex.wrapS = THREE.RepeatWrapping;
  asphaltTex.wrapT = THREE.RepeatWrapping;
  asphaltTex.repeat.set(10, 10);

  // Uzbek Ribbed Turquoise Glazed Melon Dome Texture
  const turquoiseDomeTex = track(
    makeCanvas(512, 256, (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#72e0ec');
      grad.addColorStop(0.45, '#25a3b8');
      grad.addColorStop(0.85, '#166d82');
      grad.addColorStop(1, '#13475e');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      const ribs = 28;
      const rw = w / ribs;
      for (let i = 0; i < ribs; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.14)' : 'rgba(10,38,54,0.18)';
        ctx.fillRect(i * rw, 0, rw * 0.5, h);
      }
      ctx.strokeStyle = 'rgba(210,250,255,0.22)';
      ctx.lineWidth = 1.5;
      for (let x = -h; x < w + h; x += 22) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + h, h);
        ctx.moveTo(x + h, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      ctx.fillStyle = '#e0b858';
      ctx.fillRect(0, h - 22, w, 9);
      ctx.fillStyle = '#19496b';
      ctx.fillRect(0, h - 13, w, 13);
    })
  );

  // Samarkand Cobalt & Turquoise Mosaic Tilework
  const mosaicTileTex = track(
    makeCanvas(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#143c5e';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#dfbe7e';
      ctx.lineWidth = 12;
      ctx.strokeRect(10, 10, w - 20, h - 20);
      const step = 64;
      for (let y = 32; y < h; y += step) {
        for (let x = 32; x < w; x += step) {
          ctx.strokeStyle = '#38bdd1';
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

  // High-Contrast Uzbek Brick & Pointed-Arch Facade Texture
  const facadeTex = track(
    makeCanvas(1024, 256, (ctx, w, h) => {
      ctx.fillStyle = '#e3c496';
      ctx.fillRect(0, 0, w, h);
      // Subtle brick course variation
      for (let y = 0; y < h; y += 16) {
        ctx.fillStyle = y % 32 === 0 ? 'rgba(182,138,88,0.12)' : 'rgba(255,244,224,0.08)';
        ctx.fillRect(0, y, w, 15);
      }
      ctx.fillStyle = '#c49963';
      ctx.fillRect(0, 0, w, 24);
      ctx.fillRect(0, h - 22, w, 22);
      ctx.fillStyle = '#218ba0';
      ctx.fillRect(0, 24, w, 7);

      const cols = 10;
      const cell = w / cols;
      for (let i = 0; i < cols; i++) {
        const cx = i * cell + cell / 2;
        const aw = cell * 0.62;
        const ah = 150;
        const top = 46;

        ctx.fillStyle = '#ba8e58';
        ctx.beginPath();
        ctx.roundRect(cx - aw / 2 - 7, top - 7, aw + 14, ah + 14, [aw / 2 + 7, aw / 2 + 7, 3, 3]);
        ctx.fill();

        ctx.fillStyle = '#185474';
        ctx.beginPath();
        ctx.roundRect(cx - aw / 2, top, aw, ah, [aw / 2, aw / 2, 2, 2]);
        ctx.fill();

        const winW = aw * 0.72;
        const winH = ah * 0.82;
        const winTop = top + 18;
        const g = ctx.createLinearGradient(0, winTop, 0, winTop + winH);
        if (isNight) {
          g.addColorStop(0, '#ffe29c');
          g.addColorStop(1, '#c9822c');
        } else if (isGolden) {
          g.addColorStop(0, '#ffdf9e');
          g.addColorStop(1, '#4c6d78');
        } else {
          g.addColorStop(0, '#1d3946');
          g.addColorStop(1, '#4a7786');
        }
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.roundRect(cx - winW / 2, winTop, winW, winH, [winW / 2, winW / 2, 2, 2]);
        ctx.fill();

        ctx.strokeStyle = 'rgba(244,228,196,0.84)';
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
      ctx.fillStyle = '#e7dbc2';
      ctx.fillRect(0, 0, w, h);
      const step = 64;
      for (let y = 0; y < h; y += step) {
        for (let x = 0; x < w; x += step) {
          ctx.fillStyle = (x / step + y / step) % 2 === 0 ? '#ede3cd' : '#ded0b4';
          ctx.fillRect(x, y, step, step);
          ctx.strokeStyle = 'rgba(150,120,82,0.34)';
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
      ctx.fillStyle = '#12294a';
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
    brickNormalTex,
    waterNormalTex,
    plazaNormalTex,
    grassTex,
    asphaltTex,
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
