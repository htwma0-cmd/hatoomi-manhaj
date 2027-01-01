import json,re
cefrj=json.load(open('cefrj.json'))
app=json.load(open('/tmp/app/english-data-a1.json'))
pick=json.load(open('a1_pick.json'))
batch=json.load(open('batch1.json'))
norm=lambda s: re.sub(r'\s+',' ',s.strip().lower())
units=[];n=0
def add(**kw):
    global n
    n+=1
    u={'id':'en_%s_%05d'%(kw['level'].lower(),n),'language':'en','level':kw['level'],
       'headword':kw['headword'],'display':kw.get('display') or kw['headword'],
       'lemma':norm(kw['lemma']),'sense_id':kw.get('sense_id',1),
       'lexical_type':kw.get('lexical_type','single_word'),'pos':kw.get('pos',''),
       'meaning_ar':kw['meaning_ar'],'example_en':kw['example_en'],'example_ar':kw['example_ar'],
       'sources':kw['sources'],'audio_status':kw.get('audio_status','pending'),'audio':kw.get('audio')}
    if kw.get('ipa'): u['ipa']=kw['ipa']
    if kw.get('note'): u['note_ar']=kw['note']
    units.append(u)
# 1) existing 192 audited
seen=set()
for un in app['units']:
    for w in un['words']:
        hw=w[0]; k=norm(hw)
        if k in seen: continue
        seen.add(k)
        e=cefrj.get(k)
        lvl=e[0]['level'] if e else 'A1'
        note=None
        if not e: note='غير موجودة في CEFR-J 1.6 — أُبقيت في A1 بمراجعة يدوية، تحتاج رأي مدرّس'
        elif lvl!='A1': note='أُعيد تصنيفها إلى %s بحسب CEFR-J 1.6 (كانت في وحدة A1)'%lvl
        add(level=lvl,headword=hw,lemma=hw,pos=(e[0]['pos'] if e else ''),
            lexical_type=('single_word' if ' ' not in hw else 'multiword_expression'),
            meaning_ar=w[2],example_en=w[3],example_ar=w[4],ipa=w[1],
            sources=([{'list':'CEFR-J','version':'1.6','sheet':lvl,'pos':e[0]['pos']}] if e else [{'list':'app-units','note':'مراجعة يدوية'}]),
            note=note)
# 2) new authored batch
authored={norm(b['h']) for b in batch}
for b in batch:
    p=[c for c in pick if norm(c['lemma'])==norm(b['h'])]
    if not p: print('WARN not in pick:',b['h']); continue
    p=p[0]
    add(level='A1',headword=p['lemma'],lemma=p['lemma'],pos=p['pos'],
        lexical_type=('single_word' if ' ' not in p['lemma'] and '/' not in p['lemma'] else 'multiword_expression'),
        meaning_ar=b['ar'],example_en=b['en'],example_ar=b['tr'],
        sources=[{'list':'CEFR-J','version':'1.6','sheet':'A1','pos':p['pos']}])
# 3) queue
queue=[{'lemma':c['lemma'],'pos':c['pos'],'level':'A1'} for c in pick if norm(c['lemma']) not in authored]
bank={'file':'english-vocab-a1','language':'en','version':'0.1','updated':'2027-01-01',
      'key':'language+lemma+sense_id+lexical_type','units':units}
json.dump(bank,open('english-vocab-a1.json','w'),ensure_ascii=False,separators=(',',':'))
json.dump({'file':'english-vocab-a1-queue','language':'en','remaining':len(queue),'items':queue},open('english-vocab-a1-queue.json','w'),ensure_ascii=False,separators=(',',':'))
from collections import Counter
print('units',len(units),Counter(u['level'] for u in units),'queue',len(queue))
print('complete',sum(1 for u in units if u['meaning_ar'] and u['example_en'] and u['example_ar']))
