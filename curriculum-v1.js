/* إلول — طبقة السنوات والمواد (v1): بيانات السنين، مساحة أسماء للمخزن،
   وشريط السنين اللي بيظهر فوق الصفحة الرئيسية.
   الملف ده بيتولّد من curriculum-v1.json عن طريق scripts/build-curriculum.mjs
   (البيانات جوّه في DATA)، فمتعدّلوش بإيدك. */
(function () {
  'use strict';

  var DATA = {"root":"/elol/","defaultCourse":"obgyn-practical","years":[{"id":"spec-1","name":"أولى تخصصي","nAr":"١","url":"y/spec-1/","current":false,"exams":{"title":"جدول امتحانات الفصل الأول 2026/2027","note":"المستوى الأول · برنامج بكالوريوس علوم التمريض (التخصصي) · الفصل الدراسي الأول 2026/2027 — زي ما في ورقة الكلية.","rows":[{"w":"الجمعة","date":"25/12/2026","subject":"أساسيات التمريض نظري","dur":"٣ ساعات","place":"2562"},{"w":"الثلاثاء","date":"29/12/2026","subject":"علم التشريح (نظري وعملي)","dur":"٣ ساعات","place":"2556"},{"w":"الجمعة","date":"01/01/2027","subject":"التقييم الصحي (نظري)","dur":"٣ ساعات","place":"2566"},{"w":"الثلاثاء","date":"05/01/2027","subject":"الكيمياء الحيوية والتغذية","dur":"٣ ساعات","place":"2567"},{"w":"الثلاثاء","date":"12/01/2027","subject":"لغة إنجليزية (1)","dur":"٣ ساعات","place":"2548"},{"w":"الجمعة","date":"15/01/2027","subject":"علم وظائف الأعضاء","dur":"٣ ساعات","place":"2566"},{"w":"الخميس","date":"21/01/2027","subject":"القضايا المجتمعية المعاصرة","dur":"٤ ساعات","place":"2544"}]},"courses":[{"id":"health-assessment-clinical","name":"تقييم صحي — عملي","url":"y/spec-1/health-assessment-clinical/","state":"live","here":false,"meta":"٦ أقسام"},{"id":"health-assessment-theory","name":"تقييم صحي — نظري","url":null,"state":"empty","here":false,"meta":null},{"id":"fundamentals","name":"أساسيات نظري","url":"y/spec-1/fundamentals/","state":"live","here":false,"meta":"بنك أسئلة Funda T Final · ١٣ ورقة · ٣٦٩ سؤال"},{"id":"anatomy","name":"تشريح","url":null,"state":"empty","here":false,"meta":null},{"id":"physiology","name":"فسيولوجيا","url":null,"state":"empty","here":false,"meta":null},{"id":"biochemistry","name":"كيمياء حيوية","url":null,"state":"empty","here":false,"meta":null},{"id":"english-1","name":"إنجليزي ١","url":null,"state":"empty","here":false,"meta":null},{"id":"community-issues","name":"قضايا مجتمعية","url":null,"state":"empty","here":false,"meta":null}]},{"id":"spec-2","name":"ثانية تخصصي","nAr":"٢","url":"y/spec-2/","current":true,"exams":null,"courses":[{"id":"question-bank","name":"بنك الأسئلة","url":"y/spec-2/obgyn-practical/#bank","state":"live","here":false,"meta":"بنك النسا · ٣٠٤ سؤال"},{"id":"obgyn-practical","name":"التمريض العملي — نسا وتوليد","url":"y/spec-2/obgyn-practical/","state":"live","here":true,"meta":"١٢ محاضرة · فيديو وامتحان لكل واحدة"},{"id":"obgyn-theory","name":"تمريض نسا وتوليد — نظري","url":"y/spec-2/obgyn-theory/","state":"live","here":false,"meta":"٩ محاضرات · PDF لكل واحدة"},{"id":"obgyn-diseases","name":"أمراض نسا وتوليد","url":null,"state":"empty","here":false,"meta":null},{"id":"nursing-practice","name":"الممارسة التمريضية","url":null,"state":"empty","here":false,"meta":null},{"id":"biostatistics","name":"إحصاء حيوي","url":null,"state":"empty","here":false,"meta":null},{"id":"leadership","name":"القيادة","url":null,"state":"empty","here":false,"meta":null},{"id":"english-2","name":"إنجليزي ٢","url":null,"state":"empty","here":false,"meta":null}]}],"order":["spec-1","spec-2"],"courses":{"health-assessment-clinical":{"name":"تقييم صحي — عملي","url":"y/spec-1/health-assessment-clinical/"},"obgyn-practical":{"name":"التمريض العملي — نسا وتوليد","url":"y/spec-2/obgyn-practical/"}}};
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
    '.cy-choose-list li{display:inline-flex;align-items:center;gap:4px;padding:2px 9px;border:1px solid #e6dbca;border-radius:999px;background:#fdf8f0;font-size:11px;color:#6f675d}',
    '.cy-choose-li-ic{display:inline-flex;color:#2f6a56}','.cy-choose-li-ic svg{display:block}',
    '.cy-choose-note{margin:14px 0 0;font-size:12px;line-height:1.85;color:#9a9186}',
    '.cy-switch{max-width:720px;margin:0 auto;padding:10px 16px 0;font-family:"Cairo",-apple-system,Arial,sans-serif;',
    'font-size:11.5px;line-height:1.6;color:#9a9186;text-align:start}',
    '.cy-switch b{color:#2f6a56;font-weight:700}',
    '.cy-switch button{margin-inline-start:7px;padding:0;border:0;background:none;color:#2f6a56;font:inherit;',
    'font-weight:700;text-decoration:underline;text-underline-offset:.2em;cursor:pointer}'
  ].join('');

  var ICONS = {
    'question-bank': '<rect x="3.4" y="6.6" width="17.2" height="13" rx="2.2"/><path d="M7 6.6V5.1a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v1.5"/><path d="M8 11.2h8"/><path d="M8 15.2h5"/>',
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
  function iconFor(id, size) {
    var d = ICONS[id] || ICONS['question-bank'];
    var s = size || 21;
    return '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" ' +
      'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>';
  }

  var AR_D = '٠١٢٣٤٥٦٧٨٩';
  function arNum(n) { return String(n).replace(/[0-9]/g, function (d) { return AR_D[+d]; }); }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function yearById(id) {
    for (var i = 0; i < DATA.years.length; i++) if (DATA.years[i].id === id) return DATA.years[i];
    return null;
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
          for (var j = 0; j < y.courses.length && j < 4; j++) {
            var li = el('li', null, null);
            var isp = el('span', 'cy-choose-li-ic', null);
            isp.innerHTML = iconFor(y.courses[j].id, 12);
            li.appendChild(isp);
            li.appendChild(el('span', null, y.courses[j].name));
            ul.appendChild(li);
          }
          if (y.courses.length > 4) ul.appendChild(el('li', null, 'و' + arNum(y.courses.length - 4) + ' كمان'));
          a.appendChild(ul);
        }

        a.addEventListener('click', function (ev) {
          /* كل كارت بيفتح صفحة سنته هو، حتى لو هي السنة اللي إحنا فيها،
             عشان الضغطة الأولى ما تفتحش صفحة سنة تانية. */
          ev.preventDefault();
          saveYear(y.id);
          window.location.href = DATA.root + '?year=' + y.id;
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
    var m = /[?&]year=([a-z0-9-]+)/.exec(window.location.search || '');
    var here = (m && yearById(m[1])) || currentYear();
    if (!here) return;
    style();
    var p = el('p', 'cy-switch');
    p.appendChild(document.createTextNode('السنة: '));
    p.appendChild(el('b', null, here.name));
    var other = null;
    for (var i = 0; i < DATA.years.length; i++) if (DATA.years[i].id !== here.id) other = DATA.years[i];
    if (other) {
      var b = el('button', null, 'روح لـ' + other.name);
      b.type = 'button';
      b.addEventListener('click', function () {
        saveYear(other.id);
        window.location.href = DATA.root + '?year=' + other.id;
      });
      p.appendChild(b);
    }
    var root = document.getElementById('root');
    if (root && root.parentNode) root.parentNode.insertBefore(p, root);
    else document.body.insertBefore(p, document.body.firstChild);
  }

  /* ---------- نفس الصفحة الرئيسية، بس بسنة تانية ---------- */

  var YEAR_GROUP_LABELS = ['قبل ما تبدأ', 'دوّر في المحاضرات', 'الفهرس', 'عن المحاضرات', 'قبل الامتحان'];

  function groupByLabel(label) {
    var labels = document.querySelectorAll('.shim-group-label');
    for (var i = 0; i < labels.length; i++) {
      if ((labels[i].textContent || '').trim() === label) {
        return labels[i].closest('.shim-group') || labels[i].parentElement;
      }
    }
    return null;
  }

  function courseIcon(id) {
    return iconFor(id, 22);
  }

  function paintCourses(y) {
    var grid = document.querySelector('.ll-subjects .ll-subj-grid');
    if (!grid) return;
    var want = y.courses.map(function (c) { return c.name; }).join('|');
    if (grid.getAttribute('data-cy-year') === want) return;
    grid.textContent = '';
    for (var i = 0; i < y.courses.length; i++) {
      (function (c) {
        var ready = c.state === 'live' && c.url;
        var el2 = document.createElement(ready ? 'a' : 'div');
        el2.className = 'll-subj' + (ready ? ' is-ready' : ' is-soon');
        if (ready) {
          el2.href = DATA.root + c.url;
          el2.setAttribute('aria-label', c.name);
        }
        var ic = document.createElement('span');
        ic.className = 'll-subj-ic';
        ic.setAttribute('aria-hidden', 'true');
        ic.innerHTML = courseIcon(c.id);
        var tx = document.createElement('span');
        tx.className = 'll-subj-tx';
        var b = document.createElement('b');
        b.textContent = c.name;
        var sp = document.createElement('span');
        sp.textContent = ready ? (c.meta || 'مفتوحة') : 'قريبًا';
        tx.appendChild(b);
        tx.appendChild(sp);
        el2.appendChild(ic);
        el2.appendChild(tx);
        grid.appendChild(el2);
      })(y.courses[i]);
    }
    grid.setAttribute('data-cy-year', want);
  }

  function paintHeader(y) {
    var t = document.querySelector('.shim-header-title');
    var f = document.querySelector('.shim-header-fact');
    var n = document.querySelector('.shim-header-intro');
    if (t && t.textContent !== y.name) t.textContent = y.name;
    if (f) {
      var live = 0;
      for (var i = 0; i < y.courses.length; i++) if (y.courses[i].state === 'live') live++;
      var fact = arNum(y.courses.length) + ' مواد' + (live ? ' · ' + arNum(live) + ' جاهزة' : '');
      if (f.textContent !== fact) f.textContent = fact;
    }
    if (n) {
      var intro = 'مواد السنة كلها في مكان واحد: افتح المادة تلاقي محاضراتها وملفاتها وأسئلتها.';
      if (n.textContent !== intro) n.textContent = intro;
    }
  }

  function paintExams(y) {
    var sec = document.querySelector('.ll-exam-section');
    if (!sec || !y.exams || !y.exams.rows) return;
    if (sec.getAttribute('data-cy-year') === y.id) return;
    var grid = sec.querySelector('.ll-exam-grid');
    if (!grid) return;
    grid.textContent = '';
    for (var i = 0; i < y.exams.rows.length; i++) {
      (function (r) {
        var card = document.createElement('article');
        card.className = 'll-exam-card';
        var top = document.createElement('div');
        top.className = 'll-exam-card-top';
        var dg = document.createElement('div');
        dg.className = 'll-exam-date-group';
        var w = document.createElement('span');
        w.className = 'll-exam-weekday';
        w.textContent = r.w;
        var d = document.createElement('span');
        d.className = 'll-exam-date';
        d.textContent = arNum(r.date);
        dg.appendChild(w);
        dg.appendChild(d);
        var pill = document.createElement('span');
        pill.className = 'll-exam-time';
        pill.textContent = r.dur;
        top.appendChild(dg);
        top.appendChild(pill);
        var subj = document.createElement('p');
        subj.className = 'll-exam-subject';
        subj.textContent = r.subject;
        var place = document.createElement('p');
        place.className = 'll-exam-place';
        var pb = document.createElement('b');
        pb.textContent = 'المكان';
        var ps = document.createElement('span');
        ps.textContent = r.place;
        place.appendChild(pb);
        place.appendChild(ps);
        card.appendChild(top);
        card.appendChild(subj);
        card.appendChild(place);
        grid.appendChild(card);
      })(y.exams.rows[i]);
    }
    sec.setAttribute('data-cy-year', y.id);
  }

  function hide(node) {
    if (node && node.style.display !== 'none') node.style.display = 'none';
  }

  function applyYear() {
    var m = /[?&]year=([a-z0-9-]+)/.exec(window.location.search || '');
    if (!m) return;
    var y = null;
    for (var i = 0; i < DATA.years.length; i++) if (DATA.years[i].id === m[1]) y = DATA.years[i];
    if (!y) return;
    if (!document.querySelector('.ll-subjects')) return; /* لسه الصفحة ما اتعملتش */

    /* الصفحة الافتراضية هي سنة تانية زي ما هي: مفيش أي تحويل عليها */
    var here = currentYear();
    if (here && here.id === y.id) {
      var sw0 = document.querySelector('.cy-switch b');
      if (sw0 && sw0.textContent !== y.name) sw0.textContent = y.name;
      document.documentElement.setAttribute('data-elol-year', y.id);
      return;
    }

    paintHeader(y);
    paintCourses(y);
    paintExams(y);

    /* البلوكات اللي بتاعة محاضرات المادة الواحدة */
    hide(document.querySelector('.ll-lectures-group'));
    hide(document.getElementById('ll-lectures'));
    for (var j = 0; j < YEAR_GROUP_LABELS.length; j++) hide(groupByLabel(YEAR_GROUP_LABELS[j]));
    /* اسم السنة في سطر التنقل، وحاسبة موعد الولادة مالهاش لازمة في أولى */
    var sw = document.querySelector('.cy-switch b');
    if (sw && sw.textContent !== y.name) sw.textContent = y.name;
    hide(document.querySelector('.lst-btn.ed-open'));

    var tools = document.querySelector('.ll-tools');
    if (tools) {
      var pts = tools.querySelector('[data-ll-points], .ll-points-btn');
      if (pts) hide(pts);
    }
    document.documentElement.setAttribute('data-elol-year', y.id);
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
    var q = window.location.search || '';
    var yearParam = /[?&]year=/.test(q);
    var fromCourse = /[?&]in=1/.test(q);
    /* السنة المحفوظة بترجّع صاحبها لصفحتها، مش لصفحة السنة التانية */
    if (!yearParam && saved) {
      var sy = yearById(saved);
      var cy = currentYear();
      if (sy && cy && sy.id !== cy.id) {
        window.location.replace(DATA.root + '?year=' + sy.id);
        return;
      }
    }
    if (!saved && !fromCourse && !yearParam) chooser();
    else switchLine();
    if (yearParam) {
      applyYear();
      if (window.MutationObserver) {
        var pending = 0;
        new MutationObserver(function () {
          if (pending) return;
          pending = setTimeout(function () { pending = 0; try { applyYear(); } catch (e) {} }, 250);
        }).observe(document.body, { childList: true, subtree: true });
      }
      setTimeout(applyYear, 900);
      setTimeout(applyYear, 2000);
    }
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
