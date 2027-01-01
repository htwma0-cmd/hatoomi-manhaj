import json,os
# grammar: 8 original + 4 new
base=json.load(open('/tmp/masa/public/assets/grammar-c1.json'))['units']
more=json.load(open('grammar_more.json'))
units=sorted(base+more,key=lambda u:u['order'])
assert len(units)==12
lessons=[];typ=[];quiz=[]
for n,u in enumerate(units,1):
    q=[];t=[]
    for it in u['items']:
        if it.get('type')=='choice':
            opts=list(it['options']);a=int(it.get('answer') or 0)
            if a: opts=[opts[a]]+opts[:a]+opts[a+1:]
            q.append({'s':it['q'],'opts':opts,'why':it.get('why_ar','')})
        elif it.get('type')=='order':
            t.append({'s':' — '.join(it['tokens']),'hint':'رتّب الكلمات في جملة','ok':[it['answer']],'why':it.get('why_ar','')})
        else:
            t.append({'s':it.get('q'),'hint':'','ok':it.get('accepted') or [],'why':it.get('why_ar','')})
    tab=u.get('table') or {}
    lessons.append({'id':'c1-%02d'%n,'de':u['title_de'],'ar':u['title_ar'],
      'intro':[u.get('can_do_ar',''),u.get('rule_ar','')],'head':tab.get('head') or [],'rows':tab.get('rows') or [],
      'examples':u.get('examples') or [],
      'mistakes':[{'bad':x['wrong'],'good':x['right'],'why':x.get('why_ar','')} for x in (u.get('traps') or [])],
      'quiz':q,'type':t})
G={'file':'german-c1-grammar','level':'C1','lessons':lessons}
json.dump(G,open('german-c1-grammar.json','w'),ensure_ascii=False,separators=(',',':'))
print('grammar lessons',len(lessons),'quiz',sum(len(l['quiz']) for l in lessons),'type',sum(len(l['type']) for l in lessons))
# lessons + practice
L=json.load(open('part1.json'))+json.load(open('part2.json'))+json.load(open('part3.json'))
W=json.load(open('german-c1-words.json')); decks={d['id']:d for d in W['decks']}
gids={g['id'] for g in lessons}
out=[];pd={};reading=[]
for x in L:
    d=decks[x['deck']]
    names=[w['w'] for w in d['words']][:30]
    out.append({'id':x['id'],'deck':x['deck'],'de':x['de'],'ar':x['ar'],'goals':x['goals'],'words':names,
                'read':x['read_id'],'dlg':x['dlg'],'speak':x['speak'],'write':0,'core':10})
    reading.append({'id':x['read_id'],'deck':x['deck'],'de':x['de'],'ar':x['ar'],'text':x['text']})
    pd[x['deck']]={'order':[{'ok':[' '.join(t)],'ar':'','why':''} for t in x['order']],
                   'errors':[{'pre':'','bad':b,'ok':[g],'post':'','ar':'','why':w} for b,g,w in x['errors']],
                   'cases':[],'paras':[],
                   'writing':[{'title':x['speak']['t'],'task':x['speak']['task'],'points':[],'phrases':x['speak']['phrases'],'min':80,'model':[x['speak']['sample']]}]}
json.dump({'file':'german-lessons-c1','level':'C1','lessons':out},open('german-lessons-c1.json','w'),ensure_ascii=False,separators=(',',':'))
gaps=[]
for g in lessons:
    for it in g['type']:
        if '___' in (it.get('s') or '') and it.get('ok'): gaps.append({'s':it['s'],'hint':it.get('hint',''),'ok':it['ok'],'ar':'','why':it.get('why','')})
exam={'lesen':[
 {'de':L[0]['de'],'text':L[0]['text'],'qs':[{'q':'Die Ministerin sagt, die Reform sei einfach durchzusetzen.','opts':['Richtig','Falsch'],'why':'هي تقول إنها ضرورية لكنها غير محبوبة.'},{'q':'Was fordert der Sprecher der Opposition?','opts':['Neue Verhandlungen.','Offenlegung der Zahlen.','Rücktritt der Ministerin.'],'why':'«der Bund müsse die Zahlen offenlegen».'}]},
 {'de':L[3]['de'],'text':L[3]['text'],'qs':[{'q':'Der Bewerber war vorher in der Buchhaltung tätig.','opts':['Richtig','Falsch'],'why':'«drei Jahre in der Buchhaltung».'},{'q':'Warum will er wechseln?','opts':['Wegen des Gehalts.','Wegen einer anspruchsvolleren Aufgabe.','Wegen des Standorts.'],'why':'«Die Suche nach einer anspruchsvolleren Aufgabe».'}]},
 {'de':L[8]['de'],'text':L[8]['text'],'qs':[{'q':'Das Theater wäre fast geschlossen worden.','opts':['Richtig','Falsch'],'why':'«wäre vor zehn Jahren fast geschlossen worden».'},{'q':'Was hat die Stadt geändert?','opts':['Sie zahlt mehr Zuschuss.','Sie schließt keine Einrichtung mehr ohne Gutachten.','Sie hat das Theater verkauft.'],'why':'«Kultureinrichtungen werden nicht mehr ohne Gutachten geschlossen».'}]}],
 'hoeren':[{'de':'Ansage im Rathaus','text':['Liebe Bürgerinnen und Bürger, die Stadtverwaltung bleibt am Freitag geschlossen. Anträge können weiterhin online gestellt werden. Die Beratung im Erdgeschoss ist ab Montag wieder geöffnet, allerdings nur nach vorheriger Terminvereinbarung.'],'qs':[{'q':'Wann ist die Verwaltung wieder geöffnet?','opts':['Am Freitag.','Am Montag.','Erst nächsten Monat.'],'why':'«ab Montag wieder geöffnet».'},{'q':'Braucht man für die Beratung einen Termin?','opts':['Ja.','Nein.','Nur online.'],'why':'«nur nach vorheriger Terminvereinbarung».'}]}],
 'gaps':gaps[:10],
 'orders':[{'ok':[' '.join(t)],'ar':'','why':''} for x in L for t in x['order']][:6],
 'writing':[{'title':'خطاب رسمي','task':'اكتب خطابًا رسميًا قصيرًا إلى إدارة الجامعة تطلب فيه توضيحًا عن رسوم التسجيل.','points':['سبب الكتابة','السؤال المحدد','طلب الرد'],'phrases':['Sehr geehrte Damen und Herren,','Ich wende mich an Sie wegen …','Ich bitte um eine kurze Rückmeldung.'],'min':80,'model':['Sehr geehrte Damen und Herren,','ich wende mich an Sie wegen der Gebühren für die Rückmeldung. Auf Ihren Seiten wird ein Betrag genannt, der von der Mitteilung im Sekretariat abweicht. Ich bitte um eine kurze Rückmeldung, welcher Betrag gilt.','Mit freundlichen Grüßen']}]}
P={'file':'german-c1-practice','level':'C1','decks':pd,'reading':reading,'exam':exam}
json.dump(P,open('german-c1-practice.json','w'),ensure_ascii=False,separators=(',',':'))
for l in out:
    assert l['id'] in gids, l['id']
    assert l['deck'] in pd and l['deck'] in decks
    assert any(r['id']==l['read'] for r in reading)
print('lessons',len(out),'decks',len(pd),'reading',len(reading))
for f in ['german-c1-grammar.json','german-c1-practice.json','german-lessons-c1.json','german-c1-words.json']:
    print(f,os.path.getsize(f))
