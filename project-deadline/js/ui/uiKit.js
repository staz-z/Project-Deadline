/* PROJECT DEADLINE: small helpers shared by the screens. */
(function () {
  'use strict';
  var ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

  Deadline.UI = {
    // Makes text safe to place inside HTML (use for anything a player could type).
    esc: function (s) { return String(s).replace(/[&<>"']/g, function (c) { return ENTITIES[c]; }); },

    // A label, "value/max" readout and a segmented bar. cls picks the colour: energy, stress or perf.
    // ghostTo (optional) draws a hatched preview of where the value is heading, e.g. after today's plan.
    meter: function (label, value, max, cls, ghostTo) {
      function pct(n) { return Math.max(0, Math.min(100, max ? n / max * 100 : 0)); }
      var ghost = '';
      if (ghostTo !== undefined && ghostTo !== null && ghostTo !== value) {
        var lo = Math.min(value, ghostTo), hi = Math.max(value, ghostTo);
        ghost = '<i class="ghost" style="left:' + pct(lo) + '%;width:' + (pct(hi) - pct(lo)) + '%"></i>';
      }
      return '<div class="meter-row"><span>' + label + '</span><b>' + value + '/' + max + '</b></div>' +
        '<div class="meter ' + (cls || '') + '"><i class="fill" style="width:' + pct(value) + '%"></i>' + ghost + '</div>';
    }
  };
})();
