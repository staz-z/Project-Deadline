/* PROJECT DEADLINE: the office desk (the 'game' screen).
   It provides the frame: the wall at the top (calendar, clock, Save and Menu), three columns of desk items,
   and the desk edge along the bottom (timesheet, plan preview, the big Start work button).
   The desk items are "panels", each in its own file under js/ui/panels/, so a later chapter can add or change one
   without touching the rest. A panel registers like this:
     Deadline.Dashboard.register({ id: 'x', slot: 'left'|'center'|'right', order: 1, size: 'fixed'|'fill',
                                   cls: 'skin-name', title: 'Heading', render: function (body) { body.innerHTML = '...'; } });
   The desk redraws whenever the game state changes. During a working day an overlay plays the day out
   and the day report appears afterwards. */
(function () {
  'use strict';
  var D = Deadline;
  var T = D.Text;
  var esc = D.UI.esc;
  var panels = [];
  var MUG = D.PixelArt.svg(['wffffw...', 'wwwwwwww.', 'wwwwww.w.', 'wwwwww.w.', 'wwwwwwww.', '.wwwww...'], { w: '#f2e8cc', f: '#6b3a1f' }, 4, 'mug-art');
  var chatterTimer = 0;
  var shownRank = -1;
  // Little things that appear on the wall as you get promoted
  var PLANT = D.PixelArt.svg(['..g.g..', '.gg.gg.', '..ggg..', '...g...', '.ppppp.', '.ppppp.', '..ppp..'], { g: '#4fb36b', p: '#a0623c' }, 4, 'decor');
  var CERT = D.PixelArt.svg(['yyyyyyyy', 'ywwwwwwy', 'ywbbbbwy', 'ywwwwwwy', 'ywbbwwwy', 'yyyyyyyy'], { y: '#c8962e', w: '#f2e8cc', b: '#5a4d7a' }, 4, 'decor');
  var TROPHY = D.PixelArt.svg(['yyyyyy', 'y.yy.y', 'yyyyyy', '.yyyy.', '..yy..', '..yy..', '.yyyy.'], { y: '#ffc247' }, 4, 'decor');
  var root = null, overlay = null, active = false, queued = false;

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
  function chip(cls, text) { return '<span class="chip ' + cls + '">' + text + '</span>'; }
  function $(selector) { return root.querySelector(selector); }

  /* ---------- drawing ---------- */

  function renderWall() {
    var S = D.State, run = D.Config.run;
    var hours = S.get('run.dayDone') ? run.hoursPerDay : S.get('run.hoursWorked');
    $('.cal-week b').textContent = S.get('run.week') + '/' + run.weeks;
    $('.cal-day b').textContent = S.get('run.day') + '/' + run.daysPerWeek;
    $('.clock b').textContent = pad(D.Config.work.startHour + hours) + ':00';
    var poster = T.posters[(S.get('run.week') * 7 + S.get('run.day')) % T.posters.length];
    $('.poster').innerHTML = '<b>' + poster.t + '</b><small>' + poster.s + '</small>';
    var prio = S.get('run.priority');
    var prioEl = $('.prio-cell b');
    prioEl.textContent = prio ? D.Tasks.category(prio).name : '-';
    prioEl.style.background = prio ? D.Tasks.category(prio).colour : 'transparent';
    var rank = S.get('player.rankIndex');
    if (rank !== shownRank) {                                    // the office evolves with your rank
      shownRank = rank;
      for (var i = 0; i < D.Config.ranks.length; i++) { root.classList.toggle('rank-' + i, i === rank); }
      root.style.setProperty('--wood-tile', D.Scenery.woodTile(rank));
      $('.wall-decor').innerHTML = (rank >= 1 ? PLANT : '') + (rank >= 2 ? CERT : '') + (rank >= 3 ? TROPHY : '');
      $('.plaque small').textContent = T.officeNames[rank];
    }
  }

  function renderSchedule() {
    var max = D.Config.run.hoursPerDay;
    var used = D.State.get('run.hoursUsed');
    var tasks = D.Tasks.selectedTasks();
    var html = '', filled = 0;
    var flowAt = {};                                          // workflows this order would trigger (only ones you know)
    D.Workflows.preview(tasks).forEach(function (f) { flowAt[f.index] = (flowAt[f.index] ? flowAt[f.index] + ', ' : '') + f.wf.name; });
    tasks.forEach(function (t, idx) {                       // one coloured block per scheduled hour
      var colour = D.Tasks.category(t.category).colour;
      for (var h = 0; h < t.hours; h++) {
        html += '<i class="on' + (h === 0 && flowAt[idx] ? ' flow' : '') + '" style="background:' + colour + '" title="' + esc(t.name) + (h === 0 && flowAt[idx] ? ' | WORKFLOW: ' + flowAt[idx] : '') + '">' + (h === 0 ? idx + 1 : '') + '</i>';
        filled++;
      }
    });
    for (var n = filled; n < max; n++) { html += '<i></i>'; }
    $('.timesheet').innerHTML = '<div class="ts-head"><span>TIMESHEET</span><b>' + used + '/' + max + 'H</b></div><div class="ts-bar">' + html + '</div>';
  }

  function renderDeskbar() {
    var S = D.State, W = D.Config.work;
    var working = S.get('run.phase') === 'working', done = S.get('run.dayDone') === true;
    var f = D.Work.forecast();
    var go = $('[data-act="go"]'), info = $('.forecast'), html;
    root.classList.toggle('is-working', working);
    $('[data-act="clear"]').hidden = working || done || !f.scheduled;
    $('[data-act="report"]').hidden = !(done && S.get('run.report'));
    go.disabled = working;

    if (S.get('run.ended')) {
      go.textContent = 'New run';
      html = '<p class="forecast-hint">' + (S.get('run.ended') === 'won' ? 'Campaign complete. Well done, Director.' : 'You have been let go. Start a new run to try again.') + '</p>';
    } else if (working) {
      go.textContent = 'At work...';
      html = '<p class="forecast-hint">The working day is under way. Watch your energy.</p>';
    } else if (done) {
      go.textContent = D.Game.isReviewDay() ? 'Review' : 'Next day';
      html = chip('pts', '+' + S.get('run.dayScore') + ' PTS') +
        '<p class="forecast-hint">' + (D.Game.isReviewDay() ? 'Week complete. Your performance review is next.' : 'Day complete. Read the report, or move on to the next day.') + '</p>';
    } else {
      go.textContent = f.scheduled ? 'Start work' : 'Rest day';
      var hint, warn = false;
      if (!f.scheduled) { hint = 'Nothing scheduled yet. Pick assignments from the inbox, or take a rest day.'; }
      else if (f.blockedIndex > -1) { hint = 'Not enough energy for \u201c' + esc(f.blockedName) + '\u201d (it needs ' + f.blockedNeeds + '). It and anything after it would be skipped.'; warn = true; }
      else if (f.breakdown) { hint = 'This plan pushes your stress to the maximum. Mini-games get harder and you would sleep badly.'; warn = true; }
      else if (f.restHours > 0) { hint = f.restHours + 'h unscheduled counts as breaks: +' + (f.restHours * W.breakEnergyPerHour * D.Upgrades.breakFactor()) + ' energy, -' + (f.restHours * W.breakStressPerHour * D.Upgrades.breakFactor()) + ' stress.'; }
      else { hint = 'A full day. No time for breaks, so plan your energy carefully.'; }
      var fl = D.Workflows.preview(D.Tasks.selectedTasks());
      if (fl.length && !warn && f.scheduled) { hint = 'WORKFLOW READY: ' + fl.map(function (x) { return x.wf.name.toUpperCase(); }).join(', ') + '.'; }
      html = chip('pts', '+' + f.points + ' PTS') + chip('energy', '-' + f.energyCost + ' ENERGY') + chip('stress', '+' + f.stressGain + ' STRESS') + (fl.length ? chip('flow', fl.length + ' FLOW' + (fl.length > 1 ? 'S' : '')) : '') +
        '<p class="forecast-hint' + (warn ? ' warn' : '') + '">' + hint + '</p>';
    }
    info.innerHTML = html;
  }

  function renderAll() {
    queued = false;
    if (!active) { return; }
    var focusKey = document.activeElement && document.activeElement.getAttribute('data-focus');
    renderWall();
    renderSchedule();
    renderDeskbar();
    panels.forEach(function (p) { p.render(p.body); });
    if (focusKey) {                                          // keep keyboard focus where it was after a redraw
      var el = root.querySelector('[data-focus="' + focusKey + '"]');
      if (el) { el.focus({ preventScroll: true }); }
    }
  }

  function requestRender() {
    if (!queued) { queued = true; requestAnimationFrame(renderAll); }
  }

  /* ---------- the working day overlay ---------- */

  function workLog() { return overlay.querySelector('.work-log'); }
  function addLogLine(cls, cat, html) {
    var li = document.createElement('li');
    li.className = cls;
    if (cat) { li.style.setProperty('--cat', cat); }
    li.innerHTML = html;
    workLog().appendChild(li);
    li.scrollIntoView({ block: 'nearest' });
  }

  D.Events.on('work:started', function (e) {
    if (!overlay) { return; }
    overlay.hidden = false;
    overlay.innerHTML = '<div class="work-card"><h3>AT WORK</h3>' +
      '<div class="work-now"><small class="work-count">' + (e.total ? 'GETTING STARTED' : 'REST DAY') + '</small>' +
      '<div class="work-task">' + (e.total ? 'Logging in...' : 'Taking the day off...') + '</div>' +
      '<div class="work-bar"><i></i></div></div><ul class="work-log"></ul>' +
      '<button class="btn btn-sm" type="button" data-act="skip">Skip animation</button></div>';
  });

  // Rebuilds the "now working" area for the next task. inner is the bar (waiting) or the mini-game stage.
  function setNow(index, total, task, inner) {
    overlay.querySelector('.work-card').classList.toggle('is-game', inner.indexOf('mg-stage') !== -1);
    overlay.querySelector('.work-now').innerHTML = '<small class="work-count">TASK ' + (index + 1) + ' OF ' + total + '</small>' +
      '<div class="work-task" style="--cat:' + D.Tasks.category(task.category).colour + '">' + (task.templateId ? '<span class="work-ico">' + D.Icons.task(task.templateId, 3) + '</span>' : '') + esc(task.name) + '</div>' + inner;
  }

  D.Events.on('work:task-start', function (e) {
    if (!overlay) { return; }
    setNow(e.index, e.total, e.task, '<div class="work-bar"><i></i></div>');
    overlay.querySelector('[data-act="skip"]').textContent = 'Skip animation';
    var bar = overlay.querySelector('.work-bar i');
    void bar.offsetWidth;
    bar.style.transition = 'width ' + e.ms + 'ms steps(12)';
    bar.style.width = '100%';
  });

  D.Events.on('work:minigame-start', function (e) {
    if (!overlay) { return; }
    setNow(e.index, e.total, e.task, '<div class="mg-stage"></div>');
    overlay.querySelector('[data-act="skip"]').textContent = 'Auto-work this task (x' + e.auto + ')';
    D.Minigames.run(overlay.querySelector('.mg-stage'), e.task, e.level, e.rounds, function (quality) { D.Work.resolveMinigame(quality); });
  });

  // The step-by-step score: BASE, then bonuses and stacking multipliers, then the total. Lines appear one at a time.
  var QUALITY_STARS = { perfect: 3, good: 2, poor: 1, auto: 1 };
  var scoreTimers = [];

  function scoreCard(r) {
    var b = r.breakdown, cat = D.Tasks.category(r.category);
    var lines = b.steps.map(function (st, i) {
      var cls = st.kind === 'base' ? 'base' : (st.kind === 'add' ? 'add' : (st.factor >= 1 ? 'mult good' : 'mult bad'));
      return '<div class="sc-line ' + cls + '" style="--i:' + i + '"><span>' + st.label + '</span><b>' + st.text + '</b><em>' + st.running + '</em></div>';
    }).join('');
    var n = r.quality ? (QUALITY_STARS[r.quality] || 1) : 2, stars = '';
    for (var i = 1; i <= 3; i++) { stars += '<span style="--s:' + i + '">' + D.Icons.star(i <= n) + '</span>'; }
    var head = '<div class="sc-head" style="--cat:' + cat.colour + '"><span class="sc-ico">' + D.Icons.task(r.templateId, 5) + '</span>' +
      '<div class="sc-title"><b>' + esc(r.name) + '</b><small>' + (r.quality ? r.quality.toUpperCase() + '!' : 'DONE') + '</small></div><div class="sc-stars">' + stars + '</div></div>';
    var banner = r.flows.length ? '<div class="flow-banner">WORKFLOW! ' + r.flows.map(function (x) { return esc(x.toUpperCase()); }).join(' + ') + '</div>' : '';
    var found = r.discovered.length ? '<div class="flow-banner new">NEW WORKFLOW DISCOVERED!</div>' : '';
    var timer = r.holdMs ? '<div class="sc-timer"><i style="animation-duration:' + r.holdMs + 'ms"></i></div>' : '';
    return '<div class="score-card">' + head + banner + found + lines + '<div class="sc-total" style="--i:' + b.steps.length + '"><span>TOTAL</span><b class="sc-num">0 PTS</b></div>' + timer + '</div>';
  }

  D.Events.on('work:task-done', function (r) {
    if (!overlay) { return; }
    D.Minigames.stop();
    scoreTimers.forEach(clearTimeout);
    scoreTimers = [];
    overlay.querySelector('.work-card').classList.add('is-game');
    overlay.querySelector('.work-now').innerHTML = '<small class="work-count">TASK ' + (r.index + 1) + ' OF ' + r.total + ' DONE</small>' + scoreCard(r);
    overlay.querySelector('[data-act="skip"]').textContent = 'Next task';
    var num = overlay.querySelector('.sc-num'), total = r.breakdown.total, start = r.breakdown.steps.length * 320 + 250;
    if (r.holdMs) {                                                  // the total counts up once the lines have appeared
      for (var k = 1; k <= 10; k++) {
        (function (k) { scoreTimers.push(setTimeout(function () { if (num) { num.textContent = Math.round(total * k / 10) + ' PTS'; } }, start + k * 55)); })(k);
      }
    } else if (num) { num.textContent = total + ' PTS'; }
    addLogLine('', D.Tasks.category(r.category).colour,
      '<span>' + esc(r.name) + (r.quality ? ' (' + r.quality.toUpperCase() + ')' : '') + '</span><b>+' + r.points + ' PTS</b><em>-' + r.energy + ' energy, +' + r.stress + ' stress</em>');
    if (r.burnout) { addLogLine('bad', null, '<span>Maximum stress reached. Mini-games will be harder, and sleep worse.</span>'); }
  });

  D.Events.on('work:task-failed', function (e) {
    if (!overlay) { return; }
    addLogLine('bad', null, '<span>Too tired for \u201c' + esc(e.task.name) + '\u201d (needs ' + e.needs + ' energy, you have ' + e.energy + ').</span>');
  });

  D.Events.on('work:finished', function (report) {
    if (overlay) { overlay.hidden = true; overlay.innerHTML = ''; }
    showReport(report);
  });

  /* ---------- the day report ---------- */

  function met(ok) { return '<b class="' + (ok ? 'fax-met' : 'fax-missed') + '">' + (ok ? '[X] MET' : '[ ] MISSED') + '</b>'; }
  function calc(b) { return b.steps.map(function (st) { return st.kind === 'base' ? st.text : st.text + ' ' + st.label; }).join('   '); }
  function head(sub) { return '<div class="fax-head"><b>' + T.company + '</b><span>' + sub + '</span></div>'; }
  function stampHtml(s) { return '<div class="fax-stamp ' + s[1] + '">' + s[0] + '</div>'; }
  function meta(re) {
    var S = D.State, rank = D.Config.ranks[S.get('player.rankIndex')] || { name: 'Unranked' };
    return '<div class="fax-meta"><div><i>TO:</i> ' + esc(S.get('player.name')).toUpperCase() + ' (' + rank.name.toUpperCase() + ')</div>' +
      '<div><i>FROM:</i> OFFICE OF MANAGEMENT, LEVEL 3 (UNOFFICIAL)</div><div><i>RE:</i> ' + re + '</div></div>';
  }
  var RULE = '<div class="fax-rule"></div>';
  var FOOT = '<div class="fax-foot">--- END OF TRANSMISSION ---</div>';

  // The end-of-day fax: every task with its full calculation, the quota, and the day's effects.
  function showReport(r) {
    var max = D.Config.player, cur = T.currency;
    var key = (r.ending === 'breakdown' || r.ending === 'exhausted' || r.ending === 'rest') ? r.ending : (r.quotaMet ? (r.points >= r.quota * 1.3 ? 'great' : 'fine') : 'poor');
    var stamp = { great: ['APPROVED', 'good'], fine: ['NOTED', 'mid'], poor: ['REJECTED', 'bad'], exhausted: ['REFER TO HR', 'bad'], breakdown: ['REFER TO HR', 'bad'], rest: ['FILED', 'mid'] }[key];
    var tasks = r.log.map(function (e) {
      return '<div class="fax-task"><span class="ft-name">' + esc(e.name) + (e.quality ? ' [' + e.quality.toUpperCase() + ']' : '') + '</span><b class="ft-pts">' + e.points + '</b>' +
        '<span class="ft-calc">' + esc(calc(e.breakdown)) + '   = ' + e.points + '</span></div>';
    }).join('') + r.skipped.map(function (s) {
      return '<div class="fax-task skipped"><span class="ft-name">' + esc(s.name) + '</span><b class="ft-pts">0</b><span class="ft-calc">NOT WORKED: TOO TIRED</span></div>';
    }).join('');
    var disc = [];
    r.log.forEach(function (e) { (e.discovered || []).forEach(function (n) { disc.push(n.toUpperCase()); }); });
    var html = head('INTERNAL FAX | PAGE 1 OF 1') + stampHtml(stamp) + meta('WEEK ' + r.week + ', DAY ' + r.day + ' PERFORMANCE') + RULE +
      (tasks || '<div class="fax-task"><span class="ft-name">NO ASSIGNMENTS WERE WORKED TODAY.</span></div>') + RULE + '<dl class="fax-totals">' +
        '<dt>QUOTA</dt><dd>' + r.points + ' / ' + r.quota + '  ' + met(r.quotaMet) + (r.quotaBonus ? '  +' + cur + r.quotaBonus + ' BONUS' : '') + (r.quotaStress ? '  +' + r.quotaStress + ' STRESS' : '') + '</dd>' +
        '<dt>REVIEW</dt><dd>' + r.daysMet + ' OF ' + r.passDays + ' QUOTA DAYS THIS WEEK</dd>' +
        '<dt>ASSIGNMENTS</dt><dd>' + r.tasksDone + ' DONE</dd>' +
        '<dt>HOURS</dt><dd>' + r.hoursWorked + 'H WORKED' + (r.restHours ? ', ' + r.restHours + 'H BREAKS (+' + r.energyRestored + ' ENERGY, -' + r.stressRelieved + ' STRESS)' : '') + '</dd>' +
        (disc.length ? '<dt>DISCOVERED</dt><dd>' + esc(disc.join(', ')) + '</dd>' : '') +
        '<dt>EARNED</dt><dd>' + cur + r.money + '</dd>' +
        '<dt>NOW</dt><dd>' + r.energyEnd + '/' + max.maxEnergy + ' ENERGY, ' + r.stressEnd + '/' + max.maxStress + ' STRESS</dd>' +
        (r.review ? '<dt>NEXT</dt><dd>YOUR PERFORMANCE REVIEW</dd>' : '<dt>TONIGHT</dt><dd>SLEEP: +' + r.night.energy + ' ENERGY, -' + r.night.stress + ' STRESS' + (r.night.frazzled ? ' (SLEEPING BADLY)' : '') + '</dd>') +
      '</dl>' + RULE + '<p class="fax-note">MANAGEMENT NOTE: ' + pick(T.reportComments[key]) + '</p>' + FOOT;
    D.Modal.show({
      title: 'INCOMING FAX', html: html, wide: true, cls: 'fax',
      buttons: [{ label: r.review ? 'Performance review' : 'Next day', primary: true, onClick: function () { actions.nextday(); } }]
    });
  }

  // The Friday performance review (also the "you are fired" and "campaign complete" screens).
  function showReview(res) {
    var S = D.State, ranks = D.Config.ranks, c = D.Config.campaign, cur = T.currency, run = D.Config.run;
    var ended = S.get('run.ended'), outcome, stamp, key;
    if (res.won) { outcome = 'CAMPAIGN COMPLETE. YOU ARE NOW ' + ranks[ranks.length - 1].name.toUpperCase() + '. BONUS +' + cur + res.bonus + '.'; stamp = ['PROMOTED', 'good']; key = 'won'; }
    else if (res.fired) { outcome = 'WARNING ' + res.warnings + ' OF ' + c.maxWarnings + '. YOUR EMPLOYMENT IS TERMINATED.'; stamp = ['FIRED', 'bad']; key = 'fired'; }
    else if (res.pass) { outcome = 'PASSED. PROMOTED TO ' + res.rankName.toUpperCase() + '. BONUS +' + cur + res.bonus + '.'; stamp = ['PASSED', 'good']; key = 'pass'; }
    else { outcome = 'FAILED. WARNING ' + res.warnings + ' OF ' + c.maxWarnings + '. FINE -' + cur + res.penalty + '.' + (res.repeat ? ' YOU REPEAT WEEK ' + res.week + '.' : ''); stamp = ['WARNING', 'bad']; key = 'fail'; }
    var w = S.get('run.week');
    var html = head('PERFORMANCE REVIEW') + stampHtml(stamp) + meta('WEEK ' + res.week + ' REVIEW') + RULE + '<dl class="fax-totals">' +
      '<dt>QUOTA DAYS</dt><dd>' + res.daysMet + ' OF ' + run.daysPerWeek + ' (NEED ' + res.needed + ')  ' + met(res.pass) + '</dd>' +
      '<dt>OUTCOME</dt><dd>' + outcome + '</dd>' +
      (ended ? '<dt>CAREER</dt><dd>' + S.get('run.totalPoints') + ' POINTS IN TOTAL, ' + cur + S.get('player.money') + ' SAVED, ' + S.get('inventory.upgrades').length + ' UPGRADES.</dd>'
             : '<dt>WEEKEND</dt><dd>' + (res.weekend.energy ? '+' + res.weekend.energy + ' ENERGY' : (res.pass ? 'ENERGY ALREADY FULL' : 'NO REST')) + ', -' + res.weekend.stress + ' STRESS</dd>' +
               '<dt>NEXT</dt><dd>WEEK ' + w + ': QUOTA ' + D.Campaign.quota(w, 1) + ' TO ' + D.Campaign.quota(w, run.daysPerWeek) + ' POINTS A DAY. PRESSURE x' + D.Campaign.pressure(w, 1) + ' AND RISING.</dd>') +
      '</dl>' + RULE + '<p class="fax-note">MANAGEMENT NOTE: ' + pick(T.reviewComments[key]) + '</p>' + FOOT;
    D.Modal.show({
      title: 'INCOMING FAX', html: html, wide: true, cls: 'fax',
      buttons: ended ? [{ label: 'New run', primary: true, onClick: function () { D.Game.startNew(); } }, { label: 'Menu', onClick: function () { D.Game.returnToMenu(); } }]
                     : [{ label: 'Start week ' + w, primary: true }]
    });
  }

  // Now and then a colleague (or the building) says something. Only while you are planning, never during pop-ups.
  function scheduleChatter() {
    clearTimeout(chatterTimer);
    chatterTimer = setTimeout(function () {
      var quiet = !document.getElementById('modal-root').classList.contains('open');
      if (active && quiet && D.State.get('run.phase') === 'planning' && !D.State.get('run.dayDone')) { D.Toast.show(pick(T.chatter)); }
      if (active) { scheduleChatter(); }
    }, 30000 + Math.random() * 40000);
  }

  /* ---------- buttons ---------- */

  var actions = {
    save: function () {
      var r = D.State.save();
      D.Toast.show(r.ok ? T.dashboard.saved : 'Could not save: ' + r.error);
    },
    menu: function () {
      D.Modal.show({
        title: T.dashboard.menuTitle, body: T.dashboard.menuBody,
        buttons: [{ label: 'Stay at desk' }, { label: 'Main menu', primary: true, onClick: function () { D.Game.returnToMenu(); } }]
      });
    },
    help: function () { D.Tutorial.replay(); },
    clear: function () { D.Tasks.clear(); },
    report: function () { var r = D.State.get('run.report'); if (r) { showReport(r); } },
    skip: function () { D.Work.skip(); },
    nextday: function () {
      var r = D.Game.nextDay();
      if (!r.ok) { return; }
      if (r.review) { showReview(r.review); return; }
      D.Toast.show((r.frazzled ? 'You slept badly (too stressed). ' : 'You slept. ') + 'Energy +' + r.energy + ', stress -' + r.stress + '.');
    },
    go: function () {
      if (D.State.get('run.ended')) { D.Game.startNew(); return; }
      if (D.State.get('run.dayDone')) { actions.nextday(); return; }
      var f = D.Work.forecast(), W = D.Config.work, hours = D.Config.run.hoursPerDay;
      if (!f.scheduled) {
        D.Modal.show({
          title: 'Take a rest day?',
          body: 'Nothing is scheduled, so all ' + hours + ' hours count as breaks: +' + (hours * W.breakEnergyPerHour * D.Upgrades.breakFactor()) + ' energy and -' + (hours * W.breakStressPerHour * D.Upgrades.breakFactor()) + ' stress, but no performance points.',
          buttons: [{ label: 'Keep planning' }, { label: 'Rest day', primary: true, onClick: function () { D.Work.run(); } }]
        });
      } else if (f.blockedIndex > -1) {
        D.Modal.show({
          title: 'Not enough energy',
          body: '\u201c' + f.blockedName + '\u201d needs ' + f.blockedNeeds + ' energy, but you would only have ' + f.energyAfter + ' left by then. It, and anything after it, would be skipped.',
          buttons: [{ label: 'Keep planning' }, { label: 'Start anyway', primary: true, onClick: function () { D.Work.run(); } }]
        });
      } else { D.Work.run(); }
    }
  };

  D.Dashboard = {
    register: function (def) { panels.push(def); },
    refresh: requestRender
  };

  ['state:changed', 'state:reset', 'state:loaded', 'tasks:changed', 'day:started'].forEach(function (name) { D.Events.on(name, requestRender); });

  D.Screens.register('game', {
    build: function (el) {
      root = el;
      root.classList.add('dash');
      root.style.setProperty('--wood-tile', D.Scenery.woodTile());
      root.innerHTML =
        '<header class="wall"><div class="skyline">' + D.Scenery.skyline(D.Config.stage.width, 60, 21, 16, 36) + '</div>' +
          '<div class="plaque"><div class="brand-mark"><i></i></div><div><b>' + T.company + '</b><small>LEVEL 3 (SECRET)</small></div></div>' +
          '<div class="poster"></div><div class="hud"><div class="hud-cell cal-week"><small>WEEK</small><b></b></div><div class="hud-cell cal-day"><small>DAY</small><b></b></div>' +
          '<div class="hud-cell clock"><small>TIME</small><b></b></div>' +
          '<div class="hud-cell prio-cell"><small>PRIORITY +' + D.Config.scoring.priorityBonus + '</small><b></b></div></div>' +
          '<div class="wall-decor"></div><div class="wall-actions"><button class="btn btn-sm" type="button" data-act="save">Save</button>' +
          '<button class="btn btn-sm" type="button" data-act="help" title="Replay the tutorial">Help</button><button class="btn btn-sm" type="button" data-act="menu">Menu</button></div></header>' +
        '<div class="cols"><div class="col col-left"></div><div class="col col-center"></div><div class="col col-right"></div></div>' +
        '<footer class="deskbar"><div class="timesheet"></div><div class="forecast"></div>' +
          '<div class="mug" title="Coffee. Unlimited, officially.">' + MUG + '<i></i><i></i><i></i></div>' +
          '<button class="btn btn-sm" type="button" data-act="clear" hidden>Clear</button>' +
          '<button class="btn btn-sm" type="button" data-act="report" hidden>Report</button>' +
          '<button class="btn btn-primary btn-go" type="button" data-act="go">Start work</button></footer>';

      overlay = document.createElement('div');
      overlay.className = 'work-overlay';
      overlay.hidden = true;
      $('.col-center').appendChild(overlay);

      panels.slice().sort(function (a, b) { return a.order - b.order; }).forEach(function (p) {
        var box = document.createElement('section');
        box.className = 'box box-' + (p.size || 'fill') + (p.cls ? ' ' + p.cls : '');
        box.setAttribute('data-panel', p.id);
        box.innerHTML = '<h2 class="box-title">' + p.title + '</h2><div class="box-body"></div>';
        $('.col-' + p.slot).appendChild(box);
        p.body = box.querySelector('.box-body');
        if (p.build) { p.build(p.body); }
      });

      root.addEventListener('click', function (e) {
        var button = e.target.closest('[data-act]');
        if (button && actions[button.getAttribute('data-act')] && !button.closest('.box')) { actions[button.getAttribute('data-act')](); }
      });
    },
    enter: function () {
      active = true; renderAll(); scheduleChatter();
      if (D.State.get('run.ended') && D.State.get('run.lastReview')) { showReview(D.State.get('run.lastReview')); }
    },
    exit: function () { active = false; clearTimeout(chatterTimer); }
  });
})();
