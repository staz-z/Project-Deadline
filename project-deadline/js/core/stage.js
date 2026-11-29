/* PROJECT DEADLINE: keeps the fixed-size game stage centred and scaled to the window. */
(function () {
  'use strict';
  var el = null;
  var scale = 1;

  function fit() {
    var size = Deadline.Config.stage;
    scale = Math.min(window.innerWidth / size.width, window.innerHeight / size.height);
    el.style.transform = 'scale(' + scale + ')';
  }

  Deadline.Stage = {
    init: function (node) {
      var size = Deadline.Config.stage;
      el = node;
      el.style.width = size.width + 'px';
      el.style.height = size.height + 'px';
      el.style.marginLeft = (-size.width / 2) + 'px';
      el.style.marginTop = (-size.height / 2) + 'px';
      fit();
      window.addEventListener('resize', fit);
    },
    get scale() { return scale; }
  };
})();
