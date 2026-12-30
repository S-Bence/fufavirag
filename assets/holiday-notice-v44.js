/* V44 – ünnepi sáv, magyarországi idő szerint. */
(function () {
  'use strict';
  // Budapest téli időszámítása (CET, UTC+01:00) mindkét határnapon.
  var startsAt = Date.parse('2026-12-30T00:00:00+01:00');
  var endsAt = Date.parse('2027-01-14T00:00:00+01:00');
  var notice = document.getElementById('ffv-holiday-notice');
  if (!notice) return;
  var timer;
  function refreshNotice() {
    var now = Date.now();
    notice.hidden = !(now >= startsAt && now < endsAt);
    window.clearTimeout(timer);
    // A már nyitott oldal is frissüljön a kezdő- és záróhatárnál.
    var next = now < startsAt ? startsAt : now < endsAt ? endsAt : null;
    if (next !== null) {
      timer = window.setTimeout(refreshNotice, Math.min(next - now, 2147483647));
    }
  }
  refreshNotice();
  window.addEventListener('pageshow', refreshNotice);
  window.addEventListener('focus', refreshNotice);
  document.addEventListener('visibilitychange', refreshNotice);
})();
