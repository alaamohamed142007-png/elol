/* إلول — المصطلحات التفاعلية في صفحات المحاضرات.
   بياخد قائمة مصطلحات كل محاضرة من scripts/terms-ar.json (نفس اللي في الموقع)، وبعدين:
   1) بيلف أول ظهور لكل مصطلح في نص المحاضرة (الخلاصة/الخطوات/الأسئلة) في كلمة
      تتفتح بالضغط عليها، والمعنى العربي بيظهر في آخر السطر — بـ CSS بس،
      من غير جافاسكريبت.
   2) بيضيف قسم «مصطلحات المحاضرة» في آخر المحتوى بكل مصطلحات المحاضرة ومعاها المعنى.
   التشغيل: node scripts/lecture-terms.mjs
*/

import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const TERMS_FILE = path.join(ROOT, 'scripts', 'terms-ar.json');

/* ---------- 1. المصطلحات ---------- */

function loadTerms() {
  return JSON.parse(fs.readFileSync(TERMS_FILE, 'utf8'));
}

/* ---------- 2. أدوات HTML ---------- */

const ALLOWED = ['lp-zabda', 'lp-steps', 'lp-quiz'];
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);

function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/* بيسمح بالجمع (s) وبالشرطة أو المسافة بين الكلمات، عشان «Leopold maneuvers»
   تلاقي «Leopold maneuver» و«Mid-stream» تلاقي «midstream» */
function termRe(term) {
  const words = term.trim().split(/[\s\-‑–—/]+/).map(escapeRe);
  let body = words.join('[\\s\\-\\u2010-\\u2015/]*');
  if (/s$/i.test(term.trim())) body = body.replace(/s$/, 's?');
  else body += 's?';
  return new RegExp('(?<![A-Za-z0-9])(' + body + ')(?![A-Za-z0-9])', 'gi');
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* الكلمة نفسها في مكانها، والمعنى بيتحط في آخر السطر (نفس الأب) عشان ميقصّش الجملة */
function termInline(id, text) {
  return (
    '<input type="checkbox" class="tm-c" id="' + id + '" aria-label="معنى المصطلح ' + esc(text) + '">' +
    '<label class="tm-w" for="' + id + '"><span dir="ltr">' + text + '</span></label>'
  );
}

function glossMarkup(gloss) {
  return '<span class="tm-g" dir="rtl" lang="ar">' + gloss + '</span>';
}

/* بيلف أول ظهور لكل مصطلح جوّه النص المسموح بيه */
function wrapTerms(html, terms, n) {
  let out = '';
  let i = 0;
  const stack = []; // {tag, allowed, glosses}
  const placed = new Set();
  let seq = 0;
  const len = html.length;

  const allowedNow = () => stack.some((s) => s.allowed);

  while (i < len) {
    if (html.startsWith('<!--', i)) {
      const j = html.indexOf('-->', i);
      const end = j < 0 ? len : j + 3;
      out += html.slice(i, end);
      i = end;
      continue;
    }
    if (html.startsWith('<!', i)) {
      const j = html.indexOf('>', i);
      const end = j < 0 ? len : j + 1;
      out += html.slice(i, end);
      i = end;
      continue;
    }
    if (html[i] === '<') {
      const j = html.indexOf('>', i);
      const end = j < 0 ? len : j + 1;
      const tag = html.slice(i, end);
      const raw = tag.slice(1, -1);
      if (raw[0] === '/') {
        const name = raw.slice(1).trim().toLowerCase();
        for (let k = stack.length - 1; k >= 0; k--) {
          if (stack[k].tag === name) {
            // المعاني بتظهر في آخر العنصر اللي فيه المصطلح
            for (let m = stack.length - 1; m >= k; m--) {
              if (stack[m].glosses.length) out += stack[m].glosses.join('');
            }
            stack.length = k;
            break;
          }
        }
      } else {
        const name = raw.split(/[\s/>]/)[0].toLowerCase();
        if (name === 'script' || name === 'style' || name === 'textarea') {
          const close = html.toLowerCase().indexOf('</' + name, end);
          const stop = close < 0 ? len : html.indexOf('>', close) + 1;
          out += html.slice(i, stop);
          i = stop;
          continue;
        }
        const cls = (raw.match(/class="([^"]*)"/) || [])[1] || '';
        const allowed = cls.split(/\s+/).some((c) => ALLOWED.includes(c));
        if (cls.split(/\s+/).includes('lp-sec')) placed.clear();
        if (!VOID.has(name) && !raw.endsWith('/')) stack.push({ tag: name, allowed, glosses: [] });
      }
      out += tag;
      i = end;
      continue;
    }

    // نص
    let j = html.indexOf('<', i);
    if (j < 0) j = len;
    const text = html.slice(i, j);
    i = j;

    if (!allowedNow() || !/[A-Za-z]/.test(text)) { out += text; continue; }

    const taken = [];
    const ops = [];
    const order = terms
      .map((t, idx) => idx)
      .filter((idx) => !placed.has(idx))
      .sort((a, b) => terms[b].t.length - terms[a].t.length);

    for (const idx of order) {
      const re = termRe(terms[idx].t);
      re.lastIndex = 0;
      let m;
      while ((m = re.exec(text))) {
        const s = m.index;
        const e = s + m[0].length;
        if (taken.some(([ts, te]) => s < te && e > ts)) continue;
        taken.push([s, e]);
        ops.push({ s, e, idx });
        placed.add(idx);
        break;
      }
    }

    if (!ops.length) { out += text; continue; }

    ops.sort((a, b) => a.s - b.s);
    let cursor = 0;
    for (const op of ops) {
      out += text.slice(cursor, op.s);
      seq++;
      out += termInline('tm-' + n + '-' + seq, text.slice(op.s, op.e));
      const frame = stack[stack.length - 1];
      if (frame) frame.glosses.push(glossMarkup(terms[op.idx].a));
      cursor = op.e;
    }
    out += text.slice(cursor);
  }

  return out;
}

/* ---------- 3. قسم مصطلحات المحاضرة ---------- */

function termsSection(terms) {
  const rows = terms
    .map((t) => '<li><b class="lp-tl-t" dir="ltr">' + esc(t.t) + '</b><span class="lp-tl-a">' + t.a + '</span></li>')
    .join('');
  return (
    '<!--lp-terms:start-->' +
    '<section class="lp-sec lp-terms">' +
    '<h2>مصطلحات المحاضرة</h2>' +
    '<p class="lp-sec-note">كل مصطلحات المحاضرة ومعناها بالعربي.</p>' +
    '<ul class="lp-tlist">' + rows + '</ul>' +
    '</section>' +
    '<!--lp-terms:end-->'
  );
}

const HINT =
  '<!--lp-terms:hint-->' +
  '<p class="lp-hint"><span class="lp-hint-i" aria-hidden="true">؟</span>' +
  '<span>الكلمات اللي تحتها خط منقّط ليها معنى عربي: دوس عليها، المعنى يظهر في آخر السطر. دوس تاني تقفله.</span></p>';

/* ---------- 4. تشغيل على الصفحات ---------- */

const TERM_SPAN_RE =
  /<span class="tm"><input[^>]*><label[^>]*><span dir="ltr">([\s\S]*?)<\/span><\/label><span class="tm-g"[^>]*>[\s\S]*?<\/span><\/span>/g;
const TERM_INLINE_RE =
  /<input type="checkbox" class="tm-c"[^>]*><label class="tm-w"[^>]*><span dir="ltr">([\s\S]*?)<\/span><\/label>/g;

function stripPrevious(html) {
  return html
    .replace(TERM_SPAN_RE, '$1')
    .replace(TERM_INLINE_RE, '$1')
    .replace(/<span class="tm-g"[^>]*>[\s\S]*?<\/span>/g, '')
    .replace(/<!--lp-terms:start-->[\s\S]*?<!--lp-terms:end-->/g, '')
    .replace(/<!--lp-terms:hint-->[\s\S]*?<\/p>\n?/g, '');
}

function main() {
  const all = loadTerms();
  const dirs = fs.readdirSync(path.join(ROOT, 'l')).filter((d) => /^\d\d-/.test(d)).sort();
  let touched = 0;

  for (const d of dirs) {
    const n = d.slice(0, 2);
    const terms = all[n];
    if (!terms || !terms.length) { console.log('تخطي ' + d); continue; }
    const file = path.join(ROOT, 'l', d, 'index.html');
    let html = fs.readFileSync(file, 'utf8');
    html = stripPrevious(html);

    if (!html.includes('class="lp-terms"')) {
      html = html.replace(/(\s*)<nav class="lp-pager"/, '\n\n    ' + termsSection(terms) + '$1<nav class="lp-pager"');
    }
    if (!html.includes('lp-terms:hint')) {
      html = html.replace(/(<p class="lp-note">[\s\S]*?<\/p>)/, '$1\n\n    ' + HINT);
    }

    html = wrapTerms(html, terms, n);
    fs.writeFileSync(file, html);
    touched++;
    console.log(d + ': ' + (html.match(/class="tm-c"/g) || []).length + ' مصطلح تفاعلي من ' + terms.length);
  }
  console.log('خلص: ' + touched + ' صفحة');
}

main();
