(function () {
  'use strict';

  // Only initialize Lenis if the library loaded
  if (typeof Lenis === 'undefined') return;

  const lenis = new Lenis({
    duration: 1.2,
    easing: function (t) {
      // Webflow-style smooth easing
      return Math.min(1, 1.001 - Math.pow(2, -10 * t));
    },
    orientation: 'vertical',
    gestureOrientation: 'vertical',
    smoothWheel: true,
    wheelMultiplier: 1,
    touchMultiplier: 2,
    infinite: false,
    anchor: true // intercept same-page anchor links
  });

  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);

  // Expose globally so other scripts can hook into the smooth scroll
  window.mommLenis = lenis;

  // Re-emit a synthetic 'scroll' event for legacy scroll listeners
  lenis.on('scroll', function () {
    window.dispatchEvent(new Event('scroll'));
  });
})();
