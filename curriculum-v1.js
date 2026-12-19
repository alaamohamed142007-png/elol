/* إلول — طبقة السنوات والمواد (v1): بيانات السنين، مساحة أسماء للمخزن،
   وشريط السنين اللي بيظهر فوق الصفحة الرئيسية.
   الملف ده بيتولّد من curriculum-v1.json عن طريق scripts/build-curriculum.mjs
   (البيانات جوّه في DATA)، فمتعدّلوش بإيدك. */
(function () {
  'use strict';

  var DATA = {"root":"/elol/","defaultCourse":"obgyn-practical","years":[{"id":"spec-1","name":"أولى تخصصي","url":"y/spec-1/","current":false,"courses":[{"id":"health-assessment-clinical","name":"تقييم صحي — عملي","url":"y/spec-1/health-assessment-clinical/","state":"live","here":false},{"id":"health-assessment-theory","name":"تقييم صحي — نظري","url":null,"state":"empty","here":false},{"id":"fundamentals","name":"أساسيات التمريض","url":null,"state":"empty","here":false},{"id":"anatomy","name":"تشريح","url":null,"state":"empty","here":false},{"id":"physiology","name":"فسيولوجيا","url":null,"state":"empty","here":false},{"id":"biochemistry","name":"كيمياء حيوية","url":null,"state":"empty","here":false},{"id":"english-1","name":"إنجليزي ١","url":null,"state":"empty","here":false},{"id":"community-issues","name":"قضايا مجتمعية","url":null,"state":"empty","here":false}]},{"id":"spec-2","name":"ثانية تخصصي","url":"y/spec-2/","current":true,"courses":[{"id":"obgyn-practical","name":"التمريض العملي — نسا وتوليد","url":"y/spec-2/obgyn-practical/","state":"live","here":true},{"id":"obgyn-theory","name":"تمريض نسا وتوليد — نظري","url":null,"state":"empty","here":false},{"id":"obgyn-diseases","name":"أمراض نسا وتوليد","url":null,"state":"empty","here":false},{"id":"nursing-practice","name":"الممارسة التمريضية","url":null,"state":"empty","here":false},{"id":"biostatistics","name":"إحصاء حيوي","url":null,"state":"empty","here":false},{"id":"leadership","name":"القيادة","url":null,"state":"empty","here":false},{"id":"english-2","name":"إنجليزي ٢","url":null,"state":"empty","here":false}]}],"order":["spec-1","spec-2"],"courses":{"health-assessment-clinical":{"name":"تقييم صحي — عملي","url":"y/spec-1/health-assessment-clinical/"},"obgyn-practical":{"name":"التمريض العملي — نسا وتوليد","url":"y/spec-2/obgyn-practical/"}}};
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

  var STRIP_CSS = [
    '.cy-strip{max-width:720px;margin:0 auto;padding:12px 16px 0;',
    'font-family:"Cairo",-apple-system,"Helvetica Neue",Arial,sans-serif;color:#33302b;text-align:start}',
    '.cy-strip-k{margin:0 0 8px;font-size:12px;line-height:1.6;color:#6f675d}',
    '.cy-strip-k b{color:#2f6a56}',
    '.cy-strip-years{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}',
    '.cy-strip-year{display:block;padding:9px 8px;border:1px solid #e2d7c6;border-radius:13px;',
    'background:#faf4ea;color:#33302b;text-align:center;text-decoration:none}',
    '.cy-strip-year.is-here{border-color:#bcd5c8;background:#e9f2ec}',
    '.cy-strip-name{display:block;font-size:14px;font-weight:700;line-height:1.35}',
    '.cy-strip-year.is-here .cy-strip-name{color:#2f6a56}',
    '.cy-strip-meta{display:block;margin-top:2px;font-size:10.5px;line-height:1.4;color:#9a9186}',
    '.cy-strip-year.is-here .cy-strip-meta{color:#4d8a76}',
    '.cy-strip-courses{display:flex;flex-wrap:wrap;gap:6px;margin:9px 0 0;padding:0;list-style:none}',
    '.cy-strip-course{padding:3px 10px;border:1px solid #e2d7c6;border-radius:999px;background:#fdf8f0;',
    'font-size:11.5px;color:#6f675d;text-decoration:none}',
    '.cy-strip-course.is-here{border-color:#bcd5c8;background:#e9f2ec;color:#2f6a56;font-weight:700}',
    '.cy-strip-all{display:inline-block;margin-top:9px;font-size:12px;font-weight:700;color:#2f6a56;text-decoration:none}',
    '.cy-strip-all span{font-size:14px}'
  ].join('');

  var AR_D = '٠١٢٣٤٥٦٧٨٩';
  function arNum(n) { return String(n).replace(/[0-9]/g, function (d) { return AR_D[+d]; }); }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function strip() {
    var here = null, i, j;
    for (i = 0; i < DATA.years.length; i++) if (DATA.years[i].current) here = DATA.years[i];
    if (!here) return;

    var box = el('nav', 'cy-strip');
    box.setAttribute('aria-label', 'السنين والمواد');

    var k = el('p', 'cy-strip-k');
    k.appendChild(document.createTextNode('انت في '));
    var b = el('b', null, here.name);
    k.appendChild(b);
    var hereCourse = null;
    for (j = 0; j < here.courses.length; j++) if (here.courses[j].here) hereCourse = here.courses[j];
    if (hereCourse) k.appendChild(document.createTextNode(' · ' + hereCourse.name));
    box.appendChild(k);

    var row = el('div', 'cy-strip-years');
    for (i = 0; i < DATA.years.length; i++) {
      (function (y) {
        var a = el('a', 'cy-strip-year' + (y.current ? ' is-here' : ''));
        a.href = DATA.root + y.url;
        if (y.current) a.setAttribute('aria-current', 'page');
        a.appendChild(el('span', 'cy-strip-name', y.name));
        var n = 0;
        for (var t = 0; t < y.courses.length; t++) if (y.courses[t].state === 'live') n++;
        a.appendChild(el('span', 'cy-strip-meta',
          y.courses.length ? arNum(y.courses.length) + ' مواد · ' + arNum(n) + ' جاهزة' : 'لسه مفيش مواد'));
        row.appendChild(a);
      })(DATA.years[i]);
    }
    box.appendChild(row);

    if (here.courses.length) {
      var ul = el('ul', 'cy-strip-courses');
      for (j = 0; j < here.courses.length; j++) {
        (function (c) {
          var li = el('li');
          var live = c.state === 'live' && c.url;
          var a = el(live ? 'a' : 'span', 'cy-strip-course' + (c.here ? ' is-here' : ''));
          if (live) a.href = DATA.root + c.url;
          a.textContent = c.name + (live ? ' ✓' : '');
          if (!live) a.setAttribute('aria-disabled', 'true');
          li.appendChild(a);
          ul.appendChild(li);
        })(here.courses[j]);
      }
      box.appendChild(ul);
    }

    var all = el('a', 'cy-strip-all', 'كل السنين والمواد ');
    all.href = DATA.root + 'y/';
    var arrow = el('span', null, '‹');
    arrow.setAttribute('aria-hidden', 'true');
    all.appendChild(arrow);
    box.appendChild(all);

    var style = document.createElement('style');
    style.textContent = STRIP_CSS;
    (document.head || document.documentElement).appendChild(style);

    var root = document.getElementById('root');
    if (root && root.parentNode) root.parentNode.insertBefore(box, root);
    else document.body.insertBefore(box, document.body.firstChild);
  }

  /* ---------- التشغيل ---------- */

  function isHome() {
    var p = window.location.pathname;
    return p === DATA.root || p === DATA.root + 'index.html';
  }

  migrate();

  function boot() {
    if (!document.body) return;
    if (isHome() && !document.querySelector('.cy-strip')) strip();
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
