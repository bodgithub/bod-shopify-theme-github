/* LP1 landing page: carousels, buy-box anchor links, cart button. */
(function () {
  if (window.__lp1) return;
  window.__lp1 = true;

  function initCarousel(root) {
    if (root.__lp1) return;
    root.__lp1 = true;
    var track = root.querySelector('.lp1-car__track');
    var prev = root.querySelector('[data-lp1-prev]');
    var next = root.querySelector('[data-lp1-next]');
    if (!track || !prev || !next) return;
    function step() {
      var item = track.querySelector('.lp1-car__item');
      if (!item) return track.clientWidth;
      var gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      return item.getBoundingClientRect().width + gap;
    }
    function update() {
      prev.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
    }
    prev.addEventListener('click', function () { track.scrollBy({ left: -step(), behavior: 'smooth' }); });
    next.addEventListener('click', function () { track.scrollBy({ left: step(), behavior: 'smooth' }); });
    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* Sticky header: let the offer strip scroll away and keep only the logo bar pinned. */
  function stickBar() {
    var strip = document.querySelector('.lp1-header .lp1-announce');
    var sec = strip && strip.closest('.shopify-section');
    if (!sec || getComputedStyle(sec).position !== 'sticky') return;
    sec.style.top = -strip.offsetHeight + 'px';
  }
  window.addEventListener('resize', stickBar);

  function init() {
    document.querySelectorAll('[data-lp1-carousel]').forEach(initCarousel);
    stickBar();
  }

  document.addEventListener('click', function (e) {
    var link = e.target.closest && e.target.closest('a[href="#buy"]');
    if (link) {
      var target = document.querySelector('[id$="__main-product"]') || document.querySelector('.product-information');
      if (target) {
        e.preventDefault();
        var y = target.getBoundingClientRect().top + window.pageYOffset - 70;
        window.scrollTo({ top: y, behavior: 'smooth' });
      }
      return;
    }
    var cart = e.target.closest && e.target.closest('[data-lp1-cart]');
    if (cart) {
      var toggle = document.getElementById('cart-drawer-toggle');
      if (toggle) { e.preventDefault(); toggle.click(); }
      else { window.location.href = cart.getAttribute('data-cart-url') || '/cart'; }
    }
  });

  function refreshCount() {
    var els = document.querySelectorAll('[data-lp1-count]');
    if (!els.length) return;
    fetch('/cart.js', { credentials: 'same-origin' })
      .then(function (r) { return r.json(); })
      .then(function (c) {
        els.forEach(function (el) {
          el.textContent = c.item_count > 0 ? c.item_count : '';
          el.setAttribute('data-count', c.item_count);
        });
      })
      .catch(function () {});
  }
  document.addEventListener('bod-cart:rendered', refreshCount);

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
  document.addEventListener('shopify:section:load', init);
})();
