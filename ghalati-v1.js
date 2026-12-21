/* إلول — صفحة "غلطاتي": بتقرا المخزن اللي امتحانات الموقع بتكتب فيه
   (localStorage['elol-mistakes-v1']) وبتخلي الطالب يراجع غلطه لوحده.
   كل سؤال يجاوبه صح بيتشال من المخزن على طول. */
(function () {
  'use strict';

  var LEGACY_KEY = 'elol-mistakes-v1';
  var app = document.getElementById('app');
  var state = { mode: 'list', queue: [], i: 0, answered: -1, cleared: 0, missed: 0 };

  /* الغلطات بقت لكل مادة لوحدها (elol:c:<المادة>:mistakes-v1)، والصفحة دي
     بتجمع كل المواد مع بعض. لو طبقة السنوات مش محمّلة بنقرا المخزن القديم. */
  function hasApi() { return !!(window.ELOL && window.ELOL.mistakes); }

  function readLegacy() {
    try {
      var v = JSON.parse(localStorage.getItem(LEGACY_KEY) || 'null');
      if (v && Object.prototype.toString.call(v.items) === '[object Array]') return v;
    } catch (e) {}
    return { v: 1, items: [] };
  }

  function readCourse(id) {
    if (hasApi()) return ELOL.mistakes.readCourse(id);
    return readLegacy();
  }

  function saveCourse(id, data) {
    if (hasApi()) { ELOL.mistakes.saveCourse(id, data); return; }
    try { localStorage.setItem(LEGACY_KEY, JSON.stringify(data)); } catch (e) {}
  }

  function stores() {
    if (hasApi()) return ELOL.mistakes.readAll();
    return [{ course: '', name: '', items: readLegacy().items }];
  }

  function drop(course, id) {
    var store = readCourse(course), out = [], hit = false, i;
    for (i = 0; i < store.items.length; i++) {
      if (store.items[i].id === id) hit = true;
      else out.push(store.items[i]);
    }
    if (hit) { store.items = out; saveCourse(course, store); }
    return hit;
  }

  function arNum(n) {
    try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); }
  }

  function valid(it) {
    return it && typeof it.q === 'string' && it.q &&
      Object.prototype.toString.call(it.opts) === '[object Array]' &&
      it.opts.length > 1 && typeof it.ok === 'number' &&
      it.ok >= 0 && it.ok < it.opts.length;
  }

  function items() {
    var out = [], list = stores(), i, j;
    for (i = 0; i < list.length; i++) {
      var its = list[i].items || [];
      for (j = 0; j < its.length; j++) {
        var it = its[j];
        if (!valid(it)) continue;
        it.course = list[i].course;
        it.courseName = list[i].name || '';
        out.push(it);
      }
    }
    return out;
  }

  /* ---------- أدوات ---------- */

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function clear() {
    while (app.firstChild) app.removeChild(app.firstChild);
  }

  function countWord(n) {
    if (n === 1) return 'سؤال واحد';
    if (n === 2) return 'سؤالين';
    return arNum(n) + ' أسئلة';
  }

  function lectureLabel(it) {
    if (it.lec) return 'محاضرة ' + arNum(it.lec) + (it.lecName ? ' · ' + it.lecName : '');
    return it.lecName || 'امتحان';
  }

  function sourceLabel(it) {
    return it.src === 'st' ? 'من اختبر نفسك' : 'من امتحن نفسك';
  }

  /* ---------- الستة ---------- */

  function renderList() {
    state.mode = 'list';
    clear();
    var list = items();

    if (!list.length) {
      var box = el('div', 'gh-empty');
      box.appendChild(el('p', 'gh-empty-t', 'مفيش غلطات لحد دلوقتي 🎉'));
      box.appendChild(el('p', 'gh-empty-s', 'امتحن نفسك في أي محاضرة، وأي سؤال تغلط فيه هيتسجل هنا لوحده، وتقدر تراجعه من غير ما تدور عليه.'));
      var go = el('a', 'gh-start', 'روح امتحن نفسك');
      go.href = './';
      go.style.textAlign = 'center';
      go.style.textDecoration = 'none';
      go.style.lineHeight = '50px';
      box.appendChild(go);
      app.appendChild(box);
      return;
    }

    /* تجميع: مادة › محاضرة › أسئلة */
    var byCourse = [], ci = {}, i, it;
    for (i = 0; i < list.length; i++) {
      it = list[i];
      var ck = it.course || '';
      if (!Object.prototype.hasOwnProperty.call(ci, ck)) {
        ci[ck] = byCourse.length;
        byCourse.push({ course: ck, name: it.courseName || '', groups: [], gi: {} });
      }
      var co = byCourse[ci[ck]];
      var lk = it.lec ? 'n' + it.lec : 'x' + (it.lecName || '');
      if (!Object.prototype.hasOwnProperty.call(co.gi, lk)) {
        co.gi[lk] = co.groups.length;
        co.groups.push({ key: lk, items: [] });
      }
      co.groups[co.gi[lk]].items.push(it);
    }

    var lectures = 0;
    for (i = 0; i < byCourse.length; i++) {
      byCourse[i].groups.sort(function (a, b) {
        var na = parseInt(String(a.key).replace(/^n/, ''), 10);
        var nb = parseInt(String(b.key).replace(/^n/, ''), 10);
        if (isNaN(na) && isNaN(nb)) return 0;
        if (isNaN(na)) return 1;
        if (isNaN(nb)) return -1;
        return na - nb;
      });
      lectures += byCourse[i].groups.length;
    }

    var hero = el('div', 'gh-hero');
    var hn = el('p', 'gh-hero-n');
    hn.appendChild(document.createTextNode('عندك '));
    hn.appendChild(el('b', null, arNum(list.length)));
    hn.appendChild(document.createTextNode(list.length === 1 ? ' سؤال غلط' : ' أسئلة غلط'));
    hero.appendChild(hn);
    hero.appendChild(el('p', 'gh-hero-s',
      'من ' + arNum(lectures) + (lectures === 1 ? ' محاضرة' : ' محاضرات') + ' · محفوظين على جهازك لوحده'));

    var start = el('button', 'gh-start', 'ابدأ المراجعة');
    start.type = 'button';
    start.addEventListener('click', function () { startQuiz(list); });
    hero.appendChild(start);
    app.appendChild(hero);

    for (i = 0; i < byCourse.length; i++) {
      var course = byCourse[i];
      if (course.name) app.appendChild(el('h2', 'gh-course', course.name));

      for (var g = 0; g < course.groups.length; g++) {
        var group = course.groups[g].items;
        var sec = el('section', 'gh-g');
        var head = el('h3', 'gh-gt');
        head.appendChild(document.createTextNode(lectureLabel(group[0])));
        head.appendChild(el('span', null, countWord(group.length)));
        sec.appendChild(head);

        var ol = el('ol', 'gh-items');
        for (var j = 0; j < group.length; j++) {
          (function (item) {
            var li = el('li', 'gh-it');
            var q = el('p', 'gh-q', item.q);
            if (/[A-Za-z]/.test(item.q)) q.setAttribute('dir', 'ltr');
            li.appendChild(q);

            var foot = el('div', 'gh-it-foot');
            foot.appendChild(el('span', 'gh-tag', sourceLabel(item)));
            var delBtn = el('button', 'gh-del', 'شيلها');
            delBtn.type = 'button';
            delBtn.setAttribute('aria-label', 'شيل السؤال من غلطاتي');
            delBtn.addEventListener('click', function () {
              drop(item.course, item.id);
              renderList();
            });
            foot.appendChild(delBtn);
            li.appendChild(foot);
            ol.appendChild(li);
          })(group[j]);
        }
        sec.appendChild(ol);
        app.appendChild(sec);
      }
    }

    var wipe = el('button', 'gh-wipe', 'امسح كل الغلطات');
    wipe.type = 'button';
    wipe.addEventListener('click', function () {
      if (!window.confirm('هتتشال كل الغلطات المحفوظة على الجهاز. متأكد؟')) return;
      var all = stores(), k;
      for (k = 0; k < all.length; k++) saveCourse(all[k].course, { v: 1, items: [] });
      renderList();
    });
    app.appendChild(wipe);

    app.appendChild(el('p', 'gh-foot',
      'أي سؤال تجاوبه صح — هنا أو في امتحان الموقع — بيتشال من الستة لوحده.'));
  }

  /* ---------- المراجعة ---------- */

  function startQuiz(list) {
    state.queue = list.slice();
    state.i = 0;
    state.answered = -1;
    state.cleared = 0;
    state.missed = 0;
    state.mode = 'quiz';
    renderQuiz();
  }

  function renderQuiz() {
    clear();
    var it = state.queue[state.i];
    if (!it) { renderDone(); return; }

    var bar = el('div', 'gh-qbar');
    bar.appendChild(el('span', 'gh-count',
      'سؤال ' + arNum(state.i + 1) + ' من ' + arNum(state.queue.length)));
    var exit = el('button', 'gh-exit', 'اقفل');
    exit.type = 'button';
    exit.addEventListener('click', renderList);
    bar.appendChild(exit);
    app.appendChild(bar);

    app.appendChild(el('p', 'gh-src', lectureLabel(it)));

    var q = el('p', 'gh-quiz-q', it.q);
    if (/[A-Za-z]/.test(it.q)) q.setAttribute('dir', 'ltr');
    app.appendChild(q);

    var box = el('div', 'gh-opts');
    var letters = it.kind === 'tf' ? null : 'ABCD';
    var i;
    for (i = 0; i < it.opts.length; i++) {
      (function (idx) {
        var b = el('button', 'gh-opt');
        b.type = 'button';
        var label = it.opts[idx];
        if (/[A-Za-z]/.test(label)) b.setAttribute('dir', 'ltr');
        if (letters && letters[idx]) b.appendChild(el('b', null, letters[idx]));
        b.appendChild(el('span', null, label));
        b.addEventListener('click', function () { answer(idx); });
        box.appendChild(b);
      })(i);
    }
    app.appendChild(box);

    var fb = el('div', 'gh-fb');
    fb.hidden = true;
    fb.setAttribute('data-fb', '1');
    app.appendChild(fb);
  }

  function answer(choice) {
    if (state.answered >= 0) return;
    var it = state.queue[state.i];
    var ok = choice === it.ok;
    state.answered = choice;

    var btns = app.querySelectorAll('.gh-opt');
    for (var i = 0; i < btns.length; i++) {
      btns[i].disabled = true;
      if (i === it.ok) btns[i].classList.add('is-right');
      else if (i === choice) btns[i].classList.add('is-wrong');
      else btns[i].classList.add('is-dim');
    }

    var fb = app.querySelector('.gh-fb');
    fb.hidden = false;
    var verdict = el('p', 'gh-verdict ' + (ok ? 'is-ok' : 'is-no'), ok ? '✓ إجابتك صح — اتشال من غلطاتي' : '✗ إجابتك غلط');
    fb.appendChild(verdict);

    if (!ok) {
      var corr = el('p', 'gh-correct');
      corr.appendChild(document.createTextNode('الإجابة الصح: '));
      var b = el('b', null, it.opts[it.ok]);
      if (/[A-Za-z]/.test(it.opts[it.ok])) b.setAttribute('dir', 'ltr');
      corr.appendChild(b);
      fb.appendChild(corr);
      if (it.why) fb.appendChild(el('p', 'gh-why-t', it.why));
    }

    if (ok) {
      drop(it.course, it.id);
      state.cleared++;
    } else {
      state.missed++;
    }

    var next = el('button', 'gh-next',
      state.i + 1 < state.queue.length ? 'اللي بعده' : 'خلصت');
    next.type = 'button';
    next.addEventListener('click', function () {
      state.i++;
      state.answered = -1;
      if (state.i >= state.queue.length) renderDone();
      else renderQuiz();
    });
    fb.appendChild(next);
  }

  function renderDone() {
    clear();
    var left = items();
    var hero = el('div', 'gh-hero');
    hero.appendChild(el('p', 'gh-hero-n',
      left.length ? 'خلصت المراجعة' : 'خلصت كل غلطاتك 🎉'));
    hero.appendChild(el('p', 'gh-hero-s',
      'صحّحت ' + arNum(state.cleared) + ' سؤال · ' +
      (left.length ? 'فاضل ' + arNum(left.length) : 'مفيش حاجة فاضلة')));

    if (left.length) {
      var again = el('button', 'gh-start', 'راجع اللي فاضل');
      again.type = 'button';
      again.addEventListener('click', function () { startQuiz(left); });
      hero.appendChild(again);
    }

    var back = el('button', 'gh-ghost', 'ارجع للستة');
    back.type = 'button';
    back.addEventListener('click', renderList);
    hero.appendChild(back);
    app.appendChild(hero);

    if (!left.length) {
      app.appendChild(el('p', 'gh-foot', 'كل غلطة اتشالت من الجهاز. امتحن نفسك تاني في أي محاضرة.'));
    }
  }

  /* ---------- تشغيل ---------- */

  renderList();
})();
