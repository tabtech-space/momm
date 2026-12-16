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


// Work index hover preview + lightbox modal
(function () {
  'use strict';

  const component = document.querySelector('.work-component.is-hover-index');
  if (!component) return;

  const previewPanel = component.querySelector('.work-preview-panel');
  const previewImage = component.querySelector('.work-preview-image');
  const previewVideo = component.querySelector('.work-preview-video');
  const previewPlay = component.querySelector('.work-preview-play');
  const modal = component.querySelector('.work-lightbox_modal');
  const modalIframe = modal?.querySelector('iframe');
  const closeButtons = modal?.querySelectorAll('.work-lightbox_close, [data-close-lightbox]');
  const rows = component.querySelectorAll('.history-detail-row');

  let activeVideoUrl = '';

  function getRowOffset(row) {
    const panelRect = previewPanel.getBoundingClientRect();
    const rowRect = row.getBoundingClientRect();
    const containerRect = component.getBoundingClientRect();
    const desiredTop = rowRect.top - containerRect.top;
    const minTop = 0;
    const maxTop = Math.max(0, containerRect.height - panelRect.height);
    return Math.max(minTop, Math.min(desiredTop, maxTop));
  }

  function activateRow(row) {
    if (!previewPanel || !previewImage) return;
    const imageUrl = row.getAttribute('data-preview-image');
    activeVideoUrl = row.getAttribute('data-video') || '';

    if (imageUrl) {
      previewImage.src = imageUrl;
    }

    const offset = getRowOffset(row);
    previewPanel.style.setProperty('--preview-y', offset + 'px');
    previewPanel.classList.add('is-active');
    previewPanel.classList.remove('is-playing');
    if (previewVideo) {
      previewVideo.innerHTML = '';
    }

    rows.forEach(function (r) { r.classList.remove('is-hovered'); });
    row.classList.add('is-hovered');
  }

  function deactivateRow() {
    rows.forEach(function (r) { r.classList.remove('is-hovered'); });
    previewPanel.classList.remove('is-active', 'is-playing');
    if (previewVideo) {
      previewVideo.innerHTML = '';
    }
  }

  function openLightbox() {
    if (!modal || !modalIframe || !activeVideoUrl) return;
    modalIframe.src = activeVideoUrl + (activeVideoUrl.indexOf('?') === -1 ? '?' : '&') + 'autoplay=1&rel=0';
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!modal || !modalIframe) return;
    modal.classList.remove('is-open');
    modalIframe.src = '';
    document.body.style.overflow = '';
  }

  rows.forEach(function (row) {
    row.addEventListener('mouseenter', function () { activateRow(row); });
    row.addEventListener('mouseleave', function (e) {
      const toElement = e.relatedTarget;
      if (previewPanel && previewPanel.contains(toElement)) {
        return;
      }
      deactivateRow();
    });
    row.addEventListener('focusin', function () { activateRow(row); });
    row.addEventListener('focusout', function () { deactivateRow(); });
    row.setAttribute('tabindex', '0');
  });

  previewPlay?.addEventListener('click', function () {
    if (!activeVideoUrl) return;
    if (previewVideo) {
      previewVideo.innerHTML = '<iframe src="' + activeVideoUrl + '?autoplay=1&mute=1&rel=0&playsinline=1" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>';
    }
    previewPanel?.classList.add('is-playing');
  });

  previewPanel?.addEventListener('mouseleave', function (e) {
    const toElement = e.relatedTarget;
    if (toElement && toElement.closest('.history-detail-row')) {
      return;
    }
    deactivateRow();
  });

  if (rows.length > 0) {
    activateRow(rows[0]);
  }

  closeButtons?.forEach(function (btn) {
    btn.addEventListener('click', closeLightbox);
  });

  modal?.querySelector('.work-lightbox_backdrop')?.addEventListener('click', closeLightbox);

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modal?.classList.contains('is-open')) {
      closeLightbox();
    }
  });
})();

// Legacy work lightbox trigger support (kept for any standalone .work-lightbox)
(function () {
  'use strict';

  const trigger = document.querySelector('.work-lightbox_trigger');
  const modal = document.querySelector('.work-lightbox_modal');
  const iframe = modal?.querySelector('iframe');
  const closeButtons = document.querySelectorAll('.work-lightbox_close, [data-close-lightbox]');

  if (!trigger || !modal || !iframe) return;
  if (trigger.closest('.work-component.is-hover-index')) return;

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
