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
    const mobileTargets = {
      '#work': '#mobile-work',
      '#about': '#mobile-about',
      '#contact': '#mobile-contact'
    };
    const targetSelector = window.innerWidth <= 767 ? (mobileTargets[href] || href) : href;
    const target = document.querySelector(targetSelector);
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
  const modal = component.querySelector('.work-lightbox_modal');
  const modalIframe = modal?.querySelector('iframe');
  const closeButtons = modal?.querySelectorAll('.work-lightbox_close, [data-close-lightbox]');
  const rows = component.querySelectorAll('.history-detail-row');

  const projectColors = ['#7BF23A', '#FF6BFF', '#2EC4FF', '#FF8A00'];
  let lastProjectColor = null;
  let activeVideoUrl = '';
  let activeRow = null;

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

  // Shader transition between two cards: the outgoing and incoming preview
  // videos crossfade through a WebGL pixel-dissolve shader (GLSL), with a
  // per-cell noise pattern flipping chunky pixels from one frame to the
  // other. Direct swap on first entry and for prefers-reduced-motion.
  const previewStage = component.querySelector('.work-preview-stage');
  const previewVideos = previewStage
    ? Array.from(previewStage.querySelectorAll('video.work-preview-image'))
    : [];
  let activePreview = 0;
  let shaderState = null; // running transition { cancel }

  function swapActivePreview() {
    if (previewVideos.length < 2) return;
    previewVideos[activePreview].classList.add('is-back');
    activePreview = 1 - activePreview;
    previewVideos[activePreview].classList.remove('is-back');
  }

  function waitForVideoReady(video, callback) {
    if (video.readyState >= 2) {
      callback(true);
      return;
    }
    let done = false;
    function finish(ok) {
      if (done) return;
      done = true;
      video.removeEventListener('playing', onPlaying);
      window.clearTimeout(timer);
      callback(ok);
    }
    function onPlaying() {
      finish(video.readyState >= 2);
    }
    video.addEventListener('playing', onPlaying);
    const timer = window.setTimeout(function () {
      finish(video.readyState >= 2);
    }, 350);
  }

  function shaderTransition(onDone) {
    if (shaderState) {
      shaderState.cancel();
    }
    const outgoing = previewVideos[activePreview];
    const incoming = previewVideos[1 - activePreview];
    const canvas = document.createElement('canvas');
    canvas.className = 'work-preview-shader';
    let gl = null;
    try {
      previewStage.appendChild(canvas);
      gl = canvas.getContext('webgl', { alpha: false, antialias: false });
    } catch (e) {
      gl = null;
    }
    if (!gl || outgoing.readyState < 2 || incoming.readyState < 2) {
      canvas.remove();
      onDone();
      return;
    }

    const rect = previewStage.getBoundingClientRect();
    canvas.width = Math.min(720, Math.max(320, Math.round(rect.width * 1.5)));
    canvas.height = Math.round(canvas.width * rect.height / rect.width);

    const VS =
      'attribute vec2 aPos; varying vec2 vUv;' +
      'void main(){ vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);' +
      ' gl_Position = vec4(aPos, 0.0, 1.0); }';
    const FS =
      'precision mediump float;' +
      'varying vec2 vUv;' +
      'uniform sampler2D uTexA;' +
      'uniform sampler2D uTexB;' +
      'uniform float uProgress;' +
      'float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }' +
      'void main(){' +
      '  vec2 blocks = vec2(40.0, 52.0);' +
      '  vec2 cell = floor(vUv * blocks);' +
      '  vec2 local = fract(vUv * blocks);' +
      '  float rnd = hash(cell);' +
      // Ordered diagonal wave with per-cell jitter, not random noise
      '  float pos = (cell.x / blocks.x + cell.y / blocks.y) * 0.5;' +
      '  float th = clamp(pos + (rnd - 0.5) * 0.16, 0.0, 1.0);' +
      '  float t = smoothstep(th, th + 0.12, uProgress * 1.12);' +
      // Cells mid-flip squash the incoming frame into a stretched slice
      '  float flip = t * (1.0 - t) * 4.0;' +
      '  vec2 bUv = (cell + 0.5 + vec2((local.x - 0.5) * (1.0 - 0.5 * flip), 0.0)) / blocks;' +
      '  vec4 a = texture2D(uTexA, (cell + 0.5) / blocks);' +
      '  vec4 b = texture2D(uTexB, bUv);' +
      '  vec4 color = mix(a, b, t);' +
      // Brief brightness pop as each cell flips
      '  color.rgb += flip * 0.15;' +
      '  gl_FragColor = color;' +
      '}';

    function compile(type, src) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, src);
      gl.compileShader(shader);
      return shader;
    }
    const program = gl.createProgram();
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VS));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(program);
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );
    const aPos = gl.getAttribLocation(program, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    function makeTexture() {
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      return tex;
    }
    const texA = makeTexture();
    const texB = makeTexture();

    function upload(tex, video) {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      try {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video);
      } catch (e) { /* frame not ready — keep the last one */ }
    }

    gl.uniform1i(gl.getUniformLocation(program, 'uTexA'), 0);
    gl.uniform1i(gl.getUniformLocation(program, 'uTexB'), 1);
    gl.uniform1f(gl.getUniformLocation(program, 'uProgress'), 0);

    const state = { cancelled: false };
    shaderState = {
      cancel: function () {
        state.cancelled = true;
        canvas.remove();
        shaderState = null;
        onDone();
      }
    };

    const DURATION = 650;
    const start = performance.now();
    function frame(now) {
      if (state.cancelled) return;
      const linear = Math.min(1, (now - start) / DURATION);
      // ease-in-out so the wave accelerates in and settles out
      const progress = linear < 0.5
        ? 2 * linear * linear
        : 1 - Math.pow(-2 * linear + 2, 2) / 2;

      gl.activeTexture(gl.TEXTURE0);
      upload(texA, outgoing);
      gl.activeTexture(gl.TEXTURE1);
      upload(texB, incoming);
      gl.uniform1f(gl.getUniformLocation(program, 'uProgress'), progress);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      if (progress < 1) {
        requestAnimationFrame(frame);
      } else {
        canvas.remove();
        shaderState = null;
        onDone();
      }
    }
    requestAnimationFrame(frame);
  }

  function activateRow(row) {
    if (!previewPanel || !previewImage) return;
    // Clicking a row focuses it (tabindex=0), which fires focusin — don't
    // regenerate a new random shape/colour for a row that's already showing.
    const previousRow = activeRow;
    if (row === activeRow) return;
    activeRow = row;
    const mediaUrl = row.getAttribute('data-preview-media');
    activeVideoUrl = row.getAttribute('data-video') || '';

    const applyMedia = function (video) {
      if (!mediaUrl || !video) return;
      video.src = mediaUrl;
      // Poster is the still-GIF twin of the MP4 (shown until playback).
      video.poster =
        'assets/images/' + mediaUrl.split('/').pop().replace(/\.mp4$/i, '.gif');
      if (typeof video.load === 'function') video.load();
    };

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Switching directly between two cards (preview already showing another
    // row) runs the shader transition; entering fresh swaps directly.
    const isCardSwitch =
      previousRow !== null &&
      previousRow !== row &&
      previewPanel.classList.contains('is-active');

    if (reduceMotion || !isCardSwitch || previewVideos.length < 2) {
      applyMedia(previewVideos[activePreview] || previewImage);
    } else {
      const back = previewVideos[1 - activePreview];
      applyMedia(back);
      const playPromise = back.play();
      if (playPromise && typeof playPromise.catch === 'function') playPromise.catch(function () {});
      waitForVideoReady(back, function (ready) {
        if (!ready) {
          swapActivePreview(); // instant fallback
          return;
        }
        shaderTransition(function () {
          swapActivePreview();
        });
      });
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
    let color = projectColors[Math.floor(Math.random() * projectColors.length)];
    while (color === lastProjectColor) {
      color = projectColors[Math.floor(Math.random() * projectColors.length)];
    }
    lastProjectColor = color;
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
    activeRow = null;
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
      // Moving straight to another work row: keep the preview up without a
      // fade dip — the next row's mouseenter runs the shader transition.
      const nextRow =
        toElement && toElement.closest ? toElement.closest('.history-detail-row') : null;
      if (nextRow && nextRow !== row) {
        return;
      }
      deactivateRow();
    });
    row.addEventListener('focusin', function () { activateRow(row); });
    row.addEventListener('focusout', function () { deactivateRow(); });
    // Note: direct navigation removed — page-transition handler (below) handles
    // [data-case-study] clicks with the pixel wipe. Keeping this here would
    // bypass the transition and navigate instantly.
    row.setAttribute('tabindex', '0');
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

// Brand card pixel-reveal entrance animation
(function () {
  'use strict';

  const cards = document.querySelectorAll('.brand-card');
  if (!cards.length) return;

  const PIXEL_COLS = 14;
  const PIXEL_ROWS = 18;
  const REVEAL_DURATION = 950;

  // Shared SVG defs for clip paths
  const svgNS = 'http://www.w3.org/2000/svg';
  const svgDefs = document.createElementNS(svgNS, 'svg');
  svgDefs.setAttribute('width', '0');
  svgDefs.setAttribute('height', '0');
  svgDefs.setAttribute('style', 'position:absolute;pointer-events:none;');
  const defs = document.createElementNS(svgNS, 'defs');
  svgDefs.appendChild(defs);
  document.body.appendChild(svgDefs);

  function buildPixelGrid(cols, rows) {
    const squares = [];
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const centreX = (cols - 1) / 2;
        const centreY = (rows - 1) / 2;
        const distance = Math.sqrt((x - centreX) ** 2 + (y - centreY) ** 2);
        squares.push({ x, y, order: distance + Math.random() * 3 });
      }
    }
    squares.sort(function (a, b) { return a.order - b.order; });
    return squares;
  }

  function createClipPath(id, squares, cols, rows) {
    let clipPath = defs.querySelector('#' + id);
    if (!clipPath) {
      clipPath = document.createElementNS(svgNS, 'clipPath');
      clipPath.setAttribute('id', id);
      clipPath.setAttribute('clipPathUnits', 'objectBoundingBox');
      defs.appendChild(clipPath);
    }
    clipPath.innerHTML = '';
    for (let i = 0; i < squares.length; i++) {
      const sq = squares[i];
      const rect = document.createElementNS(svgNS, 'rect');
      rect.setAttribute('x', (sq.x / cols).toFixed(5));
      rect.setAttribute('y', (sq.y / rows).toFixed(5));
      rect.setAttribute('width', (1 / cols).toFixed(5));
      rect.setAttribute('height', (1 / rows).toFixed(5));
      clipPath.appendChild(rect);
    }
    return clipPath;
  }

  function hideVisual(visual, id) {
    createClipPath(id, [], PIXEL_COLS, PIXEL_ROWS);
    visual.style.clipPath = 'url(#' + id + ')';
  }

  function revealVisual(visual, squares, id) {
    const start = performance.now();
    const total = squares.length;

    function frame(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / REVEAL_DURATION, 1);
      // ease-out-quint
      const eased = 1 - Math.pow(1 - progress, 5);
      const count = Math.floor(eased * total);
      createClipPath(id, squares.slice(0, count), PIXEL_COLS, PIXEL_ROWS);
      if (progress < 1) {
        requestAnimationFrame(frame);
      } else {
        visual.style.clipPath = '';
      }
    }
    requestAnimationFrame(frame);
  }

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting && !entry.target.classList.contains('is-revealed')) {
        entry.target.classList.add('is-revealed');
        const visual = entry.target.querySelector('.brand-card_visual');
        const id = entry.target.getAttribute('data-pixel-clip');
        if (!visual || !id) return;
        const squares = buildPixelGrid(PIXEL_COLS, PIXEL_ROWS);
        entry.target.dataset.pixelSquares = JSON.stringify(squares);
        revealVisual(visual, squares, id);
      }
    });
  }, { threshold: 0.2, rootMargin: '0px 0px -50px 0px' });

  cards.forEach(function (card, index) {
    const visual = card.querySelector('.brand-card_visual');
    if (!visual) return;
    const id = 'brand-pixel-clip-' + index;
    card.setAttribute('data-pixel-clip', id);
    hideVisual(visual, id);
    observer.observe(card);
  });
})();

// Hero Lottie — cat + UFO scene
// Loads immediately but stays paused; only starts once the page transition
// after the loading screen has finished (so it lines up with the reveal).
(function () {
  'use strict';

  const container = document.getElementById('hero-lottie');
  if (!container || typeof window.lottie === 'undefined') return;

  let anim = null;
  let shouldStart = false;

  function start() {
    if (!anim) { shouldStart = true; return; }
    anim.goToAndPlay(0);
  }

  // Restart the Lottie on every page/loader transition-end (initial load,
  // returning from the game, etc.).
  document.addEventListener('momm:transition-end', start);
  window.addEventListener('momm:transition-end', start);

  fetch(container.getAttribute('data-src'))
    .then(function (response) { return response.json(); })
    .then(function (animationData) {
      anim = window.lottie.loadAnimation({
        container: container,
        renderer: 'svg',
        loop: true,
        autoplay: false,
        // Lets the scene fill the full-width box; its height is set in the CSS.
        rendererSettings: { preserveAspectRatio: 'none' },
        animationData: animationData
      });

      // If the loading screen is still active, wait for the transition-end
      // event. Otherwise start immediately.
      const loader = document.getElementById('momm-loader');
      const inLoaderMode = loader && loader.shadowRoot && (function () {
        const inner = loader.shadowRoot.getElementById('loader');
        return inner && inner.style.display !== 'none';
      })();

      if (!inLoaderMode || shouldStart) {
        start();
      }
      // else: stay paused until momm:transition-end fires — i.e. only play
      // once the loading screen has finished revealing the site.
    })
    .catch(function () {
      // If the animation cannot load the hero simply shows without it.
    });
})();

// Game-like UI sound effects (Web Audio synth — no audio files needed).
// Hover: short rising blip. Click: two-tone "select" chirp.
// Browsers only allow audio after a user gesture, so sounds stay silent
// until the first tap/click/keypress unlocks the AudioContext.
// Opt out per element/section with data-sound="off".
(function () {
  'use strict';

  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;

  const SELECTOR =
    'a, button, summary, [role="button"], [data-close-lightbox], .history-detail-row, .brand-card';
  let ctx = null;
  let master = null;
  let lastHoverAt = 0;

  function ensureCtx() {
    if (!ctx) {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.15; // overall volume — turn down if too loud
      master.connect(ctx.destination);
      window.__sfxCount = 0;
    }
    return ctx;
  }

  function tone(options) {
    const ac = ensureCtx();
    if (ac.state !== 'running') {
      ac.resume(); // no sound yet: browsers block audio before user gesture
      if (!options.force) return; // clicks may force: scheduled tones play on unlock
    }
    const type = options.type || 'square';
    const from = options.from || 440;
    const to = options.to || null;
    const dur = options.dur || 0.08;
    const delay = options.delay || 0;
    const vol = options.vol || 0.6;
    const t = ac.currentTime + delay;

    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, t);
    if (to) osc.frequency.exponentialRampToValueAtTime(Math.max(to, 1), t + dur);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t);
    osc.stop(t + dur + 0.02);
    window.__sfxCount += 1;
  }

  let hoverAudio = null;
  function hoverSound() {
    // Hover sound: button UI tick (MP3, ~100ms). A new hover stops the
    // previous one so ticks never stack while sweeping links.
    if (window.__mommSound !== true) return; // respect "enter without sound"
    try {
      if (hoverAudio) {
        hoverAudio.pause();
        hoverAudio.currentTime = 0;
      }
      hoverAudio = new Audio('assets/sounds/button-ui-hover.mp3');
      hoverAudio.volume = 0.35;
      hoverAudio.play().catch(function () {
        tone({ type: 'sine', from: 800, to: 450, dur: 0.1, vol: 0.6 });
      });
      window.__sfxCount = (window.__sfxCount || 0) + 1;
    } catch (e) {
      tone({ type: 'sine', from: 800, to: 450, dur: 0.1, vol: 0.6 });
    }
  }

  let clickAudio = null;
  function clickSound() {
    // Click sound: 90s game UI sound (MP3, ~1s). Falls back to the synth
    // big-treasure arpeggio if audio playback is blocked.
    if (window.__mommSound !== true) return; // respect "enter without sound"
    const synthFallback = function () {
      [659, 784, 988, 1319, 1568].forEach(function (freq, i) {
        tone({ type: 'square', from: freq, dur: 0.1, delay: i * 0.07, vol: 0.55, force: true });
      });
      tone({ type: 'square', from: 2093, dur: 0.35, delay: 0.38, vol: 0.55, force: true });
    };
    try {
      if (clickAudio) {
        clickAudio.pause();
        clickAudio.currentTime = 0;
      }
      clickAudio = new Audio('assets/sounds/game-ui-click.mp3');
      clickAudio.volume = 0.4;
      clickAudio.play().catch(synthFallback);
      window.__sfxCount = (window.__sfxCount || 0) + 1;
    } catch (e) {
      synthFallback();
    }
  }

  function arrowClickSound(el) {
    // Snappy direction-aware blip for the testimonial slider arrows:
    // next slides up, prev slides down.
    if (window.__mommSound !== true) return; // respect "enter without sound"
    if (el.classList.contains('is-next')) {
      tone({ type: 'square', from: 600, to: 950, dur: 0.08, vol: 0.5, force: true });
    } else {
      tone({ type: 'square', from: 950, to: 600, dur: 0.08, vol: 0.5, force: true });
    }
  }

  const pointerCache = new WeakMap();
  function hasPointerCursor(el) {
    if (!pointerCache.has(el)) {
      pointerCache.set(el, getComputedStyle(el).cursor === 'pointer');
    }
    return pointerCache.get(el);
  }

  function findTarget(event) {
    if (!event.target || typeof event.target.closest !== 'function') return null;
    if (event.target.closest('[data-sound="off"]')) return null;
    const semantic = event.target.closest(SELECTOR);
    if (semantic) return semantic;
    // Fallback for custom clickable elements: the topmost ancestor (within
    // 10 levels) whose cursor is a pointer — e.g. the lightbox backdrop.
    let found = null;
    let el = event.target;
    for (let i = 0; i < 10 && el && el.nodeType === 1; i++) {
      if (hasPointerCursor(el)) found = el;
      else if (found) break;
      el = el.parentElement;
    }
    return found;
  }

  // Play once per element entry: mouseover re-fires when crossing between
  // child elements inside the same link/button, so track the hovered element.
  let hoverEl = null;
  document.addEventListener('mouseover', function (event) {
    const el = findTarget(event);
    if (!el || el === hoverEl) return;
    hoverEl = el;
    const now = performance.now();
    if (now - lastHoverAt < 50) return; // throttle rapid hover sweeps
    lastHoverAt = now;
    hoverSound();
  });

  document.addEventListener('mouseout', function (event) {
    const el = findTarget(event);
    if (!el || el !== hoverEl) return;
    if (!event.relatedTarget || !el.contains(event.relatedTarget)) {
      hoverEl = null;
    }
  });

  document.addEventListener('click', function (event) {
    const el = findTarget(event);
    if (!el) return;
    if (el.classList.contains('testimonial-arrow')) {
      arrowClickSound(el); // slider arrows get their own snappy sound
    } else {
      clickSound();
    }
  });

  ['pointerdown', 'keydown', 'touchstart', 'wheel'].forEach(function (type) {
    document.addEventListener(type, function () { ensureCtx().resume(); }, { once: true });
  });
})();

// Page-change fanfare (retro arcade stage clear, MP3 ~1.6s). Clicking a link
// that navigates to another page on this site sets a flag; the page that
// lands plays the fanfare on load (the click page itself would unload and
// cut the sound off). Autoplay after a recent click on the domain is allowed
// by browsers; if blocked, it stays silent — no error.
(function () {
  'use strict';

  try {
    if (sessionStorage.getItem('momm-stage-clear') === '1') {
      sessionStorage.removeItem('momm-stage-clear');
      // Respect "enter without sound": only play the transition fanfare when
      // the user has sound turned on (persisted by the loader).
      if (sessionStorage.getItem('momm-sound') === '1') {
        const fanfare = new Audio('assets/sounds/stage-clear.mp3');
        fanfare.volume = 0.35;
        fanfare.play().catch(function () { /* autoplay blocked — stay silent */ });
      }
    }
  } catch (e) { /* sessionStorage unavailable */ }

  document.addEventListener('click', function (event) {
    const a = event.target && event.target.closest ? event.target.closest('a[href]') : null;
    if (!a) return;
    const href = a.getAttribute('href') || '';
    if (!href || href.charAt(0) === '#' || a.target === '_blank') return;
    if (/^(mailto:|tel:)/i.test(href)) return;
    if (/^https?:/i.test(href) && a.origin !== window.location.origin) return;
    try { sessionStorage.setItem('momm-stage-clear', '1'); } catch (e) { /* ignore */ }
  }, true);
})();




// CTA button face-grid hover: inject the same .edge/.face grid used by the
// loader's pixel buttons, and pick a fresh colour from the site's bank on every
// hover/focus so the grid reveals a new colour each time.
(function () {
  'use strict';
  const BANK = ['#FFD400', '#2EC4FF', '#FF6BFF', '#7BF23A', '#FF8A00'];
  const selectors = '.pixel-btn, .nav_cta, .footer-cta, .button, .cs-tool-btn, .testimonial-arrow, .nav_menu-button';

  document.querySelectorAll(selectors).forEach(function (btn) {
    if (btn.querySelector('.edge')) return;

    const grid = Array.from({ length: 72 }, function (_, p) {
      return '<i style="--d:' + ((3 - Math.floor(p / 18)) * 0.06).toFixed(2) + 's"></i>';
    }).join('');

    btn.classList.add('has-face');
    btn.insertAdjacentHTML('afterbegin', '<i class="edge" aria-hidden="true"><i class="face">' + grid + '</i></i>');

    let last = null;
    function pick() {
      let next = last;
      while (next === last && BANK.length > 1) {
        next = BANK[Math.floor(Math.random() * BANK.length)];
      }
      last = next;
      btn.style.setProperty('--btn-accent', next);
    }
    btn.addEventListener('mouseenter', pick);
    btn.addEventListener('focus', pick);
  });
})();

// Pixel page transition (pixel-transition.webflow.io clone, in-site colours).
// A full-screen 12×8 grid of colour tiles covers the page when an internal
// link is clicked, the navigation happens once covered, then the incoming
// page reveals as the tiles fade out in a random stagger. Reverse on load.
(function () {
  'use strict';

  const grid = document.querySelector('.page-transition');
  if (!grid) return;

  // Only cover/reveal when we actually arrived via a transition; a direct
  // load or a link from elsewhere just shows the page.
  let viaTransition = false;
  try {
    viaTransition = sessionStorage.getItem('momm-page-transition') === '1';
    if (viaTransition) sessionStorage.removeItem('momm-page-transition');
  } catch (e) { /* ignore */ }

  const BANK = ['#FFD400', '#2EC4FF', '#FF6BFF', '#7BF23A', '#FF8A00'];
  const COLS = 12;
  const ROWS = 8;
  const DURATION_MS = 550;

  // Pixel icons that can appear centred inside a tile (same set as the
  // loading-screen wipe — heart, star, face, cup — drawn as 12×12 pixel rects).
  const ICONS = {
    heart: [[3,2,2],[7,2,2],[2,3,8],[2,4,8],[2,5,8],[3,6,6],[4,7,4],[5,8,2]],
    star: [[5,2,2],[5,3,2],[2,4,8],[3,5,6],[4,6,4],[3,7,6],[3,8,2],[7,8,2]],
    face: [[4,2,4],[3,3,6],[2,4,2],[5,4,2],[8,4,2],[2,5,8],[2,6,2],[5,6,2],[8,6,2],[2,7,3],[7,7,3],[3,8,6],[4,9,4]],
    cup: [[4,2,1],[7,2,1],[3,3,1],[6,3,1],[2,5,7],[2,6,8],[2,7,6],[9,7,1],[2,8,7],[2,9,6]]
  };
  const ICON_KEYS = Object.keys(ICONS);
  function iconPath(name) {
    const cells = ICONS[name];
    if (!cells) return '';
    return cells.map(function (quad) { return 'M' + quad[0] + ' ' + quad[1] + 'h' + quad[2] + 'v1h-' + quad[2] + 'z'; }).join('');
  }
  function rndForIndex(i) {
    const s = Math.sin(i * 127.1 + 3) * 43758.5453;
    return s - Math.floor(s);
  }

  // Build the 96 tiles once, each stamped with a random bank colour and a
  // random animation delay (staggered so the cover/reveal looks pixelated).
  let tiles = [...grid.children];
  if (!tiles.length) {
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const tile = document.createElement('div');
        tile.className = 'page-transition__tile';
        grid.appendChild(tile);
      }
    }
    tiles = [...grid.children];
  }

  function assignDelays(max) {
    // random permutation of 0..71 (scaled) = GSAP's stagger {amount, from:'random'}
    const delays = tiles.map((_, i) => i);
    for (let i = delays.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = delays[i];
      delays[i] = delays[j];
      delays[j] = t;
    }
    tiles.forEach(function (tile, idx) {
      tile.style.transitionDelay = (delays[idx] / delays.length) * max + 'ms';
    });
  }

  function colourTiles() {
    tiles.forEach(function (tile, idx) {
      tile.style.backgroundColor = BANK[Math.floor(Math.random() * BANK.length)];
      // ~1 in 3 tiles gets a small centred pixel icon (the "stickers").
      // Clear any previous icon first so a re-cover gets a fresh set.
      const prev = tile.querySelector('.page-transition__icon');
      if (prev) prev.remove();
      if (rndForIndex(idx + 500) < 0.32) {
        const key = ICON_KEYS[Math.floor(rndForIndex(idx + 999) * ICON_KEYS.length * 10) % ICON_KEYS.length];
        const ns = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(ns, 'svg');
        svg.setAttribute('viewBox', '0 0 12 12');
        svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
        svg.setAttribute('class', 'page-transition__icon');
        svg.setAttribute('aria-hidden', 'true');
        svg.setAttribute('shape-rendering', 'crispEdges');
        const path = document.createElementNS(ns, 'path');
        path.setAttribute('d', iconPath(key));
        path.setAttribute('fill', '#000');
        svg.appendChild(path);
        tile.appendChild(svg);
      }
    });
  }

  function cover(callback) {
    colourTiles();
    assignDelays(DURATION_MS);
    grid.style.pointerEvents = 'auto';
    tiles.forEach(function (tile) { tile.style.opacity = '1'; });
    window.setTimeout(callback, DURATION_MS + 80);
  }

  function finishReveal() {
    grid.style.pointerEvents = 'none';
    window.dispatchEvent(new CustomEvent('momm:transition-end'));
  }

  function reveal() {
    if (tiles.length === 0) {
      finishReveal();
      return;
    }
    assignDelays(DURATION_MS);
    tiles.forEach(function (tile) { tile.style.opacity = '0'; });
    window.setTimeout(finishReveal, DURATION_MS + 80);
  }

  // Reveal on load — only when we arrived via a transition. Tiles start
  // covered so there's no flash of the new page, then fade out randomly.
  (function initialReveal() {
    if (!viaTransition) {
      // Direct load: still signal that any entrance-dependent effects can run.
      finishReveal();
      return;
    }
    if (tiles.length === 0) {
      finishReveal();
      return;
    }
    colourTiles();
    tiles.forEach(function (tile) { tile.style.opacity = '1'; });
    assignDelays(DURATION_MS);
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        tiles.forEach(function (tile) { tile.style.opacity = '0'; });
        window.setTimeout(finishReveal, DURATION_MS + 80);
      });
    });
  })();

  // Intercept internal navigations only; let everything else behave normally
  // (anchors, external links, mailto/tel, new tabs, modified clicks).
  document.addEventListener('click', function (event) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    let destination = null;

    const link = event.target && event.target.closest ? event.target.closest('a[href]') : null;
    if (link) {
      const href = link.getAttribute('href') || '';
      if (!href || href.charAt(0) === '#' || link.target === '_blank') return;
      if (/^(mailto:|tel:)/i.test(href)) return;
      if (/^https?:/i.test(href) && link.origin !== window.location.origin) return;
      destination = href;
    } else {
      // Work row → case study (no anchor; navigates via JS).
      const row = event.target && event.target.closest ? event.target.closest('[data-case-study]') : null;
      if (row) destination = row.getAttribute('data-case-study');
    }

    if (!destination) return;

    event.preventDefault();
    try { sessionStorage.setItem('momm-page-transition', '1'); } catch (e) { /* ignore */ }
    cover(function () {
      window.location.href = destination;
    });
  }, true);

  // Back/forward cache: reload so the reveal runs again instead of the
  // frozen covered frame.
  window.addEventListener('pageshow', function (event) {
    if (event.persisted) window.location.reload();
  });
})();

// Hero ground line: keep our full-width rule exactly aligned with the
// animation's own ground line (same Y + thickness) at any window size by
// measuring the Lottie's internal line from the rendered SVG each round.
(function () {
  'use strict';

  const section = document.querySelector('.section-hero');
  const lottie = document.querySelector('.hero-lottie');
  const ground = document.querySelector('.hero-ground');
  if (!section || !lottie || !ground) return;

  function findAnimLine(svg) {
    if (!svg) return null;
    const sectionRect = section.getBoundingClientRect();
    const lottieRect = lottie.getBoundingClientRect();
    let best = null;
    svg.querySelectorAll('*').forEach(function (el) {
      const b = el.getBoundingClientRect();
      // wide (most of the scene), thin, in the lower part of the scene
      if (b.width > lottieRect.width * 0.7 && b.height <= 6 && b.top > lottieRect.top + lottieRect.height * 0.6) {
        if (!best || b.top < best.top) best = b;
      }
    });
    return best;
  }

  function syncGroundLine() {
    const svg = lottie.querySelector('svg');
    const sectionRect = section.getBoundingClientRect();
    const line = findAnimLine(svg);
    if (!line) return;

    const top = line.top - sectionRect.top;
    const height = Math.max(1, Math.round(line.height));
    ground.style.top = top + 'px';
    ground.style.height = height + 'px';
  }

  function schedule() {
    requestAnimationFrame(syncGroundLine);
  }

  schedule();
  window.addEventListener('load', schedule);
  window.addEventListener('resize', schedule);

  // The Lottie SVG sizes itself after load/anim start; re-sync a few times.
  [100, 400, 800, 1500, 2500].forEach(function (ms) {
    window.setTimeout(schedule, ms);
  });

  if (window.ResizeObserver) {
    new ResizeObserver(schedule).observe(section);
  }
})();
