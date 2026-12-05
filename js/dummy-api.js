/*
 * DummyJSON client (https://dummyjson.com). Runs in the browser at runtime.
 * Endpoints used:
 *   GET /products/categories         -> list of category slugs (strings) or {slug,name,url} objects
 *   GET /products/category/{slug}    -> { products: [...], total, skip, limit }
 */
(function (global) {
  'use strict';

  var BASE = 'https://dummyjson.com/products';
  var ELECTRONICS = ['smartphones', 'laptops', 'tablets', 'mobile-accessories'];

  function round2(n) { return Math.round(n * 100) / 100; }

  function slugOf(c) { return typeof c === 'string' ? c : (c && c.slug) || ''; }

  function nameOf(slug) {
    return String(slug).split('-').map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }).join(' ');
  }

  // Map a DummyJSON product to the shape the storefront uses.
  function normalize(p) {
    var price = round2(Number(p.price) || 0);
    var d = Number(p.discountPercentage) || 0;
    return {
      id: 'dj-' + p.id,
      name: String(p.title || 'Untitled product'),
      category: nameOf(p.category || 'other'),
      categorySlug: p.category || 'other',
      price: price,
      originalPrice: d > 0 ? round2(price / (1 - d / 100)) : null,
      discount: d > 0 ? Math.round(d) + '% OFF' : null,
      rating: Math.min(5, Math.max(0, Number(p.rating) || 0)),
      reviews: Array.isArray(p.reviews) ? p.reviews.length : 0,
      badge: p.brand ? String(p.brand) : null,
      image: p.thumbnail || (Array.isArray(p.images) && p.images[0]) || '',
      description: p.description || ''
    };
  }

  function fetchJSON(url) {
    return fetch(url, { headers: { Accept: 'application/json' } }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    });
  }

  // Electronics slugs that DummyJSON actually provides.
  function listElectronics() {
    return fetchJSON(BASE + '/categories').then(function (list) {
      var slugs = (Array.isArray(list) ? list : []).map(slugOf);
      return ELECTRONICS.filter(function (s) { return slugs.indexOf(s) !== -1; });
    });
  }

  function productsIn(slug, limit) {
    var url = BASE + '/category/' + encodeURIComponent(slug) + '?limit=' + (limit || 12);
    return fetchJSON(url).then(function (data) {
      return (data.products || []).map(normalize);
    });
  }

  global.DummyApi = {
    ELECTRONICS: ELECTRONICS,
    normalize: normalize,
    nameOf: nameOf,
    listElectronics: listElectronics,
    productsIn: productsIn
  };
})(window);

/* Electronics catalogue: every product in the electronics categories, fetched category by category. */
(function (global) {
  'use strict';
  var BASE = 'https://dummyjson.com/products';

  function get(url) {
    return fetch(url, { headers: { Accept: 'application/json' } }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    });
  }

  global.DummyApi.fetchAllProducts = function () {
    return global.DummyApi.listElectronics()
      .catch(function () { return global.DummyApi.ELECTRONICS.slice(); })
      .then(function (slugs) {
        return Promise.all(slugs.map(function (slug) {
          return get(BASE + '/category/' + encodeURIComponent(slug) + '?limit=100');
        })).then(function (groups) {
          var seen = {};
          var out = [];
          groups.forEach(function (g) {
            (g.products || []).forEach(function (p) {
              if (seen[p.id]) return;
              seen[p.id] = true;
              out.push(global.DummyApi.normalize(p));
            });
          });
          return out;
        });
      });
  };
})(window);
