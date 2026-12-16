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

  const projectColors = ['#7BF23A', '#FF6BFF', '#2EC4FF', '#FF8A00'];
  let activeVideoUrl = '';

  function setTrackHeight() {
    const track = component.querySelector('.work-preview-track');
    const details = component.querySelector('.work-details');
    if (!track || !details) return;
    track.style.height = details.getBoundingClientRect().height + 'px';
  }

  function getRowOffset(row) {
    setTrackHeight();

    const track = component.querySelector('.work-preview-track');
    const trackRect = track.getBoundingClientRect();
    const rowRect = row.getBoundingClientRect();
    const panelHeight = previewPanel.getBoundingClientRect().height;

    // Desired top of the preview panel aligned with the hovered row
    const desiredTop = rowRect.top - trackRect.top;

    // Keep the panel inside the track (which matches .work-details height)
    const minTop = 0;
    const maxTop = Math.max(0, trackRect.height - panelHeight);

    return Math.max(minTop, Math.min(desiredTop, maxTop));
  }

  window.addEventListener('resize', setTrackHeight, { passive: true });
  setTrackHeight();

  function getTitleTextEl(title) {
    let textEl = title.querySelector('.work-detail_title-text');
    if (!textEl) {
      textEl = document.createElement('span');
      textEl.className = 'work-detail_title-text';
      textEl.textContent = title.textContent;
      title.textContent = '';
      title.appendChild(textEl);
    }
    return textEl;
  }

  function getTitleBgEl(textEl) {
    let bgEl = textEl.querySelector('.work-detail_title-bg');
    if (!bgEl) {
      bgEl = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      bgEl.classList.add('work-detail_title-bg');
      bgEl.setAttribute('viewBox', '0 0 100 30');
      bgEl.setAttribute('preserveAspectRatio', 'none');
      bgEl.setAttribute('fill', 'none');
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', '');
      bgEl.appendChild(path);
      textEl.insertBefore(bgEl, textEl.firstChild);
    }
    return bgEl;
  }

  function randomRange(min, max) {
    return min + Math.random() * (max - min);
  }

  function generateTitleWarpedRect(width, height, variance) {
    const corners = [
      { x: 0, y: 0 },
      { x: width, y: 0 },
      { x: width, y: height },
      { x: 0, y: height }
    ];

    const warped = corners.map(function (p) {
      return {
        x: p.x + randomRange(-variance, variance),
        y: p.y + randomRange(-variance, variance)
      };
    });

    let d = 'M ' + warped[0].x + ' ' + warped[0].y;
    for (let i = 1; i < warped.length; i++) {
      d += ' L ' + warped[i].x + ' ' + warped[i].y;
    }
    d += ' Z';
    return d;
  }

  rows.forEach(function (row) {
    const title = row.querySelector('.work-detail_title');
    if (title) {
      const textEl = getTitleTextEl(title);
      getTitleBgEl(textEl);
    }
  });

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

    rows.forEach(function (r) {
      r.classList.remove('is-hovered');
      const t = r.querySelector('.work-detail_title');
      const textEl = t ? t.querySelector('.work-detail_title-text') : null;
      if (textEl) textEl.style.setProperty('--project-hover-color', 'transparent');
    });
    row.classList.add('is-hovered');

    const title = row.querySelector('.work-detail_title');
    const textEl = title ? getTitleTextEl(title) : null;
    const bgEl = textEl ? getTitleBgEl(textEl) : null;
    const color = projectColors[Math.floor(Math.random() * projectColors.length)];
    if (textEl) {
      textEl.style.setProperty('--project-hover-color', color);
    }
    if (bgEl) {
      const path = bgEl.querySelector('path');
      if (path) {
        const rect = textEl.getBoundingClientRect();
        const width = Math.round(rect.width * 10) / 10;
        const height = Math.round(rect.height * 10) / 10;
        const variance = Math.min(width, height) * 0.12;
        bgEl.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
        path.setAttribute('d', generateTitleWarpedRect(width, height, variance));
        path.setAttribute('fill', color);
      }
    }
  }

  function deactivateRow() {
    rows.forEach(function (r) {
      r.classList.remove('is-hovered');
      const t = r.querySelector('.work-detail_title');
      const textEl = t ? t.querySelector('.work-detail_title-text') : null;
      if (textEl) textEl.style.setProperty('--project-hover-color', 'transparent');
    });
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

// Marquee infinite-scroll normalizer — clones groups until the track is always full
(function () {
  'use strict';

  function debounce(fn, wait) {
    let timeout;
    return function () {
      clearTimeout(timeout);
      timeout = setTimeout(fn, wait);
    };
  }

  function normalizeTrack(track) {
    const groupSelector = '.services-marquee-group, .logo-marquee-group, .instagram-marquee-group';
    const allGroups = Array.from(track.querySelectorAll(groupSelector));

    allGroups.forEach(function (g) {
      if (!g.hasAttribute('data-marquee-original')) {
        g.setAttribute('data-marquee-original', '');
      }
    });

    track.querySelectorAll('[data-marquee-clone]').forEach(function (clone) {
      clone.remove();
    });

    const originalGroups = Array.from(track.querySelectorAll('[data-marquee-original]'));
    if (!originalGroups.length) return;

    const container = track.parentElement;
    if (!container) return;

    const containerWidth = container.getBoundingClientRect().width;
    const groupWidth = originalGroups[0].getBoundingClientRect().width;
    if (!groupWidth || !containerWidth) return;

    // Keep at least 2× the container width covered so the viewport never empties.
    const minGroups = Math.max(originalGroups.length * 2, Math.ceil((containerWidth * 2) / groupWidth));
    const clonesNeeded = Math.max(0, minGroups - originalGroups.length);

    for (let i = 0; i < clonesNeeded; i++) {
      const source = originalGroups[i % originalGroups.length];
      const clone = source.cloneNode(true);
      clone.removeAttribute('data-marquee-original');
      clone.setAttribute('data-marquee-clone', '');
      clone.setAttribute('aria-hidden', 'true');
      track.appendChild(clone);
    }

    track.style.setProperty('--marquee-distance', (-1 * groupWidth) + 'px');
  }

  function initMarquees() {
    document.querySelectorAll('.services-marquee--right-to-left .services-marquee-track').forEach(normalizeTrack);
    document.querySelectorAll('.services-marquee--left-to-right .services-marquee-track').forEach(normalizeTrack);
    document.querySelectorAll('.logo-marquee-track').forEach(normalizeTrack);
    document.querySelectorAll('.instagram-marquee-track').forEach(normalizeTrack);
  }

  initMarquees();
  window.addEventListener('resize', debounce(initMarquees, 200));

  if (document.readyState === 'complete') {
    initMarquees();
  } else {
    window.addEventListener('load', initMarquees, { once: true });
  }
})();

// Instagram inline video player (plays inside the same box) — event delegation so clones work
(function () {
  'use strict';

  document.addEventListener('click', function (e) {
    const poster = e.target.closest('.instagram-video-poster');
    const closeBtn = e.target.closest('.instagram-video-close');
    if (!poster && !closeBtn) return;

    const videoBox = (poster || closeBtn).closest('.instagram-video');
    if (!videoBox) return;

    const iframe = videoBox.querySelector('iframe');
    const baseUrl = videoBox.getAttribute('data-video');
    if (!iframe || !baseUrl) return;

    if (poster) {
      iframe.src = baseUrl + (baseUrl.indexOf('?') === -1 ? '?' : '&') + 'autoplay=1&mute=1&rel=0&playsinline=1';
      videoBox.classList.add('is-playing');
    } else if (closeBtn) {
      e.stopPropagation();
      iframe.src = '';
      videoBox.classList.remove('is-playing');
    }
  });
})();
