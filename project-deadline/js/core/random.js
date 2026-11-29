/* PROJECT DEADLINE: random numbers that can be repeated.
   A "seed" number always produces the same sequence, so a run can be reproduced for testing.
     var rnd = Deadline.Random.make(1234);   rnd() gives a number from 0 up to (not including) 1 */
(function () {
  'use strict';
  Deadline.Random = {
    make: function (seed) {
      var a = seed >>> 0;
      return function () {
        a = (a + 0x6D2B79F5) >>> 0;
        var t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    },
    seed: function () { return Math.floor(Math.random() * 4294967296); },
    shuffle: function (list, rnd) {
      var a = list.slice();
      for (var i = a.length - 1; i > 0; i--) {
        var j = Math.floor(rnd() * (i + 1));
        var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
      }
      return a;
    }
  };
})();
