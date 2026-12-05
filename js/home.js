/* Catalogue page: live DummyJSON catalogue (offline fallback), chips, search, sort, paging, wishlist, add-to-cart. */
(function () {
  'use strict';

  var S = window.MercerStore;
  var A = window.DummyApi;
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (v) { return S.escapeHtml(v); };
  var PAGE = 12;

  var state = { products: [], source: 'loading', category: null, query: '', sort: 'featured', visible: PAGE };

  var COMPARE = {
    featured: function () { return 0; },
    'price-asc': function (a, b) { return a.price - b.price; },
    'price-desc': function (a, b) { return b.price - a.price; },
    rating: function (a, b) { return (b.rating - a.rating) || (b.reviews - a.reviews); },
    name: function (a, b) { return a.name.localeCompare(b.name); }
  };

  function keyOf(p) { return p.categorySlug || p.category; }
  function isWished(id) { return S.getWishlist().indexOf(id) !== -1; }

  // Guests can browse; adding to cart or wishlist needs an account.
  function goToLogin(message) {
    S.showToast('cart-toast', 'cart-toast-msg', message, 1500);
    window.setTimeout(function () { window.location.href = 'login.html?next=home.html'; }, 1200);
  }

  function card(p) {
    var on = isWished(p.id);
    var badges = '';
    if (p.discount) badges += '<span class="ui-badge ui-badge-sale">' + esc(p.discount) + '</span>';
    if (p.badge) badges += '<span class="ui-badge ui-badge-tag">' + esc(p.badge) + '</span>';
    var orig = p.originalPrice
      ? '<span class="font-body text-label-md text-light-on-surface-variant line-through tabular-nums">' + S.money(p.originalPrice) + '</span>'
      : '';
    return '' +
      '<article class="ui-card flex flex-col h-full rounded-lg bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden">' +
        '<div class="relative aspect-square overflow-hidden bg-light-surface-container-low">' +
          '<img src="' + esc(p.image) + '" data-art="' + esc(p.art || '') + '" alt="' + esc(p.name) + '" loading="lazy" class="ui-img-el ui-zoom w-full h-full object-cover" onerror="MercerStore.onImgError(this)">' +
          '<div class="absolute top-2.5 left-2.5 flex flex-col items-start gap-1.5">' + badges + '</div>' +
          '<button type="button" data-wish-id="' + esc(p.id) + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Remove from wishlist' : 'Save to wishlist') + '" class="ui-wish' + (on ? ' is-on' : '') + ' absolute top-2.5 right-2.5 w-9 h-9 rounded-full inline-flex items-center justify-center">' +
            '<span class="material-symbols-outlined text-title-md" style="font-variation-settings: \'FILL\' ' + (on ? 1 : 0) + ';" aria-hidden="true">favorite</span>' +
          '</button>' +
        '</div>' +
        '<div class="flex flex-col gap-1.5 p-3 sm:p-4 flex-1">' +
          '<span class="font-label text-label-md text-light-on-surface-variant">' + esc(p.category) + '</span>' +
          '<h3 class="ui-clamp font-title text-title-md text-light-on-surface">' + esc(p.name) + '</h3>' +
          '<div class="flex items-center gap-1.5">' +
            '<span class="material-symbols-outlined text-star text-body-md" style="font-variation-settings: \'FILL\' 1;" aria-hidden="true">star</span>' +
            '<span class="font-label text-label-md text-light-on-surface tabular-nums">' + Number(p.rating).toFixed(1) + '</span>' +
            '<span class="font-body text-label-md text-light-on-surface-variant tabular-nums">(' + p.reviews + ')</span>' +
          '</div>' +
          '<div class="mt-auto pt-1 flex flex-wrap items-baseline gap-x-2">' +
            '<span class="font-title text-title-lg text-light-on-surface tabular-nums">' + S.money(p.price) + '</span>' + orig +
          '</div>' +
        '</div>' +
        '<div class="px-3 pb-3 sm:px-4 sm:pb-4">' +
          '<button type="button" data-add-id="' + esc(p.id) + '" class="ui-add w-full inline-flex items-center justify-center gap-2 px-3 sm:px-4 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg">' +
            '<span class="material-symbols-outlined text-title-md" aria-hidden="true">add_shopping_cart</span>' +
            '<span>' + (S.isSignedIn() ? 'Add to Cart' : 'Sign in to add') + '</span>' +
          '</button>' +
        '</div>' +
      '</article>';
  }

  function skeleton(n) {
    var out = '';
    for (var i = 0; i < n; i++) {
      out += '<div class="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden">' +
        '<div class="aspect-square ui-img-el"></div>' +
        '<div class="p-4 flex flex-col gap-2.5"><div class="h-3 w-1/3 rounded bg-light-surface-container"></div><div class="h-4 w-4/5 rounded bg-light-surface-container"></div><div class="h-4 w-2/5 rounded bg-light-surface-container"></div></div>' +
      '</div>';
    }
    return out;
  }

  function matches(p) {
    var catOk = !state.category || keyOf(p) === state.category;
    var q = state.query;
    var queryOk = !q || p.name.toLowerCase().indexOf(q) !== -1 || String(p.category).toLowerCase().indexOf(q) !== -1;
    return catOk && queryOk;
  }

  function filteredSorted() {
    return state.products.filter(matches).sort(COMPARE[state.sort] || COMPARE.featured);
  }

  // Highlights: curated groups for the offline catalogue, top-rated and most-reviewed for the live one.
  function highlightSets() {
    if (state.source !== 'api') {
      return {
        featured: state.products.filter(function (p) { return p.group === 'featured'; }),
        best: state.products.filter(function (p) { return p.group === 'bestseller'; })
      };
    }
    var featured = state.products.slice().sort(function (a, b) { return (b.rating - a.rating) || (b.reviews - a.reviews); }).slice(0, 4);
    var ids = featured.map(function (p) { return p.id; });
    var best = state.products.slice()
      .sort(function (a, b) { return (b.reviews - a.reviews) || (b.rating - a.rating); })
      .filter(function (p) { return ids.indexOf(p.id) === -1; })
      .slice(0, 4);
    return { featured: featured, best: best };
  }

  function renderHighlights() {
    var sets = highlightSets();
    $('featured-grid').innerHTML = sets.featured.map(card).join('');
    $('bestsellers-grid').innerHTML = sets.best.map(card).join('');
  }

  function renderChips() {
    var map = {};
    state.products.forEach(function (p) {
      var k = keyOf(p);
      if (!map[k]) map[k] = { label: p.category, count: 0 };
      map[k].count++;
    });
    var keys = Object.keys(map).sort(function (a, b) { return map[a].label.localeCompare(map[b].label); });
    var items = [{ key: '', label: 'All', count: state.products.length }].concat(keys.map(function (k) {
      return { key: k, label: map[k].label, count: map[k].count };
    }));
    $('category-chips').innerHTML = items.map(function (it) {
      var on = (state.category || '') === it.key;
      return '<button type="button" data-cat="' + esc(it.key) + '" aria-pressed="' + on + '" class="ui-chip' + (on ? ' is-active' : '') + ' shrink-0 inline-flex items-center gap-2 px-3.5 py-2 rounded-full border font-label text-label-md">' +
        esc(it.label) + ' <span class="tabular-nums opacity-70">' + it.count + '</span></button>';
    }).join('');
  }

  function render() {
    var active = !!(state.category || state.query);
    var list = filteredSorted();
    var shown = list.slice(0, state.visible);
    var selected = state.category && state.products.filter(function (p) { return keyOf(p) === state.category; })[0];

    $('highlights').classList.toggle('hidden', active);
    $('catalog-heading').textContent = selected ? selected.category : (state.query ? 'Search results' : 'All products');
    $('result-count').textContent = list.length + (list.length === 1 ? ' product' : ' products');
    $('reset-filter-btn').classList.toggle('hidden', !active);

    $('catalog-grid').innerHTML = shown.length
      ? shown.map(card).join('')
      : '<div class="col-span-full rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-8 sm:p-12 text-center flex flex-col items-center gap-3">' +
          '<span class="material-symbols-outlined text-headline-md text-light-on-surface-variant" aria-hidden="true">search_off</span>' +
          '<p class="font-title text-title-lg text-light-on-surface">No products match your filter</p>' +
          '<p class="font-body text-body-md text-light-on-surface-variant">Try a different search term or clear the filters.</p>' +
        '</div>';

    var remaining = list.length - shown.length;
    var more = $('load-more-btn');
    more.classList.toggle('hidden', remaining <= 0);
    more.textContent = 'Show ' + Math.min(PAGE, remaining) + ' more';

    renderChips();
  }

  function setStatus(html) { $('catalog-status').innerHTML = html; }

  function load() {
    state.source = 'loading';
    state.category = null;
    $('catalog-grid').innerHTML = skeleton(8);
    setStatus('');

    var request = A && A.fetchAllProducts ? A.fetchAllProducts() : Promise.reject(new Error('API helper missing'));
    request
      .then(function (list) {
        if (!list.length) throw new Error('empty catalogue');
        state.products = list;
        state.source = 'api';
        S.registerApiProducts(list);
        setStatus('<p class="font-body text-label-md text-light-on-surface-variant flex items-center gap-1.5">' +
          '<span class="material-symbols-outlined text-title-md text-success" aria-hidden="true">verified</span>' +
          list.length + ' electronics products · data from dummyjson.com</p>');
      })
      .catch(function () {
        state.products = [];
        state.source = 'error';
        $('catalog-grid').innerHTML = '';
        setStatus('<div class="flex flex-col sm:flex-row sm:items-center gap-3 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-4">' +
          '<span class="material-symbols-outlined text-title-lg text-light-error" aria-hidden="true">cloud_off</span>' +
          '<p class="font-body text-body-md text-light-on-surface-variant flex-1">We couldn’t load the electronics catalogue right now. Check your connection and try again.</p>' +
          '<button type="button" data-retry class="ui-btn inline-flex items-center justify-center px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg">Try again</button>' +
          '</div>');
      })
      .then(function () {
        state.visible = PAGE;
        $('stat-products').textContent = state.products.length;
        renderHighlights();
        render();
      });
  }

  // Briefly show "Added" on the button so the customer sees the click registered.
  function flash(btn) {
    var label = btn.querySelector('span:last-child');
    var original = label.textContent;
    btn.classList.add('is-added');
    label.textContent = 'Added';
    clearTimeout(btn._flashTimer);
    btn._flashTimer = setTimeout(function () {
      btn.classList.remove('is-added');
      label.textContent = original;
    }, 1400);
  }

  function handleAdd(btn) {
    var result = S.addToCart(btn.getAttribute('data-add-id'));
    if (result.needLogin) { goToLogin(result.message); return; }
    S.showToast('cart-toast', 'cart-toast-msg', result.message, 2800);
    S.updateBadges();
    if (result.ok) flash(btn);
  }

  // One delegated listener handles add-to-cart, wishlist, chips and retry.
  document.addEventListener('click', function (e) {
    var add = e.target.closest('[data-add-id]');
    if (add) { handleAdd(add); return; }
    var wish = e.target.closest('[data-wish-id]');
    if (wish) {
      var saved = S.toggleWishlist(wish.getAttribute('data-wish-id'));
      if (saved === null) { goToLogin('Sign in to save items to your wishlist.'); return; }
      S.showToast('cart-toast', 'cart-toast-msg', saved ? 'Saved to your wishlist' : 'Removed from wishlist', 2000);
      renderHighlights();
      render();
      return;
    }
    var chip = e.target.closest('[data-cat]');
    if (chip) {
      var key = chip.getAttribute('data-cat') || null;
      state.category = state.category === key ? null : key;
      state.visible = PAGE;
      render();
      return;
    }
    if (e.target.closest('[data-retry]')) load();
  });

  ['desktop-search', 'mobile-search'].forEach(function (id) {
    $(id).addEventListener('input', function (e) {
      var value = e.target.value;
      state.query = value.trim().toLowerCase();
      state.visible = PAGE;
      ['desktop-search', 'mobile-search'].forEach(function (otherId) {
        var el = $(otherId);
        if (el !== e.target && el.value !== value) el.value = value;
      });
      render();
    });
  });

  $('sort-select').addEventListener('change', function (e) {
    state.sort = e.target.value;
    state.visible = PAGE;
    render();
  });

  $('load-more-btn').addEventListener('click', function () {
    state.visible += PAGE;
    render();
  });

  $('reset-filter-btn').addEventListener('click', function () {
    state.category = null;
    state.query = '';
    state.visible = PAGE;
    $('desktop-search').value = '';
    $('mobile-search').value = '';
    render();
  });

  window.MercerUI = { card: card };
  S.renderNav();
  load();
})();
