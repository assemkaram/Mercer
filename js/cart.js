/* Cart page: list, quantity controls, removal, clear and totals. */
(function () {
  'use strict';

  var S = window.MercerStore;
  var $ = function (id) { return document.getElementById(id); };

  var populated = $('cart-populated');
  var empty = $('cart-empty');
  var list = $('cart-items-list');
  var clearBtn = $('clear-cart-btn');
  var subtitle = $('cart-subtitle');

  function lineHtml(l) {
    var lineTotal = l.price * l.qty;
    var savings = Math.round((l.originalPrice * l.qty - lineTotal) * 100) / 100;
    var id = S.escapeHtml(l.id);
    var name = S.escapeHtml(l.name);
    return '' +
      '<article class="ui-line rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4">' +
        '<img src="' + S.escapeHtml(l.image) + '" data-art="' + S.escapeHtml(l.art) + '" alt="' + name + '" class="w-24 h-24 rounded bg-light-surface-container-low object-cover ui-img-el shrink-0" onerror="MercerStore.onImgError(this)">' +
        '<div class="flex-1 flex flex-col gap-1">' +
          '<h3 class="font-title text-title-md text-light-on-surface">' + name + '</h3>' +
          '<div class="flex items-baseline gap-2">' +
            '<span class="font-body text-body-md text-light-on-surface-variant tabular-nums">' + S.money(l.price) + ' each</span>' +
            (savings > 0 ? '<span class="font-body text-label-md text-success tabular-nums">Save ' + S.money(savings) + '</span>' : '') +
          '</div>' +
        '</div>' +
        '<div class="flex items-center justify-between sm:justify-end gap-4">' +
          '<div role="group" aria-label="Quantity for ' + name + '" class="inline-flex items-center rounded border border-light-outline-variant bg-light-surface-container-lowest overflow-hidden">' +
            '<button type="button" data-action="dec" data-id="' + id + '" aria-label="Decrease quantity" ' + (l.qty <= 1 ? 'disabled' : '') + ' class="w-9 h-9 inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low disabled:opacity-40 disabled:cursor-not-allowed">' +
              '<span class="material-symbols-outlined text-title-md" aria-hidden="true">remove</span>' +
            '</button>' +
            '<span class="w-10 text-center font-body text-body-md text-light-on-surface tabular-nums">' + l.qty + '</span>' +
            '<button type="button" data-action="inc" data-id="' + id + '" aria-label="Increase quantity" ' + (l.qty >= S.MAX_QTY ? 'disabled' : '') + ' class="w-9 h-9 inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low disabled:opacity-40 disabled:cursor-not-allowed">' +
              '<span class="material-symbols-outlined text-title-md" aria-hidden="true">add</span>' +
            '</button>' +
          '</div>' +
          '<span class="font-title text-title-md text-light-on-surface tabular-nums min-w-[80px] text-right">' + S.money(lineTotal) + '</span>' +
          '<button type="button" data-action="remove" data-id="' + id + '" aria-label="Remove ' + name + '" class="inline-flex items-center justify-center w-9 h-9 rounded text-light-error hover:bg-light-error-container transition-colors">' +
            '<span class="material-symbols-outlined text-title-md" aria-hidden="true">delete</span>' +
          '</button>' +
        '</div>' +
      '</article>';
  }

  function render() {
    var lines = S.cartLines(S.getCart());
    var t = S.totals(lines);
    S.updateBadges();

    if (lines.length === 0) {
      populated.classList.add('hidden');
      empty.classList.remove('hidden');
      clearBtn.classList.add('hidden');
      subtitle.textContent = '0 items in your cart.';
      list.innerHTML = '';
      return;
    }

    populated.classList.remove('hidden');
    empty.classList.add('hidden');
    clearBtn.classList.remove('hidden');
    subtitle.textContent = t.count + (t.count === 1 ? ' item' : ' items') + ' ready for checkout.';
    list.innerHTML = lines.map(lineHtml).join('');

    $('summary-subtotal').textContent = S.money(t.gross);
    $('summary-discount').textContent = t.discount > 0 ? '-' + S.money(t.discount) : '$0.00';
    $('summary-shipping').textContent = t.shipping === 0 ? 'Free' : S.money(t.shipping);
    $('summary-total').textContent = S.money(t.net + t.shipping);
    $('ship-bar').style.width = Math.min(100, (t.net / S.FREE_SHIPPING_MIN) * 100).toFixed(1) + '%';
    $('shipping-note').textContent = t.shipping === 0
      ? 'Free express shipping unlocked on orders over $' + S.FREE_SHIPPING_MIN + '.'
      : 'Add ' + S.money(S.FREE_SHIPPING_MIN - t.net) + ' more to unlock free express shipping.';
  }

  list.addEventListener('click', function (e) {
    var btn = e.target.closest('button[data-action]');
    if (!btn || btn.disabled) return;
    var id = btn.getAttribute('data-id');
    var action = btn.getAttribute('data-action');
    if (action === 'inc') S.changeQty(id, 1);
    else if (action === 'dec') S.changeQty(id, -1);
    else if (action === 'remove') S.removeFromCart(id);
    render();
  });

  clearBtn.addEventListener('click', function () {
    if (window.confirm('Remove all items from your cart?')) {
      S.clearCart();
      render();
    }
  });

  S.renderNav();
  render();
})();
