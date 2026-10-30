/* Home Flex: animierter Hintergrund – fließender Schleier-Ring (eigene Nachbildung, Canvas)
   Nur im Dashboard /dashboard-home-flex, liegt hinter allen Kacheln, Klicks gehen durch.
   Einflug beim Laden des Dashboards, danach fließt der Ring endlos. v1.5.1 – mittig im Dashboard-Bereich, auch bei offenem Seitenmenü.
   Neu in 1.5.1: setPulse(fn, gain) – Stärke 0…1 (Standard 1); Ausschlag deutlich größer.
   Neu in 1.5.0: setPulse(fn) – fn() liefert 0…1 (Schlag); die Bänder schlagen kurz weiter aus und leuchten auf.
   Neu in 1.4.1: setFullscreen(on, bg) – optionaler fester Hintergrund (sonst Theme-Farbe).
   Neu in 1.4.0: window.homeFlexRing.setFullscreen(on) – für den Bildschirmschoner (home-flex-screensaver.js);
   zeigt denselben Ring vollflächig über allem, mit dem aktuell konfigurierten Dashboard-Hintergrund. */
(() => {
  const BASE = "/dashboard-home-flex";
  const CFG = {
    color: [96, 102, 178],      // Strähnen (lila-blau), passt auf das helle Neumorph-Grau
    glow: [70, 72, 150],        // kräftigere Kante
    strands: 7,                 // Anzahl Seidenbänder
    lines: 30,                  // feine Linien je Band
    rx: 0.40, ry: 0.27,         // Ring-Größe relativ zum Fenster
    cx: 0.5, cy: 0.5,           // Mitte
    fps: 30,
    intro: 3.2,                 // Sekunden: Rauchfäden ziehen sich zum Ring zusammen
    flow: Infinity,             // danach endlos weiterfließen (Zahl = Sekunden bis zum Anhalten)
    settle: 2.5,                // … sanft abbremsen und als ruhiger Ring stehen bleiben
  };
  const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  let canvas, ctx, raf = 0, t0 = 0, last = 0, host = null, w = 0, h = 0, dpr = 1, seeds = [];

  const rnd = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
  const makeSeeds = (n) => Array.from({ length: n }, (_, i) => ({
    ph: rnd(i, 1) * Math.PI * 2, ph2: rnd(i, 2) * Math.PI * 2, off: (rnd(i, 3) - 0.5),
    amp: 0.35 + rnd(i, 4) * 0.65, sp: 0.6 + rnd(i, 5) * 0.8, start: rnd(i, 6) * Math.PI * 2,
    a: 0.55 + rnd(i, 7) * 0.45, tw: 2 + Math.floor(rnd(i, 8) * 3), len: i % 3 === 2 ? 0.55 + rnd(i, 9) * 0.3 : 1,
  }));

  const findView = () => {
    try {
      const ha = document.querySelector("home-assistant");
      const main = ha.shadowRoot.querySelector("home-assistant-main");
      const panel = main.shadowRoot.querySelector("ha-panel-lovelace");
      const root = panel.shadowRoot.querySelector("hui-root");
      return root.shadowRoot.querySelector("#view");
    } catch (_) { return null; }
  };

  const resize = () => {
    if (!canvas) return;
    const redraw = done;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = w < 600 ? 5 : CFG.strands;
    if (seeds.length !== n) seeds = makeSeeds(n);
    if (redraw) draw(performance.now(), true);
  };

  const ease = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);

  let done = false;
  let full = false;                                        // Bildschirmschoner: vollflächig über allem
  let pulseFn = null;                                      // Takt: liefert 0…1 (1 = genau auf dem Schlag)
  let pulseGain = 1;                                       // Stärke des Zuckens 0…1
  // Zeit läuft normal, bremst am Ende weich ab und bleibt dann stehen
  const timeAt = (real) => {
    const T1 = CFG.intro + CFG.flow, S = CFG.settle;
    if (real <= T1) return real;
    const x = Math.min(1, (real - T1) / S);
    return T1 + S * (x - x * x / 2);                       // Geschwindigkeit fällt linear auf 0
  };
  const draw = (now, force) => {
    const real = (now - t0) / 1000;
    const end = CFG.intro + CFG.flow + CFG.settle;
    if (!force) {
      if (real < end) raf = requestAnimationFrame(draw); else { raf = 0; done = true; }
      if (document.hidden && !done) return;
      if (now - last < 1000 / CFG.fps && !done) return;
      last = now;
    }
    const t = timeAt(Math.min(real, end));
    ctx.clearRect(0, 0, w, h);
    // Mitte und Größe nach dem sichtbaren Dashboard-Bereich (ohne Seitenmenü und Kopfleiste)
    let L = 0, T = 0, AW = w, AH = h;
    if (host && host.isConnected && !full) {
      const r = host.getBoundingClientRect();
      L = Math.max(0, r.left); T = Math.max(0, r.top);
      AW = Math.max(1, Math.min(w, r.right) - L); AH = Math.max(1, h - T);
    }
    const cx = L + AW * CFG.cx, cy = T + AH * CFG.cy;
    const RX = Math.min(AW, AH * 1.9) * CFG.rx, RY = Math.min(AH, AW * 0.75) * CFG.ry;
    let pz = 0;
    if (pulseFn) { try { pz = Math.max(0, Math.min(1, Number(pulseFn()) || 0)) * pulseGain; } catch (_) { pz = 0; } }
    const band = Math.min(RX, RY) * 0.13 * (1 + 1.2 * pz);  // wie weit die Bänder um den Ring pendeln (+ Schlag)
    const W = Math.min(RX, RY) * 0.32 * (1 + 0.6 * pz);     // Breite eines Seidenbands (+ Schlag)
    const k = ease(t / CFG.intro);                         // 0 → 1 Einflug
    const small = w < 600;
    const steps = small ? 150 : 240;
    const lines = small ? 14 : CFG.lines;
    ctx.lineCap = "round";
    ctx.lineWidth = 0.6;
    const xs = new Float32Array(steps + 1), ys = new Float32Array(steps + 1), nx = new Float32Array(steps + 1), ny = new Float32Array(steps + 1), ww = new Float32Array(steps + 1);
    for (const s of seeds) {
      // Band = Mittellinie + Breite; die Breite dreht sich (cos) → Band verdrillt sich wie Seide
      const span = Math.PI * 2 * (0.12 + 0.88 * k) * s.len;
      const scatter = (1 - k) * (0.8 + s.amp) * Math.min(RX, RY) * 1.1;
      const rot = s.start * (1 - k) + t * 0.16 * s.sp + s.ph;
      for (let j = 0; j <= steps; j++) {
        const th = rot + (j / steps) * span;
        const wave = Math.sin(th * 2 + s.ph + t * 0.7 * s.sp) * 0.6 + Math.sin(th * 3 - s.ph2 + t * 0.45) * 0.4;
        const r = band * (s.off + wave * s.amp) + scatter * Math.sin(th * 1.3 + s.ph2);
        const ex = Math.cos(th), ey = Math.sin(th);
        xs[j] = cx + (RX + r) * ex;
        ys[j] = cy + (RY + r * 0.85) * ey + (1 - k) * Math.sin(th * 2 + s.ph2) * RY * 0.4;
        nx[j] = ex; ny[j] = ey * 0.85;                     // Richtung quer zum Ring
        const fade = Math.sin(Math.PI * (j / steps));     // Enden laufen spitz aus
        ww[j] = W * s.amp * Math.cos(th * s.tw + s.ph2 + t * 0.8 * s.sp) * (s.len < 1 ? fade : 1);
      }
      const pulse = 0.6 + 0.4 * Math.sin(rot * 2 + t * 0.6);
      for (let l = 0; l < lines; l++) {
        const f = l / (lines - 1) - 0.5;
        const edge = Math.abs(f) > 0.42;                   // Außenkanten etwas kräftiger
        const c = edge ? CFG.glow : CFG.color;
        const al = Math.min(1, (edge ? 0.35 : 0.11) * pulse * (0.35 + 0.65 * k) * s.a * (1 + 1.2 * pz));
        ctx.strokeStyle = `rgba(${c[0]},${c[1]},${c[2]},${al})`;
        ctx.beginPath();
        for (let j = 0; j <= steps; j++) {
          const x = xs[j] + nx[j] * ww[j] * f, y = ys[j] + ny[j] * ww[j] * f;
          j ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.stroke();
      }
    }
  };

  const attach = () => {
    const onDash = location.pathname.startsWith(BASE);
    const view = onDash ? findView() : null;
    if (!view) { if (canvas && !onDash) { cancelAnimationFrame(raf); raf = 0; canvas.remove(); canvas = null; host = null; t0 = 0; done = false; } return; }
    if (canvas && host === view && canvas.isConnected) return;
    if (!canvas) {
      canvas = document.createElement("canvas");
      canvas.id = "home-flex-ring";
      canvas.setAttribute("aria-hidden", "true");
      
      ctx = canvas.getContext("2d");
    }
    // Canvas und Regeln direkt in den Schatten-Baum von hui-root legen – NICHT in #view
    // (dort würden sie als Inhalt mit angeordnet und das Layout verschieben)
    const root = view.getRootNode();
    host = view;
    view.querySelectorAll(":scope > #home-flex-ring, :scope > style#home-flex-ring-css").forEach((e) => e.remove());
    if (!root.querySelector("style#home-flex-ring-css")) {
      const st = document.createElement("style");
      st.id = "home-flex-ring-css";
      st.textContent = "style#home-flex-ring-css{display:none !important;}#home-flex-ring{position:fixed;inset:0;width:100vw;height:100vh;z-index:0;pointer-events:none;display:block;}"
        + "#view > hui-view, #view > hui-sections-view, #view > hui-masonry-view, #view > hui-panel-view { position:relative; z-index:1; }";
      root.appendChild(st);
    }
    view.before(canvas);
    const fresh = !t0;
    resize();
    if (reduce) { t0 = performance.now() - 1e6; done = true; draw(performance.now(), true); return; }
    if (fresh) { t0 = performance.now(); last = 0; done = false; raf = requestAnimationFrame(draw); }
    else if (done) draw(performance.now(), true);
  };


  // Hintergrund des Dashboards so lesen, wie Home Assistant ihn gerade anwendet (Theme bzw. --lovelace-background)
  const currentBackground = () => {
    try {
      const cs = getComputedStyle(host.getRootNode().host);
      return cs.getPropertyValue("--lovelace-background").trim() || cs.getPropertyValue("--primary-background-color").trim() || "#e9edf1";
    } catch (_) { return "#e9edf1"; }
  };
  window.homeFlexRing = {
    version: "1.5.1",
    ready: () => !!(canvas && canvas.isConnected),
    setPulse(fn, gain) {
      pulseFn = typeof fn === "function" ? fn : null;
      const g = Number(gain);
      pulseGain = Number.isFinite(g) ? Math.max(0, Math.min(1, g)) : 1;
      return true;
    },
    setFullscreen(on, bg) {
      if (!canvas || !canvas.isConnected) return false;
      full = !!on;
      canvas.style.cssText = full ? `z-index:2147483000;pointer-events:auto;cursor:none;background:${bg || currentBackground()};` : "";
      resize();
      draw(performance.now(), true);
      return true;
    },
  };

  window.addEventListener("resize", resize);
  if (window.ResizeObserver) { const ro = new ResizeObserver(() => { if (done && canvas) draw(performance.now(), true); }); setInterval(() => { if (host && !host.__hfRo) { host.__hfRo = 1; ro.observe(host); } }, 1500); }
  window.addEventListener("location-changed", () => setTimeout(attach, 50));
  setInterval(attach, 1500);
  attach();
})();
