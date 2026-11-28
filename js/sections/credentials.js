/* Sections: education, certifications, publications, achievements. */
(function () {
  const PF = window.PF;
  const head = (s) => `<header class="sec-h"><p class="eyebrow">${s.eyebrow}</p><h2>${s.title}</h2></header>`;

  PF.sections.education = (d) => `
<section id="education" class="sec"><div class="wrap reveal">
  ${head(d.education)}
  <div class="edu">${d.education.items.map((e) => `
    <article class="edu-row panel">
      <span class="yrs">${e.years}</span>
      <div><h3>${e.title}</h3><p>${e.where}</p></div>
      <div class="edu-stat"><b>${e.stat}</b><span>${e.statLabel}</span></div>
    </article>`).join("")}</div>
</div></section>`;

  PF.sections.certifications = (d) => `
<section id="certifications" class="sec"><div class="wrap reveal">
  ${head(d.certifications)}
  <div class="certs">${d.certifications.items.map((c) => `
    <article class="cert panel ${c.badge ? "soon" : ""}">
      <span class="ico">${PF.icons.cert}</span>
      <h3>${c.title}${c.badge ? `<span class="badge">${c.badge}</span>` : ""}</h3>
      <p>${c.text}</p>
      ${c.tags.length ? `<div class="chips">${c.tags.map((t) => `<span class="chip">${t}</span>`).join("")}</div>` : ""}
    </article>`).join("")}</div>
</div></section>`;

  PF.sections.publications = (d) => `
<section id="publications" class="sec"><div class="wrap reveal">
  ${head(d.publications)}
  <div class="pubs">${d.publications.items.map((p) => `
    <article class="pub panel hud">
      <div class="pub-main">
        <p class="kick">${p.venue}</p>
        <h3>${p.title}</h3>
        <p>${p.text}</p>
        ${p.link ? `<a class="go" href="${p.link}" target="_blank" rel="noopener">${p.linkLabel}</a>` : ""}
      </div>
      <div class="pub-stats">
        ${p.stats.map((s) => `<div><b>${s[0]}</b><span>${s[1]}</span></div>`).join("")}
        <em>${p.note}</em>
      </div>
    </article>`).join("")}</div>
</div></section>`;

  PF.sections.achievements = (d) => `
<section id="achievements" class="sec"><div class="wrap reveal">
  ${head(d.achievements)}
  <div class="ach">${d.achievements.items.map((a) => `
    <article class="panel ach-i"><span class="ico">${PF.icons[a.icon] || ""}</span><div><h3>${a.title}</h3><p>${a.text}</p></div></article>`).join("")}</div>
</div></section>`;
})();
