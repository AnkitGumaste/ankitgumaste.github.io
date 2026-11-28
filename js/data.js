/* ──────────────────────────────────────────────────────────────────────────
   EDIT THIS FILE to change your content. Everything text-based on the site
   comes from here. Content currently mirrors your old site (ankitgumaste.github.io).
   HTML is allowed inside strings (e.g. <em>, <b>).
   ────────────────────────────────────────────────────────────────────────── */
window.PF = window.PF || {};
PF.data = {
  name: "Ankit Gumaste",
  callsign: "ankit",
  role: "RTL Design Engineer",
  company: "Coreel Technologies",
  base: "Bangalore, India",
  email: "ankitgumaste@gmail.com",
  status: "Open to collaborations",


  hero: {
    eyebrow: "DSP · FPGA · ELECTRONIC WARFARE",
    // wrap words in <span class="hl"> (mint) or <span class="hl2" id="decode"> (amber, animated)
    headline: '<span class="hl">FPGA & RTL Design Engineer</span> — <span class="hl2" id="decode">Radar, EW & Real-Time Signal Processing</span>',
    // headline: 'Turning <span class="hl">raw RF</span> into <span class="hl2" id="decode">decisions</span> — in real time, in silicon.',
    sub: "RTL design engineer building FPGA and DSP implementations for electronic-warfare systems — VHDL in Vivado, with MATLAB / Octave for prototyping.",
  },

  manifesto: {
    eyebrow: "WHAT I DO",
    // [[icon]] = inline icon (chip | spectrum | pulse | lib …); **bold** = highlighted words
    text: "I design [[chip]] **digital logic** for FPGAs, turn [[spectrum]] **signals** into decisions for [[pulse]] **electronic warfare** systems",
  },

  marquee: [
    ["VHDL", "Vivado", "RFSoC", "Tcl", "MATLAB / Octave"],
    ["Electronic warfare", "Signal processing", "RTL design", "FPGA", "Radar fingerprinting"],
  ],
  badge: "RTL DESIGN • FPGA • DSP • ELECTRONIC WARFARE • ",

  about: {
    eyebrow: "ABOUT",
    title: "Digital design, from spec to silicon",
    text: [
        "I’m an Electronics and Communication Engineer with a focus on digital design and FPGA development. Since joining CoreEL Technologies in August 2024, I have specialized in writing robust VHDL and leveraging Xilinx Vivado to execute the complete FPGA design lifecycle—from architecture specification to hardware validation. My current work directly supports the development of mission-critical Electronic Warfare systems."
    ],
    pillars: [
      { icon: "chip", title: "Digital design & RTL", text: "VHDL and Verilog architectures for FPGAs, taken from specification to validation in Vivado." },
      { icon: "spectrum", title: "Digital signal processing", text: "Algorithms prototyped in MATLAB / Octave, then implemented as RTL blocks." },
      { icon: "pulse", title: "Electronic warfare", text: "Contributing to an EW system: receiver warning and jamming, fingerprinting, waveform generation." },
    ],
    spec: [
      ["ROLE", "RTL Design Engineer"],
      ["COMPANY", "Coreel Technologies"],
      ["SINCE", "August 2024"],
      ["DEGREE", "B.E. Electronics & Communication · 2024"],
      ["LANGUAGES", "VHDL · Tcl"],
    ],
  },

  experience: {
    eyebrow: "EXPERIENCE",
    title: "Where I work",
    job: {
      role: "RTL Design Engineer", org: "Coreel Technologies", period: "Aug 2024 – Present",
      text: "Digital design and FPGA RTL architectures for Electronic Warfare systems on RFSoC.",
      tags: ["EW systems", "RFSoC", "RTL", "DSP", "VHDL", "Vivado", "MATLAB / Octave", "Tcl"],
    },
    workTitle: "Work highlights",
    work: [
      { id: "rwj", viz: "spectro", kicker: "EW system", title: "RWJ — Receiver Warning Jammer",
        desc: "Will be updated soon",
        tags: ["EW systems", "RFSoC", "RTL"] },
      { id: "nn", viz: "nn", kicker: "FPGA · ANN", title: "Neural network on RFSoC FPGA",
        desc: "Will be updated soon",
        tags: ["RFSoC", "Neural network", "DSP"] },
      // { id: "rfps", viz: "iq", kicker: "EW · DSP", title: "RFPS — Radar Fingerprinting System",
      //   desc: "A fingerprinting algorithm prototyped in MATLAB / Octave, with several of its blocks implemented in RTL.",
      //   tags: ["MATLAB / Octave", "RTL", "DSP", "VHDL"] },
    ],
    // work: [],
    // workLater: [],
  },

  skills: {
    eyebrow: "SKILLS",
    title: "Toolbox",
    lead: "Hover or tap a skill to light up the work that uses it.",
    groups: [
      { name: "Core", color: "phos", items: ["VHDL", "Digital circuit design", "Digital signal processing"] },
      { name: "Scripting", color: "amber", items: ["Tcl", "Python (basic)"] },
      { name: "Tools", color: "blue", items: ["Xilinx Vivado", "MATLAB / Octave", "WaveVision"] },
    ],
  },

  projects: {
    eyebrow: "PROJECTS",
    title: "Academic projects",
    lead: "Design and verification work from my degree.",
    items: [
      { id: "ahb", viz: "bus", kicker: "RTL · Bus verification", title: "AMBA AHB-to-APB Bridge",
        desc: "Design and verification of a standard AMBA bridge between the AHB and APB buses.",
        tags: ["RTL", "Bus verification", "AMBA"], link: "https://github.com/AnkitGumaste/AHB2APB-Bridge", linkLabel: "View on GitHub ↗" },
      { id: "gds", viz: "gdsii", kicker: "ASIC flow · Layout", title: "RTL to GDSII — Johnson counter",
        desc: "A complete RTL-to-GDSII flow, taking a Johnson counter from RTL through to layout.",
        tags: ["ASIC flow", "Layout"], link: "https://github.com/AnkitGumaste/RTL-to-GDSII", linkLabel: "View on GitHub ↗" },
      { id: "jpeg", viz: "dct", kicker: "DSP · Compression", title: "JPEG Compression (2D-DCT)",
        desc: "Image compression built on a 2D discrete cosine transform.",
        tags: ["DSP", "DCT", "Compression"], link: "https://github.com/AnkitGumaste/JPEG_Compression", linkLabel: "View on GitHub ↗" },
    ],
  },

  education: {
    eyebrow: "EDUCATION",
    title: "Education",
    items: [
      { years: "2020 – 2024", title: "B.E. in Electronics and Communication", where: "Shri Dharmasthala Manjunatheshwara College of Engineering and Technology, Dharwad", stat: "9.49", statLabel: "CGPA" },
      { years: "2018 – 2020", title: "Pre-University", where: "FIITJEE Junior College, Narayanguda", stat: "90%", statLabel: "11th & 12th" },
      { years: "Schooling", title: "Class 10", where: "S.R. Bommai Rotary Public School, Hubli", stat: "91%", statLabel: "Class 10" },
    ],
  },

  certifications: {
    eyebrow: "CERTIFICATIONS",
    title: "Certifications",
    items: [
      { title: "VHDL for an FPGA Engineer with Vivado Design Suite", text: "The Vivado design flow, VHDL fundamentals, modelling styles, FSMs, testbenches and memories.", tags: ["ASIC flow", "SoC basics"] },
      { title: "VLSI Design", text: "Introduction to VLSI, Verilog, digital design concepts and FSMs.", tags: ["CMOS", "Verification"] },
      { title: "VSD Physical Design Flow", text: "Basics of the physical design flow.", tags: [], badge: "Coming soon" },
    ],
  },

  publications: {
    eyebrow: "PUBLICATIONS",
    title: "Publications",
    items: [
      { title: "2D-DCT JPEG compression performance analysis", venue: "IEEE ICAISC-2023", link: "https://doi.org/10.1109/ICAISC58445.2023.10199973", linkLabel: "DOI 10.1109/ICAISC58445.2023.10199973 ↗",
        text: "Performance analysis of JPEG compression built on the 2D discrete cosine transform.",
        stats: [["26.42 : 1", "compression ratio"], ["31.95 dB", "PSNR"], ["0.0007", "MSE"]], note: "at Q-factor 50" },
      { title: "Low-power 6T SRAM techniques at 45 nm", venue: "International Journal of Engineering Research and Applications", link: "", linkLabel: "",
        text: "Compares sleep transistors, transistor stacking and forced stack in Cadence Virtuoso. MTCMOS proved the most effective.",
        stats: [["1.462 µW", "before"], ["6.55 pW", "with MTCMOS"]], note: "power consumption" },
    ],
  },

  achievements: {
    eyebrow: "ACHIEVEMENTS",
    title: "Achievements",
    items: [{ icon: "star", title: "Academic excellence", text: "CGPA of 9.49 in my undergraduate degree." }],
  },

  contact: {
    eyebrow: "CONTACT",
    title: "Let's close the link.",
    lead: "Open to collaborations, opportunities and interesting signal-processing problems.",
    // Empty url hides a link.
    links: [
      { label: "LinkedIn", url: "https://www.linkedin.com/in/ankitgumaste/", icon: "in" },
      { label: "GitHub", url: "https://github.com/AnkitGumaste", icon: "gh" },
    ],
  },
};
