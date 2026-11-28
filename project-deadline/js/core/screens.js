/* PROJECT DEADLINE: the screen manager. Only one screen is visible at a time.
   A screen is an object:  { build(root), enter(), exit() }   (enter, exit and back are optional; back: 'title' makes Esc return to that screen)
   Register it, then show it:
     Deadline.Screens.register('title', { build: function (root) { ... } });
     Deadline.Screens.show('title');                                              */
(function () {
  'use strict';
  var defs = {};
  var els = {};
  var container = null;
  var current = null;

  function ensure(id) {
    if (!els[id]) {
      var el = document.createElement('section');
      el.className = 'screen';
      el.setAttribute('data-screen', id);
      container.appendChild(el);
      els[id] = el;
      defs[id].build(el);               // built once, the first time it is shown
    }
    return els[id];
  }

  Deadline.Screens = {
    init: function (node) {
      container = node;
      document.addEventListener('keydown', function (e) {
        var t = e.target;
        var typing = t.tagName === 'TEXTAREA' || (t.tagName === 'INPUT' && t.type !== 'range');
        if (e.key === 'Escape' && !typing && current && defs[current].back) { Deadline.Screens.show(defs[current].back); }
      });
    },
    register: function (id, def) { defs[id] = def; },
    current: function () { return current; },
    show: function (id) {
      if (!defs[id]) {
        Deadline.Events.emit('error', { message: 'Unknown screen: ' + id });
        return false;
      }
      if (id === current) { return true; }
      var from = current;
      if (from) {
        els[from].classList.remove('active');
        if (defs[from].exit) { defs[from].exit(); }
      }
      var el = ensure(id);
      void el.offsetWidth;              // lets the fade-in play on first show
      el.classList.add('active');
      current = id;
      if (defs[id].enter) { defs[id].enter(); }
      Deadline.Events.emit('screen:changed', { from: from, to: id });
      return true;
    }
  };
})();
