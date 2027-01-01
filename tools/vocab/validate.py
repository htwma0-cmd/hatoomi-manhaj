#!/usr/bin/env python3
"""مدقق بنك مفردات حتومي.
المفتاح الفريد: language + lemma + sense_id + lexical_type (المستوى ليس جزءًا من المفتاح).
يرفض: مفتاحًا مكررًا، وحدة معجمية في أكثر من مستوى، وحدة ناقصة المعنى أو المثال أو المصدر.
"""
import json,sys,collections
def load(p): return json.load(open(p,encoding='utf-8'))
def main(paths):
    units=[]; seen={}; problems=[]
    for p in paths:
        d=load(p)
        for u in d.get('units',[]):
            key=(u['language'],u['lemma'],u.get('sense_id',1),u.get('lexical_type','single_word'))
            if key in seen:
                problems.append(('DUPLICATE_KEY',u['id'],key)); continue
            seen[key]=u['id']
            for f in ('meaning_ar','example_en','example_ar'):
                if not (u.get(f) or '').strip(): problems.append(('MISSING_FIELD',u['id'],f))
            if not u.get('sources'): problems.append(('NO_SOURCE',u['id'],''))
            if '[' not in (u.get('example_en') or '') and ' ' not in u.get('lemma',''):
                problems.append(('NO_HIGHLIGHT',u['id'],u.get('headword')))
            units.append(u)
    bylemma=collections.defaultdict(set)
    for u in units: bylemma[u['lemma']].add(u['level'])
    for l,lv in bylemma.items():
        if len(lv)>1: problems.append(('CROSS_LEVEL',l,sorted(lv)))
    lv=collections.Counter(u['level'] for u in units)
    au=collections.Counter(u.get('audio_status','pending') for u in units)
    print(json.dumps({'units':len(units),'by_level':lv,'audio':au,'problems':len(problems)},ensure_ascii=False))
    for p in problems[:20]: print(' -',p)
    return 1 if problems else 0
if __name__=='__main__':
    sys.exit(main(sys.argv[1:]))
