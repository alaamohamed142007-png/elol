/* إلول — طبقة السنوات والمواد (v1): بيانات السنين، مساحة أسماء للمخزن،
   وشريط السنين اللي بيظهر فوق الصفحة الرئيسية.
   الملف ده بيتولّد من curriculum-v1.json عن طريق scripts/build-curriculum.mjs
   (البيانات جوّه في DATA)، فمتعدّلوش بإيدك. */
(function () {
  'use strict';

  var DATA = {"root":"/elol/","defaultCourse":"obgyn-practical","years":[{"id":"spec-1","name":"أولى تخصصي","nAr":"١","url":"y/spec-1/","current":false,"courses":[{"id":"health-assessment-clinical","name":"تقييم صحي — عملي","url":"y/spec-1/health-assessment-clinical/","state":"live","here":false},{"id":"health-assessment-theory","name":"تقييم صحي — نظري","url":null,"state":"empty","here":false},{"id":"fundamentals","name":"أساسيات التمريض","url":null,"state":"empty","here":false},{"id":"anatomy","name":"تشريح","url":null,"state":"empty","here":false},{"id":"physiology","name":"فسيولوجيا","url":null,"state":"empty","here":false},{"id":"biochemistry","name":"كيمياء حيوية","url":null,"state":"empty","here":false},{"id":"english-1","name":"إنجليزي ١","url":null,"state":"empty","here":false},{"id":"community-issues","name":"قضايا مجتمعية","url":null,"state":"empty","here":false}]},{"id":"spec-2","name":"ثانية تخصصي","nAr":"٢","url":"y/spec-2/","current":true,"courses":[{"id":"obgyn-practical","name":"التمريض العملي — نسا وتوليد","url":"y/spec-2/obgyn-practical/","state":"live","here":true},{"id":"obgyn-theory","name":"تمريض نسا وتوليد — نظري","url":null,"state":"empty","here":false},{"id":"obgyn-diseases","name":"أمراض نسا وتوليد","url":null,"state":"empty","here":false},{"id":"nursing-practice","name":"الممارسة التمريضية","url":null,"state":"empty","here":false},{"id":"biostatistics","name":"إحصاء حيوي","url":null,"state":"empty","here":false},{"id":"leadership","name":"القيادة","url":null,"state":"empty","here":false},{"id":"english-2","name":"إنجليزي ٢","url":null,"state":"empty","here":false}]}],"order":["spec-1","spec-2"],"courses":{"health-assessment-clinical":{"name":"تقييم صحي — عملي","url":"y/spec-1/health-assessment-clinical/"},"obgyn-practical":{"name":"التمريض العملي — نسا وتوليد","url":"y/spec-2/obgyn-practical/"}}};
  if (!DATA) return;

  var LEGACY_MISTAKES = 'elol-mistakes-v1';
  var MIGRATED_FLAG = 'elol:mistakes-ns-v1';
  var NS = 'elol:c:';

  function ls() {
    try { return window.localStorage; } catch (e) { return null; }
  }
  function raw(k) {
    var s = ls();
    try { return s ? s.getItem(k) : null; } catch (e) { return null; }
  }
  function put(k, v) {
    var s = ls();
    try { if (s) s.setItem(k, v); } catch (e) {}
  }
  function del(k) {
    var s = ls();
    try { if (s) s.removeItem(k); } catch (e) {}
  }
  function parse(txt, dflt) {
    try { var v = JSON.parse(txt); return v == null ? dflt : v; } catch (e) { return dflt; }
  }
  function isArr(v) { return Object.prototype.toString.call(v) === '[object Array]'; }

  var courseId = window.ELOL_COURSE_ID || DATA.defaultCourse;

  /* ---------- مساحة الأسماء ---------- */

  function nsKey(name) { return NS + courseId + ':' + name; }

  function nsGet(name, dflt) {
    var v = raw(nsKey(name));
    return v == null ? dflt : v;
  }
  function nsSet(name, value) { put(nsKey(name), value); }
  function nsDel(name) { del(nsKey(name)); }

  /* ---------- غلطاتي: مخزن لكل مادة ---------- */

  function mistakesKey(id) { return NS + id + ':mistakes-v1'; }

  function readCourse(id) {
    var v = parse(raw(mistakesKey(id)), null);
    if (v && isArr(v.items)) return v;
    return { v: 1, items: [] };
  }

  function saveCourse(id, data) {
    if (!isArr(data.items)) return;
    put(mistakesKey(id), JSON.stringify({ v: 1, items: data.items }));
  }

  /* المخزن القديم كان واحد لكل الموقع؛ بننقله مرة واحدة لمادة نسا وتوليد
     (لأنه هو اللي كان شغال وقتها) وبنسيبه مكانه كنسخة احتياطية. */
  function migrate() {
    if (raw(MIGRATED_FLAG)) return false;
    var legacy = parse(raw(LEGACY_MISTAKES), null);
    if (legacy && isArr(legacy.items) && legacy.items.length) {
      var target = readCourse(DATA.defaultCourse);
      var have = {};
      for (var i = 0; i < target.items.length; i++) have[target.items[i].id] = 1;
      for (var j = 0; j < legacy.items.length; j++) {
        var it = legacy.items[j];
        if (it && it.id && !have[it.id]) target.items.push(it);
      }
      saveCourse(DATA.defaultCourse, target);
    }
    put(MIGRATED_FLAG, '1');
    return true;
  }

  function knownCourses() {
    var out = [];
    for (var i = 0; i < DATA.years.length; i++) {
      var cs = DATA.years[i].courses || [];
      for (var j = 0; j < cs.length; j++) out.push(cs[j].id);
    }
    return out;
  }

  /* كل المواد اللي عليها غلطات، بترتيب السنين والمواد */
  function readAll() {
    migrate();
    var seen = {}, out = [], i;
    var ids = knownCourses();
    var s = ls();
    if (s) {
      try {
        for (i = 0; i < s.length; i++) {
          var k = s.key(i) || '';
          if (k.indexOf(NS) === 0 && /:mistakes-v1$/.test(k)) {
            var id = k.slice(NS.length, k.length - ':mistakes-v1'.length);
            if (ids.indexOf(id) < 0 && !seen[id]) ids.push(id);
          }
        }
      } catch (e) {}
    }
    for (i = 0; i < ids.length; i++) {
      var store = readCourse(ids[i]);
      if (!store.items.length) continue;
      seen[ids[i]] = 1;
      out.push({ course: ids[i], name: courseName(ids[i]), items: store.items });
    }
    return out;
  }

  function courseName(id) {
    if (DATA.courses[id] && DATA.courses[id].name) return DATA.courses[id].name;
    return 'مادة';
  }

  /* ---------- شريط السنين فوق الصفحة الرئيسية ---------- */

  var CHOOSE_CSS = [
    '.cy-choose{position:fixed;inset:0;z-index:2147483000;overflow:auto;background:#f2ebdf;',
    'font-family:"Cairo",-apple-system,"Helvetica Neue",Arial,sans-serif;color:#33302b;-webkit-overflow-scrolling:touch}',
    '.cy-choose-in{max-width:520px;margin:0 auto;padding:26px 16px calc(30px + env(safe-area-inset-bottom))}',
    '.cy-choose-brand{display:flex;align-items:center;gap:11px;margin-bottom:20px}',
    '.cy-choose-av{width:44px;height:44px;border-radius:50%;object-fit:cover;object-position:50% 33%;background:#efe6d8}',
    '.cy-choose-nm{display:block;font-size:20px;font-weight:700;line-height:1.2}',
    '.cy-choose-tg{display:block;margin-top:2px;font-size:11.5px;color:#6f675d}',
    '.cy-choose h1{margin:0 0 6px;font-size:26px;line-height:1.3;letter-spacing:-.01em}',
    '.cy-choose-sub{margin:0 0 16px;font-size:13.5px;line-height:1.85;color:#6f675d}',
    '.cy-choose-yr{display:block;margin-bottom:11px;padding:16px 15px;border:1px solid #e2d7c6;border-radius:18px;',
    'background:#faf4ea;color:inherit;text-decoration:none}',
    '.cy-choose-yr.is-here{border-color:#bcd5c8;background:#e9f2ec}',
    '.cy-choose-top{display:flex;align-items:center;gap:11px}',
    '.cy-choose-n{flex:none;display:grid;place-items:center;width:38px;height:38px;border-radius:12px;background:#f1e6d6;',
    'color:#2f6a56;font-size:18px;font-weight:700}',
    '.cy-choose-yr.is-here .cy-choose-n{background:#d8e9e0}',
    '.cy-choose-name{display:block;font-size:19px;font-weight:700;line-height:1.35}',
    '.cy-choose-en{display:block;font-size:11.5px;color:#9a9186;line-height:1.4}',
    '.cy-choose-meta{display:block;margin-top:4px;font-size:12.5px;color:#6f675d}',
    '.cy-choose-list{display:flex;flex-wrap:wrap;gap:5px;margin:10px 0 0;padding:0;list-style:none}',
    '.cy-choose-list li{padding:2px 9px;border:1px solid #e6dbca;border-radius:999px;background:#fdf8f0;font-size:11px;color:#6f675d}',
    '.cy-choose-note{margin:14px 0 0;font-size:12px;line-height:1.85;color:#9a9186}',
    '.cy-switch{max-width:720px;margin:0 auto;padding:10px 16px 0;font-family:"Cairo",-apple-system,Arial,sans-serif;',
    'font-size:11.5px;line-height:1.6;color:#9a9186;text-align:start}',
    '.cy-switch b{color:#2f6a56;font-weight:700}',
    '.cy-switch button{margin-inline-start:7px;padding:0;border:0;background:none;color:#2f6a56;font:inherit;',
    'font-weight:700;text-decoration:underline;text-underline-offset:.2em;cursor:pointer}'
  ].join('');

  var AR_D = '٠١٢٣٤٥٦٧٨٩';
  function arNum(n) { return String(n).replace(/[0-9]/g, function (d) { return AR_D[+d]; }); }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function currentYear() {
    for (var i = 0; i < DATA.years.length; i++) if (DATA.years[i].current) return DATA.years[i];
    return null;
  }

  function style() {
    if (document.getElementById('cy-style')) return;
    var st = document.createElement('style');
    st.id = 'cy-style';
    st.textContent = CHOOSE_CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  function saveYear(id) {
    try { localStorage.setItem('elol:year', id); } catch (e) {}
  }

  /* ---------- اختيار السنة: أول حاجة الزائر بيشوفها ---------- */

  function chooser() {
    style();
    var old = document.querySelector('.cy-choose');
    if (old) old.parentNode.removeChild(old);

    var ov = el('div', 'cy-choose');
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-label', 'اختار سنتك');

    var box = el('div', 'cy-choose-in');

    var brand = el('div', 'cy-choose-brand');
    var img = document.createElement('img');
    img.className = 'cy-choose-av';
    img.src = DATA.root + 'assets/avatar-4-6e710b3a.jpg';
    img.alt = 'اللول';
    img.width = 44;
    img.height = 44;
    brand.appendChild(img);
    var who = el('div');
    who.appendChild(el('span', 'cy-choose-nm', 'اللول'));
    who.appendChild(el('span', 'cy-choose-tg', 'ملخصات التمريض'));
    brand.appendChild(who);
    box.appendChild(brand);

    box.appendChild(el('h1', null, 'اختار سنتك'));
    box.appendChild(el('p', 'cy-choose-sub', 'كل سنة لوحدها: موادها ومحاضراتها وملفاتها. اختار سنتك الأول، وبعد كده تلاقي موادها.'));

    for (var i = 0; i < DATA.years.length; i++) {
      (function (y) {
        var a = el('a', 'cy-choose-yr' + (y.current ? ' is-here' : ''));
        a.href = DATA.root + y.url;

        var top = el('div', 'cy-choose-top');
        top.appendChild(el('span', 'cy-choose-n', y.nAr));
        var t = el('div');
        t.appendChild(el('span', 'cy-choose-name', y.name));
        t.appendChild(el('span', 'cy-choose-en', y.en));
        var live = 0;
        for (var k = 0; k < y.courses.length; k++) if (y.courses[k].state === 'live') live++;
        t.appendChild(el('span', 'cy-choose-meta',
          (y.courses.length ? arNum(y.courses.length) + ' مواد' : 'لسه مفيش مواد') +
          (live ? ' · ' + arNum(live) + ' جاهزة' : '')));
        top.appendChild(t);
        a.appendChild(top);

        if (y.courses.length) {
          var ul = el('ul', 'cy-choose-list');
          for (var j = 0; j < y.courses.length && j < 4; j++) ul.appendChild(el('li', null, y.courses[j].name));
          if (y.courses.length > 4) ul.appendChild(el('li', null, 'و' + arNum(y.courses.length - 4) + ' كمان'));
          a.appendChild(ul);
        }

        a.addEventListener('click', function (ev) {
          saveYear(y.id);
          if (y.current) { ev.preventDefault(); enter(); }
        });
        box.appendChild(a);
      })(DATA.years[i]);
    }

    box.appendChild(el('p', 'cy-choose-note', 'الموقع مجاني، والدخول بالاسم بس. تقدر تبدّل السنة في أي وقت.'));
    ov.appendChild(box);
    document.body.appendChild(ov);
  }

  function enter() {
    var ov = document.querySelector('.cy-choose');
    if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
    switchLine();
    try { window.scrollTo(0, 0); } catch (e) {}
  }

  function switchLine() {
    if (document.querySelector('.cy-switch')) return;
    var here = currentYear();
    if (!here) return;
    style();
    var p = el('p', 'cy-switch');
    p.appendChild(document.createTextNode('السنة: '));
    p.appendChild(el('b', null, here.name));
    var b = el('button', null, 'بدّل السنة');
    b.type = 'button';
    b.addEventListener('click', chooser);
    p.appendChild(b);
    var root = document.getElementById('root');
    if (root && root.parentNode) root.parentNode.insertBefore(p, root);
    else document.body.insertBefore(p, document.body.firstChild);
  }

  /* ---------- التشغيل ---------- */

  function isHome() {
    var p = window.location.pathname;
    return p === DATA.root || p === DATA.root + 'index.html';
  }

  migrate();

  function boot() {
    if (!document.body || !isHome()) return;
    var saved = null;
    try { saved = localStorage.getItem('elol:year'); } catch (e) {}
    var fromCourse = /[?&]in=1/.test(window.location.search || '');
    if (!saved && !fromCourse) chooser();
    else switchLine();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.ELOL = {
    v: 1,
    data: DATA,
    courseId: courseId,
    key: nsKey,
    get: nsGet,
    set: nsSet,
    remove: nsDel,
    mistakesKey: mistakesKey,
    courseName: courseName,
    mistakes: {
      readCourse: readCourse,
      saveCourse: saveCourse,
      readAll: readAll,
      migrate: migrate
    }
  };
})();
