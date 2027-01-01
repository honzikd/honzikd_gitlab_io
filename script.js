// Small vanilla JS niceties. The site works fully without JS.
document.addEventListener('DOMContentLoaded', function () {
  // Footer year + last-updated timestamp (from the server's Last-Modified,
  // so it refreshes automatically on every deploy)
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
  var updatedEl = document.getElementById('updated');
  if (updatedEl) {
    var lm = new Date(document.lastModified);
    updatedEl.textContent = isNaN(lm)
      ? document.lastModified
      : lm.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
  }

  // Mobile menu toggle
  var toggle = document.getElementById('menu-toggle');
  var menu = document.querySelector('.menu');
  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      menu.classList.toggle('open');
    });
  }

  // Dark mode toggle, remembered in localStorage; defaults to system preference.
  // All .theme-toggle buttons (sidebar pill + mobile top-bar icon) stay in sync.
  var themeBtns = document.querySelectorAll('.theme-toggle');
  if (themeBtns.length) {
    var saved = null;
    try { saved = localStorage.getItem('theme'); } catch (e) {}
    var dark = saved
      ? saved === 'dark'
      : window.matchMedia('(prefers-color-scheme: dark)').matches;

    // Label buttons: text pill shows the action ("Dark mode" in light mode,
    // "Light mode" in dark mode); the icon button swaps moon/sun.
    function updateLabels() {
      var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      themeBtns.forEach(function (btn) {
        if (btn.classList.contains('theme-icon')) {
          btn.textContent = isDark ? '☀' : '☾';
        } else {
          btn.textContent = isDark ? btn.dataset.labelDark : btn.dataset.labelLight;
        }
      });
    }

    if (dark) document.documentElement.setAttribute('data-theme', 'dark');
    updateLabels();
    themeBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        if (isDark) {
          document.documentElement.removeAttribute('data-theme');
        } else {
          document.documentElement.setAttribute('data-theme', 'dark');
        }
        try { localStorage.setItem('theme', isDark ? 'light' : 'dark'); } catch (e) {}
        updateLabels();
      });
    });
  }

  // Highlight the current page/section in the left menu: full-page links by
  // filename, anchor links (#gallery, #about) by URL hash / scroll position.
  var page = location.pathname.split('/').pop() || 'index.html';
  var menuLinks = [];
  document.querySelectorAll('.menu ul a').forEach(function (a) {
    var href = a.getAttribute('href') || '';
    var i = href.indexOf('#');
    var file = i >= 0 ? href.slice(0, i) : href;
    var hash = i >= 0 ? href.slice(i) : null;
    if (file === page || file === '') menuLinks.push({ a: a, hash: hash });
  });
  function setActive(target) {
    menuLinks.forEach(function (l) { l.a.classList.toggle('active', l === target); });
  }
  function spy() {
    var target = null;
    menuLinks.forEach(function (l) {
      if (!l.hash) {
        if (l.a.getAttribute('href') === page) target = target || l;
      } else {
        var el = document.querySelector(l.hash);
        if (el && el.getBoundingClientRect().top <= 120) target = l;
      }
    });
    if (location.hash) {
      for (var k = 0; k < menuLinks.length; k++) {
        if (menuLinks[k].hash === location.hash) { target = menuLinks[k]; break; }
      }
    }
    setActive(target);
  }
  spy();
  window.addEventListener('scroll', spy, { passive: true });
  window.addEventListener('hashchange', spy);

  // E-mail links: the mailto: address is assembled only on click, so the raw
  // HTML never contains a harvestable mailto: or plain address.
  document.querySelectorAll('a.email').forEach(function (a) {
    function openMail(e) {
      e.preventDefault();
      window.location.href = 'mailto:' + a.dataset.user + '@' + a.dataset.domain;
    }
    a.addEventListener('click', openMail);
    a.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') openMail(e);
    });
  });

  // Simple lightbox for gallery photos
  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightbox-img');
  if (lightbox && lightboxImg) {
    var close = function () {
      lightbox.classList.remove('visible');
      lightboxImg.src = '';
    };
    document.querySelectorAll('.gallery img').forEach(function (img) {
      img.addEventListener('click', function () {
        lightboxImg.src = img.dataset.full || img.src;
        lightbox.classList.add('visible');
      });
    });
    lightbox.addEventListener('click', close);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') close();
    });
  }
});
