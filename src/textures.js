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

  // Sky Dome equirectangular gradient + soft clouds/stars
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
        g.addColorStop(0, '#4d8bc9');
        g.addColorStop(0.35, '#89bee2');
        g.addColorStop(0.55, '#cfe7ec');
        g.addColorStop(0.68, '#eaf1e7');
        g.addColorStop(1, '#628264');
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
        // Soft painterly cloud wisps
        for (let i = 0; i < 26; i++) {
          const cx = ((i * 173) % w);
          const cy = 90 + ((i * 59) % 165);
          const rx = 55 + (i % 4) * 35;
          const ry = 14 + (i % 3) * 7;
          const cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
          cg.addColorStop(0, isGolden ? 'rgba(255,222,175,0.42)' : 'rgba(255,255,255,0.46)');
          cg.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = cg;
          ctx.beginPath();
          ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    })
  );

  // Lush micro-textured turf grass
  const grassTex = track(
    makeCanvas(512, 512, (ctx, w, h) => {
      ctx.fillStyle = isNight ? '#1e3a27' : isGolden ? '#4c7c41' : '#538e46';
      ctx.fillRect(0, 0, w, h);
      let s = 99;
      const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
      for (let i = 0; i < 3800; i++) {
        const x = rnd() * w;
        const y = rnd() * h;
        const r = 1 + rnd() * 3.5;
        ctx.fillStyle =
          i % 3 === 0
            ? isNight ? 'rgba(42,78,52,0.45)' : 'rgba(104,166,76,0.34)'
            : isNight ? 'rgba(18,36,24,0.45)' : 'rgba(56,105,46,0.28)';
        ctx.fillRect(x, y, r, r * 1.4);
      }
    })
  );
  grassTex.wrapS = THREE.RepeatWrapping;
  grassTex.wrapT = THREE.RepeatWrapping;
  grassTex.repeat.set(16, 16);

  // Fine asphalt aggregate grain
  const asphaltTex = track(
    makeCanvas(256, 256, (ctx, w, h) => {
      ctx.fillStyle = isNight ? '#21262a' : '#353b3f';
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

  // Stone masonry bump map for sandstone walls & facades
  const stoneBumpTex = track(
    makeDataCanvas(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#555555';
      ctx.lineWidth = 2;
      const rowH = 32;
      for (let y = 0; y < h; y += rowH) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
        const offset = (y / rowH) % 2 === 0 ? 0 : 32;
        for (let x = offset; x < w; x += 64) {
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
      ctx.fillStyle = '#be5d4a';
      ctx.fillRect(0, 0, w, h);
      const pad = 42;
      ctx.fillStyle = '#297d58';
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

  // Interior floor textures: Marble Tile, Warm Wood Plank, Islamic Prayer Carpet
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
        // Prayer arch niches along each row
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
    grassTex,
    asphaltTex,
    stoneBumpTex,
    pitchTex,
    courtTex,
    plazaTex,
    facadeTex,
    solarTex,
    domeTex,
    wallPanelTex,
    tileFloorTex,
    woodFloorTex,
    carpetTex,
    mainGateSignTex: makeGateSign('MAIN CAMPUS · 20 ACRES'),
    girlsGateSignTex: makeGateSign("GIRLS' CAMPUS · 5 ACRES"),
    disposeAll: () => textures.forEach((t) => t.dispose()),
  };
}
