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

    var grid = document.createElement('div');
    grid.className = 'll-subj-grid';

    SUBJECTS.forEach(function (s) {
      var el = document.createElement(s.ready ? 'a' : 'div');
      el.className = 'll-subj' + (s.ready ? ' is-ready' : ' is-soon');
      if (s.ready) {
        el.href = s.href || '#ll-lectures';
        el.setAttribute('aria-label', s.name + ' — ' + (s.note || 'مفتوحة'));
      }
      el.innerHTML = icon(s.icon) +
        '<span class="ll-subj-tx"><b>' + s.name + '</b><span>' + (s.ready ? (s.note || 'مفتوحة') : 'قريبًا') + '</span></span>';
      grid.appendChild(el);
    });

    body.appendChild(grid);
    sec.appendChild(h);
    sec.appendChild(body);
    group.parentNode.insertBefore(sec, group);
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
