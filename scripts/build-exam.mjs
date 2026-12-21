/* امتحان نهائي — بيبني صفحة امتحان من ملف أسئلة البنك.
   الاستخدام: node scripts/build-exam.mjs <questions.json> <out-dir> */
import fs from 'node:fs';
import path from 'node:path';

const arn = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d]);

const [, , src, outDir] = process.argv;
if (!src || !outDir) {
  console.error('usage: node scripts/build-exam.mjs <questions.json> <out-dir>');
  process.exit(1);
}

const bank = JSON.parse(fs.readFileSync(src, 'utf8'));
const papers = bank.papers;
const questions = bank.questions.map((q) => ({
  n: q.n,
  paper: q.paper_slug,
  q: q.q_en,
  o: q.options.map((o) => o.text),
  a: q.options.findIndex((o) => o.letter === q.answer)
}));

const bad = questions.filter((q) => q.a < 0 || q.a >= q.o.length);
if (bad.length) {
  console.error('answer letter missing for', bad.map((q) => q.n));
  process.exit(1);
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const paperMeta = papers.map((p) => ({ slug: p.slug, ar: p.title_ar, en: p.title_en, count: p.count }));

const data = { title: 'امتحان نهائي', en: 'Final Exam', papers: paperMeta, questions };

const html = `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="theme-color" content="#f2ebdf" />
<title>امتحان نهائي — تقييم صحي — عملي | اللول ملخصات تمريض</title>
<meta name="description" content="امتحان نهائي لمادة تقييم صحي — عملي: ${arn(questions.length)} سؤال اختيار من متعدد وصح وغلط من ${arn(papers.length)} أوراق من بنك الأسئلة، إنجليزي، والنتيجة والتصحيح في الآخر." />
<meta name="robots" content="index, follow" />
<link rel="stylesheet" href="../../../curriculum-v1.css" />
<style>
.ex-wrap{max-width:720px;margin:0 auto;padding:16px 16px calc(30px + env(safe-area-inset-bottom))}
.ex-card{margin:16px 0 0;padding:16px 15px;border:1px solid var(--ds-hairline);border-radius:16px;background:var(--ds-raised)}
.ex-h{margin:0 0 4px;font-size:16px;font-weight:800;color:var(--ds-ink)}
.ex-p{margin:0;font-size:12.5px;line-height:1.8;color:var(--ds-ink-2)}
.ex-papers{display:grid;gap:8px;margin:14px 0 0;padding:0;list-style:none}
.ex-paper{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;padding:11px 13px;border:1px solid var(--ds-hairline);border-radius:12px;background:#fdf8f0;font:inherit;text-align:start;cursor:pointer}
.ex-paper b{font-size:13.5px;font-weight:700;color:var(--ds-ink)}
.ex-paper span{flex:none;font-size:12px;color:var(--ds-ink-3)}
.ex-paper.is-on{border-color:#9ecab6;background:#e9f2ec}
.ex-start{display:flex;align-items:center;justify-content:center;width:100%;margin:14px 0 0;padding:13px;border:0;border-radius:12px;background:var(--ll-teal);color:#fff;font:inherit;font-size:14px;font-weight:800;cursor:pointer}
.ex-bar{height:6px;border-radius:999px;background:#ece2d2;overflow:hidden;margin:12px 0 0}
.ex-bar i{display:block;height:100%;background:var(--ll-teal);border-radius:999px;transition:width .18s ease}
.ex-meta{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0;font-size:12px;color:var(--ds-ink-2)}
.ex-q{margin:14px 0 0;font-size:15px;font-weight:700;line-height:1.6;color:var(--ds-ink)}
.ex-opts{display:grid;gap:7px;margin:12px 0 0;padding:0;list-style:none}
.ex-opt{display:flex;align-items:flex-start;gap:9px;width:100%;padding:11px 12px;border:1px solid var(--ds-hairline);border-radius:12px;background:#fdf8f0;font:inherit;font-size:13.5px;line-height:1.55;text-align:start;cursor:pointer}
.ex-opt b{flex:none;width:20px;color:var(--ll-teal-dark)}
.ex-opt.is-on{border-color:#9ecab6;background:#e9f2ec;box-shadow:inset 0 0 0 1px #9ecab6}
.ex-nav{display:flex;gap:8px;margin:16px 0 0}
.ex-next{flex:1 1 auto;padding:13px;border:0;border-radius:12px;background:var(--ll-teal);color:#fff;font:inherit;font-size:14px;font-weight:800;cursor:pointer}
.ex-next:disabled{background:#c8c1b6;cursor:default}
.ex-back{flex:none;padding:13px 15px;border:1px solid var(--ds-hairline);border-radius:12px;background:#fdf8f0;color:var(--ds-ink-2);font:inherit;font-size:13px;font-weight:700;cursor:pointer}
.ex-score{display:flex;align-items:baseline;gap:8px;margin:6px 0 0}
.ex-score b{font-size:30px;font-weight:800;color:var(--ll-teal-dark);line-height:1}
.ex-score span{font-size:13px;color:var(--ds-ink-2)}
.ex-pct{margin:2px 0 0;font-size:12.5px;color:var(--ds-ink-3)}
.ex-wrong{margin:16px 0 0;padding:0;list-style:none;display:grid;gap:9px}
.ex-w{padding:11px 12px;border:1px solid #e7c9c4;border-radius:12px;background:#fdf3f1}
.ex-wq{margin:0;font-size:13.5px;font-weight:700;line-height:1.55;color:var(--ds-ink)}
.ex-wl{margin:7px 0 0;font-size:12.5px;line-height:1.6;color:#8c3b31}
.ex-wl.good{color:#2f6a56}
.ex-wl b{font-weight:800}
</style>
</head>
<body>
<div class="ex-wrap">
  <p class="cy-crumb"><a href="../../../">اللول ملخصات تمريض</a> <span aria-hidden="true">›</span> <a href="../../../y/spec-1/">أولى تخصصي</a> <span aria-hidden="true">›</span> <a href="../../../y/spec-1/health-assessment-clinical/">تقييم صحي — عملي</a> <span aria-hidden="true">›</span> <span>امتحان نهائي</span></p>
  <p class="cy-kicker">تقييم صحي — عملي · آخر المادة</p>
  <h1 class="cy-h1">امتحان نهائي <span class="cy-h1-en" dir="ltr">/ Final Exam</span></h1>
  <p class="cy-en-title" dir="ltr">Final Exam</p>
  <p class="cy-lede">${arn(questions.length)} سؤال من ${arn(papers.length)} أوراق من بنك الأسئلة، إنجليزي بس. تختار الإجابة وتمشي، وفي الآخر درجتك من ${arn(questions.length)} والأسئلة اللي غلط بإجابتها الصح.</p>

  <section id="ex-start" class="ex-card">
    <p class="ex-h">اختار تمتحن في إيه</p>
    <p class="ex-p">كل الأسئلة مرة واحدة، أو ورقة ورقة. الاختيار بيتظبط قبل ما تبدأ.</p>
    <ul class="ex-papers" id="ex-papers"></ul>
    <button type="button" class="ex-start" id="ex-go">ابدأ الامتحان</button>
  </section>

  <section id="ex-run" class="ex-card" hidden>
    <p class="ex-meta"><span id="ex-count">سؤال ${arn(1)} من ${arn(questions.length)}</span><span id="ex-paper"></span></p>
    <div class="ex-bar"><i id="ex-fill" style="width:0%"></i></div>
    <p class="ex-q" id="ex-q" dir="ltr"></p>
    <ul class="ex-opts" id="ex-opts"></ul>
    <div class="ex-nav">
      <button type="button" class="ex-back" id="ex-prev">السابق</button>
      <button type="button" class="ex-next" id="ex-next" disabled>التالي</button>
    </div>
  </section>

  <section id="ex-done" class="ex-card" hidden>
    <p class="ex-h">النتيجة</p>
    <div class="ex-score"><b id="ex-score">0</b><span id="ex-score-of"></span></div>
    <p class="ex-pct" id="ex-pct"></p>
    <p class="ex-p" id="ex-msg"></p>
    <ul class="ex-wrong" id="ex-wrong"></ul>
    <div class="ex-nav">
      <button type="button" class="ex-next" id="ex-again">امتحن تاني</button>
    </div>
  </section>

  <a class="cy-back" href="../../../y/spec-1/health-assessment-clinical/">→ صفحة تقييم صحي — عملي</a>
</div>

<script id="ex-data" type="application/json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
<script>
function arnClient(n){return String(n).replace(/[0-9]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[+d];});}
(function () {
  'use strict';
  var DATA = JSON.parse(document.getElementById('ex-data').textContent);
  var LETTERS = ['A', 'B', 'C', 'D', 'E'];
  var startBox = document.getElementById('ex-start');
  var runBox = document.getElementById('ex-run');
  var doneBox = document.getElementById('ex-done');
  var papersBox = document.getElementById('ex-papers');
  var goBtn = document.getElementById('ex-go');
  var countEl = document.getElementById('ex-count');
  var paperEl = document.getElementById('ex-paper');
  var fillEl = document.getElementById('ex-fill');
  var qEl = document.getElementById('ex-q');
  var optsEl = document.getElementById('ex-opts');
  var nextBtn = document.getElementById('ex-next');
  var prevBtn = document.getElementById('ex-prev');

  var chosen = 'all';
  var list = [];
  var answers = [];
  var at = 0;

  function papers() {
    var items = [{ slug: 'all', ar: 'كل الأسئلة', en: 'All papers', count: DATA.questions.length }].concat(DATA.papers);
    papersBox.textContent = '';
    items.forEach(function (p) {
      var li = document.createElement('li');
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'ex-paper' + (p.slug === chosen ? ' is-on' : '');
      var name = document.createElement('b');
      name.textContent = p.ar;
      var n = document.createElement('span');
      n.textContent = arnClient(p.count) + ' سؤال';
      b.appendChild(name); b.appendChild(n);
      b.addEventListener('click', function () {
        chosen = p.slug;
        papers();
      });
      li.appendChild(b);
      papersBox.appendChild(li);
    });
    var n = chosen === 'all' ? DATA.questions.length : DATA.questions.filter(function (q) { return q.paper === chosen; }).length;
    goBtn.textContent = 'ابدأ الامتحان — ' + n + ' سؤال';
  }

  function pool() {
    return chosen === 'all' ? DATA.questions : DATA.questions.filter(function (q) { return q.paper === chosen; });
  }

  function paperName(slug) {
    for (var i = 0; i < DATA.papers.length; i++) if (DATA.papers[i].slug === slug) return DATA.papers[i].ar;
    return '';
  }

  function start() {
    list = pool();
    answers = list.map(function () { return null; });
    at = 0;
    startBox.hidden = true;
    doneBox.hidden = true;
    runBox.hidden = false;
    render();
    window.scrollTo(0, 0);
  }

  function render() {
    var q = list[at];
    countEl.textContent = 'سؤال ' + arnClient(at + 1) + ' من ' + arnClient(list.length);
    paperEl.textContent = paperName(q.paper);
    fillEl.style.width = Math.round((at / list.length) * 100) + '%';
    qEl.textContent = q.q;
    qEl.setAttribute('dir', 'ltr');
    optsEl.textContent = '';
    q.o.forEach(function (text, i) {
      var li = document.createElement('li');
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'ex-opt' + (answers[at] === i ? ' is-on' : '');
      b.setAttribute('dir', 'ltr');
      var k = document.createElement('b');
      k.textContent = LETTERS[i];
      var t = document.createElement('span');
      t.textContent = text;
      b.appendChild(k); b.appendChild(t);
      b.addEventListener('click', function () {
        answers[at] = i;
        render();
      });
      li.appendChild(b);
      optsEl.appendChild(li);
    });
    nextBtn.disabled = answers[at] === null;
    nextBtn.textContent = at === list.length - 1 ? 'خلّص وشوف النتيجة' : 'التالي';
    prevBtn.disabled = at === 0;
  }

  function finish() {
    var score = 0;
    var wrong = [];
    list.forEach(function (q, i) {
      if (answers[i] === q.a) score++;
      else wrong.push({ q: q, picked: answers[i] });
    });
    var pct = Math.round((score / list.length) * 100);
    document.getElementById('ex-score').textContent = score + ' / ' + list.length;
    document.getElementById('ex-score-of').textContent = 'الدرجة من ' + list.length;
    document.getElementById('ex-pct').textContent = pct + '%' + (wrong.length ? ' · ' + wrong.length + ' سؤال غلط' : ' · كلهم صح');
    document.getElementById('ex-msg').textContent = pct >= 85 ? 'ممتاز يا دكتور.' : pct >= 60 ? 'كويس، والباقي بيتظبط بالمراجعة.' : 'راجع الملاحظات النهائية وبعدين امتحن تاني.';
    var wrongBox = document.getElementById('ex-wrong');
    wrongBox.textContent = '';
    if (!wrong.length) {
      var none = document.createElement('li');
      none.className = 'ex-w';
      none.textContent = 'مفيش ولا غلطة.';
      wrongBox.appendChild(none);
    }
    wrong.forEach(function (w) {
      var li = document.createElement('li');
      li.className = 'ex-w';
      var p = document.createElement('p');
      p.className = 'ex-wq';
      p.setAttribute('dir', 'ltr');
      p.textContent = w.q.q;
      var mine = document.createElement('p');
      mine.className = 'ex-wl';
      mine.setAttribute('dir', 'ltr');
      mine.innerHTML = '<b>' + (w.picked === null ? 'Skipped' : LETTERS[w.picked] + ' · ' + w.q.o[w.picked]) + '</b>';
      var right = document.createElement('p');
      right.className = 'ex-wl good';
      right.setAttribute('dir', 'ltr');
      right.innerHTML = '<b>' + LETTERS[w.q.a] + ' · ' + w.q.o[w.q.a] + '</b>';
      li.appendChild(p); li.appendChild(mine); li.appendChild(right);
      wrongBox.appendChild(li);
    });
    runBox.hidden = true;
    doneBox.hidden = false;
    window.scrollTo(0, 0);
  }

  nextBtn.addEventListener('click', function () {
    if (answers[at] === null) return;
    if (at === list.length - 1) { finish(); return; }
    at++;
    render();
    window.scrollTo(0, 0);
  });
  prevBtn.addEventListener('click', function () {
    if (at === 0) return;
    at--;
    render();
    window.scrollTo(0, 0);
  });
  goBtn.addEventListener('click', start);
  document.getElementById('ex-again').addEventListener('click', function () {
    doneBox.hidden = true;
    startBox.hidden = false;
    window.scrollTo(0, 0);
  });

  papers();
})();
</script>
</body>
</html>`;

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'index.html'), html);
fs.writeFileSync(path.join(outDir, 'exam.json'), JSON.stringify(bank, null, 2));
console.log('exam page', outDir, questions.length, 'questions', papers.length, 'papers');
