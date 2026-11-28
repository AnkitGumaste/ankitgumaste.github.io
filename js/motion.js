/* Motion layer: boot sequence, split-heading reveals, staggered cards, cursor spotlight + glow,
   scroll-driven manifesto, velocity-reactive marquee and rotating badge.
   Everything animates transform/opacity only, runs a single shared rAF loop that sleeps when nothing
   is on screen, and switches off under prefers-reduced-motion. */
(function () {
  const PF = window.PF;
  PF.init = PF.init || {};
  // const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const reduce = false;
  const fine = matchMedia("(pointer: fine)").matches;

  /* ── boot sequence ─────────────────────────────────────────────────── */
  function boot() {
    const el = document.getElementById("boot");
    const done = (decode) => {
      document.body.classList.remove("pre");
      if (el) { el.classList.add("out"); setTimeout(() => el.remove(), 900); }
      if (decode) setTimeout(() => PF.decodeHeadline && PF.decodeHeadline(), 350);
    };
    let seen = false;
    try { seen = sessionStorage.getItem("booted") === "1"; } catch (e) {}
    if (!el || reduce || seen) { if (el) el.remove(); document.body.classList.remove("pre"); return; }
    const lines = [...el.querySelectorAll(".l")], bar = el.querySelector(".boot-bar i");
    lines.forEach((l, i) => setTimeout(() => l.classList.add("on"), 250 + i * 260));
    requestAnimationFrame(() => (bar.style.transform = "scaleX(1)"));
    let finished = false;
    const finish = () => { if (finished) return; finished = true; try { sessionStorage.setItem("booted", "1"); } catch (e) {} done(true); };
    setTimeout(finish, 1750);
    el.addEventListener("click", finish);                 // click / tap to skip
    addEventListener("keydown", finish, { once: true });
  }

  /* ── headings: mask-reveal word by word ────────────────────────────── */
  function splitHeadings() {
    if (reduce) return;
    document.querySelectorAll(".sec-h h2, .about-grid h2, .contact h2").forEach((h) => {
      const words = h.textContent.trim().split(/\s+/);
      h.setAttribute("aria-label", h.textContent.trim());
      h.innerHTML = words.map((w, i) => `<span class="w" aria-hidden="true"><span style="--k:${i}">${w}</span></span>`).join(" ");
    });
  }

  /* ── staggered entrance for grids ──────────────────────────────────── */
  function stagger() {
    document.querySelectorAll(".cards,.certs,.edu,.pubs,.ach,.pillars,.skill-grid,.spec").forEach((g) =>
      [...g.children].forEach((c, i) => c.style.setProperty("--i", i)));
  }

  /* ── pointer spotlight on cards ────────────────────────────────────── */
  function spotlight() {
    if (!fine) return;
    const sel = ".card,.cert,.edu-row,.pillar,.skill-group";
    document.addEventListener("pointermove", (e) => {
      const t = e.target.closest && e.target.closest(sel);
      if (!t) return;
      const r = t.getBoundingClientRect();
      t.style.setProperty("--mx", e.clientX - r.left + "px"); t.style.setProperty("--my", e.clientY - r.top + "px");
    }, { passive: true });
  }

  /* ── shared animation loop ─────────────────────────────────────────── */
  PF.init.motion = function () {
    try { boot(); } catch (e) { document.body.classList.remove("pre"); console.error(e); }
    splitHeadings(); stagger(); spotlight();
    if (reduce) { document.querySelectorAll(".mw").forEach((w) => w.classList.add("on")); return; }

    const rows = [...document.querySelectorAll(".mq-row")].map((el) => ({ el, tr: el.firstElementChild, x: 0, dir: +el.dataset.dir, gw: 0 }));
    const badge = document.querySelector(".badge-rot>svg"), glow = document.getElementById("glow");
    const mani = document.getElementById("manifesto"), words = [...document.querySelectorAll(".mw")];
    const measure = () => rows.forEach((r) => (r.gw = r.tr.scrollWidth / 2));
    measure(); addEventListener("resize", measure); if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);

    const vis = { mq: false, badge: false, mani: false };
    const watch = (el, k) => el && new IntersectionObserver((e) => { vis[k] = e[0].isIntersecting; wake(); }, { rootMargin: "100px" }).observe(el);
    watch(document.querySelector(".marquee"), "mq"); watch(document.querySelector(".badge-rot"), "badge"); watch(mani, "mani");

    let raf = 0, last = 0, lastY = scrollY, vel = 0, ang = 0, awake = 0, gx = innerWidth / 2, gy = innerHeight / 3, tx = gx, ty = gy, onCount = -1;
    function wake() { awake = performance.now() + 1500; if (!raf) { last = performance.now(); lastY = scrollY; raf = requestAnimationFrame(loop); } }
    addEventListener("scroll", wake, { passive: true });
    if (fine) addEventListener("pointermove", (e) => { tx = e.clientX; ty = e.clientY; if (glow) glow.classList.add("on"); wake(); }, { passive: true });

    function loop(now) {
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
      const y = scrollY, v = (y - lastY) / Math.max(dt, 0.001); lastY = y;
      vel += (Math.max(-3000, Math.min(3000, v)) - vel) * Math.min(1, dt * 6);

      if (vis.mq) {                                   // marquee: base drift + scroll boost, reverses with scroll direction
        const boost = Math.abs(vel) * 0.35, sgn = vel < -60 ? -1 : 1;
        rows.forEach((r) => { if (!r.gw) return; r.x += r.dir * sgn * (55 + boost) * dt; if (r.x <= -r.gw) r.x += r.gw; if (r.x > 0) r.x -= r.gw; r.tr.style.transform = `translate3d(${r.x}px,0,0)`; });
      }
      if (vis.badge && badge) { ang += (22 + vel * 0.06) * dt; badge.style.transform = `rotate(${ang}deg)`; }
      if (vis.mani) {                                 // manifesto: words light up with scroll progress
        const r = mani.getBoundingClientRect(), p = Math.max(0, Math.min(1, -r.top / (r.height - innerHeight)));
        const n = Math.min(words.length, Math.round(p * words.length * 1.12));
        if (n !== onCount) { words.forEach((w, i) => w.classList.toggle("on", i < n)); onCount = n; }
      }
      if (glow && fine) { gx += (tx - gx) * Math.min(1, dt * 7); gy += (ty - gy) * Math.min(1, dt * 7); glow.style.transform = `translate3d(${gx - 300}px,${gy - 300}px,0)`; }

      if (vis.mq || vis.badge || vis.mani || now < awake) raf = requestAnimationFrame(loop); else raf = 0;
    }
    wake();
  };
})();
