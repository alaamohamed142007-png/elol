/* إلول — بيولّد صفحات السنين والمواد (HTML ثابت) من curriculum-v1.json.
   التشغيل: node scripts/build-curriculum.mjs  (من جذر الريبو) */
import fs from 'node:fs';
import path from 'node:path';

const arn = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d]);

const ROOT = process.cwd();
const D = JSON.parse(fs.readFileSync(path.join(ROOT, 'curriculum-v1.json'), 'utf8'));
const BASE = D.base;
const WA = 'https://wa.me/201551217310?s=t';
const SHORT = 'https://is.gd/elolnursing';

const esc = (s) => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const rel = (depth) => '../'.repeat(depth);
const abs = (p) => BASE + p;

function head(o) {
  const css = rel(o.depth) + 'curriculum-v1.css';
  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="theme-color" content="#f2ebdf" />
<title>${esc(o.title)}</title>
<meta name="description" content="${esc(o.desc)}" />
<meta name="robots" content="index, follow, max-image-preview:large" />
<link rel="canonical" href="${esc(abs(o.path))}" />
<link rel="manifest" href="${esc(abs('manifest.webmanifest'))}" />
<link rel="icon" type="image/png" href="${esc(abs('icon-elol-192-v2.png'))}" />
<link rel="apple-touch-icon" href="${esc(abs('apple-touch-elol-v2.png'))}" />
<link rel="stylesheet" href="${esc(css)}" />
<meta property="og:type" content="website" />
<meta property="og:site_name" content="اللول ملخصات تمريض" />
<meta property="og:locale" content="ar_EG" />
<meta property="og:title" content="${esc(o.title)}" />
<meta property="og:description" content="${esc(o.desc)}" />
<meta property="og:url" content="${esc(abs(o.path))}" />
<meta property="og:image" content="${esc(abs('og-cover.jpg'))}" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${esc(o.title)}" />
<meta name="twitter:description" content="${esc(o.desc)}" />
<meta name="twitter:image" content="${esc(abs('og-cover.jpg'))}" />
${o.ld ? `<script type="application/ld+json">${JSON.stringify(o.ld)}</script>\n` : ''}</head>
<body>
<div class="cy-wrap">

  <header class="cy-head">
    <a class="cy-brand" href="${esc(rel(o.depth))}">
      <img class="cy-avatar" src="${esc(abs('assets/avatar-4-6e710b3a.jpg'))}" alt="اللول ملخصات تمريض" width="46" height="46" />
      <span class="cy-who">
        <span class="cy-name">${esc(D.brand.name)}</span>
        <span class="cy-tag">${esc(D.brand.tag)}</span>
      </span>
    </a>
    <a class="cy-wa" href="${WA}" rel="noopener">واتساب</a>
  </header>

  <nav class="cy-crumb" aria-label="مسار الصفحة">
    <a href="${esc(rel(o.depth))}">اللول ملخصات تمريض</a>
    <span aria-hidden="true">›</span>
    ${o.crumb.map((c, i) => (c.url
      ? `<a href="${esc(c.url)}">${esc(c.name)}</a>`
      : `<span>${esc(c.name)}</span>`) + (i < o.crumb.length - 1 ? '\n    <span aria-hidden="true">›</span>' : '')).join('\n    ')}
  </nav>

  <main class="cy-main">
${o.body}
  </main>

  <footer class="cy-foot">
    <p>اللول ملخصات تمريض (ELOL Nursing) — محاضرات وملخصات لكلية التمريض، سنة سنة ومادة مادة.</p>
    <p>لو عندك سؤال في مادة، <a href="${WA}" rel="noopener">كلمني على واتساب</a>.</p>
    <p>اللينك القصير للموقع: <a href="${SHORT}">is.gd/elolnursing</a></p>
  </footer>
</div>
</body>
</html>
`;
}

function write(relPath, html) {
  const full = path.join(ROOT, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, html);
  console.log('wrote', relPath, html.length + 'b');
}

const AR = '٠١٢٣٤٥٦٧٨٩';
const ar = (n) => String(n).replace(/[0-9]/g, (d) => AR[+d]);
const count = (n, one, many) => `${ar(n)} ${n === 1 ? one : many}`;

function yearCard(y, depth) {
  const live = y.courses.filter((c) => c.state === 'live').length;
  const meta = y.courses.length
    ? `${count(y.courses.length, 'مادة', 'مواد')} · ${live ? count(live, 'مادة جاهزة', 'مواد جاهزة') : 'المحتوى بينزل أول بأول'}`
    : 'المواد بتنزل أول بأول';
  return `      <a class="cy-year${y.current ? ' is-here' : ''}" href="${esc(rel(depth) + y.url)}">
        <span class="cy-year-n" aria-hidden="true">${esc(y.nAr)}</span>
        <span class="cy-year-body">
          <span class="cy-year-name">${esc(y.name)}${y.current ? '<span class="cy-here-chip">اللي انت فيه</span>' : ''}</span>
          <span class="cy-year-en" dir="ltr">${esc(y.en)}</span>
          <span class="cy-year-meta">${esc(meta)}</span>
        </span>
        <span class="cy-year-go" aria-hidden="true">‹</span>
      </a>`;
}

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

function courseCard(c, depth) {
  const ic = `<span class="cy-course-ic" aria-hidden="true">${iconFor(c.id, 21)}</span>`;
  const inner = `        ${ic}
        <span class="cy-course-body">
          <span class="cy-course-name">${esc(c.name)}</span>
          <span class="cy-course-en" dir="ltr">${esc(c.en)}</span>
          ${c.meta ? `<span class="cy-course-meta">${esc(c.meta)}</span>` : ''}
        </span>
        <span class="cy-state${c.state === 'live' ? ' is-live' : ''}">${c.state === 'live' ? 'جاهزة' : 'قريبًا'}</span>`;
  if (c.state === 'live' && c.url) {
    return `      <li><a class="cy-course is-live" href="${esc(rel(depth) + c.url)}">\n${inner}\n      </a></li>`;
  }
  return `      <li><div class="cy-course">\n${inner}\n      </div></li>`;
}

/* ---------- 1) صفحة السنين ---------- */
function yearsPage() {
  const depth = 1;
  const body = `    <p class="cy-kicker">السنين</p>
    <h1 class="cy-h1">سنين الكلية</h1>
    <p class="cy-en-title" dir="ltr">Years</p>
    <p class="cy-lede">الموقع بقى سنتين: أولى تخصصي وثانية تخصصي. اختار سنتك الأول، وبعدين المادة، وكل مادة ليها صفحتها.</p>

    <div class="cy-years">
${D.years.map((y) => yearCard(y, depth)).join('\n')}
    </div>

    <p class="cy-note">المحتوى بينزل مادة مادة. اللي مكتوب عليه «جاهزة» بيفتح دلوقتي، وأي مادة جديدة بتتفتح أول ما محتواها ينزل.</p>`;
  write('y/index.html', head({
    depth, path: 'y/',
    title: 'سنين الكلية — أولى تخصصي وثانية تخصصي | اللول ملخصات تمريض',
    desc: 'سنين كلية التمريض على موقع اللول: أولى تخصصي وثانية تخصصي، ولكل سنة موادها وصفحاتها ومحاضراتها.',
    crumb: [{ name: 'السنين' }],
    ld: {
      '@context': 'https://schema.org', '@type': 'CollectionPage',
      name: 'سنين الكلية', inLanguage: 'ar', url: abs('y/'),
      hasPart: D.years.map((y) => ({ '@type': 'CollectionPage', name: y.name, url: abs(y.url) }))
    },
    body
  }));
}

function examBlock(y) {
  if (!y.exams || !y.exams.rows || !y.exams.rows.length) return '';
  const ARD = '٠١٢٣٤٥٦٧٨٩';
  const ar = (n) => String(n).replace(/[0-9]/g, (d) => ARD[+d]);
  const cards = y.exams.rows.map((r) => `      <article class="cy-exam-card">
        <div class="cy-exam-top">
          <div class="cy-exam-date-group">
            <span class="cy-exam-w">${esc(r.w)}</span>
            <span class="cy-exam-d">${esc(ar(r.date))}</span>
          </div>
          <span class="cy-exam-pill">${esc(r.dur)}</span>
        </div>
        <p class="cy-exam-subject">${esc(r.subject)}</p>
        <p class="cy-exam-place"><b>المكان</b><span>${esc(r.place)}</span></p>
      </article>`).join('\n');
  return `
    <section class="cy-exam">
      <h2 class="cy-exam-title">${esc(y.exams.title)}</h2>
      <div class="cy-exam-grid">
${cards}
      </div>
      <p class="cy-note">${esc(y.exams.note)}</p>
    </section>`;
}

/* ---------- 2) صفحة سنة ---------- */
function yearPage(y) {
  const depth = 2;
  if (y.homeRedirect) {
    const target = rel(depth) + y.homeRedirect;
    write(y.url + 'index.html', `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(y.name)} | اللول ملخصات تمريض</title>
<link rel="canonical" href="${esc(abs('') + y.homeRedirect)}" />
<meta http-equiv="refresh" content="0; url=${esc(target)}" />
<meta name="robots" content="noindex, follow" />
</head>
<body style="margin:0;padding:32px 20px;background:#f2ebdf;color:#33302b;font-family:'Cairo',Arial,sans-serif;text-align:center;line-height:1.9">
<p>${esc(y.name)} بقت على الصفحة الرئيسية.</p>
<p><a href="${esc(target)}" style="color:#2f6a56;font-weight:700">افتح صفحة ${esc(y.name)}</a></p>
<script>location.replace(${JSON.stringify(target)});</script>
</body>
</html>
`);
    return;
  }
  const live = y.courses.filter((c) => c.state === 'live');
  const body = `    <p class="cy-kicker">السنين</p>
    <h1 class="cy-h1">${esc(y.name)}</h1>
    <p class="cy-en-title" dir="ltr">${esc(y.en)}</p>
    <p class="cy-lede">${esc(y.lede)}</p>

    <h2 class="cy-sec-title">المواد <small>${count(y.courses.length, 'مادة', 'مواد')}${live.length ? ' · ' + count(live.length, 'مادة جاهزة', 'مواد جاهزة') : ''}</small></h2>
    <ul class="cy-courses">
${y.courses.map((c) => courseCard(c, depth)).join('\n')}
    </ul>
${live.length ? '' : `
    <div class="cy-empty">
      <p class="cy-empty-t">محتوى السنة دي بينزل أول بأول</p>
      <p class="cy-empty-s">أول ما مادة تنزل هتلاقيها هنا، ومعاها محاضراتها وملفاتها.</p>
    </div>`}

${examBlock(y)}
    <a class="cy-back" href="${esc(rel(depth) + 'y/')}">→ كل السنين</a>`;
  write(y.url + 'index.html', head({
    depth, path: y.url,
    title: `${y.name} — المواد | اللول ملخصات تمريض`,
    desc: `${y.name} على موقع اللول: ${y.courses.map((c) => c.name).join('، ')}.`,
    crumb: [{ name: 'السنين', url: rel(depth) + 'y/' }, { name: y.name }],
    ld: {
      '@context': 'https://schema.org', '@type': 'CollectionPage',
      name: y.name, inLanguage: 'ar', url: abs(y.url),
      hasPart: live.map((c) => ({ '@type': 'Course', name: c.name, url: abs(c.url) }))
    },
    body
  }));
}

/* ---------- 3) صفحة مادة — تقييم صحي عملي ---------- */
function slotHref(s, sl, ctx) {
  if (!s.files || !s.files[sl.k]) return null;
  return rel(ctx.depth) + 'c/' + ctx.courseId + '/' + s.slug + '/' + sl.file;
}

function sectionCard(s, slots, ctx) {
  const live = slots.filter((sl) => !sl.na);
  const ready = live.filter((sl) => s.files && s.files[sl.k]).length;
  const slotHtml = slots.map((sl) => {
    if (sl.na) return `          <li class="cy-slot is-na">
            <span class="cy-slot-k">${esc(sl.name)}</span>
            <span class="cy-slot-s">${esc(sl.naNote || 'مش موجود في المصدر')}</span>
          </li>`;
    const href = slotHref(s, sl, ctx);
    const inner = `<span class="cy-slot-k">${esc(sl.name)}</span>
            <span class="cy-slot-s">${href ? 'افتح' : 'قريبًا'}</span>`;
    if (href) return `          <li><a class="cy-slot is-on" href="${esc(href)}">\n            ${inner}\n          </a></li>`;
    return `          <li class="cy-slot">\n            ${inner}\n          </li>`;
  }).join('\n');
  const extras = s.extras && s.extras.length
    ? `\n        <p class="cy-extras"><span>زي ما بعت كمان (لسه):</span>${s.extras.map((x) => `<span class="cy-extra">${esc(x)}</span>`).join('')}</p>`
    : '';
  return `      <li class="cy-sec">
        <div class="cy-sec-head">
          <span class="cy-sec-n" aria-hidden="true">${esc(s.n)}</span>
          <span class="cy-sec-t">
            <span class="cy-sec-ar">${esc(s.ar)}</span>
            <span class="cy-sec-en" dir="ltr">${esc(s.en)}</span>
          </span>
          <span class="cy-state${ready ? ' is-live' : ''}">${ready ? (ready === live.length ? 'جاهزة كلها' : ar(ready) + ' من ' + ar(live.length)) : 'قريبًا'}</span>
        </div>
        <ul class="cy-slots">
${slotHtml}
        </ul>${extras}
      </li>`;
}

function bankBlock(c, ctx) {
  if (!c.bank || !c.bank.papers) return '';
  const cards = c.bank.papers.map((paper) => {
    const readyCount = c.bank.paperSlots.filter((sl) => paper.files && paper.files[sl.k]).length;
    const rows = c.bank.paperSlots.map((sl) => {
      const has = paper.files && paper.files[sl.k];
      const BANK_FILES = { pdf: 'paper.pdf', video: 'video.mp4', selftest: 'quiz.html' };
      const fileName = paper.files && paper.files[sl.k];
      const name2 = fileName === true ? BANK_FILES[sl.k] || sl.file : fileName;
      const href = has
        ? rel(ctx.depth) + 'c/' + ctx.courseId + '/' +
          (String(name2).indexOf('/') >= 0 ? name2 : 'bank/' + paper.id + '/' + name2)
        : null;
      const label = (paper.labels && paper.labels[sl.k]) || sl.name;
      const inner = `<span class="cy-slot-k">${esc(label)}</span>
            <span class="cy-slot-s">${href ? 'افتح' : 'قريبًا'}</span>`;
      if (href) return `            <li><a class="cy-slot is-on" href="${esc(href)}">\n              ${inner}\n            </a></li>`;
      return `            <li class="cy-slot">\n              ${inner}\n            </li>`;
    }).join('\n');
    return `      <li class="cy-sec">
        <div class="cy-sec-head">
          <span class="cy-sec-t">
            <span class="cy-sec-ar">${esc(paper.name)}</span>
          </span>
          <span class="cy-state${readyCount ? ' is-live' : ''}">${readyCount ? (readyCount === c.bank.paperSlots.length ? 'جاهزة كلها' : ar(readyCount) + ' من ' + ar(c.bank.paperSlots.length)) : 'قريبًا'}</span>
        </div>
        <ul class="cy-slots cy-bank-slots">
${rows}
        </ul>
      </li>`;
  }).join('\n');
  const fv = c.bank.fullVideo;
  const fullCard = fv ? `      <li class="cy-sec">
        <div class="cy-sec-head">
          <span class="cy-sec-t">
            <span class="cy-sec-ar">${esc(fv.label)}</span>
          </span>
          <span class="cy-state is-live">جاهز</span>
        </div>
        <ul class="cy-slots cy-bank-slots">
            <li><a class="cy-slot is-on" href="${esc(rel(ctx.depth) + 'c/' + ctx.courseId + '/bank/' + fv.file)}">
              <span class="cy-slot-k">${esc(fv.label)}</span>
              <span class="cy-slot-s">افتح</span>
            </a></li>
        </ul>
      </li>` : '';
  const fa = c.bank.fullAudio;
  const audioCard = fa ? `      <li class="cy-sec">
        <div class="cy-sec-head">
          <span class="cy-sec-t">
            <span class="cy-sec-ar">${esc(fa.label)}</span>
          </span>
          <span class="cy-state is-live">جاهز</span>
        </div>
        <ul class="cy-slots cy-bank-slots">
            <li><a class="cy-slot is-on" href="${esc(rel(ctx.depth) + 'c/' + ctx.courseId + '/bank/' + fa.file)}">
              <span class="cy-slot-k">${esc(fa.label)}</span>
              <span class="cy-slot-s">افتح</span>
            </a></li>
        </ul>
      </li>` : '';
  return `
    <h2 class="cy-sec-title">${esc(c.bank.title)} <small>${esc(c.bank.note)}</small></h2>
    <ul class="cy-sections">
${fullCard}
${audioCard}
${cards}
    </ul>`;
}

function voteCard(f, c, ctx) {
  const v = c.finalVote;
  const ready = !!(v && v.question && v.options && v.options.every((o) => o.label));
  const chip = ready ? '<span class="cy-state is-live">صوّت</span>' : '<span class="cy-state">قريبًا</span>';
  if (!ready) {
    return `      <li class="cy-sec">
        <div class="cy-sec-head">
          <span class="cy-sec-n" aria-hidden="true">${esc(f.n)}</span>
          <span class="cy-sec-t">
            <span class="cy-sec-ar">${esc(f.ar)}</span>
            <span class="cy-sec-en" dir="ltr">${esc(f.en)}</span>
          </span>
          ${chip}
        </div>
      </li>`;
  }
  const btns = v.options.map((o) => `            <button type="button" class="cy-vote-btn" data-id="${esc(o.id)}">${esc(o.label)}</button>`).join('\n');
  return `      <li class="cy-sec">
        <div class="cy-sec-head">
          <span class="cy-sec-n" aria-hidden="true">${esc(f.n)}</span>
          <span class="cy-sec-t">
            <span class="cy-sec-ar">${esc(f.ar)}</span>
            <span class="cy-sec-en" dir="ltr">${esc(f.en)}</span>
          </span>
          ${chip}
        </div>
        <div class="cy-vote" data-vote='${esc(JSON.stringify(v))}'>
          <p class="cy-vote-q">${esc(v.question)}</p>
          <div class="cy-vote-acts">
${btns}
          </div>
          <ul class="cy-vote-tally" hidden></ul>
          <p class="cy-vote-note">صوتك بيتسجل مرة واحدة من الجهاز ده، والنتيجة بتظهر بعد ما تصوّت.</p>
        </div>
        <script>
(function(){
  var box=document.querySelector('.cy-vote'); if(!box) return;
  var v=JSON.parse(box.getAttribute('data-vote'));
  var KEY='elol:final-vote';
  var voted=null; try{voted=localStorage.getItem(KEY);}catch(e){}
  var tally=box.querySelector('.cy-vote-tally');
  function api(path,key){ return fetch('https://countapi.mileshilliard.com/api/v1/'+path+'/'+key,{cache:'no-store'}).then(function(r){ if(r.status===404) return 0; return r.json().then(function(j){ return Number(j&&j.value)||0; }); }).catch(function(){ return 0; }); }
  function paint(counts){
    var total=counts.reduce(function(a,b){return a+b;},0);
    tally.textContent='';
    v.options.forEach(function(o,i){
      var n=counts[i]||0, pct=total?Math.round(n/total*100):0;
      var li=document.createElement('li'); li.className='cy-vote-row';
      var b=document.createElement('b'); b.textContent=o.label;
      var bar=document.createElement('span'); bar.className='cy-vote-bar';
      var fill=document.createElement('i'); fill.style.width=pct+'%'; bar.appendChild(fill);
      var num=document.createElement('span'); num.className='cy-vote-n'; num.textContent=n+' · '+pct+'%';
      li.appendChild(b); li.appendChild(bar); li.appendChild(num); tally.appendChild(li);
    });
    tally.hidden=false;
  }
  function load(){ Promise.all(v.options.map(function(o){ return api('get',o.key); })).then(paint); }
  box.querySelectorAll('.cy-vote-btn').forEach(function(btn){
    btn.addEventListener('click',function(){
      if(voted) return;
      var id=btn.getAttribute('data-id');
      var opt=v.options.filter(function(o){return o.id===id;})[0]; if(!opt) return;
      box.querySelectorAll('.cy-vote-btn').forEach(function(b){ b.disabled=true; });
      api('hit',opt.key).then(function(){ try{localStorage.setItem(KEY,id);}catch(e){} voted=id; load(); });
    });
  });
  if(voted){ box.querySelectorAll('.cy-vote-btn').forEach(function(b){ b.disabled=true; }); load(); }
})();
        </script>
      </li>`;
}

function notesPage(c, dir, data, depth) {
  const groups = data.groups;
  const points = groups.reduce((n, g) => n + g.points.length, 0);
  const body = `    <p class="cy-kicker">${esc(c.title)} · أولى تخصصي</p>
    <h1 class="cy-h1">${esc(data.title)}</h1>
    <p class="cy-en-title" dir="ltr">${esc(data.en)}</p>
    <p class="cy-lede">${esc(data.sub)} — ${arn(groups.length)} مجموعات و${arn(points)} نقطة، كلها من أسئلة البنك.</p>

    <div class="fn-head">
      <span class="fn-meta">${arn(groups.length)} مجموعات · ${arn(points)} نقطة</span>
      <span class="fn-acts">
        <a class="fn-btn" href="notes.pdf" target="_blank" rel="noopener">نسخة PDF للطباعة</a>
        <button type="button" class="fn-btn" onclick="window.print()">اطبع الصفحة</button>
      </span>
    </div>

${groups.map((g, i) => `    <section class="fn-g">
      <h2 class="fn-h"><span class="fn-n" aria-hidden="true">${esc(String(i + 1))}</span> ${esc(g.ar)} <span class="fn-h-en" dir="ltr">${esc(g.en)}</span></h2>
      <ul class="fn-pts">
${g.points.map((pt) => `        <li><p class="fn-ar">${esc(pt.ar)}</p><p class="fn-en" dir="ltr">${esc(pt.en)}</p></li>`).join('\n')}
      </ul>
    </section>`).join('\n')}

    <p class="cy-foot">بالتوفيق والنجاح يا دكتور ♥</p>

    <a class="cy-back" href="${esc(rel(depth))}y/spec-1/health-assessment-clinical/">→ صفحة تقييم صحي — عملي</a>`;
  write(dir + 'index.html', head({
    depth, path: dir,
    title: `${data.title} — ${c.title} | اللول ملخصات تمريض`,
    desc: `${data.title} لمادة ${c.title}: ${arn(groups.length)} مجموعات و${arn(points)} نقطة من أسئلة البنك، ومعاها نسخة PDF للطباعة.`,
    crumb: [
      { name: 'السنين', url: rel(depth) + 'y/' },
      { name: 'أولى تخصصي', url: rel(depth) + 'y/spec-1/' },
      { name: c.title, url: rel(depth) + 'y/spec-1/health-assessment-clinical/' },
      { name: data.title }
    ],
    ld: {
      '@context': 'https://schema.org', '@type': 'LearningResource',
      name: data.title, alternateName: data.en, inLanguage: 'ar',
      url: abs(dir), isPartOf: { '@type': 'Course', name: c.title, alternateName: c.en }
    },
    body
  }));
}

function haPage(c) {
  const depth = 3;
  const body = `    <p class="cy-kicker">أولى تخصصي</p>
    <h1 class="cy-h1">${esc(c.title)}</h1>
    <p class="cy-en-title" dir="ltr">${esc(c.en)}</p>
    <p class="cy-lede">${esc(c.lede)}</p>
    <p class="cy-note">${esc(c.note)}</p>

    <ul class="cy-legend" aria-label="خانات كل قسم">
${c.slots.map((s) => `      <li>${esc(s.name)}</li>`).join('\n')}
    </ul>

    <h2 class="cy-sec-title">الأقسام <small>${count(c.sections.length, 'قسم', 'أقسام')} · كل قسم فيه ${count(c.slots.filter((s) => !s.na).length, 'خانة', 'خانات')}</small></h2>
    <ul class="cy-sections">
${c.sections.map((s) => sectionCard(s, c.slots, { depth, courseId: 'health-assessment-clinical' })).join('\n')}
    </ul>

    <h2 class="cy-sec-title">آخر المادة <small>ملاحظات وبنك أسئلة وتصويت</small></h2>
    <ul class="cy-sections">
${c.finals.map((f) => {
      if (f.vote) return voteCard(f, c, { depth });
      const href = f.file ? rel(depth) + 'c/health-assessment-clinical/' + (f.dir || 'finals') + '/' + f.file : null;
      return `      <li class="cy-sec">
        <div class="cy-sec-head">
          <span class="cy-sec-n" aria-hidden="true">${esc(f.n)}</span>
          <span class="cy-sec-t">
            <span class="cy-sec-ar">${esc(f.ar)}</span>
            <span class="cy-sec-en" dir="ltr">${esc(f.en)}</span>
          </span>
          <span class="cy-state${href ? ' is-live' : ''}">${href ? 'جاهز' : 'لسه'}</span>
        </div>${href ? `
        <ul class="cy-slots">
          <li><a class="cy-slot is-on" href="${esc(href)}">
            <span class="cy-slot-k">${esc(f.label || f.ar)}</span>
            <span class="cy-slot-s">افتح</span>
          </a></li>
        </ul>` : ''}
      </li>`;
    }).join('\n')}
    </ul>

${bankBlock(c, { depth, courseId: 'health-assessment-clinical' })}

    <a class="cy-back" href="${esc(rel(depth))}?year=spec-1">→ صفحة أولى تخصصي</a>`;
  write(c.url + 'index.html', head({
    depth, path: c.url,
    title: `${c.title} — ٦ أقسام | اللول ملخصات تمريض`,
    desc: `${c.title} (${c.en}): ٦ أقسام — ${c.sections.map((s) => s.en).join('، ')}. لكل قسم ملخص وفيديو وأسئلة واختبر نفسك وتسجيل صوتي.`,
    crumb: [
      { name: 'السنين', url: rel(depth) + 'y/' },
      { name: 'أولى تخصصي', url: rel(depth) + 'y/spec-1/' },
      { name: c.title }
    ],
    ld: {
      '@context': 'https://schema.org', '@type': 'Course',
      name: c.title, alternateName: c.en, inLanguage: 'ar', url: abs(c.url),
      provider: { '@type': 'Organization', name: 'اللول ملخصات تمريض', url: BASE },
      hasPart: c.sections.map((s) => ({ '@type': 'LearningResource', name: s.ar, alternateName: s.en }))
    },
    body
  }));
}

/* ---------- 4) صفحة مادة — التمريض العملي (نسا وتوليد) ---------- */
function lectureCard(l, c, depth) {
  const base = rel(depth);
  const slots = (c.lectureSlots || []).map((sl) => ({
    name: sl.name,
    file: sl.tpl.replace(/NN/g, l.n).replace(/SLUG/g, l.slug)
  })).filter((sl) => fs.existsSync(sl.file));
  const chip = slots.length
    ? `<span class="cy-state is-live">جاهزة كلها</span>`
    : '<span class="cy-state">قريبًا</span>';
  const list = slots.map((sl) => `          <li><a class="cy-slot is-on" href="${esc(base + sl.file)}">
            <span class="cy-slot-k">${esc(sl.name)}</span>
            <span class="cy-slot-s">افتح</span>
          </a></li>`).join('\n');
  return `      <li class="cy-sec">
        <div class="cy-sec-head">
          <span class="cy-sec-n" aria-hidden="true">${esc(l.n)}</span>
          <span class="cy-sec-t">
            <span class="cy-sec-ar">${esc(l.ar)}</span>
            <span class="cy-sec-en" dir="ltr">${esc(l.en)}</span>
            <span class="cy-sec-len" dir="ltr">${esc(l.length)}</span>
          </span>
          ${chip}
        </div>
        <ul class="cy-slots">
${list}
        </ul>
      </li>`;
}

function obgynPage(c) {
  const depth = 3;
  const body = `    <p class="cy-kicker">ثانية تخصصي</p>
    <h1 class="cy-h1">${esc(c.title)}</h1>
    <p class="cy-en-title" dir="ltr">${esc(c.en)}</p>
    <p class="cy-lede">${esc(c.lede)}</p>

    <a class="cy-cta" href="${esc(rel(depth))}?in=1">افتح الكورس التفاعلي</a>
    <p class="cy-note">${esc(c.note)}</p>

    <h2 class="cy-sec-title">المحاضرات <small>${count(c.lectures.length, 'محاضرة', 'محاضرات')} · كل محاضرة كارت فيه ملفاتها</small></h2>
    <ul class="cy-sections">
${c.lectures.map((l) => lectureCard(l, c, depth)).join('\n')}
    </ul>

    <h2 class="cy-sec-title">آخر المادة <small>ملاحظات وبنك أسئلة وتصويت</small></h2>
    <ul class="cy-sections">
${c.finals.map((f) => `      <li class="cy-sec">
        <div class="cy-sec-head">
          <span class="cy-sec-n" aria-hidden="true">${esc(f.n)}</span>
          <span class="cy-sec-t">
            <span class="cy-sec-ar">${esc(f.ar)}</span>
            <span class="cy-sec-en" dir="ltr">${esc(f.en)}</span>
          </span>
          <span class="cy-state">قريبًا</span>
        </div>
      </li>`).join('\n')}
    </ul>

    <a class="cy-back" href="${esc(rel(depth) + 'y/spec-2/')}">→ كل مواد ثانية تخصصي</a>`;
  write(c.url + 'index.html', head({
    depth, path: c.url,
    title: `${c.title} — ١٢ محاضرة PDF وفيديو | اللول ملخصات تمريض`,
    desc: `${c.title} (${c.en}): ١٢ محاضرة تمريض عملي في نسا وتوليد، لكل محاضرة ملف PDF وفيديو شرح وصفحة خلاصة وأسئلة.`,
    crumb: [
      { name: 'السنين', url: rel(depth) + 'y/' },
      { name: 'ثانية تخصصي', url: rel(depth) + 'y/spec-2/' },
      { name: c.title }
    ],
    ld: {
      '@context': 'https://schema.org', '@type': 'Course',
      name: c.title, alternateName: c.en, inLanguage: 'ar', url: abs(c.url),
      provider: { '@type': 'Organization', name: 'اللول ملخصات تمريض', url: BASE },
      hasPart: c.lectures.map((l) => ({ '@type': 'LearningResource', name: l.ar, alternateName: l.en, url: abs('l/' + l.slug + '/') }))
    },
    body
  }));
}

/* ---------- 5) curriculum-v1.js (بيانات + شريط السنين + مساحة الأسماء) ---------- */
function runtimeJs() {
  const order = D.years.map((y) => y.id);
  const data = {
    root: '/elol/',
    defaultCourse: 'obgyn-practical',
    years: D.years.map((y) => ({
      id: y.id, name: y.name, nAr: y.nAr, url: y.url, current: !!y.current,
      exams: y.exams || null,
      courses: y.courses.map((c) => ({
        id: c.id, name: c.name, url: c.url || null, state: c.state, here: !!c.here, meta: c.meta || null
      }))
    })),
    order,
    courses: Object.keys(D.courses).reduce((acc, k) => {
      acc[k] = { name: D.courses[k].title, url: D.courses[k].url };
      return acc;
    }, {})
  };
  const src = fs.readFileSync(path.join(ROOT, 'scripts/curriculum-runtime.js'), 'utf8');
  const out = src.replace('/*__DATA__*/ null', JSON.stringify(data));
  fs.writeFileSync(path.join(ROOT, 'curriculum-v1.js'), out);
  console.log('wrote curriculum-v1.js', out.length + 'b');
}

/* ---------- تشغيل ---------- */
yearsPage();
for (const y of D.years) yearPage(y);
const HA = D.courses['health-assessment-clinical'];
haPage(HA);
if (HA.notes) {
  const ndir = 'c/health-assessment-clinical/' + HA.notes.dir + '/';
  const ndata = JSON.parse(fs.readFileSync(ndir + HA.notes.json, 'utf8'));
  notesPage(HA, ndir, ndata, 3);
  console.log('notes page', ndir, ndata.groups.length, 'groups', ndata.groups.reduce((n, g) => n + g.points.length, 0), 'points');
}
obgynPage(D.courses['obgyn-practical']);
runtimeJs();

/* صفحات «اختبر نفسك» بتتبني من questions.json بتاع كل قسم */
await import('./build-quiz.mjs');
