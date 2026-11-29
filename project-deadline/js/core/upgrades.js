/* PROJECT DEADLINE: upgrades: the shop's daily offers, buying, selling, and what owned upgrades do.
   The upgrades themselves are in js/data/upgrades.js. Prices, slots and shop odds are in js/data/config.js ("shop", "rarities").
   State: shop.offers (ids on sale today), shop.rerolls, inventory.upgrades (ids you own). */
(function () {
  'use strict';
  var D = Deadline;
  var cfg = D.Config;

  function byId(id) { return D.UpgradeData.filter(function (u) { return u.id === id; })[0]; }
  function owned() { return D.State.get('inventory.upgrades').map(byId).filter(Boolean); }
  function has(id) { return D.State.get('inventory.upgrades').indexOf(id) !== -1; }
  function effects(type) { return owned().filter(function (u) { return u.fx.type === type; }).map(function (u) { return u.fx; }); }
  function sum(type) { return effects(type).reduce(function (n, f) { return n + f.amount; }, 0); }
  function price(u) { return cfg.shop.prices[u.rarity]; }
  function locked() { return D.State.get('run.phase') === 'working'; }
  function weight(u) { return cfg.rarities.filter(function (r) { return r.id === u.rarity; })[0].shopWeight; }

  function generate(forceNew) {
    var S = D.State;
    S.set('shop.rerolls', forceNew ? S.get('shop.rerolls') + 1 : 0);
    var rnd = D.Random.make((S.get('meta.runSeed') + S.get('run.week') * 3000 + S.get('run.day') * 30 + S.get('shop.rerolls') + 7) >>> 0);
    var pool = D.UpgradeData.filter(function (u) { return !has(u.id); }), picks = [];
    while (picks.length < cfg.shop.offers && pool.length) {
      var total = pool.reduce(function (n, u) { return n + weight(u); }, 0), r = rnd() * total, i = 0;
      while (i < pool.length - 1 && r >= weight(pool[i])) { r -= weight(pool[i]); i++; }
      picks.push(pool.splice(i, 1)[0].id);
    }
    S.set('shop.offers', picks);
  }

  D.Upgrades = {
    byId: byId, owned: owned, has: has, price: price, generate: generate,
    sellPrice: function (u) { return Math.floor(price(u) * cfg.shop.sellRatio); },
    offers: function () { return D.State.get('shop.offers').map(byId).filter(Boolean); },
    buy: function (id) {
      var u = byId(id), S = D.State;
      if (!u || D.State.get('shop.offers').indexOf(id) === -1) { return { ok: false, reason: 'missing' }; }
      if (locked()) { return { ok: false, reason: 'working' }; }
      if (S.get('inventory.upgrades').length >= cfg.shop.inventorySlots) { return { ok: false, reason: 'full' }; }
      if (S.get('player.money') < price(u)) { return { ok: false, reason: 'money', need: price(u) }; }
      S.set('player.money', S.get('player.money') - price(u));
      S.set('inventory.upgrades', S.get('inventory.upgrades').concat([id]));
      S.set('shop.offers', S.get('shop.offers').filter(function (o) { return o !== id; }));
      D.Events.emit('shop:changed');
      return { ok: true, upgrade: u };
    },
    sell: function (id) {
      var u = byId(id), S = D.State;
      if (!u || !has(id)) { return { ok: false, reason: 'missing' }; }
      if (locked()) { return { ok: false, reason: 'working' }; }
      S.set('inventory.upgrades', S.get('inventory.upgrades').filter(function (o) { return o !== id; }));
      S.set('player.money', S.get('player.money') + D.Upgrades.sellPrice(u));
      D.Events.emit('shop:changed');
      return { ok: true, upgrade: u, gained: D.Upgrades.sellPrice(u) };
    },
    reroll: function () {
      var S = D.State;
      if (locked()) { return { ok: false, reason: 'working' }; }
      if (S.get('player.money') < cfg.shop.rerollCost) { return { ok: false, reason: 'money', need: cfg.shop.rerollCost }; }
      S.set('player.money', S.get('player.money') - cfg.shop.rerollCost);
      generate(true);
      D.Events.emit('shop:changed');
      return { ok: true };
    },
    /* what owned upgrades do (used by scoring, work and sleep) */
    catAdds: function (category) {
      return owned().filter(function (u) { return u.fx.type === 'catAdd' && u.fx.category === category; }).map(function (u) { return { label: u.label, amount: u.fx.amount }; });
    },
    energyCut: function () { return Math.min(0.6, sum('energyCut')); },
    stressCut: function () { return sum('stressCut'); },
    morning: function () { return sum('morning'); },
    flowBoost: function () { return sum('flowBoost'); },
    trophy: function () { return sum('trophy'); },
    breakFactor: function () { return effects('breakBoost').length ? 2 : 1; },
    duck: function () { return effects('duck').length > 0; },
    sleepFix: function () { return effects('sleepFix').length > 0; },
    priorityMult: function () { return effects('priorityMult').reduce(function (m, f) { return Math.max(m, f.amount); }, 1); },
    freshCalm: function () { return effects('freshCalm').reduce(function (m, f) { return Math.max(m, f.amount); }, 0); }
  };

  D.Events.on('day:started', function () { generate(false); });
  D.Events.on('state:loaded', function () {
    if (D.State.get('run.active') && !D.State.get('shop.offers').length) { generate(false); }
  });
})();
