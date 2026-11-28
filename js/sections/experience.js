/* Section: experience — current role + EW work highlights (cards). */
(function () {
  const PF = window.PF;
  PF.sections.experience = (d) => {
    const e = d.experience, j = e.job;
    return `
<section id="experience" class="sec">
  <div class="wrap reveal">
    <header class="sec-h"><p class="eyebrow">${e.eyebrow}</p><h2>${e.title}</h2></header>
    <article class="job panel hud">
      <div class="job-h"><div><h3>${j.role}</h3><p class="org">${j.org} <span>· ${d.base}</span></p></div><span class="period">${j.period}</span></div>
      <p class="job-t">${j.text}</p>
      <div class="chips">${j.tags.map((t) => `<span class="chip">${t}</span>`).join("")}</div>
    </article>
    <h3 class="sub-h">${e.workTitle}</h3>
        ${e.work.length ? `<div class="cards cards-2">${e.work.map(PF.cardHTML).join("")}</div>` : `<div class="soon-box"><span class="pulse-dot"></span>Coming soon — results will be added here.</div>`}  
  </div>
</section>`;
  };
})();
