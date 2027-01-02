const APP_BASE='https://github.com/htwma0-cmd/hatoomi-manhaj/releases/download/v1.8.24/';
const OLD_BASE='https://github.com/htwma0-cmd/hatoomi-manhaj/releases/download/v1.8.23/'
const MID_BASE='https://github.com/htwma0-cmd/hatoomi-manhaj/releases/download/v1.8.11/'
const MID2_BASE='https://github.com/htwma0-cmd/hatoomi-manhaj/releases/download/v1.8.10/'
const MID3_BASE='https://github.com/htwma0-cmd/hatoomi-manhaj/releases/download/v1.8.9/'
const MID4_BASE='https://github.com/htwma0-cmd/hatoomi-manhaj/releases/download/v1.8.8/'
const MID5_BASE='https://github.com/htwma0-cmd/hatoomi-manhaj/releases/download/v1.8.7/'
const MID6_BASE='https://github.com/htwma0-cmd/hatoomi-manhaj/releases/download/v1.8.6/'
const MID7_BASE='https://github.com/htwma0-cmd/hatoomi-manhaj/releases/download/v1.8.4/'
const MID8_BASE='https://github.com/htwma0-cmd/hatoomi-manhaj/releases/download/v1.8.3/'
const MID9_BASE='https://github.com/htwma0-cmd/hatoomi-manhaj/releases/download/v1.8.2/';
const MID10_BASE='https://github.com/htwma0-cmd/hatoomi-manhaj/releases/download/v1.8.1/';
const MID11_BASE='https://github.com/htwma0-cmd/hatoomi-manhaj/releases/download/v1.8.0/';
const MID12_BASE='https://github.com/htwma0-cmd/hatoomi-manhaj/releases/download/v1.7.1/';
const MID13_BASE='https://github.com/htwma0-cmd/hatoomi-manhaj/releases/download/v1.8.17/';
const MATN_JAZ=["001-%20%D8%A7%D9%84%D9%85%D9%82%D8%AF%D9%85%D8%A9.mp3","002-%20%D9%85%D8%AE%D8%A7%D8%B1%D8%AC%20%D8%A7%D9%84%D8%AD%D8%B1%D9%88%D9%81.mp3","003-%20%D8%B5%D9%81%D8%A7%D8%AA%20%D8%A7%D9%84%D8%AD%D8%B1%D9%88%D9%81.mp3","004-%20%D8%A8%D8%A7%D8%A8%20%D8%A7%D9%84%D8%AA%D8%AC%D9%88%D9%8A%D8%AF.mp3","005-%20%D8%B0%D9%83%D8%B1%20%D8%A8%D8%B9%D8%B6%20%D8%A7%D9%84%D8%AA%D9%86%D8%A8%D9%8A%D9%87%D8%A7%D8%AA.mp3","006-%20%D8%A8%D8%A7%D8%A8%20%D8%A7%D9%84%D8%B1%D8%A7%D8%A1%D8%A7%D8%AA.mp3","007-%20%D8%A7%D9%84%D9%84%D8%A7%D9%85%D8%A7%D8%AA%20%D9%88%D8%A8%D8%B9%D8%B6%20%D8%A7%D9%84%D8%AA%D9%86%D8%A8%D9%8A%D9%87%D8%A7%D8%AA.mp3","008-%20%D8%A7%D9%84%D8%B6%D8%A7%D8%AF%D9%88%D8%A7%D9%84%D8%B8%D8%A7%D8%A1.mp3","009-%20%D8%A7%D9%84%D8%BA%D9%86%D8%A9%20%D9%88%D8%A7%D9%84%D9%85%D9%8A%D9%85%20%D8%A7%D9%84%D8%B3%D8%A7%D9%83%D9%86%D8%A9.mp3","010-%20%D8%A3%D8%AD%D9%83%D8%A7%D9%85%20%D8%A7%D9%84%D9%86%D9%88%D9%86%20%D8%A7%D9%84%D8%B3%D8%A7%D9%83%D9%86%D8%A9%20%D9%88%D8%A7%D9%84%D8%AA%D9%86%D9%88%D9%8A%D9%86.mp3","011-%20%D8%A8%D8%A7%D8%A8%20%D8%A7%D9%84%D9%85%D8%AF.mp3","012-%20%D8%A7%D9%84%D9%88%D9%82%D9%81%20%D9%88%D8%A7%D9%84%D8%A7%D8%A8%D8%AA%D8%AF%D8%A7%D8%A1.mp3","013-%20%D8%A7%D9%84%D9%85%D9%82%D8%B7%D9%88%D8%B9%20%D9%88%D8%A7%D9%84%D9%85%D9%88%D8%B5%D9%88%D9%84.mp3","014-%20%D8%A8%D8%A7%D8%A8%20%D8%A7%D9%84%D8%AA%D8%A7%D8%A1%D8%A7%D8%AA.mp3","015-%20%D8%A8%D8%A7%D8%A8%20%D9%87%D9%85%D8%B2%20%D8%A7%D9%84%D9%88%D8%B5%D9%84.mp3","016-%20%D8%A7%D9%84%D9%88%D9%82%D9%81%20%D8%B9%D9%84%D9%89%20%D8%A2%D9%88%D8%A7%D8%AE%D8%B1%20%D8%A7%D9%84%D9%83%D9%84%D9%85.mp3","017-%20%D8%A7%D9%84%D8%AE%D8%A7%D8%AA%D9%85%D8%A9.mp3"];
function matnUpUrl(id){ if(id==='tuh') return 'https://github.com/htwma0-cmd/hatoomi-manhaj/releases/download/v0.9-28/matn-tuh.mp3'; /* matn-tuh.mp3 موجود في إصدار v0.9-28 ولم يُرفع مع أصول v0.9-29 */ if(/^s\d{1,2}$/.test(id)){ const n=+id.slice(1); if(n<1||n>78) return ''; return 'https://archive.org/download/3.Herz_Al_Ameni/'+String(n).padStart(2,'0')+'_KAdim_Kitab_Alah.mp3'; } if(/^j\d{1,2}$/.test(id)){ const n=+id.slice(1); if(n<1||n>17) return ''; return 'https://archive.org/download/elhoofy_20180714_2117/'+MATN_JAZ[n-1]; } return ''; }
const BUILD='v108';
const APP_VER='v1.6.9.354'; /* APP_VER_BUMP: ارفعه مع كل نشر أصول */
/* v93: index.html يُحفظ في الذاكرة 60 ثانية فقط — إصلاح بقاء نسخة قديمة بعد النشر */
/* v99 (1.6.9.103): للمستند ETag + كاش حافة 60ث (caches.default) + If-None-Match → 304 */
let _html=null,_htmlAt=0,_htmlTag='',_htmlMod='';
function docTag(s){let h=2166136261>>>0;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0;}return '"'+s.length.toString(36)+'-'+h.toString(36)+'"';}
function docVer(h){const m=/const HATOOMI_BUILD\s*=\s*\{\s*version:\s*'([^']+)'/.exec(String(h||''));return m?m[1]:'';}
function docDateMod(h){const m=/const HATOOMI_BUILD\s*=\s*\{[^}]*date:\s*'(\d{4}-\d{2}-\d{2})'/.exec(String(h||''));if(m){const t=Date.parse(m[1]+'T00:00:00Z');if(isFinite(t))return new Date(t).toUTCString();}return '';}
/* v100 (1.6.9.105): getHtml يعيد {html,tag,mod} محلية بلا سباق على متغيرات عامة · Last-Modified من أصل GitHub أو تاريخ البناء لا وقت الجلب */
async function getHtml(){
 if(_html!==null&&Date.now()-_htmlAt<60000)return {html:_html,tag:_htmlTag,mod:_htmlMod};
 const c=caches.default, ck=new Request('https://hatoomi.internal/doc/'+APP_VER+'/'+BUILD,{method:'GET'});
 try{const hit=await c.match(ck);if(hit){const t=await hit.text();const tg=hit.headers.get('x-hatoomi-tag')||docTag(t);const md=hit.headers.get('last-modified')||docDateMod(t);_html=t;_htmlAt=Date.now();_htmlTag=tg;_htmlMod=md;return {html:t,tag:tg,mod:md};}}catch(e){}
 const r=await fetchT(APP_BASE+'index.html?v='+APP_VER+'-'+Date.now(),null,20000);
 if(!r.ok)throw new Error('asset '+r.status);
 const t=await r.text();const md=r.headers.get('last-modified')||docDateMod(t);
 _html=t;_htmlAt=Date.now();_htmlTag=docTag(t);_htmlMod=md;
 try{const h={'content-type':'text/html; charset=utf-8','cache-control':'public, max-age=60','x-hatoomi-tag':_htmlTag};if(md)h['last-modified']=md;await c.put(ck,new Response(t,{status:200,headers:h}));}catch(e){}
 return {html:t,tag:_htmlTag,mod:md};
}
/* v93: نسخة الأصل المطلوبة عبر ?v=<token> تدخل مفتاح الكاش وتُمرَّر إلى GitHub — desktop.css?v=r40 نسخة جديدة لا تلتقط القديم المخزّن */
async function serveAssetQ(name,type,maxAge,extra,base,qv){const B=base||APP_BASE;const c=caches.default;const qvx=(typeof qv==='string'&&qv)?qv:'';const qpart=qvx?('q/'+qvx+'/'):'';const ck=new Request('https://hatoomi.internal/'+APP_VER+'/cr2/'+qpart+name,{method:'GET'});try{const hit=await c.match(ck);if(hit)return hit;}catch(e){}const LEGACY_BASE='https://github.com/htwma0-cmd/hatoomi-manhaj/releases/download/v1.6.9/';
let fromPrimary=true;let r=null;const BASE2='https://github.com/htwma0-cmd/hatoomi-manhaj/releases/download/v1.7.0/';
const CHAIN=[B,OLD_BASE,MID13_BASE,MID_BASE,MID2_BASE,MID3_BASE,MID4_BASE,MID5_BASE,MID6_BASE,MID7_BASE,MID8_BASE,MID9_BASE,MID10_BASE,MID11_BASE,MID12_BASE,LEGACY_BASE,BASE2].filter(function(x,i,a){return !!x&&a.indexOf(x)===i;});for(const bu of CHAIN){r=await fetchT(bu+name+'?v='+APP_VER+(bu===B&&qvx?'-'+qvx:''),null,20000);if(r.status!==404)break;fromPrimary=false;}if(!r.ok)return new Response('not found',{status:r.status===404?404:502});const buf=await r.arrayBuffer();const headers={'content-type':type,'cache-control':'public, max-age='+maxAge,'access-control-allow-origin':'*','x-hatoomi-build':APP_VER};if(extra)Object.assign(headers,extra);const res=new Response(buf,{status:200,headers});try{await c.put(ck,res.clone());}catch(e){}return res;}
const MK3D_ROUTES={'/api/mk3d/cut':'mk3d-cut.webp','/api/mk3d/skin':'mk3d-skin.webp','/api/mk3d/ghost':'mk3d-ghost.webp','/api/mk3d/fcut':'mk3d-fcut.webp','/api/mk3d/fclose':'mk3d-fclose.webp','/api/mk3d/fface':'mk3d-fface.webp','/api/mk3d/fopen':'mk3d-fopen.webp','/api/mk3d/fghost':'mk3d-fghost.webp','/api/mk3d/ffa':'mk3d-ffa.webp','/api/mk3d/fwaw':'mk3d-fwaw.webp'};
async function serveGzJson(assetName,maxAge){const c=caches.default;const ck=new Request('https://hatoomi.internal/'+APP_VER+'/cr2/gz/'+assetName,{method:'GET'});try{const hit=await c.match(ck);if(hit)return hit;}catch(e){}try{const r=await fetchT(APP_BASE+assetName,null,25000);if(!r.ok)return json({code:r.status===404?404:502,status:r.status===404?'NOT_FOUND':'UPSTREAM_ERROR'},r.status===404?404:502);let bytes=new Uint8Array(await r.arrayBuffer());let text='';if(bytes.length>2&&bytes[0]===0x1f&&bytes[1]===0x8b){const ds=new DecompressionStream('gzip');text=await new Response(new Blob([bytes]).stream().pipeThrough(ds)).text();}else{text=new TextDecoder().decode(bytes);}JSON.parse(text);const res=new Response(text,{status:200,headers:{'content-type':'application/json; charset=utf-8','access-control-allow-origin':'*','cache-control':'public, max-age='+maxAge}});try{await c.put(ck,res.clone());}catch(e){}return res;}catch(e){return json({code:502,status:'UPSTREAM_ERROR'},502);}}
const QURAN_API='https://api.alquran.cloud/v1';
const QDC_API='https://api.qurancdn.com/api/qdc';
const MANHAJ_URL='https://github.com/htwma0-cmd/hatoomi-manhaj/releases/download/v1.6.7/manhaj.json.gz';
const RECITER_RE=/^ar\.[a-z0-9-]+$/;
async function fetchT(u,opts,ms){const ctl=new AbortController();const timer=setTimeout(()=>{try{ctl.abort();}catch(e){}},ms||12000);try{return await fetch(u,Object.assign({},opts||{},{signal:ctl.signal}));}finally{clearTimeout(timer);}}
function json(o,status=200,maxAge=3600){return new Response(JSON.stringify(o),{status,headers:{'content-type':'application/json; charset=utf-8','access-control-allow-origin':'*','x-hatoomi-build':APP_VER,'cache-control':'public, max-age='+maxAge}});}
function sanitizeTimings(j){const af=j&&j.audio_files&&j.audio_files[0];if(!af)return null;const verses={};const order=[];let prevT=0;(af.verse_timings||[]).forEach(vt=>{const key=vt.verse_key;if(!key)return;let f=Math.round(+(vt.timestamp_from||0));let t=Math.round(+(vt.timestamp_to||0));if(!isFinite(f))f=prevT;if(!isFinite(t))t=f+5000;if(f<prevT)f=prevT;if(t<=f)t=f+Math.max(4000,Math.round(Math.abs(+(vt.duration||0))));const segs=[];(vt.segments||[]).forEach(s=>{if(Array.isArray(s)&&s.length>=3&&s[1]!=null&&s[2]!=null){const a=Math.round(+s[1]);const b=Math.round(+s[2]);if(isFinite(a)&&isFinite(b)&&b>=a)segs.push([+s[0],a,b]);}});if(segs.length){const first=segs[0][1];const last=segs[segs.length-1][2];const span=last-first;const win=t-f;if(win>0&&span>win*1.25){const k=win/span;segs.forEach(s=>{s[1]=Math.round(f+(s[1]-first)*k);s[2]=Math.round(f+(s[2]-first)*k);if(s[2]<s[1])s[2]=s[1];});}else{segs.forEach(s=>{s[1]=Math.max(f,Math.min(t,s[1]));s[2]=Math.max(s[1],Math.min(t,s[2]));});}}verses[key]={f,t,s:segs};order.push(key);prevT=t;});return {code:200,chapter:+(af.chapter_id||0),audio:af.audio_url||'',verses,order};}
const EUTILS='https://eutils.ncbi.nlm.nih.gov/entrez/eutils';
const PT_MAP={rct:'Randomized Controlled Trial[pt]',sysrev:'Systematic Review[pt]',meta:'Meta-Analysis[pt]',review:'Review[pt]',trial:'Clinical Trial[pt]',obs:'(Observational Study[pt] OR Cohort Studies[mh] OR Case-Control Studies[mh] OR Cross-Sectional Studies[mh])'};
function xdec(s){return String(s==null?'':s).replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&#x([0-9a-f]+);/gi,(m,h)=>String.fromCharCode(parseInt(h,16))).replace(/&#(\d+);/g,(m,d)=>String.fromCharCode(+d)).replace(/&amp;/g,'&');}
function stripXml(s){return xdec(String(s==null?'':s).replace(/<[^>]+>/g,' ')).replace(/\s+/g,' ').trim();}
function tagOne(xml,name){const m=String(xml||'').match(new RegExp('<'+name+'(?:\\s[^>]*)?>([\\s\\S]*?)<\\/'+name+'>','i'));return m?m[1]:'';}
function tagAll(xml,name){const out=[];const re=new RegExp('<'+name+'(?:\\s[^>]*)?>([\\s\\S]*?)<\\/'+name+'>','gi');let m;while((m=re.exec(String(xml||''))))out.push(m[1]);return out;}
function rYearStr(s){const m=String(s||'').match(/\d{4}/);return m?m[0]:'';}
function mapEuRec(uid,d,list){const rec=list&&list[uid]?list[uid]:{};const authors=(rec.authors||[]).map(a=>a&&a.name?a.name:'').filter(Boolean);let doi='';(rec.articleids||[]).forEach(a=>{if(a&&a.idtype==='doi'&&!doi)doi=a.value;});return {pmid:String(rec.pmid||uid),title:stripXml(rec.title||''),authors,journal:stripXml(rec.source||''),year:rYearStr(rec.pubdate||rec.epubdate||''),pubdate:rec.pubdate||'',volume:rec.volume||'',issue:rec.issue||'',pages:rec.pages||'',doi,pubtypes:rec.pubtype||[]};}
async function pubmedSearchDo(q,year,type,sort,retmax){const term=q+(PT_MAP[type]?' AND '+PT_MAP[type]:'');let es=EUTILS+'/esearch.fcgi?db=pubmed&retmode=json&tool=hatoomi&retmax='+retmax+'&sort='+(sort==='pub_date'?'pub_date':'relevance')+'&term='+encodeURIComponent(term);if(year)es+='&datetype=pdat&mindate='+year+'&maxdate='+(new Date().getFullYear()+1);const r1=await fetch(es,{headers:{'user-agent':'hatoomi/0.8'}});if(!r1.ok)throw new Error('esearch '+r1.status);const j1=await r1.json();const er=j1&&j1.esearchresult?j1.esearchresult:{};const ids=(er.idlist||[]).filter(x=>/^\d+$/.test(x));const count=+(er.count||0);if(!ids.length)return {code:200,status:'OK',source:'PubMed',count,translation:er.querytranslation||'',results:[]};const r2=await fetch(EUTILS+'/esummary.fcgi?db=pubmed&retmode=json&tool=hatoomi&id='+ids.join(','),{headers:{'user-agent':'hatoomi/0.8'}});if(!r2.ok)throw new Error('esummary '+r2.status);const j2=await r2.json();const list=j2&&j2.result?j2.result:{};const results=ids.map(id=>mapEuRec(id,null,list)).filter(x=>x.title);return {code:200,status:'OK',source:'PubMed',count,translation:er.querytranslation||'',results};}
async function europePmcFallback(q,year,sort,retmax){let query=q;if(year)query+=' AND (FIRST_PDATE:['+year+'-01-01 TO '+(new Date().getFullYear()+1)+'-12-31])';let u='https://www.ebi.ac.uk/europepmc/webservices/rest/search?format=json&resultType=lite&pageSize='+retmax+'&query='+encodeURIComponent(query);u+='&sort='+(sort==='pub_date'?encodeURIComponent('FIRST_PDATE_D desc'):encodeURIComponent('CITED desc'));const r=await fetch(u,{headers:{'user-agent':'hatoomi/0.8'}});if(!r.ok)throw new Error('epmc '+r.status);const j=await r.json();const arr=(j&&j.resultList&&j.resultList.result)||[];const results=arr.map(x=>({pmid:String(x.pmid||x.id||''),title:stripXml(x.title||''),authors:String(x.authorString||'').split(/\s*,\s*/).filter(Boolean),journal:stripXml(x.journalTitle||(x.bookOrReportDetails&&x.bookOrReportDetails.publisher)||''),year:String(x.pubYear||''),pubdate:String(x.firstPublicationDate||x.pubYear||''),volume:x.journalVolume||'',issue:x.issue||'',pages:x.pageInfo||'',doi:x.doi||'',pubtypes:(x.pubTypeList&&x.pubTypeList.pubType)||[]})).filter(x=>x.title&&x.pmid);return {code:200,status:'OK',source:'EuropePMC',count:+(j.hitCount||results.length),translation:'',results};}
async function pubmedAbstractDo(pmid){const u=EUTILS+'/efetch.fcgi?db=pubmed&id='+pmid+'&rettype=abstract&retmode=xml&tool=hatoomi';const r=await fetch(u,{headers:{'user-agent':'hatoomi/0.8'}});if(!r.ok)throw new Error('efetch '+r.status);const xml=await r.text();const art=(xml.match(/<PubmedArticle[\s\S]*?<\/PubmedArticle>/i)||[xml])[0];const title=stripXml(tagOne(art,'ArticleTitle'));const absParts=[];const reAbs=/<AbstractText([^>]*)>([\s\S]*?)<\/AbstractText>/gi;let m;while((m=reAbs.exec(art))){const lab=(m[1].match(/Label="([^"]*)"/)||[])[1]||'';const txt=stripXml(m[2]);if(txt)absParts.push(lab?lab+': '+txt:txt);}const authors=[];const reAu=/<Author[\s\S]*?<\/Author>/gi;let a;while((a=reAu.exec(art))){const chunk=a[0];const col=stripXml(tagOne(chunk,'CollectiveName'));if(col){authors.push(col);continue;}const ln=stripXml(tagOne(chunk,'LastName'));const fn=stripXml(tagOne(chunk,'ForeName'));const ini=stripXml(tagOne(chunk,'Initials'));if(ln)authors.push((fn?fn+' ':(ini?ini+' ':''))+ln);}const jb=tagOne(art,'Journal');const journal=stripXml(tagOne(jb,'ISOAbbreviation')||tagOne(jb,'Title'));const pd=tagOne(art,'PubDate');const year=stripXml(tagOne(pd,'Year')||tagOne(pd,'MedlineDate'));const dateStr=[year,stripXml(tagOne(pd,'Month')),stripXml(tagOne(pd,'Day'))].filter(Boolean).join(' ');const volume=stripXml(tagOne(art,'Volume'));const issue=stripXml(tagOne(art,'Issue'));const pages=stripXml(tagOne(art,'MedlinePgn'));let doi='';const reId=/<ArticleId[^>]*IdType="doi"[^>]*>([\s\S]*?)<\/ArticleId>/gi;let im;while((im=reId.exec(art))){if(!doi)doi=stripXml(im[1]);}const pubtypes=tagAll(art,'PublicationType').map(stripXml).filter(Boolean);return {pmid:String(pmid),title,authors,journal,year:rYearStr(year||dateStr),pubdate:dateStr,volume,issue,pages,doi,pubtypes,abstract:absParts.join('\n\n')};}

function htmlToText(h){return String(h==null?'':h).replace(/<sup[\s\S]*?<\/sup>/gi,'').replace(/<\/(p|div|h\d|li)>/gi,'\n').replace(/<br\s*\/?>/gi,'\n').replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lsquo;|&rsquo;/g,"'").replace(/&ldquo;|&rdquo;/g,'"').replace(/[ \t]+/g,' ').replace(/\n{3,}/g,'\n\n').trim();}
async function qcTafsirDo(id,s,a){const key=s+':'+a;const r=await fetchT('https://api.quran.com/api/v4/tafsirs/'+id+'/by_ayah/'+key,null,15000);if(r.status===404)return {status:404};if(!r.ok)return {status:502};const j=await r.json();const t=j&&j.tafsir&&j.tafsir.text;if(!t)return {status:404};return {status:200,text:htmlToText(t)};}
async function qcTransDo(id,s,a){const cache=caches.default;const ck=new Request('https://hatoomi.internal/tr-ch-v1/'+id+'/'+s,{method:'GET'});let arr=null;try{const hit=await cache.match(ck);if(hit){const hj=await hit.json();if(hj&&hj.t)arr=hj.t;}}catch(e){}
if(!arr){const r=await fetchT('https://api.quran.com/api/v4/quran/translations/'+id+'?chapter_number='+s,null,15000);if(r.status===404)return {status:404};if(!r.ok)return {status:502};const j=await r.json();arr=((j&&j.translations)||[]).map(x=>String(x.text||''));if(!arr.length)return {status:404};try{await cache.put(ck,new Response(JSON.stringify({t:arr}),{status:200,headers:{'content-type':'application/json'}}));}catch(e){}}
const txt=arr[(+a)-1];if(!txt)return {status:404};return {status:200,text:htmlToText(txt)};}

/* ===== /api/sync/<code> — تخزين مشفّر دائم: Durable Object واحد لكل كود، نفسه من أي شبكة ومن أي بلد.
   Cache API كان مكان التخزين قبل ذلك؛ نقرأ منه فقط لو الكود لسه ما اتخزنش هنا. ===== */

async function serveMedia(request,name,type){
  const range=request.headers.get('range')||'';
  const url=APP_BASE+name+'?v='+APP_VER;
  let r=null;
  try{ r=await fetchT(url, range?{headers:{'range':range}}:null, 20000); }catch(e){ return new Response('upstream',{status:502}); }
  if(!r||!r.ok&&r.status!==206) return new Response('not found',{status:r&&r.status===404?404:502});
  const h={'content-type':type,'accept-ranges':'bytes','cache-control':'public, max-age=86400','access-control-allow-origin':'*','x-hatoomi-build':APP_VER};
  const cr=r.headers.get('content-range'); if(cr) h['content-range']=cr;
  const cl=r.headers.get('content-length'); if(cl) h['content-length']=cl;
  return new Response(r.body,{status:r.status===206?206:200,headers:h});
}


/* ===== v109 — سطح تحكم إنستنكت /api/ctl (محتوى + إعدادات + سجل + تراجع) ===== */
/* v158 — kinds: content + المشاريع + المهام (سطح التحكم) */
const CTL_KINDS = {'vocab':1,'lessons':1,'projects':1,'tasks':1};
const CTL_MAX = 262144; /* 256KB */
function ctlJson(o,status,extra){
  const h={'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-robots-tag':'noindex'};
  if(extra) for(const k in extra) h[k]=extra[k];
  return new Response(JSON.stringify(o),{status:status||200,headers:h});
}
function ctlEq(a,b){
  a=String(a||''); b=String(b||'');
  if(!a.length||a.length!==b.length) return false;
  let d=0; for(let i=0;i<a.length;i++) d|=a.charCodeAt(i)^b.charCodeAt(i);
  return d===0;
}
async function ctlOp(env,op,params,body){
  const u=new URL('https://ctl.internal/ctl?op='+encodeURIComponent(op));
  for(const k in (params||{})) u.searchParams.set(k,params[k]);
  const r=await env.SYNC.get(env.SYNC.idFromName('ctl-store')).fetch(new Request(u.toString(),{
    method:body?'POST':'GET', headers:body?{'content-type':'application/json'}:{}, body:body?JSON.stringify(body):undefined }));
  try{ return await r.json(); }catch(e){ return {}; }
}
async function ctlRate(env,key,limit,windowMs){
  const win=Math.floor(Date.now()/windowMs);
  const j=await ctlOp(env,'rl',{k:key+'|'+win});
  return (j&&typeof j.n==='number') ? j.n<=limit : true;
}
/* 1.6.9.353: إعداد الموقع — الظهور في محركات البحث. الحقيقة على السيرفر (ctl-store)، والافتراضي مقفول. */
let _siteCache={at:0,on:false};
async function siteIndexable(env,force){
  const now=Date.now();
  if(!force && _siteCache.at && now-_siteCache.at < 30000) return _siteCache.on;
  let on=false;
  try{ const j=await ctlOp(env,'get',{k:'site'}); on=!!(j&&j.v&&j.v.indexable); }catch(e){ on=false; }
  _siteCache={at:now,on:on};
  return on;
}
async function siteSetIndexable(env,on){
  await ctlOp(env,'put',null,{k:'site',v:{indexable:!!on,at:Date.now()}});
  _siteCache={at:Date.now(),on:!!on};
  return !!on;
}
async function ctlMeta(env){ const j=await ctlOp(env,'get',{k:'meta'}); return (j&&j.v)||{rev:0,ver:1}; }
async function ctlBump(env){
  const m=await ctlMeta(env); const next={rev:(m.rev||0)+1,ver:(m.ver||1)+1,at:Date.now()};
  await ctlOp(env,'put',null,{k:'meta',v:next}); return next;
}
async function ctlOverlay(env,kind,id){
  try{ const j=await ctlOp(env,'get',{k:'content:'+kind+':'+id}); return (j&&j.v)||null; }catch(e){ return null; }
}
function ctlApplyOps(doc,ops){
  if(!Array.isArray(ops)||!ops.length) return doc;
  let out; try{ out=JSON.parse(JSON.stringify(doc)); }catch(e){ return doc; }
  for(const o of ops){
    if(!o||typeof o!=='object') continue;
    const segs=String(o.path||'').split('.').filter(function(x){ return x!==''; });
    if(!segs.length) continue;
    let t=out, ok=true;
    for(let i=0;i<segs.length-1;i++){ if(t==null||typeof t!=='object'){ ok=false; break; } t=t[segs[i]]; }
    if(!ok||t==null||typeof t!=='object') continue;
    const last=segs[segs.length-1];
    if(o.op==='set') t[last]=o.value;
    else if(o.op==='append'){ if(!Array.isArray(t[last])) t[last]=[]; t[last].push(o.value); }
    else if(o.op==='remove'){ if(Array.isArray(t[last])&&typeof o.index==='number') t[last].splice(o.index,1); else delete t[last]; }
  }
  return out;
}
async function ctlServeMerged(name,ov){
  const r=await serveAssetQ(name,'application/json; charset=utf-8',86400);
  let base=null; try{ base=await r.json(); }catch(e){ base=null; }
  if(!base) return json({code:502,status:'UPSTREAM_ERROR'},502);
  const out=ctlApplyOps(base,ov&&ov.ops);
  return new Response(JSON.stringify(out),{status:200,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-hatoomi-ctl':'1'}});
}
async function ctlWrite(env,kind,id,doc,action,actor){
  const before=(await ctlOp(env,'get',{k:'content:'+kind+':'+id})).v||null;
  await ctlOp(env,'put',null,{k:'content:'+kind+':'+id,v:doc});
  const m=await ctlBump(env);
  const entry={rev:m.rev,at:Date.now(),actor:actor||'instinct',action:action,kind:kind,id:id,before:before,after:doc};
  await ctlOp(env,'put',null,{k:'log:'+m.rev,v:entry});
  const idx=(await ctlOp(env,'get',{k:'logindex'})).v||[];
  idx.unshift(m.rev); if(idx.length>500) idx.length=500;
  await ctlOp(env,'put',null,{k:'logindex',v:idx});
  return entry;
}
function ctlDocOk(kind,doc){
  if(!doc||typeof doc!=='object'||Array.isArray(doc)) return false;
  if(kind==='projects') return (typeof doc.id==='string'&&doc.id.length>0)||(typeof doc.name==='string'&&doc.name.length>0)||Array.isArray(doc.pages);
  if(kind==='tasks') return Array.isArray(doc.items)||Array.isArray(doc.tasks)||typeof doc.title==='string'||typeof doc.day==='string';
  return true;
}
async function ctlReadBody(request){
  const cl=+(request.headers.get('content-length')||0);
  if(cl>CTL_MAX) return {err:'too_large'};
  let txt=''; try{ txt=await request.text(); }catch(e){ return {err:'bad_body'}; }
  if(txt.length>CTL_MAX) return {err:'too_large'};
  try{ return {body:JSON.parse(txt||'{}')}; }catch(e){ return {err:'bad_json'}; }
}
async function ctlApi(request,env,url,path){
try{ return await ctlApiInner(request,env,url,path); }
catch(e){ const m=String(e&&e.stack||e).slice(0,400);
  const auth=String(request.headers.get('authorization')||'');
  return ctlJson({code:500,status:'CTL_ERROR',detail:auth?m:undefined},500); }
}
async function ctlApiInner(request,env,url,path){
  const auth=String(request.headers.get('authorization')||'');
  const tok=auth.indexOf('Bearer ')===0?auth.slice(7).trim():'';
  const full=String(env.CTL_TOKEN||''), ro=String(env.CTL_TOKEN_RO||'');
  if(!full&&!ro) return ctlJson({code:503,status:'CTL_DISABLED'},503);
  const sub=path.slice('/api/ctl'.length).replace(/^\/+/,'');
  const isPub=(sub==='public-content.json'||sub==='public-settings.json'||sub==='intents-public.json'||sub.indexOf('intents-public.json/')===0);
  let scope=null;
  if(full&&ctlEq(tok,full)) scope='write';
  else if(ro&&ctlEq(tok,ro)) scope='read';
  if(!scope&&!isPub) return ctlJson({code:401,status:'UNAUTHORIZED'},401);
  const ip=request.headers.get('cf-connecting-ip')||'unknown';
  if(!isPub){
    if(!(await ctlRate(env,'ip:'+ip,30,60000))) return ctlJson({code:429,status:'RATE_LIMIT'},429,{'retry-after':'60'});
    if(!(await ctlRate(env,'tk:'+scope,60,60000))) return ctlJson({code:429,status:'RATE_LIMIT'},429,{'retry-after':'60'});
    if(!(await ctlRate(env,'tk:'+scope+':h',600,3600000))) return ctlJson({code:429,status:'RATE_LIMIT'},429,{'retry-after':'3600'});
  }
  const m=request.method;
  const need=function(){ return ctlJson({code:403,status:'READ_ONLY'},403); };

  /* 1.6.9.258: كود اقتران لمرة واحدة — المالك بس يولّده، والجهاز يستخدمه مرة واحدة */
  if(sub==='devices'){
    if(m!=='POST') return ctlJson({code:405,status:'METHOD_NOT_ALLOWED'},405);
    if(scope!=='write') return need();
    const AB='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; const rv=crypto.getRandomValues(new Uint8Array(6));
    let code=''; for(const b of rv) code+=AB[b%32];
    await ctlOp(env,'put',null,{k:'pair:'+code,v:{at:Date.now()}});
    return ctlJson({code:201,status:'CREATED',pair:code,expiresIn:600});
  }
  if(sub==='health') return ctlJson({code:200,status:'OK',scope:scope,kinds:Object.keys(CTL_KINDS),max:CTL_MAX,shape:{projects:'{id?,name?,pages[]}',tasks:'{day?,title?,items[]}'}});
  if(sub==='public-content.json'){
    const meta=await ctlMeta(env);
    const et='"'+meta.ver+'"';
    if(String(request.headers.get('if-none-match')||'')===et) return new Response(null,{status:304,headers:{etag:et,'cache-control':'no-cache'}});
    const items=await ctlOp(env,'list',{p:'content:'});
    const out={version:meta.ver,rev:meta.rev,content:{}};
    for(const k in (items.items||{})){ const parts=k.split(':'); if(parts.length===3&&CTL_KINDS[parts[1]]){ out.content[parts[1]]=out.content[parts[1]]||{}; out.content[parts[1]][parts[2]]=items.items[k]; } }
    return new Response(JSON.stringify(out),{status:200,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-cache',etag:et,'x-robots-tag':'noindex'}});
  }
  /* 1.6.9.277: قراءة عامة لقيم إعدادات مسموح بها فقط — القائمة مكتوبة هنا، مش أي حاجة في المستند */
  if(sub==='public-settings.json'){
    const meta=await ctlMeta(env);
    const et='"'+meta.ver+'-s"';
    if(String(request.headers.get('if-none-match')||'')===et) return new Response(null,{status:304,headers:{etag:et,'cache-control':'no-cache'}});
    const doc=(await ctlOp(env,'get',{k:'content:settings:app'})).v||{};
    const ALLOW=['theme','font','uifont','motion','autosave','rsize'];
    const out={version:meta.ver,rev:meta.rev,settings:{}};
    for(const k of ALLOW){ const v=doc[k]; if(v===null||v===undefined) continue; const t=typeof v; if(t!=='string'&&t!=='number'&&t!=='boolean') continue; out.settings[k]=v; }
    return new Response(JSON.stringify(out),{status:200,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-cache',etag:et,'x-robots-tag':'noindex'}});
  }
  if(sub==='jobs-key'){
    if(scope!=='write') return need();
    if(request.method!=='DELETE') return ctlJson({code:405,status:'METHOD_NOT_ALLOWED'},405);
    await ctlOp(env,'del',{k:'jobs:keys'}); await ctlOp(env,'del',{k:'jobs:key'});
    return ctlJson({code:200,status:'OK',reset:true});
  }
  if(sub==='jobs'||sub.indexOf('jobs/')===0){
    const rest=sub.slice(4).replace(/^\/+/,'');
    if(rest==='') {
      if(m==='GET'){ const all=await jobList(env,50); return ctlJson({code:200,status:'OK',count:all.length,jobs:all.map(jobPublic)}); }
      if(scope!=='write') return need();
      if(m!=='POST') return ctlJson({code:405,status:'METHOD_NOT_ALLOWED'},405);
      const b=await ctlReadBody(request); if(b.err) return ctlJson({code:b.err==='too_large'?413:400,status:String(b.err).toUpperCase()},b.err==='too_large'?413:400);
      const body=b.body||{};
      const type=String(body.type||'').trim().slice(0,40);
      if(!type) return ctlJson({code:400,status:'TYPE_REQUIRED'},400);
      const now=Date.now();
      const job={id:jobNewId(),type:type,title:String(body.title||type).slice(0,120),params:(body.params&&typeof body.params==='object')?body.params:{},file:body.file?String(body.file).slice(0,200):null,
        needsApproval:body.needsApproval===true,state:body.needsApproval===true?'waiting_approval':'queued',note:String(body.note||'').slice(0,300),
        createdAt:now,updatedAt:now,attempts:0,history:[{at:now,state:body.needsApproval===true?'waiting_approval':'queued',by:'instinct'}]};
      const raw=JSON.stringify(job); if(raw.length>JOB_MAX) return ctlJson({code:413,status:'TOO_LARGE'},413);
      await jobPut(env,job);
      return ctlJson({code:201,status:'CREATED',job:jobPublic(job)},201);
    }
    const id=rest.split('/')[0];
    const job=await jobGet(env,id);
    if(!job) return ctlJson({code:404,status:'NOT_FOUND'},404);
    if(m==='GET') return ctlJson({code:200,status:'OK',job:jobPublic(job),history:job.history||[]});
    if(scope!=='write') return need();
    if(m==='DELETE'){
      const idx=await jobIndex(env); const at=idx.indexOf(job.id);
      if(at>=0){ idx.splice(at,1); await ctlOp(env,'put',null,{k:'jobs:index',v:idx}); }
      await ctlOp(env,'del',{k:'jobs:'+job.id});
      return ctlJson({code:200,status:'OK',deleted:true});
    }
    if(rest.endsWith('/cancel')){
      if(job.state==='done'||job.state==='canceled') return ctlJson({code:409,status:'ALREADY_FINISHED'},409);
      job.state='canceled'; job.updatedAt=Date.now(); job.history=(job.history||[]).concat([{at:job.updatedAt,state:'canceled',by:'instinct'}]);
      await jobPut(env,job);
      return ctlJson({code:200,status:'OK',job:jobPublic(job)});
    }
    return ctlJson({code:405,status:'METHOD_NOT_ALLOWED'},405);
  }
  if(sub==='intents'||sub.indexOf('intents/')===0){
    /* v159 — طابور أوامر التطبيق: إنستنكت يطلب فعلًا داخل الواجهة، والتطبيق ينفّذه ويعترف به */
    const rest=sub.slice('intents'.length).replace(/^\/+/,'');
    /* 1.6.9.255: setting ممنوع على الطابور العام لحد ما يتم ربطه بالجهاز — كان بيوصل لأي حد */
    const INTENT_TYPES={'open':1,'toast':1,'theme':1,'project.open':1};
    const INTENT_LOCKED={'setting':1};
    if(rest===''){
      if(m==='GET'){
        const all=(await ctlOp(env,'get',{k:'intents'})).v||[];
        const since=+(url.searchParams.get('since')||0);
        const fresh=all.filter(function(x){ return x.seq>since && !x.ackAt; });
        return ctlJson({code:200,status:'OK',count:fresh.length,intents:fresh,now:Date.now()});
      }
      if(scope!=='write') return need();
      if(m!=='POST') return ctlJson({code:405,status:'METHOD_NOT_ALLOWED'},405);
      const b=await ctlReadBody(request); if(b.err) return ctlJson({code:b.err==='too_large'?413:400,status:String(b.err).toUpperCase()},b.err==='too_large'?413:400);
      const body=b.body||{};
      const type=String(body.type||'').trim().slice(0,40);
      if(!INTENT_TYPES[type]) return ctlJson({code:400,status:'BAD_TYPE',allowed:Object.keys(INTENT_TYPES)},400);
      const all=(await ctlOp(env,'get',{k:'intents'})).v||[];
      const seq=all.reduce(function(a,x){ return Math.max(a,x.seq||0); },0)+1;
      const it={id:'it-'+seq.toString(36)+'-'+Date.now().toString(36),seq:seq,type:type,payload:(body.payload&&typeof body.payload==='object')?body.payload:{},
        note:String(body.note||'').slice(0,200),createdAt:Date.now(),ackAt:null,result:null,ackKey:jobNewId().replace(/[^a-z0-9]/gi,'').slice(0,16)};
      const raw=JSON.stringify(it); if(raw.length>8192) return ctlJson({code:413,status:'TOO_LARGE'},413);
      all.push(it); while(all.length>100) all.shift();
      await ctlOp(env,'put',null,{k:'intents',v:all});
      const meta=await ctlBump(env);
      await ctlOp(env,'put',null,{k:'log:'+meta.rev,v:{rev:meta.rev,at:Date.now(),actor:'instinct',action:'intent.'+type,kind:'intents',id:it.id,before:null,after:it}});
      const idx=(await ctlOp(env,'get',{k:'logindex'})).v||[]; idx.unshift(meta.rev); if(idx.length>500) idx.length=500;
      await ctlOp(env,'put',null,{k:'logindex',v:idx});
      return ctlJson({code:201,status:'CREATED',intent:it,rev:meta.rev},201);
    }
    const id=rest.split('/')[0];
    const all=(await ctlOp(env,'get',{k:'intents'})).v||[];
    const it=all.filter(function(x){ return x.id===id; })[0];
    if(!it) return ctlJson({code:404,status:'NOT_FOUND'},404);
    if(m==='GET') return ctlJson({code:200,status:'OK',intent:it});
    if(scope!=='write') return need();
    if(m==='POST'&&rest.endsWith('/ack')){
      const b=await ctlReadBody(request);
      it.ackAt=Date.now(); it.result=(b.body&&b.body.result)||{ok:true};
      await ctlOp(env,'put',null,{k:'intents',v:all});
      return ctlJson({code:200,status:'OK',intent:it});
    }
    return ctlJson({code:405,status:'METHOD_NOT_ALLOWED'},405);
  }
  if(sub==='intents-public.json'||sub.indexOf('intents-public.json/')===0){
    /* v160 — التطبيق بيقرا طابور الأوامر من غير رمز (ما فيهوش ملاحظات)، وبيعترف بالتنفيذ بمفتاح لكل أمر */
    const rest=sub.slice('intents-public.json'.length).replace(/^\/+/,'');
    const TTL=10*60*1000;
    const all=(await ctlOp(env,'get',{k:'intents'})).v||[];
    if(rest===''){
      if(!(await ctlRate(env,'ipub:'+(request.headers.get('cf-connecting-ip')||'unknown'),120,60000))) return ctlJson({code:429,status:'RATE_LIMIT'},429,{'retry-after':'60'});
      const now=Date.now();
      /* 1.6.9.258: الاعتراف صار إشعار تسليم مش إزالة — اعتراف مزوّر ما يقدرش يلغي أمر قبل ما الجهاز يقراه */
      const _dev=String(request.headers.get('x-hatoomi-dev')||'').trim();
      const _did=_dev?await shaHex16(_dev):'';
      const _any=((await ctlOp(env,'list',{p:'dev:'})).items||{});
      const _hasDev=Object.keys(_any).length>0;
      const live=all.filter(function(x){ return (now-(x.createdAt||0))<TTL && x.type!=='setting' && (!_did|| !x.dev || x.dev===_did); })
        .map(function(x){ return {id:x.id,seq:x.seq,type:x.type,payload:x.payload||{},age:Math.round((now-(x.createdAt||now))/1000)}; }); /* 1.6.9.258: مفيش ackKey في القايمة */
      void _hasDev;
      return new Response(JSON.stringify({version:(await ctlMeta(env)).ver,now:now,ttl:Math.round(TTL/1000),intents:live}),{status:200,
        headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-robots-tag':'noindex'}});
    }
    const segs=rest.split('/'); const id=segs[0];
    /* 1.6.9.258: ربط الجهاز — كود اقتران من المالك، وبعده الجهاز بيتسجل بسرّه */
    if(rest==='pair'){ /* 1.6.9.259: كان segs[1] وده غلط — المسار intents-public.json/pair بيطلع rest='pair' */
      if(m!=='POST') return ctlJson({code:405,status:'METHOD_NOT_ALLOWED'},405);
      if(!(await ctlRate(env,'pair:'+(request.headers.get('cf-connecting-ip')||'unknown'),10,60000))) return ctlJson({code:429,status:'RATE_LIMIT'},429,{'retry-after':'60'});
      const pb=await ctlReadBody(request); if(pb.err) return ctlJson({code:400,status:'BAD_BODY'},400);
      const dev=String((pb.body&&pb.body.dev)||'').trim(), code=String((pb.body&&pb.body.code)||'').trim().toUpperCase();
      if(!/^[A-Fa-f0-9]{32,64}$/.test(dev)) return ctlJson({code:400,status:'BAD_DEV'},400);
      const rec=code?(await ctlOp(env,'get',{k:'pair:'+code})).v:null;
      /* 1.6.9.264: الكود الغلط والكود المنتهي حاجتين مختلفتين للمستخدم */
      if(!rec) return ctlJson({code:403,status:'BAD_PAIR_CODE'},403);
      if(Date.now()-(rec.at||0)>10*60*1000){ await ctlOp(env,'del',{k:'pair:'+code}); return ctlJson({code:410,status:'PAIR_CODE_EXPIRED'},410); }
      const did=await shaHex16(dev);
      await ctlOp(env,'put',null,{k:'dev:'+did,v:{dev:dev,at:Date.now()}});
      await ctlOp(env,'del',{k:'pair:'+code});
      return ctlJson({code:200,status:'OK',device:did});
    }
    /* 1.6.9.264: فصل الربط من الجهاز نفسه، وحالة الربط */
    if(rest==='unpair'){
      if(m!=='POST') return ctlJson({code:405,status:'METHOD_NOT_ALLOWED'},405);
      const ud=String(request.headers.get('x-hatoomi-dev')||'').trim();
      if(!/^[A-Fa-f0-9]{32,64}$/.test(ud)) return ctlJson({code:400,status:'BAD_DEV'},400);
      const udid=await shaHex16(ud);
      const urec=(await ctlOp(env,'get',{k:'dev:'+udid})).v;
      if(!urec) return ctlJson({code:404,status:'NOT_PAIRED'},404);
      await ctlOp(env,'del',{k:'dev:'+udid});
      return ctlJson({code:200,status:'OK'});
    }
    if(rest==='device'){
      if(m!=='GET') return ctlJson({code:405,status:'METHOD_NOT_ALLOWED'},405);
      const gd=String(request.headers.get('x-hatoomi-dev')||'').trim();
      const gdid=/^[A-Fa-f0-9]{32,64}$/.test(gd)?await shaHex16(gd):'';
      const grec=gdid?(await ctlOp(env,'get',{k:'dev:'+gdid})).v:null;
      return ctlJson({code:200,status:'OK',paired:!!grec,device:gdid||''});
    }
    if(m!=='POST'||segs[1]!=='ack') return ctlJson({code:405,status:'METHOD_NOT_ALLOWED'},405);
    const _adev=String(request.headers.get('x-hatoomi-dev')||'').trim();
    const _adid=_adev?await shaHex16(_adev):'';
    const _arec=_adid?(await ctlOp(env,'get',{k:'dev:'+_adid})).v:null;
    if(!_arec) return ctlJson({code:403,status:'DEVICE_REQUIRED',message:'الاعتراف محتاج جهاز مربوط بكود اقتران.'},403);
    const it=all.filter(function(x){ return x.id===id; })[0];
    if(!it) return ctlJson({code:404,status:'NOT_FOUND'},404);
    if(it.ackAt) return ctlJson({code:200,status:'ALREADY',intent:{id:it.id,ackAt:it.ackAt}});
    const b=await ctlReadBody(request);
    if(it.dev && it.dev!==_adid) return ctlJson({code:403,status:'WRONG_DEVICE'},403);
    const sig=String((b.body&&b.body.sig)||'').toLowerCase();
    const want=await hmacHex(_arec.dev,it.id);
    if(!sig||!want||!ctlEq(sig,want)) return ctlJson({code:403,status:'BAD_SIG'},403);
    it.ackAt=Date.now(); it.result=(b.body&&b.body.result)||{ok:true};
    await ctlOp(env,'put',null,{k:'intents',v:all});
    const meta=await ctlBump(env);
    await ctlOp(env,'put',null,{k:'log:'+meta.rev,v:{rev:meta.rev,at:Date.now(),actor:'app',action:'intent.'+it.type+'.ack',kind:'intents',id:it.id,before:null,after:it.result}});
    const idx=(await ctlOp(env,'get',{k:'logindex'})).v||[]; idx.unshift(meta.rev); if(idx.length>500) idx.length=500;
    await ctlOp(env,'put',null,{k:'logindex',v:idx});
    return ctlJson({code:200,status:'OK',intent:{id:it.id,ackAt:it.ackAt}});
  }
  if(sub==='export'){
    const items=await ctlOp(env,'list',{p:'content:'});
    const meta=await ctlMeta(env);
    const settings=(await ctlOp(env,'get',{k:'settings'})).v||null;
    return ctlJson({code:200,status:'OK',version:meta.ver,rev:meta.rev,exportedAt:new Date().toISOString(),settings:settings,content:items.items||{}});
  }
  if(sub==='settings'){
    if(m==='DELETE'){
      if(scope!=='write') return need();
      const before=(await ctlOp(env,'get',{k:'content:settings:app'})).v||null;
      await ctlOp(env,'del',{k:'content:settings:app'});
      const meta=await ctlBump(env);
      await ctlOp(env,'put',null,{k:'log:'+meta.rev,v:{rev:meta.rev,at:Date.now(),actor:'instinct',action:'settings.delete',kind:'settings',id:'app',before:before,after:null}});
      return ctlJson({code:200,status:'OK',rev:meta.rev});
    }
    if(m==='GET') return ctlJson({code:200,status:'OK',settings:(await ctlOp(env,'get',{k:'content:settings:app'})).v||null});
    if(scope!=='write') return need();
    if(m!=='PATCH'&&m!=='PUT') return ctlJson({code:405,status:'METHOD_NOT_ALLOWED'},405);
    const b=await ctlReadBody(request); if(b.err) return ctlJson({code:b.err==='too_large'?413:400,status:String(b.err).toUpperCase()},b.err==='too_large'?413:400);
    const entry=await ctlWrite(env,'settings','app',b.body,'settings.set','instinct');
    return ctlJson({code:200,status:'OK',rev:entry.rev});
  }
  if(sub==='log'){
    const idx=(await ctlOp(env,'get',{k:'logindex'})).v||[];
    const lim=Math.min(100,Math.max(1,+(url.searchParams.get('limit')||20)));
    const out=[];
    for(const rev of idx.slice(0,lim)){ const e=(await ctlOp(env,'get',{k:'log:'+rev})).v; if(e) out.push(e); }
    return ctlJson({code:200,status:'OK',count:out.length,items:out});
  }
  if(/^log\/\d+\/undo$/.test(sub)){
    if(scope!=='write') return need();
    if(m!=='POST') return ctlJson({code:405,status:'METHOD_NOT_ALLOWED'},405);
    const rev=+(sub.split('/')[1]);
    const e=(await ctlOp(env,'get',{k:'log:'+rev})).v;
    if(!e) return ctlJson({code:404,status:'NO_SUCH_REV'},404);
    if(e.kind==='settings'){ if(e.before) await ctlOp(env,'put',null,{k:'content:settings:app',v:e.before}); else await ctlOp(env,'del',{k:'content:settings:app'}); }
    else if(e.before) await ctlOp(env,'put',null,{k:'content:'+e.kind+':'+e.id,v:e.before});
    else await ctlOp(env,'del',{k:'content:'+e.kind+':'+e.id});
    const meta=await ctlBump(env);
    await ctlOp(env,'put',null,{k:'log:'+meta.rev,v:{rev:meta.rev,at:Date.now(),actor:'instinct',action:'undo',kind:e.kind,id:e.id,before:e.after,after:e.before}});
    return ctlJson({code:200,status:'OK',undone:rev,rev:meta.rev});
  }
  if(sub==='content'||sub.indexOf('content/')===0){
    const segs=sub.split('/').filter(Boolean);
    const kind=segs[1]||String(url.searchParams.get('kind')||''), id=segs[2]?decodeURIComponent(segs[2]):'';
    if(kind&&!CTL_KINDS[kind]) return ctlJson({code:400,status:'BAD_KIND'},400);
    if(m==='GET'){
      if(id){ const v=(await ctlOp(env,'get',{k:'content:'+kind+':'+id})).v||null; return v?ctlJson({code:200,status:'OK',kind:kind,id:id,doc:v}):ctlJson({code:404,status:'NOT_FOUND'},404); }
      const items=await ctlOp(env,'list',{p:'content:'+(kind?kind+':':'')});
      return ctlJson({code:200,status:'OK',items:items.items||{}});
    }
    if(scope!=='write') return need();
    if(m==='POST'&&kind&&!id){
      const b=await ctlReadBody(request); if(b.err) return ctlJson({code:b.err==='too_large'?413:400,status:String(b.err).toUpperCase()},b.err==='too_large'?413:400);
      const nid=String((b.body&&b.body.id)||'').replace(/[^a-zA-Z0-9._-]/g,'').slice(0,64)||('doc-'+Date.now().toString(36));
      const doc=(b.body&&b.body.doc)||null;
      if(!doc) return ctlJson({code:400,status:'MISSING_DOC'},400);
      if(!ctlDocOk(kind,doc)) return ctlJson({code:400,status:'BAD_DOC',hint:'object expected; projects need id/name/pages, tasks need items/tasks/title/day'},400);
      const entry=await ctlWrite(env,kind,nid,doc,'create','instinct');
      return ctlJson({code:200,status:'OK',kind:kind,id:nid,rev:entry.rev});
    }
    if(m==='PATCH'&&kind&&id){
      const b=await ctlReadBody(request); if(b.err) return ctlJson({code:b.err==='too_large'?413:400,status:String(b.err).toUpperCase()},b.err==='too_large'?413:400);
      const doc=(b.body&&b.body.doc)||null;
      if(!doc) return ctlJson({code:400,status:'MISSING_DOC'},400);
      if(!ctlDocOk(kind,doc)) return ctlJson({code:400,status:'BAD_DOC',hint:'object expected; projects need id/name/pages, tasks need items/tasks/title/day'},400);
      const entry=await ctlWrite(env,kind,id,doc,'update','instinct');
      return ctlJson({code:200,status:'OK',kind:kind,id:id,rev:entry.rev});
    }
    if(m==='DELETE'&&kind&&id){
      const before=(await ctlOp(env,'get',{k:'content:'+kind+':'+id})).v||null;
      if(!before) return ctlJson({code:404,status:'NOT_FOUND'},404);
      await ctlOp(env,'del',{k:'content:'+kind+':'+id});
      const meta=await ctlBump(env);
      await ctlOp(env,'put',null,{k:'log:'+meta.rev,v:{rev:meta.rev,at:Date.now(),actor:'instinct',action:'delete',kind:kind,id:id,before:before,after:null}});
      return ctlJson({code:200,status:'OK',rev:meta.rev});
    }
    return ctlJson({code:405,status:'METHOD_NOT_ALLOWED'},405);
  }
  return ctlJson({code:404,status:'NOT_FOUND'},404);
}


/* ===== v135 — طابور مهام اللابتوب: إنستنكت تقدّم، التطبيق يسلّم للمحرّك، النتيجة ترجع ===== */
const JOB_MAX=65536, JOB_KEEP=200;
const JOB_STATES={'waiting_approval':1,'queued':1,'approved':1,'running':1,'done':1,'failed':1,'canceled':1,'rejected':1};
function jobJson(o,st,extra){
  const h={'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-robots-tag':'noindex'};
  if(extra) for(const k in extra) h[k]=extra[k];
  return new Response(JSON.stringify(o),{status:st||200,headers:h});
}
function jobNewId(){ const b=new Uint8Array(9); crypto.getRandomValues(b); let s=''; for(let i=0;i<b.length;i++) s+=b[i].toString(36).padStart(2,'0'); return 'job-'+Date.now().toString(36)+'-'+s; }
async function jobIndex(env){ const j=await ctlOp(env,'get',{k:'jobs:index'}); return Array.isArray(j.v)?j.v:[]; }
async function jobPut(env,job){
  await ctlOp(env,'put',null,{k:'jobs:'+job.id,v:job});
  const idx=await jobIndex(env);
  const at=idx.indexOf(job.id);
  if(at<0){ idx.unshift(job.id); if(idx.length>JOB_KEEP) idx.length=JOB_KEEP; await ctlOp(env,'put',null,{k:'jobs:index',v:idx}); }
}
async function jobGet(env,id){ const j=await ctlOp(env,'get',{k:'jobs:'+id}); return (j&&j.v)||null; }
async function jobList(env,limit){
  const idx=await jobIndex(env); const out=[];
  for(const id of idx.slice(0,limit||50)){ const j=await jobGet(env,id); if(j) out.push(j); }
  return out;
}
function jobPublic(j){ return {id:j.id,type:j.type,title:j.title,state:j.state,createdAt:j.createdAt,updatedAt:j.updatedAt,needsApproval:!!j.needsApproval,note:j.note||'',attempts:j.attempts||0,outputs:j.outputs||null,error:j.error||null}; }
async function jobAppKeys(env){ const j=await ctlOp(env,'get',{k:'jobs:keys'}); if(j&&Array.isArray(j.v)) return j.v.filter(function(x){return typeof x==='string'}); const one=await ctlOp(env,'get',{k:'jobs:key'}); return (one&&typeof one.v==='string'&&one.v)?[one.v]:[]; }
async function jobAppKeyAdd(env,k){ const cur=await jobAppKeys(env); if(cur.some(function(x){return ctlEq(x,k)})) return {ok:true,dup:true}; if(cur.length>=5) return {ok:false,full:true}; cur.push(k); await ctlOp(env,'put',null,{k:'jobs:keys',v:cur}); return {ok:true}; }
async function jobAppApi(request,env,url){
  /* 1.6.9.258: طابور المهام مقفول بالكامل — مفيش حاجة حيّة بتستخدمه، والسطح اللي مش مستخدم بيكلّف بس */
  return jobJson({code:503,status:'JOB_QUEUE_OFF',message:'طابور المهام مقفول لحد ما محرّك اللابتوب ينزل. هيرجع بمفتاح من السيرفر وهيدر وبوابة موافقة على كل مهمة.'},503);
  /* 1.6.9.256 (P0): مفتاح التطبيق بيتولّد على السيرفر ومش بيتقبل من أي حد غير المالك (CTL_TOKEN) */
  const key=String(request.headers.get('x-hatoomi-job-key')||'').trim(); /* 1.6.9.258: المفتاح في هيدر بس — مش في الرابط */
  const ip=request.headers.get('cf-connecting-ip')||'unknown';
  if(request.method==='POST' && url.pathname==='/api/jobs/key'){
    if(!(await ctlRate(env,'jk:'+ip,20,60000))) return jobJson({code:429,status:'RATE_LIMIT'},429);
    const auth=String(request.headers.get('authorization')||'');
    const tok=auth.indexOf('Bearer ')===0?auth.slice(7).trim():'';
    const full=String(env.CTL_TOKEN||'');
    if(!full||!ctlEq(tok,full)) return jobJson({code:401,status:'UNAUTHORIZED',message:'تسجيل مفتاح التطبيق يحتاج رمز التحكم.'},401);
    const made=Array.from(crypto.getRandomValues(new Uint8Array(24))).map(b=>('0'+b.toString(16)).slice(-2)).join('');
    const add=await jobAppKeyAdd(env,made);
    if(!add.ok) return jobJson({code:409,status:'TOO_MANY_KEYS'},409);
    return jobJson({code:200,status:'OK',registered:true,key:made});
  }
  if(request.method==='DELETE' && url.pathname==='/api/jobs/key'){
    /* 1.6.9.257: تصفير مفاتيح التطبيق — بالرمز بس، عشان المفاتيح القديمة اللي اتسجلت من الباب المفتوح تتشال */
    const auth=String(request.headers.get('authorization')||'');
    const tok=auth.indexOf('Bearer ')===0?auth.slice(7).trim():'';
    const full=String(env.CTL_TOKEN||'');
    if(!full||!ctlEq(tok,full)) return jobJson({code:401,status:'UNAUTHORIZED'},401);
    await ctlOp(env,'put',null,{k:'jobs:keys',v:[]});
    await ctlOp(env,'del',{k:'jobs:key'});
    return jobJson({code:200,status:'OK',cleared:true});
  }
  const keys=await jobAppKeys(env);
  if(!keys.length) return jobJson({code:503,status:'NO_KEY'},503);
  if(!keys.some(function(x){ return ctlEq(x,key); })) return jobJson({code:401,status:'UNAUTHORIZED'},401);
  if(!(await ctlRate(env,'ja:'+ip,120,60000))) return jobJson({code:429,status:'RATE_LIMIT'},429);
  const m=request.method;
  if(m==='GET'){
    const all=await jobList(env,50);
    const open=all.filter(j=>j.state==='queued'||j.state==='approved'||j.state==='waiting_approval'||j.state==='running');
    const want=String(url.searchParams.get('id')||'');
    if(want){ const j=all.find(x=>x.id===want); return j?jobJson({code:200,status:'OK',job:jobPublic(j)}):jobJson({code:404,status:'NOT_FOUND'},404); }
    return jobJson({code:200,status:'OK',count:open.length,jobs:open.map(jobPublic)});
  }
  if(m!=='POST') return jobJson({code:405,status:'METHOD_NOT_ALLOWED'},405);
  const id=String(url.searchParams.get('id')||'');
  const job=id?await jobGet(env,id):null;
  if(!job) return jobJson({code:404,status:'NOT_FOUND'},404);
  const b=await ctlReadBody(request); if(b.err) return jobJson({code:400,status:'BAD_BODY'},400);
  const body=b.body||{}, to=String(body.state||''), now=Date.now();
  if(!JOB_STATES[to]) return jobJson({code:400,status:'BAD_STATE'},400);
  /* 1.6.9.256 (P0): الموافقة بقت محكومة بنفس شرط الرفض — قبل كده أي حد يقدر يعتمد شغل معلّق */
  if((to==='rejected'||to==='approved') && job.needsApproval!==true) return jobJson({code:409,status:'NOT_APPROVABLE'},409);
  job.history=job.history||[]; job.history.push({at:now,state:to,by:'app'});
  job.state=to; job.updatedAt=now;
  if(to==='approved'){ job.approvedAt=now; job.state='queued'; }
  if(to==='running'){ job.attempts=(job.attempts||0)+1; job.startedAt=now; }
  if(to==='done'){ job.outputs=Array.isArray(body.outputs)?body.outputs.slice(0,20):[]; job.finishedAt=now; }
  if(to==='failed'){ job.error=String(body.error||'').slice(0,600); job.finishedAt=now; }
  await jobPut(env,job);
  return jobJson({code:200,status:'OK',job:jobPublic(job)});
}
export class SyncStore{
constructor(ctx){this.ctx=ctx;}
async fetch(request){
const __u=new URL(request.url);
if(__u.pathname==='/ctl'){
const op=__u.searchParams.get('op');
if(op==='get'){const v=await this.ctx.storage.get('ctl:'+__u.searchParams.get('k'));return Response.json({v:v===undefined?null:v});}
if(op==='put'){const j=await request.json();await this.ctx.storage.put('ctl:'+j.k,j.v);return Response.json({ok:true});}
if(op==='del'){await this.ctx.storage.delete('ctl:'+__u.searchParams.get('k'));return Response.json({ok:true});}
if(op==='list'){const p=__u.searchParams.get('p')||'';const mm=await this.ctx.storage.list({prefix:'ctl:'+p});const o={};mm.forEach(function(v,k){o[k.slice(4)]=v;});return Response.json({items:o});}
if(op==='rl'){const kk='rl:'+__u.searchParams.get('k');const cn=(await this.ctx.storage.get(kk))||0;const nn=cn+1;await this.ctx.storage.put(kk,nn,{expirationTtl:120});return Response.json({n:nn});}
return Response.json({error:'bad_op'},400);
}
const cur=(await this.ctx.storage.get('rec'))||null;
if(request.method==='GET')return Response.json({rec:cur});
const {rec,floor}=await request.json();
const v=Math.max(cur?cur.version:0,floor||0);
if(rec.version<=v)return Response.json({conflict:v});
await this.ctx.storage.put('rec',rec);
return Response.json({ok:true});
}
}
async function syncOld(c,code){for(const b of [false,true]){const p=await syncRead(c,syncKey(code,b));if(p.rec&&Number.isSafeInteger(p.rec.version)&&p.rec.version>=1)return p.rec;}return null;}
const SYNC_RL=new Map();
const SYNC_ORIGIN='https://hatoomi.htwma0.workers.dev'; /* v104: CORS على الأصل بس */
function syncJson(o,status){return new Response(JSON.stringify(o),{status:status||200,headers:{'content-type':'application/json; charset=utf-8','access-control-allow-origin':SYNC_ORIGIN,'vary':'Origin','cache-control':'no-store'}});}
function syncKey(code,bak){return new Request('https://hatoomi.internal/sync/v1/'+code+(bak?'~bak':''),{method:'GET'});}
async function syncRead(c,key){let hit=null;try{hit=await c.match(key);}catch(e){return {err:true};}if(!hit)return {rec:null};try{const j=await hit.json();return {rec:(j&&typeof j==='object')?j:null};}catch(e){return {rec:null};}}
async function hmacHex(key,msg){try{const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(key),{name:'HMAC',hash:'SHA-256'},false,['sign']);const sig=await crypto.subtle.sign('HMAC',k,new TextEncoder().encode(msg));return Array.from(new Uint8Array(sig)).map(b=>('0'+b.toString(16)).slice(-2)).join('');}catch(e){return '';}}
async function shaHex16(s){try{const d=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return Array.from(new Uint8Array(d)).map(b=>('0'+b.toString(16)).slice(-2)).join('').slice(0,16);}catch(e){return '';}}
async function syncRate(env,c,key,win){
/* 1.6.9.255: عدّاد ذرّي في Durable Object — العدّاد القديم (خريطة داخل الـisolate + كاش) كان تقديري وبيسرّب دفعات */
const kk=key+'|'+win;
try{
const id=env.SYNC.idFromName('rl:'+kk);
const st=env.SYNC.get(id);
const r=await st.fetch('https://sync/?op=rl&k='+encodeURIComponent(kk));
const j=await r.json();
const n=+(j&&j.n);
if(n>0)return n;
}catch(e){}
/* احتياطي: نفس الطريقة القديمة لو الـDO مش متاح */
const rk=key+'|'+win;
if(SYNC_RL.size>5000){try{SYNC_RL.clear();}catch(e){}}
let n=(SYNC_RL.get(rk)||0)+1;SYNC_RL.set(rk,n);
try{
const ck=new Request('https://hatoomi.internal/sync-rl/v2/'+encodeURIComponent(key)+'/'+win,{method:'GET'});
const hit=await c.match(ck);
let cn=0;if(hit){try{cn=+(await hit.json()).n||0;}catch(e){}}
if(cn+1>n)n=cn+1;
await c.put(ck,new Response(JSON.stringify({n:n}),{headers:{'content-type':'application/json','cache-control':'public, max-age=120'}}));
}catch(e){}
return n;
}

async function syncApi(request,codeRaw,env){
let code='';
try{code=decodeURIComponent(codeRaw||'').toUpperCase();}catch(e){code='';}
if(!/^HAT-[A-HJ-NP-Z2-9]{6}([A-HJ-NP-Z2-9]{6})?$/.test(code))return syncJson({code:400,status:'BAD_CODE',message:'كود المزامنة غير صحيح.'},400);
const method=request.method;
if(method!=='GET'&&method!=='POST')return syncJson({code:405,status:'METHOD_NOT_ALLOWED'},405);
const c=caches.default;
const ip=request.headers.get('cf-connecting-ip')||'unknown';
const win=Math.floor(Date.now()/60000);
const used=await syncRate(env,c,ip,win);
/* 1.6.9.255: حد لكل كود كمان — حد الـIP لوحده ما بيحميش كود واحد من شبكة IPs */
const usedCode=await syncRate(env,c,'code:'+code,win);
if(usedCode>60)return new Response(JSON.stringify({code:429,status:'RATE_LIMIT',message:'محاولات كثيرة على هذا الكود. انتظر دقيقة ثم أعد المحاولة.'}),{status:429,headers:{'content-type':'application/json; charset=utf-8','access-control-allow-origin':SYNC_ORIGIN,'vary':'Origin','cache-control':'no-store','retry-after':'30'}});
if(used>30)return new Response(JSON.stringify({code:429,status:'RATE_LIMIT',message:'محاولات كثيرة في وقت قصير. انتظر دقيقة ثم أعد المحاولة.'}),{status:429,headers:{'content-type':'application/json; charset=utf-8','access-control-allow-origin':SYNC_ORIGIN,'vary':'Origin','cache-control':'no-store','retry-after':'30'}});
const store=env.SYNC.get(env.SYNC.idFromName(code));
if(method==='GET'){
let rec=null;
try{rec=(await (await store.fetch('https://sync/')).json()).rec;}catch(e){return syncJson({code:503,status:'STORAGE_UNAVAILABLE',message:'تعذّر قراءة النسخة الآن. حاول بعد لحظات.'},503);}
if(!rec)rec=await syncOld(c,code);
if(!rec)return syncJson({version:0,data:null,code:404,status:'NOT_FOUND'},200); /* v104: العميل القديم يقرأ 200+فراغ، والجديد يميّز NOT_FOUND */
return new Response(JSON.stringify(rec),{status:200,headers:{'content-type':'application/json; charset=utf-8','access-control-allow-origin':SYNC_ORIGIN,'vary':'Origin','cache-control':'no-store'}});
}
let body='';
try{body=await request.text();}catch(e){return syncJson({code:400,status:'BAD_REQUEST'},400);}
if(body.length>900000)return syncJson({code:413,status:'TOO_LARGE',message:'حجم البيانات أكبر من المسموح.'},413);
let rec=null;
try{rec=JSON.parse(body);}catch(e){rec=null;}
const okRec=!!rec&&typeof rec==='object'&&Number.isSafeInteger(rec.version)&&rec.version>=1&&rec.version<2147483000&&typeof rec.updatedAt==='string'&&rec.updatedAt.length<=64&&typeof rec.salt==='string'&&rec.salt.length<=128&&typeof rec.iv==='string'&&rec.iv.length<=64&&typeof rec.ciphertext==='string'&&rec.ciphertext.length>=16&&rec.ciphertext.length<=800000;
if(!okRec)return syncJson({code:400,status:'BAD_RECORD',message:'البيانات المرسلة غير صالحة.'},400);
const clean={version:rec.version,updatedAt:rec.updatedAt,salt:rec.salt,iv:rec.iv,ciphertext:rec.ciphertext};
let out=null;
try{
let has=(await (await store.fetch('https://sync/')).json()).rec,floor=0;
if(!has){const o=await syncOld(c,code);if(o)floor=o.version;}
out=await (await store.fetch('https://sync/',{method:'POST',body:JSON.stringify({rec:clean,floor})})).json();
}catch(e){return syncJson({code:503,status:'STORAGE',message:'تعذّر حفظ البيانات الآن.'},503);}
if(out.conflict)return syncJson({code:409,status:'CONFLICT',version:out.conflict,message:'توجد نسخة أحدث على الخادم.'},409);
if(!out.ok)return syncJson({code:503,status:'STORAGE',message:'تعذّر حفظ البيانات الآن.'},503);
return syncJson({ok:true,version:clean.version},200);
}
const HDS_ASSETS={"/studio/hds/hatoomi-assets.js":"studio.hds.hatoomi-assets.js","/studio/hds/hatoomi-assets-counts.js":"studio.hds.hatoomi-assets-counts.js","/studio/hds/sha256.js":"studio.hds.sha256.js","/studio/hds/canonical.js":"studio.hds.canonical.js","/studio/hds/limits.js":"studio.hds.limits.js","/studio/hds/core.js":"studio.hds.core.js","/studio/hds/errors.js":"studio.hds.errors.js","/studio/hds/converters/design.js":"studio.hds.converters.design.js","/studio/hds/converters/image.js":"studio.hds.converters.image.js","/studio/hds/converters/common.js":"studio.hds.converters.common.js","/studio/hds/converters/index.js":"studio.hds.converters.index.js","/studio/hds/ag-psd.min.js":"studio.hds.ag-psd.min.js","/studio/hds/photo-psd.js":"studio.hds.photo-psd.js","/studio/hds/lab-bridge.js":"studio.hds.lab-bridge.js","/studio/hds/text-outline.js":"studio.hds.text-outline.js","/studio/store/store.js":"studio.store.store.js","/studio/store/history.js":"studio.store.history.js","/studio/store/adapters.js":"studio.store.adapters.js","/studio/store/schema.js":"studio.store.schema.js","/studio/bridge/dualwrite.js":"studio.bridge.dualwrite.js","/studio/bridge/lab-bridge-impl.js":"studio.bridge.lab-bridge-impl.js","/studio/tests/fixtures.js":"studio.tests.fixtures.js","/studio/hds/hatoomi-assets-data.js":"studio.hds.hatoomi-assets-data.js","/studio/hds/hatoomi-frames.js":"studio.hds.hatoomi-frames.js"};
const __worker = {async fetch(request,env){
const url=new URL(request.url);const path=url.pathname;const method=request.method;
const __qv=String(url.searchParams.get('v')||'').replace(/[^0-9A-Za-z._-]/g,'').slice(0,48);
const serveAsset=(name,type,maxAge,extra,base)=>serveAssetQ(name,type,maxAge,extra,base,__qv);
if(method==='OPTIONS')return new Response(null,{status:204,headers:{'access-control-allow-origin':SYNC_ORIGIN,'vary':'Origin','access-control-allow-methods':'GET, POST, HEAD, OPTIONS','access-control-allow-headers':'content-type'}});
if(path==='/api/sync'||path==='/api/sync/')return syncApi(request,'',env); /* 1.6.9.255: المسار الفاضي يرد بأصل التطبيق مش 404 عام بـ* */
if(path.indexOf('/api/sync/')===0)return syncApi(request,path.slice('/api/sync/'.length),env);
if(path==='/'||path==='/index.html'){try{const __d=await getHtml();const __h=__d.html;const __tag=__d.tag||docTag(__h);const __mod=__d.mod||docDateMod(__h);const __v=docVer(__h);const __hd={'content-type':'text/html; charset=utf-8','cache-control':'no-cache','etag':__tag,'x-hatoomi-build':__v||APP_VER};if(__mod)__hd['last-modified']=__mod;const __inm=(request.headers.get('if-none-match')||'').trim();if(__inm){const __list=__inm.split(',').map(s=>s.trim().replace(/^W\//,''));if(__list.indexOf(__tag)>=0||__list.indexOf('*')>=0)return new Response(null,{status:304,headers:__hd});}return new Response(__h,{status:200,headers:__hd});}catch(e){/* 1.6.9.105: صفحة الخطأ 503 بلا كاش — لا تدخل كاش الـSW ولا تُعتمد كمستند */return new Response('<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>حتومي</title><body style="background:#07130f;color:#eaf2ed;font-family:system-ui,Tahoma,sans-serif;text-align:center;padding:50px 22px"><div style="font-size:22px;font-weight:700;color:#e2b866;margin-bottom:10px">حتومي</div><div style="line-height:1.9">ما قدرنا نجيب نسخة الصفحة الآن. حاول مرة تانية بعد لحظات.</div><button onclick="location.reload()" style="margin-top:18px;padding:12px 24px;border-radius:14px;border:0;background:#2ec495;color:#04150e;font-size:15px;font-weight:700;font-family:inherit">إعادة المحاولة</button><script>setTimeout(function(){location.reload();},4000);</script></body></html>',{status:503,headers:{'content-type':'text/html; charset=utf-8','cache-control':'no-store'}});}}
if(path==='/manifest.webmanifest')return serveAsset('manifest.webmanifest','application/manifest+json; charset=utf-8',3600);
const LAB_SHARED={'/shared/lab-tool-options.js':'lab-tool-options.js','/shared/lab-options-defaults.js':'lab-options-defaults.js','/shared/lab-options-validator.js':'lab-options-validator.js','/shared/lab-options-renderer.js':'lab-options-renderer.js','/shared/lab-preferences.js':'lab-preferences.js','/shared/lab-longpress.js':'lab-longpress.js','/shared/lab-options-panel.js':'lab-options-panel.js'};
if(LAB_SHARED[path])return serveAsset(LAB_SHARED[path],'text/javascript; charset=utf-8',3600);
if(path==='/intro-day.mp4')return serveMedia(request,'intro-day.mp4','video/mp4'); if(path==='/intro-night.mp4')return serveMedia(request,'intro-night.mp4','video/mp4'); if(path==='/design-lab.html')return serveAsset('design-lab.html','text/html; charset=utf-8',60);
if(path.indexOf('/studio/hds/fonts/')===0){const __ff=path.slice('/studio/hds/fonts/'.length);if(/^[A-Za-z0-9._-]+\.(woff2|css|json)$/.test(__ff)&&__ff.indexOf('..')<0){const __t=__ff.endsWith('.woff2')?'font/woff2':__ff.endsWith('.css')?'text/css; charset=utf-8':'application/json; charset=utf-8';return serveAsset('studio.hds.fonts.'+__ff,__t,86400);}return new Response('not found',{status:404});} /* v216: خطوط المكتبة */
if(path.indexOf('/studio/hds/frames/')===0){const __f=path.slice('/studio/hds/frames/'.length);if(/^[A-Za-z0-9._-]+\.svg$/.test(__f)&&__f.indexOf('..')<0)return serveAsset('studio.hds.frames.'+__f,'image/svg+xml; charset=utf-8',86400);return new Response('not found',{status:404});} /* v215: إطارات المكتبة */
if(path==='/studio/hds/refine-edge.js')return serveAsset('studio.hds.refine-edge.js','text/javascript; charset=utf-8',3600);
if(path==='/studio/hds/export-presets.js')return serveAsset('studio.hds.export-presets.js','text/javascript; charset=utf-8',3600);
if(path==='/studio/hds/ag-psd.LICENSE.txt')return serveAsset('studio.hds.ag-psd.LICENSE.txt','text/plain; charset=utf-8',86400);
if(path==='/hatoomi-engine-win.zip')return serveAsset('hatoomi-engine-win.zip','application/zip',3600); /* 1.6.9.286: laptop engine installer download */ /* v96: design-lab 1.6.9.84 (lab tool options) */
if(path==='/lab-library.html')return serveAsset('lab-library.html','text/html; charset=utf-8',60);
if(path==='/lab-library.json')return serveAsset('lab-library.json','application/json; charset=utf-8',86400);
if(path==='/design-lab-layout.html')return serveAsset('design-lab-layout.html','text/html; charset=utf-8',3600);
if(path==='/design-lab-video.html')return serveAsset('design-lab-video.html','text/html; charset=utf-8',3600);
if(path==='/design-lab-motion.html')return serveAsset('design-lab-motion.html','text/html; charset=utf-8',3600);
if(path==='/design-lab-3d.html')return serveAsset('design-lab-3d.html','text/html; charset=utf-8',3600);
if(path==='/design-lab-images.html')return serveAsset('design-lab-images.html','text/html; charset=utf-8',60);
if(path==='/design-lab-vector.html')return serveAsset('design-lab-vector.html','text/html; charset=utf-8',60); /* v1.6.8-r32: Wave 3.2 Vector Lab page */
if(path==='/makharij-3d.html')return serveAsset('makharij-3d.html','text/html; charset=utf-8',3600);
if(path==='/makharij-3d.r66.html')return serveAsset('makharij-3d.r66.html','text/html; charset=utf-8',3600); /* v98: 3D الحروف r66 مسار خاص به */
if(path==='/tokens.css')return serveAsset('tokens.css','text/css; charset=utf-8',3600);
if(path==='/fonts.css'||path==='/fonts/fonts.css')return serveAssetQ('fonts-pack.css','text/css; charset=utf-8',3600);if(path.indexOf('/fonts/')===0){const fn=path.slice('/fonts/'.length);if(fn==='manifest.json')return serveAssetQ('fonts-manifest.json','application/json; charset=utf-8',3600);if(!/^[A-Za-z0-9._-]+\.(woff2|json)$/.test(fn))return new Response('not found',{status:404,headers:{'content-type':'text/plain; charset=utf-8'}});return serveAssetQ(fn,fn.endsWith('.json')?'application/json; charset=utf-8':'font/woff2',fn.endsWith('.json')?3600:31536000);}
const FONT_ASSETS={'plex-ar-400.woff2':1,'plex-ar-500.woff2':1,'plex-ar-600.woff2':1,'plex-ar-700.woff2':1,'plex-lat-400.woff2':1,'plex-lat-500.woff2':1,'plex-lat-600.woff2':1,'plex-lat-700.woff2':1,'amiri-quran-ar-400.woff2':1,'amiri-ar-400.woff2':1,'amiri-ar-700.woff2':1,'amiri-lat-400.woff2':1,'noto-naskh-ar-400.woff2':1,'noto-naskh-ar-600.woff2':1,'noto-naskh-ar-700.woff2':1,'scheherazade-ar-400.woff2':1,'scheherazade-ar-700.woff2':1};
if(path.indexOf('/assets/fonts/')===0){const fn=path.slice('/assets/fonts/'.length);if(FONT_ASSETS[fn])return serveAsset(fn,'font/woff2',31536000);return new Response('not found',{status:404,headers:{'content-type':'text/plain; charset=utf-8'}});}
if(path==='/studio/labs.css')return serveAsset('studio.labs.css','text/css; charset=utf-8',3600); /* v247: طبقة المختبرات الموحّدة */if(path==='/studio/labs-base.css')return serveAsset('studio.labs-base.css','text/css; charset=utf-8',3600); /* v247 */if(path==='/trainer.css')return serveAsset('trainer.css','text/css; charset=utf-8',3600); /* v247: طبقة المدرّبات */if(path==='/trainer-base.css')return serveAsset('trainer-base.css','text/css; charset=utf-8',3600); /* v247 */
if(path==='/components.js')return serveAsset('components.js','text/javascript; charset=utf-8',3600);
if(path==='/engine-client.js')return serveAsset('engine-client.js','text/javascript; charset=utf-8',3600); /* v231: عميل محرّك اللابتوب */
if(path==='/jobs-ui.js')return serveAsset('jobs-ui.js','text/javascript; charset=utf-8',3600); /* v233: قائمة مهام اللابتوب */
if(path==='/engine-discover.js')return serveAsset('engine-discover.js','text/javascript; charset=utf-8',3600); /* v236: البحث عن المحرّك */
if(path==='/engine-panel.js')return serveAsset('engine-panel.js','text/javascript; charset=utf-8',3600); /* v239: شاشة المحرّك */
if(path.indexOf('/assets/loaded/')===0){const rest=path.slice('/assets/loaded/'.length);const mm=rest.match(/^(photos|backgrounds|frames|fonts)\/([A-Za-z0-9._-]+)$/);if(!mm)return new Response('not found',{status:404,headers:{'content-type':'text/plain; charset=utf-8'}});const dd=mm[1],ff=mm[2];if(dd==='frames')return serveAsset('studio.hds.frames.'+ff,'image/svg+xml',3600);if(dd==='fonts'){const ct=/\.css$/.test(ff)?'text/css; charset=utf-8':(/\.json$/.test(ff)?'application/json; charset=utf-8':'font/woff2');return serveAsset('studio.hds.fonts.'+ff,ct,31536000);}const ct2=dd==='backgrounds'?'image/svg+xml':'application/json; charset=utf-8';return serveAsset('al.'+dd+'.'+ff,ct2,3600);}
if(path==='/studio/hds/paste-fix.js'||path==='/paste-fix.js')return serveAsset('paste-fix.js','text/javascript; charset=utf-8',3600); /* v238: إصلاح اللصق في المختبرات */
if(path==='/desktop.css')return serveAsset('desktop.css','text/css; charset=utf-8',3600);
if(path==='/desktop.js')return serveAsset('desktop.js','text/javascript; charset=utf-8',3600);
if(path==='/secretary-sw.js')return serveAsset('secretary-sw.js','application/javascript; charset=utf-8',0);
if(path==='/german.html')return serveAsset('german.html','text/html; charset=utf-8',3600);
if(path==='/course.html')return serveAsset('course.html','text/html; charset=utf-8',3600);
if(/^\/course-[a-z0-9-]+\.js$/.test(path))return serveAsset(path.slice(1),'text/javascript; charset=utf-8',3600);
if(/^\/course-[a-z0-9-]+\.json$/.test(path))return serveAsset(path.slice(1),'application/json; charset=utf-8',86400);
if(path==='/adhkar.html')return serveAsset('adhkar.html','text/html; charset=utf-8',3600);
if(path==='/adhkar.json'||path==='/api/adhkar')return serveAsset('adhkar.json','application/json; charset=utf-8',86400);
if(path==='/english-exam.html')return serveAsset('english-exam.html','text/html; charset=utf-8',3600);
if(/^\/english-exam-(awl|ielts|toefl)\.json$/.test(path))return serveAsset(path.slice(1),'application/json; charset=utf-8',86400);
if(path==='/english-practice.json')return serveAsset('english-practice.json','application/json; charset=utf-8',86400);
if(path.indexOf('/api/english-exam/')===0&&/\.json$/.test(path)){const n=path.slice('/api/english-exam/'.length,-5);if(/^(awl|ielts|toefl)$/.test(n))return serveAsset('english-exam-'+n+'.json','application/json; charset=utf-8',86400);if(n==='practice')return serveAsset('english-practice.json','application/json; charset=utf-8',86400);return json({code:404,status:'NOT_FOUND'},404);}
if(path==='/german-games.html')return serveAsset('german-games.html','text/html; charset=utf-8',3600);
if(path==='/german-games.json'||path==='/api/german-games')return serveAsset('german-games.json','application/json; charset=utf-8',86400);
if(/^\/german-lessons-(a1|a2|b1|b2|c1|med)\.json$/.test(path)){const __n=path.slice(1);const ov=await ctlOverlay(env,'lessons',__n.replace(/\.json$/,''));if(ov)return ctlServeMerged(__n,ov);return serveAsset(__n,'application/json; charset=utf-8',86400);}
if(/^\/german-c1-(words|grammar|practice)\.json$/.test(path))return serveAsset(path.slice(1),'application/json; charset=utf-8',86400);
if(path.indexOf('/api/german-c1/')===0&&/\.json$/.test(path)){const n=path.slice('/api/german-c1/'.length,-5);if(/^(words|grammar|practice)$/.test(n))return serveAsset('german-c1-'+n+'.json','application/json; charset=utf-8',86400);return json({code:404,status:'NOT_FOUND'},404);}
if(path.indexOf('/api/german-lessons/')===0&&/\.json$/.test(path)){const n=path.slice('/api/german-lessons/'.length,-5);if(/^(a1|a2|b1|b2|c1|med)$/.test(n)){const ov=await ctlOverlay(env,'lessons','german-lessons-'+n);if(ov)return ctlServeMerged('german-lessons-'+n+'.json',ov);return serveAsset('german-lessons-'+n+'.json','application/json; charset=utf-8',86400);}return json({code:404,status:'NOT_FOUND'},404);}
if(path==='/german-a1a2-words.json')return serveAsset('german-a1a2-words.json','application/json; charset=utf-8',86400);
if(path==='/german-extra.json')return serveAsset('german-extra.json','application/json; charset=utf-8',86400);
if(path==='/api/tajweed-content'||path==='/tajweed-content.json')return serveAsset('tajweed-content.json','application/json; charset=utf-8',86400);
if(path==='/api/reciter-path'||path==='/reciter-path.json')return serveAsset('reciter-path.json','application/json; charset=utf-8',86400);
if(path==='/german-trainer.html')return serveAsset('german-trainer.html','text/html; charset=utf-8',3600);
if(path==='/cards-engine.html')return serveAsset('cards-engine.html','text/html; charset=utf-8',3600);
if(path==='/daily-tasks.html')return serveAsset('daily-tasks.html','text/html; charset=utf-8',3600);
if(path==='/tajweed-audit.html')return serveAsset('tajweed-audit.html','text/html; charset=utf-8',3600);
if(path==='/secretary.html')return serveAsset('secretary.html','text/html; charset=utf-8',3600);
if(path==='/english-trainer.html')return serveAsset('english-trainer.html','text/html; charset=utf-8',3600);
if(path==='/english-vocab.html')return serveAssetQ('english-vocab.html','text/html; charset=utf-8',3600,null,null,'unified2');
 if(path==='/english-vocab-c1.html')return serveAssetQ('english-vocab-c1.html','text/html; charset=utf-8',3600,null,null,'c1v1'); /* 1.6.9.276: صفحة C1 */ /* v106: مفتاح كاش جديد عشان النسخة الموحّدة تظهر فورًا */
if(/^\/english-vocab-(a1|a2|b1|b2|c1)\.json$/.test(path))return serveAsset(path.slice(1),'application/json; charset=utf-8',86400); /* v105: مسار واحد لكل مستويات المفردات */

if(path==='/english-games.html')return serveAsset('english-games.html','text/html; charset=utf-8',3600);
if(path==='/german-b1b2.html')return serveAsset('german-b1b2.html','text/html; charset=utf-8',3600);
if(path==='/desktop-sample-a.html')return serveAsset('desktop-sample-a.html','text/html; charset=utf-8',3600);
if(path==='/desktop-sample-b.html')return serveAsset('desktop-sample-b.html','text/html; charset=utf-8',3600);
if(path==='/desktop-sample-c.html')return serveAsset('desktop-sample-c.html','text/html; charset=utf-8',3600);
if(path==='/design-samples-a.html')return serveAsset('design-samples-a.html','text/html; charset=utf-8',3600);
if(path==='/design-samples-b.html')return serveAsset('design-samples-b.html','text/html; charset=utf-8',3600);
if(path==='/design-samples-c.html')return serveAsset('design-samples-c.html','text/html; charset=utf-8',3600);
if(path==='/sync-demo.html')return serveAsset('sync-demo.html','text/html; charset=utf-8',3600);
if(path.indexOf('/api/english/')===0&&/\.json$/.test(path)){
 let n=path.slice('/api/english/'.length,-5);
 if(/^[a-z0-9]+$/i.test(n)) n='english-data-'+n;
 if(/^english-data-(a1|a2|b1|b2|c1|ex)$/.test(n)){
  const ov=await ctlOverlay(env,'vocab',n);
  if(ov) return ctlServeMerged(n+'.json',ov);
  return serveAsset(n+'.json','application/json; charset=utf-8',86400);
 }
 return json({code:404,status:'NOT_FOUND'},404);
}
if(/^\/english-data-(a1|a2|b1|b2|c1|ex)\.json$/.test(path)){const __n=path.slice(1);const ov=await ctlOverlay(env,'vocab',__n.replace(/\.json$/,''));if(ov)return ctlServeMerged(__n,ov);return serveAsset(__n,'application/json; charset=utf-8',86400);}
if(path.indexOf('/api/german-b1b2/')===0&&/\.json$/.test(path)){
 let n=path.slice('/api/german-b1b2/'.length,-5);
 if(/^b[12]-/.test(n)) n='german-'+n;
 if(/^german-b[12]-(words|grammar|practice)$/.test(n)) return serveAsset(n+'.json','application/json; charset=utf-8',86400);
 return json({code:404,status:'NOT_FOUND'},404);
}
if(/^\/german-b[12]-(words|grammar|practice)\.json$/.test(path))return serveAsset(path.slice(1),'application/json; charset=utf-8',86400);
if(path==='/secretary-logic.js')return serveAsset('secretary-logic.js','text/javascript; charset=utf-8',3600);
if(path==='/sync-client.js')return serveAsset('sync-client.js','text/javascript; charset=utf-8',3600);
if(path==='/studio/sound.js')return serveAsset('studio.sound.js','text/javascript; charset=utf-8',3600); /* v1.6.8-r20: UI Sound Engine — GitHub release assets cannot hold a slash, so studio/sound.js is uploaded as studio.sound.js */
if(path==='/ds.css')return serveAsset('ds.css','text/css; charset=utf-8',3600); /* v1.6.8-r22: Design System (v2+v3+v4) stylesheet */
if(path==='/ds.js')return serveAsset('ds.js','text/javascript; charset=utf-8',3600); /* v1.6.8-r22: Design System (v2+v3+v4) script */
if(path.indexOf('/studio/hds/fonts/')===0){const f=path.slice('/studio/hds/fonts/'.length);if(!/^[A-Za-z0-9._-]+$/.test(f))return new Response('not found',{status:404});const ct=/[.]css$/.test(f)?'text/css; charset=utf-8':(/[.]json$/.test(f)?'application/json; charset=utf-8':(/[.]woff2$/.test(f)?'font/woff2':'application/octet-stream'));return serveAsset('studio.hds.fonts.'+f,ct,31536000);}
if(path.indexOf('/studio/hds/frames/')===0){const f=path.slice('/studio/hds/frames/'.length);if(!/^[A-Za-z0-9._-]+$/.test(f))return new Response('not found',{status:404});return serveAsset('studio.hds.frames.'+f,'image/svg+xml',3600);}
if(HDS_ASSETS[path])return serveAsset(HDS_ASSETS[path],'text/javascript; charset=utf-8',3600); /* v1.6.8-hds preview: HDS modules (GitHub release assets use dots instead of slashes) */
if(path==='/studio/hds-selftest.html')return serveAsset('studio.hds-selftest.html','text/html; charset=utf-8',60); /* v1.6.8-hds preview: HDS self-test page */
if(path==='/tashmi-verify.js')return serveAsset('tashmi-verify.js','text/javascript; charset=utf-8',0,{'cache-control':'no-cache, no-store, must-revalidate'});
const ASSETLINKS_JSON='[{"relation":["delegate_permission/common.handle_all_urls"],"target":{"namespace":"android_app","package_name":"app.htwma0.hatoomi","sha256_cert_fingerprints":["32:3D:B8:EC:C3:D5:0C:91:95:D0:8B:DA:F8:7D:62:F4:90:EF:49:A1:C4:2C:1D:ED:BB:C8:8D:A8:F8:B8:2F:0B"]}}]';
if(path==='/.well-known/assetlinks.json'||path==='/assetlinks.json')return new Response(ASSETLINKS_JSON,{headers:{'content-type':'application/json; charset=utf-8','cache-control':'public, max-age=3600','access-control-allow-origin':'*'}});
if(path==='/sw.js')return serveAsset('sw.js','application/javascript; charset=utf-8',0,{'service-worker-allowed':'/'});
if(path==='/icons/icon-192.png')return serveAsset('icon-192.png','image/png',31536000);
if(path==='/favicon.ico')return serveAsset('favicon.ico','image/x-icon',31536000);
if(path==='/icons/icon-512-maskable.png')return serveAsset('icon-512-maskable.png','image/png',31536000);
if(path==='/icons/icon-512.png')return serveAsset('icon-512.png','image/png',31536000);
if(path==='/icons/apple-touch-icon.png')return serveAsset('apple-touch-icon.png','image/png',31536000);
if(path==='/api/manhaj'){try{const r=await fetchT(MANHAJ_URL,null,15000);if(!r.ok)return json({code:502,status:'UPSTREAM_ERROR'},502);let bytes=new Uint8Array(await r.arrayBuffer());if(!(bytes.length>2&&bytes[0]===0x1f&&bytes[1]===0x8b)){const b64=new TextDecoder().decode(bytes).replace(/\s+/g,'');const bin=atob(b64);bytes=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);}const ds=new DecompressionStream('gzip');const text=await new Response(new Blob([bytes]).stream().pipeThrough(ds)).text();JSON.parse(text);return new Response(text,{headers:{'content-type':'application/json; charset=utf-8','access-control-allow-origin':'*','cache-control':'public, max-age=3600'}});}catch(e){return json({code:502,status:'UPSTREAM_ERROR'},502);}}
if(path==='/api/tts'){/* 1.6.9.255: الصوت مش خدمة عامة — أصل التطبيق بس، وحد لكل IP، وكاش قصير */
const _org=request.headers.get('origin')||'';if(_org&&_org!==SYNC_ORIGIN)return new Response(JSON.stringify({code:403,status:'BAD_ORIGIN'}),{status:403,headers:{'content-type':'application/json; charset=utf-8','access-control-allow-origin':SYNC_ORIGIN,'vary':'Origin','cache-control':'no-store'}});
const _tip=request.headers.get('cf-connecting-ip')||'unknown';
const _twin=Math.floor(Date.now()/60000);
const _tused=await syncRate(env,caches.default,'tts:'+_tip,_twin);
if(_tused>120)return new Response(JSON.stringify({code:429,status:'RATE_LIMIT'}),{status:429,headers:{'content-type':'application/json; charset=utf-8','access-control-allow-origin':SYNC_ORIGIN,'vary':'Origin','cache-control':'no-store','retry-after':'30'}});
const q=String(url.searchParams.get('q')||'').trim().slice(0,220);const rawL=String(url.searchParams.get('lang')||'de').toLowerCase();const tl=(rawL==='ar'||rawL==='en')?rawL:'de';if(!q)return json({code:400,status:'BAD_REQUEST'},400);const cache=caches.default;const ck=new Request('https://hatoomi.internal/tts-v2/'+tl+'/'+encodeURIComponent(q),{method:'GET'});try{const hit=await cache.match(ck);if(hit)return hit;}catch(e){}try{const r=await fetchT('https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl='+tl+'&q='+encodeURIComponent(q),{headers:{'user-agent':'Mozilla/5.0 (Linux; Android 12) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Mobile Safari/537.36','referer':'https://translate.google.com/'}},null,15000);if(!r.ok)return json({code:502,status:'UPSTREAM_ERROR'},502);const buf=await r.arrayBuffer();if(!buf||buf.byteLength<300)return json({code:502,status:'UPSTREAM_ERROR'},502);const res=new Response(buf,{status:200,headers:{'content-type':'audio/mpeg','access-control-allow-origin':SYNC_ORIGIN,'vary':'Origin','cache-control':'private, max-age=3600'}});try{await cache.put(ck,res.clone());}catch(e){}return res;}catch(e){return json({code:502,status:'UPSTREAM_ERROR'},502);}}

if(path==='/api/matn/audio/tuh'||path.startsWith('/api/matn/audio/')){
 const id=path.split('/').pop();
 if(!/^[a-z0-9]+$/i.test(id))return json({code:400,status:'BAD_REQUEST'},400);
 const up=matnUpUrl(id);
 if(!up)return json({code:404,status:'NOT_FOUND'},404);
 const mimeFor=function(u,id){let ext='';try{const p=new URL(u).pathname;const m=p.match(/\.([a-z0-9]{2,5})$/i);if(m)ext=m[1].toLowerCase();}catch(e){}if(!ext)ext='mp3';if(ext==='mp3')return 'audio/mpeg';if(ext==='m4a'||ext==='mp4')return 'audio/mp4';if(ext==='ogg'||ext==='oga')return 'audio/ogg';if(ext==='wav')return 'audio/wav';if(ext==='aac')return 'audio/aac';if(ext==='flac')return 'audio/flac';return 'audio/mpeg';};
 const CT=mimeFor(up,id);
 const cache=caches.default;
 const cacheKey=new Request('https://hatoomi.internal/matn-audio-v2/'+id,{method:'GET'});
 const range=request.headers.get('range');
 try{
  if(!range){
   let hit=null; try{hit=await cache.match(cacheKey);}catch(e){}
   if(hit)return hit;
   const r=await fetchT(up,{headers:{'user-agent':'Mozilla/5.0 (Linux; Android 12) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Mobile Safari/537.36'}},25000);
   if(!r.ok)return json({code:r.status===404?404:502,status:r.status===404?'NOT_FOUND':'UPSTREAM_ERROR'},r.status===404?404:502);
   const h={'content-type':CT,'accept-ranges':'bytes','access-control-allow-origin':'*','cache-control':'public, max-age=2592000'};
   try{const buf=await r.arrayBuffer(); const full=new Response(buf,{status:200,headers:Object.assign({},h,{'content-length':String(buf.byteLength)})}); try{await cache.put(cacheKey,full.clone());}catch(e){} return full;}catch(e){}
   return new Response(r.body,{status:200,headers:h});
  }
  const r=await fetchT(up,{headers:{'user-agent':'Mozilla/5.0 (Linux; Android 12) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Mobile Safari/537.36','range':range}},25000);
  const h={'content-type':CT,'accept-ranges':'bytes','access-control-allow-origin':'*','cache-control':'public, max-age=2592000'};
  if(r.status===206){ const cr=r.headers.get('content-range'); const cl=r.headers.get('content-length'); if(cr)h['content-range']=cr; if(cl)h['content-length']=cl; }
  return new Response(r.body,{status:r.status,headers:h});
 }catch(e){return json({code:502,status:'UPSTREAM_ERROR'},502);}
}
if(path==='/api/matn/check'){
 const ids=String(url.searchParams.get('ids')||'').split(',').map(s=>s.trim()).filter(Boolean).slice(0,40);
 const out=[];
 for(const id of ids){
  const up=matnUpUrl(id);
  if(!up){ out.push({id,ok:false,status:0}); continue; }
  try{ const r=await fetchT(up,{headers:{'range':'bytes=0-255','user-agent':'Mozilla/5.0'}},12000); let n=0; try{ const b=await r.arrayBuffer(); n=b.byteLength; }catch(e){} out.push({id,ok:(r.status===206||r.status===200)&&n>100,status:r.status,bytes:n}); }catch(e){ out.push({id,ok:false,status:-1}); }
 }
 return json({code:200,status:'OK',checked:out.length,results:out},200,60);
}
if(path==='/api/de')return serveGzJson('de.json.gz',86400);
if(path==='/api/data')return serveGzJson('data.json.gz',86400);
if(path.startsWith('/api/mk3d/')){const a=MK3D_ROUTES[path];if(!a)return json({code:404,status:'NOT_FOUND'},404);return serveAsset(a,'image/webp',31536000);}
if(path.startsWith('/api/quran/surahp/')){const s=path.split('/').pop();if(!/^\d{1,3}$/.test(s)||+s<1||+s>114)return json({code:400,status:'BAD_REQUEST'},400);try{const r=await fetchT(`${QURAN_API}/ayah/${s}:1/quran-uthmani`,null,10000);const j=await r.json();const page=j&&j.data&&j.data.page;if(!page)return json({code:404,status:'NOT_FOUND'},404);return json({code:200,status:'OK',surah:+s,page});}catch(e){return json({code:502,status:'UPSTREAM_ERROR'},502);}}
if(path==='/api/site-index'){
  const __on = await siteIndexable(env, true);
  if(method==='GET') return json({code:200,status:'OK',indexable:__on},200,0);
  if(method==='POST'){
    /* كتابة تحتاج هيدر مخصص => preflight، فمتصفح موقع تاني ما يقدرش يقلبها */
    if(request.headers.get('x-hatoomi-site')!=='1') return json({code:403,status:'FORBIDDEN'},403,0);
    let body={}; try{ body=await request.json(); }catch(e){ return json({code:400,status:'BAD_BODY'},400,0); }
    const __v = await siteSetIndexable(env, !!body.indexable);
    return json({code:200,status:'OK',indexable:__v},200,0);
  }
  return json({code:405,status:'METHOD_NOT_ALLOWED'},405,0);
}
if(path==='/api/version'){let __dv='';try{__dv=docVer((await getHtml()).html);}catch(e){}const __vr=json({code:200,status:'OK',version:'1.6.9',build:__dv||'v1.6.9',index:__dv||'',features:["v1.6.8-fonts-local","mushaf-madani-pages","tajweed-pages","text-mode","pwa-offline","chapters","german","research-module","pubmed-eutils","manhaj-v2","tajweed-curriculum","webauthn","offline-full","tafsir-editions","tashmi-rules","makharij-3d","voice-commands","de-overhaul","v0.9-28-matn-sheikh-audio","v0.9-29-one-quran-entry","v0.9-30-quran-hub","v0.9-32-design-lab","v0.9-33-german-trainer","v0.9-34-tajweed-audit-screen","v0.9-35-tashmi-verify","v0.9-35-tashmi-verify-screen","v0.9-36-design-lab-v2","v0.9-36-tajweed-content-science","v0.9-36-ahkam-ilmia","v0.9-37-tashmi-single-source","v0.9-37-tashmi-verify-nocache","v0.9-38-tashmi-word-index","v0.9-38-tashmi-hidden-reason","v0.9-38-ahkam-index-search","v0.9-38-ahkam-offline","v1.0.0-hotfix","v1.1.0-update-button","v1.1.0-design-lab-layout","v1.1.0-reciter-path","v1.1.0-cache-r2","v1.2.1-secretary","v1.2.1-sync-row-fix","v1.2.0-sync","v1.2.0-sync-client","v1.3.0-english-section","v1.3.0-german-b1b2","v1.3.0-desktop-layout","v1.3.0-design-samples","v1.3.0-sync-demo","v1.3.0-tajweed-audit-sync","v1.3.2-sync-fail-guard","v1.3.2-backup-exclude-sync","v1.3.2-sync-route","v1.3.3-backup-exclude-biokey","v1.3.3-changelog","v1.3.4-remove-deck-nutrition","v1.4.0-tokens-migrate","v1.4.0-desk-attr","v1.4.0-home-settings-tokens","v1.4.1-data-cleanup","v1.4.1-css-vars","v1.4.1-tools-clean","v1.5.0-pin-pbkdf2","v1.5.0-backup-exclude-pin-bio","v1.5.0-sync-durable","v1.5.0-update-wait-sw","v1.5.0-popstate-once","v1.5.0-internal-dialogs","v1.5.1-restore-english-deskprev","v1.5.1-import-exclude-priv","v1.5.1-design-card-desc","v1.6.0-desktop-layout","v1.6.0-adhkar","v1.6.0-english-exam","v1.6.0-german-games","v1.6.0-german-lessons","v1.6.0-design-labs","v1.6.0-makharij-3d","v1.6.2-sync-merge","v1.6.2-quran-search","v1.6.2-tajweed-fixes","v1.6.2-press-fix","sync-permanent-storage","v1.6.6-designs-abc","v1.6.9-cache-qv","v1.6.9-index-60s","v1.6.9-r50-signature","v1.6.9.84-lab-tool-options","v1.6.9.90-worker-v97-course","v1.6.9.94-makharij-r66","v1.6.9.105-tashmi-counter"]},200,0);__vr.headers.set('x-hatoomi-build',__dv||APP_VER);return __vr;}
if(path==='/api/quran/chapters'){const cache=caches.default;const ckey=new Request('https://hatoomi.internal/chapters-v1',{method:'GET'});try{const hit=await cache.match(ckey);if(hit)return hit;}catch(e){}try{const r=await fetchT('https://api.qurancdn.com/api/qdc/chapters?language=ar',null,10000);if(!r.ok)return json({code:502,status:'UPSTREAM_ERROR'},502);const t=await r.text();JSON.parse(t);const res=new Response(t,{status:200,headers:{'content-type':'application/json; charset=utf-8','access-control-allow-origin':'*','cache-control':'public, max-age=604800'}});try{await cache.put(ckey,res.clone());}catch(e){}return res;}catch(e){return json({code:502,status:'UPSTREAM_ERROR'},502);}}
if(path.startsWith('/api/quran/words/')){const p=path.split('/').pop();if(!/^\d{1,3}$/.test(p)||+p<1||+p>604)return json({code:400,status:'BAD_REQUEST'},400);const cache=caches.default;const ckey=new Request('https://hatoomi.internal/words-v1/'+p,{method:'GET'});try{const hit=await cache.match(ckey);if(hit)return hit;}catch(e){}try{const r=await fetchT(`${QDC_API}/verses/by_page/${p}?words=true&word_fields=text_uthmani&per_page=50`,null,10000);if(!r.ok)return json({code:502,status:'UPSTREAM_ERROR'},502);const j=await r.json();const verses=(j.verses||[]).map(v=>({k:v.verse_key,n:v.verse_number,s:+(String(v.verse_key||'').split(':')[0])||0,p:v.page_number||+p,w:(v.words||[]).map(w=>({p:w.position,t:w.text_uthmani||w.text||'',e:w.char_type_name==='end'?1:0}))}));const res=json({code:200,status:'OK',page:+p,verses},200,604800);try{await cache.put(ckey,res.clone());}catch(e){}return res;}catch(e){return json({code:502,status:'UPSTREAM_ERROR'},502);}}
if(path.startsWith('/api/quran/timings/')){const c=path.split('/').pop();const rid=url.searchParams.get('reciter')||'7';if(!/^\d{1,3}$/.test(c)||+c<1||+c>114)return json({code:400,status:'BAD_REQUEST'},400);if(!/^\d{1,3}$/.test(rid))return json({code:400,status:'BAD_REQUEST'},400);const cache=caches.default;const ckey=new Request('https://hatoomi.internal/timings-v1/'+rid+'/'+c,{method:'GET'});try{const hit=await cache.match(ckey);if(hit)return hit;}catch(e){}try{const r=await fetchT(`${QDC_API}/audio/reciters/${rid}/audio_files?chapter=${c}&segments=true`,null,10000);if(!r.ok)return json({code:502,status:'UPSTREAM_ERROR'},502);const j=await r.json();const out=sanitizeTimings(j);if(!out)return json({code:404,status:'NO_TIMINGS'},404);out.reciter=+rid;const res=json(out,200,604800);try{await cache.put(ckey,res.clone());}catch(e){}return res;}catch(e){return json({code:502,status:'UPSTREAM_ERROR'},502);}}
if(path.startsWith('/api/quran/pageimg/')){const n=path.split('/').pop();if(!/^\d{1,3}$/.test(n)||+n<1||+n>604)return json({code:400,status:'BAD_REQUEST'},400);const vRaw=url.searchParams.get('v')||'plain';const edM=/^ed:(warsh|qalon|douri|shubah)$/.exec(vRaw);const v=vRaw==='tajweed'?'tajweed':'plain';const th=url.searchParams.get('t')==='light'?'light':'dark';
if(edM){const ed=edM[1];const cache0=caches.default;const ck0=new Request('https://hatoomi.internal/pageimg/ed/'+ed+'/'+n,{method:'GET'});try{const hit=await cache0.match(ck0);if(hit)return hit;}catch(e){}const pad=('00'+n).slice(-3);const srcs=['https://cdn.quran.ws/svg/pages/v1.1.1/'+ed+'-kfqc/'+pad+'.svg','https://raw.githubusercontent.com/quran-ws/quran-svg/main/mushafs/'+ed+'/kfqc/svg/'+pad+'.svg','https://cdn.jsdelivr.net/gh/quran-ws/quran-svg@main/mushafs/'+ed+'/kfqc/svg/'+pad+'.svg'];const pick0=await Promise.any(srcs.map(su=>fetchT(su,null,6500).then(async r0=>{if(!r0.ok)throw new Error('http '+r0.status);const body=await r0.arrayBuffer();if(!(body.byteLength>200))throw new Error('small');return {body};}))).catch(()=>null);if(pick0){const res0=new Response(pick0.body,{status:200,headers:{'content-type':'image/svg+xml; charset=utf-8','access-control-allow-origin':'*','cache-control':'public, max-age=31536000, immutable'}});try{await cache0.put(ck0,res0.clone());}catch(e){}return res0;}return json({code:502,status:'UPSTREAM_ERROR'},502);}const repo=v==='tajweed'?'mushaf-tajweed-cdn':'mushaf-madani-cdn';const cache=caches.default;const ckey=new Request('https://hatoomi.internal/pageimg/'+v+'/'+th+'/'+n+'.png',{method:'GET'});try{const hit=await cache.match(ckey);if(hit)return hit;}catch(e){}const sources=['https://cdn.jsdelivr.net/gh/SakinaDevGroup/'+repo+'@main/'+th+'/p'+n+'.png','https://fastly.jsdelivr.net/gh/SakinaDevGroup/'+repo+'@main/'+th+'/p'+n+'.png','https://gcore.jsdelivr.net/gh/SakinaDevGroup/'+repo+'@main/'+th+'/p'+n+'.png','https://raw.githubusercontent.com/SakinaDevGroup/'+repo+'/main/'+th+'/p'+n+'.png'];const pick=await Promise.any(sources.map(src=>fetchT(src,null,6500).then(async r=>{if(!r.ok)throw new Error('http '+r.status);const body=await r.arrayBuffer();if(!(body.byteLength>500))throw new Error('small');return {body,src};}))).catch(e=>null);if(pick){const res=new Response(pick.body,{status:200,headers:{'content-type':'image/png','access-control-allow-origin':'*','cache-control':'public, max-age=31536000, immutable','x-hatoomi-src':pick.src.indexOf('jsdelivr')>=0?'jsdelivr':'github'}});try{await cache.put(ckey,res.clone());}catch(e){}return res;}return json({code:502,status:'UPSTREAM_ERROR',message:'image failed'},502);}
if(path==='/api/offline/quran'){const cache=caches.default;const ckey=new Request('https://hatoomi.internal/offline-quran-v1',{method:'GET'});try{const hit=await cache.match(ckey);if(hit)return hit;}catch(e){}try{const r=await fetchT('https://api.alquran.cloud/v1/quran/quran-uthmani',null,30000);if(!r.ok)return json({code:502,status:'UPSTREAM_ERROR'},502);const body=await r.arrayBuffer();const res=new Response(body,{status:200,headers:{'content-type':'application/json; charset=utf-8','access-control-allow-origin':'*','cache-control':'public, max-age=86400'}});try{await cache.put(ckey,res.clone());}catch(e){}return res;}catch(e){return json({code:502,status:'UPSTREAM_ERROR'},502);}}
if(path.startsWith('/api/quran/page/')){const n=path.split('/').pop();if(!/^\d{1,3}$/.test(n)||+n<1||+n>604)return json({code:400,status:'BAD_REQUEST'},400);const ed=url.searchParams.get('tajweed')?'quran-tajweed':'quran-uthmani';const cache=caches.default;const ckey=new Request('https://hatoomi.internal/page-v1/'+ed+'/'+n,{method:'GET'});try{const hit=await cache.match(ckey);if(hit)return hit;}catch(e){}try{const r=await fetchT(`${QURAN_API}/page/${n}/${ed}`,null,10000);const t=await r.text();const res=new Response(t,{status:r.status,headers:{'content-type':'application/json; charset=utf-8','access-control-allow-origin':'*','cache-control':'public, max-age=86400'}});if(r.ok){try{await cache.put(ckey,res.clone());}catch(e){}}return res;}catch(e){return json({code:502,status:'UPSTREAM_ERROR'},502);}}
if(path.startsWith('/api/quran/ayahpage/')){const parts=path.split('/');const s=parts[4],a=parts[5];if(!/^\d{1,3}$/.test(s)||!/^\d{1,3}$/.test(a))return json({code:400,status:'BAD_REQUEST'},400);const cache=caches.default;const ckey=new Request('https://hatoomi.internal/ayahpage/'+s+'/'+a,{method:'GET'});try{const hit=await cache.match(ckey);if(hit)return hit;}catch(e){}try{const r=await fetchT(`${QURAN_API}/ayah/${s}:${a}/quran-uthmani`,null,12000);if(!r.ok)return json({code:r.status===404?404:502,status:r.status===404?'NOT_FOUND':'UPSTREAM_ERROR'},r.status===404?404:502);const j=await r.json();const pg=j&&j.data&&j.data.page;if(!pg)return json({code:404,status:'NOT_FOUND'},404);const res=json({code:200,status:'OK',page:pg,surah:+s,ayah:+a},200,86400);try{await cache.put(ckey,res.clone());}catch(e){}return res;}catch(e){return json({code:502,status:'UPSTREAM_ERROR'},502);}}
if(path.startsWith('/api/quran/tafsir/')){const parts=path.split('/');const s=parts[4],a=parts[5];if(!/^\d{1,3}$/.test(s)||!/^\d{1,3}$/.test(a))return json({code:400,status:'BAD_REQUEST'},400);let ed=url.searchParams.get('ed')||'ar.muyassar';const retry=url.searchParams.get('r')==='1';const cache=caches.default;
const qcM=/^qc:(\d{1,4})$/.exec(ed),trM=/^tr:(\d{1,4})$/.exec(ed);
if(qcM||trM){const id=parseInt((qcM||trM)[1],10);const ckq=new Request('https://hatoomi.internal/taf-qc-v1/'+(qcM?'q':'t')+'/'+id+'/'+s+'/'+a,{method:'GET'});if(!retry){try{const hit=await cache.match(ckq);if(hit)return hit;}catch(e){}}
const out=(qcM?await qcTafsirDo(id,s,a):await qcTransDo(id,s,a));if(out.status===200){const body=JSON.stringify({code:200,status:'OK',edition:ed,data:{text:out.text,surah:+s,ayah:+a}});const res=new Response(body,{status:200,headers:{'content-type':'application/json; charset=utf-8','access-control-allow-origin':'*','cache-control':'public, max-age=604800'}});try{await cache.put(ckq,res.clone());}catch(e){}return res;}return json({code:out.status===404?404:502,status:out.status===404?'NOT_FOUND':'UPSTREAM_ERROR'},out.status===404?404:502);}
if(!/^ar\.(muyassar|jalalayn|qurtubi|baghawi|waseet|miqbas|ibnkathir|saddi|tabari)$/.test(ed))ed='ar.muyassar';
const ckey=new Request('https://hatoomi.internal/tafsir-v3/'+ed+'/'+s+'/'+a,{method:'GET'});if(!retry){try{const hit=await cache.match(ckey);if(hit)return hit;}catch(e){}}
const NEW_EDS={'ar.ibnkathir':'ar-tafsir-ibn-kathir','ar.saddi':'ar-tafseer-al-saddi','ar.tabari':'ar-tafsir-al-tabari'};
const isNew=!!NEW_EDS[ed];
if(isNew){const slug=NEW_EDS[ed];const srcs=['https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@v1.2.3/tafsir/'+slug+'/'+s+'/'+a+'.json','https://raw.githubusercontent.com/spa5k/tafsir_api/main/tafsir/'+slug+'/'+s+'/'+a+'.json','https://cdn.statically.io/gh/spa5k/tafsir_api/main/tafsir/'+slug+'/'+s+'/'+a+'.json'];let saw404=false;for(const su of srcs){try{const r=await fetchT(su,null,15000);if(r.status===404){saw404=true;continue;}if(!r.ok)continue;const j=await r.json();if(j&&j.text&&String(j.text).trim().length>0){const body=JSON.stringify({code:200,status:'OK',edition:ed,source:'spa5k/tafsir_api (QUL/quran.com)',data:{text:String(j.text),surah:+s,ayah:+a}});const res=new Response(body,{status:200,headers:{'content-type':'application/json; charset=utf-8','access-control-allow-origin':'*','cache-control':'public, max-age=604800'}});try{await cache.put(ckey,res.clone());}catch(err){}return res;}}catch(err){}}
if(saw404)return json({code:404,status:'NO_TAFSIR'},404);
if(!retry)return json({code:502,status:'UPSTREAM_ERROR'},502);
try{const r=await fetchT(`${QURAN_API}/ayah/${s}:${a}/ar.muyassar`,null,15000);const t=await r.text();let j=null;try{j=JSON.parse(t);}catch(err){}if(r.ok&&j&&j.code===200&&j.data&&j.data.text){return new Response(t,{status:200,headers:{'content-type':'application/json; charset=utf-8','access-control-allow-origin':'*','cache-control':'no-store'}});}}catch(err){}
return json({code:502,status:'UPSTREAM_ERROR'},502);}
{const eds=(retry&&ed!=='ar.muyassar')?[ed,'ar.muyassar']:[ed];for(const e2 of eds){try{const r=await fetchT(`${QURAN_API}/ayah/${s}:${a}/${e2}`,null,15000);const t=await r.text();let j=null;try{j=JSON.parse(t);}catch(err){}if(r.ok&&j&&j.code===200&&j.data&&j.data.text){const res=new Response(t,{status:200,headers:{'content-type':'application/json; charset=utf-8','access-control-allow-origin':'*','cache-control':'public, max-age=86400'}});try{await cache.put(ckey,res.clone());}catch(err){}return res;}}catch(err){}}return json({code:502,status:'UPSTREAM_ERROR'},502);}}
if(path.startsWith('/api/quran/audio/')){const n=path.split('/').pop();if(!/^\d{1,4}$/.test(n))return json({code:400,status:'BAD_REQUEST'},400);const rec=url.searchParams.get('reciter')||'ar.alafasy';if(!RECITER_RE.test(rec))return json({code:400,status:'BAD_REQUEST'},400);try{const r=await fetchT(`${QURAN_API}/ayah/${n}/${rec}`,null,10000);const j=await r.json();const audio=j&&j.data&&j.data.audio;if(!audio)return json({code:404,status:'NO_AUDIO'},404);return Response.redirect(audio,302);}catch(e){return json({code:502,status:'UPSTREAM_ERROR'},502);}}
if(path==='/api/pubmed/search'){const q=(url.searchParams.get('q')||'').trim();if(!q||q.length>300)return json({code:400,status:'BAD_REQUEST',message:'bad query'},400);let year=(url.searchParams.get('year')||'').replace(/\D/g,'').slice(0,4);if(year&&(+year<1900||+year>2100))year='';const type=url.searchParams.get('type')||'';const sort=url.searchParams.get('sort')==='pub_date'?'pub_date':'relevance';let retmax=parseInt(url.searchParams.get('retmax')||'20',10);if(!isFinite(retmax))retmax=20;retmax=Math.max(5,Math.min(30,retmax));const cache=caches.default;const ckey=new Request('https://hatoomi.internal/pubmed-v2/search?'+new URLSearchParams({q,year,type,sort,retmax:String(retmax)}).toString(),{method:'GET'});try{const hit=await cache.match(ckey);if(hit)return hit;}catch(e){}try{let out;try{out=await pubmedSearchDo(q,year,type,sort,retmax);}catch(e1){out=await europePmcFallback(q,year,sort,retmax);}const res=json(out,200,1800);try{await cache.put(ckey,res.clone());}catch(e){}return res;}catch(e){return json({code:502,status:'UPSTREAM_ERROR'},502);}}
if(path.startsWith('/api/pubmed/abstract/')){const part=path.split('/').pop();const pmid=String(part||'').replace(/\D/g,'').slice(0,9);if(!pmid)return json({code:400,status:'BAD_REQUEST'},400);const cache=caches.default;const ckey=new Request('https://hatoomi.internal/pubmed-v2/abstract/'+pmid,{method:'GET'});try{const hit=await cache.match(ckey);if(hit)return hit;}catch(e){}try{const rec=await pubmedAbstractDo(pmid);if(!rec.title)return json({code:404,status:'NOT_FOUND'},404);const res=json({code:200,status:'OK',result:rec},200,86400);try{await cache.put(ckey,res.clone());}catch(e){}return res;}catch(e){return json({code:502,status:'UPSTREAM_ERROR'},502);}}

if(path.startsWith('/api/quran/ayah/')){const parts=path.split('/');const s=parts[4],a=parts[5];if(!/^\d{1,3}$/.test(s)||!/^\d{1,3}$/.test(a))return json({code:400,status:'BAD_REQUEST'},400);const cache=caches.default;const ckey=new Request('https://hatoomi.internal/ayah-v1/'+s+'/'+a,{method:'GET'});try{const hit=await cache.match(ckey);if(hit)return hit;}catch(e){}try{const r=await fetchT('https://api.alquran.cloud/v1/ayah/'+s+':'+a+'/quran-uthmani',null,12000);if(!r.ok)return json({code:r.status===404?404:502,status:r.status===404?'NOT_FOUND':'UPSTREAM_ERROR'},r.status===404?404:502);const j=await r.json();const d=j&&j.data;if(!d||!d.text)return json({code:404,status:'NOT_FOUND'},404);const body=JSON.stringify({code:200,status:'OK',data:{text:String(d.text).replace(/^\uFEFF/,''),surah:+s,ayah:+a,page:d.page||1}});const res=new Response(body,{status:200,headers:{'content-type':'application/json; charset=utf-8','access-control-allow-origin':'*','cache-control':'public, max-age=604800'}});try{await cache.put(ckey,res.clone());}catch(e){}return res;}catch(e){return json({code:502,status:'UPSTREAM_ERROR'},502);}}
if(path==='/api/quran/resources'){const cache=caches.default;const ckey=new Request('https://hatoomi.internal/qres-v1',{method:'GET'});try{const hit=await cache.match(ckey);if(hit)return hit;}catch(e){}try{const rr=await Promise.all([fetchT('https://api.quran.com/api/v4/resources/tafsirs',null,12000),fetchT('https://api.quran.com/api/v4/resources/translations',null,12000)]);if(!rr[1].ok)return json({code:502,status:'UPSTREAM_ERROR'},502);const j2=await rr[1].json();let j1={tafsirs:[]};try{j1=await rr[0].json();}catch(e){}const tafsirs=((j1&&j1.tafsirs)||[]).map(x=>({id:x.id,name:x.name,author:x.author_name,language_name:x.language_name,slug:x.slug}));const translations=((j2&&j2.translations)||[]).map(x=>({id:x.id,name:x.name,author:x.author_name,language_name:x.language_name,slug:x.slug}));const res=json({code:200,status:'OK',tafsirs,translations},200,604800);try{await cache.put(ckey,res.clone());}catch(e){}return res;}catch(e){return json({code:502,status:'UPSTREAM_ERROR'},502);}}
/* v108 (1.6.9.217): جمع مخالفات CSP قبل التفعيل */
async function cspIndexRead(c){
  const ck=new Request('https://hatoomi.internal/csp/index',{method:'GET'});
  try{ const hit=await c.match(ck); if(hit) return await hit.json(); }catch(e){}
  return [];
}
async function cspIndexWrite(c,idx){
  const ck=new Request('https://hatoomi.internal/csp/index',{method:'GET'});
  try{ await c.put(ck,new Response(JSON.stringify(idx.slice(0,60)),{headers:{'content-type':'application/json','cache-control':'public, max-age=2592000'}})); }catch(e){}
}
async function cspReport(request){
  const c=caches.default;
  let body='';
  try{ body=await request.text(); }catch(e){}
  let rep=null;
  try{ const j=JSON.parse(body); rep=Array.isArray(j)?j[0]:(j['csp-report']||j); }catch(e){}
  const dir=String((rep&&(rep['violated-directive']||rep['effective-directive']))||'unknown').slice(0,90);
  const blocked=String((rep&&(rep['blocked-uri']||rep['blockedURL']))||'').slice(0,180);
  const doc=String((rep&&(rep['document-uri']||rep['documentURL']))||'').slice(0,180);
  const slug=(dir+'|'+blocked).replace(/[^a-zA-Z0-9|.:/_-]/g,'_').slice(0,110);
  const key='csp/r/'+slug;
  const ck=new Request('https://hatoomi.internal/'+key,{method:'GET'});
  let cur={n:0,dir,blocked,doc,first:Date.now()};
  try{ const hit=await c.match(ck); if(hit) cur=await hit.json(); }catch(e){}
  cur.n=(cur.n||0)+1; cur.last=Date.now(); cur.doc=doc;
  try{ await c.put(ck,new Response(JSON.stringify(cur),{headers:{'content-type':'application/json','cache-control':'public, max-age=2592000'}})); }catch(e){}
  try{ const idx=await cspIndexRead(c); if(idx.indexOf(key)<0){ idx.push(key); await cspIndexWrite(c,idx); } }catch(e){}
  return new Response(null,{status:204,headers:{'access-control-allow-origin':'*'}});
}
async function cspList(){
  const c=caches.default; const idx=await cspIndexRead(c); const out=[];
  for(const k of idx.slice(0,50)){
    try{ const hit=await c.match(new Request('https://hatoomi.internal/'+k,{method:'GET'})); if(hit) out.push(await hit.json()); }catch(e){}
  }
  out.sort(function(a,b){ return (b.n||0)-(a.n||0); });
  return json({code:200,status:'OK',count:out.length,reports:out.slice(0,25)},200,0);
}
if(path==='/api/csp-report'){
  if(request.method==='POST') return cspReport(request);
  return cspList();
}
if(path.indexOf('/api/ctl')===0)return ctlApi(request,env,url,path);
if(path==='/api/jobs'||path.indexOf('/api/jobs/')===0)return jobAppApi(request,env,url);
if(path.startsWith('/api/'))return json({code:404,status:'NOT_FOUND'},404);
if(path.indexOf('.')>=0)return new Response('not found',{status:404,headers:{'content-type':'text/plain; charset=utf-8'}});
return new Response('<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><title>404 — حتومي</title><body style="background:#07130f;color:#eaf2ed;font-family:system-ui,Tahoma,sans-serif;text-align:center;padding:60px 22px"><div style="font-size:22px;font-weight:700;color:#e2b866">حتومي</div><p>الصفحة غير موجودة</p><p><a href="/" style="color:#31c79a">العودة للتطبيق</a></p></body></html>',{status:404,headers:{'content-type':'text/html; charset=utf-8','cache-control':'no-cache'}});
}};

/* v1.6.8-r13 (worker v88): security headers on every response.
   CSP allows the app's inline scripts/styles and same-origin iframes (the design lab is embedded in the home app). */
const SEC_HEADERS = {
  'strict-transport-security':'max-age=31536000; includeSubDomains',
  'x-content-type-options':'nosniff',
  'x-frame-options':'SAMEORIGIN',
  'referrer-policy':'strict-origin-when-cross-origin',
  'permissions-policy':'camera=(), payment=(), usb=()',
  'content-security-policy':"default-src 'self'; script-src 'self' 'unsafe-inline' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://cdn.jsdelivr.net https://raw.githubusercontent.com https://audio.qurancdn.com; font-src 'self' data: https://cdn.jsdelivr.net; media-src 'self' data: blob: https://cdn.jsdelivr.net https://raw.githubusercontent.com https://audio.qurancdn.com https://download.quranicaudio.com; connect-src 'self' data: https://audio.qurancdn.com https://api.alquran.cloud https://api.quran.com https://cdn.jsdelivr.net https://raw.githubusercontent.com https://router.project-osrm.org https://eutils.ncbi.nlm.nih.gov https://www.ebi.ac.uk http://*:8765; worker-src 'self' blob:; frame-src 'self' blob:; frame-ancestors 'self'; base-uri 'self'; form-action 'self'; object-src 'none'; report-uri /api/csp-report" /* 1.6.9.260: شُدّت — بلا unsafe-eval، ومضيفين محددين، وobject-src none */,
  /* v102 (1.6.9.205): سياسة مشدّدة بوضع Report-Only أولًا — بلا unsafe-eval، وconnect-src/img/media على قائمة مضيفين محددة */
  'content-security-policy-report-only':"default-src 'self'; script-src 'self' 'unsafe-inline' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://cdn.jsdelivr.net https://raw.githubusercontent.com https://audio.qurancdn.com; font-src 'self' data: https://cdn.jsdelivr.net; media-src 'self' data: blob: https://cdn.jsdelivr.net https://raw.githubusercontent.com https://audio.qurancdn.com https://download.quranicaudio.com; connect-src 'self' https://audio.qurancdn.com https://api.alquran.cloud https://api.quran.com https://cdn.jsdelivr.net https://raw.githubusercontent.com https://router.project-osrm.org https://eutils.ncbi.nlm.nih.gov https://www.ebi.ac.uk http://*:8765; worker-src 'self' blob:; frame-src 'self' blob:; frame-ancestors 'self'; base-uri 'self'; form-action 'self'; object-src 'none'; report-uri /api/csp-report"
};
export default {
  async fetch(request, env){
    const res = await __worker.fetch(request, env);
    try{
      const out = new Response(res.body, res);
      for (const k in SEC_HEADERS) out.headers.set(k, SEC_HEADERS[k]);
      /* 1.6.9.353: noindex افتراضيًا — المفتاح في إعدادات التطبيق يكتب كوكي hm_index=1 فيتخطاه الرد */
      const __ct = String(out.headers.get('content-type')||'');
      if(__ct.indexOf('text/html')===0){
        const __on = await siteIndexable(env);
        if(!__on){
          out.headers.set('x-robots-tag','noindex');
        } else {
          /* مفتوح: نشيل وسم noindex من المستند نفسه كمان */
          try{
            const __h = await out.clone().text();
            const __h2 = __h.replace(/<meta\s+name=["']robots["'][^>]*>\s*/i,'');
            if(__h2 !== __h){
              const __nh = new Headers(out.headers); __nh.delete('content-length');
              return new Response(__h2,{status:out.status,headers:__nh});
            }
          }catch(e){}
        }
      }
      return out;
    }catch(e){ return res; }
  }
};
