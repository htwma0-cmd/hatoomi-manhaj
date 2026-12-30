// node tools/release-manifest.mjs <commit of the live copy>: lists the changed files in src with the digest that must be live now and the new one
import { execFileSync } from 'node:child_process'; import { createHash } from 'node:crypto'; import fs from 'node:fs';
const base=process.argv[2], sha=b=>createHash('sha256').update(b).digest('hex'), git=(...a)=>execFileSync('git',a,{maxBuffer:1<<28});
const names=git('diff','--name-only',base,'HEAD','--','src').toString().trim().split('\n').map(x=>x.slice(4)).filter(x=>x!=='index.html'); names.push('index.html');
const build=/hash: '(r\d+)'/.exec(fs.readFileSync('src/index.html','utf8'))[1];
const old=new Set(git('ls-tree','-r','--name-only',base,'src').toString().trim().split('\n').map(x=>x.slice(4)));
// the labs' own parts are written into their pages by labs-sync, so they are not files of the site
const files=names.filter(n=>!/^worker\.|\.test\.mjs$|\//.test(n)&&!/^design-lab-[\w-]+\.(js|css)$/.test(n)).map(n=>({ name:n, was:old.has(n)?sha(git('show',`${base}:src/${n}`)):'', now:sha(git('show',`HEAD:src/${n}`)) }));
// a service worker that does not parse is refused by every browser, and then nothing works offline and no update is offered
execFileSync(process.execPath,['--check','src/sw.js'],{stdio:'inherit'});
fs.mkdirSync('release',{recursive:true}); fs.writeFileSync('release/manifest.json',JSON.stringify({ tag:'v1.6.9', build, live:'https://hatoomi.htwma0.workers.dev', files },null,1)+'\n'); console.log(build,files.length);