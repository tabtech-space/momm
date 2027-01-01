// Instagram auto-feed (Option 3): replaces the static placeholder marquee
// items with the latest posts/Reels from /api/instagram (Graph API proxy).
// If the API is not configured or fails, the static HTML items are left as-is.
(function () {
  'use strict';

  function buildGroup(items) {
    var group = document.createElement('div');
    group.className = 'instagram-marquee-group';

    items.forEach(function (item, index) {
      var link = document.createElement('a');
      link.className = 'instagram-marquee-item instagram-feed-item';
      link.href = item.permalink;
      link.target = '_blank';
      link.rel = 'noopener';
      link.setAttribute(
        'aria-label',
        item.video ? 'Watch on Instagram' : 'View on Instagram'
      );

      var img = document.createElement('img');
      img.src = item.image;
      img.alt = item.caption ? item.caption.slice(0, 80) : 'Instagram post ' + (index + 1);
      img.className = 'instagram-image';
      img.loading = 'lazy';
      link.appendChild(img);

      if (item.video) {
        var badge = document.createElement('span');
        badge.className = 'instagram-video-play';
        badge.setAttribute('aria-hidden', 'true');
        badge.innerHTML =
          '<svg width="48" height="48" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<rect width="32" height="32" rx="16" fill="white"/>' +
          '<path d="M22.5 15.134C23.1667 15.5189 23.1667 16.4811 22.5 16.866L13.5 22.0622C12.8333 22.4471 12 21.966 12 21.1962V10.8038C12 10.034 12.8333 9.55292 13.5 9.93782L22.5 15.134Z" fill="black"/></svg>';
        link.appendChild(badge);
      }

      group.appendChild(link);
    });

    return group;
  }

  function render(items) {
    if (!items || !items.length) return false;
    var track = document.querySelector('.instagram-marquee-track');
    if (!track) return false;

    var group = buildGroup(items);
    track.replaceChildren(group);
    // Two extra copies so the translateX(-1 group) loop is seamless.
    for (var i = 0; i < 2; i++) {
      var clone = group.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      track.appendChild(clone);
    }
    var groupWidth = group.getBoundingClientRect().width;
    if (groupWidth) {
      track.style.setProperty('--marquee-distance', -groupWidth + 'px');
    }
    return true;
  }

  // Exposed for debugging/testing with sample data.
  window.__renderInstagramFeed = render;

  document.addEventListener('DOMContentLoaded', function () {
    fetch('/api/instagram')
      .then(function (response) {
        if (!response.ok) throw new Error('Instagram feed unavailable: ' + response.status);
        return response.json();
      })
      .then(function (data) {
        render(data.items);
      })
      .catch(function () {
        // API not configured / unreachable — keep the static placeholder items.
      });
  });
})();
