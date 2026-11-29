/* PROJECT DEADLINE: the title screen and main menu. */
(function () {
  'use strict';
  var D = Deadline;
  var T = D.Text;
  var timer = 0, index = 0, textEl = null, menuEl = null, continueBtn = null, continueSub = null;

  function skyline() { return D.Scenery.skyline(D.Config.stage.width, 170, 7, 50, 100); }

  function nextMessage() {
    index = (index + 1) % T.managementMessages.length;
    textEl.classList.add('fade');
    setTimeout(function () {
      textEl.textContent = T.managementMessages[index];
      textEl.classList.remove('fade');
    }, 400);
  }

  function menuButton(i, id, label, extra) {
    return '<button class="menu-btn" type="button" data-id="' + id + '" style="--i:' + i + '"><span>' + label + '</span>' + (extra || '') + '</button>';
  }

  // Continue is only available when a save exists.
  function refreshContinue() {
    if (!continueBtn) { return; }
    var info = D.Storage.info();
    continueBtn.disabled = !info.exists;
    continueSub.textContent = info.exists
      ? 'Saved ' + new Date(info.savedAt).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
      : T.noSave;
  }

  function focusFirst() {
    var button = menuEl.querySelector('.menu-btn:not([disabled])');
    if (button) { button.focus({ preventScroll: true }); }
  }

  var actions = {
    'start': function () { D.Game.startNew(); },
    'continue': function () {
      var result = D.Game.continueSaved();
      if (!result.ok) { continueSub.textContent = 'Could not load: ' + result.error; }
    },
    'settings': function () { D.Screens.show('settings'); },
    'credits': function () { D.Screens.show('credits'); }
  };

  D.Events.on('state:saved', refreshContinue);
  D.Events.on('save:cleared', refreshContinue);

  D.Screens.register('title', {
    build: function (root) {
      index = Math.floor(Math.random() * T.managementMessages.length);
      root.classList.add('title-screen', 'intro');
      root.innerHTML =
        '<div class="title-brand">' +
          '<div class="brand-mark"><i></i></div>' +
          '<div class="brand-text">' +
            D.PixelText.svg(T.company, { px: 3, color: 'var(--purple-300)' }) +
            '<span>' + T.motto + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="memo"><span class="memo-label">' + T.memoLabel + '</span><p class="memo-text"></p></div>' +
        '<div class="title-main">' +
          D.PixelText.svg('PROJECT', { px: 9, color: 'var(--purple-300)', shadow: 'var(--purple-700)', cls: 't-project' }) +
          D.PixelText.svg('DEADLINE', { px: 16, color: '#fff1d6', shadow: 'var(--purple-700)', cls: 't-deadline' }) +
          '<p class="tagline">' + T.tagline + '</p>' +
        '</div>' +
        '<nav class="menu" aria-label="Main menu">' +
          menuButton(0, 'start', T.menu.start) +
          menuButton(1, 'continue', T.menu.continue, '<small class="menu-sub"></small>') +
          menuButton(2, 'settings', T.menu.settings) +
          menuButton(3, 'credits', T.menu.credits) +
        '</nav>' +
        '<div class="skyline">' + skyline() + '</div>' +
        '<div class="title-footer">' +
          '<span>Chapter ' + D.chapter + ': ' + D.chapterName + ' (v' + D.version + ')</span>' +
          '<span>' + T.footerRight + '</span>' +
        '</div>';

      textEl = root.querySelector('.memo-text');
      textEl.textContent = T.managementMessages[index];
      menuEl = root.querySelector('.menu');
      continueBtn = menuEl.querySelector('[data-id="continue"]');
      continueSub = continueBtn.querySelector('.menu-sub');

      menuEl.addEventListener('click', function (e) {
        var button = e.target.closest('.menu-btn');
        if (button && !button.disabled) { actions[button.getAttribute('data-id')](); }
      });
      menuEl.addEventListener('mouseover', function (e) {      // mouse and keyboard share one highlight
        var button = e.target.closest('.menu-btn:not([disabled])');
        if (button && document.activeElement !== button) { button.focus({ preventScroll: true }); }
      });
      menuEl.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') { return; }
        var items = [].slice.call(menuEl.querySelectorAll('.menu-btn:not([disabled])'));
        var i = items.indexOf(document.activeElement);
        var next = e.key === 'ArrowDown' ? (i + 1) % items.length : (i - 1 + items.length) % items.length;
        items[next].focus({ preventScroll: true });
        e.preventDefault();
      });
    },
    enter: function () {
      refreshContinue();
      focusFirst();
      if (!timer) { timer = setInterval(nextMessage, D.Config.ui.messageIntervalMs); }
    },
    exit: function () {
      clearInterval(timer);
      timer = 0;
    }
  });
})();
