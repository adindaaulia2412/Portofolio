/* ============================================================
   Adinda Aulia — Portfolio · interactions
   ============================================================ */
(function () {
  'use strict';

  /* ---------- Year ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Sticky nav ---------- */
  var nav = document.getElementById('nav');
  var toTop = document.getElementById('toTop');

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (nav) nav.classList.toggle('scrolled', y > 30);
    if (toTop) toTop.classList.toggle('show', y > 560);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  var toggle = document.getElementById('navToggle');
  var menu = document.getElementById('navMenu');

  function closeMenu() {
    if (!menu) return;
    menu.classList.remove('open');
    if (toggle) {
      toggle.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Buka menu');
    }
  }

  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      var open = menu.classList.toggle('open');
      toggle.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
    });
    menu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', closeMenu);
    });
    document.addEventListener('click', function (e) {
      if (!menu.contains(e.target) && !toggle.contains(e.target)) closeMenu();
    });
    window.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });
  }

  /* ---------- Active nav link on scroll ---------- */
  var sections = Array.prototype.slice.call(document.querySelectorAll('main section[id]'));
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav__link'));

  function setActive() {
    var pos = (window.scrollY || window.pageYOffset) + 120;
    var current = sections[0] ? sections[0].id : '';
    sections.forEach(function (s) {
      if (s.offsetTop <= pos) current = s.id;
    });
    // bottom of page -> last section
    if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 4 && sections.length) {
      current = sections[sections.length - 1].id;
    }
    links.forEach(function (l) {
      l.classList.toggle('is-active', l.getAttribute('href') === '#' + current);
    });
  }
  window.addEventListener('scroll', setActive, { passive: true });
  setActive();

  /* ---------- Reveal on scroll ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
    revealEls.forEach(function (el, i) {
      el.style.transitionDelay = (Math.min(i % 6, 5) * 60) + 'ms';
      io.observe(el);
    });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- Back to top ---------- */
  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------- Lightbox ---------- */
  var lightbox = document.getElementById('lightbox');
  var lbImg = document.getElementById('lightboxImg');
  var lbLink = document.getElementById('lightboxLink');
  var lbClose = document.getElementById('lightboxClose');

  function openLightbox(src, link, alt) {
    if (!lightbox) return;
    lbImg.src = src;
    lbImg.alt = alt || 'Pratinjau';
    if (link) {
      lbLink.href = link;
      lbLink.style.display = '';
    } else {
      lbLink.style.display = 'none';
    }
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('.gal, .cert').forEach(function (card) {
    card.addEventListener('click', function () {
      var img = card.querySelector('img');
      openLightbox(
        card.getAttribute('data-full'),
        card.getAttribute('data-link'),
        img ? img.alt : ''
      );
    });
  });

  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });
  }
  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeLightbox();
  });

  /* ---------- Graceful handling for missing thumbnails ---------- */
  document.querySelectorAll('.work__media img').forEach(function (img) {
    img.addEventListener('error', function () {
      var media = img.closest('.work__media');
      if (media) media.classList.add('no-img');
    });
  });

  /* ---------- Video Modal ---------- */
  var vidModal = document.getElementById('vidModal');
  var vidFrame = document.getElementById('vidModalFrame');
  var vidClose = document.getElementById('vidModalClose');

  function openVideo(src) {
    if (!vidModal || !vidFrame) return;
    vidFrame.src = src;
    vidModal.classList.add('open');
    vidModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeVideo() {
    if (!vidModal || !vidFrame) return;
    vidModal.classList.remove('open');
    vidModal.setAttribute('aria-hidden', 'true');
    vidFrame.src = 'about:blank';
    document.body.style.overflow = '';
  }

  // Buttons with data-video (films, production videos)
  document.querySelectorAll('[data-video]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      var src = el.getAttribute('data-video');
      if (src) {
        e.preventDefault();
        openVideo(src);
      }
    });
  });

  // Clicking a work thumbnail opens the video (find sibling button's data-video)
  document.querySelectorAll('.work__media').forEach(function (media) {
    media.style.cursor = 'pointer';
    media.addEventListener('click', function () {
      var btn = media.closest('.work') ? media.closest('.work').querySelector('[data-video]') : null;
      if (btn) openVideo(btn.getAttribute('data-video'));
    });
  });

  // Reels: add play badge + make them open Drive preview in video modal
  var playBadgeSVG = '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>';
  document.querySelectorAll('.gal').forEach(function (card) {
    var link = card.getAttribute('data-link');
    if (!link) return;
    // Convert Drive /view URL to /preview embed
    var preview = link.replace(/\/view(\?.*)?$/, '/preview');
    var badge = document.createElement('span');
    badge.className = 'play-badge';
    badge.innerHTML = playBadgeSVG;
    card.appendChild(badge);
    // Double-click / long-press alternative: clicking badge opens video
    badge.style.pointerEvents = 'auto';
    badge.addEventListener('click', function (e) {
      e.stopPropagation();
      openVideo(preview);
    });
  });

  if (vidClose) vidClose.addEventListener('click', closeVideo);
  if (vidModal) {
    vidModal.addEventListener('click', function (e) {
      if (e.target === vidModal) closeVideo();
    });
  }
  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeVideo();
  });
})();
