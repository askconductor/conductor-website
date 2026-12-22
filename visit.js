// Visit beacon: one POST per page view, sent once the visitor has looked at the page (~2 s
// visible, or a scroll, tap or key). No cookies, and no id kept in the browser.
// Also window.conductorEvent(kind, detail): a few site events to /v3/site_event (same
// ?notrack opt-out; never what a visitor types). Pages call it as `window.conductorEvent?.(...)`.
(() => {
  const local = ["127.0.0.1", "localhost"].includes(location.hostname);
  const API = local ? "http://127.0.0.1:8000" : "https://api.askconductor.ai";
  const params = new URLSearchParams(location.search);

  // Storage can be blocked (some private modes).
  const get = (kind, key) => { try { return window[kind].getItem(key); } catch (_) { return null; } };
  const set = (kind, key, v) => { try { window[kind].setItem(key, v); } catch (_) {} };
  const del = (kind, key) => { try { window[kind].removeItem(key); } catch (_) {} };

  // ?notrack keeps this browser out of the counts for good (our own visits); ?track undoes it.
  if (params.has("notrack")) set("localStorage", "conductor_notrack", "1");
  if (params.has("track")) del("localStorage", "conductor_notrack");
  if (get("localStorage", "conductor_notrack")) return;

  // Older versions kept a visitor id and a visit id in the browser. Nothing does now: the server
  // counts each day's visitors itself.
  del("localStorage", "conductor_vid"); del("localStorage", "conductor_vid_at");
  del("sessionStorage", "conductor_sid"); del("sessionStorage", "conductor_sid_at");

  let ref = null;
  try {
    const host = document.referrer && new URL(document.referrer).hostname;
    if (host && host !== location.hostname) ref = host.replace(/^www\./, "");
  } catch (_) {}

  const ENGAGED_MS = 2000;
  const EVENTS = ["scroll", "pointerdown", "keydown", "touchstart"];
  let sent = false, visibleMs = 0, since = null, timer = null;

  const send = () => {
    if (sent || document.visibilityState !== "visible") return;
    sent = true;
    clearTimeout(timer);
    EVENTS.forEach((e) => removeEventListener(e, send, true));
    document.removeEventListener("visibilitychange", onVisibility);
    const p = (k) => (params.get(k) || "").slice(0, 100) || null;
    fetch(API + "/v3/visit", {
      method: "POST", keepalive: true,
      // text/plain keeps it a simple request: no CORS preflight.
      headers: { "Content-Type": "text/plain" },
      body: JSON.stringify({
        path: location.pathname, ref,
        utm_source: p("utm_source"), utm_medium: p("utm_medium"), utm_campaign: p("utm_campaign"),
        webdriver: !!navigator.webdriver,
      }),
    }).catch(() => {});
  };

  const onVisibility = () => {
    if (document.visibilityState === "visible") {
      since = performance.now();
      timer = setTimeout(send, Math.max(0, ENGAGED_MS - visibleMs));
    } else if (since !== null) {
      visibleMs += performance.now() - since;
      since = null;
      clearTimeout(timer);
    }
  };

  EVENTS.forEach((e) => addEventListener(e, send, { capture: true, passive: true }));
  document.addEventListener("visibilitychange", onVisibility);
  onVisibility();

  // Site events: download_click, signup_submit, signup_error, demo_play, js_error, scroll_depth.
  const siteEvent = (kind, detail) => {
    try {
      fetch(API + "/v3/site_event", {
        method: "POST", keepalive: true, headers: { "Content-Type": "text/plain" },
        body: JSON.stringify({ path: location.pathname, kind,
          detail: detail == null ? null : String(detail).slice(0, 120), webdriver: !!navigator.webdriver }),
      }).catch(() => {});
    } catch (_) {}
  };
  window.conductorEvent = siteEvent;

  // Page errors: where ("file:line"), never the message. At most 3 per page view.
  let errors = 0;
  const where = (file, line) => {
    const base = String(file || "").split(/[?#]/)[0].split("/").pop();
    return (base || "page") + ":" + (line || 0);
  };
  const jsError = (d) => { if (errors++ < 3) siteEvent("js_error", d); };
  addEventListener("error", (e) => jsError(where(e.filename, e.lineno)));
  addEventListener("unhandledrejection", (e) => {
    const m = /([^\/\s()]+?)(?:[?#][^:\s)]*)?:(\d+):\d+/.exec((e.reason && e.reason.stack) || "");
    jsError(m ? where(m[1], m[2]) : "promise:0");
  });
})();
