
// Global page transition using MOMM loader's wipe canvas
// Works on all pages: intercepts internal HTML navigation, runs pixel wipe, then navigates.
// On arrival with pending wipe data, does reverse reveal.
(function(){
  'use strict';
  // Don't run inside loader's shadow or if reduced motion
  var MQ = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  if (MQ && MQ.matches) return;

  function getLoaderWipe(){
    var el = document.getElementById("momm-loader");
    if (!el || !el.shadowRoot) return null;
    var wipe = el.shadowRoot.getElementById("wipe");
    return wipe || null;
  }

  // Store wipe origin for next page to do reveal
  function onLeave(e){
    var a = e.currentTarget;
    var href = a.getAttribute("href");
    if (!href) return;
    // skip external, hash-only, mailto, tel, target_blank, download
    if (a.target === "_blank" || a.hasAttribute("download")) return;
    if (href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return;
    if (/^https?:\/\//i.test(href) && new URL(href, location.href).origin !== location.origin) return;
    if (!href.endsWith(".html") && href.indexOf(".html#") === -1 && href !== "index.html" && href !== "/" && !href.startsWith("/") ) {
      // also allow root-relative without extension? check if it's internal html-like
      // Only handle links that look like pages, not assets
      if (href.includes(".") ) return; // has extension that's not html
    }
    // if middle-click or cmd/ctrl
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

    var rect = a.getBoundingClientRect();
    try {
      sessionStorage.setItem("momm-wipe", JSON.stringify({x: rect.left + rect.width/2, y: rect.top + rect.height/2, t: Date.now()}));
    } catch(_e) {}

    // Try to use loader's wipe if available and loader is in site mode (not showing intro)
    var loaderEl = document.getElementById("momm-loader");
    var inSiteMode = loaderEl && loaderEl.shadowRoot && (function(){
      var loaderInner = loaderEl.shadowRoot.getElementById("loader");
      return loaderInner && loaderInner.style.display === "none";
    })();

    // If loader exists and already in site mode, we can attempt to trigger its wipe
    // But its API is internal; instead we use our own overlay as fallback that always works.
    // Use our own overlay to guarantee coverage even when loader not yet mounted
    e.preventDefault();
    var hrefAbs = a.href;

    // Create overlay canvas for exit transition
    var canvas = document.createElement("canvas");
    canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:2147483000;pointer-events:none;";
    document.body.appendChild(canvas);

    // Simple pixel wipe inspired by loader: expand squares from click point
    var ctx = canvas.getContext("2d");
    var DPR = Math.min(2, window.devicePixelRatio||1);
    function resize(){ canvas.width = Math.round(innerWidth*DPR); canvas.height = Math.round(innerHeight*DPR); canvas.style.width = innerWidth+"px"; canvas.style.height = innerHeight+"px"; ctx.setTransform(DPR,0,0,DPR,0,0); }
    resize();

    var COLORS = ["#ff2d6f","#2f55ff","#ffd400","#2ee8ff","#ff9be6","#7bf23a"];
    var cx = rect.left + rect.width/2;
    var cy = rect.top + rect.height/2;
    var cols = innerWidth < 640 ? 8 : 15;
    var cw = innerWidth / cols;
    var rows = Math.ceil(innerHeight / cw);
    var maxDist = Math.hypot(Math.max(cx, innerWidth-cx), Math.max(cy, innerHeight-cy));
    var start = performance.now();
    var dur = 600; // ms to cover

    function rnd(i){ var s = Math.sin(i*127.1+3)*43758.5453; return s - Math.floor(s); }

    function frame(now){
      var p = Math.min(1, (now - start)/dur);
      ctx.clearRect(0,0,innerWidth, innerHeight);
      for (var c=0; c<cols*rows; c++){
        var col = c % cols, row = Math.floor(c/cols);
        var x = col*cw, y = row*cw;
        var d = Math.hypot(x+cw/2 - cx, y+cw/2 - cy) / maxDist * 0.4 + rnd(c)*0.1;
        var b = (p - d) / 0.1;
        if (b <= 0) continue;
        var k = b >= 1 ? 1 : b > 0.5 ? 0.75 : 0.4;
        var s2 = cw * (1 - k) / 2;
        ctx.fillStyle = "#000";
        ctx.fillRect(x+s2-0.4, y+s2-0.4, cw*k+0.8, cw*k+0.8);
        ctx.fillStyle = COLORS[(col + row*2) % 6];
        ctx.fillRect(x+s2+0.4, y+s2+0.4, cw*k-0.8, cw*k-0.8);
      }
      if (p < 1) requestAnimationFrame(frame);
      else {
        location.href = hrefAbs;
      }
    }
    requestAnimationFrame(frame);
  }

  function bind(){
    document.querySelectorAll('a[href]').forEach(function(a){ a.addEventListener('click', onLeave); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind);
  else bind();

  // On arrival, if we came from a wipe, do a reverse reveal (cover then uncover)
  try {
    var raw = sessionStorage.getItem("momm-wipe");
    if (raw) {
      var data = JSON.parse(raw);
      // Only if recent (<3s)
      if (Date.now() - data.t < 3000) {
        sessionStorage.removeItem("momm-wipe");
        // Don't reveal if this page is still showing loader intro (it will wipe itself anyway)
        var loaderEl = document.getElementById("momm-loader");
        var showingLoader = loaderEl && loaderEl.shadowRoot && (function(){
          var inner = loaderEl.shadowRoot.getElementById("loader");
          return inner && inner.style.display !== "none";
        })();
        if (!showingLoader) {
          // Do quick cover->reveal
          var canvas2 = document.createElement("canvas");
          canvas2.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:2147483000;pointer-events:none;";
          document.body.appendChild(canvas2);
          var ctx2 = canvas2.getContext("2d");
          var DPR2 = Math.min(2, window.devicePixelRatio||1);
          function resize2(){ canvas2.width = Math.round(innerWidth*DPR2); canvas2.height = Math.round(innerHeight*DPR2); canvas2.style.width = innerWidth+"px"; canvas2.style.height = innerHeight+"px"; ctx2.setTransform(DPR2,0,0,DPR2,0,0); }
          resize2();
          var COLORS2 = ["#ff2d6f","#2f55ff","#ffd400","#2ee8ff","#ff9be6","#7bf23a"];
          var cx2 = data.x, cy2 = data.y;
          var cols2 = innerWidth < 640 ? 8 : 15;
          var cw2 = innerWidth / cols2;
          var rows2 = Math.ceil(innerHeight / cw2);
          var maxDist2 = Math.hypot(Math.max(cx2, innerWidth-cx2), Math.max(cy2, innerHeight-cy2));
          var start2 = performance.now();
          var dur2 = 700;
          function rnd2(i){ var s = Math.sin(i*127.1+3)*43758.5453; return s - Math.floor(s); }
          // First paint full cover instantly, then shrink
          function frame2(now){
            var p = Math.min(1, (now - start2)/dur2);
            var out = p; // 0->1 uncover
            ctx2.clearRect(0,0,innerWidth, innerHeight);
            if (out >= 1) { canvas2.remove(); return; }
            for (var c=0; c<cols2*rows2; c++){
              var col = c % cols2, row = Math.floor(c/cols2);
              var x = col*cw2, y = row*cw2;
              var d = Math.hypot(x+cw2/2 - cx2, y+cw2/2 - cy2) / maxDist2 * 0.4 + rnd2(c)*0.1;
              // reverse: start fully covered, then shrink from edges inward
              var b = 1 - (out - d)/0.1;
              if (b <= 0) continue;
              if (b > 1) b = 1;
              var k = b >= 1 ? 1 : b > 0.5 ? 0.75 : 0.4;
              var s2 = cw2 * (1 - k) / 2;
              // keep slightly visible during reveal
              ctx2.fillStyle = "#000";
              ctx2.fillRect(x+s2-0.4, y+s2-0.4, cw2*k+0.8, cw2*k+0.8);
              ctx2.fillStyle = COLORS2[(col + row*2) % 6];
              ctx2.fillRect(x+s2+0.4, y+s2+0.4, cw2*k-0.8, cw2*k-0.8);
            }
            requestAnimationFrame(frame2);
          }
          // Small delay to let page paint first
          requestAnimationFrame(function(){ requestAnimationFrame(frame2); });
        }
      } else {
        sessionStorage.removeItem("momm-wipe");
      }
    }
  } catch(_e) {}
})();
