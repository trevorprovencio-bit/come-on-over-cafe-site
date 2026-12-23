// Offset scrolling for the Come On Over Cafe preview.
// Photos, cards and the wave band move at different speeds as the page scrolls.
// Nothing moves when the visitor has asked their system for reduced motion.
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var small = window.innerWidth < 760;
  var scale = small ? 0.6 : 1;
  var items = [];

  function add(el, speed) {
    if (!el || el.__px) return;
    el.__px = true;
    items.push({ el: el, speed: speed * scale, base: el.style.transform || '', mid: 0 });
    el.style.willChange = 'transform';
  }

  // Photos: neighbours get different speeds so a row of pictures drifts apart and back.
  var pattern = [0.07, -0.05, 0.11];
  var photos = Array.prototype.filter.call(document.querySelectorAll('img'), function (img) {
    return img.style.objectFit === 'cover';
  });
  var seen = new Map();
  photos.forEach(function (img) {
    // A photo with a caption moves together with its caption.
    if (img.parentElement.tagName === 'A') img = img.parentElement;
    var parent = img.parentElement;
    var i = seen.get(parent) || 0;
    seen.set(parent, i + 1);
    add(img, pattern[i % pattern.length]);
  });

  // Keep every moving piece inside its own band of colour.
  var css = document.createElement('style');
  css.textContent = 'section[style*="background"]{overflow:clip}';
  document.head.appendChild(css);

  // Cards that sit on a tilt (the "On the press" ticket and the stamp card) float faster.
  document.querySelectorAll('div[style*="rotate("]').forEach(function (el) {
    if (el.querySelector('img[style*="object-fit:cover"]') && !el.querySelector('h2')) return;
    add(el, 0.09);
  });

  // Section headlines lag slightly behind the page.
  document.querySelectorAll('h2.d').forEach(function (el) {
    // Only the big section headlines; small headings sit tight against a rule line.
    if (parseFloat(getComputedStyle(el).fontSize) >= 40) add(el, 0.04);
  });

  // The wave band drifts sideways.
  var waves = Array.prototype.filter.call(document.querySelectorAll('div[aria-hidden="true"]'), function (el) {
    return /waveTile/.test(el.getAttribute('style') || '');
  });

  function measure() {
    var y = window.scrollY;
    items.forEach(function (it) {
      it.el.style.transform = it.base;
      var r = it.el.getBoundingClientRect();
      it.mid = r.top + y + r.height / 2;
    });
    update();
  }

  var ticking = false;
  function update() {
    ticking = false;
    var y = window.scrollY;
    var center = y + window.innerHeight / 2;
    items.forEach(function (it) {
      var shift = (it.mid - center) * it.speed;
      it.el.style.transform = 'translate3d(0,' + shift.toFixed(1) + 'px,0) ' + it.base;
    });
    waves.forEach(function (el) {
      el.style.backgroundPositionX = (-y * 0.25).toFixed(1) + 'px';
    });
  }

  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  window.addEventListener('resize', measure);
  window.addEventListener('load', measure);
  measure();
})();
