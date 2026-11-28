/* PROJECT DEADLINE: Administration mini-game. Stamp the signed forms, reject the unsigned ones, before time runs out. */
(function () {
  'use strict';
  var D = Deadline;
  var NAMES = ['FORM 27-B', 'FORM 12-A', 'FORM 99-Z', 'FORM 3-C', 'FORM 41-D', 'FORM 8-F', 'FORM 56-K', 'FORM 7-Q'];
  var TIMES = [0, 2800, 2300, 1900, 1500];        // milliseconds per form, by level

  D.Minigames.register('administration', {
    title: 'STAMP THE FORMS', short: 'STAMPING', goodAt: 0.6, perfectAt: 0.9,
    instructions: 'Stamp every SIGNED form. Reject every UNSIGNED one. Press A to stamp and L to reject, or use the buttons.',
    start: function (board, opts) {
      var COUNT = 6, time = TIMES[Math.min(4, opts.level)];
      var names = D.Random.shuffle(NAMES, Math.random);
      var i = 0, correct = 0, valid = false, answered = true, dead = false, timer = 0, gap = 0;
      board.innerHTML = '<div class="stamp"><div class="stamp-count"></div><div class="stamp-form"></div><div class="stamp-bar"><i></i></div>' +
        '<div class="stamp-btns"><button class="btn btn-sm stamp-yes" type="button" data-a="stamp">STAMP (A)</button>' +
        '<button class="btn btn-sm stamp-no" type="button" data-a="reject">REJECT (L)</button></div><div class="stamp-fb"></div></div>';
      var form = board.querySelector('.stamp-form'), fb = board.querySelector('.stamp-fb');
      var bar = board.querySelector('.stamp-bar i'), count = board.querySelector('.stamp-count');

      function next() {
        if (dead) { return; }
        if (i >= COUNT) { opts.finish(correct / COUNT); return; }
        valid = Math.random() < 0.55;
        answered = false;
        fb.textContent = ''; fb.className = 'stamp-fb';
        count.textContent = 'FORM ' + (i + 1) + ' OF ' + COUNT;
        form.setAttribute('data-valid', valid ? 'yes' : 'no');
        form.innerHTML = '<h4>' + names[i] + '</h4><p>REQUEST FOR A REQUEST</p><p>SIGNATURE:</p><div class="sig ' + (valid ? 'ok' : 'no') + '">' + (valid ? 'SIGNED' : 'UNSIGNED') + '</div>';
        bar.style.transition = 'none'; bar.style.width = '100%'; void bar.offsetWidth;
        bar.style.transition = 'width ' + time + 'ms linear'; bar.style.width = '0%';
        timer = setTimeout(function () { answer(null); }, time);
      }

      function answer(choice) {
        if (answered || dead) { return; }
        answered = true;
        clearTimeout(timer);
        var ok = choice === (valid ? 'stamp' : 'reject');
        if (ok) { correct++; }
        D.Audio.sfx(choice === null ? 'late' : (choice === 'stamp' ? 'stamp' : 'reject'));
        if (choice !== null && !ok) { D.Audio.sfx('bad'); }
        fb.textContent = choice === null ? 'TOO SLOW' : (ok ? 'GOOD' : 'WRONG');
        fb.className = 'stamp-fb ' + (choice === null ? 'late' : (ok ? 'good' : 'bad'));
        form.insertAdjacentHTML('beforeend', '<div class="form-mark ' + (choice === null ? 'late' : (choice === 'stamp' ? 'ok' : 'no')) + '">' + (choice === null ? 'TOO SLOW' : (choice === 'stamp' ? 'APPROVED' : 'REJECTED')) + '</div>');
        i++;
        gap = setTimeout(next, 450);
      }

      function onKey(e) {
        var k = e.key.toLowerCase();
        if (k === 'a' || k === 'arrowleft') { e.preventDefault(); answer('stamp'); }
        else if (k === 'l' || k === 'arrowright') { e.preventDefault(); answer('reject'); }
      }
      board.addEventListener('click', function (e) {
        var b = e.target.closest('[data-a]');
        if (b) { answer(b.getAttribute('data-a')); }
      });
      document.addEventListener('keydown', onKey);
      next();
      return { stop: function () { dead = true; clearTimeout(timer); clearTimeout(gap); document.removeEventListener('keydown', onKey); } };
    }
  });
})();
