/* Home Flex: Bildschirmschoner v1.1.5
   - Nur im Dashboard /dashboard-home-flex, NICHT auf dem Handy (kürzere Bildschirmseite < 600 px).
   - Startet nach X Minuten ohne Bedienung; X wird pro Gerät im Browser gespeichert (0 = aus).
   - Zeigt den aktuellen Dashboard-Hintergrund: den animierten Ring aus home-flex-ring.js (>= 1.4.0)
     vollflächig mit dem gerade konfigurierten Hintergrund. Ohne Ring nur die Hintergrundfarbe.
   - Berührung, Klick, Taste oder Mausbewegung beendet ihn; diese erste Eingabe löst nichts darunter aus.
   - Neu in 1.1.0: nach 2 Minuten Schoner dunkelt er zusätzlich ab (gegen Einbrennen), pro Gerät einstellbar: Aus / 60 % / 35 %.
   - Einstellung: Mond-Knopf in der Home-Assistant-Kopfleiste direkt links neben dem „+“ (nur auf Tablet/PC);
     wird die Leiste nicht gefunden, sitzt er fest oben rechts links neben dem System-Knopf.
   - 1.1.5: Schoner-Hintergrund fest hell (#e9edf1, Dashboard-Weiß), unabhängig vom Theme des Browsers (vorher Theme-Farbe, im Dunkelmodus schwarz). Braucht Ring >= 1.4.1.
   - 1.1.4: Knopf „Jetzt starten“ im Einstellfeld startet den Schoner sofort (auch bei „Aus“); der eigene Klick weckt ihn nicht (300 ms Schonfrist).
   - 1.1.3: Der „+“ liegt in HA als Auslöser in einem ha-dropdown; der Mond wurde bisher in dessen Menü eingefügt (unsichtbar). Jetzt vor dem Dropdown in der Kopfleiste.
   - 1.1.2: Knopf bleibt in der Kopfleiste stehen (MutationObserver setzt ihn nach HA-Neuaufbau sofort wieder ein; Wechsel in den Float-Modus erst nach 10 s ohne „+“).
   - 1.1.1: Knopf in die Kopfleiste verlegt; Klick auf eine Auswahl im Einstellfeld schloss das Feld und warf einen Fehler (behoben). */
(() => {
  const KEY = "__homeFlexScreensaverV1";
  if (window[KEY]) return;
  window[KEY] = true;

  const BASE = "/dashboard-home-flex";
  const STORE = "homeFlexScreensaverMinutes";
  const STORE_DIM = "homeFlexScreensaverDim";            // Helligkeit in %, 100 = nicht abdunkeln
  const DIM_AFTER_MS = 2 * 60000;
  const DIM_LEVELS = [100, 60, 35];
  const DEFAULT_DIM = 35;
  const DEFAULT_MIN = 10;
  const SAVER_BG = "#e9edf1";                          // fester heller Hintergrund, unabhängig vom Browser-Theme
  const PRESETS = [1, 2, 5, 10, 15, 30, 60];
  const MAX_MIN = 240;

  const onDash = () => location.pathname === BASE || location.pathname.startsWith(BASE + "/");
  const isPhone = () => Math.min(screen.width, screen.height) < 600;
  const enabledHere = () => onDash() && !isPhone();

  const readMin = () => {
    try {
      const raw = localStorage.getItem(STORE);
      if (raw === null) return DEFAULT_MIN;
      const n = Number(raw);
      return Number.isFinite(n) && n >= 0 ? Math.min(n, MAX_MIN) : DEFAULT_MIN;
    } catch (_) { return DEFAULT_MIN; }
  };
  const writeMin = (n) => { try { localStorage.setItem(STORE, String(n)); } catch (_) { /* Speicher gesperrt: gilt nur bis zum Neuladen */ } };

  const readDim = () => {
    try {
      const raw = localStorage.getItem(STORE_DIM);
      if (raw === null) return DEFAULT_DIM;
      const n = Number(raw);
      return DIM_LEVELS.includes(n) ? n : DEFAULT_DIM;
    } catch (_) { return DEFAULT_DIM; }
  };
  const writeDim = (n) => { try { localStorage.setItem(STORE_DIM, String(n)); } catch (_) { /* Speicher gesperrt */ } };

  let minutes = readMin();
  let dimPct = readDim();
  let startedAt = 0;
  let dimEl = null;
  let lastActivity = Date.now();
  let active = false;
  let fallback = null;
  let button = null, panel = null;
  let armAt = 0;                                       // bis dahin weckt keine Eingabe (der Startklick selbst)

  /* ---------- Schoner ---------- */
  const start = () => {
    if (active || !enabledHere() || document.hidden) return;
    if (panel) closePanel();
    const ring = window.homeFlexRing;
    if (!(ring && ring.setFullscreen(true, SAVER_BG))) {
      // Ohne Ring (alte Version/noch nicht bereit): einfarbige Fläche im Hintergrundton
      fallback = document.createElement("div");
      fallback.style.cssText = `position:fixed;inset:0;z-index:2147483000;cursor:none;background:${SAVER_BG};`;
      document.body.appendChild(fallback);
    }
    active = true;
    startedAt = Date.now();
    armAt = startedAt + 300;
    if (button) button.style.display = "none";
    ["pointerdown", "touchstart", "mousedown", "click", "keydown", "wheel"].forEach((t) => window.addEventListener(t, wakeEvent, { capture: true, passive: false }));
    mx = null; my = null;
    window.addEventListener("pointermove", wakeMove, true);
  };

  const stop = () => {
    if (!active) return;
    active = false;
    ["pointerdown", "touchstart", "mousedown", "click", "keydown", "wheel"].forEach((t) => window.removeEventListener(t, wakeEvent, true));
    window.removeEventListener("pointermove", wakeMove, true);
    try { window.homeFlexRing && window.homeFlexRing.setFullscreen(false); } catch (_) { /* Ring schon entfernt */ }
    if (fallback) { fallback.remove(); fallback = null; }
    if (dimEl) { dimEl.remove(); dimEl = null; }
    lastActivity = Date.now();
    updateButton();
  };

  // Die erste Eingabe beendet nur den Schoner und erreicht keine Kachel darunter
  const wakeEvent = (e) => { e.stopPropagation(); e.preventDefault(); if (Date.now() < armAt) return; stop(); };
  let mx = null, my = null;
  const wakeMove = (e) => {
    if (Date.now() < armAt) return;
    if (mx === null) { mx = e.clientX; my = e.clientY; return; }
    if (Math.abs(e.clientX - mx) + Math.abs(e.clientY - my) > 12) { mx = null; my = null; e.stopPropagation(); stop(); }
  };

  /* ---------- Aktivität ---------- */
  const touch = () => { if (!active) lastActivity = Date.now(); };
  ["pointerdown", "pointermove", "keydown", "wheel", "touchstart"].forEach((t) => window.addEventListener(t, touch, { capture: true, passive: true }));

  setInterval(() => {
    if (active) {
      // Dashboard verlassen oder Ring verschwunden: Schoner beenden
      if (!enabledHere()) { stop(); return; }
      // nach 2 Minuten Schoner zusätzlich abdunkeln (Schutz vor Einbrennen)
      if (dimPct < 100 && !dimEl && Date.now() - startedAt >= DIM_AFTER_MS) {
        dimEl = document.createElement("div");
        dimEl.style.cssText = `position:fixed;inset:0;z-index:2147483001;pointer-events:none;background:#000;opacity:0;transition:opacity 4s ease;`;
        document.body.appendChild(dimEl);
        requestAnimationFrame(() => { if (dimEl) dimEl.style.opacity = String((100 - dimPct) / 100); });
      }
      return;
    }
    updateButton();
    if (minutes > 0 && enabledHere() && Date.now() - lastActivity >= minutes * 60000) start();
  }, 5000);

  /* ---------- Einstellung ---------- */
  const MDI_PLUS = "M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z";
  const MOON_PATH = "M17.75 4.09l-2.53 1.94 1.01 3.04-2.6-1.88-2.6 1.88 1.01-3.04-2.53-1.94h3.12L13.63 1l1 3.09h3.12M21.25 11l-1.83 1.4.67 2.16-1.84-1.34-1.84 1.34.67-2.16L15.25 11h2.27l.7-2.16.7 2.16h2.33M12 22a10 10 0 0 1-3.4-19.4A8.5 8.5 0 0 0 20.6 15.4 10 10 0 0 1 12 22z";
  const STYLE_FLOAT = "position:fixed;top:calc(var(--header-height, 56px) + 14px);right:60px;width:36px;height:36px;border:0;border-radius:50%;background:#e9edf1;color:#566c66;"
    + "box-shadow:-3px -3px 6px #fff,3px 3px 6px #c6cbd1;z-index:1500;cursor:pointer;opacity:.7;display:flex;align-items:center;justify-content:center;padding:0;";
  const STYLE_PANEL = "position:fixed;top:60px;right:12px;width:min(300px,calc(100vw - 24px));padding:14px;border-radius:22px;background:#e9edf1;color:#3d4d48;"
    + "box-shadow:-6px -6px 12px #fff,6px 6px 12px #c6cbd1;z-index:2147483002;font:13px/1.35 var(--paper-font-body1_-_font-family,system-ui,sans-serif);";
  const CHIP = (on) => `border:0;border-radius:14px;padding:6px 11px;margin:0 6px 8px 0;cursor:pointer;color:#3d4d48;font:inherit;background:#e9edf1;`
    + (on ? "box-shadow:inset 3px 3px 6px #c6cbd1,inset -3px -3px 6px #fff;font-weight:650;" : "box-shadow:-3px -3px 6px #fff,3px 3px 6px #c6cbd1;");

  const label = (n) => (n === 0 ? "Aus" : n === 1 ? "1 Min." : n + " Min.");

  const renderPanel = () => {
    if (!panel) return;
    panel.innerHTML = "";
    const title = document.createElement("div");
    title.style.cssText = "font-weight:650;margin-bottom:4px;";
    title.textContent = "Bildschirmschoner";
    const sub = document.createElement("div");
    sub.style.cssText = "color:#6f7c78;font-size:12px;margin-bottom:10px;";
    sub.textContent = "Startet nach Ruhezeit – gilt nur für dieses Gerät.";
    panel.append(title, sub);
    const go = document.createElement("button");
    go.type = "button"; go.textContent = "Jetzt starten"; go.style.cssText = CHIP(false) + "margin-bottom:12px;font-weight:650;";
    go.addEventListener("click", () => { start(); });
    panel.appendChild(go);
    const row = document.createElement("div");
    [0, ...PRESETS].forEach((n) => {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = label(n); b.style.cssText = CHIP(n === minutes);
      b.addEventListener("click", () => { setMinutes(n); renderPanel(); });
      row.appendChild(b);
    });
    panel.appendChild(row);
    const custom = document.createElement("label");
    custom.style.cssText = "display:flex;align-items:center;gap:8px;color:#6f7c78;font-size:12px;";
    custom.append("Eigene Zeit (Min.)");
    const inp = document.createElement("input");
    inp.type = "number"; inp.min = "0"; inp.max = String(MAX_MIN); inp.step = "1"; inp.value = String(minutes);
    inp.style.cssText = "width:70px;border:0;border-radius:12px;padding:6px 8px;background:#e9edf1;color:#3d4d48;font:inherit;box-shadow:inset 3px 3px 6px #c6cbd1,inset -3px -3px 6px #fff;";
    inp.addEventListener("change", () => {
      const n = Math.round(Number(inp.value));
      if (Number.isFinite(n) && n >= 0) { setMinutes(Math.min(n, MAX_MIN)); }
      renderPanel();
    });
    custom.appendChild(inp);
    panel.appendChild(custom);
    const dimTitle = document.createElement("div");
    dimTitle.style.cssText = "color:#6f7c78;font-size:12px;margin:12px 0 8px;";
    dimTitle.textContent = "Abdunkeln nach 2 Min. Schoner (gegen Einbrennen)";
    panel.appendChild(dimTitle);
    const dimRow = document.createElement("div");
    DIM_LEVELS.forEach((n) => {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = n === 100 ? "Aus" : n + " %"; b.style.cssText = CHIP(n === dimPct);
      b.addEventListener("click", () => { dimPct = n; writeDim(n); renderPanel(); });
      dimRow.appendChild(b);
    });
    panel.appendChild(dimRow);
  };

  const setMinutes = (n) => { minutes = n; writeMin(n); lastActivity = Date.now(); updateButton(); };
  const closePanel = () => { if (panel) { panel.remove(); panel = null; } };
  const openPanel = () => {
    if (panel) { closePanel(); return; }
    panel = document.createElement("div");
    panel.style.cssText = STYLE_PANEL;
    renderPanel();
    document.body.appendChild(panel);
    try {
      const r = button.getBoundingClientRect();
      if (r && r.bottom > 0) panel.style.top = Math.round(r.bottom + 8) + "px";
    } catch (_) { /* Standardposition */ }
  };
  // Klick außerhalb schließt das Feld – Klicks auf den Knopf oder im Feld nicht (auch nicht im Schatten-DOM der Kopfleiste)
  document.addEventListener("click", (e) => {
    if (!panel) return;
    const path = typeof e.composedPath === "function" ? e.composedPath() : [e.target];
    if (path.includes(panel) || (button && path.includes(button))) return;
    closePanel();
  }, true);

  // Shadow-Root der Lovelace-Kopfleiste
  const getHeaderRoot = () => {
    try {
      const ha = document.querySelector("home-assistant");
      const main = ha.shadowRoot.querySelector("home-assistant-main");
      const panelEl = main.shadowRoot.querySelector("ha-panel-lovelace");
      return panelEl.shadowRoot.querySelector("hui-root").shadowRoot || null;
    } catch (_) { return null; }
  };

  // Den „+“ in der Home-Assistant-Kopfleiste finden (Symbol-Pfad oder Beschriftung)
  const findHeaderPlus = () => {
    try {
      const root = getHeaderRoot();
      if (!root) return null;
      const items = Array.from(root.querySelectorAll("ha-icon-button"));
      const hit = items.find((b) => b.path === MDI_PLUS
        || (b.getAttribute && b.getAttribute("path") === MDI_PLUS)
        || /^(hinzuf|add)/i.test(String(b.label || (b.getAttribute && b.getAttribute("label")) || "")));
      if (!hit) return null;
      // Der „+“ steckt als Auslöser in einem ha-dropdown: der Mond muss davor, nicht ins Menü
      return (hit.closest && hit.closest("ha-dropdown")) || hit;
    } catch (_) { return null; }
  };

  const removeButton = () => { closePanel(); if (button) { button.remove(); button = null; } };

  const makeButton = (plus) => {
    let el;
    if (plus && plus.parentNode) {
      el = document.createElement("ha-icon-button");
      el.path = MOON_PATH;
      el.label = "Bildschirmschoner einstellen";
      el.dataset.mode = "header";
      plus.parentNode.insertBefore(el, plus);
    } else {
      el = document.createElement("button");
      el.type = "button";
      el.style.cssText = STYLE_FLOAT;
      el.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="${MOON_PATH}"/></svg>`;
      el.dataset.mode = "float";
      document.body.appendChild(el);
    }
    el.id = "home-flex-screensaver-button";
    el.setAttribute("aria-label", "Bildschirmschoner einstellen");
    el.addEventListener("click", (e) => { e.stopPropagation(); openPanel(); });
    return el;
  };

  const FLOAT_AFTER_MS = 10000;
  let missingSince = 0;
  let obs = null, obsRoot = null, obsPending = false;

  // Kopfleiste beobachten: HA baut sie gern neu auf und wirft dabei fremde Elemente raus
  const watchHeader = () => {
    if (typeof MutationObserver === "undefined") return;
    const root = getHeaderRoot();
    if (!root || root === obsRoot) return;
    if (obs) obs.disconnect();
    obsRoot = root;
    obs = new MutationObserver(() => {
      if (obsPending) return;
      obsPending = true;
      requestAnimationFrame(() => { obsPending = false; updateButton(); });
    });
    obs.observe(root, { childList: true, subtree: true });
  };

  const updateButton = () => {
    const show = enabledHere() && !active;
    if (!show) { if (button && !active) removeButton(); else if (button) button.style.display = "none"; return; }
    if (!document.body) return;
    const plus = findHeaderPlus();
    const mode = button ? button.dataset.mode : null;
    if (plus) missingSince = 0; else if (!missingSince) missingSince = Date.now();
    if (plus && plus.parentNode) {
      if (button && mode === "header") {
        // gleichen Knopf wieder einsetzen (Einstellfeld bleibt offen)
        if (!button.isConnected || button.nextElementSibling !== plus) plus.parentNode.insertBefore(button, plus);
      } else { removeButton(); button = makeButton(plus); }
      button.style.display = "";
    } else if (Date.now() - missingSince >= FLOAT_AFTER_MS) {
      if (!(button && mode === "float" && button.isConnected)) { removeButton(); button = makeButton(null); }
      button.style.display = "flex";
    } else {
      return; // „+“ fehlt nur kurz (HA baut neu auf): Zustand halten
    }
    button.title = "Bildschirmschoner: " + label(minutes);
    watchHeader();
  };

  window.addEventListener("location-changed", () => setTimeout(updateButton, 50));
  updateButton();
})();
