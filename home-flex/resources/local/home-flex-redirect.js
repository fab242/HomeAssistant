/* Home Flex: öffnet beim Aufruf des Dashboards automatisch die passende Ansicht
   Handy → home-iphone, Tablet → home-ipad, PC/großer Bildschirm → bleibt auf home.
   Greift nur beim Öffnen des Dashboards (neu laden, Seitenmenü, Lesezeichen),
   nicht beim Wechseln der Reiter innerhalb des Dashboards. v1.0.0 */
(() => {
  const BASE = "/dashboard-home-flex";
  const HOME = [BASE, BASE + "/", BASE + "/home", BASE + "/0"];
  const target = () => {
    const short = Math.min(screen.width, screen.height);
    const touch = (navigator.maxTouchPoints || 0) > 1;
    if (short < 600) return "home-iphone";
    if (touch && short < 1100) return "home-ipad";
    return null;
  };
  let last = "";
  const check = () => {
    const p = location.pathname;
    const fromOutside = !last.startsWith(BASE);
    last = p;
    if (!fromOutside || !HOME.includes(p)) return;
    const t = target();
    if (!t) return;
    const url = `${BASE}/${t}${location.search}${location.hash}`;
    last = `${BASE}/${t}`;
    history.replaceState(history.state, "", url);
    window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: true } }));
  };
  window.addEventListener("location-changed", () => setTimeout(check, 0));
  window.addEventListener("popstate", () => setTimeout(check, 0));
  check();
})();
