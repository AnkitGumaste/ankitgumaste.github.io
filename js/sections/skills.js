/* Section: skills — grouped chips; hovering/tapping a skill lights up the projects that use it. */
(function () {
  const PF = window.PF;
  PF.init = PF.init || {};

  PF.sections.skills = (d) => {
    const s = d.skills;
    return `
<section id="skills" class="sec">
  <div class="wrap reveal">
    <header class="sec-h"><p class="eyebrow">${s.eyebrow}</p><h2>${s.title}</h2><p class="lead">${s.lead}</p></header>
    <div class="skill-grid">
      ${s.groups.map((g) => `
      <div class="skill-group panel c-${g.color}">
        <h3>${g.name}</h3>
        <div class="skill-chips">${g.items.map((i) => `<button type="button" class="skill" data-skill="${i}">${i}</button>`).join("")}</div>
      </div>`).join("")}
    </div>
    <p class="skill-hint" id="skillHint" aria-live="polite">&nbsp;</p>
  </div>
</section>`;
  };

  const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

  PF.init.skills = function () {
    const d = PF.data, items = [...d.experience.work, ...d.projects.items];
    const text = items.map((p) => norm(p.title + " " + p.desc + " " + p.tags.join(" ")));
    const alias = { "digitalsignalprocessing": ["dsp"], "digitalcircuitdesign": ["rtl"], "xilinxvivado": ["vivado"], "matlaboctave": ["matlab"], "pythonbasic": ["python"] };
    const match = (skill) => {
      const k = norm(skill), keys = [k].concat(alias[k] || []);
      return items.filter((p, i) => p.tags.some((t) => keys.includes(norm(t))) || keys.some((q) => q.length > 2 && text[i].includes(q)));
    };
    const hint = document.getElementById("skillHint");
    let pinned = null;
    function light(skill) {
      const hits = skill ? match(skill) : [];
      document.body.classList.toggle("hl-on", !!skill && hits.length > 0);
      document.querySelectorAll(".card").forEach((c) => c.classList.toggle("hl", hits.some((h) => h.id === c.dataset.id)));
      hint.innerHTML = !skill ? "&nbsp;" : hits.length ? `<b>${skill}</b> → ${hits.map((h) => h.title).join(" · ")}` : `<b>${skill}</b> — not used in the listed work`;
    }
    document.querySelectorAll(".skill").forEach((b) => {
      b.addEventListener("mouseenter", () => !pinned && light(b.dataset.skill));
      b.addEventListener("mouseleave", () => !pinned && light(null));
      b.addEventListener("focus", () => !pinned && light(b.dataset.skill));
      b.addEventListener("blur", () => !pinned && light(null));
      b.addEventListener("click", () => {
        const same = pinned === b; document.querySelectorAll(".skill.pin").forEach((x) => x.classList.remove("pin"));
        pinned = same ? null : b; if (pinned) b.classList.add("pin"); light(pinned ? b.dataset.skill : null);
      });
    });
  };
})();
