(function () {
  'use strict';

  const button = document.querySelector('.nav_menu-button');
  const menu = document.querySelector('.nav_menu');

  if (!button || !menu) return;

  function toggleMenu() {
    const isOpen = menu.classList.toggle('is-open');
    button.classList.toggle('is-open', isOpen);
    button.setAttribute('aria-expanded', String(isOpen));
  }

  function closeMenu() {
    menu.classList.remove('is-open');
    button.classList.remove('is-open');
    button.setAttribute('aria-expanded', 'false');
  }

  // Handle same-page anchor links with smooth scrolling when Lenis is present
  function onAnchorClick(e) {
    const href = this.getAttribute('href');
    if (!href || href.charAt(0) !== '#') return;
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    closeMenu();
    if (window.mommLenis) {
      window.mommLenis.scrollTo(target, { offset: 0 });
    } else {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  }

  button.addEventListener('click', toggleMenu);

  // Close menu when clicking a link (useful for same-page anchors and mobile)
  menu.querySelectorAll('.nav_link').forEach(function (link) {
    link.addEventListener('click', onAnchorClick);
  });

  // Close menu on window resize above mobile breakpoint
  window.addEventListener('resize', function () {
    if (window.innerWidth > 767) closeMenu();
  });
})();


// Work lightbox modal
(function () {
  'use strict';

  const trigger = document.querySelector('.work-lightbox_trigger');
  const modal = document.querySelector('.work-lightbox_modal');
  const iframe = modal?.querySelector('iframe');
  const closeButtons = document.querySelectorAll('.work-lightbox_close, [data-close-lightbox]');

  if (!trigger || !modal || !iframe) return;

  const videoUrl = trigger.getAttribute('data-video');

  function openLightbox() {
    iframe.src = videoUrl + '?autoplay=1&rel=0';
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    modal.classList.remove('is-open');
    iframe.src = '';
    document.body.style.overflow = '';
  }

  trigger.addEventListener('click', openLightbox);

  closeButtons.forEach(function (btn) {
    if (btn.closest('.work-lightbox_modal')) {
      btn.addEventListener('click', closeLightbox);
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) {
      closeLightbox();
    }
  });
})();

// Instagram inline video player (plays inside the same box)
(function () {
  'use strict';

  document.querySelectorAll('.instagram-video').forEach(function (videoBox) {
    const poster = videoBox.querySelector('.instagram-video-poster');
    const closeBtn = videoBox.querySelector('.instagram-video-close');
    const iframe = videoBox.querySelector('iframe');
    const baseUrl = videoBox.getAttribute('data-video');

    if (!poster || !iframe || !baseUrl) return;

    function play() {
      iframe.src = baseUrl + (baseUrl.indexOf('?') === -1 ? '?' : '&') + 'autoplay=1&mute=1&rel=0&playsinline=1';
      videoBox.classList.add('is-playing');
    }

    function stop() {
      videoBox.classList.remove('is-playing');
      iframe.src = '';
    }

    poster.addEventListener('click', play);
    if (closeBtn) closeBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      stop();
    });
  });
})();
