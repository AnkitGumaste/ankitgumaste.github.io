/* Hero: a live, simulated RF spectrum analyzer + waterfall.
   Everything is synthetic — a handful of emitter models (scanning pulsed radar, LFM radar,
   frequency-hopper, CW beacon, wideband comms) over a noisy floor. Hover for a cursor readout,
   click to drop markers, click an ESM row to tune a marker to that emitter. */
(function () {
  const PF = window.PF;
  PF.init = PF.init || {};

  PF.init.hero = function () {
    const cv = document.getElementById("scope");
    if (!cv) return;
    const panel = document.getElementById("scopePanel"), C = PF.ui.colors(), mono = PF.ui.mono;
    // const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const reduce = false;

    // ── simulation constants ────────────────────────────────────────────────
    const F0 = 8.0, F1 = 12.0, NB = 512, YMAX = -30, YMIN = -110, FLOOR = -96, WR = 120;
    const floorLin = Math.pow(10, FLOOR / 10);
    const sinc = (x) => (Math.abs(x) < 1e-6 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x));
    const hop = (k) => ((Math.imul(k + 7, 2654435761) >>> 0) % 20); // pseudo-random hop slot
    const hopF = (k) => 8.45 + hop(k) * 0.025;

    // Emitter models. fn(f,t) returns relative power (0..1) at frequency f [GHz] and time t [s].
    const EM = [
      { id: "E1", name: "Pulsed radar", f: 9.41, pk: -40, tune: 9.41, fn(f, t) {
          const beam = 0.025 + Math.pow(Math.max(0, Math.cos((t / 4.4) * 6.2832)), 8);   // antenna scan sweeps past us
          return beam * Math.pow(sinc((f - 9.41) / 0.035), 2); } },
      { id: "E2", name: "LFM radar", f: 10.25, pk: -52, tune: 10.25, fn(f, t) {
          const d = Math.abs(f - 10.25), edge = 1 / (1 + Math.exp((d - 0.13) / 0.005));
          return edge * (1 + 0.18 * Math.cos(d * 220 + t * 0.5)) * (0.55 + 0.45 * Math.pow(Math.sin(t * 1.7), 2)); } },
      { id: "E3", name: "Freq. hopper", f: 8.675, pk: -50, tune: 8.675, fn(f, t) {
          const k = Math.floor(t / 0.16), a = (f - hopF(k)) / 0.007, b = (f - hopF(k - 1)) / 0.007;
          return Math.exp(-a * a) + 0.22 * Math.exp(-b * b); } },
      { id: "E4", name: "CW beacon", f: 11.18, pk: -58, tune: 11.18, fn(f, t) {
          const a = (f - 11.18 - 0.0007 * Math.sin(t * 0.5)) / 0.0045; return Math.exp(-a * a); } },
      { id: "E5", name: "Wideband comms", f: 10.72, pk: -64, tune: 10.72, fn(f, t) {
          const d = Math.abs(f - 10.72), edge = 1 / (1 + Math.exp((d - 0.065) / 0.007));
          return edge * (0.75 + 0.25 * Math.sin(f * 900 + t * 3) * Math.sin(f * 437 - t * 2)); } },
    ];
    EM.forEach((e) => (e.lin = Math.pow(10, e.pk / 10)));

    // ── state ───────────────────────────────────────────────────────────────
    const tr = new Float32Array(NB).fill(FLOOR), hold = new Float32Array(NB).fill(FLOOR);
    const wcv = document.createElement("canvas"); wcv.width = NB; wcv.height = WR;
    const wctx = wcv.getContext("2d"), row = wctx.createImageData(NB, 1);
    wctx.fillStyle = "#04070e"; wctx.fillRect(0, 0, NB, WR);
    const lut = new Uint8ClampedArray(256 * 3);
    (function () { // dark navy → teal → amber → white
      const st = [[0, 4, 8, 14], [0.3, 11, 61, 92], [0.55, 27, 183, 164], [0.8, 255, 209, 102], [1, 255, 255, 255]];
      for (let i = 0; i < 256; i++) {
        const v = i / 255; let k = 1; while (k < st.length - 1 && v > st[k][0]) k++;
        const a = st[k - 1], b = st[k], t = Math.min(1, (v - a[0]) / (b[0] - a[0]));
        for (let c = 0; c < 3; c++) lut[i * 3 + c] = a[c + 1] + (b[c + 1] - a[c + 1]) * t;
      }
    })();

    let t = 0, frozen = false, holdOn = true, markers = [], hover = null, primed = false, wfAcc = 0;

    function step(dt) {
      t += dt;
      const rnd = Math.random;
      for (let i = 0; i < NB; i++) {
        const f = F0 + ((i + 0.5) / NB) * (F1 - F0);
        let lin = 0;
        for (let k = 0; k < EM.length; k++) lin += EM[k].lin * EM[k].fn(f, t);
        lin += floorLin * (-Math.log(rnd() + 1e-9) - Math.log(rnd() + 1e-9) - Math.log(rnd() + 1e-9)) / 3;
        const db = 10 * Math.log10(lin);
        tr[i] = primed ? tr[i] * 0.4 + db * 0.6 : db;
        hold[i] = Math.max(tr[i], hold[i] - dt * 2.5);
      }
      primed = true;
    }
    function pushRow() {
      wctx.drawImage(wcv, 0, 0, NB, WR - 1, 0, 1, NB, WR - 1);
      for (let i = 0; i < NB; i++) {
        const v = Math.max(0, Math.min(1, (tr[i] + 104) / 62)), k = ((v * 255) | 0) * 3;
        row.data[i * 4] = lut[k]; row.data[i * 4 + 1] = lut[k + 1]; row.data[i * 4 + 2] = lut[k + 2]; row.data[i * 4 + 3] = 255;
      }
      wctx.putImageData(row, 0, 0);
    }
    // pre-roll so the first paint already has history in the waterfall
    for (let i = 0; i < WR; i++) { step(0.07); pushRow(); }

    // ── drawing ─────────────────────────────────────────────────────────────
    const idxOfF = (f) => Math.max(0, Math.min(NB - 1, Math.floor(((f - F0) / (F1 - F0)) * NB)));
    const fOfIdx = (i) => F0 + ((i + 0.5) / NB) * (F1 - F0);
    let geo = null;

    function draw() {
      const { ctx, w, h } = PF.ui.fit(cv);
      const L = 46, R = 10, T = 10, B = 26, pw = w - L - R, gap = 8;
      const sh = Math.round((h - T - B - gap) * 0.55), wh = h - T - B - gap - sh;
      const sb = { x: L, y: T, w: pw, h: sh }, wb = { x: L, y: T + sh + gap, w: pw, h: wh };
      geo = { L, pw, sb, wb };
      ctx.clearRect(0, 0, w, h);

      // spectrum grid
      const P = PF.ui.plot(ctx, sb, { x0: F0, x1: F1, y0: YMIN, y1: YMAX, xt: PF.ui.ticks(F0, F1, 8).filter((v) => v > F0 && v < F1), xf: () => "", yt: [-100, -80, -60, -40], yf: (v) => v });
      PF.ui.label(ctx, "dBm", 4, sb.y - 2, C.dim);

      // peak hold
      if (holdOn) {
        ctx.beginPath(); ctx.strokeStyle = "rgba(255,184,77,.55)"; ctx.lineWidth = 1;
        for (let i = 0; i < NB; i++) { const x = L + ((i + 0.5) / NB) * pw, y = Math.max(sb.y, Math.min(sb.y + sh, P.Y(hold[i]))); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.stroke();
      }
      // live trace + fill
      ctx.beginPath();
      for (let i = 0; i < NB; i++) { const x = L + ((i + 0.5) / NB) * pw, y = Math.max(sb.y, Math.min(sb.y + sh, P.Y(tr[i]))); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.strokeStyle = C.phos; ctx.lineWidth = 1.4; ctx.lineJoin = "round"; ctx.stroke();
      ctx.lineTo(L + pw, sb.y + sh); ctx.lineTo(L, sb.y + sh); ctx.closePath();
      const gr = ctx.createLinearGradient(0, sb.y, 0, sb.y + sh); gr.addColorStop(0, "rgba(77,242,193,.20)"); gr.addColorStop(1, "rgba(77,242,193,0)");
      ctx.fillStyle = gr; ctx.fill();

      // waterfall
      ctx.save(); ctx.beginPath(); ctx.rect(wb.x, wb.y, wb.w, wb.h); ctx.clip();
      ctx.imageSmoothingEnabled = true; ctx.drawImage(wcv, 0, 0, NB, WR, wb.x, wb.y, wb.w, wb.h); ctx.restore();
      PF.ui.plot(ctx, wb, { x0: F0, x1: F1, y0: 0, y1: 1, xt: PF.ui.ticks(F0, F1, 8), xf: (v) => v.toFixed(1), yt: [] });
      PF.ui.label(ctx, "GHz", w - R - 22, h - 14, C.dim);
      PF.ui.label(ctx, "time ↓", 4, wb.y + 2, C.dim);

      // markers
      ctx.font = "500 10px " + mono;
      markers.forEach((f, n) => {
        const x = Math.round(L + ((f - F0) / (F1 - F0)) * pw) + 0.5, p = tr[idxOfF(f)], y = P.Y(p);
        ctx.strokeStyle = "rgba(255,184,77,.8)"; ctx.setLineDash([2, 3]); ctx.beginPath(); ctx.moveTo(x, sb.y); ctx.lineTo(x, wb.y + wb.h); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = C.amber; ctx.beginPath(); ctx.moveTo(x - 5, sb.y); ctx.lineTo(x + 5, sb.y); ctx.lineTo(x, sb.y + 7); ctx.fill();
        ctx.beginPath(); ctx.arc(x, Math.max(sb.y, Math.min(sb.y + sh, y)), 3.2, 0, 6.283); ctx.fill();
        ctx.textAlign = "left"; ctx.textBaseline = "top"; ctx.fillStyle = C.amber; ctx.fillText("M" + (n + 1), x + 6, sb.y + 8);
      });
      // marker table (top-left of the spectrum)
      ctx.textAlign = "left"; ctx.textBaseline = "top";
      markers.forEach((f, n) => { ctx.fillStyle = C.amber; ctx.fillText(`M${n + 1}  ${f.toFixed(4)} GHz  ${tr[idxOfF(f)].toFixed(1)} dBm`, L + 10, sb.y + 24 + n * 13); });
      if (markers.length > 1) {
        const a = markers[markers.length - 2], b = markers[markers.length - 1];
        ctx.fillStyle = C.mut; ctx.fillText(`Δ  ${((b - a) * 1000).toFixed(0)} MHz  ${(tr[idxOfF(b)] - tr[idxOfF(a)]).toFixed(1)} dB`, L + 10, sb.y + 24 + markers.length * 13);
      }

      // hover cursor
      if (hover != null && hover >= L && hover <= L + pw) {
        const i = Math.max(0, Math.min(NB - 1, Math.floor(((hover - L) / pw) * NB))), f = fOfIdx(i), p = tr[i];
        const x = Math.round(hover) + 0.5, y = Math.max(sb.y, Math.min(sb.y + sh, P.Y(p)));
        ctx.strokeStyle = "rgba(220,232,242,.45)"; ctx.beginPath(); ctx.moveTo(x, sb.y); ctx.lineTo(x, wb.y + wb.h); ctx.stroke();
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x, y, 3.4, 0, 6.283); ctx.fill();
        const txt = `${f.toFixed(4)} GHz   ${p.toFixed(1)} dBm`, tw = ctx.measureText(txt).width + 16, bx = x + 12 + tw > L + pw ? x - 12 - tw : x + 12, by = Math.max(sb.y + 4, y - 30);
        ctx.fillStyle = "rgba(8,14,20,.92)"; ctx.strokeStyle = C.line2; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(bx, by, tw, 20, 5) : ctx.rect(bx, by, tw, 20); ctx.fill(); ctx.stroke();
        ctx.fillStyle = C.ink; ctx.textBaseline = "middle"; ctx.fillText(txt, bx + 8, by + 10);
      }
    }

    // ── ESM table ───────────────────────────────────────────────────────────
    const body = document.getElementById("esmBody");
    body.innerHTML = EM.map((e) => `<tr data-id="${e.id}" tabindex="0" role="button" aria-label="Tune marker to ${e.name}"><td>${e.id}</td><td>${e.name}</td><td class="f">–</td><td class="p">–</td></tr>`).join("");
    function peakNear(f0, bins) { const c = idxOfF(f0); let m = -999; for (let i = Math.max(0, c - bins); i <= Math.min(NB - 1, c + bins); i++) m = Math.max(m, tr[i]); return m; }
    function updateEsm() {
      EM.forEach((e, n) => {
        const tds = body.children[n].children;
        const f = e.id === "E3" ? hopF(Math.floor(t / 0.16)) : e.f;
        const p = peakNear(f, e.id === "E2" || e.id === "E5" ? 12 : 3);
        tds[2].textContent = f.toFixed(3) + (e.id === "E3" ? "↯" : "");
        tds[3].textContent = p < FLOOR + 6 ? "—" : p.toFixed(0);
        body.children[n].classList.toggle("quiet", p < FLOOR + 6);
      });
    }
    function addMarker(f) {
      if (markers.length >= 3) markers.shift();
      markers.push(f);
    }
    body.addEventListener("click", (ev) => {
      const tr_ = ev.target.closest("tr"); if (!tr_) return;
      const e = EM.find((x) => x.id === tr_.dataset.id); addMarker(e.tune);
      tr_.classList.add("flash"); setTimeout(() => tr_.classList.remove("flash"), 500);
      if (frozen) draw();
    });
    body.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); ev.target.click(); } });

    // ── interaction ─────────────────────────────────────────────────────────
    const xOf = (ev) => ev.clientX - cv.getBoundingClientRect().left;
    cv.addEventListener("pointermove", (ev) => { hover = xOf(ev); if (frozen) draw(); });
    cv.addEventListener("pointerleave", () => { hover = null; if (frozen) draw(); });
    cv.addEventListener("click", (ev) => {
      const x = xOf(ev); if (!geo || x < geo.L || x > geo.L + geo.pw) return;
      const f = fOfIdx(Math.floor(((x - geo.L) / geo.pw) * NB));
      const near = markers.findIndex((m) => Math.abs(L2x(m) - x) < 8);
      if (near >= 0) markers.splice(near, 1); else addMarker(f);
      if (frozen) draw();
    });
    const L2x = (f) => geo.L + ((f - F0) / (F1 - F0)) * geo.pw;

    panel.querySelector(".scope-btns").addEventListener("click", (ev) => {
      const b = ev.target.closest("button"); if (!b) return;
      if (b.dataset.act === "freeze") { frozen = !frozen; b.classList.toggle("on", frozen); b.setAttribute("aria-pressed", frozen); b.textContent = frozen ? "Resume" : "Freeze"; }
      if (b.dataset.act === "hold") { holdOn = !holdOn; b.classList.toggle("on", holdOn); b.setAttribute("aria-pressed", holdOn); if (holdOn) hold.set(tr); }
      if (b.dataset.act === "clear") markers = [];
      draw();
    });
    PF.ui.onResize(cv, draw);

    // ── main loop (runs only while the panel is on screen) ─────────────────
    let raf = 0, last = 0, rowAcc = 0, esmAcc = 0, slow = 0;
    function loop(now) {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
      if (!frozen) {
        slow += dt;
        if (!reduce || slow > 0.25) {
          const d = reduce ? slow : dt; slow = 0;
          step(d); rowAcc += d; esmAcc += d;
          if (rowAcc > 0.07) { rowAcc = 0; pushRow(); }
          if (esmAcc > 0.25) { esmAcc = 0; updateEsm(); }
        }
      }
      if (!frozen) draw();
    }
    new IntersectionObserver((e) => {
      if (e[0].isIntersecting) { if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }
      else if (raf) { cancelAnimationFrame(raf); raf = 0; }
    }, { threshold: 0.05 }).observe(panel);
    updateEsm(); draw();
    PF._scope = { addMarker, get markers() { return markers; } }; // handy for debugging in the console
  };
})();
