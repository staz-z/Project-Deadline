/* PROJECT DEADLINE: a pop-up box with buttons. Esc closes it.
     Deadline.Modal.show({ title: 'Sure?', body: 'Text' (or html: '<b>markup</b>', wide: true), buttons: [{ label: 'No' }, { label: 'Yes', primary: true, onClick: fn }] }) */
(function () {
  'use strict';
  var current = null;

  function close() {
    if (!current) { return; }
    document.removeEventListener('keydown', current.onKey, true);
    var root = document.getElementById('modal-root');
    root.innerHTML = '';
    root.classList.remove('open');
    var back = current.returnFocus;
    current = null;
    if (back && back.focus) { back.focus({ preventScroll: true }); }
    Deadline.Events.emit('modal:closed');
  }

  Deadline.Modal = {
    close: close,
    show: function (opts) {
      close();
      var root = document.getElementById('modal-root');
      root.innerHTML = '<div class="modal-back"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">' +
        '<h3 id="modal-title"></h3><div class="modal-body"></div><div class="modal-actions"></div></div></div>';
      if (opts.wide) { root.querySelector('.modal').classList.add('wide'); }
      if (opts.cls) { root.querySelector('.modal').classList.add(opts.cls); }
      root.querySelector('h3').textContent = opts.title;
      var body = root.querySelector('.modal-body');
      if (opts.html) { body.innerHTML = opts.html; } else { body.textContent = opts.body; }
      var actions = root.querySelector('.modal-actions');
      var first = null;
      (opts.buttons || [{ label: 'OK', primary: true }]).forEach(function (b) {
        var el = document.createElement('button');
        el.type = 'button';
        el.className = 'btn' + (b.primary ? ' btn-primary' : '');
        el.textContent = b.label;
        el.addEventListener('click', function () { close(); if (b.onClick) { b.onClick(); } });
        actions.appendChild(el);
        if (!first) { first = el; }
      });
      var onKey = function (e) {
        if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); close(); }   // capture phase: stops screens reacting to the same Esc
      };
      current = { onKey: onKey, returnFocus: document.activeElement };
      document.addEventListener('keydown', onKey, true);
      root.classList.add('open');
      first.focus({ preventScroll: true });
    }
  };
})();
