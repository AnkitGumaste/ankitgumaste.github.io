
/* Page-level effects: nav, scroll progress, reveal-on-scroll, headline "decode", toast, clock. */
(function () {
  const PF = window.PF;
  PF.init = PF.init || {};
  // const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const reduce = false;

  PF.toast = function (msg) {
    const t = document.getElementById("toast");
    t.textContent = msg; t.classList.add("show");
    clearTimeout(PF._tt); PF._tt = setTimeout(() => t.classList.remove("show"), 2000);
  };

  /** Headline word "decodes" from noise. Called once the boot sequence finishes. */
  PF.decodeHeadline = function () {
    const dec = document.getElementById("decode");
    if (!dec || reduce) return;
    const final = dec.textContent, glyphs = "01<>/\\#%&$=+*";
    let f = 0; const total = 26;
    dec.style.display = "inline-block"; dec.style.minWidth = dec.getBoundingClientRect().width + "px";
    const iv = setInterval(() => {
      f++;
      dec.textContent = final.split("").map((ch, i) => (i < (f / total) * final.length * 1.1 ? ch : glyphs[(Math.random() * glyphs.length) | 0])).join("");
      if (f >= total) { clearInterval(iv); dec.textContent = final; }
    }, 40);
  };

  PF.init.effects = function () {
    // scroll progress + scroll-spy
    const bar = document.getElementById("progress");
    const links = [...document.querySelectorAll("#nav a")];
    const secs = links.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
    function onScroll() {
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.width = (max > 0 ? (scrollY / max) * 100 : 0) + "%";
      let cur = -1;
      secs.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * 0.4) cur = i; });
      links.forEach((a, i) => a.classList.toggle("on", i === cur));
    }
    addEventListener("scroll", onScroll, { passive: true }); onScroll();

    // mobile menu
    const btn = document.getElementById("menuBtn"), nav = document.getElementById("nav");
    btn.addEventListener("click", () => { const o = nav.classList.toggle("open"); btn.setAttribute("aria-expanded", o); });
    links.forEach((a) => a.addEventListener("click", () => { nav.classList.remove("open"); btn.setAttribute("aria-expanded", false); }));

    // reveal on scroll
    const els = document.querySelectorAll(".reveal");
    if (reduce || !("IntersectionObserver" in window)) els.forEach((e) => e.classList.add("in"));
    else {
      const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.08 });
      els.forEach((e) => io.observe(e));
    }

    // IST clock in the operator card
    const clk = document.getElementById("clock");
    if (clk) {
      const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
      const tick = () => (clk.textContent = fmt.format(new Date()) + " IST");
      tick(); setInterval(tick, 1000);
    }
  };
})();
