import json
G=json.load(open('german-c1-grammar.json')); g=G['lessons'][0]
g['intro'][1]=('يُستخدم Konjunktiv I في التقارير الصحفية والرسمية لنقل كلام الآخرين وتمييزه عن موقف الكاتب، لكنه لا يضمن الحياد بذاته. '
 'في الغالب صيغة المفرد الغائب تنتهي بـ«-e»، لكن التصريف يختلف بحسب الفعل: «er könne»، «er wisse»، و«sein» له صيغة خاصة «er sei». '
 'وإذا تطابقت صيغة Konjunktiv I مع Indikativ يُستخدم Konjunktiv II غالبًا لتمييز الكلام المنقول، خصوصًا في الجمع: «sie hätten» بدل «sie haben».')
for row in [['«haben» (جمع)','«hätten»','Sie hätten nichts gewusst.'],['«wissen»','«wisse»','Er wisse nichts davon.']]:
    if row not in g['rows']: g['rows'].append(row)
for ex in [{'de':'Er habe nichts gewusst, sagte der Zeuge.','ar':'قال الشاهد إنه لم يعلم شيئًا.'},
           {'de':'Sie hätten nichts gewusst, berichtete die Zeitung.','ar':'ذكرت الجريدة أنهم لم يعلموا شيئًا.'}]:
    if ex not in g['examples']: g['examples'].append(ex)
if g['quiz']:
    g['quiz'][0]['why']=('«gebe» هي Konjunktiv I من «geben» للشخص الثالث، وهي المطلوبة في النقل الرسمي. '
     '«gibt» حاضر عادي لا يميّز الكلام المنقول، و«gäbe» هي Konjunktiv II وتُستعمل عند اللبس أو في الأسلوب غير الواقعي.')
json.dump(G,open('german-c1-grammar.json','w'),ensure_ascii=False,separators=(',',':'))
L=json.load(open('german-lessons-c1.json')); l=L['lessons'][0]
goal='تفرّق بين التصريح المباشر والتفسير الصحفي والتوقع غير المؤكد (rechnen damit, dass + Indikativ)'
if goal not in l['goals']: l['goals'].append(goal)
l['dlg']['note_ar']=('«verschweige» و«müsse» في الحوار صيغتا Konjunktiv I (من verschweigen وmüssen) داخل كلام منقول. '
 'وفي مهمة الكلام: «Beobachter rechnen damit, dass … andauert» فعلها Indikativ، وهذا صحيح لأنها توقع لا نقل تصريح.')
l['write_note_ar']='write = 0 يعني أول مهمة كتابة في مجموعة الدرس (موجودة في german-c1-practice.json)، فالدرس مكتمل الكتابة.'
json.dump(L,open('german-lessons-c1.json','w'),ensure_ascii=False,separators=(',',':'))
P=json.load(open('german-c1-practice.json'))
P['exam']['lesen'][0]['qs'][0]={'q':'Wird im Text erwähnt, dass die Reform einfach durchzusetzen sei?','opts':['Ja','Nein'],'answer':'Nein',
 'why':'النص يقول إن الإصلاح ضروري لكنه غير محبوب، ولا يذكر أنه سهل التنفيذ — فالإجابة «لا»، لأن المعلومة غير مذكورة.'}
P['exam']['lesen'][0]['qs'][1]['answer']='Offenlegung der Zahlen.'
for sec in ('lesen','hoeren'):
    for t in P['exam'][sec]:
        for q in t['qs']:
            q.setdefault('answer', q['opts'][0])
json.dump(P,open('german-c1-practice.json','w'),ensure_ascii=False,separators=(',',':'))
print('patched: rows',len(g['rows']),'examples',len(g['examples']),'goals',len(l['goals']))
