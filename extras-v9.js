/* إلول — طبقة v9 (جافاسكريبت): شريط تنقل صغير (الفهرس / فوق) بيظهر بعد ما
   الفهرس يطلع من الشاشة، ومسافة تحت الصفحة وقت ما فيه شريط ثابت في الآخر
   (دعوة التثبيت) عشان ما يغطّيش آخر حاجة في الصفحة.
   كل حاجة هنا بتزوّد على الصفحة اللي موجودة — مفيش تغيير في التصميم. */
(function () {
  'use strict';

  var INSTALL_SEL = '.ll-a2hs';
  var ICON_LIST = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" ' +
    'stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M8 6h12M8 12h12M8 18h12"/><path d="M4 6h.01M4 12h.01M4 18h.01"/></svg>';
  var ICON_UP = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" ' +
    'stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M12 19V5"/><path d="M6 11l6-6 6 6"/></svg>';

  var nav = null;
  var idxEl = null;
  var queued = false;
  var seenBar = null;
  var scrolledSinceBar = false;

  /* ---------- الفهرس: العنصر اللي بيبدأ منه قسم الفهرس ---------- */

  function indexBlock() {
    if (idxEl && document.documentElement.contains(idxEl)) return idxEl;
    idxEl = null;
    var heads = document.querySelectorAll('h1, h2, h3');
    for (var i = 0; i < heads.length; i++) {
      if ((heads[i].textContent || '').trim() === 'الفهرس') {
        idxEl = heads[i].closest('section') || heads[i].parentElement;
        break;
      }
    }
    return idxEl;
  }

  /* أي فيديو ظاهر على الشاشة (أو شغال) -> الشريط يستخبى عشان ما يغطّيش
     شريط التشغيل والكنترولز */
  function videoInView() {
    var vids = document.querySelectorAll('video');
    var vh = window.innerHeight || document.documentElement.clientHeight || 0;
    for (var i = 0; i < vids.length; i++) {
      var v = vids[i];
      var r = v.getBoundingClientRect();
      if (r.width < 8 || r.height < 8) continue;
      if (r.bottom > 0 && r.top < vh) return true;
      if (!v.paused && !v.ended) return true;
    }
    return false;
  }

  function indexOutOfView() {
    var el = indexBlock();
    if (!el) return false;
    var r = el.getBoundingClientRect();
    return r.height > 0 && r.bottom <= 0;
  }

  /* ---------- الشريط الثابت في الآخر (دعوة التثبيت) ---------- */

  function installBar() {
    var b = document.querySelector(INSTALL_SEL);
    if (!b || b.getAttribute('data-ll-away') === '1') return null;
    return b;
  }

  /* دعوة التثبيت تختفي أول ما الزائر يعمل سكرول (عشان ما تغطّيش المحتوى) */
  function hideInstallOnScroll() {
    var b = document.querySelector(INSTALL_SEL);
    if (!b) { seenBar = null; return; }
    if (b !== seenBar) { seenBar = b; scrolledSinceBar = false; }
    if (b.getAttribute('data-ll-away') === '1') return;
    /* بس لما الزائر يعمل سكرول بنفسه — مش أول ما الشريط يظهر */
    if (!scrolledSinceBar) return;
    if ((window.pageYOffset || window.scrollY || 0) <= 160) return;
    b.setAttribute('data-ll-away', '1');
    b.classList.remove('is-in');
    setTimeout(function () {
      b.classList.add('ll-a2hs-away');
      b.setAttribute('aria-hidden', 'true');
      queue();
    }, 320);
  }

  /* ---------- الحساب والتحديث ---------- */

  function navHeight() {
    if (!nav) return 0;
    var h = Math.round(nav.getBoundingClientRect().height);
    return h || 42;
  }

  function update() {
    queued = false;
    hideInstallOnScroll();
    var bar = installBar();
    var barH = bar ? Math.round(bar.getBoundingClientRect().height) || 83 : 0;
    var show = indexOutOfView() && !videoInView();

    if (nav) {
      nav.style.setProperty('--ll-nav-bottom', (barH ? barH + 20 : 12) + 'px');
      nav.classList.toggle('is-in', show);
      nav.setAttribute('aria-hidden', show ? 'false' : 'true');
    }

    var pad = (barH ? barH + 13 : 0) + (show ? navHeight() + 18 : 0);
    var root = document.documentElement;
    if (pad > 0) {
      root.style.setProperty('--ll-bottom-pad', pad + 'px');
      document.body.classList.add('ll-has-bottom-ui');
    } else {
      root.style.setProperty('--ll-bottom-pad', '0px');
      document.body.classList.remove('ll-has-bottom-ui');
    }
  }

  function queue() {
    if (queued) return;
    queued = true;
    if (window.requestAnimationFrame) window.requestAnimationFrame(update);
    else setTimeout(update, 16);
  }

  /* ---------- التنقل ---------- */

  function smooth(y) {
    var reduce = false;
    try { reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}
    try {
      window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
    } catch (e) {
      window.scrollTo(0, y);
    }
  }

  function goIndex() {
    var el = indexBlock();
    if (!el) return;
    var y = el.getBoundingClientRect().top + (window.pageYOffset || window.scrollY || 0) - 10;
    smooth(y > 0 ? y : 0);
  }

  function goTop() {
    smooth(0);
  }

  /* ---------- بناء الشريط ---------- */

  function makeBtn(cls, icon, label, fn) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'll-nav-btn ' + cls;
    b.innerHTML = icon;
    var t = document.createElement('span');
    t.textContent = label;
    b.appendChild(t);
    b.addEventListener('click', fn);
    return b;
  }

  function buildNav() {
    if (nav) return;
    nav = document.createElement('div');
    nav.className = 'll-nav';
    nav.setAttribute('role', 'navigation');
    nav.setAttribute('aria-label', 'تنقل سريع');
    nav.setAttribute('aria-hidden', 'true');
    nav.appendChild(makeBtn('ll-nav-index', ICON_LIST, 'الفهرس', goIndex));
    var sep = document.createElement('span');
    sep.className = 'll-nav-sep';
    sep.setAttribute('aria-hidden', 'true');
    nav.appendChild(sep);
    nav.appendChild(makeBtn('ll-nav-top', ICON_UP, 'فوق', goTop));
    document.body.appendChild(nav);
  }

  /* ---------- التشغيل ---------- */

  function boot() {
    buildNav();
    queue();
    window.addEventListener('scroll', function () {
      scrolledSinceBar = true;
      queue();
    }, { passive: true });
    window.addEventListener('resize', queue);
    window.addEventListener('orientationchange', queue);
    if (window.MutationObserver) {
      new MutationObserver(queue).observe(document.body, { childList: true });
    }
    window.addEventListener('appinstalled', queue);
    var mediaEvents = ['play', 'playing', 'pause', 'ended', 'loadedmetadata'];
    for (var i = 0; i < mediaEvents.length; i++) {
      document.addEventListener(mediaEvents[i], queue, true);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
