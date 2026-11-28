/* Section: contact + footer. */
(function () {
  const PF = window.PF;
  PF.init = PF.init || {};

  PF.sections.contact = (d) => {
    const c = d.contact;
    return `
<section id="contact" class="sec">
  <div class="wrap reveal">
    <div class="contact panel hud">
      <div>
        <p class="eyebrow">${c.eyebrow}</p>
        <h2>${c.title}</h2>
        <p class="lead">${c.lead}</p>
        <div class="cta">
          <a class="btn primary" href="mailto:${d.email}"><span class="bi">${PF.icons.mail}</span>${d.email}</a>
          <button type="button" class="btn" id="copyMail" data-mail="${d.email}"><span class="bi">${PF.icons.copy}</span>Copy</button>
        </div>
      </div>
      <div class="badge-rot" aria-hidden="true">
        <svg viewBox="0 0 160 160"><defs><path id="circ" d="M80,80 m-62,0 a62,62 0 1,1 124,0 a62,62 0 1,1 -124,0"/></defs>
          <text><textPath href="#circ" textLength="383" lengthAdjust="spacing">${d.badge}</textPath></text></svg>
        <span class="ico">${PF.icons.chip}</span>
      </div>
      <ul class="socials">
        ${c.links.filter((l) => l.url).map((l) => `<li><a href="${l.url}" target="_blank" rel="noopener"><span class="bi">${PF.icons[l.icon] || ""}</span>${l.label}<i>↗</i></a></li>`).join("")}
      </ul>
    </div>
  </div>
</section>`;
  };

  PF.sections.footer = (d) => `
<footer class="foot"><div class="wrap">
  <span>© ${new Date().getFullYear()} ${d.name}</span>
  <span>Banglore, India</span>
</div></footer>`;

  PF.init.contact = function () {
    const b = document.getElementById("copyMail");
    if (!b) return;
    b.addEventListener("click", () => {
      const done = () => PF.toast("Email copied to clipboard");
      if (navigator.clipboard) navigator.clipboard.writeText(b.dataset.mail).then(done, done); else done();
    });
  };
})();
