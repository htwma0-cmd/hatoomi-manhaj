/* offline glyph outlining: rasterize -> trace contours -> simplify -> path */
function traceMask(mask,W,H,eps){
  const idx=(x,y)=>y*W+x;
  const edges=new Map(); const key=(x,y)=>x+','+y;
  const add=(x1,y1,x2,y2)=>{const k=key(x1,y1); let a=edges.get(k); if(!a){a=[];edges.set(k,a);} a.push([x2,y2]);};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    if(!mask[idx(x,y)])continue;
    const up=y>0&&mask[idx(x,y-1)], rt=x<W-1&&mask[idx(x+1,y)], dn=y<H-1&&mask[idx(x,y+1)], lf=x>0&&mask[idx(x-1,y)];
    if(!up)add(x,y,x+1,y);
    if(!rt)add(x+1,y,x+1,y+1);
    if(!dn)add(x+1,y+1,x,y+1);
    if(!lf)add(x,y+1,x,y);
  }
  const used=new Set(); const loops=[];
  const ekey=(x1,y1,x2,y2)=>x1+','+y1+'>'+x2+','+y2;
  for(const [k,list] of edges){
    for(const tgt of list){
      const [sx,sy]=k.split(',').map(Number); const [ex,ey]=tgt;
      if(used.has(ekey(sx,sy,ex,ey)))continue;
      const loop=[[sx,sy]]; let cx=ex,cy=ey,px=sx,py=sy;
      used.add(ekey(sx,sy,ex,ey));
      let guard=0;
      while((cx!==sx||cy!==sy)&&guard++<400000){
        loop.push([cx,cy]);
        const cand=edges.get(key(cx,cy));
        if(!cand)break;
        let next=null;
        for(const c of cand){ if(!used.has(ekey(cx,cy,c[0],c[1]))){ next=c; break; } }
        if(!next)break;
        used.add(ekey(cx,cy,next[0],next[1]));
        px=cx;py=cy; cx=next[0]; cy=next[1];
      }
      if(loop.length>2)loops.push(loop);
    }
  }
  return loops.map(l=>dp(l,eps));
}
function dp(pts,eps){
  if(pts.length<3)return pts;
  const keep=new Uint8Array(pts.length); keep[0]=1; keep[pts.length-1]=1;
  const st=[[0,pts.length-1]];
  while(st.length){
    const [a,b]=st.pop(); let md=0,mi=-1;
    const [ax,ay]=pts[a],[bx,by]=pts[b];
    const dx=bx-ax,dy=by-ay,len=Math.hypot(dx,dy)||1;
    for(let i=a+1;i<b;i++){
      const [px,py]=pts[i];
      const d=Math.abs(dy*px-dx*py+bx*ay-by*ax)/len;
      if(d>md){md=d;mi=i;}
    }
    if(md>eps&&mi>0){keep[mi]=1;st.push([a,mi]);st.push([mi,b]);}
  }
  const out=[];for(let i=0;i<pts.length;i++)if(keep[i])out.push(pts[i]);
  return out;
}
function loopsToPath(loops,scale,ox,oy){
  let d='';
  for(const l of loops){
    if(l.length<3)continue;
    d+='M'+r3(l[0][0]*scale+ox)+' '+r3(l[0][1]*scale+oy);
    for(let i=1;i<l.length;i++)d+='L'+r3(l[i][0]*scale+ox)+' '+r3(l[i][1]*scale+oy);
    d+='Z';
  }
  return d;
}
function r3(n){return Math.round(n*1000)/1000;}
