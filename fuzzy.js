// Unscharfe Kartensuche für Importe mit gekürzten Namen und Spitznamen (deutsch/englisch gemischt).
(function(G){
'use strict';
const norm=s=>String(s).toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g,'').replace(/ß/g,'ss').replace(/[^a-z0-9]+/g,' ').trim();
const STOP=new Set(['the','of','a','der','die','das','des','den','dem','und','and','von','vom','zur','zum','im','in','to','mit','with','an','ein','eine','einer','for','fur','on','auf']);
// Gängige Spitznamen der Community (Schlüssel normalisiert)
const NICK={reborn:'Monster Reborn',raigek:'Raigeki',raigeki:'Raigeki',foolish:'Foolish Burial',warning:'Solemn Warning','solemn':'Solemn Judgment',ip:'I:P Masquerena',ash:'Ash Blossom & Joyous Spring',nibiru:'Nibiru, the Primal Being',imperm:'Infinite Impermanence',droll:'Droll & Lock Bird',belle:'Ghost Belle & Haunted Mansion',ogre:'Ghost Ogre & Snow Rabbit',veiler:'Effect Veiler',called:'Called by the Grave',cbtg:'Called by the Grave',maxx:'Maxx "C"',mst:'Mystical Space Typhoon',twin:'Twin Twisters',twins:'Twin Twisters',pot:'Pot of Greed',desires:'Pot of Desires',prosperity:'Pot of Prosperity',extravagance:'Pot of Extravagance',book:'Book of Moon',lava:'Lava Golem',kaiju:'Kaiju',torrential:'Torrential Tribute',bottomless:'Bottomless Trap Hole',mirror:'Mirror Force',storm:'Lightning Storm',harpie:"Harpie's Feather Duster",feather:"Harpie's Feather Duster",terraforming:'Terraforming',instantfusion:'Instant Fusion',tradein:'Trade-In',transmodify:'Transmodify',trasmodify:'Transmodify'};
function lev(a,b){if(a===b)return 0;const d=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let p=d[0];d[0]=i;for(let j=1;j<=b.length;j++){const t=d[j];d[j]=Math.min(d[j]+1,d[j-1]+1,p+(a[i-1]===b[j-1]?0:1));p=t}}return d[b.length]}
function tsim(q,t){
  if(t===q)return 1;
  if(t.startsWith(q))return q.length>=3?.97:.75;
  if(q.length>=4&&t.length>=4&&q.startsWith(t))return .85;
  if(q.length>=4){const n=Math.min(t.length,q.length+1);const r=1-lev(q,t.slice(0,n))/Math.max(q.length,n);if(r>=.7)return r*.95}// Tippfehler / Abkürzung am Anfang
  if(q.length>=5&&t.includes(q))return .8;// Wortteil in deutschen Komposita
  return 0}
function make(CARDS,ALIAS){// CARDS: [[id,en,de],...], ALIAS: {norm: id}
  const E=[];const byName=new Map();
  for(const [id,en,de] of CARDS)for(const n of [en,de]){if(!n)continue;const s=norm(n);if(!s)continue;const toks=s.split(' ').filter(w=>!STOP.has(w));E.push({id,n,s,j:s.replace(/ /g,''),toks});if(!byName.has(s))byName.set(s,id)}
  const TRI=new Map();E.forEach((e,i)=>{const g=new Set();for(let k=0;k+3<=e.j.length;k++)g.add(e.j.slice(k,k+3));for(const t of g){let l=TRI.get(t);if(!l)TRI.set(t,l=[]);l.push(i)}});
  const nick=new Map();for(const k in NICK){const id=byName.get(norm(NICK[k]));if(id)nick.set(norm(k),id)}
  function score(q,qt,qj,e,ctx){
    let s=0;
    if(e.s===q)return 1.02;
    if(e.j.startsWith(qj)&&qj.length>=4)s=Math.max(s,.9+.08*qj.length/e.j.length);
    else if(qj.length>=5&&e.j.includes(qj))s=Math.max(s,.78+.1*qj.length/e.j.length);
    let sum=0,used=0;
    for(const w of qt){let b=0,bi=-1;e.toks.forEach((t,i)=>{const v=tsim(w,t);if(v>b){b=v;bi=i}});sum+=b;if(b>0)used++}
    if(qt.length){let ts=sum/qt.length;if(used<qt.length)ts*=.8;const cover=Math.min(1,qt.join('').length/e.j.length);ts*=.82+.18*cover;s=Math.max(s,ts)}
    if(ctx&&s>.5){let b=0;for(const t of e.toks)if(ctx.has(t))b+=.06;s+=Math.min(.15,b)}
    return Math.min(1,s)}
  function pool(qt,qj){const set=new Set();let any=false;for(const w of qt){if(w.length<3)continue;any=true;for(const g of new Set([w.slice(0,3),w.length>=6?w.slice(3,6):null]))if(g)for(const i of TRI.get(g)||[])set.add(i)}
    if(!any){E.forEach((e,i)=>{if(e.j.startsWith(qj))set.add(i)})}return set}
  function candidates(raw,ctx,n=6){
    const q=norm(raw);if(!q)return[];const out=new Map();
    const al=ALIAS&&ALIAS[q];if(al)out.set(+al,2);
    const nk=nick.get(q)||nick.get(q.replace(/ /g,''));if(nk&&!out.has(nk))out.set(nk,1.5);
    const qt=q.split(' ').filter(w=>!STOP.has(w)),qj=q.replace(/ /g,'');
    for(const i of pool(qt,qj)){const e=E[i];const v=score(q,qt,qj,e,ctx);if(v>=.55&&v>(out.get(e.id)||0))out.set(e.id,v)}
    return [...out].sort((a,b)=>b[1]-a[1]).slice(0,n).map(([id,s])=>({id,s:Math.min(1,s),src:s>=2?'alias':s>=1.5?'nick':s>1?'exact':''}))}
  // Ganze Liste: erst ohne, dann mit Deck-Kontext (Wörter, die bei sicheren Treffern mehrfach vorkommen)
  function matchList(lines){
    const first=lines.map(l=>candidates(l.name,null));
    const cnt=new Map();
    first.forEach(c=>{if(c[0]&&sure(c)){const e=E.find(x=>x.id===c[0].id);if(e)for(const t of new Set(e.toks))if(t.length>2)cnt.set(t,(cnt.get(t)||0)+1)}});
    const ctx=new Set([...cnt].filter(([t,n])=>n>=2).map(([t])=>t));
    return lines.map((l,i)=>{const c=ctx.size?candidates(l.name,ctx):first[i];return {...l,cands:c,sure:sure(c)}})}
  function sure(c){if(!c.length)return false;if(c[0].src)return true;const a=c[0].s,b=c[1]?.s||0;return a>=.97&&a-b>=.06||a>=.9&&a-b>=.12||a>=.84&&a-b>=.2}
  return {candidates,matchList,norm}}
// Zeilen wie "3x Name", "Name x3", "3 Name" oder Anzahl in eigener Spalte
function parseRows(rows){
  const out=[];
  for(const r of rows){const cells=r.map(c=>c==null?'':String(c).trim()).filter(c=>c!=='');if(!cells.length)continue;
    let q=null,name=null;
    for(const c of cells){let m;
      if((m=c.match(/^(\d{1,2})\s*[x×]\s*(.+)$/i))){q=+m[1];name=m[2];break}
      if((m=c.match(/^(.+?)\s*[x×]\s*(\d{1,2})$/i))&&/[a-zäöü]/i.test(m[1])){q=+m[2];name=m[1];break}
      if((m=c.match(/^(\d{1,2})\s+([^\d].+)$/))){q=+m[1];name=m[2];break}}
    if(!name){const num=cells.find(c=>/^\d{1,2}$/.test(c)),txt=cells.find(c=>/[a-zäöü]{2}/i.test(c)&&!/^[\d.,\s€]+$/.test(c));if(txt){name=txt;q=num?+num:1}}
    if(!name)continue;name=name.trim();
    if(/^(karte|karten|name|card|cards|gesamt|summe|total|anzahl|wert.*)$/i.test(name))continue;
    if(q===0)continue;out.push({q:q||1,name})}
  return out}
// Minimaler XLSX-Leser (ohne Bibliothek): ZIP entpacken, erstes Tabellenblatt lesen
async function readXlsx(buf){
  const u=new Uint8Array(buf),dv=new DataView(buf);const files={};
  let e=u.length-22;while(e>=0&&dv.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw new Error('Keine gültige Excel-Datei');
  let p=dv.getUint32(e+16,true);const n=dv.getUint16(e+10,true);
  for(let i=0;i<n;i++){const meth=dv.getUint16(p+10,true),csz=dv.getUint32(p+20,true),nl=dv.getUint16(p+28,true),xl=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),off=dv.getUint32(p+42,true);
    const name=new TextDecoder().decode(u.subarray(p+46,p+46+nl));files[name]={meth,csz,off};p+=46+nl+xl+cl}
  const get=async name=>{const f=files[name];if(!f)return null;const lnl=dv.getUint16(f.off+26,true),lxl=dv.getUint16(f.off+28,true),st=f.off+30+lnl+lxl,data=u.subarray(st,st+f.csz);
    if(f.meth===0)return new TextDecoder().decode(data);
    const ds=new DecompressionStream('deflate-raw');const out=await new Response(new Blob([data]).stream().pipeThrough(ds)).arrayBuffer();return new TextDecoder().decode(out)};
  const dp=G.DOMParser?new DOMParser():null;if(!dp)throw new Error('kein DOMParser');
  const ss=[];const sx=await get('xl/sharedStrings.xml');if(sx){const d=dp.parseFromString(sx,'application/xml');for(const si of d.getElementsByTagName('si'))ss.push([...si.getElementsByTagName('t')].map(t=>t.textContent).join(''))}
  let sheet='xl/worksheets/sheet1.xml';if(!files[sheet])sheet=Object.keys(files).find(k=>/^xl\/worksheets\/sheet\d+\.xml$/.test(k));
  const d=dp.parseFromString(await get(sheet),'application/xml');const rows=[];
  for(const r of d.getElementsByTagName('row')){const row=[];for(const c of r.getElementsByTagName('c')){const ref=c.getAttribute('r')||'';const col=ref.replace(/\d+/g,'').split('').reduce((a,ch)=>a*26+ch.charCodeAt(0)-64,0)-1;const t=c.getAttribute('t');const v=c.getElementsByTagName('v')[0]?.textContent;
    let val=t==='s'?ss[+v]:t==='inlineStr'?[...c.getElementsByTagName('t')].map(x=>x.textContent).join(''):v;row[col<0?row.length:col]=val}rows.push(row)}
  return rows}
function readCsv(text){return text.split(/\r?\n/).map(l=>l.split(/[;,\t]/))}
G.YGOImport={make,parseRows,readXlsx,readCsv,norm};
if(typeof module!=='undefined')module.exports=G.YGOImport;
})(typeof window!=='undefined'?window:globalThis);
