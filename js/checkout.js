/* Checkout page: requires sign-in, validates billing and payment, places the order. */
(function () {
  'use strict';

  var S = window.MercerStore;
  var $ = function (id) { return document.getElementById(id); };

  var session = S.getSession();
  if (!session) {
    window.location.replace('login.html?next=checkout.html');
    return;
  }
  var lines = S.cartLines(S.getCart());
  if (lines.length === 0) {
    window.location.replace('cart.html');
    return;
  }
  var t = S.totals(lines);

  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var PHONE_RE = /^\+?[\d\s().-]+$/;
  var POSTAL_RE = /^[A-Za-z0-9][A-Za-z0-9 -]{2,9}$/;
  var CARD = 'Credit / Debit Card';
  var COD = 'Cash on Delivery';

  var form = $('checkout-form');
  var alertBox = $('checkout-alert');
  var alertText = $('checkout-alert-text');
  var placeBtn = $('place-order-btn');
  var placeText = $('place-order-text');
  var placeSpinner = $('place-order-spinner');
  var cardDetails = $('card-details');
  var pmCard = $('pm-card-label');
  var pmCod = $('pm-cod-label');
  var processing = false;

  var ACTIVE = 'rounded-md border-2 border-light-primary bg-light-surface-container-lowest p-4 flex items-center gap-3 cursor-pointer';
  var IDLE = 'rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex items-center gap-3 cursor-pointer';

  // Pre-fill customer details from the signed-in account.
  if (!$('cust-name').value) $('cust-name').value = session.name;
  if (!$('cust-email').value) $('cust-email').value = session.email;
  if (!$('cust-phone').value) $('cust-phone').value = session.phone || '';

  // Order summary
  $('checkout-items').innerHTML = lines.map(function (l) {
    return '<li class="flex items-center gap-3">' +
      '<img src="' + S.escapeHtml(l.image) + '" data-art="' + S.escapeHtml(l.art) + '" alt="' + S.escapeHtml(l.name) + '" class="w-14 h-14 rounded bg-light-surface-container-low object-cover ui-img-el shrink-0" onerror="MercerStore.onImgError(this)">' +
      '<div class="flex-1 min-w-0">' +
        '<p class="font-title text-body-md text-light-on-surface truncate">' + S.escapeHtml(l.name) + '</p>' +
        '<p class="font-body text-label-md text-light-on-surface-variant tabular-nums">Qty: ' + l.qty + ' × ' + S.money(l.price) + '</p>' +
      '</div>' +
      '<span class="font-label text-label-lg text-light-on-surface tabular-nums">' + S.money(l.price * l.qty) + '</span>' +
    '</li>';
  }).join('');

  $('co-subtotal').textContent = S.money(t.gross);
  $('co-discount').textContent = t.discount > 0 ? '-' + S.money(t.discount) : '$0.00';
  $('co-shipping').textContent = t.shipping === 0 ? 'Free' : S.money(t.shipping);
  $('co-tax').textContent = S.money(t.tax);
  $('co-total').textContent = S.money(t.total);
  placeText.textContent = 'Place Order · ' + S.money(t.total);

  // Payment method toggle
  function selectedMethod() {
    var r = document.querySelector('input[name="paymentMethod"]:checked');
    return r ? r.value : CARD;
  }
  function syncPayment() {
    var isCard = selectedMethod() === CARD;
    cardDetails.classList.toggle('hidden', !isCard);
    pmCard.className = isCard ? ACTIVE : IDLE;
    pmCod.className = isCard ? IDLE : ACTIVE;
  }
  document.querySelectorAll('input[name="paymentMethod"]').forEach(function (r) {
    r.addEventListener('change', syncPayment);
  });
  syncPayment();

  // Validation
  var fieldRules = [
    { id: 'cust-name', err: 'err-cust-name', msg: 'Please enter your full name.', ok: function (v) { return v.trim().length >= 2; } },
    { id: 'cust-email', err: 'err-cust-email', msg: 'Enter a valid email address.', ok: function (v) { return EMAIL_RE.test(v.trim()); } },
    { id: 'cust-phone', err: 'err-cust-phone', msg: 'Enter a valid phone number (7+ digits).', ok: function (v) { return PHONE_RE.test(v.trim()) && v.replace(/\D/g, '').length >= 7; } },
    { id: 'bill-address', err: 'err-bill-address', msg: 'Billing address is required.', ok: function (v) { return v.trim().length >= 5; } },
    { id: 'bill-city', err: 'err-bill-city', msg: 'City is required.', ok: function (v) { return v.trim().length >= 2; } },
    { id: 'bill-postal', err: 'err-bill-postal', msg: 'Enter a valid postal code.', ok: function (v) { return POSTAL_RE.test(v.trim()); } }
  ];

  function validateCard() {
    var num = $('card-number').value.replace(/\D/g, '');
    var exp = $('card-exp').value.trim().match(/^(\d{2})\s*\/\s*(\d{2})$/);
    var cvc = $('card-cvc').value.trim();
    if (num.length < 13 || num.length > 19) {
      return { el: 'card-number', msg: 'Enter a valid card number (13–19 digits).' };
    }
    if (!exp || +exp[1] < 1 || +exp[1] > 12) {
      return { el: 'card-exp', msg: 'Enter the expiration date as MM/YY.' };
    }
    // Card is valid through the end of the expiry month.
    var expiresAfter = new Date(2000 + +exp[2], +exp[1], 1);
    if (expiresAfter <= new Date()) {
      return { el: 'card-exp', msg: 'This card has expired.' };
    }
    if (!/^\d{3,4}$/.test(cvc)) {
      return { el: 'card-cvc', msg: 'Enter a valid security code (3–4 digits).' };
    }
    return null;
  }

  function showError(message) {
    alertText.textContent = message;
    alertBox.classList.remove('hidden');
  }
  function resetPlaceButton() {
    processing = false;
    placeBtn.disabled = false;
    placeText.textContent = 'Place Order · ' + S.money(t.total);
    placeSpinner.classList.add('hidden');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (processing) return;
    alertBox.classList.add('hidden');

    var firstBad = null;
    fieldRules.forEach(function (rule) {
      var el = $(rule.id);
      var err = $(rule.err);
      var ok = rule.ok(el.value);
      err.textContent = rule.msg;
      err.classList.toggle('hidden', ok);
      el.classList.toggle('border-light-error', !ok);
      if (ok) el.removeAttribute('aria-invalid');
      else el.setAttribute('aria-invalid', 'true');
      if (!ok && !firstBad) firstBad = el;
    });

    var pay = selectedMethod();
    var message = 'Please complete all required customer and billing fields before placing your order.';
    if (firstBad) {
      showError(message);
      firstBad.focus();
      return;
    }

    if (pay === CARD) {
      ['card-number', 'card-exp', 'card-cvc'].forEach(function (id) {
        $(id).classList.remove('border-light-error');
      });
      var cardErr = validateCard();
      if (cardErr) {
        $(cardErr.el).classList.add('border-light-error');
        showError(cardErr.msg);
        $(cardErr.el).focus();
        return;
      }
    }

    processing = true;
    placeBtn.disabled = true;
    placeText.textContent = 'Processing order...';
    placeSpinner.classList.remove('hidden');

    var order = {
      orderId: 'MRC-' + new Date().getFullYear() + '-' + Math.floor(10000 + Math.random() * 89999),
      createdAt: new Date().toISOString(),
      date: S.formatDate(new Date()),
      customer: {
        name: $('cust-name').value.trim(),
        email: $('cust-email').value.trim(),
        phone: $('cust-phone').value.trim(),
        address: $('bill-address').value.trim(),
        city: $('bill-city').value.trim(),
        postal: $('bill-postal').value.trim()
      },
      paymentMethod: pay,
      items: lines.map(function (l) {
        return { id: l.id, name: l.name, price: l.price, originalPrice: l.originalPrice, qty: l.qty };
      }),
      grossSubtotal: t.gross,
      discount: t.discount,
      shipping: t.shipping,
      tax: t.tax,
      finalTotal: t.total
    };

    if (!S.saveOrder(order)) {
      resetPlaceButton();
      showError('Could not save your order. Please enable browser storage and try again.');
      return;
    }

    S.clearCart();
    window.setTimeout(function () { window.location.href = 'confirmation.html'; }, 650);
  });

  S.renderNav();
})();
