/* Confirmation page: renders the most recent order as a receipt. */
(function () {
  'use strict';

  var S = window.MercerStore;
  var $ = function (id) { return document.getElementById(id); };
  var order = S.getLastOrder();

  function showToast(msg) { S.showToast('receipt-toast', 'receipt-toast-msg', msg, 3200); }

  if (!order) {
    var badge = $('confirmed-badge');
    if (badge) badge.classList.add('hidden');
    document.querySelector('main').innerHTML =
      '<section class="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-8 sm:p-12 text-center flex flex-col items-center gap-4">' +
        '<h1 class="font-headline text-headline-md text-light-on-surface">No recent order</h1>' +
        '<p class="font-body text-body-md text-light-on-surface-variant max-w-prose">Once you place an order, its receipt will appear here.</p>' +
        '<a href="home.html" class="inline-flex items-center justify-center px-5 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container">Continue Shopping</a>' +
      '</section>';
    S.renderNav();
    return;
  }

  var isCod = order.paymentMethod === 'Cash on Delivery';

  $('rec-order-id').textContent = order.orderId;
  $('rec-date').textContent = order.date;
  $('rec-cust-name').textContent = order.customer.name;
  $('rec-cust-email').textContent = order.customer.email;
  $('rec-cust-phone').textContent = order.customer.phone;
  $('rec-cust-address').textContent = order.customer.address + ', ' + order.customer.city + ' ' + order.customer.postal;
  $('rec-payment').textContent = order.paymentMethod;

  var status = $('rec-pay-status');
  status.textContent = isCod ? 'Payment due on delivery' : 'Payment Authorized';
  status.classList.toggle('text-success', !isCod);
  status.classList.toggle('text-light-on-surface-variant', isCod);
  $('rec-total-label').textContent = isCod ? 'Amount Due on Delivery' : 'Final Amount Paid';

  $('rec-items-body').innerHTML = order.items.map(function (item) {
    return '<tr>' +
      '<td class="py-3.5 font-body text-body-md text-light-on-surface">' + S.escapeHtml(item.name) + '</td>' +
      '<td class="py-3.5 font-body text-body-md text-light-on-surface text-center tabular-nums">' + item.qty + '</td>' +
      '<td class="py-3.5 font-body text-body-md text-light-on-surface-variant text-right tabular-nums">' + S.money(item.price) + '</td>' +
      '<td class="py-3.5 font-label text-label-lg text-light-on-surface text-right tabular-nums">' + S.money(item.price * item.qty) + '</td>' +
    '</tr>';
  }).join('');

  $('rec-subtotal').textContent = S.money(order.grossSubtotal);
  $('rec-discount').textContent = order.discount > 0 ? '-' + S.money(order.discount) : '$0.00';
  $('rec-shipping').textContent = order.shipping === 0 ? 'Free' : S.money(order.shipping);
  $('rec-tax').textContent = S.money(order.tax);
  $('rec-total').textContent = S.money(order.finalTotal);

  // Browsers print to PDF from the print dialog, so both buttons use the print dialog.
  $('download-pdf-btn').addEventListener('click', function () {
    showToast('Choose "Save as PDF" in the print dialog to download ' + order.orderId + '.');
    window.setTimeout(function () { window.print(); }, 300);
  });
  $('print-receipt-btn').addEventListener('click', function () { window.print(); });

  S.renderNav();
})();
