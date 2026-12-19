/* إلول — طبقة v5 (جافاسكريبت): سطر التعريف في أول شاشة، اللينك القصير في
   المشاركة، ودعوة تثبيت الموقع على شاشة الموبايل.
   كل حاجة هنا بتزوّد على الصفحة اللي موجودة — مفيش تغيير في التصميم. */
(function () {
  'use strict';

  var SHORT = 'https://is.gd/elolnursing';
  var SHORT_LABEL = 'is.gd/elolnursing';
  var ABOUT_LINE = 'أولى تخصص وتانية تخصص بملفات PDF وفيديوهات. كمان اللول / ELOL Nursing.';
  var ABOUT_OLD = '12 محاضرة تمريض عملي بملفات PDF وفيديوهات.';
  var FIRST_LINE = 'أولى تخصص وتانية تخصص بملفات PDF وفيديوهات';
  var A2HS_KEY = 'll-a2hs-v1';
  var APK_URL = 'https://github.com/alaamohamed142007-png/elol/releases/download/android-1.0.0/elol-nursing-1.0.0.apk';
  var A2HS_SHOWN = 'll-a2hs-shown-v1';

  /* ---------- 1) السطر الواضح في أول شاشة ---------- */

  function addFirstLine() {
    var gate = document.querySelector('.ll-intro-inner');
    if (!gate || gate.querySelector('.ll-first-line')) return;
    var name = gate.querySelector('.ll-intro-name');
    var p = document.createElement('p');
    p.className = 'll-first-line';
    p.textContent = FIRST_LINE;
    if (name) {
      gate.insertBefore(p, name.nextSibling);
    } else {
      gate.insertBefore(p, gate.firstChild);
    }
  }

  /* سطر التعريف جوه بوابة الاسم لسه بيقول ١٢ محاضرة — الموقع بقى سنتين */
  function fixGateAbout() {
    var p = document.querySelector('.ll-gate-about');
    if (!p || p.getAttribute('data-cy-about') === '1') return;
    var strong = p.querySelector('strong');
    p.textContent = '';
    if (strong) p.appendChild(strong);
    p.appendChild(document.createTextNode(ABOUT_LINE));
    p.setAttribute('data-cy-about', '1');
  }

  /* ---------- 2) اللينك القصير في المشاركة ---------- */

  function swapUrl(text) {
    return String(text || '').replace(/https?:\/\/[^\s]+/g, SHORT);
  }

  function shortShares() {
    var btns = document.querySelectorAll('.ll-share-btn');
    for (var i = 0; i < btns.length; i++) {
      var a = btns[i];
      var href = a.getAttribute('href') || '';
      if (href.indexOf('wa.me/?text=') > -1) {
        var raw = href.slice(href.indexOf('wa.me/?text=') + 'wa.me/?text='.length);
        var text;
        try { text = decodeURIComponent(raw); } catch (e) { continue; }
        var next = 'https://wa.me/?text=' + encodeURIComponent(swapUrl(text));
        if (next !== href) a.setAttribute('href', next);
      } else if (href.indexOf('t.me/share/url') > -1) {
        try {
          var u = new URL(href);
          var t = u.searchParams.get('text') || '';
          u.searchParams.set('url', SHORT);
          u.searchParams.set('text', swapUrl(t).replace(SHORT, '').replace(/\s+$/, '') || 'محاضرات التمريض العملي');
          var out = u.toString();
          if (out !== href) a.setAttribute('href', out);
        } catch (e) {}
      }
    }
  }

  function addShortLabel() {
    var row = document.querySelector('.ll-share');
    if (!row || document.querySelector('.ll-share-short')) return;
    var p = document.createElement('p');
    p.className = 'll-share-short';
    var a = document.createElement('a');
    a.href = SHORT;
    a.target = '_blank';
    a.rel = 'noopener';
    a.textContent = SHORT_LABEL;
    p.appendChild(document.createTextNode('اللينك القصير للمشاركة: '));
    p.appendChild(a);
    row.parentNode.insertBefore(p, row.nextSibling);
  }

  /* ---------- 3) دعوة تثبيت الموقع على الشاشة ---------- */

  var deferred = null;
  var bar = null;
  var timer = 0;

  function isStandalone() {
    if (window.navigator.standalone === true) return true;
    try {
      if (!window.matchMedia) return false;
      return !!(window.matchMedia('(display-mode: standalone)').matches ||
        window.matchMedia('(display-mode: fullscreen)').matches ||
        window.matchMedia('(display-mode: minimal-ui)').matches);
    } catch (e) {
      return false;
    }
  }

  function wasDismissed() {
    try { return window.localStorage.getItem(A2HS_KEY) === 'off'; } catch (e) { return false; }
  }

  function remember() {
    try { window.localStorage.setItem(A2HS_KEY, 'off'); } catch (e) {}
  }

  /* الدعوة تظهر مرة واحدة بس لكل زائر — بعد ما تظهر بنفتكرها */
  function wasShown() {
    try { return window.localStorage.getItem(A2HS_SHOWN) === '1'; } catch (e) { return false; }
  }

  function markShown() {
    try { window.localStorage.setItem(A2HS_SHOWN, '1'); } catch (e) {}
  }

  function isIOS() {
    var ua = window.navigator.userAgent || '';
    return /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && 'ontouchend' in document);
  }

  function hideBar() {
    if (!bar) return;
    var node = bar;
    bar = null;
    node.classList.remove('is-in');
    setTimeout(function () {
      if (node.parentNode) node.parentNode.removeChild(node);
    }, 300);
  }

  function showBar(kind) {
    if (!document.querySelector(".ll-open") || bar || isStandalone() || wasDismissed() || wasShown()) return;
    bar = document.createElement('div');
    bar.className = 'll-a2hs';
    bar.setAttribute('role', 'dialog');
    bar.setAttribute('aria-label', 'تثبيت الموقع على الشاشة');

    var ic = document.createElement('span');
    ic.className = 'll-a2hs-ic';
    ic.setAttribute('aria-hidden', 'true');
    ic.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" ' +
      'stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' +
      '<rect x="6" y="2.5" width="12" height="19" rx="2.6"/><path d="M10.5 18.6h3"/></svg>';

    var tx = document.createElement('div');
    tx.className = 'll-a2hs-tx';
    var b = document.createElement('b');
    b.textContent = 'خلي الموقع على شاشتك';
    var s = document.createElement('span');
    s.textContent = kind === 'ios'
      ? 'دوس زرار المشاركة تحت، واختار «إضافة إلى الشاشة الرئيسية».'
      : 'يفتح بضغطة واحدة زي أي تطبيق، من غير ما تدور على اللينك.';
    tx.appendChild(b);
    tx.appendChild(s);

    /* ملف التطبيق لمستخدمي أندرويد: نفس الشريط، وواضح إنه أندرويد بس */
    var dl = document.createElement('a');
    dl.className = 'll-a2hs-dl';
    dl.href = APK_URL;
    dl.setAttribute('download', 'elol-nursing-1.0.0.apk');
    dl.setAttribute('rel', 'noopener');
    dl.textContent = 'نزّل التطبيق · أندرويد';
    tx.appendChild(dl);

    var go = document.createElement('button');
    go.type = 'button';
    go.className = 'll-a2hs-go';
    go.textContent = 'ثبّت';
    go.addEventListener('click', function () {
      if (!deferred) { hideBar(); return; }
      var ev = deferred;
      deferred = null;
      hideBar();
      try {
        ev.prompt();
        if (ev.userChoice && ev.userChoice.then) {
          ev.userChoice.then(function () {}, function () {});
        }
      } catch (e) {}
    });
    if (kind === 'ios' || !deferred) go.style.display = 'none';

    var x = document.createElement('button');
    x.type = 'button';
    x.className = 'll-a2hs-x';
    x.setAttribute('aria-label', 'إغلاق');
    x.textContent = '×';
    x.addEventListener('click', function () {
      remember();
      hideBar();
    });

    bar.appendChild(ic);
    bar.appendChild(tx);
    bar.appendChild(go);
    bar.appendChild(x);
    document.body.appendChild(bar);
    markShown();
    setTimeout(function () {
      if (bar) bar.classList.add('is-in');
    }, 60);
  }

  function scheduleShow(delay) {
    if (!document.querySelector(".ll-open") || timer || isStandalone() || wasDismissed() || wasShown()) return;
    timer = setTimeout(function () {
      timer = 0;
      if (deferred) showBar('native');
      else if (isIOS()) showBar('ios');
    }, delay);
  }

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferred = e;
    if (bar) {
      var go = bar.querySelector('.ll-a2hs-go');
      if (go) go.style.display = '';
    }
    scheduleShow(6000);
  });

  window.addEventListener('appinstalled', function () {
    remember();
    hideBar();
  });

  /* ---------- التشغيل ---------- */

  var opened = false;
  function run() {
    addFirstLine();
    fixGateAbout();
    shortShares();
    addShortLabel();
    if (opened || !document.querySelector('.ll-open')) return;
    opened = true;
    scheduleShow(deferred ? 6000 : 11000);

    // The browser first tries the fragment while the name screen is up.
    // Resume links to a lecture once the matching card is in the document.
    var match = /^#(l(?:0[1-9]|1[0-2]))$/.exec(location.hash);
    if (!match) return;
    var stopped = false;
    var interactions = ['touchstart', 'pointerdown', 'wheel', 'keydown'];
    function stop() {
      stopped = true;
      interactions.forEach(function (type) { window.removeEventListener(type, stop, true); });
    }
    function align(focus) {
      if (stopped || location.hash !== match[0]) return;
      var card = document.getElementById(match[1]);
      if (!card) return;
      if (focus) {
        card.setAttribute('tabindex', '-1');
        card.focus({ preventScroll: true });
      }
      if (Math.abs(card.getBoundingClientRect().top - 16) > 20) {
        card.scrollIntoView({ block: 'start', behavior: 'instant' });
      }
    }
    interactions.forEach(function (type) { window.addEventListener(type, stop, { capture: true, passive: true, once: true }); });
    requestAnimationFrame(function () { align(true); });
    // Late sections and lazy posters above the card can change its offset.
    [120, 350, 700, 1250].forEach(function (delay) { setTimeout(function () { align(false); }, delay); });
    setTimeout(stop, 1300);
  }

  function boot() {
    run();
    if (window.MutationObserver) {
      var pending = 0;
      new MutationObserver(function () {
        if (pending) return;
        pending = setTimeout(function () {
          pending = 0;
          try { run(); } catch (e) {}
        }, 200);
      }).observe(document.body, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
