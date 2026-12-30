import * as THREE from 'three';

function makeCanvas(w, h, draw, linear = false) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = linear ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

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

  const sample = (x, y) => src[((((y % h) + h) % h) * w + (((x % w) + w) % w)) * 4] / 255;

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

  // Studio Sky Dome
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
        const sunX = w * 0.24;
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

  // Tangent-Space Sandstone Masonry Normal Map
  const stoneNormalTex = track(
    heightToNormalTexture(
      256,
      256,
      (ctx, w, h) => {
        ctx.fillStyle = '#c8c8c8';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#525252';
        ctx.lineWidth = 3;
        const rowH = 32;
        for (let y = 0; y < h; y += rowH) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
          ctx.stroke();
          const off = (y / rowH) % 2 === 0 ? 0 : 32;
          for (let x = off; x < w; x += 64) {
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x, y + rowH);
            ctx.stroke();
          }
        }
      },
      2.4,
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
          rg.addColorStop(0, 'rgba(215,215,215,0.42)');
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
      2.0,
      5,
      5
    )
  );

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
      ctx.fillStyle = '#bc5d4a';
      ctx.fillRect(0, 0, w, h);
      const pad = 42;
      ctx.fillStyle = '#2b7d58';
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
      ctx.fillStyle = '#eee3cd';
      ctx.fillRect(0, 0, w, h);
      const step = 64;
      for (let y = 0; y < h; y += step) {
        for (let x = 0; x < w; x += step) {
          ctx.fillStyle = (x / step + y / step) % 2 === 0 ? '#f3ead7' : '#e6dac0';
          ctx.fillRect(x, y, step, step);
          ctx.strokeStyle = 'rgba(170,145,105,0.34)';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(x, y, step, step);
          ctx.strokeStyle = 'rgba(195,170,124,0.22)';
          ctx.strokeRect(x + 8, y + 8, step - 16, step - 16);
        }
      }
    })
  );
  plazaTex.wrapS = THREE.RepeatWrapping;
  plazaTex.wrapT = THREE.RepeatWrapping;
  plazaTex.repeat.set(5, 5);

  const facadeTex = track(
    makeCanvas(1024, 256, (ctx, w, h) => {
      ctx.fillStyle = '#f5ebd6';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#ddc08f';
      ctx.fillRect(0, 0, w, 24);
      ctx.fillRect(0, h - 22, w, 22);
      ctx.strokeStyle = 'rgba(190,162,118,0.28)';
      ctx.lineWidth = 1.5;
      for (let y = 48; y < h - 24; y += 36) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      const cols = 12;
      const cell = w / cols;
      for (let i = 0; i < cols; i++) {
        const cx = i * cell + cell / 2;
        const ww = cell * 0.56;
        const wh = 136;
        const top = 50;
        ctx.fillStyle = '#d3b079';
        ctx.beginPath();
        ctx.roundRect(cx - ww / 2 - 6, top - 7, ww + 12, wh + 14, [ww / 2 + 6, ww / 2 + 6, 4, 4]);
        ctx.fill();

        const g = ctx.createLinearGradient(0, top, 0, top + wh);
        if (isNight) {
          g.addColorStop(0, '#ffe19a');
          g.addColorStop(1, '#c98632');
        } else if (isGolden) {
          g.addColorStop(0, '#ffe1a3');
          g.addColorStop(1, '#587e8c');
        } else {
          g.addColorStop(0, '#274857');
          g.addColorStop(1, '#6393a3');
        }
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.roundRect(cx - ww / 2, top, ww, wh, [ww / 2, ww / 2, 2, 2]);
        ctx.fill();

        ctx.strokeStyle = 'rgba(246,236,214,0.82)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx, top + 6);
        ctx.lineTo(cx, top + wh);
        ctx.moveTo(cx - ww / 2, top + wh * 0.45);
        ctx.lineTo(cx + ww / 2, top + wh * 0.45);
        ctx.moveTo(cx - ww / 2, top + wh * 0.72);
        ctx.lineTo(cx + ww / 2, top + wh * 0.72);
        ctx.stroke();

        ctx.fillStyle = '#6f5638';
        ctx.fillRect(cx - ww / 2 - 4, top + wh + 2, ww + 8, 6);
      }
    })
  );
  facadeTex.wrapS = THREE.RepeatWrapping;
  facadeTex.wrapT = THREE.RepeatWrapping;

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

  const domeTex = track(
    makeCanvas(512, 256, (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#fce494');
      grad.addColorStop(0.5, '#d7aa44');
      grad.addColorStop(1, '#9c7120');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(255,248,214,0.48)';
      ctx.lineWidth = 2;
      const step = 28;
      for (let x = -h; x < w + h; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + h, h);
        ctx.moveTo(x + h, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
    })
  );

  const wallPanelTex = track(
    makeCanvas(512, 128, (ctx, w, h) => {
      ctx.fillStyle = '#e8d0a4';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#cfa972';
      ctx.fillRect(0, 0, w, 14);
      ctx.fillRect(0, h - 12, w, 12);
      for (let i = 0; i < 8; i++) {
        const cx = i * 64 + 32;
        ctx.fillStyle = '#c49d64';
        ctx.beginPath();
        ctx.roundRect(cx - 21, 24, 42, 78, [21, 21, 2, 2]);
        ctx.fill();
        ctx.fillStyle = '#dfc191';
        ctx.beginPath();
        ctx.roundRect(cx - 16, 30, 32, 68, [16, 16, 2, 2]);
        ctx.fill();
        ctx.strokeStyle = 'rgba(130, 96, 52, 0.35)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(cx, 38);
        ctx.lineTo(cx + 10, 62);
        ctx.lineTo(cx, 86);
        ctx.lineTo(cx - 10, 62);
        ctx.closePath();
        ctx.stroke();
      }
    })
  );
  wallPanelTex.wrapS = THREE.RepeatWrapping;

  // PBR Linear Roughness Maps for physically accurate sky/sun speculars
  const facadeRoughnessTex = track(
    makeCanvas(
      1024,
      256,
      (ctx, w, h) => {
        ctx.fillStyle = '#d4d4d4'; // Matte sandstone (~0.83)
        ctx.fillRect(0, 0, w, h);
        const cols = 12;
        const cell = w / cols;
        for (let i = 0; i < cols; i++) {
          const cx = i * cell + cell / 2;
          const ww = cell * 0.56;
          const wh = 136;
          const top = 50;
          ctx.fillStyle = '#141414'; // Glossy reflective glass (~0.08)
          ctx.beginPath();
          ctx.roundRect(cx - ww / 2, top, ww, wh, [ww / 2, ww / 2, 2, 2]);
          ctx.fill();
          ctx.strokeStyle = '#9a9a9a'; // Mullions
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(cx, top + 6);
          ctx.lineTo(cx, top + wh);
          ctx.moveTo(cx - ww / 2, top + wh * 0.45);
          ctx.lineTo(cx + ww / 2, top + wh * 0.45);
          ctx.stroke();
        }
      },
      true
    )
  );
  facadeRoughnessTex.wrapS = THREE.RepeatWrapping;
  facadeRoughnessTex.wrapT = THREE.RepeatWrapping;

  const plazaRoughnessTex = track(
    makeCanvas(
      512,
      512,
      (ctx, w, h) => {
        const step = 64;
        for (let y = 0; y < h; y += step) {
          for (let x = 0; x < w; x += step) {
            // Alternating honed stone & polished marble tile sheen
            ctx.fillStyle = (x / step + y / step) % 2 === 0 ? '#4a4a4a' : '#747474';
            ctx.fillRect(x, y, step, step);
            ctx.strokeStyle = '#e0e0e0'; // Rough matte grout
            ctx.lineWidth = 3;
            ctx.strokeRect(x, y, step, step);
          }
        }
      },
      true
    )
  );
  plazaRoughnessTex.wrapS = THREE.RepeatWrapping;
  plazaRoughnessTex.wrapT = THREE.RepeatWrapping;
  plazaRoughnessTex.repeat.set(5, 5);

  const stoneRoughnessTex = track(
    makeCanvas(
      256,
      256,
      (ctx, w, h) => {
        ctx.fillStyle = '#c4c4c4';
        ctx.fillRect(0, 0, w, h);
        let s = 313;
        const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
        for (let i = 0; i < 1800; i++) {
          const v = 165 + Math.floor(rnd() * 60);
          ctx.fillStyle = `rgb(${v},${v},${v})`;
          ctx.fillRect(rnd() * w, rnd() * h, 4 + rnd() * 8, 3 + rnd() * 6);
        }
      },
      true
    )
  );
  stoneRoughnessTex.wrapS = THREE.RepeatWrapping;
  stoneRoughnessTex.wrapT = THREE.RepeatWrapping;
  stoneRoughnessTex.repeat.set(4, 2);

  const asphaltRoughnessTex = track(
    makeCanvas(
      256,
      256,
      (ctx, w, h) => {
        ctx.fillStyle = '#c8c8c8';
        ctx.fillRect(0, 0, w, h);
        // Slightly smoother polished tire tracks
        ctx.fillStyle = '#9e9e9e';
        ctx.fillRect(42, 0, 44, h);
        ctx.fillRect(w - 86, 0, 44, h);
        let s = 89;
        const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
        for (let i = 0; i < 2000; i++) {
          ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.14)' : 'rgba(40,40,40,0.16)';
          ctx.fillRect(rnd() * w, rnd() * h, 2, 2);
        }
      },
      true
    )
  );
  asphaltRoughnessTex.wrapS = THREE.RepeatWrapping;
  asphaltRoughnessTex.wrapT = THREE.RepeatWrapping;
  asphaltRoughnessTex.repeat.set(10, 10);

  const roofTex = track(
    makeCanvas(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#ded4bf';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(155,140,115,0.28)';
      ctx.lineWidth = 2;
      for (let y = 0; y < h; y += 64) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      for (let x = 0; x < w; x += 64) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
    })
  );
  roofTex.wrapS = THREE.RepeatWrapping;
  roofTex.wrapT = THREE.RepeatWrapping;
  roofTex.repeat.set(3, 3);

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
      ctx.fillStyle = '#1b5d40';
      ctx.fillRect(0, 0, w, h);
      const rows = 6;
      const rh = h / rows;
      for (let r = 0; r < rows; r++) {
        const y = r * rh;
        ctx.fillStyle = r % 2 === 0 ? '#1d6546' : '#17543a';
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

  const makeGateSign = (subtitle) =>
    track(
      makeCanvas(512, 128, (ctx, w, h) => {
        ctx.fillStyle = '#153324';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#dfc072';
        ctx.lineWidth = 4;
        ctx.strokeRect(6, 6, w - 12, h - 12);
        ctx.fillStyle = '#f8e9c1';
        ctx.textAlign = 'center';
        ctx.font = 'bold 34px Georgia, serif';
        ctx.fillText('THAIBA GARDEN', w / 2, 56);
        ctx.fillStyle = '#d8bc78';
        ctx.font = 'bold 20px sans-serif';
        ctx.fillText(subtitle, w / 2, 92);
      })
    );

  return {
    skyTex,
    stoneNormalTex,
    waterNormalTex,
    plazaNormalTex,
    grassTex,
    asphaltTex,
    pitchTex,
    courtTex,
    plazaTex,
    facadeTex,
    solarTex,
    domeTex,
    wallPanelTex,
    facadeRoughnessTex,
    plazaRoughnessTex,
    stoneRoughnessTex,
    asphaltRoughnessTex,
    roofTex,
    tileFloorTex,
    woodFloorTex,
    carpetTex,
    mainGateSignTex: makeGateSign('MAIN CAMPUS · 20 ACRES'),
    girlsGateSignTex: makeGateSign("GIRLS' CAMPUS · 5 ACRES"),
    disposeAll: () => textures.forEach((t) => t.dispose()),
  };
}
