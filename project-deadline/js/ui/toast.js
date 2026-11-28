/* PROJECT DEADLINE: short pop-up messages at the top of the screen.  Deadline.Toast.show('Hello') */
(function () {
  'use strict';
  Deadline.Toast = {
    show: function (message) {
      var root = document.getElementById('toasts');
      var el = document.createElement('div');
      el.className = 'toast';
      el.textContent = message;
      root.appendChild(el);
      while (root.children.length > 1) { root.removeChild(root.firstChild); }   // one message at a time
      setTimeout(function () {
        el.classList.add('out');
        setTimeout(function () { if (el.parentNode) { el.parentNode.removeChild(el); } }, 400);
      }, 3600);
    }
  };
})();
