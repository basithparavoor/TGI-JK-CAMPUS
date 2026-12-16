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

export function createCampusTextures(isNight = false, isGolden = false) {
  const textures = [];
  const track = (tex) => {
    textures.push(tex);
    return tex;
  };

  const pitchTex = track(
    makeCanvas(1024, 512, (ctx, w, h) => {
      const stripes = 14;
      const sw = w / stripes;
      for (let i = 0; i < stripes; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#3f8a39' : '#4a9943';
        ctx.fillRect(i * sw, 0, sw + 1, h);
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.92)';
      ctx.lineWidth = 4;
      const m = 28;
      ctx.strokeRect(m, m, w - m * 2, h - m * 2);
      // Halfway line & center circle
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
      // Left & right penalty boxes
      const pbW = 135;
      const pbH = 260;
      const gbW = 50;
      const gbH = 126;
      ctx.strokeRect(m, (h - pbH) / 2, pbW, pbH);
      ctx.strokeRect(m, (h - gbH) / 2, gbW, gbH);
      ctx.strokeRect(w - m - pbW, (h - pbH) / 2, pbW, pbH);
      ctx.strokeRect(w - m - gbW, (h - gbH) / 2, gbW, gbH);
      // Penalty arcs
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
      ctx.fillStyle = '#b95c4b';
      ctx.fillRect(0, 0, w, h);
      const pad = 44;
      ctx.fillStyle = '#2f7f5a';
      ctx.fillRect(pad, pad, w - pad * 2, h - pad * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.92)';
      ctx.lineWidth = 4;
      ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
      // Singles sidelines & service boxes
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
      ctx.fillStyle = '#ece2cc';
      ctx.fillRect(0, 0, w, h);
      const step = 64;
      for (let y = 0; y < h; y += step) {
        for (let x = 0; x < w; x += step) {
          ctx.fillStyle = (x / step + y / step) % 2 === 0 ? '#efe6d2' : '#e6dac1';
          ctx.fillRect(x, y, step, step);
          ctx.strokeStyle = 'rgba(176,154,116,0.32)';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(x, y, step, step);
        }
      }
    })
  );
  plazaTex.wrapS = THREE.RepeatWrapping;
  plazaTex.wrapT = THREE.RepeatWrapping;
  plazaTex.repeat.set(4, 4);

  const facadeTex = track(
    makeCanvas(512, 256, (ctx, w, h) => {
      ctx.fillStyle = '#f2e6cf';
      ctx.fillRect(0, 0, w, h);
      // Horizontal sandstone band
      ctx.fillStyle = '#dfc394';
      ctx.fillRect(0, 0, w, 24);
      ctx.fillRect(0, h - 22, w, 22);
      // Arched windows across 1 floor strip
      const cols = 8;
      const cell = w / cols;
      for (let i = 0; i < cols; i++) {
        const cx = i * cell + cell / 2;
        const ww = cell * 0.54;
        const wh = 128;
        const top = 54;
        // Sandstone window frame
        ctx.fillStyle = '#d3b27e';
        ctx.beginPath();
        ctx.roundRect(cx - ww / 2 - 5, top - 6, ww + 10, wh + 12, [ww / 2 + 5, ww / 2 + 5, 4, 4]);
        ctx.fill();
        // Window glass
        if (isNight) {
          const g = ctx.createLinearGradient(0, top, 0, top + wh);
          g.addColorStop(0, '#ffd889');
          g.addColorStop(1, '#c98838');
          ctx.fillStyle = g;
        } else if (isGolden) {
          const g = ctx.createLinearGradient(0, top, 0, top + wh);
          g.addColorStop(0, '#ffdfa0');
          g.addColorStop(1, '#587b88');
          ctx.fillStyle = g;
        } else {
          const g = ctx.createLinearGradient(0, top, 0, top + wh);
          g.addColorStop(0, '#375866');
          g.addColorStop(1, '#5f8998');
          ctx.fillStyle = g;
        }
        ctx.beginPath();
        ctx.roundRect(cx - ww / 2, top, ww, wh, [ww / 2, ww / 2, 2, 2]);
        ctx.fill();
        // Mullions
        ctx.strokeStyle = 'rgba(244,234,213,0.75)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx, top + 8);
        ctx.lineTo(cx, top + wh);
        ctx.moveTo(cx - ww / 2, top + wh * 0.52);
        ctx.lineTo(cx + ww / 2, top + wh * 0.52);
        ctx.stroke();
      }
    })
  );
  facadeTex.wrapS = THREE.RepeatWrapping;
  facadeTex.wrapT = THREE.RepeatWrapping;

  const solarTex = track(
    makeCanvas(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#193256';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#73a2da';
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
      grad.addColorStop(0, '#f3d77f');
      grad.addColorStop(0.5, '#d5a846');
      grad.addColorStop(1, '#9e7423');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(255,248,214,0.45)';
      ctx.lineWidth = 2;
      const step = 32;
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
    makeCanvas(256, 128, (ctx, w, h) => {
      ctx.fillStyle = '#e7cfa5';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#d3b27f';
      ctx.fillRect(0, 0, w, 14);
      ctx.fillRect(0, h - 12, w, 12);
      // Recessed arch relief
      for (let i = 0; i < 4; i++) {
        const cx = i * 64 + 32;
        ctx.fillStyle = '#c9a671';
        ctx.beginPath();
        ctx.roundRect(cx - 20, 26, 40, 74, [20, 20, 2, 2]);
        ctx.fill();
        ctx.fillStyle = '#dec090';
        ctx.beginPath();
        ctx.roundRect(cx - 15, 32, 30, 64, [15, 15, 2, 2]);
        ctx.fill();
      }
    })
  );
  wallPanelTex.wrapS = THREE.RepeatWrapping;

  const signTex = track(
    makeCanvas(512, 128, (ctx, w, h) => {
      ctx.fillStyle = '#183728';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#d9b86c';
      ctx.lineWidth = 4;
      ctx.strokeRect(6, 6, w - 12, h - 12);
      ctx.fillStyle = '#f6e7bd';
      ctx.textAlign = 'center';
      ctx.font = 'bold 34px Georgia, serif';
      ctx.fillText('THAIBA GARDEN', w / 2, 58);
      ctx.fillStyle = '#d4b876';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText('CENTRAL CAMPUS · JHARKHAND', w / 2, 94);
    })
  );

  return {
    pitchTex,
    courtTex,
    plazaTex,
    facadeTex,
    solarTex,
    domeTex,
    wallPanelTex,
    signTex,
    disposeAll: () => textures.forEach((t) => t.dispose()),
  };
}
