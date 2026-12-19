/* Shared clock engine used by every style page.
 *
 * - Time and date come from the computer's own clock and time zone (new Date()).
 * - Updates exactly on each second boundary.
 * - Scales the 1280 x 720 .stage to fit the screen.
 * - Slowly drifts the clock a few pixels to protect OLED screens from burn-in.
 * - Address options:
 *     ?24h=1         use 24-hour time (AM/PM is hidden)
 *     ?refresh=off   turn off the daily 3:00 AM refresh check
 *     ?drift=off     turn off the burn-in drift
 *
 * A style page calls Clock.start(render), where render(t) receives:
 *   t.now     the Date object
 *   t.hh      hour as shown (12h: "9", 24h: "09")
 *   t.hh2     hour always two digits ("09")
 *   t.mm      minutes, two digits
 *   t.ss      seconds, two digits
 *   t.ampm    "AM" or "PM"
 *   t.hour24  0-23
 *   t.use24h  true when 24-hour mode is on
 * Elements with a data-ampm attribute are hidden automatically in 24-hour mode.
 */
(function () {
  'use strict';

  var STAGE_W = 1280;
  var STAGE_H = 720;
  var params = new URLSearchParams(window.location.search);

  function flag(name, fallback) {
    var v = params.get(name);
    if (v === null) return fallback;
    return !/^(0|off|false|no)$/i.test(v);
  }

  function pad(n) {
    return String(n).padStart(2, '0');
  }

  function set(id, text) {
    var el = document.getElementById(id);
    if (el && el.textContent !== text) el.textContent = text;
  }

  // --- Screen fit and burn-in drift -------------------------------------
  // The stage slowly wanders up to DRIFT design-pixels from centre along a
  // looping path, so no edge stays on the same screen pixels (OLED burn-in).
  // Movement is a continuous glide of well under 0.1 px per second.
  var DRIFT = 16;
  var DRIFT_STEP_S = 30;           // new target every 30 s, glided to over 30 s
  var driftOn = flag('drift', true);
  var stage = null;
  var scale = 1;
  var offset = { x: 0, y: 0 };

  function apply() {
    stage.style.transform =
      'translate(' + (offset.x * scale).toFixed(2) + 'px,' + (offset.y * scale).toFixed(2) + 'px) ' +
      'scale(' + scale + ')';
  }

  function driftTarget(seconds) {
    // Two slow sine waves with different periods trace a looping path.
    offset.x = DRIFT * Math.sin(2 * Math.PI * seconds / 2220);  // ~37 min
    offset.y = DRIFT * Math.sin(2 * Math.PI * seconds / 1380);  // ~23 min
  }

  function fit() {
    if (!stage) return;
    var margin = driftOn ? DRIFT * 2 : 0;
    scale = Math.min(window.innerWidth / (STAGE_W + margin), window.innerHeight / (STAGE_H + margin));
    // Resize instantly rather than gliding.
    var saved = stage.style.transition;
    stage.style.transition = 'none';
    apply();
    void stage.offsetWidth;
    stage.style.transition = saved;
  }

  function startDrift() {
    if (!driftOn) return;
    driftTarget(Date.now() / 1000);
    fit();
    void stage.offsetWidth;
    stage.style.transition = 'transform ' + DRIFT_STEP_S + 's linear';
    setInterval(function () {
      driftTarget(Date.now() / 1000 + DRIFT_STEP_S);
      apply();
    }, DRIFT_STEP_S * 1000);
  }

  // Once a day, between 3:00 and 3:04 AM, check the page is reachable and
  // reload it, so the kiosk picks up any updates pushed to GitHub.
  // If the network is down, the reload is skipped and the clock keeps running.
  function maybeRefresh(d) {
    var today = d.toDateString();
    var done;
    try { done = sessionStorage.getItem('clock-refreshed'); } catch (e) { done = today; }
    if (d.getHours() !== 3 || d.getMinutes() > 4 || d.getSeconds() !== 0 || done === today) return;
    fetch(window.location.href, { cache: 'no-store' })
      .then(function (res) {
        if (!res.ok) return;
        try { sessionStorage.setItem('clock-refreshed', today); } catch (e) { return; }
        window.location.reload();
      })
      .catch(function () { /* offline: try again next minute */ });
  }

  function start(render, options) {
    options = options || {};
    var use24h = flag('24h', !!options.use24h);
    var refresh = flag('refresh', true);

    var ampmEls = document.querySelectorAll('[data-ampm]');
    for (var i = 0; i < ampmEls.length; i++) ampmEls[i].hidden = use24h;

    function tick() {
      var d = new Date();
      var h24 = d.getHours();
      var h12 = h24 % 12 || 12;
      render({
        now: d,
        use24h: use24h,
        hour24: h24,
        hh: use24h ? pad(h24) : String(h12),
        hh2: pad(use24h ? h24 : h12),
        mm: pad(d.getMinutes()),
        ss: pad(d.getSeconds()),
        ampm: h24 < 12 ? 'AM' : 'PM'
      });
      if (refresh) maybeRefresh(d);
      setTimeout(tick, 1000 - (Date.now() % 1000) + 10);
    }

    stage = document.querySelector('.stage');
    if (stage) {
      fit();
      window.addEventListener('resize', fit);
      startDrift();
    }
    tick();
  }

  window.Clock = { start: start, set: set, pad: pad };
})();
