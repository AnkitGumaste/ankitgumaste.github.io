/* Shared "card" component (thumbnail + text) used by Experience highlights and Projects,
   plus the procedural thumbnails. Section: projects. */
(function () {
  const PF = window.PF;
  PF.init = PF.init || {};

  /** One card. item: {id,viz,kicker,title,desc,tags[],link?,linkLabel?} */
  PF.cardHTML = (it) => `
      <article class="card panel" data-id="${it.id}">
        <canvas class="thumb" data-viz="${it.viz}" aria-hidden="true"></canvas>
        <div class="card-b">
          <p class="kick">${it.kicker}</p>
          <h3>${it.title}</h3>
          <p>${it.desc}</p>
          <div class="chips">${it.tags.map((t) => `<span class="chip">${t}</span>`).join("")}</div>
          ${it.link ? `<div class="card-f"><a class="go" href="${it.link}" target="_blank" rel="noopener">${it.linkLabel}</a></div>` : ""}
        </div>
      </article>`;

  PF.sections.projects = (d) => {
    const p = d.projects;
    return `
<section id="projects" class="sec">
  <div class="wrap reveal">
    <header class="sec-h"><p class="eyebrow">${p.eyebrow}</p><h2>${p.title}</h2><p class="lead">${p.lead}</p></header>
    <div class="cards">${p.items.map(PF.cardHTML).join("")}</div>
  </div>
</section>`;
  };

  // ── procedural thumbnails ───────────────────────────────────────────────
  const rng = (seed) => { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); };
  function heat(v) { // dark navy → teal → amber → white
    const st = [[0, 4, 8, 14], [0.3, 11, 61, 92], [0.55, 27, 183, 164], [0.8, 255, 209, 102], [1, 255, 255, 255]];
    for (let i = 1; i < st.length; i++) if (v <= st[i][0]) { const a = st[i - 1], b = st[i], t = (v - a[0]) / (b[0] - a[0]); return `rgb(${(a[1] + (b[1] - a[1]) * t) | 0},${(a[2] + (b[2] - a[2]) * t) | 0},${(a[3] + (b[3] - a[3]) * t) | 0})`; }
    return "#fff";
  }
  const label = (g, t, x, y, col, al) => { g.fillStyle = col; g.font = "500 10px " + PF.ui.mono; g.textAlign = al || "center"; g.textBaseline = "middle"; g.fillText(t, x, y); };
  const box = (g, x, y, w, h, col, t, tc) => { g.strokeStyle = col; g.lineWidth = 1.4; g.strokeRect(x, y, w, h); if (t) label(g, t, x + w / 2, y + h / 2, tc || col); };

  const viz = {
    spectro(g, w, h, C) { // waterfall with jammer-ish chirp
      const r = rng(3), cols = 80, rows = 28, cw = w / cols, rh = h / rows;
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        let v = 0.06 + r() * 0.1;
        if (Math.abs(x - 22) < 1) v += 0.75;
        if (Math.abs(x - 58 - Math.sin(y / 4) * 1.5) < 1) v += 0.55;
        if (Math.abs(x - (6 + y * 1.6)) < 1.2) v += 0.6;
        if ((y * 13 + 7) % 11 === 0 && Math.abs(x - 40) < 6) v += 0.5;
        g.fillStyle = heat(Math.min(1, v)); g.fillRect(x * cw, y * rh, cw + 0.5, rh + 0.5);
      }
    },
    nn(g, w, h, C) { // tiny fully-connected network
      const layers = [4, 5, 5, 3], xs = layers.map((_, i) => w * (0.14 + (0.72 * i) / (layers.length - 1)));
      const pos = layers.map((n, i) => Array.from({ length: n }, (_, j) => [xs[i], h * (0.5 + (j - (n - 1) / 2) * 0.16)]));
      g.lineWidth = 1; g.strokeStyle = "rgba(106,168,255,.22)";
      for (let i = 0; i < layers.length - 1; i++) pos[i].forEach((a) => pos[i + 1].forEach((b) => { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }));
      pos.forEach((l, i) => l.forEach((p, j) => { g.fillStyle = i === layers.length - 1 ? [C.phos, C.amber, C.blue][j] : i === 0 ? C.mut : "#a9c8f5"; g.beginPath(); g.arc(p[0], p[1], 5, 0, 6.283); g.fill(); }));
      label(g, "tone · chirp · PSK", w * 0.86, h * 0.9, C.dim, "right");
    },
    iq(g, w, h, C) { // I/Q constellation clusters = emitter fingerprints
      g.strokeStyle = "rgba(255,255,255,.07)"; g.beginPath(); g.moveTo(w / 2, 8); g.lineTo(w / 2, h - 8); g.moveTo(10, h / 2); g.lineTo(w - 10, h / 2); g.stroke();
      const r = rng(5), cl = [[0.32, 0.34, C.phos], [0.68, 0.36, C.amber], [0.34, 0.7, C.blue], [0.7, 0.68, C.red]];
      cl.forEach(([cx, cy, col]) => { g.fillStyle = col; for (let i = 0; i < 34; i++) { const a = r() * 6.283, d = Math.abs(r() + r() - 1) * 26; g.globalAlpha = 0.8; g.beginPath(); g.arc(w * cx + Math.cos(a) * d * 1.5, h * cy + Math.sin(a) * d, 1.9, 0, 6.283); g.fill(); } });
      g.globalAlpha = 1;
    },
    pulses(g, w, h, C) { // pulse train with varying PW / amplitude
      const y0 = h * 0.72; g.strokeStyle = C.line2; g.beginPath(); g.moveTo(8, y0); g.lineTo(w - 8, y0); g.stroke();
      g.strokeStyle = C.phos; g.lineWidth = 1.8; g.beginPath(); g.moveTo(8, y0);
      const spec = [[0.1, 0.05, 0.5], [0.26, 0.09, 0.8], [0.46, 0.05, 0.5], [0.64, 0.12, 1], [0.86, 0.05, 0.65]];
      spec.forEach(([p, pw, a]) => { const x = w * p; g.lineTo(x, y0); g.lineTo(x, y0 - a * h * 0.5); g.lineTo(x + w * pw, y0 - a * h * 0.5); g.lineTo(x + w * pw, y0); });
      g.lineTo(w - 8, y0); g.stroke();
      g.strokeStyle = C.amber; g.lineWidth = 1; g.beginPath(); g.moveTo(w * 0.26, h * 0.18); g.lineTo(w * 0.46, h * 0.18); g.stroke();
      label(g, "PRI", w * 0.36, h * 0.1, C.amber); label(g, "PW", w * 0.72, y0 - h * 0.62, C.mut);
    },
    bus(g, w, h, C) { // AHB → bridge → APB
      const bw = w * 0.22, y = h * 0.34, bh = h * 0.32;
      box(g, w * 0.05, y, bw, bh, C.line2, "AHB", C.mut); box(g, w * 0.39, y, bw, bh, C.phos, "Bridge"); box(g, w * 0.73, y, bw, bh, C.line2, "APB", C.mut);
      g.strokeStyle = C.amber; g.lineWidth = 1.4; [[0.27, 0.39], [0.61, 0.73]].forEach(([a, b]) => { g.beginPath(); g.moveTo(w * a, h / 2); g.lineTo(w * b, h / 2); g.stroke(); });
      g.fillStyle = C.dim; for (let i = 0; i < 4; i++) g.fillRect(w * 0.76 + i * 12, h * 0.76, 8, 8);
    },
    gdsii(g, w, h, C) { // stacked layout layers
      const r = rng(9), cols = [C.phos, C.blue, C.amber, C.red];
      g.strokeStyle = "rgba(255,255,255,.05)"; for (let x = 0; x < w; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
      for (let i = 0; i < 26; i++) { const c = cols[i % 4], x = Math.floor(r() * (w / 16 - 3)) * 16 + 8, y = Math.floor(r() * (h / 12 - 2)) * 12 + 8, ww = (1 + Math.floor(r() * 3)) * 16, hh = r() > 0.6 ? 28 : 8; g.globalAlpha = 0.55; g.fillStyle = c; g.fillRect(x, y, ww, hh); g.globalAlpha = 1; g.strokeStyle = c; g.lineWidth = 1; g.strokeRect(x + 0.5, y + 0.5, ww, hh); }
    },
    dct(g, w, h, C) { // 8×8 DCT coefficient energy (top-left heavy)
      const n = 8, s = Math.min(h - 24, w * 0.4), x0 = w * 0.08, y0 = (h - s) / 2, r = rng(13);
      for (let u = 0; u < n; u++) for (let v = 0; v < n; v++) { const e = Math.exp(-(u + v) / 2.2) * (0.7 + 0.3 * r()); g.fillStyle = heat(Math.min(1, e * 1.1)); g.fillRect(x0 + (u * s) / n, y0 + (v * s) / n, s / n - 1, s / n - 1); }
      label(g, "DCT", x0 + s / 2, y0 - 8, C.dim);
      const bx = w * 0.62; g.strokeStyle = C.phos; g.lineWidth = 1.4; g.beginPath(); for (let i = 0; i <= 120; i++) { const x = bx + i * (w * 0.3 / 120), y = h / 2 - Math.cos(i / 120 * 6.283 * 2) * Math.exp(-i / 80) * h * 0.28; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
      g.fillStyle = C.amber; g.beginPath(); g.moveTo(w * 0.5, h / 2 - 5); g.lineTo(w * 0.56, h / 2); g.lineTo(w * 0.5, h / 2 + 5); g.fill();
    },
  };

  PF.init.projects = function () {
    const C = PF.ui.colors();
    document.querySelectorAll("canvas.thumb").forEach((cv) => {
      const { ctx, w, h } = PF.ui.fit(cv);
      ctx.fillStyle = "#060b11"; ctx.fillRect(0, 0, w, h); ctx.lineWidth = 1;
      viz[cv.dataset.viz](ctx, w, h, C);
    });
  };
})();
