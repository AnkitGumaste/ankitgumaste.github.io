/* Entry point: render every section from PF.data, then run each section's init().
   To add a section: create js/sections/yours.js (PF.sections.yours = d => html; PF.init.yours = () => {…}),
   add the <script> tag in index.html, add it to `order` below, and (optionally) a nav link in index.html. */
(function () {
  const PF = window.PF, d = PF.data;
  const order = ["hero", "manifesto", "marquee", "about", "experience", "skills", "projects", "education", "certifications", "publications", "achievements", "contact"];
  document.getElementById("app").innerHTML = order.map((k) => PF.sections[k](d)).join("") + PF.sections.footer(d);

  // init order matters a little: projects before skills (skills reads the cards)
  ["hero", "manifesto", "projects", "skills", "contact", "effects", "motion"].forEach((k) => {
    try { PF.init[k] && PF.init[k](); } catch (e) { console.error("init failed:", k, e); }
  });
})();
