/*
 * Mercer shared data layer (localStorage only).
 * Holds: accounts, the signed-in session, the cart and order history.
 * NOTE: this is a front-end demo. Passwords are hashed with a non-cryptographic
 * hash, so never reuse this approach for real customer data.
 */
(function (global) {
  'use strict';

  var KEYS = {
    users: 'mercer_users',
    session: 'mercer_session',
    cart: 'mercer_cart',
    lastOrder: 'mercer_last_order',
    orders: 'mercer_orders',
    wishlist: 'mercer_wishlist',
    apiProducts: 'mercer_api_products'
  };
  var TAX_RATE = 0.08;
  var FREE_SHIPPING_MIN = 150;
  var SHIPPING_FEE = 12;
  var MAX_QTY = 10;
  var MAX_ORDERS = 50;

  var BASE_PRODUCTS = [
      { id: 'mrc-101', name: 'Studio ANC Headphones', category: 'Audio', price: 279.00, originalPrice: 349.00, discount: '20% OFF', rating: 4.9, reviews: 428, image: 'https://lh3.googleusercontent.com/aida/ALJJyrDKhkNORSmBzvjDLL1fu4MvrXyJ9NssQu1bYr8re7rRa7Vm-VPRxQL24CPie-IxbxmLPhprC2sbc8gg1LQGCETn5LTtBmg8gYIgwU11iZTZiIVVal4PfqQMdEpXAn5BQN5McZ4T8ezwnOYSbHCK4oSLJMt-YQa4ge_wF0MDUpCD_gJuJKV8R7c1pWx7tJc80yE9jQKjV_3BWcqC4Br_gd-mYZi1Q-dxxypkNPKsg39ogDztvI_flHYbGw', group: 'featured' },
      { id: 'mrc-102', name: 'Titanium Chrono Watch', category: 'Wearables', price: 329.00, originalPrice: null, discount: null, rating: 4.8, reviews: 312, image: 'https://lh3.googleusercontent.com/aida/ALJJyrBYcy57lRWNB11p3Ts5s1SdpkvCaAY_6voKZD5FsX9r6Kzn7aanHW4UpaI1HbW3YPF63FLbG30x0qviUg4J3pRGZA6SLA8BOsIPX0HCsoHO-mnUnUEtE3IO6f1hMrbHHoIU98C2_AHGRpefIr1rBvGlFMT1HrESyXDJ0Bexjiizc58vDEenRoVhsvSv7RGsChO89JmEeHn12rjNn7T6R2RIidwpo6yplfkcPmfguMyjePfk6Q', group: 'featured' },
      { id: 'mrc-103', name: 'Tactile Aluminum Keyboard', category: 'Workspace', price: 159.00, originalPrice: 189.00, discount: '15% OFF', rating: 4.9, reviews: 274, image: 'https://lh3.googleusercontent.com/aida/ALJJyrCWuuSLPVR4hpLp1m-u-t2c2xvm4y-vazwHz-E-UV_O_rRtpO7BbdXw25TBEeYNIFajNnhwx8yMwWIwgiGu6IypyEwllnu8alwSoXlYCxCIZrMK8fnNQTgXVEUTvhRF-Wc45_gZbVvx6KgAO8egeULr0e6GJTuSTcFrtooTKyys6A1i8jmPQMgrfKcHxufOSeNsKnpSFnE9r3fCY2A5g6GNwvYgdPusX-yKR1uzdHAQACLiKQUV', group: 'featured' },
      { id: 'mrc-104', name: 'Architectural LED Desk Lamp', category: 'Workspace', price: 119.00, originalPrice: null, discount: null, rating: 4.7, reviews: 189, image: 'https://lh3.googleusercontent.com/aida/ALJJyrDSf2cHXS0WshqVDUXZRHyMHRRBrP1F4py3pDNPV6pAWXDQmZNe84Czwyefnh6SBZao3ur1slYyAACIyK772U__tn2d5uVsRhJiEKXdje2PeBs2_6hfmq6_CF_vhMTMD5AVommxYQwi8IeZ4eI158vhL0F35Of1o-bNx6kltvAAGu72bhPwBbbFk-B1iml_2PTraldhM1JFhDUVCz1Gutrxryz58e25nGic_xFZVP61TNvv', group: 'featured' },
      { id: 'mrc-201', name: 'Acoustic Fabric Smart Speaker', category: 'Audio', price: 149.00, originalPrice: 199.00, discount: '25% OFF', rating: 4.8, reviews: 540, image: 'https://lh3.googleusercontent.com/aida/ALJJyrDIOjlEEXi2yKJxRSsTWRng3C_v8KkOiLvVQN_EEHkOoBBqkxRVcxfavRJoGlU5jA4JfDRlAv1y8EhQVr6KfxJ3Rcgpypfs8cEby__qRtAxGYQOFZ1GS4gUNpw40IVTZ_0-ilqqCW8Dh1FvkoNceGgSVgEkUM7QQF2QRWcWJKNuaGEBO60Gr2wn9m9ELkxEPjcAUJYuDcu5rE8RokT0PXeHeQWjxgL7QiDTouX6XqLa1idEHH8', group: 'bestseller' },
      { id: 'mrc-202', name: 'Metro Weatherproof Backpack', category: 'Carry', price: 135.00, originalPrice: null, discount: null, rating: 4.9, reviews: 615, image: 'https://lh3.googleusercontent.com/aida/ALJJyrCxMj7Ki5nctrulwXFsNCxPbEtnuFMmm9pCIRzVcsXW9Yhq-cc6I84IwrZJ21_TadjGxz_xB4ymn8R0JqPq9OAV-PBQu4ucnuaBharcf_xpxb-MNsw7bLu4piQYWIA6u2iNBfyvRFGNHo7eA_IZKvj8wXoH0pEzTOWO6zxETQx81yft8SH_DQU4qWruZDVhh-0zsVjp5jisajf018B119rLB9elknFk6oTzN_mCSoEyRcrHa7xJ', group: 'bestseller' },
      { id: 'mrc-203', name: 'Thermal Ceramic Travel Mug', category: 'Carry', price: 48.00, originalPrice: 60.00, discount: '20% OFF', rating: 4.6, reviews: 391, image: 'https://lh3.googleusercontent.com/aida/ALJJyrDCHTLAsIlgn0KHZu9TtCtWQOnKuk0hyD8sPkItcM5Jm7okS8xT1KQuTLvZ4OdXQ8p5YWNVf0wTBbE0_YAKEIS9cNmIv0Fp7xFbSoRedGdtwWssHRM7H68Fhr8CZBMpvfuPi3M7czmNWXfN2XJQGxmhwGvRXAW1ImQZ5rN9TkbNq_gcBcUqH38gLr862XCM3vgTCfsdVcyKyyw9AiiV76tZkZnuL_jHKIKyXIgWaZQRwQ', group: 'bestseller' },
      { id: 'mrc-204', name: 'QuietPods Pro Earbuds', category: 'Audio', price: 179.00, originalPrice: null, discount: null, rating: 4.8, reviews: 482, image: 'https://lh3.googleusercontent.com/aida/ALJJyrBbJKuEIrctxpYdbVlcg2FJ5YbLGUic0z1lrkhgKt1NyO5b0ATs8beOqPEABhC4qB_1wQyQGnRWmLubeUuS6KQsWr0BtWSAM_xFRch46Y-ip79ADU1SSvABFZS1vr-bNN8AZInLbYxXbbr_XjwJme1s8oly_-9QaeXBPrhhQ7Mb3u0Nkthin8vcQVYecdQlMKlmhQtZGAkNgLW-9CT03EZMT9Af0IxzdpNTiGMsMPlIcUa_SEGk', group: 'bestseller' }
    ];

  /* Artwork for catalogue items: a colour-coded tile with the product's initials. */
  var ART = {
    Audio: ['#0f4c81', '#7fb2ea'],
    Workspace: ['#5a3210', '#f4a46a'],
    Wearables: ['#1d4f3d', '#8fdcb9'],
    Carry: ['#3d4b63', '#c2d9f5']
  };
  function artFor(p) {
    var c = ART[p.category] || ART.Audio;
    var initials = p.name.split(/\s+/)
      .filter(function (w) { return /^[A-Za-z]/.test(w); })
      .slice(0, 2)
      .map(function (w) { return w.charAt(0).toUpperCase(); })
      .join('');
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + c[0] + '"/><stop offset="1" stop-color="' + c[1] + '"/></linearGradient></defs>' +
      '<rect width="400" height="400" fill="url(#g)"/>' +
      '<circle cx="318" cy="92" r="118" fill="#fff" fill-opacity=".12"/>' +
      '<circle cx="78" cy="326" r="84" fill="#fff" fill-opacity=".08"/>' +
      '<text x="200" y="236" text-anchor="middle" font-family="Helvetica,Arial,sans-serif" font-size="128" font-weight="700" fill="#fff">' + initials + '</text>' +
      '<text x="32" y="368" font-family="Helvetica,Arial,sans-serif" font-size="18" letter-spacing="4" fill="#fff" fill-opacity=".85">' + p.category.toUpperCase() + '</text>' +
      '</svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
  function photoUrl(keyword, id) {
    var lock = parseInt(String(id).replace(/\D/g, ''), 10) || 1;
    return 'https://loremflickr.com/600/600/' + encodeURIComponent(keyword) + '?lock=' + lock;
  }
  function buildExtra(rows) {
    return rows.map(function (r) {
      var p = {
        id: r[0], name: r[1], category: r[2], price: r[3], originalPrice: r[4],
        rating: r[5], reviews: r[6], badge: r[7] || null, group: 'catalog'
      };
      p.discount = p.originalPrice ? Math.round((1 - p.price / p.originalPrice) * 100) + '% OFF' : null;
      p.art = artFor(p);
      p.image = photoUrl(r[8], r[0]);
      return p;
    });
  }
  var PRODUCTS = BASE_PRODUCTS.concat(buildExtra(global.MERCER_CATALOG || []));
  BASE_PRODUCTS.forEach(function (p) { p.art = artFor(p); });

  /* ---------- storage helpers (never throw) ---------- */
  function getStore(name) {
    try { return global[name] || null; } catch (e) { return null; }
  }
  function local() { return getStore('localStorage'); }
  function session() { return getStore('sessionStorage'); }

  function readJSON(store, key, fallback) {
    if (!store) return fallback;
    try {
      var raw = store.getItem(key);
      if (raw === null) return fallback;
      return JSON.parse(raw);
    } catch (e) { return fallback; }
  }
  function writeJSON(store, key, value) {
    if (!store) return false;
    try { store.setItem(key, JSON.stringify(value)); return true; } catch (e) { return false; }
  }
  function removeKey(store, key) {
    if (!store) return;
    try { store.removeItem(key); } catch (e) { /* ignore */ }
  }

  /* ---------- helpers ---------- */
  function round2(n) { return Math.round(n * 100) / 100; }
  function money(n) { return '$' + Number(n).toFixed(2); }
  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function safeNext(value, fallback) {
    return /^[a-z0-9-]+\.html$/i.test(value || '') ? value : (fallback || 'home.html');
  }
  function formatDate(d) {
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  }
  function hashPassword(text) {
    var h1 = 0xdeadbeef, h2 = 0x41c6ce57, i, ch;
    for (i = 0; i < text.length; i++) {
      ch = text.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return ('00000000' + (h2 >>> 0).toString(16)).slice(-8) + ('00000000' + (h1 >>> 0).toString(16)).slice(-8);
  }

  /* ---------- accounts ---------- */
  function normalizeEmail(value) { return String(value || '').trim().toLowerCase(); }
  function getUsers() {
    var list = readJSON(local(), KEYS.users, []);
    return Array.isArray(list) ? list : [];
  }
  function findUser(email) {
    var key = normalizeEmail(email);
    var users = getUsers();
    for (var i = 0; i < users.length; i++) {
      if (users[i].email === key) return users[i];
    }
    return null;
  }
  // Older builds seeded a demo account. Remove it so only real accounts exist.
  var LEGACY_DEMO_EMAIL = 'clara.vance@mercer.store';
  function removeLegacyDemoAccount() {
    var users = getUsers();
    var kept = users.filter(function (u) { return u.email !== LEGACY_DEMO_EMAIL; });
    if (kept.length !== users.length) writeJSON(local(), KEYS.users, kept);
    var s = getSession();
    if (s && s.email === LEGACY_DEMO_EMAIL) clearSession();
  }
  function createUser(data) {
    var email = normalizeEmail(data.email);
    if (findUser(email)) {
      return { ok: false, error: 'An account with this email already exists.' };
    }
    var users = getUsers();
    var user = {
      name: String(data.name).trim(),
      email: email,
      phone: String(data.phone).trim(),
      passwordHash: hashPassword(String(data.password))
    };
    users.push(user);
    if (!writeJSON(local(), KEYS.users, users)) {
      return { ok: false, error: 'Could not save your account. Please enable browser storage and try again.' };
    }
    return { ok: true, user: user };
  }
  function verifyUser(email, password) {
    var user = findUser(email);
    if (!user || user.passwordHash !== hashPassword(String(password))) return null;
    return user;
  }

  /* ---------- session ---------- */
  function getSession() {
    var s = readJSON(local(), KEYS.session, null) || readJSON(session(), KEYS.session, null);
    return s && s.email ? s : null;
  }
  function setSession(user, remember) {
    clearSession();
    var data = { name: user.name, email: user.email, phone: user.phone };
    return writeJSON(remember ? local() : session(), KEYS.session, data) ? data : null;
  }
  function clearSession() {
    removeKey(local(), KEYS.session);
    removeKey(session(), KEYS.session);
  }

  /* ---------- cart ---------- */
  var apiCache = {};
  var API_CACHE_MAX = 400;
  function findProduct(id) {
    for (var i = 0; i < PRODUCTS.length; i++) {
      if (PRODUCTS[i].id === id) return PRODUCTS[i];
    }
    return Object.prototype.hasOwnProperty.call(apiCache, id) ? apiCache[id] : null;
  }
  // Products fetched from the DummyJSON API. Cached so cart and wishlist items still resolve after a reload.
  function registerApiProducts(list) {
    var added = 0;
    (list || []).forEach(function (item) {
      if (!item || !item.id) return;
      var p = {};
      Object.keys(item).forEach(function (k) { p[k] = item[k]; });
      p.group = 'api';
      p.art = artFor(p);
      apiCache[p.id] = p;
      added++;
    });
    var keys = Object.keys(apiCache);
    if (keys.length > API_CACHE_MAX) {
      keys.slice(0, keys.length - API_CACHE_MAX).forEach(function (k) { delete apiCache[k]; });
    }
    if (added) writeJSON(local(), KEYS.apiProducts, apiCache);
    return added;
  }
  function sanitizeCart(list) {
    if (!Array.isArray(list)) return null;
    var out = [];
    list.forEach(function (item) {
      var product = item && findProduct(item.id);
      var qty = parseInt(item && item.qty, 10);
      if (!product || !(qty >= 1)) return;
      var existing = null;
      for (var i = 0; i < out.length; i++) {
        if (out[i].id === product.id) existing = out[i];
      }
      if (existing) existing.qty = Math.min(MAX_QTY, existing.qty + qty);
      else out.push({ id: product.id, qty: Math.min(MAX_QTY, qty) });
    });
    return out;
  }
  function getCart() {
    var clean = sanitizeCart(readJSON(local(), KEYS.cart, null));
    return clean === null ? [] : clean;
  }
  // If a remote photo fails, swap to the generated artwork instead of showing a broken image.
  function onImgError(img) {
    var fallback = img.getAttribute('data-art');
    if (fallback && img.getAttribute('src') !== fallback) {
      img.setAttribute('src', fallback);
      return;
    }
    img.classList.add('is-error');
  }
  function saveCart(cart) {
    var ok = writeJSON(local(), KEYS.cart, cart);
    updateBadges();
    return ok;
  }
  function cartLines(cart) {
    return (cart || getCart()).map(function (item) {
      var p = findProduct(item.id);
      return {
        id: p.id,
        name: p.name,
        category: p.category,
        image: p.image,
        art: p.art,
        price: p.price,
        originalPrice: p.originalPrice || p.price,
        qty: item.qty
      };
    });
  }
  function totals(lines) {
    var gross = 0, net = 0, count = 0;
    lines.forEach(function (l) {
      gross += l.originalPrice * l.qty;
      net += l.price * l.qty;
      count += l.qty;
    });
    gross = round2(gross);
    net = round2(net);
    var shipping = count === 0 || net >= FREE_SHIPPING_MIN ? 0 : SHIPPING_FEE;
    var tax = round2(net * TAX_RATE);
    return {
      count: count,
      gross: gross,
      discount: round2(gross - net),
      net: net,
      shipping: shipping,
      tax: tax,
      total: round2(net + shipping + tax)
    };
  }
  function isSignedIn() { return !!getSession(); }
  function addToCart(id) {
    if (!isSignedIn()) return { ok: false, needLogin: true, message: 'Sign in to add items to your cart.' };
    var product = findProduct(id);
    if (!product) return { ok: false, message: 'Product not found.' };
    var cart = getCart();
    var item = null;
    cart.forEach(function (c) { if (c.id === id) item = c; });
    if (item && item.qty >= MAX_QTY) {
      return { ok: false, message: 'You can add up to ' + MAX_QTY + ' of each item.' };
    }
    if (item) item.qty += 1;
    else cart.push({ id: id, qty: 1 });
    if (!saveCart(cart)) {
      return { ok: false, message: 'Could not update your cart. Please enable browser storage.' };
    }
    return { ok: true, message: product.name + ' added to cart' };
  }
  function changeQty(id, delta) {
    var cart = getCart();
    cart.forEach(function (c) {
      if (c.id === id) c.qty = Math.max(1, Math.min(MAX_QTY, c.qty + delta));
    });
    return saveCart(cart);
  }
  function removeFromCart(id) {
    return saveCart(getCart().filter(function (c) { return c.id !== id; }));
  }
  function clearCart() { return saveCart([]); }

  /* ---------- orders ---------- */
  function saveOrder(order) {
    var orders = readJSON(local(), KEYS.orders, []);
    if (!Array.isArray(orders)) orders = [];
    orders.unshift(order);
    orders = orders.slice(0, MAX_ORDERS);
    var lastOk = writeJSON(local(), KEYS.lastOrder, order);
    var listOk = writeJSON(local(), KEYS.orders, orders);
    return lastOk && listOk;
  }
  function getLastOrder() {
    var o = readJSON(local(), KEYS.lastOrder, null);
    return o && o.orderId ? o : null;
  }

  /* ---------- wishlist ---------- */
  function getWishlist() {
    var list = readJSON(local(), KEYS.wishlist, []);
    return Array.isArray(list) ? list.filter(function (id) { return !!findProduct(id); }) : [];
  }
  function toggleWishlist(id) {
    if (!isSignedIn()) return null; // null = signed out, nothing changed
    var list = getWishlist();
    var idx = list.indexOf(id);
    if (idx === -1) list.push(id); else list.splice(idx, 1);
    writeJSON(local(), KEYS.wishlist, list);
    return idx === -1;
  }

  /* ---------- UI helpers ---------- */
  function updateBadges() {
    var count = getCart().reduce(function (s, i) { return s + i.qty; }, 0);
    ['top-cart-count', 'mobile-cart-count'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.textContent = count;
    });
    ['top-cart-badge', 'mobile-cart-count'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.classList.toggle('hidden', count === 0);
    });
  }
  function renderNav() {
    var s = getSession();
    document.querySelectorAll('[data-user-name]').forEach(function (el) {
      el.textContent = s ? s.name : 'Sign in';
    });
    var link = document.querySelector('[data-account-link]');
    // Signed in: the account name should not navigate to login.html. Only Sign out acts.
    if (link && s && !link.hasAttribute('data-account-locked')) {
      link.setAttribute('data-account-locked', '');
      link.addEventListener('click', function (e) { e.preventDefault(); });
    }
    if (link && s && !document.querySelector('[data-sign-out]')) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('data-sign-out', '');
      btn.className = 'hidden md:inline-flex items-center px-2 py-1 rounded font-label text-label-md text-light-on-surface-variant hover:text-light-primary hover:underline';
      btn.textContent = 'Sign out';
      btn.addEventListener('click', function () {
        clearSession();
        window.location.href = 'login.html';
      });
      link.insertAdjacentElement('afterend', btn);
    }
    updateBadges();
  }
  var toastTimers = {};
  function showToast(toastId, msgId, text, ms) {
    var toast = document.getElementById(toastId);
    var msg = document.getElementById(msgId);
    if (!toast) return;
    if (msg) msg.textContent = text;
    toast.classList.remove('hidden');
    clearTimeout(toastTimers[toastId]);
    toastTimers[toastId] = setTimeout(function () { toast.classList.add('hidden'); }, ms || 2800);
  }

  var storedApi = readJSON(local(), KEYS.apiProducts, {});
  apiCache = storedApi && typeof storedApi === 'object' && !Array.isArray(storedApi) ? storedApi : {};
  // One-time reset: clear carts left over from the old sample items. Runs once per browser.
  var CART_RESET_FLAG = 'mercer_cart_reset_v1';
  if (!readJSON(local(), CART_RESET_FLAG, false)) {
    removeKey(local(), KEYS.cart);
    writeJSON(local(), CART_RESET_FLAG, true);
  }
  removeLegacyDemoAccount();

  global.MercerStore = {
    PRODUCTS: PRODUCTS,
    getWishlist: getWishlist,
    isSignedIn: isSignedIn,
    onImgError: onImgError,
    registerApiProducts: registerApiProducts,
    toggleWishlist: toggleWishlist,
    FREE_SHIPPING_MIN: FREE_SHIPPING_MIN,
    MAX_QTY: MAX_QTY,
    findProduct: findProduct,
    getUsers: getUsers,
    findUser: findUser,
    createUser: createUser,
    verifyUser: verifyUser,
    getSession: getSession,
    setSession: setSession,
    clearSession: clearSession,
    getCart: getCart,
    cartLines: cartLines,
    totals: totals,
    addToCart: addToCart,
    changeQty: changeQty,
    removeFromCart: removeFromCart,
    clearCart: clearCart,
    saveOrder: saveOrder,
    getLastOrder: getLastOrder,
    updateBadges: updateBadges,
    renderNav: renderNav,
    money: money,
    escapeHtml: escapeHtml,
    safeNext: safeNext,
    showToast: showToast,
    formatDate: formatDate
  };
})(window);
