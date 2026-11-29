/* PROJECT DEADLINE: sound (Chapter 10). Every sound is made by code with the browser's Web Audio, so there are
   no sound files to load and the game still works offline from a double-click.
     Deadline.Audio.sfx('stamp')     play one sound effect (names are in SFX below)
     Deadline.Audio.toggleMute()     the M key does this
   Browsers keep a page silent until you click or press a key once, so sound starts on your first click.
   Volumes come from the Settings screen. Music changes with the screen and gets tenser when stress is high.
   To change how something sounds, edit its entry in SFX (sound effects) or PROG (the music). */
(function () {
  'use strict';
  var D = Deadline;
  var ctx = null, master, musicBus, sfxBus, noiseBuf;
  var unlocked = false, failed = false, muted = false, duck = 1;
  var wanted = null, mood = null, step = 0, nextTime = 0, ticker = 0;
  var lastPlayed = {};

  function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  function init() {
    if (ctx) { return true; }
    if (failed) { return false; }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) { failed = true; return false; }
    try {
      ctx = new AC();
      master = ctx.createGain();
      master.connect(ctx.destination);
      musicBus = ctx.createGain(); musicBus.connect(master);
      sfxBus = ctx.createGain(); sfxBus.connect(master);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      var data = noiseBuf.getChannelData(0);
      for (var i = 0; i < data.length; i++) { data[i] = Math.random() * 2 - 1; }
      applyVolumes(true);
      return true;
    } catch (err) { failed = true; ctx = null; return false; }
  }

  function applyVolumes(instant) {
    if (!ctx) { return; }
    var music = muted ? 0 : D.Settings.get('musicVolume') * 0.3 * duck;
    var sfx = muted ? 0 : D.Settings.get('sfxVolume') * 0.6;
    var rate = instant ? 0.001 : 0.08;
    musicBus.gain.setTargetAtTime(music, ctx.currentTime, rate);
    sfxBus.gain.setTargetAtTime(sfx, ctx.currentTime, rate);
  }

  /* --- Building blocks: one pitched note and one burst of noise --- */
  function tone(o) {
    var t0 = o.at || ctx.currentTime, osc = ctx.createOscillator(), g = ctx.createGain();
    var attack = o.attack || 0.005, vol = o.vol == null ? 0.3 : o.vol;
    osc.type = o.type || 'square';
    osc.frequency.setValueAtTime(o.f, t0);
    if (o.to) { osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t0 + o.dur); }
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + Math.max(o.dur, attack + 0.01));
    if (o.lp) {
      var f = ctx.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = o.lp;
      osc.connect(f); f.connect(g);
    } else { osc.connect(g); }
    g.connect(o.bus || sfxBus);
    osc.start(t0);
    osc.stop(t0 + o.dur + 0.05);
  }

  function noise(o) {
    var t0 = o.at || ctx.currentTime, src = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    src.buffer = noiseBuf;
    f.type = o.type || 'highpass'; f.frequency.value = o.freq || 4000;
    g.gain.setValueAtTime(o.vol == null ? 0.2 : o.vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + o.dur);
    src.connect(f); f.connect(g); g.connect(o.bus || sfxBus);
    src.start(t0);
    src.stop(t0 + o.dur + 0.05);
  }

  // Plays a list of notes one after another.
  function run(freqs, gap, o) {
    var t = ctx.currentTime;
    freqs.forEach(function (f, i) {
      tone({ f: f, at: t + i * gap, dur: o.dur || gap * 1.6, type: o.type || 'square', vol: o.vol == null ? 0.18 : o.vol, lp: o.lp });
    });
  }

  /* --- Sound effects --- */
  var SFX = {
    click: function () { tone({ f: 640, dur: 0.05, vol: 0.12 }); },
    blip: function () { tone({ f: 660, dur: 0.08, type: 'triangle', vol: 0.3 }); },
    start: function () { run([392, 523, 659], 0.07, { vol: 0.15 }); },
    stamp: function () { noise({ dur: 0.09, vol: 0.4, type: 'lowpass', freq: 700 }); tone({ f: 150, to: 60, dur: 0.15, type: 'sine', vol: 0.55 }); },
    reject: function () { noise({ dur: 0.07, vol: 0.3, type: 'lowpass', freq: 500 }); tone({ f: 110, to: 45, dur: 0.13, type: 'sine', vol: 0.5 }); tone({ f: 260, dur: 0.05, vol: 0.08 }); },
    good: function () { run([523, 659, 784], 0.07, { vol: 0.16 }); },
    bad: function () { tone({ f: 160, to: 90, dur: 0.22, type: 'sawtooth', vol: 0.2, lp: 900 }); },
    late: function () { tone({ f: 300, to: 190, dur: 0.2, type: 'triangle', vol: 0.3 }); },
    hit: function () { tone({ f: 700, to: 1400, dur: 0.09, vol: 0.18 }); },
    pad: function (n) {
      var f = [262, 330, 392, 523][n || 0];
      tone({ f: f, dur: 0.3, type: 'triangle', vol: 0.35 });
      tone({ f: f * 2, dur: 0.18, type: 'sine', vol: 0.08 });
    },
    key: function () { tone({ f: 1500, dur: 0.02, vol: 0.05 }); },
    typo: function () { tone({ f: 130, dur: 0.07, vol: 0.12 }); },
    drop: function () { tone({ f: 120, to: 50, dur: 0.15, type: 'sine', vol: 0.5 }); noise({ dur: 0.06, vol: 0.25, type: 'lowpass', freq: 400 }); },
    chime: function () { run([784, 1047], 0.08, { type: 'triangle', vol: 0.3 }); },
    fall: function () { tone({ f: 520, to: 70, dur: 0.5, type: 'triangle', vol: 0.25 }); },
    done_perfect: function () { run([523, 659, 784, 1047], 0.09, { vol: 0.17 }); run([1047, 1319], 0.18, { type: 'sine', vol: 0.12 }); },
    done_good: function () { run([523, 784], 0.1, { vol: 0.17 }); },
    done_poor: function () { run([330, 247], 0.14, { type: 'triangle', vol: 0.3 }); },
    done_auto: function () { tone({ f: 440, dur: 0.08, vol: 0.14 }); },
    flow: function () { run([523, 659, 784, 988, 1319], 0.07, { vol: 0.16 }); },
    secret: function () { run([1047, 1319, 1568, 2093], 0.1, { type: 'sine', vol: 0.22, dur: 0.5 }); },
    cash: function () { run([988, 1319], 0.08, { vol: 0.14 }); noise({ dur: 0.12, vol: 0.08, freq: 7000 }); },
    fax: function () {
      var t = ctx.currentTime;
      tone({ f: 1300, dur: 0.12, vol: 0.12, at: t });
      tone({ f: 2100, dur: 0.12, vol: 0.12, at: t + 0.14 });
      for (var i = 0; i < 14; i++) { noise({ at: t + 0.3 + i * 0.045, dur: 0.03, vol: 0.14, type: 'bandpass', freq: 2200 + (i % 3) * 400 }); }
    },
    morning: function () { run([659, 880], 0.18, { type: 'sine', vol: 0.22, dur: 0.6 }); },
    pass: function () { run([523, 523, 523, 659, 784], 0.11, { vol: 0.17 }); },
    fail: function () { run([392, 370, 349, 330], 0.26, { type: 'sawtooth', vol: 0.12, lp: 900, dur: 0.4 }); },
    fired: function () { tone({ f: 98, to: 49, dur: 1.3, type: 'sawtooth', vol: 0.3, lp: 400 }); tone({ f: 73, to: 40, dur: 1.3, type: 'sine', vol: 0.4 }); },
    // Chapter 12: dialogue and tutorial
    talk: function (v) { tone({ f: 260 * (v || 1) * (0.92 + Math.random() * 0.16), dur: 0.035, vol: 0.05, lp: 1800 }); },
    advance: function () { tone({ f: 880, dur: 0.04, type: 'triangle', vol: 0.1 }); },
    choice: function () { run([660, 880], 0.05, { vol: 0.1 }); },
    pick: function () { run([523, 784], 0.06, { vol: 0.15 }); },
    bell: function () { tone({ f: 1319, dur: 0.9, type: 'sine', vol: 0.22 }); tone({ f: 1760, dur: 0.7, type: 'sine', vol: 0.08, at: ctx.currentTime + 0.02 }); },
    door: function () { noise({ dur: 0.22, vol: 0.3, type: 'lowpass', freq: 500 }); tone({ f: 100, to: 55, dur: 0.2, type: 'sine', vol: 0.35 }); },
    swoosh: function () { noise({ dur: 0.28, vol: 0.1, type: 'bandpass', freq: 1400 }); },
    note: function () { run([1319, 1760], 0.09, { type: 'sine', vol: 0.2, dur: 0.45 }); },
    notice: function () { run([784, 659, 784], 0.12, { type: 'sine', vol: 0.2, dur: 0.4 }); },
    tutstep: function () { tone({ f: 500, to: 900, dur: 0.09, type: 'triangle', vol: 0.16 }); },
    tutdone: function () { run([523, 659, 784, 1047, 1319], 0.08, { vol: 0.15 }); },
    won: function () { run([523, 659, 784, 1047, 784, 1047, 1319], 0.12, { vol: 0.17 }); run([1319, 1568, 2093], 0.3, { type: 'sine', vol: 0.12, dur: 0.8 }); }
  };

  function sfx(name, arg) {
    if (!unlocked || !SFX[name] || !init()) { return; }
    var now = Date.now();
    if (lastPlayed[name] && now - lastPlayed[name] < 25) { return; }    // never stack the same sound twice at once
    lastPlayed[name] = now;
    try {
      if (ctx.state === 'suspended') { ctx.resume(); }
      SFX[name](arg);
    } catch (err) { /* a sound problem must never break the game */ }
  }

  /* --- Music: a short chord loop per mood, played by a small scheduler ---
     Each bar is [bass note, chord notes] as MIDI numbers. bpm is the speed. */
  var PROG = {
    menu: { bpm: 76, bars: [[45, [57, 60, 64, 67]], [41, [53, 57, 60, 64]], [48, [55, 60, 64, 67]], [43, [55, 59, 62, 67]]] },
    office: { bpm: 104, bars: [[38, [62, 65, 69, 72]], [43, [62, 65, 67, 71]], [36, [64, 67, 71, 72]], [45, [64, 67, 69, 72]]] },
    tense: { bpm: 126, bars: [[38, [62, 65, 69]], [38, [62, 65, 68]], [34, [58, 62, 65]], [37, [61, 65, 68]]] }
  };

  function music(m, bar, st, t, d16) {
    var b = PROG[m].bars[bar], bass = b[0], chord = b[1];
    var mb = musicBus;
    if (m === 'menu') {
      if (st === 0) {
        chord.forEach(function (n) {
          tone({ f: mtof(n), at: t, dur: d16 * 16, attack: 0.6, type: 'triangle', vol: 0.1, lp: 1100, bus: mb });
          tone({ f: mtof(n) * 1.004, at: t, dur: d16 * 16, attack: 0.8, type: 'sine', vol: 0.06, bus: mb });
        });
      }
      if (st === 0 || st === 8) { tone({ f: mtof(bass), at: t, dur: d16 * 6, type: 'sine', vol: 0.45, bus: mb }); }
      if (st === 2 || st === 6 || st === 10 || st === 14) {
        tone({ f: mtof(chord[((st >> 2) + bar) % chord.length] + 12), at: t, dur: d16 * 3, type: 'triangle', vol: 0.12, lp: 2500, bus: mb });
      }
    } else if (m === 'office') {
      if (st === 0 || st === 8) { tone({ f: 120, to: 45, at: t, dur: 0.12, type: 'sine', vol: 0.45, bus: mb }); }
      if (st === 2 || st === 6 || st === 10 || st === 14) { noise({ at: t, dur: 0.03, vol: 0.08, freq: 7000, bus: mb }); }
      if (st % 4 === 0) {
        var walk = [0, 7, 12, 7][st >> 2];
        tone({ f: mtof(bass + 12 + walk), at: t, dur: d16 * 3, type: 'square', vol: 0.2, lp: 600, bus: mb });
      }
      if (st === 3 || st === 10 || st === 14) {
        chord.forEach(function (n) { tone({ f: mtof(n), at: t, dur: d16 * 2, type: 'square', vol: 0.05, lp: 1800, bus: mb }); });
      }
    } else {
      if (st % 2 === 0) { tone({ f: mtof(bass + 12), at: t, dur: d16 * 1.6, type: 'square', vol: 0.22, lp: 500, bus: mb }); }
      if (st % 4 === 0) { noise({ at: t, dur: 0.02, vol: 0.1, freq: 5000, bus: mb }); }
      if (st === 0) {
        tone({ f: 120, to: 45, at: t, dur: 0.12, type: 'sine', vol: 0.45, bus: mb });
        chord.forEach(function (n) { tone({ f: mtof(n), at: t, dur: d16 * 8, attack: 0.05, type: 'sawtooth', vol: 0.05, lp: 900, bus: mb }); });
      }
    }
  }

  function pickMood() {
    if (!wanted) { return null; }
    if (wanted === 'office' && D.State.get('player.stress') >= D.Config.work.frazzledStress) { return 'tense'; }
    return wanted;
  }

  function schedule() {
    if (!ctx || ctx.state !== 'running') { return; }
    if (nextTime < ctx.currentTime) { nextTime = ctx.currentTime + 0.05; }
    while (nextTime < ctx.currentTime + 0.3) {
      if (step % 16 === 0 || mood === null) {                       // the music only changes at the start of a bar
        var target = pickMood();
        if (target !== mood) { mood = target; step = 0; }
      }
      if (mood) {
        var d16 = 60 / PROG[mood].bpm / 4;
        music(mood, Math.floor(step / 16) % PROG[mood].bars.length, step % 16, nextTime, d16);
        nextTime += d16;
      } else { nextTime += 0.1; }
      step++;
    }
  }

  function setMood(m) { wanted = m; }

  function setDuck(v) { duck = v; applyVolumes(false); }

  function toggleMute() {
    muted = !muted;
    applyVolumes(false);
    if (D.Toast) { D.Toast.show(muted ? 'Sound off. Press M to turn it back on.' : 'Sound on.'); }
    if (!muted) { sfx('blip'); }
    return muted;
  }

  function unlock() {
    if (unlocked) { return; }
    if (!init()) { return; }
    unlocked = true;
    document.removeEventListener('pointerdown', unlock, true);
    document.removeEventListener('keydown', unlock, true);
    var go = function () { applyVolumes(true); ticker = setInterval(schedule, 100); };
    var p = ctx.resume();
    if (p && p.then) { p.then(go, go); } else { go(); }
  }

  /* --- Wiring: listen to what the game announces, and play the matching sound --- */
  var E = D.Events;

  E.on('screen:changed', function (d) { setMood(d.to === 'game' || d.to === 'intro' ? 'office' : 'menu'); });
  E.on('settings:changed', function (d) {
    applyVolumes(false);
    if (d && d.key === 'sfxVolume') {
      var now = Date.now();
      if (now - (lastPlayed.sliderBlip || 0) > 120) { lastPlayed.sliderBlip = now; sfx('blip'); }
    }
  });
  E.on('work:task-start', function () { sfx('start'); });
  E.on('work:minigame-start', function () { sfx('start'); setDuck(0.45); });
  E.on('work:task-done', function (r) {
    setDuck(1);
    sfx(r.quality === 'perfect' ? 'done_perfect' : (r.quality === 'good' ? 'done_good' : (r.quality === 'poor' ? 'done_poor' : 'done_auto')));
    if (r.discovered && r.discovered.length) { setTimeout(function () { sfx('secret'); }, 450); }
    else if (r.flows && r.flows.length) { setTimeout(function () { sfx('flow'); }, 450); }
  });
  E.on('work:task-failed', function () { setDuck(1); sfx('bad'); });
  E.on('work:finished', function () { setDuck(1); setTimeout(function () { sfx('fax'); }, 250); });
  E.on('day:started', function () { sfx('morning'); });
  E.on('shop:changed', function () { sfx('cash'); });
  E.on('review:done', function (r) {
    sfx(r.won ? 'won' : (r.fired ? 'fired' : (r.pass ? 'pass' : 'fail')));
  });

  document.addEventListener('pointerdown', unlock, true);
  document.addEventListener('keydown', unlock, true);

  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('button') : null;
    if (b && !b.disabled && !b.closest('.mg-board, [data-quiet]')) { sfx('click'); }   // mini-games and the story screens make their own sounds
  });

  document.addEventListener('keydown', function (e) {
    if (e.key.toLowerCase() !== 'm' || e.ctrlKey || e.metaKey || e.altKey) { return; }
    var tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') { return; }
    if (document.querySelector('.mg-board')) { return; }             // M is a letter in the typing game
    toggleMute();
  });

  document.addEventListener('visibilitychange', function () {
    if (!ctx) { return; }
    if (document.hidden) { ctx.suspend(); } else if (unlocked) { ctx.resume(); }   // silence while the tab is in the background
  });

  D.Audio = { sfx: sfx, music: setMood, duck: setDuck, toggleMute: toggleMute, isMuted: function () { return muted; }, isUnlocked: function () { return unlocked; } };
})();
