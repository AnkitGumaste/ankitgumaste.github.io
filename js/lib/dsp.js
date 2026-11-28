/* Tiny DSP toolbox used by the Signal Lab demos. No dependencies. */
(function () {
  const PF = (window.PF = window.PF || {});
  const D = (PF.dsp = {});

  /** Seeded PRNG (mulberry32) so noise is repeatable and sliders feel smooth. */
  D.rng = function (seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  /** Standard-normal sample from a uniform generator (Box–Muller). */
  D.randn = function (r) {
    let u = 0;
    while (u === 0) u = r();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r());
  };

  /** In-place iterative radix-2 FFT. re/im are Float64Array of power-of-two length. */
  D.fft = function (re, im) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) {
      let bit = n >> 1;
      for (; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) {
        let t = re[i]; re[i] = re[j]; re[j] = t;
        t = im[i]; im[i] = im[j]; im[j] = t;
      }
    }
    for (let len = 2; len <= n; len <<= 1) {
      const ang = (-2 * Math.PI) / len, wr = Math.cos(ang), wi = Math.sin(ang), half = len >> 1;
      for (let i = 0; i < n; i += len) {
        let cr = 1, ci = 0;
        for (let k = 0; k < half; k++) {
          const a = i + k, b = a + half;
          const xr = re[b] * cr - im[b] * ci, xi = re[b] * ci + im[b] * cr;
          re[b] = re[a] - xr; im[b] = im[a] - xi;
          re[a] += xr; im[a] += xi;
          const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t;
        }
      }
    }
  };

  /** In-place inverse FFT (conjugate trick). */
  D.ifft = function (re, im) {
    const n = re.length;
    for (let i = 0; i < n; i++) im[i] = -im[i];
    D.fft(re, im);
    for (let i = 0; i < n; i++) { re[i] /= n; im[i] = -im[i] / n; }
  };

  /** Window of length N. sym=true → symmetric (FIR design), false → periodic (spectral analysis). */
  D.win = function (name, N, sym) {
    const w = new Float64Array(N), M = sym ? N - 1 : N;
    for (let n = 0; n < N; n++) {
      const x = (2 * Math.PI * n) / (M || 1);
      switch (name) {
        case "hann": w[n] = 0.5 - 0.5 * Math.cos(x); break;
        case "hamming": w[n] = 0.54 - 0.46 * Math.cos(x); break;
        case "blackman": w[n] = 0.42 - 0.5 * Math.cos(x) + 0.08 * Math.cos(2 * x); break;
        default: w[n] = 1;
      }
    }
    return w;
  };

  D.db = (x) => 20 * Math.log10(Math.max(x, 1e-12));
})();
