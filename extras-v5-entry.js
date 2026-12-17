/* إلول — طبقة v5 (جافاسكريبت): سطر التعريف في أول شاشة، اللينك القصير في
   المشاركة، ودعوة تثبيت الموقع على شاشة الموبايل.
   كل حاجة هنا بتزوّد على الصفحة اللي موجودة — مفيش تغيير في التصميم. */
(function () {
  'use strict';

  var SHORT = 'https://is.gd/elolnursing';
  var SHORT_LABEL = 'is.gd/elolnursing';
  var FIRST_LINE = '١٢ محاضرة تمريض عملي · مجاني · الدخول بالاسم بس';
  var A2HS_KEY = 'll-a2hs-v1';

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

  /* ---------- 1b) الزائر اللي دخل قبل كده: مفيش انتظار للتحية ---------- */

  function skipGateForReturning() {
    var gate = document.querySelector('.ll-intro');
    if (!gate || gate.getAttribute('data-ll-gate') === '1') return;
    var name = '';
    try { name = window.localStorage.getItem('ll-visitor-v1') || ''; } catch (e) { return; }
    name = String(name).replace(/^"+|"+$/g, '').trim();
    if (!name) return;
    gate.setAttribute('data-ll-gate', '1');
    var tries = 0;
    (function attempt() {
      var g = document.querySelector('.ll-intro');
      if (!g) return;
      var input = g.querySelector('.ll-intro-field input');
      var btn = g.querySelector('.ll-intro-btn');
      if (!btn) return;
      if (!input) {
        if (++tries < 30) setTimeout(attempt, 100);
        return;
      }
      if (!input.value) {
        // الاسم المحفوظ بيتحط في الخانة وبعدها الدخول على طول
        try {
          var set = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
          set.call(input, name);
          input.dispatchEvent(new Event('input', { bubbles: true }));
        } catch (e) {
          if (++tries < 30) setTimeout(attempt, 100);
          return;
        }
        if (++tries < 30) { setTimeout(attempt, 150); return; }
        return;
      }
      try {
        var audio = g.querySelector('audio');
        if (audio) {
          audio.muted = true;
          audio.playbackRate = 8;
        }
        btn.click();
      } catch (e) {}
    })();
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
      return !!(window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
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
    if (bar || isStandalone() || wasDismissed()) return;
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
    setTimeout(function () {
      if (bar) bar.classList.add('is-in');
    }, 60);
  }

  function scheduleShow(delay) {
    if (timer || isStandalone() || wasDismissed()) return;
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

  function run() {
    addFirstLine();
    skipGateForReturning();
    shortShares();
    addShortLabel();
  }

  function boot() {
    run();
    scheduleShow(11000);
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
