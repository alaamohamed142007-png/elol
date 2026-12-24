/* إلول — قسم «المواد»: كارت لكل مادة بأيقونتها.
   المادة اللي محاضراتها جاهزة بتفتح، والباقي مكتوب عليها «قريبًا».
   عشان تضيف مادة جديدة: زوّد عنصر في SUBJECTS بس — مفيش أي حاجة تانية تتغير. */
(function () {
  'use strict';

  var ICON = {
    maternal: '<path d="M12 20.5s-6.4-3.9-6.4-8.2A3.6 3.6 0 0 1 12 9.8a3.6 3.6 0 0 1 6.4 2.5c0 4.3-6.4 8.2-6.4 8.2z"/>',
    evidence: '<path d="M5 4.5h9.5A2.5 2.5 0 0 1 17 7v13H7.5A2.5 2.5 0 0 1 5 17.5z"/><path d="M17 7h2v13h-2"/><path d="M8.5 9h5"/><path d="M8.5 12.5h5"/>',
    leadership: '<path d="M6 20.5V4.5"/><path d="M6 5h10.5l-1.8 3.6L16.5 12H6"/>',
    disease: '<path d="M6 3.5v4a5 5 0 0 0 10 0v-4"/><path d="M11 12.5v3a4.5 4.5 0 0 0 9 0v-2.5"/><circle cx="20" cy="10.5" r="2"/>',
    english: '<path d="M3.5 18.5 8.6 5.5h1.8l5.1 13"/><path d="M5.6 14.5h7.8"/><path d="M17.5 18.5v-8"/><path d="M17.5 10.5c1.6-1.1 3.4-.5 3.4 1.6v6.4"/>',
    pediatric: '<path d="M12 20.5s-6.4-3.9-6.4-8.2A3.6 3.6 0 0 1 12 9.8a3.6 3.6 0 0 1 6.4 2.5c0 4.3-6.4 8.2-6.4 8.2z"/><path d="M9.6 13.6h4.8"/>',
    statistics: '<path d="M4 20.5h16"/><path d="M7 20.5v-6"/><path d="M12 20.5V8"/><path d="M17 20.5v-9"/>'
  };

  /* مادة جديدة؟ سطر واحد هنا وبس. */
  var SUBJECTS = [
    { name: 'بنك الأسئلة', icon: 'bank', ready: true, note: 'بنك النسا · ٣٠٤ سؤال', href: '/elol/y/spec-2/obgyn-practical/#bank' },
    { name: 'تمريض النساء والتوليد', icon: 'maternal', ready: true, note: '١٢ محاضرة عملي', href: '#ll-lectures' },
    { name: 'الممارسة التمريضية القائمة على الأدلة', icon: 'evidence', ready: false },
    { name: 'القيادة', icon: 'leadership', ready: false },
    { name: 'أمراض النساء والتوليد', icon: 'disease', ready: false },
    { name: 'لغة إنجليزية 2', icon: 'english', ready: false },
    { name: 'جراحة أطفال', icon: 'pediatric', ready: false },
    { name: 'إحصاء حيوية', icon: 'statistics', ready: false }
  ];

  ICON.bank = '<rect x="3.5" y="6.5" width="17" height="13" rx="2"/><path d="M7 6.5V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v1.5"/><path d="M8 11h8"/><path d="M8 15h5"/>';

  function icon(name) {
    return '<span class="ll-subj-ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" ' +
      'stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
      (ICON[name] || ICON.evidence) + '</svg></span>';
  }

  function build() {
    yearTag();
    var list = document.querySelector('.ll-list');
    if (!list || document.querySelector('.ll-subjects')) return;
    var group = list.closest('section.shim-group');
    if (!group) return;

    group.id = group.id || 'll-lectures';
    group.classList.add('ll-lectures-group');

    var sec = document.createElement('section');
    sec.className = 'shim-group is-heading ll-subjects';
    sec.id = 'll-subjects';

    var h = document.createElement('h2');
    h.className = 'shim-group-label';
    h.textContent = 'المواد';

    var body = document.createElement('div');
    body.className = 'shim-group-body';

    /* ---- ستايل Bento: كروت كبيرة، حروف تقيلة، والنص تحت في كل كارت ---- */
    if (!document.getElementById('ll-bento-css')) {
      var st = document.createElement('style');
      st.id = 'll-bento-css';
      st.textContent =
        '.ll-bento{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1.4fr 1fr 1fr 1fr;gap:10px}' +
        '.ll-bento>a{display:flex;flex-direction:column;justify-content:flex-end;border-radius:26px;padding:16px;' +
        'text-decoration:none;color:#14121F;transition:transform .16s ease}' +
        '.ll-bento>a:active{transform:scale(.985)}' +
        '.ll-bento b{font-size:19px;line-height:1.5;font-weight:800}' +
        '.ll-bento span{font-size:13px;line-height:1.6;opacity:.85;margin-top:2px}' +
        '.ll-bento .b-wide{grid-column:span 2}' +
        '.ll-bento .b-purple{background:#4B2FD6;color:#fff}' +
        '.ll-bento .b-dark{background:#14121F;color:#fff}' +
        '.ll-bento .b-pink{background:#FFD6E0}' +
        '.ll-bento .b-lime{background:#C9F25C}' +
        '.ll-bento .b-amber{background:#FFE08A}' +
        '.ll-bento .b-sky{background:#BDE8FF}' +
        '.ll-bento .b-tag{display:inline-flex;align-items:center;gap:5px;align-self:flex-start;margin-bottom:8px;' +
        'background:#e9f2ec;color:#2f6a56;border-radius:999px;padding:4px 10px;font-size:11px;font-weight:700}' +
        '.ll-subjects .shim-group-body{padding-top:2px}';
      document.head.appendChild(st);
    }

    var BENTO = [
      { cls: 'b-wide b-purple', title: 'التمريض العملي', meta: 'ثانية تخصصي · ١٢ محاضرة', href: 'y/spec-2/obgyn-practical/', tag: 'جاهز' },
      { cls: 'b-pink', title: 'البارتوجرام', meta: '18:43', href: 'l/04-partograph/' },
      { cls: 'b-lime', title: 'سلفات الماغنسيوم', meta: '16:24', href: 'l/05-magnesium-sulfate/' },
      { cls: 'b-amber', title: 'الأوكسيتوسين', meta: '12:36', href: 'l/06-oxytocin/' },
      { cls: 'b-sky', title: 'رعاية المولود', meta: '14:24', href: 'l/10-immediate-care-of-the-newborn/' },
      { cls: 'b-wide b-dark', title: 'اختبر نفسك', meta: 'بنك الأسئلة · امتحان سريع بعد كل محاضرة', href: 'y/spec-1/health-assessment-clinical/' }
    ];

    var grid = document.createElement('div');
    grid.className = 'll-bento';
    BENTO.forEach(function (b) {
      var a = document.createElement('a');
      a.className = b.cls;
      a.href = b.href;
      a.setAttribute('aria-label', b.title + ' — ' + b.meta);
      a.innerHTML = (b.tag ? '<span class="b-tag">' + b.tag + '</span>' : '') +
        '<b>' + b.title + '</b><span>' + b.meta + '</span>';
      grid.appendChild(a);
    });

    body.appendChild(grid);
    sec.appendChild(h);
    sec.appendChild(body);
    group.parentNode.insertBefore(sec, group);
  }

  /* الصفحة الرئيسية بتاعة ثانية تخصصي — بنكتب ده صريح فوق المحاضرات */
  function yearTag() {
    var h = document.querySelector('.shim-header');
    if (!h || document.querySelector('.ll-year-tag')) return;
    var t = document.createElement('p');
    t.className = 'll-year-tag';
    t.style.cssText = 'margin:0 0 6px;font-size:12.5px;font-weight:700;color:#2f6a56;letter-spacing:.2px';
    t.innerHTML = 'ثانية تخصصي · التمريض العملي — نسا وتوليد';
    h.parentNode.insertBefore(t, h);
  }

  /* صور المحاضرات تحت الطي: تتحمّل وقت ما الطالب ينزل ليها، مش أول ما يفتح */
  function lazyImages() {
    var imgs = document.querySelectorAll('img');
    for (var i = 0; i < imgs.length; i++) {
      var img = imgs[i];
      var cls = img.className || '';
      if (cls.indexOf('ll-avatar') > -1 || cls.indexOf('ll-intro') > -1) continue;
      if (img.getAttribute('loading') !== 'lazy') {
        img.setAttribute('loading', 'lazy');
        img.setAttribute('decoding', 'async');
      }
    }
  }

  /* أغلفة المحاضرات بتيجي كـ background-image — بنأجّلها لحد ما الكارت يقرب للشاشة */
  var bgIO = null;

  function deferBg(el) {
    if (!el || el.nodeType !== 1 || el.getAttribute('data-ll-bg-done')) return;
    var bg = el.style && el.style.backgroundImage;
    if (!bg || bg === 'none' || bg.indexOf('url(') < 0) return;
    el.setAttribute('data-ll-bg-done', '1');
    var r = el.getBoundingClientRect();
    var near = (window.innerHeight || 800) + 700;
    if (r.top < near && r.bottom > -700) return;
    el.setAttribute('data-ll-bg', bg);
    el.style.backgroundImage = 'none';
    if (bgIO) bgIO.observe(el);
  }

  function scanBgs(root) {
    if (!root || !root.querySelectorAll) return;
    var els = root.querySelectorAll('[style*="background-image"]');
    for (var i = 0; i < els.length; i++) deferBg(els[i]);
  }

  function startBgDefer() {
    if (!window.IntersectionObserver || bgIO) return;
    bgIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        if (el.getAttribute('data-ll-bg')) {
          el.style.backgroundImage = el.getAttribute('data-ll-bg');
          el.removeAttribute('data-ll-bg');
        }
        bgIO.unobserve(el);
      });
    }, { rootMargin: '700px 0px' });

    scanBgs(document.body);
    new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var added = muts[i].addedNodes;
        for (var k = 0; k < added.length; k++) {
          var n = added[k];
          if (n.nodeType !== 1) continue;
          deferBg(n);
          scanBgs(n);
        }
      }
    }).observe(document.body, { childList: true, subtree: true });
  }

  function boot() {
    try { build(); } catch (e) {}
    try { lazyImages(); } catch (e) {}
    try { startBgDefer(); } catch (e) {}
    if (window.MutationObserver) {
      var t = 0;
      new MutationObserver(function () {
        if (t) return;
        t = setTimeout(function () { t = 0; try { build(); } catch (e) {} try { lazyImages(); } catch (e) {} try { startBgDefer(); } catch (e) {} }, 250);
      }).observe(document.body, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
