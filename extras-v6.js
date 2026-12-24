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
    /* المستخدم طلب إن قايمة المحاضرات متظهرش في الرئيسية — المحاضرات مكانها صفحة المادة */
    group.style.display = 'none';
    /* صندوق التحميل أوفلاين اتشال من الرئيسية */
    var offs = document.querySelectorAll('.ll-offline');
    for (var oi = 0; oi < offs.length; oi++) offs[oi].style.display = 'none';
    /* الرئيسية = الواجهة + المواد بس: نشيل قايمة المحاضرات والفهرس ووصف المحاضرات */
    var HIDE = ['المحاضرات', 'الفهرس', 'عن المحاضرات'];
    var labs = document.querySelectorAll('.shim-group-label');
    for (var li = 0; li < labs.length; li++) {
      var lt = (labs[li].textContent || '').trim();
      if (HIDE.indexOf(lt) < 0) continue;
      labs[li].style.display = 'none';
      var par = labs[li].closest('.shim-group') || labs[li].parentElement;
      if (par && par !== group) par.style.display = 'none';
    }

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
        '.ll-subjects .shim-group-body{padding-top:2px}' +
        '.ll-bento>div{display:flex;flex-direction:column;justify-content:flex-end;border-radius:26px;padding:16px;color:#14121F}' +
        '.ll-bento>a,.ll-bento>div{position:relative}' +
        '.ll-bento .b-ic{position:absolute;inset-block-start:14px;inset-inline-end:14px;display:inline-flex;opacity:.92}' +
        '.ll-bento .b-soon{opacity:.7}' +
        '.ll-bento{grid-template-rows:none;grid-auto-rows:minmax(118px,auto)}' +
        '.ll-bento>*{min-height:118px}' +
        '.ll-bento b{font-size:17px;line-height:1.45}';
      document.head.appendChild(st);
    }

    var BENTO_COLORS = ['b-pink', 'b-lime', 'b-amber', 'b-sky'];
    var SUBJ_ICON = {
    'health-assessment-clinical': '<path d="M6 3.5v4a4 4 0 0 0 8 0v-4"/><path d="M10 11.5v2.5a4.8 4.8 0 0 0 9.6 0v-2"/><circle cx="19.6" cy="10" r="2"/>',
    'health-assessment-theory': '<rect x="5" y="4.4" width="14" height="16" rx="2.6"/><path d="M9.4 4.4v-.6a1.4 1.4 0 0 1 1.4-1.4h2.4a1.4 1.4 0 0 1 1.4 1.4v.6"/><path d="M8.6 11h6.8"/><path d="M8.6 15h4.4"/>',
    'fundamentals': '<path d="M12 6.6C10.4 5.1 8.4 4.6 4.5 4.6v12.8c3.9 0 5.9.5 7.5 2 1.6-1.5 3.6-2 7.5-2V4.6c-3.9 0-5.9.5-7.5 2z"/><path d="M12 6.6v12.8"/>',
    'anatomy': '<circle cx="12" cy="5.4" r="2.4"/><path d="M12 7.8v6.4"/><path d="M8.2 10.4h7.6"/><path d="M9 20.4l3-6.2 3 6.2"/>',
    'physiology': '<path d="M3.4 12.6h3.4l2.1-5.8 3.1 11.2 2.4-5.4h6.2"/>',
    'biochemistry': '<path d="M10 3.4v5.4L5.7 17a2.2 2.2 0 0 0 1.9 3.4h8.8a2.2 2.2 0 0 0 1.9-3.4L14 8.8V3.4"/><path d="M8.6 3.4h6.8"/><path d="M7.5 14.6h9"/>',
    'english-1': '<path d="M3.4 18.6 8.5 5.4h1.8l5.1 13.2"/><path d="M5.6 14.4h7.6"/>',
    'english-2': '<path d="M4 5.6h9"/><path d="M8.5 5.6v2c0 3-2 5.6-4.6 6.6"/><path d="M6 9.2c.9 2 2.6 3.6 4.7 4.3"/><path d="M12.6 19.6l3.5-8.2 3.5 8.2"/><path d="M13.9 16.9h4.4"/>',
    'community-issues': '<circle cx="9" cy="8" r="3"/><path d="M3.4 20c0-3.1 2.5-5.2 5.6-5.2s5.6 2.1 5.6 5.2"/><circle cx="17.2" cy="9.6" r="2.2"/><path d="M16.2 15.3c2.5.2 4.4 2 4.4 4.7"/>',
    'obgyn-practical': '<path d="M12 20.4s-6.3-3.8-6.3-8.1A3.6 3.6 0 0 1 12 9.8a3.6 3.6 0 0 1 6.3 2.5c0 4.3-6.3 8.1-6.3 8.1z"/><path d="M6.4 12.6h3l1.3-2.2 1.6 4.4 1.4-2.2h3"/>',
    'obgyn-theory': '<path d="M5 4.6h9.4A2.4 2.4 0 0 1 16.8 7v13H7.4A2.4 2.4 0 0 1 5 17.6z"/><path d="M16.8 7h2.2v13h-2.2"/><path d="M10.9 9.4v5"/><path d="M8.4 11.9h5"/>',
    'obgyn-diseases': '<path d="M12 3.4 19 6v5.9c0 4.5-3 7.6-7 8.6-4-1-7-4.1-7-8.6V6z"/><path d="M12 9.2v5.6"/><path d="M9.2 12h5.6"/>',
    'nursing-practice': '<path d="M8.2 12.4V7a1.6 1.6 0 0 1 3.2 0v4.8"/><path d="M11.4 11.8V5.6a1.6 1.6 0 0 1 3.2 0v6.2"/><path d="M14.6 12V7.4a1.6 1.6 0 0 1 3.2 0v7.1c0 3.6-2.5 6.1-6.1 6.1s-6.1-2.5-6.1-6.1v-3a1.6 1.6 0 0 1 3.2 0"/>',
    'biostatistics': '<path d="M3.8 20.4h16.4"/><path d="M7.2 20.4v-6.2"/><path d="M12 20.4V7.8"/><path d="M16.8 20.4v-9.2"/>',
    'leadership': '<path d="M6.2 20.6V4.4"/><path d="M6.2 5h10.6l-1.9 3.7 1.9 3.7H6.2"/>'
    };

    function subjIcon(id) {
      var d = SUBJ_ICON[id] || SUBJ_ICON['obgyn-practical'];
      return '<span class="b-ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" ' +
        'stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg></span>';
    }

    /* المواد بتيجي من نفس داتا الموقع (نفس ترتيب صفحة السنة) */
    function subjects() {
      var d = window.ELOL && window.ELOL.data;
      if (!d || !d.years || !d.years.length) return [];
      /* السنة المعروضة على الصفحة نفسها: ?year= أو اللي التبديل حطها،
         وإلا السنة الحالية — مش سنة قديمة محفوظة من زمان */
      var want = null, i;
      var q = /[?&]year=([a-z0-9-]+)/.exec(window.location.search || '');
      if (q) want = q[1];
      if (!want) want = document.documentElement.getAttribute('data-elol-year');
      var y = null;
      if (want) for (i = 0; i < d.years.length; i++) if (d.years[i].id === want) y = d.years[i];
      if (!y) for (i = 0; i < d.years.length; i++) if (d.years[i].current) y = d.years[i];
      if (!y) y = d.years[0];
      var list = [];
      for (i = 0; i < (y.courses || []).length; i++) {
        var c = y.courses[i];
        list.push({
          id: c.id,
          name: c.name,
          meta: c.meta || (c.state === 'live' ? 'مفتوحة' : 'بتنزل قريب'),
          ready: c.state === 'live' && !!c.url,
          href: c.state === 'live' && c.url ? d.root + c.url : null
        });
      }
      return list;
    }

    var grid = document.createElement('div');
    grid.className = 'll-bento';
    var list = subjects();
    if (!list.length) {
      list = [{ id: 'obgyn-practical', name: 'التمريض العملي — نسا وتوليد', meta: '١٢ محاضرة · بنك ٣٠٤ سؤال', ready: true, href: 'y/spec-2/obgyn-practical/' }];
    }
    list.forEach(function (s, i) {
      var a = document.createElement(s.href ? 'a' : 'div');
      a.className = (i === 0 ? 'b-wide b-purple' : BENTO_COLORS[(i - 1) % BENTO_COLORS.length]) + (s.ready ? '' : ' b-soon');
      if (s.href) a.href = s.href;
      a.setAttribute('aria-label', s.name + ' — ' + s.meta);
      a.innerHTML = '<span class="b-tag">' + (s.ready ? 'جاهزة' : 'قريبًا') + '</span>' +
        subjIcon(s.id) + '<b>' + s.name + '</b><span>' + s.meta + '</span>';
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
