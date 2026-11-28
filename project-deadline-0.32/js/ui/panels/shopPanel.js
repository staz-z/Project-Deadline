/* PROJECT DEADLINE: the catalogue (right column): today's upgrade offers. Buy with money earned from points.
   The selection changes every day, and you can pay to reroll it. Prices and odds are in js/data/config.js ("shop", "rarities"). */
(function () {
  'use strict';
  var D = Deadline;
  var esc = D.UI.esc;
  var cur = D.Text.currency;

  function rarity(id) { return D.Config.rarities.filter(function (r) { return r.id === id; })[0]; }
  D.Shop = { rarity: rarity };

  function offer(u) {
    var r = rarity(u.rarity), price = D.Upgrades.price(u), afford = D.State.get('player.money') >= price;
    return '<div class="offer" style="--r:' + r.colour + '" title="' + esc(u.name + ': ' + u.text) + '"><div class="offer-ico">' + D.Icons.upgrade(u.id, 3) + '</div><div class="offer-main">' +
      '<b class="offer-name">' + esc(u.name) + '</b><span class="offer-rar">' + r.name.toUpperCase() + '</span><span class="offer-text">' + esc(u.text) + '</span></div>' +
      '<div class="offer-buy"><b>' + cur + price + '</b><button type="button" class="btn btn-sm' + (afford ? ' btn-primary' : ' no-fit') + '" data-buy="' + u.id + '">BUY</button></div></div>';
  }

  D.Dashboard.register({
    id: 'shop', slot: 'right', order: 1, size: 'fill', cls: 'skin-catalogue', title: 'CATALOGUE',
    build: function (body) {
      body.addEventListener('click', function (e) {
        var buy = e.target.closest('[data-buy]'), again = e.target.closest('[data-reroll]'), r;
        if (buy) {
          r = D.Upgrades.buy(buy.getAttribute('data-buy'));
          if (r.ok) { D.Toast.show('Bought ' + r.upgrade.name + '.'); }
          else if (r.reason === 'full') { D.Toast.show('Your drawer is full. Sell something first.'); }
          else if (r.reason === 'money') { D.Toast.show('Not enough money: it costs ' + cur + r.need + '.'); }
        } else if (again) {
          r = D.Upgrades.reroll();
          if (!r.ok && r.reason === 'money') { D.Toast.show('A new selection costs ' + cur + r.need + '.'); }
        }
      });
    },
    render: function (body) {
      var offers = D.Upgrades.offers();
      body.innerHTML = (offers.length ? offers.map(offer).join('') : '<p class="panel-note">Sold out for today. New stock arrives tomorrow.</p>') +
        '<button type="button" class="btn btn-sm" data-reroll="1">NEW STOCK ' + cur + D.Config.shop.rerollCost + '</button>';
    }
  });
})();
