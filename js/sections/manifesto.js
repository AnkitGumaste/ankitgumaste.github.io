/* Sections: manifesto (scroll-driven sentence with inline icons) and marquee band. */
(function () {
  const PF = window.PF;
  PF.init = PF.init || {};

  /** "I design [[chip]] **digital logic** …" → word/icon tokens. */
  function tokens(str) {
    const out = [], re = /(\[\[\w+\]\]|\*\*[^*]+\*\*[,.;:!?]*|\S+)/g; let m, g = 0;
    while ((m = re.exec(str))) {
      const t = m[0];
      if (t.startsWith("[[")) out.push({ icon: t.slice(2, -2) });
      else if (t.startsWith("**")) { t.replace(/\*\*([^*]+)\*\*/, "$1").split(/\s+/).forEach((w) => out.push({ w, hl: g % 2 })); g++; out.push({ gap: 1 }); }
      else out.push({ w: t });
    }
    return out.filter((t, i, a) => !(t.gap && !a[i + 1]));
  }

  PF.sections.manifesto = (d) => {
    const m = d.manifesto, tk = tokens(m.text), plain = m.text.replace(/\[\[\w+\]\]\s*/g, "").replace(/\*\*/g, "");
    return `
<section class="mani" id="manifesto" aria-label="${plain.replace(/"/g, "&quot;")}">
  <div class="mani-in wrap">
    <div>
      <p class="eyebrow">${m.eyebrow}</p>
      <p class="mani-p" aria-hidden="true">${tk.filter((t) => !t.gap).map((t) =>
        t.icon ? `<span class="mw mi">${PF.icons[t.icon] || ""}</span> `
        : `<span class="mw ${t.hl !== undefined ? "hl c" + t.hl : ""}">${t.w}</span> `).join("")}</p>
    </div>
  </div>
</section>`;
  };

  PF.sections.marquee = (d) => `
<div class="marquee" aria-hidden="true">
  ${d.marquee.map((row, i) => `<div class="mq-row ${i % 2 ? "out" : ""}" data-dir="${i % 2 ? 1 : -1}"><div class="mq-track" data-src="${row.map((t) => `<span class='mq-i'>${t}</span><i class='mq-s'>◆</i>`).join("").replace(/"/g, "&quot;")}"></div></div>`).join("")}
</div>`;

  PF.init.manifesto = function () {
    // fill each marquee track with enough repeats to cover wide screens (two identical halves for a seamless loop)
    document.querySelectorAll(".mq-track").forEach((tr) => {
      const g = tr.dataset.src, probe = document.createElement("div");
      probe.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap"; probe.className = "mq-track"; probe.innerHTML = g; tr.parentNode.appendChild(probe);
      const w = probe.scrollWidth || 1; probe.remove();
      const reps = Math.max(1, Math.ceil((innerWidth * 1.25) / w));
      tr.innerHTML = g.repeat(reps) + g.repeat(reps);
    });
  };
})();
