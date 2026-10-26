(() => {
  const target = "media_player.wohnzimmer_3";
  const watched = new WeakSet();
  const lyricsCache = new WeakMap();
  const lyricsVisible = new WeakMap();
  const navButtons = new WeakMap();
  const activeCards = new Set();
  const bootTime = new WeakMap();
  const styleId = "homeii-custom-layout-style";
  const css = `
.card.theme-light { position:relative!important; background:#f4f8fc!important; border:0!important; border-radius:20px!important; box-shadow:none!important; }

.card.theme-light { background-color:#f4f8fc!important; background-image:none!important; }
.card.theme-light .center,.card.theme-light .hero-split-shell,.card.theme-light .hero-visual { background:transparent!important; }
.card.theme-light :not(.art-stack-view):not(.art-stack-view *) { background-image:none!important; }
.card.theme-light .homeii-gradient-source { background:none!important; background-color:transparent!important; box-shadow:none!important; }
.card.theme-light .homeii-gradient-before::before,.card.theme-light .homeii-gradient-after::after { background:none!important; box-shadow:none!important; } .card.theme-light .homeii-neutralize-media { opacity:0!important; pointer-events:none!important; } .card.theme-light::before,.card.theme-light::after { background:none!important; }
.card.theme-light .art-stage,.card.theme-light .art-stack-view { overflow:visible!important; }

.card.theme-light .art-stage,.card.theme-light .art-stack-view,.card.theme-light #npArt,.card.theme-light .cover-flow-mode { background:transparent!important; background-image:none!important; box-shadow:none!important; filter:none!important; }
.card.theme-light .art-stage::before,.card.theme-light .art-stage::after,.card.theme-light .art-stack-view::before,.card.theme-light .art-stack-view::after,.card.theme-light #npArt::before,.card.theme-light #npArt::after { background:none!important; box-shadow:none!important; filter:none!important; }
.card.theme-light .art-stage :is([class*="backdrop"],[class*="ambient"],[class*="glow"]) { background:none!important; box-shadow:none!important; filter:none!important; opacity:0!important; }
.card.theme-light .art-stage img,.card.theme-light #npArt img { border:0!important; outline:0!important; border-radius:22px!important; box-shadow:none!important; filter:none!important; }
.card.theme-light #npArt,.card.theme-light .cover-flow-mode { border:0!important; outline:0!important; }
.card.theme-light .art-stage * { box-shadow:none!important; filter:none!important; text-shadow:none!important; }
.card.theme-light .homeii-brand,.card.theme-light .brand-logo,.card.theme-light .brand-mark,.card.theme-light .homeii-logo { display:none!important; }
.card.theme-light #mobileBg,.card.theme-light>.bg,.card.theme-light>.shade,.card.theme-light>.glow { display:none!important; opacity:0!important; }
.card.theme-light :is(#btnPrev,#btnNext,#mobileShuffleBtn,#homeiiInlineLyricsBtn) { background:#f4f8fc!important; border:0!important; border-radius:50%!important; box-shadow:-4px -4px 9px #fff,4px 4px 9px #d4dce4!important; }
.card.theme-light :is(#btnPrev,#btnNext,#mobileShuffleBtn,#homeiiInlineLyricsBtn):active,.card.theme-light #mobileShuffleBtn.active,.card.theme-light #homeiiInlineLyricsBtn.active { box-shadow:inset 4px 4px 8px #d4dce4,inset -4px -4px 8px #fff!important; }
.card.theme-light #btnPlay { box-shadow:-4px -4px 9px #fff,5px 6px 12px #cbd4de!important; }

.card.theme-light .homeii-transport-shell { background:transparent!important; border:0!important; outline:0!important; box-shadow:none!important; overflow:visible!important; }
.card.theme-light .homeii-transport-shell::before,.card.theme-light .homeii-transport-shell::after { box-shadow:none!important; border:0!important; }
.card.theme-light .homeii-transport-controls { display:flex!important; align-items:center!important; justify-content:center!important; box-sizing:border-box!important; min-height:112px!important; padding:8px 12px!important; overflow:visible!important; background:transparent!important; border:0!important; outline:0!important; box-shadow:none!important; }
.card.theme-light #btnPlay { flex:0 0 auto!important; margin:2px 4px!important; border:0!important; outline:0!important; overflow:visible!important; }
.card.theme-light #mobileShuffleBtn { display:inline-flex!important; align-items:center!important; justify-content:center!important; padding:0!important; line-height:0!important; text-align:center!important; }
.card.theme-light #mobileShuffleBtn > * { display:block!important; flex:none!important; margin:0!important; inset:auto!important; transform:none!important; }
.card.theme-light #mobileShuffleBtn svg { width:22px!important; height:22px!important; margin:auto!important; }
#homeiiInlineLyricsBtn { display:inline-flex!important; flex:0 0 40px!important; align-items:center!important; justify-content:center!important; width:40px!important; height:44px!important; padding:8px!important; color:#334155!important; cursor:pointer; }
#homeiiInlineLyricsBtn svg { width:23px!important; height:23px!important; }
#homeiiInlineLyrics { display:none; box-sizing:border-box; overflow:hidden; flex-direction:column; padding:8px 0; background:transparent; border:0; border-radius:0; color:#283443; box-shadow:none; pointer-events:none; }
#homeiiInlineLyrics h3 { display:none; }
#homeiiInlineLyrics .lyrics-copy { white-space:pre-line; overflow-y:auto; line-height:1.65; font-size:clamp(15px,1.15vw,19px); min-height:0; height:100%; scrollbar-width:none; padding:12px 12px 12px 4px; mask-image:linear-gradient(to bottom,transparent,#000 10%,#000 90%,transparent); pointer-events:auto; } #homeiiInlineLyrics .lyrics-copy::-webkit-scrollbar { display:none; }
.lyrics-copy .lyric-line { padding:7px 2px; opacity:.45; transition:opacity .25s,color .25s,transform .25s; }
.lyrics-copy .lyric-line.current { opacity:1; color:#172b40; font-weight:750; transform:translateX(4px); }
#homeiiBrowseBtn { display:inline-flex; align-items:center; justify-content:center; flex:0 0 44px; width:44px; height:44px; padding:0; border:0; border-radius:50%; background:#f4f8fc; color:#283443; font-size:13px; font-weight:600; cursor:pointer; box-shadow:-4px -4px 9px #fff,4px 4px 9px #d4dce4; } #homeiiBrowseBtn svg { width:23px; height:23px; fill:none; stroke:currentColor; stroke-width:1.8; stroke-linecap:round; stroke-linejoin:round; } #homeiiBrowseBtn:active { box-shadow:inset 4px 4px 8px #d4dce4,inset -4px -4px 8px #fff; }
.homeii-cover-caption { display:flex; align-items:center; justify-content:center; gap:20px; width:min(100%,880px); min-width:0; margin:12px auto 0; }
.homeii-cover-caption .hero-copy { flex:1 1 0; min-width:0; max-width:490px!important; margin:0!important; text-align:start!important; justify-items:start!important; }
.homeii-cover-caption .homeii-artist { font-size:15px; font-weight:600; color:#445265; }
.homeii-cover-caption .homeii-album { font-size:13px; color:#697789; }
.homeii-cover-caption .mobile-action-row-wrap { flex:0 0 auto; width:auto!important; max-width:45%; margin:0!important; }
.homeii-cover-caption .mobile-art-actions { display:flex!important; flex-wrap:wrap; justify-content:center; gap:8px; }
@media (min-width:1250px) {
  .card.theme-light .hero-split-shell { display:grid!important; grid-template-columns:minmax(265px,31%) minmax(0,69%)!important; gap:18px!important; direction:ltr!important; align-items:center!important; }
  .card.theme-light .hero-info { grid-column:1!important; grid-row:1!important; display:block!important; max-width:none!important; width:100%!important; min-width:0!important; padding:0 16px!important; }
  .card.theme-light .hero-visual { grid-column:2!important; grid-row:1!important; display:flex!important; flex-direction:column!important; align-items:center!important; justify-content:center!important; min-width:0!important; }
  .card.theme-light .homeii-cover-caption #npSub { display:none!important; }
  .card.theme-light #homeiiInlineLyrics:not(.collapsed) { display:flex; position:absolute; left:16px; top:14px; bottom:14px; width:clamp(230px,29%,440px); max-width:calc(100% - 36px); height:auto; max-height:none; z-index:5; }
}
@media (max-width:1249px) {
  .homeii-cover-caption { flex-direction:column; gap:12px; }
  .homeii-cover-caption .mobile-action-row-wrap { max-width:100%; }
  .homeii-cover-caption .homeii-artist,.homeii-cover-caption .homeii-album { display:none; }
}
`;
  function syncMetadata(card) {
    const root = card.shadowRoot;
    const caption = root?.querySelector(".homeii-cover-caption");
    if (!caption) return;
    const info = card._currentTrackInfo?.() || {};
    const player = card._getSelectedPlayer?.();
    const artist = String(info.artist || player?.attributes?.media_artist || "");
    const album = String(info.album || player?.attributes?.media_album_name || "");
    const artistNode = caption.querySelector(".homeii-artist");
    const albumNode = caption.querySelector(".homeii-album");
    if (artistNode && artistNode.textContent !== artist) artistNode.textContent = artist;
    if (albumNode && albumNode.textContent !== album) albumNode.textContent = album;
  }
  function lyricLines(result) {
    const raw = (typeof result === "string" ? result : null) || result?.syncedLyrics || result?.synchronizedLyrics
      || result?.synced_lyrics || result?.synced || result?.lrc || result?.lines || result?.lyrics?.syncedLyrics || result?.lyrics?.synced_lyrics || result?.lyrics?.lines
      || result?.text || "";
    if (Array.isArray(raw)) return raw.map((line) => ({
      time: (() => { const ms = line.startTimeMs ?? line.start_time_ms; if (ms != null) return Number(ms); const rawTime = line.time ?? line.timestamp ?? line.start; if (typeof rawTime === "string" && rawTime.includes(":")) { const parts=rawTime.split(":"); return (Number(parts[0])*60+Number(parts[1]))*1000; } const n=Number(rawTime); return n > 1000 ? n : n*1000; })(),
      text: String(line.text ?? line.lyrics ?? line.line ?? "").trim()
    })).filter((line) => Number.isFinite(line.time) && line.text).sort((a,b) => a.time-b.time);
    const lines = [];
    String(raw).split(/\r?\n/).forEach((line) => {
      const stamps = [...line.matchAll(/\[(\d+):(\d+(?:[.,]\d+)?)\]/g)];
      const content = line.replace(/\[\d+:\d+(?:[.,]\d+)?\]/g,"").trim();
      if (content) stamps.forEach((stamp) => lines.push({
        time:(Number(stamp[1])*60+Number(stamp[2].replace(",",".")))*1000,text:content
      }));
    });
    return lines.sort((a,b) => a.time-b.time);
  }
  function setLyricsVisible(card, visible) {
    const panel = card.shadowRoot?.getElementById("homeiiInlineLyrics");
    panel?.classList.toggle("collapsed", !visible);
    const button = card.shadowRoot?.getElementById("homeiiInlineLyricsBtn");
    button?.classList.toggle("active", visible);
    button?.setAttribute("aria-pressed",String(visible));
  }
  function renderLyrics(card, entry) {
    const copy = card.shadowRoot?.getElementById("homeiiInlineLyrics")?.querySelector(".lyrics-copy");
    if (!copy || (copy.dataset.key === entry.key && copy.dataset.version === String(entry.version))) return;
    copy.replaceChildren();
    if (entry.lines.length) {
      entry.lines.forEach((line) => {
        const row = document.createElement("div");
        row.className = "lyric-line"; row.textContent = line.text;
        copy.append(row);
      });
    } else copy.textContent = entry.text || "Für diesen Titel ist kein Liedtext verfügbar.";
    copy.dataset.key = entry.key;
    copy.dataset.version = String(entry.version);
    copy.dataset.current = "";
  }
  function syncLyrics(card) {
    const info = card._currentTrackInfo?.() || {};
    const key = String(info.key || `${info.title || ""}|${info.artist || ""}`);
    const cached = lyricsCache.get(card);
    if (cached?.key === key) {
      renderLyrics(card,cached);
      setLyricsVisible(card,lyricsVisible.get(card) !== false && !!(cached.text || cached.lines.length));
      return;
    }
    const entry = {key,text:"",lines:[],version:0};
    lyricsCache.set(card,entry);
    if (!info.title) { setLyricsVisible(card,false); return; }
    Promise.resolve(card._fetchLyricsForCurrentTrack?.()).then((result) => {
      if (lyricsCache.get(card) !== entry) return;
      entry.lines = lyricLines(result);
      if (!entry.lines.length) {
        const native = card._state?.syncedLyrics || card._state?.lyricsData || card._state?.lyrics
          || card._syncedLyrics || card._lyricsData || card._getSelectedPlayer?.()?.attributes?.media_lyrics;
        if (native) entry.lines = lyricLines(native);
      }
      entry.text = String((typeof result === "string" ? result : null) || result?.text || result?.plainLyrics || "").trim();
      if (!entry.text && entry.lines.length) entry.text = entry.lines.map((line) => line.text).join("\n");
      entry.version++;
      renderLyrics(card,entry);
      setLyricsVisible(card,lyricsVisible.get(card) !== false && !!entry.text);
      updateLyricPosition(card);
    }).catch(() => {
      if (lyricsCache.get(card) !== entry) return;
      setLyricsVisible(card,false);
    });
  }
  function updateLyricPosition(card) {
    const entry = lyricsCache.get(card);
    if (!entry?.lines?.length || lyricsVisible.get(card) === false) return;
    const copy = card.shadowRoot?.getElementById("homeiiInlineLyrics")?.querySelector(".lyrics-copy");
    if (!copy || copy.dataset.key !== entry.key) return;
    const player = card._getSelectedPlayer?.();
    const attrs = player?.attributes || {};
    let seconds = Number(attrs.media_position || 0);
    if (player?.state === "playing" && attrs.media_position_updated_at) {
      const elapsed = (Date.now()-new Date(attrs.media_position_updated_at).getTime())/1000;
      if (Number.isFinite(elapsed) && elapsed > 0) seconds += elapsed;
    }
    const duration = Number(attrs.media_duration || 0);
    if (duration > 0) seconds = Math.min(seconds,duration);
    const ms = seconds*1000;
    let current = -1;
    for (let i=0;i<entry.lines.length;i++) if (entry.lines[i].time <= ms) current=i; else break;
    if (copy.dataset.current === String(current)) return;
    copy.dataset.current = String(current);
    const rows = copy.querySelectorAll(".lyric-line");
    rows.forEach((row,i) => row.classList.toggle("current",i===current));
    if (current >= 0 && rows[current]) {
      copy.scrollTo({top:rows[current].offsetTop-copy.offsetTop-copy.clientHeight/2,behavior:"smooth"});
    }
  }
  function hideNavOnPlayer(card) {
    const root = card.shadowRoot;
    const surface = root?.querySelector(".card");
    const hero = root?.querySelector(".hero-split-shell");
    if (!surface || !hero || hero.getBoundingClientRect().height < 150) return;
    const bounds = surface.getBoundingClientRect();
    const known = (navButtons.get(card) || []).filter((button) => root.contains(button));
    const found = Array.from(root.querySelectorAll("button")).filter((button) => {
      if (button.closest(".hero-split-shell") || button.closest(".controls")) return false;
      const box = button.getBoundingClientRect();
      return box.width >= 38 && box.width <= 145 && box.height >= 36 && box.height <= 85
        && box.left >= bounds.left && box.left < bounds.left + 185
        && box.top > bounds.top + 12 && box.bottom < bounds.bottom - 25;
    });
    const originals = Array.from(new Set([...known,...found]));
    if (originals.length > 9) return;
    navButtons.set(card,originals);
    originals.forEach((button) => button.style.setProperty("display","none","important"));
  }
  function hidePinnedTile(card) {
    const root = card.shadowRoot;
    const surface = root?.querySelector(".card");
    if (!surface) return;
    const bounds = surface.getBoundingClientRect();
    const labels = Array.from(root.querySelectorAll("*")).filter((el) =>
      el.children.length === 0 && el.textContent?.trim() === "Angeheftet");
    for (const label of labels) {
      let tile = label;
      for (let i = 0; i < 5 && tile && tile !== surface; i++, tile = tile.parentElement) {
        const box = tile.getBoundingClientRect();
        if (box.width >= 75 && box.width <= 185 && box.height >= 100 && box.height <= 190
            && box.left >= bounds.left && box.left < bounds.left + 200) {
          tile.style.setProperty("display", "none", "important");
          return;
        }
      }
    }
  }
  function syncFullGradient(root,surface) {
    if (!surface) return;
    const bounds = surface.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    for (const selector of [".art-stage",".art-stack-view","#npArt",".cover-flow-mode"]) {
      const element = root.querySelector(selector);
      if (!element) continue;
      element.style.setProperty("background","transparent","important");
      element.style.setProperty("box-shadow","none","important");
      element.style.setProperty("filter","none","important");
    }
    for (const element of root.querySelectorAll(".card *")) {
      if (element.closest(".art-stack-view") || element === surface || element.closest("button")) continue;
      const box = element.getBoundingClientRect();
      if (box.width < bounds.width * .4 || box.height < bounds.height * .15) continue;
      if (element.matches("img,video,canvas")) {
        element.classList.add("homeii-neutralize-media");
        continue;
      }
      element.style.setProperty("background-image","none","important");
      element.style.setProperty("background-color","transparent","important");
      const before = getComputedStyle(element,"::before");
      const after = getComputedStyle(element,"::after");
      if (before.backgroundImage !== "none" || before.backgroundColor !== "rgba(0, 0, 0, 0)")
        element.classList.add("homeii-gradient-before");
      if (after.backgroundImage !== "none" || after.backgroundColor !== "rgba(0, 0, 0, 0)")
        element.classList.add("homeii-gradient-after");
    }
  }
  function hideHomeiiLogo(root,surface) {
    if (!surface) return;
    const bounds = surface.getBoundingClientRect();
    const matches = root.querySelectorAll('img[src*="homeii-flow-logo"],img[alt*="HOMEii"],[class*="brand-logo"],[class*="brand-mark"],[class*="homeii-logo"]');
    for (const element of matches) {
      const box = element.getBoundingClientRect();
      if (box.top < bounds.top+110 && box.width < 210) element.style.setProperty("display","none","important");
    }
    for (const element of root.querySelectorAll("span,div,small")) {
      if (element.children.length || !/^homeii\s*flow$/i.test(element.textContent?.trim() || "")) continue;
      const box = element.getBoundingClientRect();
      if (box.top >= bounds.top+110 || box.width > 210) continue;
      const parent = element.parentElement;
      const parentBox = parent?.getBoundingClientRect();
      (parentBox?.width < 210 && parentBox?.height < 100 ? parent : element)
        ?.style.setProperty("display","none","important");
    }
  }
  function enhance(card) {
    const root = card.shadowRoot;
    if (!root || !card._state) return;
    if (card._config?.player_design === "classic" && card._state.mobilePlayerDesign !== "classic") {
      card._state.mobilePlayerDesign = "classic";
      try { localStorage.setItem(card._lsKey("homeii_music_flow_player_design"), "classic"); } catch (_) {}
      card._render?.();
      return;
    }
    if (Array.isArray(card._state.mobileQuickActions) && card._state.mobileQuickActions.includes("lyrics")) {
      card._state.mobileQuickActions = card._state.mobileQuickActions.filter((a) => a !== "lyrics");
      try { localStorage.setItem(card._lsKey("homeii_music_flow_mobile_quick_actions"), JSON.stringify(card._state.mobileQuickActions)); } catch (_) {}
      card._render?.();
      return;
    }
    if (!root.getElementById(styleId)) {
      const style = document.createElement("style"); style.id = styleId; style.textContent = css; root.append(style);
    }
    const surface = root.querySelector(".card");
    surface?.style.setProperty("background", "#f4f8fc", "important");
    syncFullGradient(root,surface);
    hideHomeiiLogo(root,surface);
    const shuffle = root.getElementById("mobileShuffleBtn");
    if (shuffle) {
      shuffle.style.setProperty("display","inline-flex","important");
      shuffle.style.setProperty("visibility","visible","important");
      shuffle.title = "Zufallswiedergabe";
    }
    const controls = shuffle?.parentElement || root.querySelector(".controls");
    controls?.classList.add("homeii-transport-controls");
    if (controls?.parentElement && controls.parentElement !== surface) controls.parentElement.classList.add("homeii-transport-shell");
    if (controls && !root.getElementById("homeiiInlineLyricsBtn")) {
      const button = document.createElement("button");
      button.id = "homeiiInlineLyricsBtn"; button.type = "button"; button.className = "side-btn";
      button.title = "Liedtext ein- oder ausblenden"; button.setAttribute("aria-label", button.title);
      button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9l3 3v15H6zM15 3v4h3M9 11h6M9 15h6M9 19h4"/></svg>';
      button.addEventListener("click", (event) => {
        event.stopPropagation();
        if (window.matchMedia("(max-width:1249px)").matches) { card._openLyricsModal?.(); return; }
        const visible = !!card.shadowRoot?.getElementById("homeiiInlineLyrics")?.classList.contains("collapsed");
        lyricsVisible.set(card, visible);
        const panel = card.shadowRoot?.getElementById("homeiiInlineLyrics");
        panel?.classList.toggle("collapsed", !visible);
        button.classList.toggle("active", visible);
        button.setAttribute("aria-pressed", String(visible));
        if (visible) syncLyrics(card);
      });
      if (shuffle) shuffle.after(button); else controls.prepend(button);
    }
    if (controls && !root.getElementById("homeiiBrowseBtn")) {
      const browse = document.createElement("button");
      browse.type = "button"; browse.id = "homeiiBrowseBtn";
      browse.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h13M3 10h13M3 15h9M20 7v10a2.5 2.5 0 1 1-2-2.45V9l4-1"/></svg>';
      browse.title = "Musik auswählen";
      browse.setAttribute("aria-label","Titel, Alben und Playlists auswählen");
      browse.addEventListener("click", (event) => {
        event.stopPropagation();
        const candidates = Array.from(root.querySelectorAll("button,[role=button]"))
          .filter((element) => element !== browse && !element.closest(".homeii-cover-caption"));
        const native = candidates.find((element) =>
          /bibliothek|mediathek|library/i.test(
            [element.getAttribute("aria-label"),element.getAttribute("title"),
             element.getAttribute("data-action"),element.getAttribute("data-tab")].join(" ")))
          || root.querySelector("#mobileLibraryBtn,#btnLibrary,[data-view='library'],[data-tab='library']");
        if (native) native.click();
        else if (typeof card._openLibrary === "function") card._openLibrary();
      });
      const lyricButton = root.getElementById("homeiiInlineLyricsBtn");
      if (lyricButton) lyricButton.after(browse); else controls.append(browse);
    }
    root.querySelector(".homeii-extra-menu")?.remove();
    hideNavOnPlayer(card);
    hidePinnedTile(card);
    const visual = root.querySelector(".hero-visual");
    const infoArea = root.querySelector(".hero-info");
    if (visual && infoArea) {
      let caption = visual.querySelector(".homeii-cover-caption");
      if (!caption) { caption = document.createElement("div"); caption.className = "homeii-cover-caption"; visual.append(caption); }
      const copy = infoArea.querySelector(".hero-copy");
      const actions = infoArea.querySelector(".mobile-action-row-wrap");
      if (copy) {
        if (!copy.querySelector(".homeii-artist")) {
          const artist = document.createElement("div"); artist.className = "homeii-artist";
          const album = document.createElement("div"); album.className = "homeii-album";
          copy.append(artist, album);
        }
        caption.append(copy);
      }
      if (actions) caption.append(actions);
      let panel = root.getElementById("homeiiInlineLyrics");
      if (!panel) {
        panel = document.createElement("aside"); panel.id = "homeiiInlineLyrics";
        panel.setAttribute("aria-label", "Liedtext");
        const heading = document.createElement("h3"); heading.textContent = "Liedtext";
        const text = document.createElement("div"); text.className = "lyrics-copy";
        panel.append(heading, text);
        panel.classList.add("collapsed");
      }
      if (surface && panel.parentElement !== surface) surface.append(panel);
    }
    syncMetadata(card);
    syncLyrics(card);
    const playerReady = card._getSelectedPlayer?.();
    const hasPlayerData = playerReady && (playerReady.attributes?.media_title || !["playing","paused","unknown","unavailable"].includes(playerReady.state));
    if (surface && root.querySelector(".hero-split-shell") && (hasPlayerData || Date.now() - (bootTime.get(card) || Date.now()) > 7000)) {
      card.setAttribute("data-homeii-ready","1");
    }
  }
  function attach(card) {
    if (card._config?.pinned_player_master !== target || !card.shadowRoot) return;
    activeCards.add(card);
    if (!bootTime.has(card)) bootTime.set(card,Date.now());
    const root = card.shadowRoot;
    if (!watched.has(root)) {
      watched.add(root);
      new MutationObserver(() => enhance(card)).observe(root,{childList:true,subtree:true});
    }
    enhance(card);
  }
  function walk(root) {
    root.querySelectorAll("*").forEach((element) => {
      if (element.localName === "homeii-music-flow") attach(element);
      if (element.shadowRoot) walk(element.shadowRoot);
    });
  }
  const scan = () => walk(document);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded",scan,{once:true});
  else scan();
  setInterval(scan,3000);
  setInterval(() => { for (const card of activeCards) { if (!card.isConnected) activeCards.delete(card); else updateLyricPosition(card); } },500);
})();