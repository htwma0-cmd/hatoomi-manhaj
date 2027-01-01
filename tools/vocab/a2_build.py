import json,re,sys
norm=lambda s: re.sub(r'\s+',' ',s.strip().lower())
plan=json.load(open('a2_plan.json'))
idx=json.load(open('cefrj.json'))
units=[];n=0
def add(**kw):
    global n; n+=1
    u={'id':'en_%s_%05d'%(kw['level'].lower(),n),'language':'en','level':kw['level'],'headword':kw['headword'],
       'display':norm(kw['lemma'].split('/')[0]),'lemma':norm(kw['lemma'].split('/')[0]),'sense_id':1,
       'lexical_type':('single_word' if ' ' not in norm(kw['lemma']) else 'multiword_expression'),
       'pos':kw.get('pos',''),'meaning_ar':kw['meaning_ar'],'example_en':kw['example_en'],'example_ar':kw['example_ar'],
       'sources':kw['sources'],'audio_status':'pending'}
    if '/' in kw['lemma']: u['variants']=kw['lemma'].split('/')
    if kw.get('note'): u['note_ar']=kw['note']
    units.append(u)
for w in plan['keep']:
    hw,ipa,ar,en,tr=w[:5]; k=norm(hw); e=idx.get(k)
    lvl=e[0]['level'] if e else 'A2'
    note=None
    if not e: note='غير موجودة في CEFR-J 1.6 — أُبقيت في A2 بمراجعة يدوية'
    elif lvl!='A2': note='مستواها في CEFR-J 1.6 هو %s، أُبقيت في مجموعة A2 لأنها من وحداتها الأصلية'%lvl
    add(level=lvl,headword=hw,lemma=hw,pos=(e[0]['pos'] if e else ''),meaning_ar=ar,example_en=en,example_ar=tr,
        sources=([{'list':'CEFR-J','version':'1.6','sheet':lvl,'pos':e[0]['pos']}] if e else [{'list':'app-units','note':'مراجعة يدوية'}]),note=note)
pick={norm(c['lemma']):c for c in plan['pick']}
have={u['lemma'] for u in units}
for path in sys.argv[1:]:
    for b in json.load(open(path)):
        cand=pick.get(norm(b['h'])) or pick.get(norm(b['h'].split('/')[0]))
        if not cand: print('skip',b['h']); continue
        if norm(cand['lemma']) in have: print('dup',b['h']); continue
        add(level='A2',headword=cand['lemma'],lemma=cand['lemma'],pos=cand['pos'],meaning_ar=b['ar'],
            example_en=b['en'],example_ar=b['tr'],sources=[{'list':'CEFR-J','version':'1.6','sheet':'A2','pos':cand['pos']}])
        have.add(norm(cand['lemma'].split('/')[0]))
bank={'file':'english-vocab-a2','language':'en','version':'0.1','updated':'2027-01-01',
      'key':'language+lemma+sense_id+lexical_type','units':units}
json.dump(bank,open('english-vocab-a2.json','w'),ensure_ascii=False,separators=(',',':'))
q=[{'lemma':c['lemma'],'pos':c['pos'],'level':'A2'} for c in plan['pick'] if norm(c['lemma'].split('/')[0]) not in have]
json.dump({'file':'english-vocab-a2-queue','language':'en','remaining':len(q),'items':q},open('english-vocab-a2-queue.json','w'),ensure_ascii=False,separators=(',',':'))
from collections import Counter
print('units',len(units),Counter(u['level'] for u in units),'queue',len(q))
