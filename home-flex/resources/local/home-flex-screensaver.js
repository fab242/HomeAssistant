/* Home Flex: Bildschirmschoner v1.3.0
   - Nur im Dashboard /dashboard-home-flex, NICHT auf dem Handy (kürzere Bildschirmseite < 600 px).
   - Startet nach X Minuten ohne Bedienung; X wird pro Gerät im Browser gespeichert (0 = aus).
   - Zeigt den aktuellen Dashboard-Hintergrund: den animierten Ring aus home-flex-ring.js (>= 1.4.0)
     vollflächig mit dem gerade konfigurierten Hintergrund. Ohne Ring nur die Hintergrundfarbe.
   - Berührung, Klick, Taste oder Mausbewegung beendet ihn; diese erste Eingabe löst nichts darunter aus.
   - Neu in 1.1.0: nach 2 Minuten Schoner dunkelt er zusätzlich ab (gegen Einbrennen), pro Gerät einstellbar: Aus / 60 % / 35 %.
   - Einstellung: Mond-Knopf direkt links neben dem Home-Flex-System-Knopf (gleiche Höhe, 8 px Abstand, nur auf Tablet/PC);
     ohne System-Knopf sitzt er fest oben rechts.
   - 1.3.0: Nur bei pausierter/gestoppter Musik zusätzliche feine, durchgehend fließende Seidenlinien und dezente Uhr,
     als separate Ebene. Originalring bleibt unverändert.
   - 1.2.4: Einstellmodus mit „Fertig“ oder erneutem Mond-Klick beenden; Schoner läuft weiter.
   - 1.2.3: Zucken stärker und einstellbar (Leicht/Mittel/Stark), Taktlage verschiebbar (±25/100 ms, ½ Schlag), pro Gerät;
     „Takt einstellen“ startet den Schoner mit offenem Einstellfeld (Klicks darin wecken nicht). Braucht Ring >= 1.5.1.
   - 1.2.2: Ring zuckt im Takt (Ring >= 1.5.0): Tempo/Taktstart aus beat_bpm/beat_offset_ms des Spotify-Flex-Players,
     nur bei beat_confidence >= 0,3 und laufender Wiedergabe; ohne Taktdaten kein Zucken.
   - 1.2.1: Musik-Anzeige ohne Kartenrahmen, Größe aus der Ring-Ellipse berechnet (passt in den Kreis).
   - 1.2.0: Musik-Anzeige: spielt media_player.spotify_flex_player, zeigt der Schoner mittig eine neumorphe Karte
     (Cover, Titel, Künstler, Album, Fortschritt mit verstrichener Zeit und Restzeit) – nur lesend, pro Gerät abschaltbar.
   - 1.1.8: Ersatzposition ohne System-Knopf 8 px unter der Kopfleiste (wie System-Knopf v1.1.2).
   - 1.1.7: Knopf 32×32 px (gleich groß wie der System-Knopf v1.1.1), Symbol 18 px.
   - 1.1.6: Mond-Knopf aus der Kopfleiste genommen und neben den System-Knopf gesetzt (Position aus dessen Lage berechnet); Kopfleisten-Logik entfernt.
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
  const PLAYER = "media_player.spotify_flex_player";   // wie die Spotify Flex Flow Card
  const STORE_MUSIC = "homeFlexScreensaverMusic";        // "0" = Musik-Anzeige aus
  const MUSIC_HIDE_MS = 3000;                            // nach Pause/Stop so lange warten, dann ausblenden
  const BEAT_MIN_CONF = 0.3;                             // darunter kein Zucken (unsicherer Takt)
  const BEAT_DECAY_MS = 160;                             // so schnell klingt ein Schlag ab
  const STORE_SHIFT = "homeFlexBeatShiftMs";             // Taktlage verschieben (ms, pro Gerät)
  const STORE_HALF = "homeFlexBeatHalf";                 // "1" = um einen halben Schlag versetzt
  const STORE_GAIN = "homeFlexBeatGain";                 // leicht | mittel | stark
  const GAINS = { leicht: 0.35, mittel: 0.65, stark: 1 };
  const GAIN_LABEL = { leicht: "Leicht", mittel: "Mittel", stark: "Stark" };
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
  const readMusic = () => { try { return localStorage.getItem(STORE_MUSIC) !== "0"; } catch (_) { return true; } };
  const writeMusic = (on) => { try { localStorage.setItem(STORE_MUSIC, on ? "1" : "0"); } catch (_) { /* Speicher gesperrt */ } };
  const readKey = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch (_) { return d; } };
  const writeKey = (k, v) => { try { localStorage.setItem(k, String(v)); } catch (_) { /* Speicher gesperrt */ } };

  let minutes = readMin();
  let dimPct = readDim();
  let startedAt = 0;
  let dimEl = null;
  let lastActivity = Date.now();
  let active = false;
  let fallback = null;
  let button = null, panel = null;
  let armAt = 0;                                       // bis dahin weckt keine Eingabe (der Startklick selbst)
  let musicOn = readMusic();
  let beatShift = Math.max(-1000, Math.min(1000, Math.round(Number(readKey(STORE_SHIFT, 0)) || 0)));
  let beatHalf = readKey(STORE_HALF, "0") === "1";
  let beatGain = GAINS[readKey(STORE_GAIN, "stark")] !== undefined ? readKey(STORE_GAIN, "stark") : "stark";
  let tuning = false;                                    // Schoner zum Einstellen: Einstellfeld bleibt offen
  let musicEl = null, musicTimer = 0, musicIdleSince = 0;


  /* ---------- Ambient-Seidenlinien (nur Schoner, Originalring bleibt unverändert) ---------- */
  const AMBIENT_PERIOD = 12;                          // Bewegung ohne Neustart; Sinusphase schließt nahtlos
  const AMBIENT_FPS = 20;                            // eigene, begrenzte Zeichenrate
  const AMBIENT_WISPS = [
    { start: 3.20, span: 1.95, rx: 475, ry: 215, phase: .50, width: 44, alpha: 1.00 },
    { start: 4.78, span: 1.55, rx: 485, ry: 205, phase: 1.74, width: 40, alpha: .84 },
    { start: .16, span: 1.85, rx: 480, ry: 204, phase: 2.85, width: 45, alpha: .94 },
    { start: 1.25, span: 1.75, rx: 470, ry: 217, phase: 4.15, width: 42, alpha: .90 },
  ];
  const AMBIENT_STEPS = 175, AMBIENT_LINES = 30;
  const ambientX = new Float32Array(AMBIENT_STEPS + 1);
  const ambientY = new Float32Array(AMBIENT_STEPS + 1);
  const ambientNx = new Float32Array(AMBIENT_STEPS + 1);
  const ambientNy = new Float32Array(AMBIENT_STEPS + 1);
  const ambientWidths = new Float32Array(AMBIENT_STEPS + 1);
  let ambientCanvas = null, ambientCtx = null, ambientClock = null, ambientRaf = 0;
  let ambientVisible = false, ambientLast = 0, ambientEpoch = 0;
  let ambientWasPlaying = false, ambientResumeAt = 0;
  const ambientReduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  const resizeAmbient = () => {
    if (!ambientCanvas || !ambientCtx) return;
    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 1), 1.5);
    ambientCanvas.width = Math.round(window.innerWidth * dpr);
    ambientCanvas.height = Math.round(window.innerHeight * dpr);
    ambientCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ambientLast = 0;
  };

  const drawAmbient = (now) => {
    ambientRaf = 0;
    if (!active || !ambientVisible || !ambientCtx || !ambientCanvas || document.hidden) return;
    if (!ambientReduceMotion && now - ambientLast < 1000 / AMBIENT_FPS) {
      ambientRaf = requestAnimationFrame(drawAmbient);
      return;
    }
    ambientLast = now;
    const w = window.innerWidth, h = window.innerHeight, ctx = ambientCtx;
    const cx = w * .5, cy = h * .5;
    const rx0 = Math.min(w, h * 1.9) * .40;
    const ry0 = Math.min(h, w * .75) * .27;
    const scaleX = rx0 / 384, scaleY = ry0 / 145.8, scale = Math.min(scaleX, scaleY);
    const sec = ambientReduceMotion ? 0 : (now - ambientEpoch) / 1000;
    const theta = 2 * Math.PI * (sec % AMBIENT_PERIOD) / AMBIENT_PERIOD;
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = .52;
    for (let i = 0; i < AMBIENT_WISPS.length; i++) {
      const s = AMBIENT_WISPS[i];
      const drift = .12 * Math.sin(theta + s.phase) - .045 * Math.sin(s.phase);
      const rx = s.rx * scaleX + 5 * scale * Math.sin(theta + s.phase);
      const ry = s.ry * scaleY + 4 * scale * Math.cos(theta + s.phase);
      for (let j = 0; j <= AMBIENT_STEPS; j++) {
        const u = j / AMBIENT_STEPS, th = s.start + s.span * u + drift;
        const wave = .60 * Math.sin(th * 2 + s.phase + .42 * Math.sin(theta + .19 * i))
          + .40 * Math.sin(th * 3 - s.phase + .28 * Math.sin(theta + .28 * i + 1));
        const r = scale * (13 * Math.sin(th * 1.5 + s.phase * .8 + .25 * Math.sin(theta + 1.2 * i)) + 19 * wave);
        ambientX[j] = cx + (rx + r) * Math.cos(th);
        ambientY[j] = cy + (ry + r * .8) * Math.sin(th);
        ambientNx[j] = Math.cos(th);
        ambientNy[j] = Math.sin(th) * .81;
        const fade = Math.pow(Math.sin(Math.PI * u), 1.8);
        ambientWidths[j] = scale * s.width * Math.cos(th * (3 + (i % 2)) + s.phase + .55 * Math.sin(theta + .5 * i)) * fade;
      }
      const pulse = .78 + .22 * Math.sin(theta + s.phase);
      for (let l = 0; l < AMBIENT_LINES; l++) {
        const f = l / (AMBIENT_LINES - 1) - .5, edge = Math.abs(f) > .42;
        const alpha = (edge ? .095 : .038) * pulse * s.alpha;
        ctx.strokeStyle = "rgba(" + (edge ? "70,72,150" : "96,102,178") + "," + alpha + ")";
        ctx.beginPath();
        for (let j = 0; j <= AMBIENT_STEPS; j++) {
          const x = ambientX[j] + ambientNx[j] * ambientWidths[j] * f;
          const y = ambientY[j] + ambientNy[j] * ambientWidths[j] * f;
          if (j) ctx.lineTo(x, y); else ctx.moveTo(x, y);
        }
        ctx.stroke();
      }
    }
    ctx.restore();
    if (!ambientReduceMotion) ambientRaf = requestAnimationFrame(drawAmbient);
  };

  const runAmbient = () => {
    if (!ambientVisible || !ambientCtx || document.hidden || ambientRaf) return;
    ambientRaf = requestAnimationFrame(drawAmbient);
  };
  const clockAmbient = () => {
    if (!ambientClock) return;
    const d = new Date();
    ambientClock.textContent = String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
  };
  const showAmbient = (show) => {
    if (!ambientCanvas || !ambientClock || ambientVisible === show) return;
    ambientVisible = show;
    if (!show && ambientRaf) { cancelAnimationFrame(ambientRaf); ambientRaf = 0; }
    ambientCanvas.style.opacity = show ? "1" : "0";
    ambientClock.style.opacity = show ? "1" : "0";
    if (show) { clockAmbient(); runAmbient(); }
  };
  const updateAmbient = (playing) => {
    if (!active || !ambientCanvas) return;
    clockAmbient();
    if (playing) {
      ambientWasPlaying = true;
      ambientResumeAt = 0;
      showAmbient(false);
      return;
    }
    if (ambientWasPlaying) {
      if (!ambientResumeAt) ambientResumeAt = Date.now() + MUSIC_HIDE_MS;
      if (Date.now() < ambientResumeAt) return;
      ambientWasPlaying = false;
      ambientResumeAt = 0;
    }
    showAmbient(true);
  };
  const clearAmbient = () => {
    if (ambientRaf) { cancelAnimationFrame(ambientRaf); ambientRaf = 0; }
    if (ambientCanvas) ambientCanvas.remove();
    if (ambientClock) ambientClock.remove();
    ambientCanvas = null; ambientCtx = null; ambientClock = null;
    ambientVisible = false; ambientWasPlaying = false; ambientResumeAt = 0;
  };
  const initAmbient = () => {
    clearAmbient();
    try {
      const el = document.createElement("canvas");
      el.id = "home-flex-ambient-silk";
      el.setAttribute("aria-hidden", "true");
      el.style.cssText = "position:fixed;inset:0;width:100vw;height:100vh;z-index:2147483001;pointer-events:none;opacity:0;transition:opacity .85s ease;";
      document.body.appendChild(el);
      ambientCanvas = el;
      ambientCtx = el.getContext("2d");
      if (!ambientCtx) { clearAmbient(); return; }
      const clock = document.createElement("div");
      clock.id = "home-flex-ambient-clock";
      clock.style.cssText = "position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);"
        + "z-index:2147483001;pointer-events:none;opacity:0;transition:opacity .85s ease;"
        + "font:200 clamp(28px,4.4vw,56px)/1 'Helvetica Neue',Arial,sans-serif;"
        + "color:rgba(70,76,121,.50);letter-spacing:3.4px;font-variant-numeric:tabular-nums;"
        + "text-shadow:0 1px 0 rgba(255,255,255,.55);white-space:nowrap;";
      document.body.appendChild(clock);
      ambientClock = clock;
      ambientEpoch = performance.now();
      ambientLast = 0;
      resizeAmbient();
      clockAmbient();
    } catch (_) { clearAmbient(); } // Anzeige bleibt auch bei Canvas-Fehler bedienbar
  };
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && active && ambientVisible) runAmbient();
  });
  window.addEventListener("resize", () => {
    if (active && ambientCanvas) {
      resizeAmbient();
      if (ambientVisible) runAmbient();
    }
  });

  /* ---------- Musik-Anzeige (nur lesend aus dem hass-Objekt der Seite) ---------- */
  const getHass = () => { try { const ha = document.querySelector("home-assistant"); return (ha && ha.hass) || null; } catch (_) { return null; } };
  const fmt = (sec) => {
    sec = Math.max(0, Math.floor(sec || 0));
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s2 = String(sec % 60).padStart(2, "0");
    return h ? `${h}:${String(m).padStart(2, "0")}:${s2}` : `${m}:${s2}`;
  };
  // ohne eigenen Rahmen: Cover, Texte und Balken stehen direkt im Ring
  const MUSIC_CARD = "position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:2147483000;pointer-events:none;"
    + "width:275px;color:#3d4d48;box-sizing:border-box;font:14px/1.35 var(--paper-font-body1_-_font-family,system-ui,sans-serif);"
    + "display:none;transition:opacity .6s ease;";
  // Größe aus derselben Ellipse, die der Ring im Vollbild zeichnet (home-flex-ring.js: rx 0.40, ry 0.27)
  const musicSize = (w, h) => {
    const RX = Math.min(w, h * 1.9) * 0.40, RY = Math.min(h, w * 0.75) * 0.27;
    const cover = Math.round(Math.max(80, Math.min(360, 2 * RY * 0.70 - 112)));
    const width = Math.round(Math.min(cover * 1.25, RX * 1.3));
    return { cover, width };
  };
  const layoutMusic = () => {
    if (!musicEl) return;
    const { cover, width } = musicSize(window.innerWidth || 1024, window.innerHeight || 768);
    const key = cover + "x" + width;
    if (musicEl.dataset.size === key) return;
    musicEl.dataset.size = key;
    musicEl.style.width = width + "px";
    musicEl.__parts.coverBox.style.width = cover + "px";
    musicEl.__parts.coverBox.style.height = cover + "px";
  };
  const LINE = (size, weight, color) => `font-size:${size}px;font-weight:${weight};color:${color};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:center;`;
  const buildMusic = () => {
    const el = document.createElement("div");
    el.id = "home-flex-screensaver-music";
    el.style.cssText = MUSIC_CARD;
    const cover = document.createElement("div");
    cover.style.cssText = "width:220px;height:220px;border-radius:18px;overflow:hidden;background:#e9edf1;margin:0 auto 12px;"
      + "box-shadow:-6px -6px 14px #ffffff,6px 6px 14px #c6cbd1;";
    const img = document.createElement("img");
    img.alt = ""; img.dataset.role = "cover";
    img.style.cssText = "width:100%;height:100%;object-fit:cover;display:block;";
    img.addEventListener("error", () => { img.style.visibility = "hidden"; });
    img.addEventListener("load", () => { img.style.visibility = "visible"; });
    cover.appendChild(img);
    const mk = (role, css) => { const d = document.createElement("div"); d.dataset.role = role; d.style.cssText = css; return d; };
    const title = mk("title", LINE(18, 650, "#3d4d48"));
    const artist = mk("artist", LINE(14, 500, "#566c66") + "margin-top:2px;");
    const album = mk("album", LINE(13, 400, "#6f7c78") + "margin-top:1px;");
    const prog = mk("progress", "display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:10px;margin-top:14px;font-size:11px;color:#6f7c78;font-variant-numeric:tabular-nums;");
    const elapsed = mk("elapsed", "");
    const track = mk("track", "height:6px;border-radius:3px;background:#e9edf1;box-shadow:inset 2px 2px 4px #c6cbd1,inset -2px -2px 4px #ffffff;overflow:hidden;");
    const fill = mk("fill", "height:100%;width:0%;border-radius:3px;background:#607e74;opacity:.75;");
    track.appendChild(fill);
    const remain = mk("remain", "");
    prog.appendChild(elapsed); prog.appendChild(track); prog.appendChild(remain);
    [cover, title, artist, album, prog].forEach((c) => el.appendChild(c));
    el.__parts = { img, title, artist, album, elapsed, fill, remain, coverBox: cover };
    document.body.appendChild(el);
    return el;
  };
  const updateMusic = () => {
    if (!active) return;
    const hass = getHass();
    const st = hass && hass.states ? hass.states[PLAYER] : null;
    updateAmbient(!!(st && st.state === "playing"));
    const playing = musicOn && st && st.state === "playing";
    if (!playing) {
      if (musicEl && musicEl.style.display !== "none") {
        if (!musicIdleSince) musicIdleSince = Date.now();
        if (Date.now() - musicIdleSince >= MUSIC_HIDE_MS) musicEl.style.display = "none";
      }
      return;
    }
    musicIdleSince = 0;
    if (!musicEl) musicEl = buildMusic();
    layoutMusic();
    const a = st.attributes || {}, p = musicEl.__parts;
    const pic = a.entity_picture || "";
    if (p.img.dataset.src !== pic) { p.img.dataset.src = pic; if (pic) p.img.src = pic; else p.img.style.visibility = "hidden"; }
    p.title.textContent = a.media_title || "";
    p.artist.textContent = a.media_artist || "";
    p.album.textContent = a.media_album_name || "";
    const dur = Number(a.media_duration) || 0;
    let pos = Number(a.media_position) || 0;
    const upd = Date.parse(a.media_position_updated_at || "");
    if (Number.isFinite(upd)) pos += Math.max(0, (Date.now() - upd) / 1000);
    if (dur > 0) pos = Math.min(pos, dur);
    p.elapsed.textContent = fmt(pos);
    p.remain.textContent = dur > 0 ? "−" + fmt(dur - pos) : "";
    p.fill.style.width = dur > 0 ? (100 * pos / dur).toFixed(2) + "%" : "0%";
    musicEl.style.display = "block";
  };

  /* ---------- Takt (nur lesend: Tempo und Taktstart in Titelposition) ---------- */
  // Liefert 0…1: 1 genau auf dem Schlag, klingt danach schnell ab. Ohne sichere Taktdaten 0.
  const beatLevel = (st, nowMs, shift = 0, half = false) => {
    if (!st || st.state !== "playing") return 0;
    const a = st.attributes || {};
    const bpm = Number(a.beat_bpm), conf = Number(a.beat_confidence);
    if (!(bpm >= 40 && bpm <= 240) || !(conf >= BEAT_MIN_CONF)) return 0;
    let offset = (Number(a.beat_offset_ms) || 0) + (Number(shift) || 0);
    let pos = (Number(a.media_position) || 0) * 1000;
    const upd = Date.parse(a.media_position_updated_at || "");
    if (Number.isFinite(upd)) pos += Math.max(0, nowMs - upd);
    const period = 60000 / bpm;
    if (half) offset += period / 2;
    const since = (((pos - offset) % period) + period) % period;   // ms seit dem letzten Schlag
    return Math.exp(-since / BEAT_DECAY_MS);
  };
  const pulseNow = () => {
    if (!active || !musicOn) return 0;
    const hass = getHass();
    return beatLevel(hass && hass.states ? hass.states[PLAYER] : null, Date.now(), beatShift, beatHalf);
  };
  const setRingPulse = (on) => {
    try { const ring = window.homeFlexRing; if (ring && typeof ring.setPulse === "function") ring.setPulse(on ? pulseNow : null, GAINS[beatGain]); } catch (_) { /* Ring ohne Takt */ }
  };

  /* ---------- Schoner ---------- */
  const start = (tune = false) => {
    if (active || !enabledHere() || document.hidden) return;
    tuning = tune === true;
    if (panel) closePanel();
    const ring = window.homeFlexRing;
    if (!(ring && ring.setFullscreen(true, SAVER_BG))) {
      // Ohne Ring (alte Version/noch nicht bereit): einfarbige Fläche im Hintergrundton
      fallback = document.createElement("div");
      fallback.style.cssText = `position:fixed;inset:0;z-index:2147483000;cursor:none;background:${SAVER_BG};`;
      document.body.appendChild(fallback);
    }
    active = true;
    if (!fallback) initAmbient(); // Zusatzebene nur zusammen mit dem vorhandenen Originalring
    startedAt = Date.now();
    armAt = startedAt + 300;
    musicIdleSince = 0;
    updateMusic();
    musicTimer = setInterval(updateMusic, 1000);
    setRingPulse(true);
    if (tuning) { updateButton(); openPanel(); } else if (button) button.style.display = "none";
    ["pointerdown", "touchstart", "mousedown", "click", "keydown", "wheel"].forEach((t) => window.addEventListener(t, wakeEvent, { capture: true, passive: false }));
    mx = null; my = null;
    window.addEventListener("pointermove", wakeMove, true);
  };

  const stop = () => {
    if (!active) return;
    active = false;
    clearAmbient();
    ["pointerdown", "touchstart", "mousedown", "click", "keydown", "wheel"].forEach((t) => window.removeEventListener(t, wakeEvent, true));
    window.removeEventListener("pointermove", wakeMove, true);
    setRingPulse(false);
    if (tuning && panel) closePanel();
    tuning = false;
    try { window.homeFlexRing && window.homeFlexRing.setFullscreen(false); } catch (_) { /* Ring schon entfernt */ }
    if (fallback) { fallback.remove(); fallback = null; }
    if (dimEl) { dimEl.remove(); dimEl = null; }
    if (musicTimer) { clearInterval(musicTimer); musicTimer = 0; }
    if (musicEl) { musicEl.remove(); musicEl = null; }
    lastActivity = Date.now();
    updateButton();
  };

  // Die erste Eingabe beendet nur den Schoner und erreicht keine Kachel darunter
  const inSettings = (e) => {
    const path = typeof e.composedPath === "function" ? e.composedPath() : [e.target];
    return (panel && path.includes(panel)) || (button && path.includes(button));
  };
  const wakeEvent = (e) => {
    if (tuning && inSettings(e)) return;               // Einstellen: Klicks im Feld/auf dem Mond wecken nicht
    e.stopPropagation(); e.preventDefault(); if (Date.now() < armAt) return; stop();
  };
  let mx = null, my = null;
  const wakeMove = (e) => {
    if (tuning || Date.now() < armAt) return;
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
  const MOON_PATH = "M17.75 4.09l-2.53 1.94 1.01 3.04-2.6-1.88-2.6 1.88 1.01-3.04-2.53-1.94h3.12L13.63 1l1 3.09h3.12M21.25 11l-1.83 1.4.67 2.16-1.84-1.34-1.84 1.34.67-2.16L15.25 11h2.27l.7-2.16.7 2.16h2.33M12 22a10 10 0 0 1-3.4-19.4A8.5 8.5 0 0 0 20.6 15.4 10 10 0 0 1 12 22z";
  const STYLE_FLOAT = "position:fixed;top:calc(var(--header-height, 56px) + 8px);right:52px;width:32px;height:32px;border:0;border-radius:50%;background:#e9edf1;color:#566c66;"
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
    go.type = "button"; go.textContent = active ? "Fertig" : "Jetzt starten"; go.style.cssText = CHIP(false) + "margin-bottom:12px;font-weight:650;";
    // beim Einstellen: „Fertig“ schließt das Feld, der Schoner läuft normal weiter
    go.addEventListener("click", () => { if (active) finishTuning(); else start(); });
    panel.appendChild(go);
    if (!active) {
      const tune = document.createElement("button");
      tune.type = "button"; tune.textContent = "Takt einstellen"; tune.style.cssText = CHIP(false) + "margin-bottom:12px;";
      tune.title = "Startet den Schoner, das Einstellfeld bleibt offen";
      tune.addEventListener("click", () => { start(true); });
      panel.appendChild(tune);
    }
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
    const musTitle = document.createElement("div");
    musTitle.style.cssText = "color:#6f7c78;font-size:12px;margin:4px 0 8px;";
    musTitle.textContent = "Musik anzeigen (Spotify Flex)";
    panel.appendChild(musTitle);
    const musRow = document.createElement("div");
    [[true, "An"], [false, "Aus"]].forEach(([on, txt]) => {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = txt; b.style.cssText = CHIP(on === musicOn);
      b.addEventListener("click", () => { musicOn = on; writeMusic(on); renderPanel(); });
      musRow.appendChild(b);
    });
    panel.appendChild(musRow);
    // Takt: Stärke und Lage
    const pulseTitle = document.createElement("div");
    pulseTitle.style.cssText = "color:#6f7c78;font-size:12px;margin:4px 0 8px;";
    pulseTitle.textContent = "Zucken im Takt";
    panel.appendChild(pulseTitle);
    const gainRow = document.createElement("div");
    Object.keys(GAINS).forEach((k) => {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = GAIN_LABEL[k]; b.style.cssText = CHIP(k === beatGain);
      b.addEventListener("click", () => { beatGain = k; writeKey(STORE_GAIN, k); if (active) setRingPulse(true); renderPanel(); });
      gainRow.appendChild(b);
    });
    panel.appendChild(gainRow);
    const shiftTitle = document.createElement("div");
    shiftTitle.style.cssText = "color:#6f7c78;font-size:12px;margin:4px 0 8px;";
    shiftTitle.textContent = `Takt verschieben: ${beatShift > 0 ? "+" : ""}${beatShift} ms${beatHalf ? " · ½ Schlag" : ""}`;
    panel.appendChild(shiftTitle);
    const shiftRow = document.createElement("div");
    [[-100, "−100"], [-25, "−25"], [25, "+25"], [100, "+100"]].forEach(([d, txt]) => {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = txt; b.style.cssText = CHIP(false);
      b.addEventListener("click", () => { beatShift = Math.max(-1000, Math.min(1000, beatShift + d)); writeKey(STORE_SHIFT, beatShift); renderPanel(); });
      shiftRow.appendChild(b);
    });
    const half = document.createElement("button");
    half.type = "button"; half.textContent = "½ Schlag"; half.style.cssText = CHIP(beatHalf);
    half.addEventListener("click", () => { beatHalf = !beatHalf; writeKey(STORE_HALF, beatHalf ? "1" : "0"); renderPanel(); });
    shiftRow.appendChild(half);
    const reset = document.createElement("button");
    reset.type = "button"; reset.textContent = "0"; reset.style.cssText = CHIP(beatShift === 0 && !beatHalf);
    reset.addEventListener("click", () => { beatShift = 0; beatHalf = false; writeKey(STORE_SHIFT, 0); writeKey(STORE_HALF, "0"); renderPanel(); });
    shiftRow.appendChild(reset);
    panel.appendChild(shiftRow);
  };

  const setMinutes = (n) => { minutes = n; writeMin(n); lastActivity = Date.now(); updateButton(); };
  const closePanel = () => { if (panel) { panel.remove(); panel = null; } };
  // Einstellmodus abschließen, ohne den laufenden Schoner zu stoppen.
  const finishTuning = () => {
    tuning = false;
    closePanel();
    updateButton();
  };
  const openPanel = () => {
    if (panel) {
      if (active && tuning) finishTuning();
      else closePanel();
      return;
    }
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

  const SYSTEM_ID = "home-flex-system-floating-button";
  const removeButton = () => { closePanel(); if (button) { button.remove(); button = null; } };

  const makeButton = () => {
    const el = document.createElement("button");
    el.type = "button";
    el.style.cssText = STYLE_FLOAT;
    el.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="${MOON_PATH}"/></svg>`;
    el.dataset.mode = "float";
    el.id = "home-flex-screensaver-button";
    el.setAttribute("aria-label", "Bildschirmschoner einstellen");
    el.addEventListener("click", (e) => { e.stopPropagation(); openPanel(); });
    document.body.appendChild(el);
    return el;
  };

  // Mond direkt links neben den System-Knopf setzen (gleiche Höhe und Größe, 8 px Abstand); sonst feste Standardposition
  const placeButton = () => {
    if (!button) return;
    let r = null;
    try { const sys = document.getElementById(SYSTEM_ID); r = sys && sys.getBoundingClientRect(); } catch (_) { r = null; }
    let css = STYLE_FLOAT;
    if (r && r.width > 0 && r.height > 0) {
      const vw = (document.documentElement && document.documentElement.clientWidth) || window.innerWidth || 0;
      css += `top:${Math.round(r.top)}px;right:${Math.round(vw - r.left + 8)}px;width:${Math.round(r.height)}px;height:${Math.round(r.height)}px;`;
    }
    if (active) css += "z-index:2147483003;opacity:1;";   // beim Einstellen über dem Schoner
    if (button.dataset.pos !== css) { button.style.cssText = css; button.dataset.pos = css; }
  };

  const updateButton = () => {
    const show = enabledHere() && (!active || tuning);
    if (!show) { if (button && !active) removeButton(); else if (button) button.style.display = "none"; return; }
    if (!document.body) return;
    if (!button || !button.isConnected) { removeButton(); button = makeButton(); }
    placeButton();
    button.style.display = "flex";
    button.title = "Bildschirmschoner: " + label(minutes);
  };

  window.__homeFlexScreensaverBeat = beatLevel;            // für Tests/Fehlersuche (nur lesend)
  window.addEventListener("resize", () => updateButton());
  window.addEventListener("location-changed", () => setTimeout(updateButton, 50));
  updateButton();
})();
