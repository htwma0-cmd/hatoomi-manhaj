import json,re,sys
norm=lambda s: re.sub(r'\s+',' ',s.strip().lower())
bank=json.load(open('english-vocab-a1.json'))
pick={norm(c['lemma']):c for c in json.load(open('a1_pick.json'))}
have={u['lemma'] for u in bank['units']}
n=len(bank['units'])
added=0;warn=[]
for path in sys.argv[1:]:
    for b in json.load(open(path)):
        h=b['h']; key=norm(h)
        cand=pick.get(key) or pick.get(norm(key.split('/')[0]))
        if not cand: warn.append(('no-pick',h)); continue
        lemma=norm(cand['lemma'].split('/')[0])
        if lemma in have: warn.append(('dup',h)); continue
        n+=1
        u={'id':'en_a1_%05d'%n,'language':'en','level':'A1','headword':cand['lemma'],'display':lemma,
           'lemma':lemma,'sense_id':1,'lexical_type':('single_word' if ' ' not in lemma else 'multiword_expression'),
           'pos':cand['pos'],'meaning_ar':b['ar'],'example_en':b['en'],'example_ar':b['tr'],
           'sources':[{'list':'CEFR-J','version':'1.6','sheet':'A1','pos':cand['pos']}],'audio_status':'pending'}
        if '/' in cand['lemma']: u['variants']=[v for v in cand['lemma'].split('/')]
        bank['units'].append(u); have.add(lemma); added+=1
bank['version']='0.2'
json.dump(bank,open('english-vocab-a1.json','w'),ensure_ascii=False,separators=(',',':'))
q=[{'lemma':c['lemma'],'pos':c['pos'],'level':'A1'} for c in json.load(open('a1_pick.json')) if norm(c['lemma'].split('/')[0]) not in have]
json.dump({'file':'english-vocab-a1-queue','language':'en','remaining':len(q),'items':q},open('english-vocab-a1-queue.json','w'),ensure_ascii=False,separators=(',',':'))
from collections import Counter
print('added',added,'total',len(bank['units']),Counter(u['level'] for u in bank['units']),'queue',len(q))
print('warn',warn[:5])
