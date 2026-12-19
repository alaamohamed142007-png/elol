"""إلول — بيسحب أسئلة القسم من صفحة القسم اللي بيبعتها كاتب المحتوى
   ويحوّلها لـ questions.json بنفس صيغة باقي الأقسام.
   التشغيل: python3 scripts/extract-questions.py <section.html> <slug> <n> "<title_ar>" "<title_en>"
   بعد كده: node scripts/build-curriculum.mjs  (بيبني اختبر نفسك وورقة الأسئلة)"""
import json, re, sys, html

def text(fragment):
    t = re.sub(r'<[^>]+>', '', fragment)
    return html.unescape(t).replace('\u00a0', ' ').strip()

def split_bi(s):
    m = re.search(r'\s+[—–-]\s+', s)
    if not m:
        return s.strip(), ''
    i = s.index(m.group(0))
    return s[:i].strip(), s[i + len(m.group(0)):].strip()

def main():
    path, slug, n, title_ar, title_en = sys.argv[1:6]
    src = open(path, encoding='utf-8').read()
    items = re.findall(r'<li class="lp-q">(.*?)</li>\s*(?=<li class="lp-q">|</ol>)', src, re.S)
    if not items:
        items = re.findall(r'<li class="lp-q">(.*)', src, re.S)[:1]
    questions = []
    for it in items:
        qm = re.search(r'<p class="lp-q-t"[^>]*>.*?</span>(.*?)</p>', it, re.S)
        if not qm:
            continue
        q_en = text(qm.group(1))
        why = ''
        wm = re.search(r'<p class="lp-why"[^>]*>(.*?)</p>', it, re.S)
        if wm:
            why = re.sub(r'^Why:\s*', '', text(wm.group(1))).strip()
        opts = re.findall(r'<li class="lp-opt( is-right)?"[^>]*>(.*?)</li>', it, re.S)
        if opts:
            options = []
            for is_right, body in opts:
                lm = re.search(r'<span class="lp-opt-l">([^<]+)</span>', body)
                body2 = re.sub(r'<span class="lp-opt-l">[^<]+</span>', '', body)
                body2 = re.sub(r'<span class="lp-tick".*?</span>', '', body2, flags=re.S)
                label = text(body2)
                en, ar = split_bi(label)
                options.append({"letter": (lm.group(1) if lm else ''), "en": en, "ar": ar,
                                "correct": bool(is_right)})
            questions.append({"group": "أ) اختار الإجابة الصحيحة — MCQ", "q_en": q_en, "q_ar": "",
                              "type": "mcq", "why": why, "options": options})
            continue
        tf = re.search(r'<p class="lp-tf"[^>]*>(.*?)</p>', it, re.S)
        if tf:
            ans = text(tf.group(1))
            questions.append({"group": "ب) صح أو غلط — True or False", "q_en": q_en, "q_ar": "",
                              "type": "tf", "answer": ans})
            continue
        sa = re.search(r'<p class="lp-sa"[^>]*>(.*?)</p>', it, re.S)
        if sa:
            questions.append({"group": "ج) أسئلة مقالية قصيرة — Short answer", "q_en": q_en, "q_ar": "",
                              "type": "short", "answer": text(sa.group(1))})
    out = {"section": {"year": "أولى تخصصي", "course": "Health Assessment (Clinical)",
                       "n": int(n), "slug": slug, "title_ar": title_ar, "title_en": title_en},
           "questions": questions}
    dest = 'c/health-assessment-clinical/%s/questions.json' % slug
    open(dest, 'w', encoding='utf-8').write(json.dumps(out, ensure_ascii=False, indent=1))
    kinds = {}
    for q in questions:
        kinds[q['type']] = kinds.get(q['type'], 0) + 1
    print('wrote', dest, len(questions), 'questions', kinds)

main()
