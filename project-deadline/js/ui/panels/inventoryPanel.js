/* PROJECT DEADLINE: the drawer (right column): the upgrades you own. Click one to read it, or sell it for half its price. */
(function () {
  'use strict';
  var D = Deadline;
  var esc = D.UI.esc;
  var cur = D.Text.currency;
  var selected = null;

  D.Dashboard.register({
    id: 'inventory', slot: 'right', order: 2, size: 'fixed', cls: 'skin-drawer box-drawer', title: 'DRAWER',
    build: function (body) {
      body.addEventListener('click', function (e) {
        var slot = e.target.closest('[data-id]'), sell = e.target.closest('[data-sell]');
        if (slot) { selected = slot.getAttribute('data-id') === selected ? null : slot.getAttribute('data-id'); D.Dashboard.refresh(); }
        if (sell) {
          var r = D.Upgrades.sell(sell.getAttribute('data-sell'));
          if (r.ok) { D.Toast.show('Sold ' + r.upgrade.name + ' for ' + cur + r.gained + '.'); selected = null; }
        }
      });
    },
    render: function (body) {
      var owned = D.Upgrades.owned(), slots = D.Config.shop.inventorySlots;
      if (selected && !D.Upgrades.has(selected)) { selected = null; }
      var row = '';
      for (var i = 0; i < slots; i++) {
        var u = owned[i];
        row += u ? '<button type="button" class="inv-slot' + (u.id === selected ? ' sel' : '') + '" data-id="' + u.id + '" style="--r:' + D.Shop.rarity(u.rarity).colour + '" title="' + esc(u.name) + '">' + D.Icons.upgrade(u.id, 4) + '</button>'
                 : '<div class="inv-empty"></div>';
      }
      var sel = selected && D.Upgrades.byId(selected);
      body.innerHTML = '<p class="inv-count">' + owned.length + '/' + slots + ' UPGRADES</p><div class="inv-row">' + row + '</div>' +
        (sel ? '<div class="inv-detail"><div><b>' + esc(sel.name) + '</b><span>' + esc(sel.text) + '</span></div><button type="button" class="btn btn-sm" data-sell="' + sel.id + '">SELL ' + cur + D.Upgrades.sellPrice(sel) + '</button></div>'
               : '<p class="panel-note">' + (owned.length ? 'Click an upgrade to read it or sell it.' : 'Nothing yet. Buy upgrades from the catalogue.') + '</p>');
    }
  });
})();
