/* Section: hero (headline, operator card, live spectrum analyzer panel).
   The analyzer itself is drawn by js/hero-scope.js. */
(function () {
  const PF = (window.PF = window.PF || {});
  PF.sections = PF.sections || {};

  const S = (p) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  /** Inline icon set shared by all sections. */
  PF.icons = {
    spectrum: S('<path d="M4 20V13M9 20V5M14 20V10M19 20V3"/>'),
    pulse: S('<path d="M2 12h5l2-7 3 14 3-10 2 3h5"/>'),
    chip: S('<rect x="6.5" y="6.5" width="11" height="11" rx="1.5"/><path d="M10 3v3.5M14 3v3.5M10 17.5V21M14 17.5V21M3 10h3.5M3 14h3.5M17.5 10H21M17.5 14H21"/>'),
    lib: S('<path d="M12 3 3 8l9 5 9-5-9-5Z"/><path d="m3 13 9 5 9-5"/>'),
    game: S('<rect x="3" y="7" width="18" height="11" rx="5"/><path d="M8 10.5v4M6 12.5h4"/><circle cx="15.5" cy="11.5" r=".6"/><circle cx="17.5" cy="13.5" r=".6"/>'),
    gh: S('<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 6l-3 12"/>'),
    in: S('<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M8 11v5M8 8v.01M12 16v-5M12 13c0-1.5 1-2 2-2s2 .7 2 2.2V16"/>'),
    yt: S('<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="m10 9.5 5 2.5-5 2.5Z"/>'),
    mail: S('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 7 8.5 6 8.5-6"/>'),
    copy: S('<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7.5a2 2 0 0 0 2 2h2.5"/>'),
    check: S('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
    star: S('<path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8L12 3.5Z"/>'),
    cap: S('<path d="m2.5 9.5 9.5-5 9.5 5-9.5 5-9.5-5Z"/><path d="M6.5 12v4.5c0 1 2.5 2.5 5.5 2.5s5.5-1.5 5.5-2.5V12"/>'),
    doc: S('<path d="M6.5 3.5h8l4 4v13h-12v-17Z"/><path d="M14 3.5V8h4.5M9 12.5h6M9 16h6"/>'),
    cert: S('<circle cx="12" cy="9.5" r="5"/><path d="m9 14 -1.5 6.5 4.5-2.5 4.5 2.5L15 14"/>'),
  };

  PF.sections.hero = (d) => `
<section class="hero" id="home">
  <div class="wrap">
    <div class="hero-top">
      <div class="hero-copy">
        <p class="eyebrow"><span class="pulse-dot"></span>${d.hero.eyebrow}</p>
        <h1>${d.hero.headline}</h1>
        <p class="lead">${d.hero.sub}</p>
        <div class="cta">
          <a class="btn primary" href="#projects">View projects</a>
          <a class="btn" href="#contact">Get in touch</a>
          <a class="cue" href="#manifesto"><i></i>Explore</a>
        </div>
      </div>
      <aside class="idcard panel hud" aria-label="Operator card">
        <div class="idcard-h"><span>// OPERATOR</span><span id="clock" title="Local time, Bangalore">--:--:-- IST</span></div>
        <dl>
          <div><dt>CALLSIGN</dt><dd>${d.callsign}</dd></div>
          <div><dt>ROLE</dt><dd>${d.role}</dd></div>
          <div><dt>COMPANY</dt><dd>${d.company}</dd></div>
          <div><dt>BASE</dt><dd>${d.base}</dd></div>
          <div><dt>FOCUS</dt><dd>DSP / EW</dd></div>
          <div><dt>STATUS</dt><dd class="ok"><i></i>${d.status}</dd></div>
        </dl>
      </aside>
    </div>

    <div class="scope panel hud" id="scopePanel">
      <div class="scope-bar">
        <span class="live"><i></i>SIMULATED RF ENVIRONMENT</span>
        <span>CF 10.000 GHz</span><span>SPAN 4.000 GHz</span><span>RBW 7.8 MHz</span><span>REF −20 dBm</span>
        <div class="scope-btns">
          <button type="button" data-act="freeze" aria-pressed="false">Freeze</button>
          <button type="button" data-act="hold" class="on" aria-pressed="true">Peak hold</button>
          <button type="button" data-act="clear">Clear markers</button>
        </div>
      </div>
      <div class="scope-main">
        <canvas id="scope" aria-label="Live simulated RF spectrum and waterfall. Hover to read frequency and power; click to place markers."></canvas>
        <aside class="esm" aria-label="Detected emitters">
          <h4>ESM report <small>(simulated)</small></h4>
          <table><thead><tr><th>ID</th><th>Emitter</th><th>GHz</th><th>dBm</th></tr></thead><tbody id="esmBody"></tbody></table>
          <p class="hint">Hover the plot to read the spectrum. Click to drop a marker. Click a row to tune a marker to that emitter.</p>
        </aside>
      </div>
    </div>
  </div>
</section>`;
})();
