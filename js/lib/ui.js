/* Shared UI helpers: canvas fitting, plot axes, control builders. */
(function () {
  const PF = (window.PF = window.PF || {});
  const U = (PF.ui = {});
  U.mono = '"IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

  let _c;
  /** Theme colours read once from CSS variables (single source of truth: style.css). */
  U.colors = function () {
    if (_c) return _c;
    const s = getComputedStyle(document.documentElement);
    const g = (k) => s.getPropertyValue(k).trim();
    _c = {
      bg: g("--bg"), panel: g("--panel"), line: g("--line"), line2: g("--line2"),
      ink: g("--ink"), mut: g("--mut"), dim: g("--dim"),
      phos: g("--phos"), amber: g("--amber"), red: g("--red"), blue: g("--blue"),
    };
    return _c;
  };

  /** Size a canvas to its CSS box at device-pixel-ratio and return a ready 2D context. */
  U.fit = function (cv) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = cv.getBoundingClientRect();
    const w = Math.max(10, Math.round(r.width)), h = Math.max(10, Math.round(r.height));
    if (cv.width !== w * dpr || cv.height !== h * dpr) { cv.width = w * dpr; cv.height = h * dpr; }
    const ctx = cv.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h, dpr };
  };

  U.onResize = function (el, cb) {
    if ("ResizeObserver" in window) new ResizeObserver(() => cb()).observe(el);
    else window.addEventListener("resize", cb);
  };

  function niceStep(raw) {
    const p = Math.pow(10, Math.floor(Math.log10(raw))), r = raw / p;
    return (r < 1.5 ? 1 : r < 3.5 ? 2 : r < 7.5 ? 5 : 10) * p;
  }
  /** "Nice" tick positions between a and b, roughly n of them. */
  U.ticks = function (a, b, n) {
    const step = niceStep((b - a) / n), out = [];
    for (let v = Math.ceil(a / step - 1e-9) * step; v <= b + step * 1e-6; v += step) out.push(+v.toFixed(10));
    return out;
  };

  /**
   * Draw grid + tick labels for a plot box and return coordinate mappers.
   * o: { x0,x1,y0,y1, xt,yt (tick arrays), xf,yf (formatters), xl,yl (axis labels) }
   */
  U.plot = function (ctx, box, o) {
    const C = U.colors();
    const X = (v) => box.x + ((v - o.x0) / (o.x1 - o.x0)) * box.w;
    const Y = (v) => box.y + box.h - ((v - o.y0) / (o.y1 - o.y0)) * box.h;
    ctx.save();
    ctx.font = "10px " + U.mono;
    ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(130,170,200,.10)";
    ctx.fillStyle = C.dim;
    ctx.textBaseline = "middle";
    ctx.textAlign = "right";
    (o.yt || []).forEach((v) => {
      const y = Math.round(Y(v)) + 0.5;
      ctx.beginPath(); ctx.moveTo(box.x, y); ctx.lineTo(box.x + box.w, y); ctx.stroke();
      ctx.fillText(o.yf ? o.yf(v) : v, box.x - 6, y);
    });
    ctx.textBaseline = "top";
    ctx.textAlign = "center";
    (o.xt || []).forEach((v) => {
      const x = Math.round(X(v)) + 0.5;
      ctx.beginPath(); ctx.moveTo(x, box.y); ctx.lineTo(x, box.y + box.h); ctx.stroke();
      ctx.fillText(o.xf ? o.xf(v) : v, x, box.y + box.h + 5);
    });
    ctx.strokeStyle = C.line2;
    ctx.strokeRect(box.x + 0.5, box.y + 0.5, box.w - 1, box.h - 1);
    ctx.fillStyle = C.mut;
    if (o.xl) { ctx.textAlign = "right"; ctx.textBaseline = "bottom"; ctx.fillText(o.xl, box.x + box.w, box.y + box.h + 27); }
    if (o.yl) { ctx.save(); ctx.translate(11, box.y + box.h / 2); ctx.rotate(-Math.PI / 2); ctx.textAlign = "center"; ctx.textBaseline = "top"; ctx.fillText(o.yl, 0, -11); ctx.restore(); }
    ctx.restore();
    return { X, Y };
  };

  /** Small text tag inside a plot. */
  U.label = function (ctx, text, x, y, color, align) {
    ctx.save();
    ctx.font = "500 10px " + U.mono;
    ctx.fillStyle = color || U.colors().mut;
    ctx.textAlign = align || "left";
    ctx.textBaseline = "top";
    ctx.fillText(text, x, y);
    ctx.restore();
  };

  /**
   * Build a control panel. specs: [{key,type:'range'|'seg'|'select'|'check',label,value, ...}]
   * range: min,max,step,fmt(v)   seg/select: options:[[value,label],…]   show:(state)=>bool
   * Returns { state, set(key,val), refresh() }.
   */
  U.controls = function (parent, specs, onChange) {
    const state = {}, rows = {}, outs = {};
    const api = {};
    function fmtOf(s, v) { return s.fmt ? s.fmt(v) : v; }
    specs.forEach((s) => {
      state[s.key] = s.value;
      const row = document.createElement("div");
      row.className = "ctl";
      if (s.type === "range") {
        row.innerHTML = `<label><span>${s.label}</span><output></output></label><input type="range" min="${s.min}" max="${s.max}" step="${s.step}" value="${s.value}" aria-label="${s.label}">`;
        const inp = row.querySelector("input"), out = row.querySelector("output");
        out.textContent = fmtOf(s, s.value);
        inp.addEventListener("input", () => { state[s.key] = +inp.value; out.textContent = fmtOf(s, +inp.value); onChange(state, s.key); });
        outs[s.key] = { inp, out };
      } else if (s.type === "seg") {
        row.innerHTML = `<label><span>${s.label}</span></label><div class="seg" role="group" aria-label="${s.label}">${s.options.map((o) => `<button type="button" data-v="${o[0]}">${o[1]}</button>`).join("")}</div>`;
        const btns = [...row.querySelectorAll("button")];
        const paint = () => btns.forEach((b) => b.classList.toggle("on", b.dataset.v === String(state[s.key])));
        btns.forEach((b) => b.addEventListener("click", () => {
          const raw = s.options.find((o) => String(o[0]) === b.dataset.v)[0];
          state[s.key] = raw; paint(); onChange(state, s.key);
        }));
        paint();
        outs[s.key] = { paint };
      } else if (s.type === "select") {
        row.innerHTML = `<label><span>${s.label}</span></label><select aria-label="${s.label}">${s.options.map((o) => `<option value="${o[0]}">${o[1]}</option>`).join("")}</select>`;
        const sel = row.querySelector("select");
        sel.value = s.value;
        sel.addEventListener("change", () => { state[s.key] = sel.value; onChange(state, s.key); });
        outs[s.key] = { sel };
      } else if (s.type === "check") {
        row.innerHTML = `<label class="chk"><input type="checkbox" ${s.value ? "checked" : ""}><span>${s.label}</span></label>`;
        const inp = row.querySelector("input");
        inp.addEventListener("change", () => { state[s.key] = inp.checked; onChange(state, s.key); });
        outs[s.key] = { inp };
      }
      rows[s.key] = row;
      parent.appendChild(row);
    });
    api.state = state;
    api.refresh = function () {
      specs.forEach((s) => { if (s.show) rows[s.key].style.display = s.show(state) ? "" : "none"; });
    };
    api.set = function (key, val) {
      state[key] = val;
      const o = outs[key], s = specs.find((x) => x.key === key);
      if (o && o.inp && s.type === "range") { o.inp.value = val; o.out.textContent = fmtOf(s, val); }
      if (o && o.paint) o.paint();
    };
    api.refresh();
    return api;
  };

  /** Row of read-out tiles. Returns update({key: value}). */
  U.readouts = function (parent, items) {
    parent.classList.add("ro-grid");
    parent.innerHTML = items.map((i) => `<div class="ro"><span>${i[1]}</span><b data-k="${i[0]}">—</b></div>`).join("");
    const els = {};
    parent.querySelectorAll("b").forEach((b) => (els[b.dataset.k] = b));
    return (vals) => { for (const k in vals) if (els[k]) els[k].textContent = vals[k]; };
  };
})();
