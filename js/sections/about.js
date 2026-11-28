/* Section: about — short bio, three focus pillars, spec sheet. */
(function () {
  const PF = window.PF;
  PF.sections.about = (d) => {
    const a = d.about;
    return `
<section id="about" class="sec">
  <div class="wrap reveal">
    <div class="about-grid">
      <div>
        <p class="eyebrow">${a.eyebrow}</p>
        <h2>${a.title}</h2>
        ${a.text.map((t) => `<p class="body">${t}</p>`).join("")}
        <dl class="spec">${a.spec.map((s) => `<div><dt>${s[0]}</dt><dd>${s[1]}</dd></div>`).join("")}</dl>
      </div>
      <div class="pillars">
        ${a.pillars.map((p) => `
        <article class="pillar panel">
          <span class="ico">${PF.icons[p.icon] || ""}</span>
          <div><h3>${p.title}</h3><p>${p.text}</p></div>
        </article>`).join("")}
      </div>
    </div>
  </div>
</section>`;
  };
})();
