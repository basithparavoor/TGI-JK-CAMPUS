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

export function createCampusTextures(lighting = 'day') {
  const isNight = lighting === 'night';
  const isGolden = lighting === 'golden';
  const textures = [];
  const track = (t) => {
    textures.push(t);
    return t;
  };

  const pitchTex = track(
    makeCanvas(1024, 512, (ctx, w, h) => {
      const stripes = 16;
      const sw = w / stripes;
      for (let i = 0; i < stripes; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#3a8635' : '#469740';
        ctx.fillRect(i * sw, 0, sw + 1, h);
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.94)';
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
          ctx.fillStyle = (x / step + y / step) % 2 === 0 ? '#f2e9d6' : '#e6dac0';
          ctx.fillRect(x, y, step, step);
          ctx.strokeStyle = 'rgba(170,145,105,0.34)';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(x, y, step, step);
          // Subtle inner stone inlay
          ctx.strokeStyle = 'rgba(195,170,124,0.18)';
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
      ctx.fillStyle = '#f4e9d3';
      ctx.fillRect(0, 0, w, h);
      // Sandstone horizontal moldings & subtle stone courses
      ctx.fillStyle = '#ddc08f';
      ctx.fillRect(0, 0, w, 24);
      ctx.fillRect(0, h - 22, w, 22);
      ctx.strokeStyle = 'rgba(195,167,122,0.28)';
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
        // Carved sandstone frame
        ctx.fillStyle = '#d3b079';
        ctx.beginPath();
        ctx.roundRect(cx - ww / 2 - 6, top - 7, ww + 12, wh + 14, [ww / 2 + 6, ww / 2 + 6, 4, 4]);
        ctx.fill();

        // Glazing gradient
        const g = ctx.createLinearGradient(0, top, 0, top + wh);
        if (isNight) {
          g.addColorStop(0, '#ffe19a');
          g.addColorStop(1, '#c98632');
        } else if (isGolden) {
          g.addColorStop(0, '#ffe1a3');
          g.addColorStop(1, '#587e8c');
        } else {
          g.addColorStop(0, '#2c4c5b');
          g.addColorStop(1, '#5d8b9b');
        }
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.roundRect(cx - ww / 2, top, ww, wh, [ww / 2, ww / 2, 2, 2]);
        ctx.fill();

        // Geometric arch mullion tracery
        ctx.strokeStyle = 'rgba(246,236,214,0.8)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx, top + 6);
        ctx.lineTo(cx, top + wh);
        ctx.moveTo(cx - ww / 2, top + wh * 0.45);
        ctx.lineTo(cx + ww / 2, top + wh * 0.45);
        ctx.moveTo(cx - ww / 2, top + wh * 0.72);
        ctx.lineTo(cx + ww / 2, top + wh * 0.72);
        ctx.stroke();

        // Bronze balcony sill bar
        ctx.fillStyle = '#70583c';
        ctx.fillRect(cx - ww / 2 - 4, top + wh + 2, ww + 8, 6);
      }
    })
  );
  facadeTex.wrapS = THREE.RepeatWrapping;
  facadeTex.wrapT = THREE.RepeatWrapping;

  const solarTex = track(
    makeCanvas(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#152d50';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#7daee6';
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
      grad.addColorStop(0, '#fae08c');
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
      // Islamic geometric recessed arch & jaali diamond motif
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

  const mainGateSignTex = makeGateSign('MAIN CAMPUS · 20 ACRES');
  const girlsGateSignTex = makeGateSign("GIRLS' CAMPUS · 5 ACRES");

  return {
    pitchTex,
    courtTex,
    plazaTex,
    facadeTex,
    solarTex,
    domeTex,
    wallPanelTex,
    mainGateSignTex,
    girlsGateSignTex,
    disposeAll: () => textures.forEach((t) => t.dispose()),
  };
}
