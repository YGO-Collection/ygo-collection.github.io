// Kostenlose Foto-Erkennung: Bild aufbereiten, in Kacheln lesen, Set-Codes und Passcodes abgleichen.
(function(G){
'use strict';
// OCR-Verwechslungen: welche Ziffern ein gelesenes Zeichen sein kann
const DIGS={O:'0',Q:'0',D:'0',U:'0',C:'0',I:'1',L:'14',T:'17',J:'1','|':'1','!':'1',S:'5',B:'8',Z:'2',G:'6',A:'4',H:'4',Y:'4',E:'8','?':'27',F:'7'};
const PRE={O:'O0',0:'0O',I:'I1',1:'1I',S:'S5',5:'5S',B:'B8',8:'8B',Z:'Z2',2:'2Z',G:'G6',6:'6G'};

// Graustufen, Hintergrund abziehen (dunkle Schrift wird schwarz auf weiß), Kontrast strecken
function normalize(rgba,w,h,r,pc=.99){
  const n=w*h,g=new Float32Array(n);
  for(let i=0,j=0;i<n;i++,j+=4)g[i]=.299*rgba[j]+.587*rgba[j+1]+.114*rgba[j+2];
  // Box-Blur über Integralbild (zweimal ≈ Gauß)
  const blur=src=>{const W=w+1,I=new Uint32Array(W*(h+1));
    for(let y=0;y<h;y++){let s=0;for(let x=0;x<w;x++){s+=src[y*w+x]|0;I[(y+1)*W+x+1]=I[y*W+x+1]+s}}
    const o=new Float32Array(n);
    for(let y=0;y<h;y++){const y0=Math.max(0,y-r),y1=Math.min(h,y+r+1);
      for(let x=0;x<w;x++){const x0=Math.max(0,x-r),x1=Math.min(w,x+r+1);
        o[y*w+x]=(I[y1*W+x1]-I[y0*W+x1]-I[y1*W+x0]+I[y0*W+x0])/((y1-y0)*(x1-x0))}}
    return o};
  const bg=blur(blur(g)),d=new Float32Array(n),hist=new Uint32Array(256);
  for(let i=0;i<n;i++){const v=Math.max(0,bg[i]-g[i]);d[i]=v;hist[Math.min(255,v|0)]++}
  let p=0,acc=0;const lim=n*pc;for(;p<255;p++){acc+=hist[p];if(acc>=lim)break}
  const f=255/Math.max(8,p),out=new Uint8ClampedArray(n*4);
  for(let i=0,j=0;i<n;i++,j+=4){const v=255-Math.min(255,d[i]*f);out[j]=out[j+1]=out[j+2]=v;out[j+3]=255}
  return out}

// Überlappende Kacheln (je ca. ein Drittel der langen Seite)
function tiles(w,h){
  const T=Math.round(Math.max(w,h)/3.1),step=Math.round(T*2/3),xs=[],ys=[],res=[];
  for(let x=0;;x+=step){if(x+T>=w){xs.push(Math.max(0,w-T));break}xs.push(x)}
  for(let y=0;;y+=step){if(y+T>=h){ys.push(Math.max(0,h-T));break}ys.push(y)}
  for(const y of [...new Set(ys)])for(const x of [...new Set(xs)])res.push({x,y,w:Math.min(T,w-x),h:Math.min(T,h-y)});
  return res}

function variants(s,map){let out=[''];for(const c of s){const a=map[c]||c;const nx=[];for(const o of out)for(const k of a)nx.push(o+k);out=nx;if(out.length>64)return []}return out}

const nrm=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/ß/g,'SS').replace(/[^A-Z0-9]/g,'');
const tri=t=>{const o=new Set();for(let i=0;i+3<=t.length;i++)o.add(t.slice(i,i+3));return o};
function lev(a,b){const d=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let p=d[0];d[0]=i;for(let j=1;j<=b.length;j++){const t=d[j];d[j]=Math.min(d[j]+1,d[j-1]+1,p+(a[i-1]===b[j-1]?0:1));p=t}}return d[b.length]}
function matcher(PRINTS,cardOk,normCode,NAMES){
  const idx=new Map(),pre=new Set();
  // Kartennamen-Index (EN + DE) über Buchstaben-Dreiergruppen
  const NL=[],TI=new Map();
  for(const [id,...ns] of NAMES||[])for(const n of ns){const t=nrm(n||'');if(t.length<4)continue;const k=NL.length;const g=tri(t);NL.push([id,t,g.size]);for(const x of g){let l=TI.get(x);if(!l)TI.set(x,l=[]);l.push(k)}}
  function names(line){
    if(/[“”"„\[\]]/.test(line))return null;// Zitate im Effekttext und Typzeilen auslassen
    const t=nrm(line);if(t.length<6||t.length>70)return null;
    const up=(line.match(/[A-ZÄÖÜ]/g)||[]).length,lo=(line.match(/[a-zäöüß]/g)||[]).length;if(up<lo*2)return null;// Kartennamen stehen in Großbuchstaben (Kapitälchen)
    const g=tri(t),cnt=new Map();for(const x of g){const l=TI.get(x);if(l&&l.length<3000)for(const k of l)cnt.set(k,(cnt.get(k)||0)+1)}
    let best=null,bs=0;for(const [k,c] of cnt){const sc=2*c/(g.size+NL[k][2]);if(sc>bs){bs=sc;best=k}}
    return bs>=(NL[best][1].length<10?.85:.74)?{id:NL[best][0],score:bs}:null}
  function raw(line){const out=[];for(const m of line.toUpperCase().matchAll(/([A-Z0-9]{3,4})\s?[-–—~=_.:]?\s?([A-Z0-9?]{3,6})(?![A-Z0-9])/g))out.push({pre:m[1],num:m[2]});return out}
  for(const id in PRINTS)for(const r of PRINTS[id]){const k=normCode(r[0]);if(!idx.has(k))idx.set(k,[]);idx.get(k).push([+id,r]);pre.add(k.split('-')[0])}
  // Set-Codes in einer Zeile finden: [{opts:[Codes, wahrscheinlichster zuerst], exact}]
  function codes(line){
    const out=[],t=line.toUpperCase();
    const re=/([A-Z0-9]{2,4}[A-Z0-9])(\s?[-–—~=_.:]\s?|\s)?([A-Z]{0,2})([A-Z0-9?|!]{3})(?![A-Z0-9])/g;let m;
    while((m=re.exec(t))){
      const dash=/[-–—~=_.:]/.test(m[2]||''),reg=/^(EN|DE|FR|IT|SP|PT|EU|AE|JP|KR)$/.test(m[3]);
      if(!dash&&!reg&&!/\d/.test(m[0]))continue;// normale Wörter auslassen
      const pres=variants(m[1],PRE).filter(p=>pre.has(p));if(!pres.length)continue;
      const raw=(m[3]+m[4]).slice(-3),nums=variants(raw,DIGS).filter(x=>/^\d{3}$/.test(x));
      const opts=[];for(const p of pres)for(const n of nums){const k=p+'-EN'+n,k2=p+'-'+n;if(idx.has(k))opts.push(k);else if(idx.has(k2))opts.push(k2)}
      const u=[...new Set(opts)];if(u.length)out.push({opts:u,exact:/^\d{3}$/.test(raw)||u.length===1});
    }
    return out}
  function passcodes(line){const out=[];for(const m of line.matchAll(/(?<!\d)(\d{7,8})(?!\d)/g)){const id=+m[1];if(cardOk(id))out.push(id)}return out}
  const idOf=code=>idx.get(code)[0][0];
  return {idx,codes,passcodes,idOf,names,raw,norm:normCode,prints:id=>PRINTS[id]||[]}}

// Treffer zusammenfassen: gleiche Stelle im Bild = gleiche Karte
function cluster(list,near){const cl=[];for(const h of list){const c=cl.find(c=>Math.abs(c.x-h.x)<near&&Math.abs(c.y-h.y)<near);if(c)c.h.push(h);else cl.push({x:h.x,y:h.y,h:[h]})}return cl}
function combine(hits,M,near){
  const passIds=new Set(hits.filter(h=>h.pass).map(h=>h.pass));
  const cards=new Map(),get=id=>{if(!cards.has(id))cards.set(id,{codes:new Map(),nc:0,np:0,nn:0});return cards.get(id)};
  const vote=(k,code)=>k.codes.set(code,(k.codes.get(code)||0)+1);
  for(const c of cluster(hits.filter(h=>h.opts),near)){
    const sc=new Map();
    for(const h of c.h)h.opts.forEach((o,i)=>sc.set(o,(sc.get(o)||0)+(h.exact?3:i===0?2:1)));
    for(const o of sc.keys())if(passIds.has(M.idOf(o)))sc.set(o,sc.get(o)+3);
    const best=[...sc].sort((a,b)=>b[1]-a[1])[0][0],k=get(M.idOf(best));k.nc++;vote(k,best)}
  for(const c of cluster(hits.filter(h=>h.pass),near)){const ids=new Set(c.h.map(h=>h.pass));for(const id of ids)get(id).np++}
  // Kartennamen: Set über verlesene Codes unterhalb des Namens erraten
  const raws=hits.filter(h=>h.raw);
  for(const c of cluster(hits.filter(h=>h.name),near*2)){
    const sc=new Map();for(const h of c.h)sc.set(h.name,(sc.get(h.name)||0)+h.score);
    const id=+[...sc].sort((a,b)=>b[1]-a[1])[0][0],k=get(id);k.nn++;
    const cw=Math.max(...c.h.map(h=>h.w))/0.85,ps=M.prints(id);let best=null,bd=9;
    for(const r of raws){const dx=r.x-c.x,dy=r.y-c.y;if(Math.abs(dx)>cw||dy<.4*cw||dy>1.3*cw)continue;
      for(const p of ps){const [pp,pn]=p[0].toUpperCase().split('-');const d=lev(r.pre,pp)*2+lev(r.num.slice(-3),(pn||'').slice(-3));if(lev(r.pre,pp)<=1&&d<bd){bd=d;best=p[0]}}}
    if(best)vote(k,M.norm(best))}
  return [...cards].map(([id,k])=>({id,q:Math.max(k.nc,k.np,k.nn,1),code:[...k.codes].sort((a,b)=>b[1]-a[1])[0]?.[0]||null}))}

G.YGOScan={normalize,tiles,matcher,combine};
if(typeof module!=='undefined')module.exports=G.YGOScan;
})(typeof window!=='undefined'?window:globalThis);
