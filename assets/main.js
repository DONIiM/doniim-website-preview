/* DONIiM · тема, меню, шапка, плеер видеоархива. Без зависимостей. */
(function () {
  'use strict';

  var KEY = 'doniim-theme';
  var root = document.documentElement;
  var toggle = document.getElementById('theme-toggle');
  var toggleText = document.getElementById('theme-toggle-text');
  var metaColor = document.querySelector('meta[name="theme-color"]');
  var media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: light)') : null;

  function stored() {
    try { var v = localStorage.getItem(KEY); return v === 'light' || v === 'dark' ? v : null; } catch (e) { return null; }
  }

  // Подписи берутся из data-атрибутов кнопки, поэтому скрипт общий для RU и EN
  function apply(theme) {
    root.setAttribute('data-theme', theme);
    var label = theme === 'dark' ? toggle.dataset.toLight : toggle.dataset.toDark;
    toggle.setAttribute('aria-label', label);
    toggle.setAttribute('title', label);
    toggleText.textContent = theme === 'dark' ? toggle.dataset.light : toggle.dataset.dark;
    if (metaColor) metaColor.setAttribute('content', theme === 'dark' ? '#0b0d12' : '#f4efe7');
  }

  apply(root.getAttribute('data-theme') === 'light' ? 'light' : 'dark');

  toggle.addEventListener('click', function () {
    var theme = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    apply(theme);
    try { localStorage.setItem(KEY, theme); } catch (e) {}
  });

  // Пока ручного выбора нет, страница следует за системной настройкой
  if (media) {
    var onSystem = function (e) { if (!stored()) apply(e.matches ? 'light' : 'dark'); };
    if (media.addEventListener) media.addEventListener('change', onSystem);
    else if (media.addListener) media.addListener(onSystem);
  }

  // Мобильное меню
  var top = document.getElementById('top');
  var menuBtn = document.getElementById('menu-toggle');
  var nav = document.getElementById('site-nav');
  var menuText = menuBtn.querySelector('.visually-hidden');

  function setMenu(open) {
    top.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuText.textContent = open ? menuBtn.dataset.close : menuBtn.dataset.open;
  }
  menuBtn.addEventListener('click', function () {
    var open = menuBtn.getAttribute('aria-expanded') !== 'true';
    setMenu(open);
    if (open) nav.querySelector('a').focus();
  });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && top.classList.contains('is-open')) { setMenu(false); menuBtn.focus(); }
  });
  window.addEventListener('resize', function () { if (window.innerWidth >= 900) setMenu(false); });

  // Шапка становится плотной после первого экрана (на страницах без него — сразу)
  var hero = document.querySelector('.hero');
  if (hero && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      top.classList.toggle('is-solid', !entries[0].isIntersecting);
    }, { rootMargin: '-72px 0px 0px 0px', threshold: 0 }).observe(hero);
  } else {
    top.classList.add('is-solid');
  }

  // Видеоархив: плеер RUTUBE загружается только после нажатия, без автовоспроизведения
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('.vcard__play');
    if (!btn) return;
    var box = btn.parentElement;
    var frame = document.createElement('iframe');
    frame.src = box.dataset.embed;
    frame.title = box.dataset.title;
    frame.allow = 'clipboard-write; encrypted-media; fullscreen; picture-in-picture';
    frame.setAttribute('allowfullscreen', '');
    frame.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    box.closest('.vcard').classList.add('is-playing');
    box.replaceChildren(frame);
    frame.focus();
  });
})();
