
{
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const eurF=new Intl.NumberFormat((window.I18N?I18N.loc():'de-DE'),{style:'currency',currency:'EUR'});
const eur=v=>eurF.format(v||0);
const KBASE={deck:'Deck',binder:'Binder',box:'Kiste'};let KINDS={...KBASE,other:'Sonstiges'},CUSTOMK=[],SETTINGS_OK=null;
let KORDER=JSON.parse(localStorage.getItem('ygo-korder')||'[]');
let ARTMAP=JSON.parse(localStorage.getItem('ygo-artmap')||'{}'),CUST=JSON.parse(localStorage.getItem('ygo-cust')||'{}');
const AN=x=>/^ca-/.test(x)?String(x):+x;
const kidx=k=>{const i=KORDER.indexOf(k);return i<0?999+Object.keys(KINDS).indexOf(k):i};
let KB=JSON.parse(localStorage.getItem('ygo-kbase')||'null')||{r:{},h:[]};
function setKinds(list){CUSTOMK=Array.isArray(list)?list:[];const all={};for(const k in KBASE)if(!KB.h?.includes(k))all[k]=KB.r?.[k]||KBASE[k];for(const c of CUSTOMK)all[c.k]=c.n;if(!KB.h?.includes('other'))all.other=KB.r?.other||'Sonstiges';const ks=Object.keys(all),ix=k=>{const i=KORDER.indexOf(k);return i<0?999+ks.indexOf(k):i};KINDS={};for(const k of ks.sort((a,b)=>ix(a)-ix(b)))KINDS[k]=all[k];if(typeof applyUI==='function')applyUI()}
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const rid=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>'abcdefghijkmnpqrstuvwxyz23456789'[b%32]).join('');
const norm=s=>String(s).toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g,'').replace(/ß/g,'ss').replace(/[^a-z0-9]+/g,' ').trim();

let CARDS=new Map(),ALT={},IDX=[],NAMEMAP=new Map(),cardsV='';
let PRICES={},pricesUpd='',PRINTS={},SETS=[],SDATE=[],printsV='';
let LOCS=new Map(),HIST=[],locsReady=false,canWrite=false,SESSION=null,ROLE=null,MEMBERS=[];
const CFG=window.YGO_CONFIG||{};
const sb=CFG.supabaseUrl&&!CFG.supabaseUrl.includes('DEIN')?supabase.createClient(CFG.supabaseUrl,CFG.supabaseAnonKey):null;
const db=sb;
const pend=new Map(),timers=new Map();

function toast(t){const e=$('#toast');e.textContent=t;e.classList.remove('hide');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.add('hide'),2600)}

/* ---------- card data ---------- */
async function loadCards(){
  const bar=$('#prog i');
  try{
    const r=await fetch('data/cards.json',{cache:'no-cache'});const rd=r.body.getReader();const chunks=[];let got=0;
    for(;;){const {done,value}=await rd.read();if(done)break;chunks.push(value);got+=value.length;bar.style.width=Math.min(98,got/9e5*100)+'%'}
    const j=JSON.parse(new TextDecoder().decode(await new Blob(chunks).arrayBuffer()));
    cardsV=j.v;ALT=j.alt||{};
    for(const [id,en,de,p,f,b] of j.cards){const c={id,en,de,p,f};if(de&&I18N.lang==='de')c.lo=de;if(b!=null)c.b=b;CARDS.set(id,c);IDX.push([norm(en),norm(de),c]);NAMEMAP.set(norm(en),c);if(de)NAMEMAP.set(norm(de),c)}
  }catch(e){toast('Kartendaten konnten nicht geladen werden')}
  $('#prog').classList.add('hide');render();
  if(/^(fr|it|pt|es|ja|ko)$/.test(I18N.lang))fetch(`data/names-${I18N.lang}.json`,{cache:'no-cache'}).then(r=>r.json()).then(j=>{for(const [id,n] of Object.entries(j.n||{})){const c=CARDS.get(+id);if(c&&n!==c.en){c.lo=n;NAMEMAP.set(norm(n),c)}}IDX=[...CARDS.values()].map(c=>[norm(c.en),norm((c.lo||'')+' '+(c.de||'')),c]);rerender()}).catch(()=>{});
  fetch('data/avg.json',{cache:'no-cache'}).then(r=>r.json()).then(j=>{AVG=j.a||{};drawChart()}).catch(()=>{});
  fetch('data/products.json',{cache:'no-cache'}).then(r=>r.json()).then(j=>{PROD=new Map(j.p.map(x=>[x[0],x]));PIDX=j.p.map(x=>[norm(x[1]),x]);rerender();updHeader()}).catch(()=>{});
  try{const j=await (await fetch('data/prints.json',{cache:'no-cache'})).json();PRINTS=j.p;PCACHE.clear();CHEAP.clear();SETIDX=null;SETS=j.sets;SDATE=j.sd||[];printsV=j.v;updHeader();rerender();syncRa()}catch(e){toast('Set-Daten konnten nicht geladen werden')}
}
function rerender(){const h=route();if(h.startsWith('ort-'))drawLoc(false);else if(!document.querySelector('#view input:focus'))render()}
const NORAR=/^(super )?short print$/i,PCACHE=new Map();
let PROD=new Map(),PIDX=[];
const isP=e=>!!e.pr;let SETIDX=null;const PINH=new Set();
function setCards(si){if(!SETIDX){SETIDX=new Map();for(const id in PRINTS)for(const r of PRINTS[id]){if(/^(super )?short print$/i.test(r[1]||''))continue;if(!SETIDX.has(r[2]))SETIDX.set(r[2],[]);SETIDX.get(r[2]).push([+id,r])}
  for(const l of SETIDX.values())l.sort((a,b)=>a[1][0].localeCompare(b[1][0],'en',{numeric:true}))}return SETIDX.get(si)||[]}
function prodInh(e){const p=PROD.get(+e.pr);if(!p||p[4]==null)return '';const L=setCards(p[4]);if(!L.length)return '';
  const pp=r=>r[3]&&PRICES['p'+r[3]]!=null?PRICES['p'+r[3]]:r[4];const sum=L.reduce((a,[,r])=>a+(pp(r)||0),0),seal=p[3]||0,d=sum-seal;
  const cmp=`<div class="pcmp"><span>Einzelwert ${p[5]?'des Inhalts':'aller Karten der Set-Liste'}: <b class="eur">${esc(eur(sum))}</b></span><span>Sealed: <b class="eur">${esc(eur(seal))}</b></span>${seal?`<span class="${d>=0?'up':'dn'}">${d>=0?'Einzeln mehr wert':'Sealed mehr wert'}: ${esc(eur(Math.abs(d)))} (${Math.round(Math.abs(d)/seal*100)} %)</span>`:''}</div>`;
  const open=PINH.has(+e.pr);return `${cmp}<details class="pinh" data-pr="${+e.pr}"${open?' open':''}><summary>Inhalt anzeigen (${L.length} Karten)</summary>${p[5]?'':'<p class="mut" style="margin:4px 0;font-size:13px">Laut Set-Liste. Nicht jede Karte ist zwingend enthalten.</p>'}<ul>${open?L.map(([id,r])=>{const c=card(id);const pr=r[3]&&PRICES['p'+r[3]]!=null?PRICES['p'+r[3]]:r[4];return `<li><img class="thumb" src="${thumbUrl(id)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.style.visibility='hidden'"><span>${esc(c?.en||'#'+id)}<small>${rarBadge(r[1])}${esc(r[0])}</small></span><span class="num eur">${pr!=null?esc(eur(pr)):''}</span></li>`}).join(''):''}</ul></details>`}
document.addEventListener('toggle',e=>{const d=e.target;if(!d.classList?.contains('pinh'))return;const id=+d.dataset.pr;if(d.open){if(!PINH.has(id)){PINH.add(id);drawLoc(true)}}else PINH.delete(id)},true);
function psearch(q,n=Infinity){q=norm(q);if(q.length<2)return[];const tk=q.split(' ');return PIDX.filter(([k])=>tk.every(t=>k.includes(t))).sort((a,b)=>(b[0].startsWith(q)-a[0].startsWith(q))||a[0].length-b[0].length).slice(0,n).map(x=>x[1])}
let RARFIX=JSON.parse(localStorage.getItem('ygo-rarfix')||'{}');
const prints=id=>{const raw=PRINTS[id]||PRINTS[ALT[id]]||[];let c=PCACHE.get(raw);if(!c){c=raw.map(r=>r[3]&&RARFIX[r[3]]?[r[0],RARFIX[r[3]],r[2],r[3],r[4],1,...r.slice(6)]:r).filter(r=>!NORAR.test(r[1]||''));PCACHE.set(raw,c)}return c};
const prow=e=>e.s?prints(e.id).find(r=>r[0]===e.s&&r[1]===e.ra)||(e.pid?prints(e.id).find(r=>r[3]===+e.pid):null)||null:null;
// Raritäten-Namen aus den Set-Daten übernehmen, wenn sie sich geändert haben (z. B. Overframe statt Sneak Peek)
let raSynced='';function syncRa(){if(!PRINTS||!locsReady||!canWrite||raSynced===printsV)return;raSynced=printsV;const fix=e=>{if(!e.pid||!e.s||!e.id)return null;const r=prints(e.id).find(r=>r[3]===+e.pid);return r&&r[0]===e.s&&r[1]!==e.ra?r:null};let ch=0;for(const [lid] of LOCS)if(locCards(lid).some(fix)){ch=1;editCards(lid,cs=>{for(const e of cs){const r=fix(e);if(r)e.ra=r[1]}})}if(ch)rerender()}
const plabel=e=>e.s?e.s+' · '+(e.ra||''):'';
const card=id=>CARDS.get(+id)||CARDS.get(+ALT[id]);
const mkt=id=>{const v=PRICES[id];return v!=null?v:(card(id)?.p||0)};
const CONDS=[['MT','Mint','#17a2b8'],['NM','Near Mint','#5cb85c'],['EX','Excellent','#a3c43c'],['GD','Good','#e8c330'],['LP','Light Played','#f0a03c'],['PL','Played','#e8692f'],['PO','Poor','#d9363e']];
const LANGS=[['EN','Englisch','gb'],['US','Amerikanisches Englisch','us'],['DE','Deutsch','de'],['FR','Französisch','fr'],['IT','Italienisch','it'],['ES','Spanisch','es'],['PT','Portugiesisch','pt'],['JP','Japanisch','jp'],['KR','Koreanisch','kr']];
const ADJ0={c:{MT:0,NM:0,EX:-10,GD:-25,LP:-40,PL:-55,PO:-75},l:{EN:0,US:0,DE:0,FR:0,IT:0,ES:0,PT:0,JP:0,KR:0}};
const mergeAdj=a=>({c:{...ADJ0.c,...(a?.c||{})},l:{...ADJ0.l,...(a?.l||{})},d:a?.d||''});
const defCL=()=>{const c=window.I18N?I18N.cardLang():'DE';return /^(EN|DE|FR|IT|PT)$/.test(c)?c:'EN'};  // Standard-Kartensprache (Preisabschlag) bewusst nur EN/DE/FR/IT/PT
const lgOf=e=>e.lg||(e.id?(ADJ.d||defCL()):'')||'';
let ADJ=mergeAdj(JSON.parse(localStorage.getItem('ygo-adj')||'null'));
const flag=k=>{const l=LANGS.find(x=>x[0]===k);return l?`<img class="flag" src="vendor/flags/${l[2]}.svg" alt="${k}" title="${esc(l[1])}">`:''};
const condB=k=>{const c=CONDS.find(x=>x[0]===(k||'NM'))||CONDS[1];return `<span class="cbd" style="--cc:${c[2]}" title="${esc(c[1])}">${c[0]}</span>`};
const adjF=e=>(1+((e.c&&ADJ.c?.[e.c])||0)/100)*(1+((lgOf(e)&&ADJ.l?.[lgOf(e)])||0)/100);
const baseUnit=e=>{if(e.pr)return PROD.get(+e.pr)?.[3]||0;if(!e.id)return 0;if(e.pid&&PRICES['p'+e.pid]!=null)return PRICES['p'+e.pid];const r=prow(e);if(r&&r[4]!=null)return r[4];return mkt(e.id)};
const unit=e=>{if(e.p!=null&&e.p!=='')return +e.p;return Math.max(0,baseUnit(e)*adjF(e))};
const sameV=(a,b)=>a.id===b.id&&!!a.sd===!!b.sd&&(a.pr||0)==(b.pr||0)&&!!a.z===!!b.z&&(a.n||'')===(b.n||'')&&(a.s||'')===(b.s||'')&&(a.ra||'')===(b.ra||'')&&(a.r||'')===(b.r||'')&&(a.c||'')===(b.c||'')&&(a.lg||'')===(b.lg||'')&&String(a.art||0)===String(b.art||0)&&a.p==b.p&&!!a.mi===!!b.mi&&(a.lf||'')===(b.lf||'');
const lname=c=>c?(SHOW('locnames')&&c.lo?c.lo:c.en):'';
const cname=e=>e.pr?(PROD.get(+e.pr)?.[1]||e.n||'Produkt #'+e.pr):e.id?(lname(card(e.id))||('#'+e.id)):(e.n||'?');
function search(q,n=Infinity){
  q=norm(q);if(q.length<2)return[];const out=[],tk=q.split(' ').filter(Boolean);
  for(const [a,b,c] of IDX){const s=a.startsWith(q)||b.startsWith(q)?0:(a.includes(q)||b.includes(q))?1:tk.length>1&&(tk.every(t=>a.includes(t))||tk.every(t=>b.includes(t)))?2:-1;if(s>=0)out.push([s,a.length,c]);}
  return out.sort((x,y)=>x[0]-y[0]||x[1]-y[1]).slice(0,n).map(x=>x[2]);
}
function matchName(raw){
  const n=norm(raw);if(!n)return null;if(NAMEMAP.has(n))return NAMEMAP.get(n);
  const r=search(raw,2);return r.length===1||(r[0]&&norm(r[0].en)===n)?r[0]:null;
}

/* ---------- collection helpers ---------- */
const locCards=id=>pend.get(id)||LOCS.get(id)?.cards||[];
const qo=e=>e.mi?0:(+e.q||0);  // fehlende Karten (Soll-Liste) zählen nicht zum Bestand
const locVal=id=>locCards(id).reduce((s,e)=>s+unit(e)*qo(e),0);
const locCount=id=>locCards(id).reduce((s,e)=>s+qo(e),0);
function totals(){
  let v=0,n=0;const kinds={};for(const k in KINDS)kinds[k]=0;
  for(const [id,l] of LOCS){const lv=locVal(id);v+=lv;n+=locCount(id);kinds[l.kind in kinds?l.kind:'other']+=lv}
  return {v:Math.round(v*100)/100,n,kinds};
}
function allHoldings(){
  const m=new Map();
  for(const [lid,l] of LOCS)for(const e of locCards(lid)){const k=e.pr?'p'+e.pr:e.id?'i'+e.id+'|'+(e.s||'')+'|'+(e.ra||''):'n'+norm(e.n);
    if(e.mi)continue;if(!m.has(k))m.set(k,{e,q:0,v:0,locs:[]});const h=m.get(k);h.q+=+e.q||0;h.v+=unit(e)*(+e.q||0);h.locs.push([lid,+e.q||0])}
  return [...m.values()];
}
function queueSave(id){
  clearTimeout(timers.get(id));
  timers.set(id,setTimeout(async()=>{timers.delete(id);const cards=pend.get(id);if(!cards)return;
    const before=LOCS.get(id)?.cards;const {error}=await sb.from('locs').update({cards,upd:Date.now(),updated_by:SESSION?.user?.user_metadata?.username||SESSION?.user?.email||null}).eq('id',id);if(error)toast('Speichern fehlgeschlagen: '+error.message);else{logChange(id,before,cards);if(LOCS.has(id))LOCS.set(id,{...LOCS.get(id),cards})}
    if(!timers.has(id))pend.delete(id);snapHist();updHeader();},600));
}
const isDeck=id=>LOCS.get(id)?.kind==='deck';
const capDeck=cs=>{for(const e of cs)e.q=Math.min(3,Math.max(1,+e.q||1));return cs};
function editCards(id,fn){const c=structuredClone(locCards(id));fn(c);if(isDeck(id))capDeck(c);pend.set(id,c);queueSave(id);updHeader();}

/* ---------- header + chart ---------- */
function fitBig(){const el=$('#tot');if(!el)return;el.style.fontSize='';const w=el.clientWidth,sw=el.scrollWidth;if(w&&sw>w){const fs=parseFloat(getComputedStyle(el).fontSize);el.style.fontSize=Math.max(22,Math.floor(fs*w/sw*0.98))+'px'}}
addEventListener('resize',()=>fitBig());document.fonts?.ready.then(()=>fitBig());
function updHeader(){
  if(!CARDS.size||!locsReady)return;
  const t=totals();$('#tot').textContent=eur(t.v);fitBig();
  const prev=HIST.filter(h=>h.d<today()).slice(-1)[0];
  let s=`<b>${t.n.toLocaleString((window.I18N?I18N.loc():'de-DE'))}</b> Karten in <b>${LOCS.size}</b> Listen`;
  if(prev&&SHOW('delta')){const d=t.v-prev.total;s+=` · <span class="${d>=0?'up':'dn'}">${d>=0?'+':''}${esc(eur(d))}</span> seit ${esc(fmtD(prev.d))}`}
  s+=`<br>Preise: Cardmarket, Stand ${esc(fmtD(pricesUpd||printsV||cardsV))}`;
  $('#totsub').innerHTML=s;drawChart();
}
const fmtD=d=>{const [y,m,dd]=String(d).slice(0,10).split('-');if(!dd)return d;const l=window.I18N?.lang||'de';return l==='de'?`${dd}.${m}.${y}`:/ja|ko/.test(l)?`${y}/${m}/${dd}`:`${dd}/${m}/${y}`};
const svg=$('#chart');
let AVG={};
/* geschätzte Vergangenheit aus Cardmarket-Durchschnitten (Ø 1/7/30 Tage) relativ zum Trend */
const CHEAP=new Map();
function estPid(e){if(e.pr)return +e.pr;if(!e.id)return 0;if(e.pid)return +e.pid;const r=prow(e);if(r&&r[3])return r[3];
  if(!CHEAP.get(e.id)){let b=null;for(const x of prints(e.id))if(x[3]&&x[4]!=null&&AVG[x[3]]&&(!b||x[4]<b[4]))b=x;if(b)CHEAP.set(e.id,b[3])}return CHEAP.get(e.id)||0}
function estFactor(e,k){if(e.p!=null&&e.p!=='')return 1;const pid=estPid(e),a=pid&&AVG[pid];if(!a||!a[k])return 1;
  const t=e.pr?(PROD.get(pid)?.[3]):(PRICES['p'+pid]??prints(e.id).find(r=>r[3]===pid)?.[4]);if(!t)return 1;return Math.min(5,Math.max(.2,a[k]/t))}
function estPts(id,nowV){if(!Object.keys(AVG).length||!SHOW('est'))return [];const ids=id?[id]:[...LOCS.keys()];let base=0;const w=[0,0,0];
  for(const l of ids)for(const e of locCards(l)){const v=unit(e)*(+e.q||0);if(!v)continue;base+=v;for(let k=0;k<3;k++)w[k]+=v*estFactor(e,k)}
  if(!base)return [];const day=n=>{const d=new Date();d.setDate(d.getDate()-n);return d.toISOString().slice(0,10)};
  return [[2,15],[1,4],[0,1]].map(([k,n])=>({d:day(n),total:Math.round(nowV*w[k]/base*100)/100,est:['1','7','30'][k]}))}
function chartPts(){
  const id=curLoc&&LOCS.has(curLoc)?curLoc:null;
  const withEst=pts=>{if(!pts.length)return pts;const e=estPts(id,pts.at(-1).total).filter(p=>p.d<pts[0].d);return [...e,...pts]};
  if(!id){const h=HIST.slice(-120);if(!h.some(x=>x.d===today()))h.push({d:today(),total:totals().v});return withEst(h)}
  const pts=HIST.filter(h=>h.kinds&&h.kinds._l&&h.kinds._l[id]!=null&&h.d<today()).map(h=>({d:h.d,total:+h.kinds._l[id]}));
  pts.push({d:today(),total:Math.round(locVal(id)*100)/100});return withEst(pts.slice(-120));
}
function drawChart(){
  const W=svg.clientWidth,H=svg.clientHeight,FB=46;const pts=chartPts(),l=curLoc&&LOCS.get(curLoc);
  const cap=$('#figcap'),hasE=pts.some(p=>p.est);if(cap){const sw=(dash,dot)=>`<svg width="26" height="10" aria-hidden="true"><line x1="1" y1="5" x2="25" y2="5" style="stroke:var(--gold)" stroke-width="2"${dash?' stroke-dasharray="4 3"':''}/>${dot?`<circle cx="13" cy="5" r="3.2" style="${dot==='o'?'fill:none;stroke:var(--gold)':'fill:var(--gold)'}" stroke-width="1.5"/>`:''}</svg>`;
    cap.innerHTML=(l?`<div class="fct">Wertverlauf: ${esc(l.name)}</div>`:'');const lg=$('#figlg');if(lg)lg.innerHTML=(pts.length>1?`<div class="flg"><span>${sw(0)}Gespeicherter Tageswert</span>${hasE?`<span>${sw(1,'o')}Geschätzt (Cardmarket-Ø 30/7/1 Tage)</span>`:''}<span>${sw(0,'f')}Heute</span></div>`:'');cap.classList.toggle('hide',!cap.innerHTML)}
  $('#figempty').textContent=l?`Der Wertverlauf von „${l.name}“ erscheint hier, sobald an mehreren Tagen Werte für dieses Deck gespeichert wurden.`:'Der Wertverlauf erscheint hier, sobald an mehreren Tagen Werte gespeichert wurden.';
  $('#figempty').classList.toggle('hide',pts.length>1);if(pts.length<2||!W){svg.innerHTML='';return}
  const vs=pts.map(p=>p.total),lo=Math.min(...vs)*.97,hi=Math.max(...vs)*1.02||1,pad=8,L=W<520?8:60;
  const t0=Date.parse(pts[0].d),t1=Date.parse(pts.at(-1).d)||t0+1,x=i=>L+(W-L-pad)*((Date.parse(pts[i].d)-t0)/((t1-t0)||1)),y=v=>pad+(H-(FB)-pad)*(1-(v-lo)/(hi-lo||1));
  const d=pts.map((p,i)=>(i?'L':'M')+x(i).toFixed(1)+' '+y(p.total).toFixed(1)).join('');
  let g='';if(W>=520)for(const v of [lo,(lo+hi)/2,hi])g+=`<text x="${L-8}" y="${y(v)+4}" text-anchor="end" style="fill:var(--band-mut)" font-size="12">${esc(Math.round(v).toLocaleString((window.I18N?I18N.loc():'de-DE')))} €</text><line x1="${L}" x2="${W-pad}" y1="${y(v)}" y2="${y(v)}" style="stroke:var(--band-line)"/>`;
  svg.innerHTML=`<defs><linearGradient id="gf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--gold)" stop-opacity=".35"/><stop offset="1" style="stop-color:var(--gold)" stop-opacity="0"/></linearGradient></defs>${g}
  <path d="${d}L${x(pts.length-1)} ${H-(FB)}L${L} ${H-(FB)}Z" fill="url(#gf)"/>${(()=>{const ne=pts.filter(p=>p.est).length;if(!ne)return `<path d="${d}" fill="none" style="stroke:var(--gold)" stroke-width="2.5" stroke-linejoin="round"/>`;
    const seg=(a,b)=>pts.slice(a,b).map((p,j)=>(j?'L':'M')+x(a+j).toFixed(1)+' '+y(p.total).toFixed(1)).join('');
    return `<path d="${seg(0,ne+1)}" fill="none" style="stroke:var(--gold)" stroke-width="2" stroke-dasharray="5 5" opacity=".75"/>${pts.length>ne+1?`<path d="${seg(ne,pts.length)}" fill="none" style="stroke:var(--gold)" stroke-width="2.5" stroke-linejoin="round"/>`:''}${pts.slice(0,ne).map((p,i)=>`<circle cx="${x(i)}" cy="${y(p.total)}" r="3" style="fill:none;stroke:var(--gold)" stroke-width="1.5"><title>geschätzt aus Cardmarket-Ø ${p.est} Tage: ${esc(eur(p.total))}</title></circle>`).join('')}`})()}
  <circle cx="${x(pts.length-1)}" cy="${y(vs.at(-1))}" r="4.5" style="fill:var(--gold)"/>
  <text x="${L}" y="${H-8-(FB-28)}" style="fill:var(--band-mut)" font-size="12">${esc(fmtD(pts[0].d))}</text><text x="${W-pad}" y="${H-8-(FB-28)}" text-anchor="end" style="fill:var(--band-mut)" font-size="12">${esc(fmtD(pts.at(-1).d))}</text>`;
}
const chartRO=new ResizeObserver(drawChart);chartRO.observe(svg);

/* daily value snapshot, written only when the value changed */
let histT;
function snapHist(){
  clearTimeout(histT);histT=setTimeout(async()=>{
    if(!sb||!canWrite||!locsReady||!histReady||!CARDS.size)return;const t=totals(),d=today();
    const lv={};for(const id of LOCS.keys())lv[id]=Math.round(locVal(id)*100)/100;
    const cur=HIST.find(h=>h.d===d),ol=cur?.kinds?._l||{};
    const same=cur&&Math.abs(cur.total-t.v)<0.01&&cur.n===t.n&&Object.keys(lv).length===Object.keys(ol).length&&Object.keys(lv).every(k=>Math.abs((ol[k]??-1)-lv[k])<0.01);
    if(same)return;
    await sb.from('hist').upsert({d,total:t.v,n:t.n,kinds:{...t.kinds,_l:lv},locs:LOCS.size});loadHist();
  },4000);
}
let histReady=false;

/* ---------- views ---------- */
function route(){const h=location.hash.slice(1)||'uebersicht';
  for(const a of document.querySelectorAll('#nav a'))a.classList.toggle('on',a.getAttribute('href')==='#'+(h.startsWith('ort-')?'orte':h.startsWith('turnier-')?'turniere':h));document.querySelector('#who .gear')?.classList.toggle('on',h==='einstellungen');
  return h}
function render(){
  const h=route(),v=$('#view');setArt(h.startsWith('ort-')?h.slice(4):null);setTimeout(trackPres,0);
  if(h.startsWith('share='))return vShare(v,h.slice(6));
  if(!sb)return vSetup(v);if(!SESSION)return vLogin(v);if(ROLE===null)return vNoAccess(v);
  if(!CARDS.size||!locsReady){v.innerHTML='<p class="mut">Lädt …</p>';return}
  if(h==='mitglieder')return vMembers(v);
  if(h==='orte')return vOrte(v);
  if(h.startsWith('ort-'))return vOrt(v,h.slice(4));
  if(h==='suche')return vSuche(v);
  if(h==='hilfe')return vHilfe(v);
  if(h==='einstellungen'){vSettings(v);flashHL();return}
  if(h==='auswertung')return vAusw(v);
  if(h==='turniere')return vTurniere(v);
  if(h.startsWith('turnier-'))return vTurnier(v,h.slice(8));
  vUebersicht(v);
}
function vUebersicht(v){
  const t=totals(),H=allHoldings();
  const top=H.slice().sort((a,b)=>b.v-a.v).slice(0,10);
  const tl=[...LOCS.keys()].map(id=>[id,locVal(id)]).sort((a,b)=>b[1]-a[1]).slice(0,8);
  const mx=Math.max(...Object.values(t.kinds),1),al=SHOW('ov-alarm')?alarmList():[],I=SHOW('ov-invest')?invest():{n:0},M=SHOW('ov-moves')?moves():[];
  const mv=M.slice().sort((a,b)=>Math.abs(b.dt)-Math.abs(a.dt)).slice(0,8);
  v.innerHTML=`${al.length?`<div class="note"><b>Preisalarm:</b> ${al.length} Karte${al.length>1?'n haben':' hat'} sich um mindestens ${ALRM().p} % verändert (${al.slice(0,3).map(m=>`${esc(cname(m.h.e))} <span class="${m.pc>=0?'up':'dn'}">${m.pc>=0?'+':''}${m.pc.toFixed(0)} %</span>`).join(', ')}${al.length>3?' …':''}). <a href="#auswertung" data-at2="moves">Alle ansehen</a></div>`:''}  ${LOCS.size?'':`<div class="note">Noch keine Decks angelegt. Starte unter <a href="#orte">Decks &amp; Sammlung</a> mit deinem ersten Deck, deinem Staple Binder oder der Kiste und füge Karten einzeln oder als Liste ein.</div>`}
  <div class="kpis"><div class="kpi"><span>Gesamtwert</span><b class="eur">${esc(eur(t.v))}</b></div><div class="kpi"><span>Karten</span><b>${t.n.toLocaleString((window.I18N?I18N.loc():'de-DE'))}</b></div><div class="kpi"><span>Verschiedene Karten</span><b>${H.length.toLocaleString((window.I18N?I18N.loc():'de-DE'))}</b></div><div class="kpi"><span>Listen</span><b>${LOCS.size}</b></div>${I.n?`<div class="kpi"><span>Gewinn auf Kaufpreis</span><b class="${I.w-I.k>=0?'up':'dn'}">${I.w-I.k>=0?'+':''}${esc(eur(I.w-I.k))}</b></div>`:''}</div>
  <div class="grid2"><section>${SHOW('ov-kinds')?`<h2>Wert nach Tag</h2>${Object.entries(KINDS).map(([k,n])=>`<div class="bar"><span>${n}</span><i style="width:${Math.max(.5,t.kinds[k]/mx*100).toFixed(1)}%;background:var(--k-${k})"></i><span class="num eur">${esc(eur(t.kinds[k]))}</span></div>`).join('')}`:''}
  ${SHOW('ov-lists')?`<h2 style="margin-top:28px">Wertvollste Listen</h2><table><tbody>${tl.map(([id,val])=>`<tr class="click" data-go="ort-${esc(id)}"><td><span class="cn"><i class="fr" style="background:${esc(locCol(id))}"></i>${esc(LOCS.get(id).name)}</span></td><td class="num eur">${esc(eur(val))}</td></tr>`).join('')||'<tr><td class="mut">Noch leer</td></tr>'}</tbody></table>`:''}
  ${mv.length?`<h2 style="margin-top:28px">Größte Preisbewegungen <small class="mut">seit ${REFN[ALRM().ref].replace('dem ','')}</small></h2><table class="stack"><tbody>${mv.map(m=>`<tr><td>${cellName(m.h.e)}</td><td class="num ${m.dt>=0?'up':'dn'}">${m.dt>=0?'+':''}${esc(eur(m.dt))}</td></tr>`).join('')}</tbody></table><p><a href="#auswertung" data-at2="moves">Alle Preisbewegungen</a></p>`:''}</section>
  <section>${SHOW('ov-top')?`<h2>Wertvollste Karten</h2><table class="stack"><thead><tr><th>Karte</th><th class="num">Anz.</th><th class="num">Stück</th><th class="num">Summe</th></tr></thead><tbody>${top.map(h=>`<tr class="click" data-find="${esc(cname(h.e))}"><td>${cellName(h.e)}</td><td class="num">${h.q}</td><td class="num">${esc(eur(unit(h.e)))}</td><td class="num eur">${esc(eur(h.v))}</td></tr>`).join('')||'<tr><td class="mut">Noch leer</td></tr>'}</tbody></table>`:''}</section></div>`;
  for(const a of v.querySelectorAll('[data-at2]'))a.onclick=()=>{AF.t=a.dataset.at2};
}
function lcSel(e){return `<div class="lc"><button type="button" class="lcb" data-pk="lg" aria-label="Sprache wählen" title="Sprache">${e.lg?flag(e.lg):lgOf(e)?`<span class="lgdef" title="Standardsprache">${flag(lgOf(e))}</span>`:'<span class="mut">Sprache</span>'}</button><button type="button" class="lcb" data-pk="c" aria-label="Zustand wählen" title="Zustand">${condB(e.c)}</button></div>`}
const RARS=[[/quarter century/,'QCSR','linear-gradient(135deg,#b8860b,#f7e7a6 45%,#aab4bd 70%,#eef2f5)','#2a2108'],
[/prismatic/,'PScR','conic-gradient(from 200deg,#f87171,#fbbf24,#4ade80,#38bdf8,#a78bfa,#f472b6,#f87171)','#fff'],
[/starlight/,'StR','linear-gradient(120deg,#fff 0%,#fde68a 20%,#a7f3d0 40%,#bfdbfe 60%,#f5d0fe 80%,#fff 100%)','#3b2f6b'],
[/10000/,'10000','linear-gradient(120deg,#f87171,#fbbf24,#34d399,#60a5fa,#c084fc)','#fff'],
[/platinum secret/,'PlScR','linear-gradient(135deg,#f8fafc,#94a3b8 50%,#e2e8f0)','#1e293b'],
[/platinum/,'PlR','linear-gradient(135deg,#e2e8f0,#94a3b8)','#1e293b'],
[/ghost\/gold/,'GGR','linear-gradient(135deg,#f8fafc,#e5c76b)','#3b2f0b'],
[/ghost/,'GR','linear-gradient(135deg,#ffffff,#dbeafe)','#1e3a5f'],
[/gold secret/,'GScR','linear-gradient(135deg,#7a5a00,#ffe27a 50%,#b8860b)','#241a00'],
[/premium gold/,'PGR','linear-gradient(135deg,#8a6a10,#e9c45a)','#1d1503'],
[/gold/,'GUR','linear-gradient(135deg,#a67c00,#f5d36a)','#1d1503'],
[/extra secret/,'EScR','linear-gradient(135deg,#7c3aed,#ec4899,#f59e0b)','#fff'],
[/ultra secret/,'UScR','linear-gradient(135deg,#ca8a04,#f9a8d4,#93c5fd)','#2a1a00'],
[/secret/,'ScR','linear-gradient(135deg,#c7d2fe,#fbcfe8 50%,#a5f3fc)','#312e81'],
[/ultimate/,'UtR','linear-gradient(135deg,#5c3a1a,#c08a4f 55%,#7a4e26)','#fff'],
[/collector/,'CR','linear-gradient(135deg,#f0abfc,#93c5fd 55%,#86efac)','#2b1240'],
[/pharaoh/,'PhR','linear-gradient(135deg,#7a5410,#e3b448)','#1d1206'],
[/grand master/,'GMR','linear-gradient(135deg,#111827,#b45309)','#fde68a'],
[/shatterfoil/,'SHR','linear-gradient(135deg,#818cf8,#c7d2fe)','#1e1b4b'],
[/starfoil/,'SFR','linear-gradient(135deg,#38bdf8,#bae6fd)','#082f49'],
[/mosaic/,'MSR','linear-gradient(135deg,#22c55e,#bbf7d0)','#052e16'],
[/parallel/,'PR','linear-gradient(135deg,#a78bfa,#ddd6fe)','#2e1065'],
[/super short/,'SSP','#52525b','#fff'],[/short print/,'SP','#71717a','#fff'],
[/ultra/,'UR','#e0a800','#1d1503'],[/super/,'SR','#2563eb','#fff'],[/^rare/,'R','#9ca3af','#111827'],[/common/,'C','#4b5563','#fff']];
const rarInfo=ra=>{const l=String(ra||'').toLowerCase();return RARS.find(x=>x[0].test(l))};
const rarBadge=ra=>{if(!ra)return '';const x=rarInfo(ra);return `<span class="rb" style="--rb:${x?x[2]:'var(--hover)'};--ri:${x?x[3]:'var(--ink)'}" title="${esc(ra)}">${esc(x?x[1]:ra)}</span>`};
const rarAb=r=>String(r||'').split(/[\s-]+/).filter(Boolean).map(w=>w[0]).join('');
function verOpts(id){const rs=prints(id);return [{i:'',t:`${_t('Günstigste Version')} · ${eur(mkt(id))}`,a:+(ALT[id]||id),k:'gunstigste billigste'},...rs.map((r,i)=>{const pr=r[3]&&PRICES['p'+r[3]]!=null?PRICES['p'+r[3]]:r[4];const ra=r[1],t=`${r[0]} · ${r[1]} · ${SETS[r[2]]||''} · ${pr!=null?(r[5]?'':'≈ ')+eur(pr):'kein Preis'}`;return {i:String(i),t,ra,p:r[3]||0,a:codeArt(id,r[0])||+(ALT[id]||id),k:norm(t+' '+rarAb(r[1])+' '+r[0].split('-')[0]+(/^Weitere/.test(r[1])?' promo sneak peek weitere':'')+(/Neuauflage/.test(r[1])?' neuauflage reprint modern':''))}})]}
function verSel(e){const rs=prints(e.id);if(!rs.length)return '<span class="mut">Keine Set-Daten</span>';const o=verOpts(e.id);
  const cur=o.find(x=>x.i!==''&&rs[+x.i][0]===e.s&&rs[+x.i][1]===e.ra)||o[0];
  return `<div class="ac vac"><input class="ver" data-vs value="${esc(cur.t)}" title="${esc(cur.t)}" placeholder="Setname, Set-Kürzel oder Rarität…" autocomplete="off" aria-label="Version"><ul class="hide"></ul></div>`}
const _t=x=>window.I18N?I18N.tr(x):x;
const BANN=['Verboten','Limitiert (1)','Semi-limitiert (2)'];
const banB=c=>{if(!c||!SHOW('ban'))return '';const f=viewFmt(),F=FMTS[f]||FMTS.tcg;
  if(F.g){const pt=gPts(c.id,f),bad=noGen(c);return bad?`<span class="ban b0" title="${F.n}: Link- und Pendelmonster nicht erlaubt">✕</span>`:pt?`<span class="ban gp" title="${F.n}: ${pt} Punkte">${pt}</span>`:''}
  const b=banOf(c,f);return b!=null&&b<3?`<span class="ban b${b}" title="${F.n}-Banlist: ${BANN[b]}">${['✕','1','2'][b]}</span>`:''};
function cellName(e){const c=e.id&&card(e.id);return `<span class="cn"${e.id?` data-cid="${+e.id}" data-art="${esc(String(artId(e)))}"`:''}><i class="fr fr-${esc(c?.f||'c')}"></i><span>${banB(c)}<span translate="no">${esc(cname(e))}</span>${c&&cname(e)!==c.en?`<small translate="no">${esc(c.en)}</small>`:''}${e.s?`<small class="pl">${rarBadge(e.ra)}${esc(e.s)}${e.ra&&!rarInfo(e.ra)?' · '+esc(e.ra):''}</small>`:''}${e.r?`<small>${esc(e.r)}</small>`:''}${e.pr?`<small>Produkt · ${esc(PROD.get(+e.pr)?.[2]||'')}</small>`:e.z?'<small>Zubehör, Preis manuell</small>':!e.id?'<small>Eigener Eintrag, Preis manuell</small>':''}</span></span>`}

let oF={q:'',k:'',s:'name',f:'',c:false,g:true};
function deckCnt(id){const c={MD:0,ED:0,SD:0,X:0};for(const e of locCards(id)){const q=+e.q||0,g=grpOf(e);if(g==='D')c.SD+=q;else if(/^[mST]$/.test(g))c.MD+=q;else if(/^[fsxl]$/.test(g))c.ED+=q;else c.X+=q}return c}
function cntLabel(id,l){if(l.kind!=='deck')return `${locCount(id)} Karten`;const c=deckCnt(id),p=[];for(const k of ['MD','ED','SD'])if(c[k])p.push(`<span><b>${k}</b> ${c[k]}</span>`);return p.length?`<span class="dstk">${p.join('')}</span>`:'leer'}
function vOrte(v){
  v.innerHTML=`<div class="row" style="margin-bottom:16px"><h2 style="margin:0">Decks &amp; Sammlung</h2><span class="sp"></span><button class="rw" id="ximpb">Import</button><button class="rw" id="adjb">Zustand &amp; Sprache</button><button class="rw" id="kinds">Tags</button><button class="pri rw" id="newloc">Neu anlegen</button></div>
  <div class="row" style="margin-bottom:16px"><input id="oq" placeholder="Suchen…" style="flex:2 1 200px" value="${esc(oF.q)}"><select id="ok" style="flex:1 1 140px"><option value="">Alle Tags</option>${Object.entries(KINDS).map(([k,n])=>`<option value="${k}"${oF.k===k?' selected':''}>${n}</option>`).join('')}</select><select id="of" style="flex:1 1 140px">${[['','Alle'],['full','Mit Karten'],['empty','Leer'],['nover','Mit Karten ohne Version']].map(([k,n])=>`<option value="${k}"${oF.f===k?' selected':''}>${n}</option>`).join('')}</select><select id="os" style="flex:1 1 140px">${[['name','Name A–Z'],['name-','Name Z–A'],['val','Wert absteigend'],['val-','Wert aufsteigend'],['cnt','Meiste Karten'],['cnt-','Wenigste Karten'],['upd','Zuletzt geändert'],['kind','Nach Tag']].map(([k,n])=>`<option value="${k}"${oF.s===k?' selected':''}>${n}</option>`).join('')}</select><label class="row" style="gap:6px;flex:0 0 auto;font-size:15px"><input type="checkbox" id="oc" style="width:auto;min-height:auto"${oF.c?' checked':''}> auch Karten durchsuchen</label><label class="row" style="gap:6px;flex:0 0 auto;font-size:15px"><input type="checkbox" id="og" style="width:auto;min-height:auto"${oF.g?' checked':''}> nach Tag gruppieren</label></div><div id="locs"></div>`;
  const draw=()=>{const q=norm(oF.q);
    const hasCard=l=>(l.cards||[]).some(e=>{const c=e.id&&card(e.id);return norm(cname(e)).includes(q)||((c?.de&&norm(c.de).includes(q))||(c?.lo&&norm(c.lo).includes(q)))});
    let L=[...LOCS.entries()].filter(([id,l])=>(!oF.k||l.kind===oF.k)&&(!q||norm(l.name+' '+(l.note||'')).includes(q)||(oF.c&&hasCard(l)))
      &&(!oF.f||(oF.f==='full'?locCount(id)>0:oF.f==='empty'?locCount(id)===0:(l.cards||[]).some(e=>e.id&&!e.s))));
    const byName=(a,b)=>a[1].name.localeCompare(b[1].name,'de');
    const S={name:byName,'name-':(a,b)=>-byName(a,b),val:(a,b)=>locVal(b[0])-locVal(a[0]),'val-':(a,b)=>locVal(a[0])-locVal(b[0]),cnt:(a,b)=>locCount(b[0])-locCount(a[0]),'cnt-':(a,b)=>locCount(a[0])-locCount(b[0]),upd:(a,b)=>(b[1].upd||0)-(a[1].upd||0),kind:(a,b)=>kidx(a[1].kind)-kidx(b[1].kind)||byName(a,b)};
    const ko=l=>kidx(l.kind in KINDS?l.kind:'other');L.sort((a,b)=>(oF.g?ko(a[1])-ko(b[1]):0)||(S[oF.s]||byName)(a,b));
    const card1=([id,l])=>`<a class="loc" data-id="${esc(id)}" href="#ort-${esc(id)}" style="--k:${esc(locCol(id,l))}"><h3>${esc(l.name)}</h3><div class="row"><span class="tag">${esc(KINDS[l.kind]||'Sonstiges')}</span><span class="mut dcnt">${cntLabel(id,l)}</span><span class="sp"></span><b class="eur">${esc(eur(locVal(id)))}</b></div>${l.note?`<div class="mut" style="margin-top:6px">${esc(l.note)}</div>`:''}</a>`;
    let html='';if(!L.length)html='<p class="mut">Keine Treffer.</p>';else if(!oF.g)html=`<div class="locs">${L.map(card1).join('')}</div>`;
    else for(const k of Object.keys(KINDS)){const G=L.filter(([,l])=>(l.kind in KINDS?l.kind:'other')===k);if(!G.length)continue;
      html+=`<h3 class="kgh"><i class="fr" style="height:22px;background:var(--k-${k})"></i>${esc(KINDS[k])} <span class="mut">(${G.length} · ${esc(eur(G.reduce((a,[id])=>a+locVal(id),0)))})</span></h3><div class="locs">${G.map(card1).join('')}</div>`}
    $('#locs').innerHTML=html;drawPresence()};
  draw();
  $('#oq').oninput=e=>{oF.q=e.target.value;draw()};$('#ok').onchange=e=>{oF.k=e.target.value;draw()};$('#os').onchange=e=>{oF.s=e.target.value;draw()};$('#of').onchange=e=>{oF.f=e.target.value;draw()};$('#oc').onchange=e=>{oF.c=e.target.checked;draw()};$('#og').onchange=e=>{oF.g=e.target.checked;draw()};
  $('#newloc').onclick=()=>locDialog();$('#kinds').onclick=kindsDlg;$('#adjb').onclick=adjDlg;$('#ximpb').onclick=fileImportDlg;
}
function locDialog(id){
  const l=id?LOCS.get(id):{name:'',kind:'deck',note:''};
  openDlg(`<h2>${id?'Bearbeiten':'Neu anlegen'}</h2><label>Name<input name="name" required value="${esc(l.name)}" placeholder="z. B. Snake-Eye Fire King"></label>
  <label>Tag<select name="kind">${Object.entries(KINDS).map(([k,n])=>`<option value="${k}"${l.kind===k?' selected':''}>${n}</option>`).join('')}</select></label>
  <label>Notiz<input name="note" value="${esc(l.note||'')}" placeholder="z. B. Deckbox rot, Regal 2"></label>
  <div><div style="margin-bottom:6px">Farbe</div><div class="pal" id="lcol"><button type="button" class="auto${!(l.color||LC[id])?' on':''}" data-c="" title="Farbe der Kategorie" style="--c:var(--k-${esc(l.kind)})">A</button>${PAL.map(c=>`<button type="button" aria-label="${c}" data-c="${c}" style="--c:${c}" class="${(l.color||LC[id])===c?'on':''}"></button>`).join('')}<input type="color" data-c="x" value="${esc((l.color||LC[id]||'').startsWith('#')?(l.color||LC[id]):'#d9773a')}" title="Eigene Farbe"></div><input type="hidden" name="color" value="${esc(l.color||LC[id]||'')}"></div>
  <div class="row">${id?'<button type="button" class="ghost" id="del" style="color:var(--bad)">Löschen</button>':''}<span class="sp"></span><button value="x" formnovalidate>Abbrechen</button><button class="pri" value="ok">Speichern</button></div>`,
  async f=>{const d={name:f.name.value.trim(),kind:f.kind.value,note:f.note.value.trim(),upd:Date.now(),color:f.color.value||null};if(!d.name)return;
    d.updated_by=SESSION?.user?.user_metadata?.username||SESSION?.user?.email||null;const nid=id||rid();
    const save=async x=>id?sb.from('locs').update(x).eq('id',id):sb.from('locs').insert({id:nid,...x,cards:[]});
    let r=await save(d);
    if(r.error&&/color/.test(r.error.message||'')){const {color,...rest}=d;r=await save(rest);if(!r.error){if(color)LC[nid]=color;else delete LC[nid];localStorage.setItem('ygo-lc',JSON.stringify(LC));d.color=undefined}}
    if(r.error){toast('Speichern fehlgeschlagen: '+r.error.message);return}
    if(id){LOCS.set(id,{...LOCS.get(id),...d});render();updHeader()}else{LOCS.set(nid,{...d,cards:[]});location.hash='ort-'+nid}});
  const pick=c=>{$('#dlgf').color.value=c;for(const b of document.querySelectorAll('#lcol button'))b.classList.toggle('on',b.dataset.c===c)};
  for(const b of document.querySelectorAll('#lcol button'))b.onclick=()=>pick(b.dataset.c);
  $('#lcol input').oninput=e=>{pick(e.target.value)};
  if(id)$('#del').onclick=async()=>{if($('#del').dataset.sure){$('#dlg').close();const {error}=await sb.from('locs').delete().eq('id',id);if(error)toast('Löschen fehlgeschlagen');else{LOCS.delete(id);location.hash='orte'}}else{$('#del').dataset.sure=1;$('#del').textContent='Wirklich löschen?'}};
}
let LC={};try{LC=JSON.parse(localStorage.getItem('ygo-lc')||'{}')}catch(e){}
const locCol=(id,l)=>{l=l||LOCS.get(id)||{};return l.color||LC[id]||`var(--k-${l.kind in KINDS?l.kind:'other'})`};
let ART={},ALIAS={},FZ=null;
const fz=()=>FZ||(FZ=YGOImport.make([...CARDS.values()].map(c=>[c.id,c.en,c.de]),ALIAS));
async function saveAlias(add){const keys=Object.keys(add);if(!keys.length)return;const next={...ALIAS,...add};
  const {error}=await sb.from('settings').upsert({key:'alias',value:next,upd:Date.now()});if(!error){ALIAS=next;FZ=null}}
const optLabel=id=>{const c=card(id);return c?`${c.en}${lname(c)!==c.en?' / '+lname(c):''} · ${eur(mkt(id))}`:'?'};
const OFFICE='.xlsx,.xlsm,.xltx,.xltm,.xls,.xlsb,.xlt,.csv,.docx,.docm,.dotx,.dotm,.doc,.dot,.rtf,.txt,.pptx,.pptm,.potx,.ppsx,.ppt,.pps';
let XLSXLIB=null,PDFJS=null;
async function readPdf(buf){if(!PDFJS){PDFJS=await import(new URL('vendor/pdfjs/pdf.min.mjs',location.href).href);PDFJS.GlobalWorkerOptions.workerSrc=new URL('vendor/pdfjs/pdf.worker.min.mjs',location.href).href}
  const doc=await PDFJS.getDocument({data:new Uint8Array(buf)}).promise,rows=[];
  for(let p=1;p<=doc.numPages;p++){const tc=await (await doc.getPage(p)).getTextContent();const lines=[];
    for(const it of tc.items){if(!it.str||!it.str.trim())continue;const y=it.transform[5],x=it.transform[4],h=Math.abs(it.transform[3])||8;let l=lines.find(l=>Math.abs(l.y-y)<h*.5);if(!l)lines.push(l={y,its:[]});l.its.push({x,w:it.width||0,s:it.str})}
    lines.sort((a,b)=>b.y-a.y);for(const l of lines){l.its.sort((a,b)=>a.x-b.x);const cells=[];let last=null;
      for(const it of l.its){if(last&&it.x-(last.x+last.w)<6)cells[cells.length-1]+=(it.x-(last.x+last.w)>1?' ':'')+it.s;else cells.push(it.s);last=it}rows.push(cells.map(c=>c.trim()))}}
  return rows}
/* .ydk: Abschnitte #main/#extra/!side, Passcodes; YDKe: ydke://main!extra!side! (Base64, je 4 Byte ein Passcode) */
function passLines(groups){const out=[],bad=[];
  groups.forEach((ids,gi)=>{const m=new Map();for(const x of ids){if(!x)continue;m.set(x,(m.get(x)||0)+1)}
    for(const [x,q] of m){const c=card(x);if(c){const l={q,name:c.en,pid:c.id};if(gi===2)l.sd=1;out.push(l)}else bad.push(x)}});
  if(bad.length)toast(bad.length+' unbekannte Passcodes übersprungen');return out}
function readYdk(t){const g=[[],[],[]];let cur=0;for(let s of t.split(/\r?\n/)){s=s.trim();if(/^#main/i.test(s))cur=0;else if(/^#extra/i.test(s))cur=1;else if(/^!side/i.test(s))cur=2;else if(/^\d{3,10}$/.test(s))g[cur].push(+s)}return passLines(g)}
function readYdke(code){const m=String(code).trim().match(/^ydke:\/\/([^!]*)!([^!]*)!([^!]*)!?/i);if(!m)throw new Error('Kein gültiger YDKe-Code (beginnt mit ydke://)');
  return passLines([m[1],m[2],m[3]].map(b=>{const s=atob(b.replace(/\s+/g,'')),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);const dv=new DataView(u.buffer),a=[];for(let i=0;i+3<u.length;i+=4)a.push(dv.getUint32(i,true));return a}))}
async function readImportFile(f){const n=f.name.toLowerCase(),ext=n.slice(n.lastIndexOf('.')),I=YGOImport;
  if(['.xlsx','.xlsm','.xltx','.xltm'].includes(ext))return I.parseRows(await I.readXlsx(await f.arrayBuffer()));
  if(['.xls','.xlsb','.xlt','.ods'].includes(ext)){if(!XLSXLIB){await new Promise((ok,no)=>{const sc=document.createElement('script');sc.src='vendor/xlsx.full.min.js';sc.onload=ok;sc.onerror=()=>no(new Error('Excel-Leser konnte nicht geladen werden'));document.head.append(sc)});XLSXLIB=window.XLSX}
    const wb=XLSXLIB.read(await f.arrayBuffer(),{type:'array'});return I.parseRows(wb.SheetNames.flatMap(sn=>XLSXLIB.utils.sheet_to_json(wb.Sheets[sn],{header:1,raw:false})))}
  if(['.docx','.docm','.dotx','.dotm'].includes(ext))return I.parseRows(await I.readDocx(await f.arrayBuffer()));
  if(['.pptx','.pptm','.potx','.ppsx'].includes(ext))return I.parseRows(await I.readPptx(await f.arrayBuffer()));
  if(['.doc','.dot','.ppt','.pps'].includes(ext)){/* Altformat: Text nur grob lesbar, daher nur Zeilen mit Anzahl oder sicher erkanntem Kartennamen */
    const rows=I.readLegacy(await f.arrayBuffer()).filter(r=>!/^(Root Entry|CompObj|Ole|.*Char|.*Information|WordDocument|PowerPoint Document|Current User|Pictures|1Table|0Table|Data)$/.test(r[0]));
    const qty=r=>/^\s*\d{1,2}\s*[x×]?\s+\S|\S\s*[x×]\s*\d{1,2}\s*$/i.test(r[0]);const lines=I.parseRows(rows),m=fz().matchList(lines);
    return lines.filter((l,i)=>m[i].sure&&m[i].cands[0]?.s>=.97||qty([rows.find(r=>r[0].includes(l.name))?.[0]||'']))}
  if(ext==='.pdf')return I.parseRows(await readPdf(await f.arrayBuffer()));
  const t=await f.text();if(ext==='.ydk')return readYdk(t);if(/^\s*ydke:\/\//i.test(t))return readYdke(t);
  if(ext==='.rtf'||/^\{\\rtf/.test(t))return I.parseRows(I.readRtf(t));
  return I.parseRows(I.readCsv(t))}
function fileImportDlg(){
  openDlg(`<h2>Import</h2><p style="margin:0">Jede Datei wird ein eigenes Deck. Danach prüfst du die erkannten Karten, bevor etwas angelegt wird.</p>
  <div class="exp"><button type="button" data-im="off"><b>Microsoft Office</b><span>Excel (.xlsx, .xls …), Word (.docx, .doc, .rtf) und PowerPoint (.pptx, .ppt), auch CSV und Text. Zeilen wie „3x Name“ oder Anzahl und Name in eigenen Spalten.</span></button>
  <button type="button" data-im="pdf"><b>PDF</b><span>Decklisten als PDF, z. B. Turnier-Decklisten oder eigene Ausdrucke. Funktioniert mit PDFs, die echten Text enthalten (keine eingescannten Bilder).</span></button>
  <button type="button" data-im="ydk"><b>.ydk-Datei</b><span>Aus YGO Omega, EDOPro oder Duelingbook. Main, Extra und Side Deck werden übernommen.</span></button>
  <button type="button" data-im="ydke"><b>YDKe-Code</b><span>Code aus YGO Omega oder EDOPro einfügen (beginnt mit „ydke://“).</span></button></div>
  <div id="ydkebox" class="hide"><label>Deckname<input id="ydken" value="YDKe-Import"></label><label>YDKe-Code<textarea id="ydkec" rows="4" placeholder="ydke://…" spellcheck="false"></textarea></label><div class="row"><span class="sp"></span><button type="button" class="pri" id="ydkego">Weiter</button></div></div>
  <input type="file" id="ximp" multiple style="display:none">
  <div class="row"><span class="sp"></span><button value="x" formnovalidate>Schließen</button></div>`);
  const inp=$('#ximp'),acc={off:OFFICE,pdf:'.pdf',ydk:'.ydk'};
  inp.onchange=e=>{const fs=[...e.target.files];$('#dlg').close();excelImport(fs)};
  for(const b of document.querySelectorAll('#dlgf [data-im]'))b.onclick=()=>{const k=b.dataset.im;if(k==='ydke'){$('#ydkebox').classList.remove('hide');$('#ydkec').focus();return}inp.accept=acc[k];inp.click()};
  $('#ydkego').onclick=()=>{let lines;try{lines=readYdke($('#ydkec').value)}catch(e){toast(e.message);return}if(!lines.length){toast('Keine Karten im Code gefunden');return}
    const name=$('#ydken').value.trim()||'YDKe-Import';$('#dlg').close();importReview([{name,lines:fz().matchList(lines)}])}}
// Import-Prüfung: unsichere Zeilen zuerst, sichere eingeklappt
function importReview(decks){// decks:[{name,lines:[{q,name,cands,sure}]}]
  const d=$('#dlg');d.classList.add('wide');d.addEventListener('close',()=>d.classList.remove('wide'),{once:true});
  const row=(di,li,l)=>{const c=l.cands;return `<tr data-d="${di}" data-l="${li}" class="${l.sure?'':'unsure'}"><td><input class="q" type="number" min="0" value="${l.q}" data-f="q"></td><td><b>${esc(l.name)}</b></td>
    <td><select data-f="id"><option value="0">— nicht zuordnen (eigener Eintrag) —</option>${c.map((x,i)=>`<option value="${x.id}"${i===0&&(l.sure||x.s>=.8)?' selected':''}>${esc(optLabel(x.id))}</option>`).join('')}</select>
    <div class="ac" style="margin-top:4px"><input data-f="s" placeholder="Andere Karte suchen…" autocomplete="off"><ul class="hide"></ul></div></td></tr>`};
  const total=decks.reduce((a,k)=>a+k.lines.length,0),unsure=decks.reduce((a,k)=>a+k.lines.filter(l=>!l.sure).length,0);
  openDlg(`<h2>Import prüfen</h2><p style="margin:0">${decks.length} ${decks.length===1?'Datei':'Dateien'}, ${total} Zeilen. <b>${total-unsure}</b> sicher erkannt, <b style="color:var(--gold-ink)">${unsure}</b> bitte prüfen (markiert). Was du hier änderst, merkt sich die App für spätere Importe.</p>
  ${decks.map((k,di)=>`<section class="impd"><div class="row"><label style="flex:1 1 240px">Deckname<input data-dn="${di}" value="${esc(k.name)}"></label><label style="flex:0 1 160px">Tag<select data-dk="${di}">${Object.entries(KINDS).map(([kk,n])=>`<option value="${kk}"${kk==='deck'?' selected':''}>${n}</option>`).join('')}</select></label></div>
    <table class="imp"><tbody>${k.lines.map((l,li)=>l.sure?'':row(di,li,l)).join('')}</tbody></table>
    ${k.lines.some(l=>l.sure)?`<details><summary>${k.lines.filter(l=>l.sure).length} sicher erkannte Zeilen anzeigen</summary><table class="imp"><tbody>${k.lines.map((l,li)=>l.sure?row(di,li,l):'').join('')}</tbody></table></details>`:''}</section>`).join('')}
  <div class="row"><span class="sp"></span><button value="x" formnovalidate>Abbrechen</button><button class="pri" value="ok">${decks.length===1?'Deck anlegen':decks.length+' Decks anlegen'}</button></div>`,async f=>{
    const alias={};let made=0,nc=0;
    for(const [di,k] of decks.entries()){
      const cards=[];
      for(const tr of f.querySelectorAll(`tr[data-d="${di}"]`)){const l=k.lines[+tr.dataset.l],q=Math.max(0,+tr.querySelector('[data-f=q]').value||0),id=+tr.querySelector('[data-f=id]').value;if(!q)continue;
        const top=l.cands[0]?.id;if(id&&tr.dataset.t&&id!==top||id&&!l.sure&&tr.dataset.t)alias[YGOImport.norm(l.name)]=id;
        const n=id?{id,...(l.sd?{sd:1}:{})}:{id:0,n:l.name};const e=cards.find(x=>sameV(x,n));e?e.q+=q:cards.push({...n,q});if(id)nc+=q}
      let name=f.querySelector(`[data-dn="${di}"]`).value.trim()||k.name;const names=new Set([...LOCS.values()].map(l=>l.name.toLowerCase()));let nn=name,i=2;while(names.has(nn.toLowerCase()))nn=`${name} (${i++})`;
      const kd=f.querySelector(`[data-dk="${di}"]`).value;if(kd==='deck')capDeck(cards);const nid=rid(),row={id:nid,name:nn,kind:kd,note:'',cards,upd:Date.now(),updated_by:SESSION?.user?.user_metadata?.username||SESSION?.user?.email||null};
      const {error}=await sb.from('locs').insert(row);if(error){toast('Fehler bei „'+nn+'“: '+error.message);continue}LOCS.set(nid,row);made++}
    await saveAlias(alias);render();updHeader();toast(`${made} ${made===1?'Deck':'Decks'} angelegt, ${nc} Karten zugeordnet`)});
  for(const tr of document.querySelectorAll('#dlgf tr[data-d]')){const inp=tr.querySelector('[data-f=s]'),ul=inp.nextElementSibling,sel=tr.querySelector('[data-f=id]');
    autocomplete(inp,ul,c=>{if(![...sel.options].some(o=>+o.value===c.id))sel.add(new Option(optLabel(c.id),c.id));sel.value=c.id;tr.classList.remove('unsure');tr.dataset.t=1});
    sel.onchange=()=>{tr.classList.remove('unsure');tr.dataset.t=1}}}
async function excelImport(files){const list=[...files];if(!list.length)return;toast('Lese '+list.length+(list.length===1?' Datei':' Dateien')+' …');
  const decks=[];for(const f of list){try{const lines=await readImportFile(f);if(!lines.length){toast('Keine Karten gefunden in '+f.name);continue}
    decks.push({name:f.name.replace(/\.[^.]+$/,'').replace(/[_]+/g,' ').trim(),lines:fz().matchList(lines)})}catch(e){toast('Konnte '+f.name+' nicht lesen: '+(e.message||e))}}
  if(decks.length)importReview(decks)}
function mapDlg(id,i){const e=locCards(id)[i];if(!e||e.id)return;const c=fz().candidates(e.n);
  openDlg(`<h2>Karte zuordnen</h2><p style="margin:0">Eintrag: <b>${esc(e.n)}</b></p><select name="pick"><option value="">— bitte wählen —</option>${c.map(x=>`<option value="${x.id}">${esc(optLabel(x.id))}</option>`).join('')}</select>
  <div class="ac"><input id="mps" placeholder="Andere Karte suchen…" autocomplete="off"><ul class="hide"></ul></div>
  <div class="row"><span class="sp"></span><button value="x" formnovalidate>Abbrechen</button><button class="pri" value="ok">Zuordnen</button></div>`,async f=>{const cid=+f.pick.value;if(!cid)return;
    editCards(id,cs=>{const x=cs[i];if(!x||x.id)return;const n={id:cid};const ex=cs.find(y=>sameV(y,n));if(ex){ex.q+=x.q;cs.splice(i,1)}else{delete x.n;x.id=cid}});drawLoc(true);await saveAlias({[YGOImport.norm(e.n)]:cid});toast('Zugeordnet')});
  const sel=$('#dlgf').pick;autocomplete($('#mps'),$('#mps').nextElementSibling,c=>{if(![...sel.options].some(o=>+o.value===c.id))sel.add(new Option(optLabel(c.id),c.id));sel.value=c.id})}
const thumbUrl=id=>/^ca-/.test(id)?((CUST[id]||OFA[id])?.img||''):`https://images.ygoprodeck.com/images/cards_small/${+id}.jpg`;
let AINV=null,AINVsrc=null;
const artsOf=id=>{if(AINVsrc!==ALT){AINV=new Map();for(const [a,m] of Object.entries(ALT)){const k=+m;if(!AINV.has(k))AINV.set(k,[k]);AINV.get(k).push(+a)}AINVsrc=ALT}const m=+(ALT[id]||id);const cu=Object.keys(CUST).filter(k=>+CUST[k].id===m).sort();const of=Object.keys(OFA).filter(k=>+OFA[k].id===m).sort();return [...(AINV.get(m)||[m]),...of,...cu]};
// Overframe-Artworks (Yugipedia, im Build geladen): Overframe-Versionen zeigen sie standardmäßig
let OFA={};fetch('data/of.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(j=>{if(j&&j.a){OFA=j.a;AINVsrc=null;rerender()}}).catch(()=>{});
const ofKey=e=>{if(!/Overframe/.test(e.ra||'')||!e.s)return 0;const k='ca-of-'+(+(ALT[e.id]||e.id))+'-'+e.s.split('-')[0];return OFA[k]?k:0};
const codeArt=()=>0;  // Artwork gilt je Zeile, nicht je Set-Code (ein Set kann beide Artworks enthalten)
const printArt=e=>ofKey(e)||codeArt(e.id,e.s)||+(ALT[e.id]||e.id);
const artId=e=>!e.id?0:e.art&&artsOf(e.id).includes(AN(e.art))?AN(e.art):printArt(e);
async function saveArtmap(){localStorage.setItem('ygo-artmap',JSON.stringify(ARTMAP));if(SETTINGS_OK!==false){const {error}=await sb.from('settings').upsert({key:'artmap',value:ARTMAP,upd:Date.now()});if(error)toast('Artwork nur auf diesem Gerät gespeichert')}}
const thumbImg=(id,cls='thumb')=>`<img class="${cls}" src="${thumbUrl(id)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.style.visibility='hidden'">`;
const artUrl=id=>`https://images.ygoprodeck.com/images/cards_cropped/${+id}.jpg`;
function setArt(id){let el=$('#artbg');const a=id&&SHOW('bg')&&ART[id];
  if(!a||!a.ids?.length){el?.remove();return}
  if(!el){el=document.createElement('div');el.id='artbg';el.setAttribute('aria-hidden','true');document.querySelector('main').prepend(el)}
  const key=a.ids.join(',')+'|'+a.o;if(el.dataset.k===key)return;el.dataset.k=key;
  el.style.setProperty('--ao',a.o??.35);el.innerHTML=a.ids.map(c=>`<img src="${artUrl(c)}" alt="" loading="lazy" referrerpolicy="no-referrer">`).join('')}
function artDlg(id){
  const cur=ART[id]||{ids:[],o:.35};let sel=[...(cur.ids||[])];
  const ids=[...new Set(locCards(id).filter(e=>e.id).map(e=>+(ALT[e.id]||e.id)))];
  const draw=()=>{$('#dlgf').innerHTML=`<h2>Hintergrund</h2><p class="mut" style="margin:0">Wähle 1 bis 5 Karten. Ihre Artworks erscheinen nebeneinander im unteren Bereich dieser Seite (${sel.length}/5 gewählt).</p>
    ${SETTINGS_OK===false?'<div class="note">Zum Speichern muss einmal die Datei <b>supabase/erweiterung.sql</b> ausgeführt werden.</div>':''}
    <div class="arts">${ids.map(c=>{const i=sel.indexOf(c);return `<button type="button" class="art${i>=0?' on':''}" data-c="${c}"><img src="${artUrl(c)}" alt="" referrerpolicy="no-referrer"><span>${esc(card(c)?.en||'')}</span>${i>=0?`<b>${i+1}</b>`:''}</button>`}).join('')||'<p class="mut">Das Deck hat noch keine Karten.</p>'}</div>
    <label>Stärke<select id="ao">${[[.2,'Dezent'],[.35,'Mittel'],[.55,'Kräftig'],[.8,'Sehr kräftig']].map(([v,n])=>`<option value="${v}"${+cur.o===v?' selected':''}>${n}</option>`).join('')}</select></label>
    <div class="row"><button type="button" class="ghost" id="anone">Kein Hintergrund</button><span class="sp"></span><button value="x" formnovalidate>Abbrechen</button><button class="pri" value="ok">Speichern</button></div>`;
    for(const b of document.querySelectorAll('#dlgf .art'))b.onclick=()=>{const c=+b.dataset.c,i=sel.indexOf(c);if(i>=0)sel.splice(i,1);else if(sel.length<5)sel.push(c);else{toast('Höchstens 5 Karten');return}const o=$('#ao').value;draw();$('#ao').value=o};
    $('#anone').onclick=()=>{sel=[];draw()}};
  openDlg('',async f=>{const next={...ART};if(sel.length)next[id]={ids:sel,o:+$('#ao').value};else delete next[id];
    const {error}=await sb.from('settings').upsert({key:'art',value:next,upd:Date.now()});if(error){toast('Speichern fehlgeschlagen: '+error.message);return}ART=next;setArt(id)});draw()}
// Wer ist gerade wo? (Supabase Realtime Presence, ohne Datenbank)
let PCH=null,PRES=[],lastPres='';
function startPresence(){if(PCH||!SESSION)return;
  PCH=sb.channel('online',{config:{presence:{key:SESSION.user.id}}});
  PCH.on('presence',{event:'sync'},()=>{const st=PCH.presenceState();PRES=[];for(const k in st){if(k===SESSION?.user?.id)continue;const m=st[k].at(-1);if(m)PRES.push({k,...m})}drawPresence()})
    .subscribe(st=>{if(st==='SUBSCRIBED'){lastPres='';trackPres()}})}
function trackPres(){if(!PCH)return;const r=route(),d={n:SESSION?.user?.user_metadata?.username||'Mitglied',loc:r.startsWith('ort-')?r.slice(4):null};const k=JSON.stringify(d);if(k===lastPres)return;lastPres=k;PCH.track(d).catch(()=>{lastPres=''})}
const initials=n=>(n||'?').trim().split(/\s+/).map(w=>w[0]).join('').slice(0,2).toUpperCase();
function drawPresence(){
  const el=$('#pres');if(el){const here=SHOW('pres')?PRES.filter(p=>p.loc===curLoc):[];
    el.innerHTML=here.length?`<span class="pdot"></span>${here.map(p=>`<span class="pchip" title="${esc(p.n||'')}"><i>${esc(initials(p.n))}</i>${esc(p.n||'Unbekannt')}</span>`).join('')}<span class="mut">${here.length===1?'ist':'sind'} auch hier</span>`:''}
  for(const t of document.querySelectorAll('.loc[data-id]')){const n=PRES.filter(p=>p.loc===t.dataset.id);let b=t.querySelector('.lpres');
    if(!n.length){b?.remove();continue}if(!b){b=document.createElement('span');b.className='lpres';t.append(b)}b.title=n.map(p=>p.n).join(', ');b.textContent=n.map(p=>initials(p.n)).join(' ')}}
let curLoc=null,lF={q:'',s:'name',nv:false,g:true,v:localStorage.getItem('ygo-lview')||'list'};
const GRPS=[['main','Main Deck','m','Monster'],['main','Main Deck','S','Zauber'],['main','Main Deck','T','Fallen'],['extra','Extra Deck','f','Fusion'],['extra','Extra Deck','s','Synchro'],['extra','Extra Deck','x','XYZ'],['extra','Extra Deck','l','Link'],['side','Side Deck','D','Side Deck'],['rest','Produkte & Zubehör','P','Produkte'],['rest','Produkte & Zubehör','Z','Zubehör'],['rest2','Sonstiges','o','Sonstiges']];
const grpOf=e=>{if(e.sd)return 'D';if(e.pr)return 'P';if(e.z)return 'Z';const f=(e.id&&card(e.id)?.f)||'';if(f==='S'||f==='T')return f;if(f==='l')return 'l';if(/^[fsx]/.test(f))return f[0];if(/^[ner]/.test(f))return 'm';return 'o'};
function vOrt(v,id){
  const l=LOCS.get(id);if(!l){v.innerHTML='<p>Diese Liste gibt es nicht (mehr). <a href="#orte">Zurück</a></p>';return}
  if(curLoc!==id){lF.sd=false;lF.g=true}if(curLoc!==id||!lF.s)lF.s=l.kind==='deck'?'qn':'name';curLoc=id;setTimeout(drawChart);
  v.innerHTML=`<p><a href="#orte">← Decks &amp; Sammlung</a></p>
  <div class="row" style="margin-bottom:6px"><i class="fr" style="height:34px;background:${esc(locCol(id,l))}"></i><h2 style="margin:0">${esc(l.name)}</h2><span class="tag" style="--k:${esc(locCol(id,l))}">${esc(KINDS[l.kind]||'')}</span><span class="sp"></span><button class="ghost rw" id="artb">Hintergrund</button><button class="ghost rw" id="edl">Bearbeiten</button></div>
  ${l.note?`<p class="mut" style="margin:0 0 6px">${esc(l.note)}</p>`:''}
  <div id="pres" class="pres"></div><p style="margin:0 0 18px"><span id="lsum"></span></p><div id="dchk"></div>
  <div class="row rw" style="margin-bottom:14px"><div class="ac" style="flex:1 1 280px"><input id="add" placeholder="Karte, Produkt oder Zubehör hinzufügen (z. B. Playmat)…" autocomplete="off"><ul id="acl" class="hide"></ul></div><button id="imp">Liste einfügen</button><button id="exp">Exportieren</button></div>
  <div class="row" style="margin-bottom:10px"><div class="seg" role="group" aria-label="Ansicht"><button type="button" class="${lF.v==='grid'?'ghost':'pri'}" data-lv="list" title="Liste mit Preisen pro Karte">☰ Liste</button><button type="button" class="${lF.v==='grid'?'pri':'ghost'}" data-lv="grid" title="Deck-Building-Modus: Kartenbilder nach Main, Extra und Side Deck, Preise pro Bereich">▦ Deck-Building</button></div><input id="lq" placeholder="In dieser Liste suchen…" style="flex:2 1 200px" value="${esc(lF.q)}"><select id="lso" style="flex:1 1 160px">${[['qn','Anzahl (3-2-1), dann A–Z'],['name','Name A–Z'],['val','Summe absteigend'],['unit','Preis/Stück absteigend'],['q','Anzahl absteigend'],['set','Set-Code'],['frame','Kartenart']].map(([k,n])=>`<option value="${k}"${lF.s===k?' selected':''}>${n}</option>`).join('')}</select>${l.kind==='deck'?`<label class="row" style="gap:6px;flex:0 0 auto;font-size:15px" title="Neu hinzugefügte Karten landen im Side Deck"><input type="checkbox" id="lsd" style="width:auto;min-height:auto"${lF.sd?' checked':''}> Side Deck</label>`:''}<label class="row" style="gap:6px;flex:0 0 auto;font-size:15px"><input type="checkbox" id="lnv" style="width:auto;min-height:auto"${lF.nv?' checked':''}> nur ohne Version</label><label class="row" style="gap:6px;flex:0 0 auto;font-size:15px" title="Nach dem Hinzufügen zur neuen Karte scrollen"><input type="checkbox" id="ljump" style="width:auto;min-height:auto"${localStorage.getItem('ygo-jump')==='1'?' checked':''}> zur neuen Karte springen</label></div>
  <div id="ltab"></div>`;
  for(const b of v.querySelectorAll('[data-lv]'))b.onclick=()=>{lF.v=b.dataset.lv;localStorage.setItem('ygo-lview',lF.v);for(const x of v.querySelectorAll('[data-lv]'))x.className=x===b?'pri':'ghost';lvSync();drawLoc(true)};
  const lvSync=()=>{for(const k of ['#lnv','#ljump']){const l=$(k)?.closest('label');if(l)l.style.display=lF.v==='grid'?'none':''}};lvSync();
  $('#lq').oninput=e=>{lF.q=e.target.value;drawLoc(true);$('#lq').focus()};$('#lso').onchange=e=>{lF.s=e.target.value;drawLoc(true)};$('#lnv').onchange=e=>{lF.nv=e.target.checked;drawLoc(true)};$('#ljump').onchange=e=>localStorage.setItem('ygo-jump',e.target.checked?'1':'0');{const sd=$('#lsd');if(sd)sd.onchange=e=>{lF.sd=e.target.checked;toast(lF.sd?'Neue Karten kommen ins Side Deck':'Neue Karten kommen ins Main/Extra Deck')}}
  $('#edl').onclick=()=>locDialog(id);$('#artb').onclick=()=>artDlg(id);drawPresence();$('#imp').onclick=()=>importDlg(id);$('#exp').onclick=()=>exportLoc(id);
  autocomplete($('#add'),$('#acl'),c=>{const n=c.kind==='p'?{id:0,pr:c.p[0],n:c.p[1]}:c.kind==='z'?{id:0,n:c.n,z:1}:{id:c.id,...(c.art?{art:c.art}:{}),...(lF.sd&&isDeck(id)?{sd:1}:{})};LASTADD={loc:id,n,scroll:1};const one=()=>{let q=0;editCards(id,cs=>{const e=cs.find(x=>sameV(x,n));if(e)e.q=(+e.q||0)+1;else cs.push({...n,q:1})});drawLoc(true);q=+(locCards(id).find(x=>sameV(x,n))?.q||0);return q};
    const q=one();if(localStorage.getItem('ygo-jump')==='1')setTimeout(()=>$('#ltab tr.just')?.scrollIntoView({block:'center'}),120);againPop(cname(n),q,()=>one())},true);
  $('#add').addEventListener('input',()=>againPop());
  drawLoc(true);
}
/* Deck-Check nach TCG-Regeln: Main 40–60, Extra und Side je höchstens 15, Kopien laut Banlist (fehlende Karten der Soll-Liste zählen mit) */
let TCHK={},FMT=null;
fetch('data/formats.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(j=>{if(j){FMT=j;for(const k in FMT.f){const x=FMT.f[k];x.s=new Set(x.in||x.out);x.inc=!!x.in}rerender()}}).catch(()=>{});
const FMTS={tcg:{n:'TCG',d:'Advanced-Format mit aktueller TCG-Banlist'},ocg:{n:'OCG',d:'Asiatische Banlist und OCG-Kartenpool'},goat:{n:'GOAT',d:'Format von 2005 mit eigener Banlist'},edison:{n:'Edison',d:'Format von 2010, nur Kartenpool (keine Banlist-Daten)'},genesys:{n:'Genesys',d:'Punktesystem, keine Link- und Pendelmonster',g:'gp'},'genesys-ocg':{n:'Genesys (OCG)',d:'Genesys mit OCG-Punkteliste',g:'gpo'}};
const TRE=/turnier|tournament|competitive|kompetitiv|wettkampf|meta|torneo|tournoi|comp[eé]t/i;
const defFmt=()=>FMTS[TCHK._d]?TCHK._d:'tcg';
/* Format pro Deck: eigene Wahl ('off' oder Format), sonst Standardformat, wenn der Tag nach Turnier/Competitive klingt */
const tcOn=id=>{const v=TCHK[id];if(v===false||v==='off')return null;if(v===true)return defFmt();if(FMTS[v])return v;const l=LOCS.get(id);return TCHK._d!=='none'&&l&&(TRE.test(KINDS[l.kind]||'')||TRE.test(l.kind||''))?defFmt():null};
const viewFmt=()=>(curLoc&&LOCS.has(curLoc)&&tcOn(curLoc))||defFmt();
const mainId=id=>+(ALT[id]||id);
const banOf=(c,f)=>{if(!c)return null;const m=mainId(c.id);if(FMT&&FMT.b[f]){const b=FMT.b[f][m];return b??null}return f==='tcg'?c.b??null:null};
const gPts=(id,f)=>FMT?.[FMTS[f]?.g]?.[mainId(id)]||0;
const noGen=c=>c&&(c.f==='l'||/p$/.test(c.f||''));
const legal=(id,f)=>{const x=FMT?.f?.[f.startsWith('genesys')?(f==='genesys'?'tcg':'ocg'):f];if(!x)return true;const h=x.s.has(mainId(id));return x.inc?h:!h};
const capOf=id=>+(TCHK['c:'+id]??TCHK._cap??100);
async function setTc(patch){const next={...TCHK,...patch};TCHK=next;const {error}=await sb.from('settings').upsert({key:'tcheck',value:next,upd:Date.now()});if(error)toast('Speichern fehlgeschlagen: '+error.message)}
function deckCheckBox(id){const f=tcOn(id),dis=canWrite?'':' disabled';
  return `<div class="row" style="gap:10px;align-items:center;margin:0 0 10px;flex-wrap:wrap"><label class="tgl" style="margin:0"><input type="checkbox" id="tcon"${f?' checked':''}${dis}> Turnier-Check</label>
  ${f?`<select id="tcf" style="width:auto"${dis}>${Object.entries(FMTS).map(([k,x])=>`<option value="${k}"${k===f?' selected':''}>${x.n}</option>`).join('')}</select>${FMTS[f].g?`<label class="row" style="gap:6px;align-items:center;margin:0">Punktelimit <input id="tcc" type="number" min="0" step="1" value="${capOf(id)}" style="width:80px"${dis}></label>`:''}<span class="mut" style="font-size:13px">${FMTS[f].d}</span>`:''}</div>${f?deckCheck(id,f):''}`}
function wireDeckCheck(id){const dc=$('#dchk');if(!dc)return;dc.innerHTML=isDeck(id)&&SHOW('dcheck')?deckCheckBox(id):'';const re=()=>{wireDeckCheck(id);rerender()};
  const t=$('#tcon');if(t)t.onchange=async()=>{await setTc({[id]:t.checked?defFmt():'off'});re()};
  const sf=$('#tcf');if(sf)sf.onchange=async()=>{await setTc({[id]:sf.value});re()};
  const cc=$('#tcc');if(cc)cc.onchange=async()=>{await setTc({['c:'+id]:Math.max(0,+cc.value||0)});re()}}
function deckCheck(id,f){f=f||defFmt();const F=FMTS[f];const cs=locCards(id).filter(e=>e.id);if(!cs.length)return '';const c=deckCnt(id),P=[],cnt=new Map();
  for(const e of cs){const m=mainId(e.id);cnt.set(m,(cnt.get(m)||0)+(+e.q||0))}
  if(c.MD<40)P.push(`Main Deck hat nur ${c.MD} Karten (mindestens 40)`);if(c.MD>60)P.push(`Main Deck hat ${c.MD} Karten (höchstens 60)`);
  if(c.ED>15)P.push(`Extra Deck hat ${c.ED} Karten (höchstens 15)`);if(c.SD>15)P.push(`Side Deck hat ${c.SD} Karten (höchstens 15)`);
  let pts=0;const pl=[];
  for(const [m,n] of cnt){const k=card(m),nm=esc(k?.en||'#'+m);
    if(F.g&&noGen(k)){P.push(`${nm}: Link- und Pendelmonster sind in ${F.n} nicht erlaubt`);continue}
    if(FMT&&!legal(m,f)){P.push(`${nm}: in ${F.n} nicht erlaubt`);continue}
    const b=F.g?null:banOf(k,f),lim=b!=null?b:3;if(n>lim)P.push(`${nm}: ${n}× im Deck, erlaubt ${lim===0?'keine (verboten)':lim+'×'}`);
    if(F.g){const p=gPts(m,f);if(p){pts+=p*n;pl.push([nm,n,p])}}}
  let G='';if(F.g){const cap=capOf(id);if(pts>cap)P.push(`${pts} Punkte, erlaubt sind ${cap}`);
    G=`<div class="gpts"><b>${pts} / ${cap} Punkte</b>${pl.length?`<span class="mut"> · ${pl.sort((a,b)=>b[1]*b[2]-a[1]*a[2]).map(([n,q,p])=>`${n} ${q}× ${p}`).join(' · ')}</span>`:''}</div>`}
  if(!FMT&&f!=='tcg')P.push('Formatdaten werden noch geladen');
  return (P.length?`<div class="dchk bad"><b>Nicht turnierfähig (${F.n})</b><ul>${P.map(p=>`<li>${p}</li>`).join('')}</ul></div>`:`<div class="dchk ok">✓ Turnierfähig in ${F.n}${F.g?'':' nach aktueller Banlist'}</div>`)+G}
function grouped(order){const out=[];let sec='';
  for(const [sk,sn,g,gn] of GRPS){const rows=order.filter(([e])=>grpOf(e)===g);if(!rows.length)continue;
    if(sec!==sk){sec=sk;const all=order.filter(([e])=>GRPS.find(x=>x[2]===grpOf(e))[0]===sk);out.push({h:`<tr class="gsec"><td colspan="${SHOW('kp')?7:6}">${sn} <span class="mut">(${all.reduce((a,[e])=>a+(+e.q||0),0)})</span></td></tr>`})}
    if(sk!=='rest2'&&sk!=='side')out.push({h:`<tr class="grp"><td colspan="${SHOW('kp')?7:6}">${gn} <span class="mut">(${rows.reduce((a,[e])=>a+(+e.q||0),0)})</span></td></tr>`});
    for(const r of rows)out.push({row:r})}
  return out}
/* Deck-Building-Modus: Kartenbilder je Bereich, Preise nur pro Bereich (MD/ED/SD) */
function deckGrid(order,id){const deck=isDeck(id),G={MD:[],ED:[],SD:[],X:[]},ok=g=>({m:0,S:1,T:2,f:3,s:4,x:5,l:6}[g]??9);
  for(const [e,i] of order){const g=grpOf(e);(g==='D'?G.SD:/^[mST]$/.test(g)?G.MD:/^[fsxl]$/.test(g)?G.ED:G.X).push([e,i,g])}
  for(const k in G)G[k].sort((a,b)=>ok(a[2])-ok(b[2]));
  const gf=tcOn(id),GF=gf&&FMTS[gf]?.g?gf:null,pts=L=>GF?L.reduce((a,[e])=>a+(e.id?gPts(e.id,GF)*(+e.q||0):0),0):0;
  const cnt=L=>L.reduce((a,[e])=>a+(+e.q||0),0),val=L=>L.reduce((a,[e])=>a+(e.mi?0:unit(e)*(+e.q||0)),0);
  const tile=([e,i])=>{const c=e.id&&card(e.id),n=Math.max(1,+e.q||0),t=`${cname(e)}${e.s?' · '+e.s:''}${e.ra?' · '+e.ra:''}`;
    return Array.from({length:n},()=>`<div class="gc${e.mi?' miss':''}" data-i="${i}"${e.id?` data-cid="${+e.id}" data-art="${esc(String(artId(e)))}"`:''} title="${esc(t+'\n'+_t('Klick: +1 Kopie · Strg+Klick oder Strg+Rechtsklick: Main/Extra ↔ Side · Rechtsklick oder ✕: eine Kopie entfernen'))}">${e.id?`<img src="${thumbUrl(artId(e))}" alt="${esc(cname(e))}" loading="lazy" referrerpolicy="no-referrer">`:`<span class="gx">${esc(cname(e))}</span>`}${c?banB(c):''}${canWrite?'<button type="button" class="gdel" title="Eine Kopie entfernen" aria-label="Eine Kopie entfernen">✕</button>':''}</div>`).join('')};
  const sec=(k,n,L,cls)=>!L.length&&k==='X'?'':`<section class="gsec ${cls}"><h3><span>${n}</span> <b>${cnt(L)}</b>${GF&&L.length?`<span class="gpt" title="${esc(FMTS[GF].n)}-Punkte">${pts(L)} P</span>`:''}<span class="sp"></span><span class="eur">${esc(eur(val(L)))}</span></h3><div class="gcards">${L.map(tile).join('')||'<span class="mut">Leer</span>'}</div></section>`;
  const M=G.MD,cm=M.filter(x=>x[2]==='m'),cS=M.filter(x=>x[2]==='S'),cT=M.filter(x=>x[2]==='T');
  return `<div class="dgrid"><aside class="gstat">${GF?(()=>{const tp=pts([...M,...G.ED,...G.SD]),cap=capOf(id);return `<span class="stg${tp>cap?' over':''}" title="${esc(FMTS[GF].n)}: ${tp} / ${cap} Punkte"><b>${tp}</b><small>/ ${cap}</small></span>`})():''}<span class="st0" title="Main Deck">${cnt(M)}</span><span class="st1" title="Monster">${cnt(cm)}</span><span class="st2" title="Zauber">${cnt(cS)}</span><span class="st3" title="Fallen">${cnt(cT)}</span></aside><div>
  ${deck?sec('MD','Main Deck',M,'gmd')+sec('ED','Extra Deck',G.ED,'ged')+sec('SD','Side Deck',G.SD,'gsd'):sec('MD','Karten',[...M,...G.ED,...G.SD],'gmd')}${sec('X','Produkte & Zubehör',G.X,'gx2')}
  <p class="mut" style="font-size:14px;margin-top:10px">Gesamtwert <b class="eur">${esc(eur(val([...M,...G.ED,...G.SD,...G.X])))}</b>. Preise, Versionen und Anzahl bearbeitest du in der Listenansicht. Klick auf eine Karte: eine Kopie mehr. Strg+Klick oder Strg+Rechtsklick: zwischen Main/Extra und Side Deck verschieben. Rechtsklick (am Handy lange drücken) oder ✕: eine Kopie entfernen.</p></div></div>`}
/* Deck-Building: Klick = +1 Kopie, Strg+Klick/Strg+Rechtsklick = eine Kopie Main/Extra <-> Side, Rechtsklick/Shift+Klick/✕ = eine Kopie entfernen */
function gcAct(i,a){if(!canWrite)return;const cs0=locCards(curLoc),c=cs0[i];if(!c)return;const nm=cname(c),deck=isDeck(curLoc),m=c.id?mainId(c.id):null;
  if(a==='add'&&deck&&m&&cs0.reduce((s,x)=>s+(x.id&&mainId(x.id)===m?+x.q||0:0),0)>=3){toast(_t('Höchstens 3 Kopien pro Deck'));return}
  if(a==='mv'&&!(deck&&c.id)){return}
  editCards(curLoc,cs=>{const x=cs[i];if(!x)return;
    if(a==='add'){x.q=(+x.q||0)+1;return}
    x.q=(+x.q||1)-1;
    if(a==='mv'){const n={...x,q:1};if(x.sd)delete n.sd;else n.sd=1;const t=cs.find(y=>y!==x&&sameV(y,n));if(t)t.q=(+t.q||0)+1;else cs.push(n)}
    if(x.q<=0)cs.splice(cs.indexOf(x),1)});
  drawLoc(true);toast((a==='add'?_t('+1: *'):a==='rm'?_t('Entfernt: *'):c.sd?_t('Ins Main/Extra Deck: *'):_t('Ins Side Deck: *')).replace('*',nm))}
document.addEventListener('contextmenu',e=>{const g=e.target.closest?.('#ltab .gc[data-i]');if(!g)return;e.preventDefault();gcAct(+g.dataset.i,e.ctrlKey||e.metaKey?'mv':'rm')});
document.addEventListener('click',e=>{const g=e.target.closest?.('#ltab .gc[data-i]');if(!g)return;e.preventDefault();const i=+g.dataset.i;
  if(e.target.closest('.gdel')||e.shiftKey)gcAct(i,'rm');else if(e.ctrlKey||e.metaKey)gcAct(i,'mv');else gcAct(i,'add')});
function drawLoc(force){
  const id=curLoc,t=$('#ltab');if(!t)return;
  if(!force&&t.contains(document.activeElement)){t.dataset.dirty=1;return}
  const cs=locCards(id);
  const nmi=cs.reduce((a,e)=>a+(e.mi?+e.q||0:0),0);
  $('#lsum').innerHTML=`<b>${locCount(id)}</b> Karten · Wert <b class="eur">${esc(eur(locVal(id)))}</b>${nmi?` · <span class="dn">${nmi} fehlen noch</span>`:''}`;
  wireDeckCheck(id);
  const q=norm(lF.q),FR='nerfsxlSTtkc',lhit=(e,q)=>{const c=e.id&&card(e.id),w=norm([cname(e),(c?.de||'')+' '+(c?.lo||''),e.s||'',e.ra||'',rarAb(e.ra),e.r||'',e.n||''].join(' '));return w.includes(q)||q.split(' ').every(t=>w.includes(t))};
  const LS={qn:(a,b)=>(+b[0].q||0)-(+a[0].q||0)||cname(a[0]).localeCompare(cname(b[0]),'de'),val:(a,b)=>unit(b[0])*b[0].q-unit(a[0])*a[0].q,unit:(a,b)=>unit(b[0])-unit(a[0]),name:(a,b)=>cname(a[0]).localeCompare(cname(b[0]),'de'),q:(a,b)=>b[0].q-a[0].q||cname(a[0]).localeCompare(cname(b[0]),'de'),
    set:(a,b)=>(a[0].s||'~').localeCompare(b[0].s||'~')||cname(a[0]).localeCompare(cname(b[0]),'de'),frame:(a,b)=>FR.indexOf((card(a[0].id)?.f||'?')[0])-FR.indexOf((card(b[0].id)?.f||'?')[0])||cname(a[0]).localeCompare(cname(b[0]),'de')};
  const order=cs.map((e,i)=>[e,i]).filter(([e])=>(!q||lhit(e,q))&&(!lF.nv||(e.id&&!e.s))).sort(LS[lF.s]||LS.name);
  if(lF.v==='grid'){t.innerHTML=cs.length?deckGrid(order,id):'<p class="mut">Noch keine Karten. Füge oben einzelne Karten hinzu oder füge eine ganze Liste ein.</p>';delete t.dataset.dirty;return}
  t.innerHTML=cs.length?`<table class="lt"><thead><tr><th>Anz.</th><th>Karte</th><th>Version (Set · Rarität)</th><th class="num">Preis/Stk</th>${SHOW('kp')?'<th class="num">Kaufpreis/Stk</th>':''}<th class="num">Summe</th><th></th></tr></thead><tbody>${(lF.g?grouped(order):order.map(x=>({row:x}))).map(o=>o.h?o.h:(([e,i])=>`<tr data-i="${i}" class="${SHOW('just')&&LASTADD&&LASTADD.loc===curLoc&&sameV(e,LASTADD.n)?'just':''}${e.mi?' miss':''}">
  <td><input class="q" type="number" ${isDeck(curLoc)?'min="1" max="3"':'min="0"'} inputmode="numeric" value="${esc(e.q)}" data-f="q" aria-label="Anzahl"></td><td><span class="cn">${e.id&&SHOW('thumbs')?`<button type="button" class="artb" data-a="art" title="Artwork wählen oder hochladen">${thumbImg(artId(e))}${artsOf(e.id).length>1?'<b>AA</b>':''}</button>`:''}${cellName(e)}</span>${e.mi?'<small class="misst">fehlt noch</small>':''}${e.lf?`<small class="lent">ausgeliehen aus ${esc(LOCS.get(e.lf)?.name||'gelöschter Liste')}</small>`:''}${e.pr?prodInh(e):''}</td>
  <td>${e.id?verSel(e):''}${lcSel(e)}</td>
  <td class="num"><input class="pr" inputmode="decimal" value="${e.p!=null?esc(String(e.p).replace('.',',')):''}" placeholder="${esc(unit({...e,p:null}).toFixed(2).replace('.',','))}" data-f="p" aria-label="Eigener Preis"></td>${SHOW('kp')?`<td class="num"><input class="pr" inputmode="decimal" value="${e.kp!=null?esc(String(e.kp).replace('.',',')):''}" placeholder="–" data-f="kp" aria-label="Kaufpreis pro Stück"></td>`:''}
  <td class="num eur">${e.mi?'<span class="mut">–</span>':esc(eur(unit(e)*e.q))}</td><td class="num">${e.lf?'<button type="button" class="sm rw" data-a="ret" title="Zurück in die Liste, aus der die Karte ausgeliehen ist">↩ Zurückgeben</button>':''}<button type="button" class="sm ghost rw mib${e.mi?' on':''}" data-a="mi" title="${e.mi?'Habe ich jetzt':'Als fehlend markieren (Soll-Liste)'}">${e.mi?'Fehlt':'Fehlt?'}</button>${e.id||e.pr||e.z?'':'<button type="button" class="sm rw" data-a="map">Zuordnen</button>'}${isDeck(curLoc)&&(e.id)?`<button type="button" class="sm ghost rw sdb${e.sd?' on':''}" data-a="sd" title="${e.sd?'Zurück ins Main/Extra Deck':'Ins Side Deck'}">${e.sd?'↩ Main':'Side'}</button>`:''}${isDeck(curLoc)?'':'<button type="button" class="sm ghost rw" data-a="mv" aria-label="Verschieben">Verschieben</button>'}<button type="button" class="sm ghost rw" data-a="rm" aria-label="Entfernen">✕</button></td></tr>`)(o.row)).join('')}</tbody></table>
  <p class="mut" style="font-size:14px">Wähle pro Zeile die Version (Set-Code und Rarität), dann gilt der Cardmarket-Preistrend genau dieses Drucks. Ohne Auswahl zählt die günstigste Version. „≈“ heißt: Cardmarket führt mehrere Raritäten im selben Set, die Zuordnung ist geschätzt. Ein eigener Preis im Preisfeld hat immer Vorrang.</p>`:'<p class="mut">Noch keine Karten. Füge oben einzelne Karten hinzu oder füge eine ganze Liste ein.</p>';
  if(!canWrite)for(const i of t.querySelectorAll('input,select'))i.disabled=true;
  delete t.dataset.dirty;
}
/* language / condition picker */
let PK=null;
function pkClose(){$('#lcpop')?.remove();PK=null}
document.addEventListener('click',e=>{
  const li=e.target.closest('#lcpop li');if(li&&PK){const {i,f,w}=PK,v=li.dataset.v;pkClose();const ed=cs=>{const c=cs[i];if(!c)return;if(v&&!(f==='c'&&v==='NM'))c[f]=v;else delete c[f]};
    if(w){whEdit(w,ed);drawWH()}else{editCards(curLoc,ed);drawLoc(true)}return}
  const b=e.target.closest('#ltab [data-pk],[data-whl] [data-pk]');if(!b){if(!e.target.closest('#lcpop'))pkClose();return}
  if(!canWrite)return;const tr=b.closest('tr[data-i]'),i=+tr.dataset.i,f=b.dataset.pk,w=tr.closest('[data-whl]')?.dataset.whl,cur=(w?WH[w]:locCards(curLoc))[i]?.[f]||(f==='c'?'NM':'');
  if(PK&&PK.b===b){pkClose();return}pkClose();
  const L=f==='lg'?LANGS:CONDS,ul=document.createElement('ul');ul.id='lcpop';ul.className='lcpop';
  ul.innerHTML=(f==='lg'?`<li data-v="" class="${cur?'':'on'}">${ADJ.d?flag(ADJ.d):''}<span class="mut">${ADJ.d?'Standard ('+esc(LANGS.find(x=>x[0]===ADJ.d)?.[1]||ADJ.d)+')':'Keine Angabe'}</span></li>`:'')+L.map(x=>`<li data-v="${x[0]}" class="${x[0]===cur?'on':''}">${f==='lg'?flag(x[0]):condB(x[0])}<span>${esc(x[1])}</span></li>`).join('');
  document.body.append(ul);const r=b.getBoundingClientRect();ul.style.left=Math.min(r.left,innerWidth-ul.offsetWidth-8)+'px';
  ul.style.top=(r.bottom+ul.offsetHeight+8>innerHeight?Math.max(8,r.top-ul.offsetHeight-4):r.bottom+4)+'px';PK={i,f,b,w,y:scrollY}});
addEventListener('scroll',()=>{if(PK&&Math.abs(scrollY-PK.y)>40)pkClose()},{passive:true});addEventListener('hashchange',pkClose);
function applyVer(c,v){const r=prints(c.id)[+v];if(v===''||!r){delete c.s;delete c.ra;delete c.pid}else{c.s=r[0];c.ra=r[1];if(r[3])c.pid=r[3];else delete c.pid}}
/* searchable version field */
const VS={inp:null,res:[],sel:0};
function vsShow(){const inp=VS.inp;if(!inp)return;const ul=inp.nextElementSibling;ul.classList.toggle('hide',!VS.res.length);
  ul.innerHTML=VS.res.map((o,j)=>`<li data-j="${j}" class="${j===VS.sel?'on':''}">${thumbImg(o.a)}<span>${o.ra?rarBadge(o.ra):''}${esc(o.t)}</span>${o.p&&canWrite?`<button type="button" class="vfix ghost sm" data-fix="${o.p}" title="Rarität dieser Version korrigieren">✎</button>`:''}</li>`).join('');ul.querySelector('li.on')?.scrollIntoView({block:'nearest'})}
function vsFilter(){const inp=VS.inp,tr=inp.closest('tr[data-i]'),w=tr.closest('[data-whl]')?.dataset.whl,e=(w?WH[w]:locCards(curLoc))[+tr.dataset.i];if(!e)return;const all=verOpts(e.id);
  const q=inp.value===inp.dataset.o?'':norm(inp.value),tk=q.split(' ').filter(Boolean);VS.res=tk.length?all.filter(o=>{const w=o.k.split(' ');return tk.every(t=>w.some(x=>x.startsWith(t)))}):all;VS.sel=0;vsShow()}
async function rarFix(o){const pid=+o.p;if(!pid)return;const v=prompt(_t('Rarität dieser Cardmarket-Version (gilt für alle Nutzer), z. B. „Ultra Rare (Overframe)“. Leer = zurücksetzen.'),o.ra||'');if(v===null)return;const n=v.trim();
  if(n)RARFIX[pid]=n;else delete RARFIX[pid];localStorage.setItem('ygo-rarfix',JSON.stringify(RARFIX));PCACHE.clear();
  for(const [lid] of LOCS)if(locCards(lid).some(e=>+e.pid===pid))editCards(lid,cs=>{for(const e of cs)if(+e.pid===pid){const r=prints(e.id).find(r=>r[3]===pid);if(r)e.ra=r[1]}});
  if(SETTINGS_OK!==false){const {error}=await sb.from('settings').upsert({key:'rarfix',value:RARFIX,upd:Date.now()});if(error)toast('Nur auf diesem Gerät gespeichert')}
  VS.res=[];vsShow();VS.inp?.blur();drawLoc(true);toast('Rarität gespeichert')}
function vsPick(o){const inp=VS.inp,tr=inp.closest('tr[data-i]'),i=+tr.dataset.i,w=tr.closest('[data-whl]')?.dataset.whl;inp.dataset.o=o.t;inp.value=o.t;VS.res=[];vsShow();inp.blur();
  if(w){whEdit(w,L=>{const c=L[i];if(c)applyVer(c,o.i)});drawWH();return}
  editCards(curLoc,cs=>{const c=cs[i];if(c)applyVer(c,o.i)});drawLoc(true)}
document.addEventListener('focusin',e=>{const inp=e.target.closest?.('input[data-vs]');if(!inp)return;VS.inp=inp;inp.dataset.o=inp.value;inp.select();vsFilter()});
document.addEventListener('input',e=>{if(e.target===VS.inp)vsFilter()});
document.addEventListener('keydown',e=>{if(e.target!==VS.inp)return;const n=VS.res.length;
  if(e.key==='ArrowDown'){VS.sel=Math.min(VS.sel+1,n-1);vsShow();e.preventDefault()}else if(e.key==='ArrowUp'){VS.sel=Math.max(VS.sel-1,0);vsShow();e.preventDefault()}
  else if(e.key==='Enter'){e.preventDefault();if(VS.res[VS.sel])vsPick(VS.res[VS.sel])}else if(e.key==='Escape'){VS.inp.value=VS.inp.dataset.o;VS.res=[];vsShow();VS.inp.blur()}});
document.addEventListener('mousedown',e=>{const fx=e.target.closest('.vac .vfix');if(fx&&VS.inp){e.preventDefault();e.stopPropagation();const o=VS.res[+fx.closest('li').dataset.j];setTimeout(()=>rarFix(o),0);return}
  const li=e.target.closest('.vac li');if(li&&VS.inp){e.preventDefault();vsPick(VS.res[+li.dataset.j])}});
document.addEventListener('focusout',e=>{if(e.target!==VS.inp)return;const inp=VS.inp;setTimeout(()=>{if(document.activeElement===inp)return;if(inp.dataset.o!=null)inp.value=inp.dataset.o;if(VS.inp===inp){VS.res=[];vsShow();VS.inp=null}
  const t=$('#ltab');if(t&&t.dataset.dirty&&!t.contains(document.activeElement))drawLoc(true)},150)});
document.addEventListener('change',e=>{const el=e.target,tr=el.closest('#ltab tr[data-i]');if(!tr||!el.dataset.f)return;const i=+tr.dataset.i,f=el.dataset.f;
  editCards(curLoc,cs=>{const c=cs[i];if(!c)return;if(f==='q'){c.q=Math.max(0,parseInt(el.value)||0);if(isDeck(curLoc)){c.q=Math.min(3,Math.max(1,c.q));if(el.value!==''&&+el.value!==c.q)el.value=c.q}}else if(f==='lg'||f==='c'){if(el.value)c[f]=el.value;else delete c[f]}else if(f==='v')applyVer(c,el.value);else if(f==='kp'){const v=parseFloat(el.value.replace(',','.'));if(isNaN(v))delete c.kp;else c.kp=v}else{const v=parseFloat(el.value.replace(',','.'));if(isNaN(v))delete c.p;else c.p=v}});
  drawLoc(f==='v'||f==='lg'||f==='c');
});
document.addEventListener('focusout',()=>setTimeout(()=>{const t=$('#ltab');if(t?.dataset.dirty&&!t.contains(document.activeElement))drawLoc(true)},0));
document.addEventListener('click',e=>{
  const go=e.target.closest('[data-go]');if(go){location.hash=go.dataset.go;return}
  const fd=e.target.closest('[data-find]');if(fd){sQ=fd.dataset.find;location.hash='suche';return}
  const b=e.target.closest('#ltab button[data-a]');if(!b)return;const i=+b.closest('tr').dataset.i;
  if(b.dataset.a==='sd'){const x=locCards(curLoc)[i];if(!x)return;const q=+x.q||0;
    const mv=n=>{editCards(curLoc,cs=>{const x=cs[i];if(!x)return;n=Math.min(n,+x.q||0);if(n<=0)return;const t={...x,q:0};if(t.sd)delete t.sd;else t.sd=1;
      const ex=cs.find((y,j)=>j!==i&&sameV(y,t));if(ex)ex.q=(+ex.q||0)+n;else cs.push({...t,q:n});x.q-=n;if(x.q<=0)cs.splice(cs.indexOf(x),1)});drawLoc(true)};
    if(q<=1){mv(1);return}
    openDlg(`<h2>${x.sd?'Zurück ins Main/Extra Deck':'Ins Side Deck'}</h2><p style="margin:0">${esc(cname(x))}: wie viele der ${q} Exemplare?</p><div class="row">${Array.from({length:q},(_,k)=>`<button type="button" class="${k===q-1?'pri':''}" data-n="${k+1}">${k+1}</button>`).join('')}<span class="sp"></span><button value="x" formnovalidate>Abbrechen</button></div>`,null);
    for(const bb of document.querySelectorAll('#dlgf [data-n]'))bb.onclick=()=>{$('#dlg').close();mv(+bb.dataset.n)};return}
  if(b.dataset.a==='art'){artDlg(i);return}
  if(b.dataset.a==='mi'){editCards(curLoc,cs=>{const c=cs[i];if(!c)return;if(c.mi)delete c.mi;else c.mi=1;const ex=cs.find((y,j)=>j!==i&&sameV(y,c));if(ex){ex.q=(+ex.q||0)+(+c.q||0);cs.splice(i,1)}});drawLoc(true);return}
  if(b.dataset.a==='ret'){returnCard(curLoc,i);return}
  if(b.dataset.a==='rm')editCards(curLoc,cs=>cs.splice(i,1)),drawLoc(true);else if(b.dataset.a==='map')mapDlg(curLoc,i);else moveDlg(curLoc,i);
});
function artDlg(i){const x=locCards(curLoc)[i];if(!x?.id)return;const L=artsOf(x.id),cur=artId(x),code=x.s,main=+(ALT[x.id]||x.id);
  openDlg(`<h2>Artwork wählen</h2><p class="mut" style="margin:0">${esc(cname(x))}${code?` · ${esc(code)}`:''}</p>
  <div class="arts artsel">${L.map((a,k)=>`<div class="artw"><button type="button" class="art${a===cur?' on':''}" data-art="${a}"><img src="${thumbUrl(a)}" alt="" referrerpolicy="no-referrer" onerror="this.style.visibility='hidden'"><span>${!k?'Original':OFA[a]?esc(OFA[a].t):/^ca-/.test(a)?'Eigenes Artwork':'Alternatives Artwork'}</span></button>${CUST[a]?`<button type="button" class="artdel" data-del="${a}" title="Eigenes Artwork löschen">✕</button>`:''}</div>`).join('')}
  <label class="art artup"><input type="file" accept="image/*" id="artfile" hidden><span class="plus">＋</span><span>Eigenes Artwork hochladen</span></label></div>
  <p class="mut" style="margin:0;font-size:13px">Gilt nur für diese Zeile. Hast du dieselbe Karte in beiden Artworks, entsteht pro Artwork eine eigene Zeile.</p>
  <div class="row"><span class="sp"></span><button value="x" formnovalidate>Abbrechen</button></div>`,null);
  const apply=(a,n)=>{const wasNew=LASTADD&&LASTADD.loc===curLoc&&sameV(x,LASTADD.n);editCards(curLoc,cs=>{const c=cs[i];if(!c)return;n=Math.min(n,+c.q||0);if(n<=0)return;const t={...c,q:0};if(a===main)delete t.art;else t.art=a;
      if(n>=(+c.q||0)){const ex=cs.find((y,j)=>j!==i&&sameV(y,t));if(ex){ex.q=(+ex.q||0)+n;cs.splice(i,1)}else{if(t.art)c.art=t.art;else delete c.art}}
      else{const ex=cs.find((y,j)=>j!==i&&sameV(y,t));if(ex)ex.q=(+ex.q||0)+n;else cs.push({...t,q:n});c.q-=n}
      if(wasNew){LASTADD.n={...LASTADD.n};if(t.art)LASTADD.n.art=t.art;else delete LASTADD.n.art}});drawLoc(true)};
  const choose=a=>{$('#dlg').close();apply(a,+x.q||0)};
  for(const bb of document.querySelectorAll('#dlgf [data-art]'))bb.onclick=()=>choose(AN(bb.dataset.art));
  for(const bb of document.querySelectorAll('#dlgf [data-del]'))bb.onclick=async()=>{const k=bb.dataset.del;if(!confirm(_t('Eigenes Artwork löschen?')))return;delete CUST[k];localStorage.setItem('ygo-cust',JSON.stringify(CUST));
    for(const [c,v] of Object.entries(ARTMAP))if(v===k)delete ARTMAP[c];saveArtmap();if(SETTINGS_OK!==false)await sb.from('settings').delete().eq('key',k);$('#dlg').close();drawLoc(true);toast('Artwork gelöscht')};
  $('#artfile').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const img=await shrinkImg(f);const k='ca-'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
    CUST[k]={id:main,img};localStorage.setItem('ygo-cust',JSON.stringify(CUST));
    if(SETTINGS_OK!==false){const {error}=await sb.from('settings').upsert({key:k,value:CUST[k],upd:Date.now()});if(error)toast('Artwork nur auf diesem Gerät gespeichert')}
    choose(k);toast('Eigenes Artwork gespeichert')}catch(err){toast('Bild konnte nicht gelesen werden')}}}
function shrinkImg(f){return new Promise((ok,no)=>{const u=URL.createObjectURL(f),im=new Image();im.onload=()=>{const W=240,H=350,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
  const r=Math.max(W/im.width,H/im.height),w=im.width*r,h=im.height*r;g.drawImage(im,(W-w)/2,(H-h)/2,w,h);URL.revokeObjectURL(u);ok(cv.toDataURL('image/jpeg',.82))};im.onerror=()=>{URL.revokeObjectURL(u);no()};im.src=u})}
function returnCard(at,i){const e=locCards(at)[i];if(!e?.lf)return;const to=e.lf;if(!LOCS.has(to)){toast('Die Ursprungsliste gibt es nicht mehr');editCards(at,cs=>{if(cs[i])delete cs[i].lf});drawLoc(true);return}
  const ne={...e};delete ne.lf;editCards(to,cs=>{const t=cs.find(x=>sameV(x,ne));if(t)t.q=(+t.q||0)+(+e.q||0);else cs.push(ne)});editCards(at,cs=>cs.splice(i,1));drawLoc(true);if(route()==='auswertung')render();toast((+e.q||0)+'× zurück nach '+LOCS.get(to).name)}
function moveDlg(from,i){
  const e=locCards(from)[i];if(!e)return;const others=[...LOCS.entries()].filter(([id])=>id!==from).sort((a,b)=>a[1].name.localeCompare(b[1].name,'de'));
  if(!others.length){toast('Lege zuerst eine zweite Liste an');return}
  openDlg(`<h2>${esc(cname(e))} verschieben</h2><label>Anzahl<input name="q" type="number" min="1" max="${esc(e.q)}" value="${esc(e.q)}"></label>
  <label>Nach<select name="to">${others.map(([id,l])=>`<option value="${esc(id)}">${esc(l.name)} (${esc(KINDS[l.kind]||'')})</option>`).join('')}</select></label>
  ${e.lf?'':'<label class="row" style="gap:8px"><input type="checkbox" name="lend" style="width:auto;min-height:auto"> Nur ausleihen (die Karte merkt sich, woher sie kommt, und lässt sich zurückgeben)</label>'}
  <div class="row"><span class="sp"></span><button value="x" formnovalidate>Abbrechen</button><button class="pri" value="ok">Verschieben</button></div>`,f=>{
    const q=Math.min(+e.q,Math.max(1,parseInt(f.q.value)||1)),to=f.to.value,ne={...e};if(f.lend?.checked)ne.lf=from;else if(ne.lf===to)delete ne.lf;
    editCards(to,cs=>{const t=cs.find(x=>sameV(x,ne));if(t)t.q=(+t.q||0)+q;else cs.push({...ne,q})});
    editCards(from,cs=>{const c=cs[i];if(!c)return;c.q-=q;if(c.q<=0)cs.splice(i,1)});drawLoc(true);toast(q+'× verschoben nach '+LOCS.get(to).name);
  });
}
function parseList(txt){
  const lines=txt.split(/\r?\n/),ok=[],bad=[];let ydk=false;
  for(let raw of lines){let s=raw.trim();if(!s||/^(#|!|\/\/)/.test(s)){if(/^#(main|extra|created)|^!side/i.test(s))ydk=true;continue}
    if(/^(main|extra|side|monster|spell|trap|zauber|falle|monster)[^a-z]*(deck)?[^a-z]*\d*:?$/i.test(s))continue;
    if(/^\d{5,9}$/.test(s)){const c=card(s);if(c){const x=ok.find(o=>o.c===c);x?x.q++:ok.push({c,q:1})}else bad.push({n:s,q:1});continue}
    let q=1,m;if(m=s.match(/^(\d+)\s*[x×]?\s+(.+)$/i)){q=+m[1];s=m[2]}else if(m=s.match(/^(.+?)\s+[x×]?\s*(\d+)$/i)){q=+m[2];s=m[1]}
    let code='',rar='';const pm=s.match(/\s*\(([^)]*)\)\s*$/);if(pm){s=s.slice(0,pm.index).trim();const cm=pm[1].match(/[A-Z0-9]{2,5}-[A-Z]{0,2}\d{2,3}/i);if(cm){code=normCode(cm[0]);rar=pm[1].replace(cm[0],'').trim().toLowerCase()}}
    let c=matchName(s),r=null;
    if(code){const hits=codeIdx().get(code)||[];const own=c?hits.filter(x=>x[0]===c.id):[];const pool=own.length?own:(c?[]:hits);
      if(pool.length){if(!c)c=card(pool[0][0]);r=(rar&&pool.find(x=>x[1][1].toLowerCase()===rar)||pool[0])[1]}}
    if(c){const x=ok.find(o=>o.c===c&&o.r===r);x?x.q+=q:ok.push({c,q,r})}else bad.push({n:s+(code?' ('+code+')':''),q});
  }
  return {ok,bad,ydk};
}
let CODEIDX=null;
const normCode=x=>{x=x.toUpperCase();const m=x.match(/^([A-Z0-9]{2,5})-([A-Z]{0,2})(\d{2,3})$/);return m?m[1]+'-'+(m[2]?'EN':'')+m[3]:x};
function codeIdx(){if(CODEIDX)return CODEIDX;CODEIDX=new Map();for(const id in PRINTS)for(const r of PRINTS[id]){const k=normCode(r[0]);if(!CODEIDX.has(k))CODEIDX.set(k,[]);CODEIDX.get(k).push([+id,r])}return CODEIDX}
function importDlg(id){
  openDlg(`<h2>Liste einfügen</h2><p class="mut" style="margin:0">Eine Karte pro Zeile, z. B. „3 Ash Blossom &amp; Joyous Spring“, „Aschblüte &amp; Fröhlicher Frühling x2“ oder einfach der Name. Ein Set-Code in Klammern wählt die Version, z. B. „1 Ash Blossom &amp; Joyous Spring (RA01-EN008)“. Auch der Inhalt einer .ydk-Datei funktioniert.</p>
  <textarea name="t" placeholder="3 Ash Blossom &amp; Joyous Spring&#10;2 Called by the Grave&#10;1 Accesscode Talker"></textarea><div id="prev"></div>
  <div class="row"><span class="sp"></span><button value="x" formnovalidate>Abbrechen</button><button type="button" id="chk">Prüfen</button><button class="pri" value="ok">Hinzufügen</button></div>`,f=>{
    const r=parseList(f.t.value),addBad=f.querySelector('[name=bad]')?.checked;
    editCards(id,cs=>{for(const {c,q,r:pr} of r.ok){const n={id:c.id,...(lF.sd&&isDeck(id)?{sd:1}:{})};if(pr){n.s=pr[0];n.ra=pr[1];if(pr[3])n.pid=pr[3]}const e=cs.find(x=>sameV(x,n));e?e.q+=q:cs.push({...n,q})}
      if(addBad)for(const b of r.bad)cs.push({id:0,n:b.n,q:b.q})});drawLoc(true);toast(r.ok.reduce((s,o)=>s+o.q,0)+' Karten hinzugefügt');
  });
  $('#chk').onclick=()=>{const r=parseList($('#dlgf').t.value);
    $('#prev').innerHTML=`<p><b>${r.ok.reduce((s,o)=>s+o.q,0)}</b> Karten erkannt (${r.ok.length} verschiedene), Wert ${esc(eur(r.ok.reduce((s,o)=>s+o.q*(o.r&&o.r[4]!=null?o.r[4]:mkt(o.c.id)),0)))}.</p>${r.bad.length?`<p style="color:var(--bad)">Nicht erkannt: ${r.bad.map(b=>esc(b.q+'× '+b.n)).join(', ')}</p><label class="row"><input type="checkbox" name="bad" style="width:auto;min-height:auto"> Trotzdem als eigene Einträge übernehmen</label>`:''}`};
}
function deckParts(id){const main=[],extra=[],side=[];let skip=0;
  for(const e of locCards(id)){if(!e.id){skip+=+e.q||0;continue}const g=grpOf(e),n=Math.max(0,+e.q||0);if(g==='D'){for(let i=0;i<n;i++)side.push(+e.id);continue}if(!/^[mSTfsxl]$/.test(g)){skip+=n;continue}
    for(let i=0;i<n;i++)(/^[fsxl]$/.test(g)?extra:main).push(+e.id)}
  const ord=x=>GRPS.findIndex(g=>g[2]===grpOf({id:x}));main.sort((a,b)=>ord(a)-ord(b));extra.sort((a,b)=>ord(a)-ord(b));return {main,extra,side,skip}}
const ydkeOf=a=>{const u=new Uint8Array(a.length*4);const v=new DataView(u.buffer);a.forEach((x,i)=>v.setUint32(i*4,x,true));let s='';for(const c of u)s+=String.fromCharCode(c);return btoa(s)};
function exportLoc(id){const l=LOCS.get(id),{main,extra,side,skip}=deckParts(id);
  const txt=l.name+'\n'+locCards(id).map(e=>`${e.q} ${cname(e)}${e.s?' ('+e.s+' '+(e.ra||'')+')':''}`).join('\n');
  const ydk=`#created by YGO-Collection\n#main\n${main.join('\n')}${main.length?'\n':''}#extra\n${extra.join('\n')}${extra.length?'\n':''}!side\n${side.join('\n')}${side.length?'\n':''}`;
  const ydke=`ydke://${ydkeOf(main)}!${ydkeOf(extra)}!${ydkeOf(side)}!`;
  const copy=(t,m)=>navigator.clipboard.writeText(t).then(()=>toast(m),()=>{$('#exo').value=t;$('#exo').classList.remove('hide');$('#exo').select()});
  openDlg(`<h2>Deck exportieren</h2>
  <p style="margin:0"><b>${main.length}</b> Karten im Main Deck, <b>${extra.length}</b> im Extra Deck${side.length?`, <b>${side.length}</b> im Side Deck`:''}.${skip?` ${skip} eigene oder unbekannte Einträge werden ausgelassen.`:''}${main.length&&(main.length<40||main.length>60)?' <span style="color:var(--bad)">Hinweis: Ein Main Deck braucht 40 bis 60 Karten.</span>':''}${extra.length>15?' <span style="color:var(--bad)">Hinweis: Das Extra Deck hat mehr als 15 Karten.</span>':''}</p>
  <div class="exp"><button type="button" id="xpdf"><b>Preisübersicht als PDF</b><span>Alle Karten mit Set, Rarität, Sprache, Zustand, Einzel- und Gesamtpreis. Zum Drucken oder Weitergeben.</span></button>
  <button type="button" id="xxls"><b>Preisübersicht als Excel</b><span>Dieselben Infos als .xlsx-Tabelle mit Filter, Set-Namen und Passcodes zum Weiterrechnen.</span></button>
  <button type="button" id="xydk"><b>.ydk-Datei herunterladen</b><span>Für YGO Omega, Duelingbook und EDOPro. Dort im Deck-Editor „Import“ bzw. „Upload“ wählen.</span></button>
  <button type="button" id="xydke"><b>YDKe-Code kopieren</b><span>Für YGO Omega und EDOPro: Code kopieren und im Deck-Editor einfügen.</span></button>
  <button type="button" id="xtxt"><b>Als Text kopieren</b><span>Liste mit Anzahl, Namen und Set-Code, z. B. für Nachrichten.</span></button></div>
  <textarea id="exo" class="hide" readonly></textarea>
  <div class="row"><span class="sp"></span><button value="x" formnovalidate>Schließen</button></div>`,null);
  $('#xydk').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([ydk],{type:'text/plain'}));a.download=(l.name.replace(/[\\/:*?"<>|]+/g,'_').trim()||'deck')+'.ydk';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000);toast('.ydk-Datei gespeichert')};
  $('#xydke').onclick=()=>copy(ydke,'YDKe-Code kopiert');$('#xpdf').onclick=()=>priceExport(id,'pdf');$('#xxls').onclick=()=>priceExport(id,'xlsx');$('#xtxt').onclick=()=>copy(txt,'Liste kopiert')}
const withArts=L=>L.flatMap(c=>{const A=artsOf(c.id);return A.length>1?[c,...A.slice(1).map((a,k)=>({...c,art:a,alt:k+1,altn:A.length}))]:[c]});
let LASTADD=null;
window.addEventListener('hashchange',()=>{if(LASTADD&&location.hash!=='#ort-'+LASTADD.loc)LASTADD=null});
/* Hover-Vorschau mit englischem Kartentext */
let TEXTS=null,TXP=null;
let TEXTL={};
function loadTexts(){if(!TXP){const ll=/^(de|fr|it|pt|es|ja|ko)$/.test(I18N.lang)&&SHOW('locnames');TXP=Promise.all([fetch('data/texts.json',{cache:'no-cache'}).then(r=>r.json()).then(j=>{TEXTS=j.t||{}}),ll?fetch(`data/texts-${I18N.lang}.json`,{cache:'no-cache'}).then(r=>r.json()).then(j=>{TEXTL=j.t||{}}).catch(()=>{}):null]).catch(()=>{TEXTS={};TXP=null})}return TXP}
function tipHtml(id,art){const c=card(id),m=+(ALT[id]||id),t=TEXTS?.[m]||TEXTS?.[id];if(!c&&!t)return '';
  const st=t?[t[6],t[5],t[4]!=null?(/link/i.test(t[0])?'LINK-':'★ ')+t[4]:'',t[7]!=null?'Scale '+t[7]:''].filter(Boolean).join(' · '):'';
  const ad=t&&t[2]!=null?`ATK ${t[2]}${t[3]!=null?' / DEF '+t[3]:''}`:'';
  const big=a=>/^ca-/.test(a)?thumbUrl(a):`https://images.ygoprodeck.com/images/cards/${+a}.jpg`;
  return `<img src="${big(art||m)}" alt="" referrerpolicy="no-referrer" onerror="this.style.display='none'"><div><b translate="no">${esc(lname(c)||'')}</b>${t?`<small>${esc(t[0])}${st?' · '+esc(st):''}</small>`:''}${t?`<p translate="no">${esc(TEXTL[m]||t[1]).replace(/\r?\n/g,'<br>')}</p>`:'<p class="mut">Text wird geladen…</p>'}${ad?`<small class="tad">${ad}</small>`:''}</div>`}
const TIP={el:null,id:0,art:0};
function tipPlace(x,y){const el=TIP.el;if(!el)return;const w=el.offsetWidth,h=el.offsetHeight;let l=x+18,t=y+14;if(l+w>innerWidth-8)l=Math.max(8,x-w-18);if(t+h>innerHeight-8)t=Math.max(8,innerHeight-h-8);el.style.left=l+'px';el.style.top=t+'px'}
{
  document.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse'||!SHOW('tip'))return;const n=e.target.closest?.('[data-cid]');if(!n){if(TIP.el&&!e.target.closest?.('#ctip')){TIP.el.remove();TIP.el=null;TIP.id=0}return}
    const id=+n.dataset.cid,art=n.dataset.art||'';if(TIP.el&&TIP.id===id&&TIP.art===art)return;TIP.id=id;TIP.art=art;
    if(!TIP.el){TIP.el=document.createElement('div');TIP.el.id='ctip';TIP.el.className='ctip';document.body.append(TIP.el)}
    TIP.el.innerHTML=tipHtml(id,AN(art||0)||0);tipPlace(e.clientX,e.clientY);
    if(!TEXTS)loadTexts().then(()=>{if(TIP.el&&TIP.id===id){TIP.el.innerHTML=tipHtml(id,AN(art||0)||0)}})});
  document.addEventListener('mousemove',e=>{if(TIP.el)tipPlace(e.clientX,e.clientY)},{passive:true});
  addEventListener('scroll',()=>{if(TIP.el){TIP.el.remove();TIP.el=null;TIP.id=0}},{passive:true});
}
function againPop(name,q,more){let el=$('#again');clearTimeout(againPop.t);if(!name||!SHOW('again')){el?.remove();return}
  if(!el){el=document.createElement('div');el.id='again';el.className='again';document.body.append(el)}
  const place=()=>{const r=$('#add')?.getBoundingClientRect();if(!r){el.remove();return}el.style.left=(r.left+scrollX)+'px';el.style.top=(r.bottom+scrollY+6)+'px'};
  const draw=q=>{el.innerHTML=`<span>„${esc(name)}“ · jetzt <b>${q}×</b> in der Liste</span><button type="button" class="pri">+1 weitere Kopie</button>`;
    el.querySelector('button').onmousedown=e=>{e.preventDefault()};el.querySelector('button').onclick=()=>{const n=more();draw(n);arm()}};
  const arm=()=>{clearTimeout(againPop.t);againPop.t=setTimeout(()=>el.remove(),5000)};
  draw(q);place();arm()}
window.addEventListener('hashchange',()=>againPop());
function autocomplete(inp,ul,pick,xtra){
  let res=[],sel=0;const show=()=>{ul.classList.toggle('hide',!res.length);ul.innerHTML=res.map((c,i)=>c.kind==='p'?`<li data-i="${i}" class="${i===sel?'on':''}"><span class="pico">📦</span><span>${esc(c.p[1])}<small class="mut" style="display:block;font-size:13px">Produkt · ${esc(c.p[2])}</small></span><span class="num eur">${c.p[3]!=null?esc(eur(c.p[3])):'kein Preis'}</span></li>`:c.kind==='z'?`<li data-i="${i}" class="${i===sel?'on':''}"><span class="pico">＋</span><span>„${esc(c.n)}“ als Zubehör hinzufügen<small class="mut" style="display:block;font-size:13px">z. B. Playmat, Sleeves, Deckbox, Münzen, Würfel – Preis trägst du selbst ein</small></span></li>`:`<li data-i="${i}" data-cid="${+c.id}" class="${i===sel?'on':''}${c.alt?' altr':''}">${thumbImg(c.art||c.id)}<i class="fr fr-${esc(c.f)}"></i><span>${banB(card(c.id))}<span translate="no">${esc(lname(card(c.id)||c))}</span>${c.alt?`<small class="mut" style="display:block;font-size:13px">Alternatives Artwork${c.alt>1||c.altn>2?' '+c.alt:''}</small>`:lname(card(c.id)||c)!==c.en?`<small class="mut" style="display:block;font-size:13px" translate="no">${esc(c.en)}</small>`:''}</span><span class="num eur">${esc(eur(mkt(c.id)))}</span></li>`).join('')};
  inp.oninput=()=>{res=search(inp.value);if(xtra){const v=inp.value.trim();res=[...res,...psearch(v).map(p=>({kind:'p',p}))];if(v.length>=2)res.push({kind:'z',n:v})}sel=0;show()};
  inp.onkeydown=e=>{if(e.key==='ArrowDown'){sel=Math.min(sel+1,res.length-1);show();e.preventDefault()}else if(e.key==='ArrowUp'){sel=Math.max(sel-1,0);show();e.preventDefault()}else if(e.key==='Enter'&&res[sel]){e.preventDefault();pick(res[sel]);inp.value='';res=[];show()}else if(e.key==='Escape'){res=[];show()}};
  ul.onmousedown=e=>{const li=e.target.closest('li');if(li){e.preventDefault();pick(res[+li.dataset.i]);inp.value='';res=[];show();inp.focus()}};
  inp.onblur=()=>setTimeout(()=>{res=[];show()},150);
}
let sQ='',sS='q',sMin='',sR='';
function vSuche(v){
  v.innerHTML=`<h2>Wo liegt welche Karte?</h2><input id="sq" placeholder="Karte, Produkt oder Zubehör suchen…" value="${esc(sQ)}" autocomplete="off">
  <div class="row" style="margin-top:10px"><select id="ss" style="flex:1 1 160px">${[['q','Meiste Exemplare'],['v','Höchster Gesamtwert'],['u','Höchster Preis/Stück'],['n','Name A–Z']].map(([k,n])=>`<option value="${k}"${sS===k?' selected':''}>${n}</option>`).join('')}</select><label class="row" style="gap:6px;flex:1 1 200px;font-size:15px">ab<input id="smin" inputmode="decimal" placeholder="0,00" value="${esc(sMin)}" style="width:90px"> € pro Stück</label><select id="srar" style="flex:1 1 200px" aria-label="Rarität"></select></div>
  <p class="mut" style="font-size:14px;margin:6px 0 0">Tipp: Du kannst die Rarität auch mit eintippen, z. B. „Blue-Eyes secret“ oder „ash qcsr“. Ohne Namen, aber mit Rarität oder Mindestpreis siehst du alle passenden Karten deiner Sammlung.</p><div id="sres" style="margin-top:16px"></div>`;
  const rars=[...new Set(allHoldings().map(h=>h.e.ra||''))].filter(Boolean).sort((a,b)=>a.localeCompare(b,'de'));if(sR&&sR!=='-'&&!rars.includes(sR))sR='';
  $('#srar').innerHTML=`<option value="">Alle Raritäten</option><option value="-"${sR==='-'?' selected':''}>Ohne Version (Rarität offen)</option>`+rars.map(x=>`<option${x===sR?' selected':''}>${esc(x)}</option>`).join('');
  const hay=h=>{const c=h.e.id&&card(h.e.id);return norm([cname(h.e),(c?.de||'')+' '+(c?.lo||''),h.e.ra||'',rarAb(h.e.ra),h.e.s||'',(h.e.s||'').split('-')[0]].join(' '))};
  const draw=()=>{const q=norm(sQ),mn=parseFloat(String(sMin).replace(',','.'))||0;if(q.length<2&&!mn&&!sR){$('#sres').innerHTML='<p class="mut">Mindestens zwei Buchstaben eingeben oder einen Mindestpreis setzen.</p>';return}
    const SS={q:(a,b)=>b.q-a.q,v:(a,b)=>b.v-a.v,u:(a,b)=>b.v/b.q-a.v/a.q,n:(a,b)=>cname(a.e).localeCompare(cname(b.e),'de')};
    const tk=q.length<2?[]:q.split(' ').filter(Boolean);
    const H=allHoldings().filter(h=>{if(tk.length){const c=h.e.id&&card(h.e.id),full=norm(cname(h.e)).includes(q)||((c?.de&&norm(c.de).includes(q))||(c?.lo&&norm(c.lo).includes(q)));if(!full){const w=hay(h);if(!tk.every(t=>w.includes(t)))return false}}
      if(sR==='-'?!!h.e.ra:sR&&h.e.ra!==sR)return false;return !mn||h.v/h.q>=mn}).sort((a,b)=>(SS[sS]||SS.q)(a,b)||cname(a.e).localeCompare(cname(b.e),'de')||(a.e.ra||'~').localeCompare(b.e.ra||'~'));
    const not=q.length<2?[]:search(sQ).filter(c=>!H.some(h=>h.e.id===c.id)),notP=q.length<2?[]:psearch(sQ).filter(p=>!H.some(h=>+h.e.pr===p[0]));
    $('#sres').innerHTML=(H.length?`<table class="stack"><thead><tr><th>Karte</th><th>Rarität</th><th class="num">Gesamt</th><th>Liegt in</th><th class="num">Wert</th></tr></thead><tbody>${H.map(h=>`<tr><td><span class="cn">${h.e.id?thumbImg(artId(h.e)):''}${cellName({...h.e,s:'',ra:''})}</span></td><td data-l="Rarität">${h.e.ra?`<span class="rrow">${rarBadge(h.e.ra)}<span>${esc(h.e.ra)}<small class="mut" style="display:block">${esc(h.e.s||'')}</small></span></span>`:'<span class="mut">offen</span>'}</td><td class="num" data-l="Gesamt">${h.q}</td><td data-l="Liegt in">${h.locs.map(([lid,q])=>`<a href="#ort-${esc(lid)}">${esc(LOCS.get(lid)?.name)}</a> ×${q}`).join(', ')}</td><td class="num eur">${esc(eur(h.v))}</td></tr>`).join('')}</tbody></table>`:'<p class="mut">In der Sammlung nicht gefunden.</p>')+
    (not.length||notP.length?`<h3 style="margin:24px 0 8px">Nicht in der Sammlung</h3><table><tbody>${not.map(c=>`<tr><td><span class="cn">${thumbImg(c.id)}${cellName({id:c.id})}</span></td><td class="num eur">${esc(eur(mkt(c.id)))}</td></tr>`).join('')}${notP.map(p=>`<tr><td><span class="cn"><span class="pico">📦</span><span>${esc(p[1])}<small>Produkt · ${esc(p[2])}</small></span></span></td><td class="num eur">${p[3]!=null?esc(eur(p[3])):'kein Preis'}</td></tr>`).join('')}</tbody></table>`:'')};
  draw();$('#sq').oninput=e=>{sQ=e.target.value;draw()};$('#ss').onchange=e=>{sS=e.target.value;draw()};$('#smin').oninput=e=>{sMin=e.target.value;draw()};$('#srar').onchange=e=>{sR=e.target.value;draw()};$('#sq').focus();
}
/* ---------- Preisbewegungen (aus Cardmarket-Durchschnitten) ---------- */
function moves(){const ref=ALRM().ref,out=[];
  for(const h of allHoldings()){const e=h.e;if(!e.id||(e.p!=null&&e.p!==''))continue;const pid=estPid(e),a=pid&&AVG[pid];if(!a||!a[ref])continue;
    const r=prints(e.id).find(x=>x[3]===pid),now=PRICES['p'+pid]!=null?PRICES['p'+pid]:r?.[4],old=a[ref];if(!now||!old||now/old>8||old/now>8)continue;/* Ausreißer in der Cardmarket-Liste ignorieren */const f=adjF(e),d=(now-old)*f;out.push({h,now:now*f,old:old*f,d,dt:d*h.q,pc:(now-old)/old*100})}
  return out}
const REFN=['dem Ø von gestern','dem Ø der letzten 7 Tage','dem Ø der letzten 30 Tage'];
function alarmList(){const A=ALRM();if(!ALON())return [];return moves().filter(m=>Math.abs(m.pc)>=A.p&&m.now>=A.min)}
/* ---------- Auswertungen ---------- */
let AF={t:'moves',any:false,sq:''};
const ATABS=[['moves','Preisbewegungen'],['fehl','Fehlkarten & Ausgeliehen'],['tausch','Tausch & Verkauf'],['wh','Wants & Haves'],['sets','Set-Fortschritt'],['kauf','Kaufpreise'],['log','Änderungen']];
function vAusw(v){const TB=ATABS.filter(([k])=>k==='tausch'?TRON():k==='wh'?WHON():true);if(!TB.some(t=>t[0]===AF.t))AF.t='moves';
  v.innerHTML=`<h2 style="margin:0 0 12px">Auswertungen</h2><div class="tabs">${TB.map(([k,n])=>`<button type="button" class="${AF.t===k?'pri':'ghost'}" data-at="${k}">${n}</button>`).join('')}</div><div id="aus"></div>`;
  for(const b of v.querySelectorAll('[data-at]'))b.onclick=()=>{AF.t=b.dataset.at;vAusw(v)};
  const el=$('#aus');({moves:aMoves,fehl:aFehl,tausch:aTausch,wh:aWH,sets:aSets,kauf:aKauf,log:aLog})[AF.t](el)}
const hName=h=>`<td>${cellName(h.e)}</td>`;
const where=h=>h.locs.map(([lid,q])=>`<a href="#ort-${esc(lid)}">${esc(LOCS.get(lid)?.name)}</a> ×${q}`).join(', ');
function aMoves(el){const A=ALRM(),M=moves();if(!M.length){el.innerHTML='<p class="mut">Noch keine Vergleichswerte geladen.</p>';return}
  const up=M.filter(m=>m.dt>0).sort((a,b)=>b.dt-a.dt).slice(0,25),dn=M.filter(m=>m.dt<0).sort((a,b)=>a.dt-b.dt).slice(0,25),sum=M.reduce((a,m)=>a+m.dt,0),al=alarmList();
  const tb=L=>`<table class="stack"><thead><tr><th>Karte</th><th class="num">Anz.</th><th class="num">vorher</th><th class="num">jetzt</th><th class="num">Änderung</th></tr></thead><tbody>${L.map(m=>`<tr>${hName(m.h)}<td class="num">${m.h.q}</td><td class="num">${esc(eur(m.old))}</td><td class="num">${esc(eur(m.now))}</td><td class="num ${m.d>=0?'up':'dn'}">${m.d>=0?'+':''}${esc(eur(m.dt))} <small>(${m.pc>=0?'+':''}${m.pc.toFixed(0)} %)</small></td></tr>`).join('')||'<tr><td class="mut">Keine</td></tr>'}</tbody></table>`;
  el.innerHTML=`<div class="row" style="margin-bottom:10px"><label class="row" style="gap:8px;flex:0 0 auto">Vergleich mit<select id="mref" style="width:auto">${REFN.map((n,i)=>`<option value="${i}"${A.ref===i?' selected':''}>${n.replace('dem ','')}</option>`).join('')}</select></label><span class="mut">Summe aller Änderungen: <b class="${sum>=0?'up':'dn'}">${sum>=0?'+':''}${esc(eur(sum))}</b></span></div>
  ${al.length?`<div class="note">Preisalarm: ${al.length} Karte${al.length>1?'n':''} ändert sich um mindestens ${A.p} % (ab ${esc(eur(A.min))} Stückwert). Schwelle unter <a href="#einstellungen" data-hl='#s-ap,#s-am,#s-ar'>Einstellungen</a>.</div>`:''}
  <div class="grid2"><section><h3>Gewinner</h3>${tb(up)}</section><section><h3>Verlierer</h3>${tb(dn)}</section></div>
  <p class="mut" style="font-size:14px">Verglichen wird der heutige Cardmarket-Preistrend mit ${REFN[A.ref]} (Cardmarket-Preisliste), jeweils mit deinen Abschlägen für Zustand und Sprache. Karten mit eigenem Preis sind ausgenommen.</p>`;
  $('#mref').onchange=e=>{UI.alarm={...A,ref:+e.target.value};saveUI();aMoves(el)}}
function aFehl(el){const F=[],B=[];
  for(const [lid] of LOCS)locCards(lid).forEach((e,i)=>{if(e.mi)F.push({lid,e,i});if(e.lf)B.push({lid,e,i})});
  const have=(e,skip)=>{const m=+(ALT[e.id]||e.id),r=[];if(!e.id)return '';for(const [lid,l] of LOCS){if(lid===skip)continue;const n=locCards(lid).reduce((a,x)=>a+(x.id&&+(ALT[x.id]||x.id)===m?qo(x):0),0);if(n)r.push(`<a href="#ort-${esc(lid)}">${esc(l.name)}</a> ×${n}`)}return r.join(', ')||'<span class="mut">nirgends</span>'};
  el.innerHTML=`<section><h3>Fehlkarten <span class="mut">(${F.reduce((a,x)=>a+(+x.e.q||0),0)})</span></h3><p class="mut" style="margin-top:0;font-size:14px">Karten, die in einer Liste als „Fehlt“ markiert sind (Soll-Liste). Rechts siehst du, wo du die Karte schon hast.</p>
  <table class="stack"><thead><tr><th>Karte</th><th class="num">Anz.</th><th>Fehlt in</th><th>Vorhanden in</th><th class="num">Preis/Stk</th></tr></thead><tbody>${F.sort((a,b)=>cname(a.e).localeCompare(cname(b.e),'de')).map(x=>`<tr><td>${cellName(x.e)}</td><td class="num">${x.e.q}</td><td><a href="#ort-${esc(x.lid)}">${esc(LOCS.get(x.lid).name)}</a></td><td>${have(x.e,x.lid)}</td><td class="num">${esc(eur(unit(x.e)))}</td></tr>`).join('')||'<tr><td class="mut">Keine fehlenden Karten markiert.</td></tr>'}</tbody></table>
  ${F.length?`<p class="mut">Zum Nachkaufen fehlen Karten für zusammen <b class="eur">${esc(eur(F.reduce((a,x)=>a+unit(x.e)*(+x.e.q||0),0)))}</b>.</p>`:''}</section>
  <section style="margin-top:24px"><h3>Ausgeliehen <span class="mut">(${B.reduce((a,x)=>a+(+x.e.q||0),0)})</span></h3><table class="stack"><thead><tr><th>Karte</th><th class="num">Anz.</th><th>Liegt in</th><th>Gehört in</th><th></th></tr></thead><tbody>${B.map(x=>`<tr><td>${cellName(x.e)}</td><td class="num">${x.e.q}</td><td><a href="#ort-${esc(x.lid)}">${esc(LOCS.get(x.lid).name)}</a></td><td>${LOCS.has(x.e.lf)?`<a href="#ort-${esc(x.e.lf)}">${esc(LOCS.get(x.e.lf).name)}</a>`:'<span class="mut">gelöscht</span>'}</td><td class="num">${canWrite?`<button type="button" class="sm" data-ret="${esc(x.lid)}|${x.i}">↩ Zurückgeben</button>`:''}</td></tr>`).join('')||'<tr><td class="mut">Nichts ausgeliehen. Beim Verschieben einer Karte kannst du „Nur ausleihen“ wählen.</td></tr>'}</tbody></table></section>`;
  for(const b of el.querySelectorAll('[data-ret]'))b.onclick=()=>{const [lid,i]=b.dataset.ret.split('|');returnCard(lid,+i);aFehl(el)}}
function tradeList(){const T=TRD(),by=new Map();
  for(const [lid,l] of LOCS)for(const e of locCards(lid)){if(!e.id||e.mi)continue;const m=+(ALT[e.id]||e.id);if(!by.has(m))by.set(m,{tot:0,deck:0,out:[]});const g=by.get(m),q=+e.q||0;g.tot+=q;if(l.kind==='deck')g.deck+=q;else g.out.push({lid,e,q})}
  const R=[];for(const [m,g] of by){let sur=Math.min(g.tot-g.deck,g.tot-Math.max(T.keep,g.deck));if(sur<=0)continue;
    for(const o of g.out.sort((a,b)=>unit(a.e)-unit(b.e))){if(sur<=0)break;const n=Math.min(sur,o.q);sur-=n;if(unit(o.e)>=T.min)R.push({...o,n,u:unit(o.e)})}}
  return R.sort((a,b)=>b.u*b.n-a.u*a.n)}
function aTausch(el){if(WH.man){const R=haveRows(),sum=R.reduce((a,r)=>a+r.u*r.n,0);
  el.innerHTML=`<p class="mut" style="margin-top:0">Manuelle Liste: Du stellst selbst zusammen, was du tauschen oder verkaufen willst. Umschalten unter <a href="#einstellungen" data-hl='#s-tman'>Einstellungen</a>.</p><div class="row" style="margin-bottom:10px"><b>${R.reduce((a,r)=>a+r.n,0)}</b>&nbsp;Karten · <b class="eur">${esc(eur(sum))}</b><span class="sp"></span><button id="tcsv"${R.length?'':' disabled'}>Als CSV exportieren</button></div>${whTable('haves')}`;
  whWire(el);$('#tcsv').onclick=()=>rowsCsv(R,'Tauschliste');return}
  const T=TRD(),R=tradeList(),sum=R.reduce((a,r)=>a+r.u*r.n,0);
  el.innerHTML=`<p class="mut" style="margin-top:0">Karten außerhalb deiner Decks, von denen du mehr als <b>${T.keep}</b> hast (Decks zählen mit), ab <b>${esc(eur(T.min))}</b> pro Stück. Beides änderst du unter <a href="#einstellungen" data-hl='#s-tk,#s-tm,#s-tman'>Einstellungen</a>, dort kannst du die Liste auch selbst zusammenstellen.</p>
  <div class="row" style="margin-bottom:10px"><b>${R.reduce((a,r)=>a+r.n,0)}</b>&nbsp;Karten · <b class="eur">${esc(eur(sum))}</b><span class="sp"></span><button id="tcsv"${R.length?'':' disabled'}>Als CSV exportieren</button></div>
  <table class="stack"><thead><tr><th>Karte</th><th class="num">Übrig</th><th>Liegt in</th><th class="num">Preis/Stk</th><th class="num">Summe</th></tr></thead><tbody>${R.map(r=>`<tr><td>${cellName(r.e)}</td><td class="num">${r.n}</td><td><a href="#ort-${esc(r.lid)}">${esc(LOCS.get(r.lid).name)}</a></td><td class="num">${esc(eur(r.u))}</td><td class="num eur">${esc(eur(r.u*r.n))}</td></tr>`).join('')||'<tr><td class="mut">Keine überzähligen Karten.</td></tr>'}</tbody></table>`;
  const b=$('#tcsv');if(b)b.onclick=()=>rowsCsv(R,'Tauschliste')}
/* ---------- Tausch manuell & Wants/Haves (settings 'wh': {man, fm, haves:[], wants:[]}) ---------- */
function dlBlob(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
let WH={man:false,fm:true,haves:[],wants:[]};try{WH={...WH,...JSON.parse(localStorage.getItem('ygo-wh')||'{}')}}catch(e){}
const ALON=()=>ALRM().on!==false,TRON=()=>TRD().on!==false,WHON=()=>(UI.wh||{}).on!==false;
async function saveWH(){localStorage.setItem('ygo-wh',JSON.stringify(WH));if(sb&&SETTINGS_OK!==false){const {error}=await sb.from('settings').upsert({key:'wh',value:WH,upd:Date.now()});if(error)toast('Speichern fehlgeschlagen: '+error.message)}}
function whEdit(k,f){const L=(WH[k]||[]).map(e=>({...e}));f(L);WH={...WH,[k]:L.filter(e=>(+e.q||0)>0)};saveWH()}
function drawWH(){const el=$('#aus');if(el&&AF.t==='tausch')aTausch(el);else if(el&&AF.t==='wh')aWH(el)}
const haveRows=()=>WH.man?WH.haves.map(e=>({e,n:+e.q||0,u:unit(e)})):tradeList().map(r=>({e:r.e,n:r.n,u:r.u,lid:r.lid}));
function wantRows(){const R=WH.wants.map(e=>({e,n:+e.q||0,u:unit(e)}));if(WH.fm)for(const [lid] of LOCS)for(const e of locCards(lid))if(e.mi&&e.id)R.push({e,n:+e.q||0,u:unit(e),lid,auto:1});return R}
function whTable(k){const d=canWrite?'':' disabled',L=WH[k]||[];
  return `${canWrite?`<div class="ac" style="margin:6px 0 10px;max-width:520px"><input id="wha-${k}" placeholder="Karte hinzufügen…" autocomplete="off"><ul class="hide"></ul></div>`:''}
  <table class="stack whl" data-whl="${k}"><thead><tr><th>Karte</th><th class="num">Anz.</th><th>Version</th><th>Sprache / Zustand</th><th class="num">Preis/Stk</th><th>Notiz</th><th></th></tr></thead><tbody>${L.map((e,i)=>`<tr data-i="${i}"><td>${cellName(e)}</td><td class="num"><input type="number" min="0" max="999" data-wf="q" value="${+e.q||1}" style="width:68px"${d}></td><td>${verSel(e)}</td><td>${lcSel(e)}</td><td class="num"><input data-wf="p" inputmode="decimal" placeholder="${esc(eur(baseUnit(e)*adjF(e)))}" value="${e.p??''}" style="width:96px" title="Leer = Cardmarket-Preis"${d}></td><td><input data-wf="no" value="${esc(e.no||'')}" placeholder="z. B. nur Tausch" style="min-width:120px"${d}></td><td class="num">${canWrite?`<button type="button" class="sm ghost" data-wdel="${i}" title="Entfernen">✕</button>`:''}</td></tr>`).join('')||'<tr><td class="mut" colspan="7">Noch leer. Füge oben Karten hinzu.</td></tr>'}</tbody></table>`}
function whWire(el){for(const k of ['haves','wants']){const inp=el.querySelector('#wha-'+k);if(inp)autocomplete(inp,inp.nextElementSibling,c=>{if(!c.id)return;whEdit(k,L=>{const m=L.find(e=>e.id===c.id&&!e.s&&e.p==null&&!e.art);if(m&&!c.art)m.q=(+m.q||0)+1;else L.push({id:c.id,q:1,...(c.art?{art:c.art}:{})})});drawWH();setTimeout(()=>$('#wha-'+k)?.focus(),0)})}
  for(const t of el.querySelectorAll('[data-whl]')){const k=t.dataset.whl;
    t.onchange=e=>{const x=e.target,f=x.dataset.wf;if(!f)return;const i=+x.closest('tr').dataset.i;
      whEdit(k,L=>{const c=L[i];if(!c)return;if(f==='q')c.q=Math.max(0,parseInt(x.value)||0);else if(f==='p'){const v=parseFloat(String(x.value).replace(',','.'));if(isNaN(v))delete c.p;else c.p=v}else{const v=x.value.trim();if(v)c.no=v;else delete c.no}});if(f!=='no')drawWH()};
    t.addEventListener('click',e=>{const b=e.target.closest('[data-wdel]');if(b){whEdit(k,L=>{L.splice(+b.dataset.wdel,1)});drawWH()}})}}
function rowsCsv(R,name){const q=v=>'"'+String(v??'').replace(/"/g,'""')+'"',L=[[_t('Name'),_t('Englischer Name'),_t('Set-Code'),_t('Rarität'),_t('Sprache'),_t('Zustand'),_t('Anzahl'),_t('Preis/Stk'),_t('Liegt in'),_t('Notiz')].join(';')];
  for(const r of R){const c=r.e.id&&card(r.e.id);L.push([cname(r.e),c?.en||'',r.e.s||'',r.e.ra||'',lgOf(r.e),r.e.c||'NM',r.n,r.u.toFixed(2).replace('.',','),r.lid?LOCS.get(r.lid)?.name||'':'',r.e.no||''].map(q).join(';'))}
  dlBlob(new Blob(['﻿'+L.join('\r\n')],{type:'text/csv'}),_t(name)+' '+today()+'.csv')}
/* Felder für Teilen/Export */
const WHF=[['q','Anzahl'],['name','Kartenname'],['en','Englischer Name'],['set','Set-Code'],['sn','Setname'],['ra','Rarität'],['lg','Sprache'],['c','Zustand'],['u','Preis/Stk'],['sum','Summe'],['no','Notiz'],['img','Kartenbild']];
const whF=()=>({q:1,name:1,en:0,set:1,sn:0,ra:1,lg:1,c:1,u:1,sum:0,no:1,img:1,h:1,w:1,...((UI.wh||{}).f||{})});
const WHK=['id','art','q','name','en','set','sn','ra','lg','c','u','no'];
function whOut(R){return R.map(({e,n,u})=>{const c=e.id&&card(e.id),r=e.s&&e.id&&prints(e.id).find(x=>x[0]===e.s&&x[1]===e.ra);return {id:e.id?+mainId(e.id):0,art:e.id?String(artId(e)):'',q:n,name:cname(e),en:c?.en||'',set:e.s||'',sn:r?SETS[r[2]]||'':'',ra:e.ra||'',lg:lgOf(e),c:e.c||'NM',u:Math.round(u*100)/100,no:e.no||''}})}
const whName=r=>{const c=r.id&&card(r.id);return c?lname(c):r.name||r.en||'?'};
function whDetail(r,F){const p=[];if(F.en&&r.en&&r.en!==whName(r))p.push(r.en);if(F.set&&r.set)p.push(r.set);if(F.sn&&r.sn)p.push(r.sn);if(F.ra&&r.ra)p.push(r.ra);if(F.lg&&r.lg)p.push(r.lg);if(F.c&&r.c)p.push(r.c);return p}
function whText(D,F){const L=[D.t,_t('Stand')+': '+D.d];const sec=(n,R)=>{if(!R)return;L.push('',`${n} (${R.reduce((a,r)=>a+r.q,0)})`);for(const r of R){const d=whDetail(r,F),pr=[];if(F.u)pr.push(eur(r.u));if(F.sum)pr.push('= '+eur(r.u*r.q));L.push(`${F.q?r.q+'x ':''}${F.name?whName(r):r.en||whName(r)}${d.length?' · '+d.join(' · '):''}${pr.length?' · '+pr.join(' '):''}${F.no&&r.no?' – '+r.no:''}`)}};
  sec('HAVES',D.h);sec('WANTS',D.w);return L.join('\n')}
function whHtml(D,F){const sec=(n,R)=>!R?'':`<section style="margin-top:18px"><h3>${n} <span class="mut">(${R.reduce((a,r)=>a+r.q,0)}${F.u?' · '+esc(eur(R.reduce((a,r)=>a+r.u*r.q,0))):''})</span></h3><table class="stack"><tbody>${R.map(r=>{const d=whDetail(r,F);return `<tr><td><span class="cn">${F.img&&r.id?thumbImg(r.art||r.id):''}<span>${F.name||!r.en?`<span translate="no">${esc(whName(r))}</span>`:`<span translate="no">${esc(r.en)}</span>`}${d.length?`<small>${F.ra&&r.ra?rarBadge(r.ra):''}${esc(d.join(' · '))}</small>`:''}${F.no&&r.no?`<small>${esc(r.no)}</small>`:''}</span></span></td>${F.q?`<td class="num">${r.q}×</td>`:''}${F.u?`<td class="num">${esc(eur(r.u))}</td>`:''}${F.sum?`<td class="num eur">${esc(eur(r.u*r.q))}</td>`:''}</tr>`}).join('')||'<tr><td class="mut">Keine</td></tr>'}</tbody></table></section>`;
  return sec('Haves',D.h)+sec('Wants',D.w)}
async function b64z(o){const b=new Uint8Array(await new Response(new Blob([JSON.stringify(o)]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer());let t='';for(const x of b)t+=String.fromCharCode(x);return btoa(t).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
async function unb64z(t){const b=Uint8Array.from(atob(t.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));return JSON.parse(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text())}
function whData(){const F=whF(),t=($('#wht')?.value||'').trim()||_t('Wants & Haves von *').replace('*',uname());return {t,d:new Date().toLocaleDateString(window.I18N?I18N.loc():'de-DE'),h:F.h?whOut(haveRows()):null,w:F.w?whOut(wantRows()):null}}
async function whLink(){const F=whF(),D=whData(),pk=r=>WHK.map(k=>k==='name'?(r.id?'':r.name):k==='en'?(r.id?'':r.en):k==='sn'?(r.set?'':r.sn):(k==='u'&&!F.u&&!F.sum)||(k==='no'&&!F.no)?'':r[k]);
  const o={v:1,t:D.t,d:D.d,f:WHF.map(x=>x[0]).filter(k=>F[k]),h:D.h&&D.h.map(pk),w:D.w&&D.w.map(pk)};return location.origin+location.pathname+'#share='+await b64z(o)}
function copyTxt(t,m){return navigator.clipboard.writeText(t).then(()=>toast(_t(m)),()=>openDlg(`<h2>Kopieren</h2><textarea style="width:100%;min-height:240px">${esc(t)}</textarea><div class="row" style="justify-content:flex-end;margin-top:10px"><button value="cancel" formmethod="dialog">Schließen</button></div>`))}
/* Bild: Canvas-PNG, Kartenbilder nur wenn der Server sie freigibt (sonst ohne Bilder) */
async function whPng(D,F,withImg=true){const R=[...(D.h?[['Haves',D.h]]:[]),...(D.w?[['Wants',D.w]]:[])],W=1000,RH=F.img&&withImg?62:40,cv=document.createElement('canvas');
  const rows=R.reduce((a,[,L])=>a+Math.max(1,L.length),0),H=90+R.length*56+rows*RH+40;cv.width=W*2;cv.height=H*2;const x=cv.getContext('2d');x.scale(2,2);
  const ff=getComputedStyle(document.body).fontFamily||'sans-serif',ac=getComputedStyle(document.documentElement).getPropertyValue('--pri').trim()||'#c9a227';
  x.fillStyle='#14161d';x.fillRect(0,0,W,H);x.fillStyle=ac;x.fillRect(0,0,W,6);x.fillStyle='#f2f2f2';x.font=`700 28px ${ff}`;x.fillText(D.t,28,50);x.fillStyle='#9aa0ab';x.font=`15px ${ff}`;x.fillText(_t('Stand')+': '+D.d,28,74);
  const imgs=new Map();if(F.img&&withImg)await Promise.all(R.flatMap(([,L])=>L).filter(r=>r.id).map(r=>new Promise(res=>{const k=String(r.art||r.id);if(imgs.has(k))return res();const im=new Image();im.crossOrigin='anonymous';const to=setTimeout(res,5000);im.onload=()=>{clearTimeout(to);imgs.set(k,im);res()};im.onerror=()=>{clearTimeout(to);res()};im.src=thumbUrl(k)})));
  let y=96;for(const [n,L] of R){x.fillStyle=ac;x.font=`700 20px ${ff}`;const tq=L.reduce((a,r)=>a+r.q,0);x.fillText(`${n} (${tq})`,28,y+24);if(F.u){x.textAlign='right';x.fillStyle='#9aa0ab';x.font=`15px ${ff}`;x.fillText(eur(L.reduce((a,r)=>a+r.u*r.q,0)),W-28,y+24);x.textAlign='left'}y+=40;
    if(!L.length){x.fillStyle='#9aa0ab';x.font=`15px ${ff}`;x.fillText(_t('Keine'),28,y+24);y+=RH;continue}
    for(const [i,r] of L.entries()){if(i%2){x.fillStyle='#1b1e27';x.fillRect(16,y,W-32,RH)}let lx=28;const im=imgs.get(String(r.art||r.id));if(F.img&&imgs.size){if(im)x.drawImage(im,lx,y+4,38,RH-8);lx+=50}
      x.fillStyle='#f2f2f2';x.font=`600 17px ${ff}`;const nm=(F.q?r.q+'× ':'')+(F.name||!r.en?whName(r):r.en);const d=whDetail(r,F).join(' · ')+(F.no&&r.no?(whDetail(r,F).length?' – ':'')+r.no:'');
      const fit=(s,w)=>{if(x.measureText(s).width<=w)return s;while(s.length>1&&x.measureText(s+'…').width>w)s=s.slice(0,-1);return s+'…'};const mw=W-lx-(F.u||F.sum?230:40);
      x.fillText(fit(nm,mw),lx,y+(d?RH/2-2:RH/2+6));if(d){x.fillStyle='#9aa0ab';x.font=`14px ${ff}`;x.fillText(fit(d,mw),lx,y+RH/2+18)}
      x.textAlign='right';x.font=`600 16px ${ff}`;x.fillStyle='#f2f2f2';if(F.sum){x.fillText(eur(r.u*r.q),W-28,y+RH/2+6);if(F.u){x.fillStyle='#9aa0ab';x.font=`14px ${ff}`;x.fillText(eur(r.u)+' / '+_t('Stk.'),W-140,y+RH/2+6)}}else if(F.u)x.fillText(eur(r.u),W-28,y+RH/2+6);x.textAlign='left';y+=RH}y+=16}
  x.fillStyle='#6b717d';x.font=`13px ${ff}`;x.fillText('ygo-collection.github.io',28,H-16);
  try{return await new Promise((res,rej)=>{try{cv.toBlob(b=>b?res(b):rej(),'image/png')}catch(e){rej(e)}})}catch(e){if(withImg)return whPng(D,F,false);throw e}}
function aWH(el){const F=whF(),H=haveRows(),Wn=wantRows(),man=WH.man,dis=canWrite?'':' disabled',auto=Wn.filter(r=>r.auto);
  el.innerHTML=`<p class="mut" style="margin-top:0">Wants sind Karten, die du suchst, Haves die, die du abgeben kannst. Wähle unten, was in der geteilten Liste stehen soll.</p>
  <section class="card" style="margin-bottom:22px"><h3 style="margin-top:0">Teilen</h3><label>Titel<input id="wht" value="${esc((UI.wh||{}).t||'')}" placeholder="${esc(_t('Wants & Haves von *').replace('*',uname()))}"></label>
  <div class="whf" style="display:flex;flex-wrap:wrap;gap:4px 18px;margin:10px 0"><label class="tgl"><input type="checkbox" data-whf="h"${F.h?' checked':''}><span>Haves</span></label><label class="tgl"><input type="checkbox" data-whf="w"${F.w?' checked':''}><span>Wants</span></label>${WHF.map(([k,n])=>`<label class="tgl"><input type="checkbox" data-whf="${k}"${F[k]?' checked':''}><span>${n}</span></label>`).join('')}</div>
  <div class="row"><button type="button" class="pri" id="whlink">Link kopieren</button><button type="button" id="whimg">Als Bild speichern</button><button type="button" id="whtxt">Als Text kopieren</button><button type="button" id="whcm" title="Wants als Liste „Anzahl Name“ (englisch), z. B. für den Wants-Import von Cardmarket">Für Cardmarket kopieren</button><button type="button" id="whcsv">Als CSV exportieren</button>${navigator.share?'<button type="button" id="whnat">Teilen …</button>':''}<a class="btn ghost" id="whprev" href="#">Vorschau</a></div>
  <p class="mut" style="margin:8px 0 0;font-size:14px">Der Link enthält die Liste selbst: Wer ihn öffnet, sieht sie ohne Anmeldung, aber nicht deine Sammlung. Spätere Änderungen erscheinen erst in einem neuen Link.</p></section>
  <section><h3>Wants <span class="mut">(${Wn.reduce((a,r)=>a+r.n,0)})</span></h3><label class="tgl" style="margin-bottom:6px"><input type="checkbox" id="s-whfm2"${WH.fm?' checked':''}${dis}><span>Fehlkarten aus deinen Listen automatisch übernehmen</span></label>
  ${WH.fm&&auto.length?`<table class="stack" style="margin-bottom:12px"><tbody>${auto.map(r=>`<tr><td>${cellName(r.e)}</td><td class="num">${r.n}×</td><td><span class="mut">Fehlt in</span> <a href="#ort-${esc(r.lid)}">${esc(LOCS.get(r.lid)?.name)}</a></td><td class="num">${esc(eur(r.u))}</td></tr>`).join('')}</tbody></table>`:''}
  ${whTable('wants')}</section>
  <section style="margin-top:26px"><h3>Haves <span class="mut">(${H.reduce((a,r)=>a+r.n,0)})</span></h3>${man?`<p class="mut" style="margin-top:0">Manuelle Liste, dieselbe wie unter „Tausch &amp; Verkauf“.</p>${whTable('haves')}`:`<p class="mut" style="margin-top:0">Automatisch aus „Tausch &amp; Verkauf“ (überzählige Karten). Für eine eigene Liste schalte unter <a href="#einstellungen" data-hl="#s-tman">Einstellungen</a> „Manuelle Erstellung“ ein.</p><table class="stack"><tbody>${H.map(r=>`<tr><td>${cellName(r.e)}</td><td class="num">${r.n}×</td><td class="num">${esc(eur(r.u))}</td></tr>`).join('')||'<tr><td class="mut">Keine überzähligen Karten.</td></tr>'}</tbody></table>`}</section>`;
  whWire(el);
  for(const c of el.querySelectorAll('[data-whf]'))c.onchange=()=>{UI.wh={...(UI.wh||{}),f:{...whF(),[c.dataset.whf]:c.checked?1:0}};saveUI()};
  $('#wht').onchange=e=>{UI.wh={...(UI.wh||{}),t:e.target.value.trim()};saveUI()};
  const fm=$('#s-whfm2');if(fm)fm.onchange=()=>{WH={...WH,fm:fm.checked};saveWH();aWH(el)};
  $('#whlink').onclick=async()=>copyTxt(await whLink(),'Link kopiert');
  $('#whtxt').onclick=()=>copyTxt(whText(whData(),whF()),'Text kopiert');
  $('#whcm').onclick=()=>{const L=whOut(wantRows()).map(r=>`${r.q} ${r.en||r.name}`);if(!L.length){toast(_t('Keine Wants vorhanden'));return}copyTxt(L.join('\n'),'Wants kopiert')};
  $('#whcsv').onclick=()=>{const F=whF(),R=[...(F.h?H:[]),...(F.w?Wn:[])];rowsCsv(R,'Wants & Haves')};
  $('#whimg').onclick=async()=>{toast(_t('Bild wird erstellt …'));try{dlBlob(await whPng(whData(),whF()),_t('Wants & Haves')+' '+today()+'.png')}catch(e){toast(_t('Bild konnte nicht erstellt werden'))}};
  const nat=$('#whnat');if(nat)nat.onclick=async()=>{const D=whData(),url=await whLink();try{let files;try{const b=await whPng(D,whF());const f=new File([b],'wants-haves.png',{type:'image/png'});if(navigator.canShare?.({files:[f]}))files=[f]}catch(e){}
    await navigator.share({title:D.t,text:whText(D,whF()),url,...(files?{files}:{})})}catch(e){}};
  $('#whprev').onclick=async e=>{e.preventDefault();location.hash=(await whLink()).split('#')[1]}}
async function vShare(v,code){v.innerHTML='<p class="mut">Lädt …</p>';if(!CARDS.size)return;let o;try{o=await unb64z(code)}catch(e){v.innerHTML='<p class="mut">Dieser Link ist ungültig oder unvollständig.</p>';return}
  const F={};for(const k of o.f||[])F[k]=1;const un=R=>R&&R.map(a=>Object.fromEntries(WHK.map((k,i)=>[k,a[i]])));const D={t:o.t,d:o.d,h:un(o.h),w:un(o.w)};
  for(const r of [...(D.h||[]),...(D.w||[])]){const c=r.id&&card(r.id);if(c){if(!r.en)r.en=c.en}if(r.set&&!r.sn&&r.id){const p=prints(r.id).find(x=>x[0]===r.set);if(p)r.sn=SETS[p[2]]||''}r.q=+r.q||0;r.u=+r.u||0}
  v.innerHTML=`<div class="row" style="margin-bottom:4px"><h2 style="margin:0">${esc(D.t)}</h2><span class="sp"></span><button type="button" id="shtxt">Als Text kopieren</button><button type="button" id="shimg">Als Bild speichern</button></div><p class="mut" style="margin:0"><span>Stand</span>: <span translate="no">${esc(D.d)}</span> · <span>Preise laut Cardmarket zum Zeitpunkt des Teilens</span></p>${whHtml(D,F)}
  <p class="mut" style="margin-top:28px;font-size:14px">Geteilt mit YGO Collection. ${SESSION?'<a href="#uebersicht">Zur eigenen Sammlung</a>':''}</p>`;
  $('#shtxt').onclick=()=>copyTxt(whText(D,F),'Text kopiert');$('#shimg').onclick=async()=>{try{dlBlob(await whPng(D,F),'Wants & Haves.png')}catch(e){toast(_t('Bild konnte nicht erstellt werden'))}}}
/* ---------- Turniere (settings-Zeilen 'tour-<id>', Vorlagen in 'tvorl') ---------- */
let TOURS={};try{TOURS=JSON.parse(localStorage.getItem('ygo-tours')||'{}')}catch(e){}
let TVORL={};try{TVORL=JSON.parse(localStorage.getItem('ygo-tvorl')||'{}')}catch(e){}
async function saveVorl(){localStorage.setItem('ygo-tvorl',JSON.stringify(TVORL));if(sb&&SETTINGS_OK!==false){const {error}=await sb.from('settings').upsert({key:'tvorl',value:TVORL,upd:Date.now()});if(error)toast('Nur auf diesem Gerät gespeichert')}}
const TFMT={deck:'Deck K.O.',swiss:'Swiss',ko:'K.-o. (Single Elimination)',rr:'Jeder gegen jeden (Round Robin)'};
async function saveTour(T,del){if(del)delete TOURS[T.id];else{T.upd=Date.now();TOURS[T.id]=T}localStorage.setItem('ygo-tours',JSON.stringify(TOURS));
  if(sb&&SETTINGS_OK!==false){const {error}=del?await sb.from('settings').delete().eq('key','tour-'+T.id):await sb.from('settings').upsert({key:'tour-'+T.id,value:T,upd:Date.now()});if(error)toast('Speichern fehlgeschlagen: '+error.message)}}
const tP=(T,id)=>T.P.find(p=>p.id===id);
const tD=(T,id)=>(T.D||[]).find(d=>d.id===id);
/* verknüpfte Decks (d.loc) zeigen immer den aktuellen Namen; Statistik-Schlüssel: Deck-ID, sonst Name */
const dNm=d=>(d.loc&&LOCS.get(d.loc)?.name)||d.n;
const dKey=d=>d.loc?'L'+d.loc:'N'+String(d.n).trim().toLowerCase();
const tPn=(T,id)=>{if(!id)return '<i class="mut">Freilos</i>';if(T.fmt==='deck'){const d=tD(T,id);return d?`${esc(dNm(d))} <small class="mut">${esc(tP(T,d.pl)?.n||'')}</small>`:'?'}return esc(tP(T,id)?.n||'?')};
const tNm=(T,id)=>T.fmt==='deck'?(()=>{const d=tD(T,id);return d?`${dNm(d)} (${tP(T,d.pl)?.n||''})`:'?'})():tP(T,id)?.n||'?';
/* Deck-Gruppen High/Mid/Low stehen in der Notiz des Decks */
const DGRP=['High','Mid','Low'];
const dGrp=id=>{const m=/\b(high|mid|low)\b/i.exec(LOCS.get(id)?.note||'');return m?DGRP.find(g=>g.toLowerCase()===m[1].toLowerCase()):''};
const allDecks=()=>[...LOCS.values()].filter(l=>l.kind==='deck').sort((a,b)=>a.name.localeCompare(b.name));
const grpDecks=g=>g?allDecks().filter(l=>g==='all'||dGrp(l.id)===g):[];
async function setGrp(id,g){const l=LOCS.get(id);if(!l)return false;let n=(l.note||'').trim();const re=/\b(high|mid|low)\b/i;
  n=re.test(n)?(g?n.replace(re,g):n.replace(re,'').replace(/^[\s·,;-]+|[\s·,;-]+$/g,'')):(g?(n?g+' · '+n:g):n);
  const {error}=await sb.from('locs').update({note:n,upd:Date.now()}).eq('id',id);if(error){toast('Speichern fehlgeschlagen: '+error.message);return false}LOCS.set(id,{...l,note:n});return true}
/* Deck-Gruppen aus einer eingefügten Liste (z. B. Excel-Spalten High / Mid / Low) übernehmen */
const gNorm=s=>String(s).toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').replace(/[^a-z0-9]/g,'');
function lev(a,b){if(a===b)return 0;const m=a.length,n=b.length;if(!m||!n)return m||n;let p=Array.from({length:n+1},(_,j)=>j);for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[n]}
const gSim=(a,b)=>{a=gNorm(a);b=gNorm(b);if(!a||!b)return 0;if(a===b)return 1;const s=a.length<b.length?a:b,l=s===a?b:a;if(s.length>=3&&l.startsWith(s))return .92;if(s.length>=4&&l.includes(s))return .88;return 1-lev(a,b)/Math.max(a.length,b.length)};
function gParse(txt){const rows=txt.split(/\r?\n/).map(r=>r.split('\t'));let cols=DGRP.slice();const h=rows[0]?.map(c=>(/\b(high|mid|low)\b/i.exec(c)||[])[1]);
  if(h&&h.some(Boolean)){cols=h.map(x=>x?DGRP.find(g=>g.toLowerCase()===x.toLowerCase()):'');rows.shift()}
  const E=[];for(const r of rows)r.forEach((c,i)=>{c=c.trim();if(c&&cols[i])E.push({n:c,g:cols[i]})});return E}
function gMatch(E){const D=allDecks(),C=[];E.forEach((e,i)=>D.forEach(d=>{const s=gSim(e.n,d.name);if(s>=.72)C.push([s,i,d.id])}));C.sort((a,b)=>b[0]-a[0]);
  const ue=new Set(),ud=new Set();for(const [s,i,id] of C){if(ue.has(i)||ud.has(id))continue;ue.add(i);ud.add(id);E[i].id=id;E[i].s=s}return E}
function grpDlg(){openDlg(`<h2>Deck-Gruppen</h2>
  <p class="mut" style="margin:0;font-size:14px">Füge eine Liste mit den Spalten High, Mid und Low ein (z. B. aus Excel kopiert). Die Namen werden mit deinen Decks abgeglichen; die Gruppe wird in die Notiz des Decks geschrieben.</p>
  <textarea id="gtx" rows="6" placeholder="High&#9;Mid&#9;Low"></textarea><div id="gprev"></div>
  <details><summary>Einzeln zuweisen</summary><input type="search" id="tgq" placeholder="Deck suchen …" style="width:100%"><div class="dglist" id="tgl"></div></details>
  <div class="row"><button value="cancel" formnovalidate>Schließen</button><span class="sp"></span><button class="pri" value="ok" id="gok" disabled>Gruppen übernehmen</button></div>`,async f=>{
    const todo=[];for(const s of f.querySelectorAll('select[data-gi]')){const id=s.value,g=s.dataset.g;if(id&&dGrp(id)!==g)todo.push([id,g])}
    let ok=0;for(const [id,g] of todo){if(await setGrp(id,g))ok++}toast(_t(`${ok} Decks aktualisiert`));render()});
  let E=[];const D=allDecks(),opts=sel=>`<option value="">– nicht zuordnen –</option>${D.map(d=>`<option value="${esc(d.id)}"${d.id===sel?' selected':''}>${esc(d.name)}</option>`).join('')}`;
  const prev=()=>{E=gMatch(gParse($('#gtx').value));const ok=E.filter(e=>e.id).length,miss=E.length-ok,used=new Set(E.map(e=>e.id)),rest=D.filter(d=>!used.has(d.id));$('#gok').disabled=!ok;
    $('#gprev').innerHTML=E.length?`<p style="margin:6px 0"><b>${ok}</b> <span>zugeordnet</span>${miss?` · <b style="color:var(--bad)">${miss}</b> <span>ohne Treffer</span>`:''} · <span>${rest.length} Decks nicht in der Liste</span></p>
    <div class="tscr" style="max-height:45vh;overflow:auto"><table class="tsd"><thead><tr><th>Liste</th><th>Gruppe</th><th>Deck</th></tr></thead><tbody>${E.map((e,i)=>`<tr${e.id&&e.s<1?' class="gfz"':''}><td>${esc(e.n)}</td><td>${e.g}</td><td><select data-gi="${i}" data-g="${e.g}">${opts(e.id)}</select>${e.id&&e.s<1?' <small class="mut">≈</small>':''}</td></tr>`).join('')}</tbody></table></div>
    ${rest.length?`<details><summary>Decks nicht in der Liste (${rest.length})</summary><p class="mut" style="font-size:14px">${rest.map(d=>esc(d.name)).join(', ')}</p></details>`:''}`:''};
  $('#gtx').oninput=prev;
  const glist=()=>{const q=($('#tgq').value||'').trim().toLowerCase();$('#tgl').innerHTML=allDecks().filter(l=>!q||l.name.toLowerCase().includes(q)).map(l=>`<div class="dgr"><span>${esc(l.name)}</span><span class="seg">${[...DGRP,''].map(g=>`<button type="button" class="sm ${dGrp(l.id)===g?'pri':'ghost'}" data-g="${g}" data-l="${esc(l.id)}"${canWrite?'':' disabled'}>${g||'–'}</button>`).join('')}</span></div>`).join('')||'<p class="mut">Keine Decks gefunden.</p>'};
  $('#tgl').onclick=async e=>{const b=e.target.closest('[data-l]');if(!b)return;b.disabled=true;if(await setGrp(b.dataset.l,b.dataset.g))glist();else b.disabled=false};$('#tgq').oninput=glist;glist()}
/* Deck K.O.: eine Runde = alle verbliebenen Decks. Teilrunden: erst Spieler paaren (jeder erst gegen alle, bevor sich ein Duell wiederholt), dann wählt jeder Spieler eins seiner Decks.
   Hat nur noch ein Spieler Decks übrig, spielen seine Decks gegeneinander; ein einzelnes Rest-Deck bekommt ein Freilos. */
function dMatchings(L){const out=[];const rec=(rest,cur)=>{if(out.length>30000)return;if(!rest.length){if(cur.length)out.push(cur);return}const [a,...r]=rest;rec(r,cur);r.forEach((b,i)=>rec(r.filter((_,j)=>j!==i),[...cur,[a,b]]))};rec(L,[]);return out}
function dRound(T,ids){const c={},met={},M=[],k=(a,b)=>a<b?a+'|'+b:b+'|'+a;for(const id of ids){const p=tD(T,id)?.pl;c[p]=(c[p]||0)+1}
  const order=T.P.map(p=>p.id).filter(p=>c[p]);let s=0;
  for(let guard=0;guard<500;guard++){const act=order.filter(p=>c[p]>0);if(!act.length)break;
    if(act.length===1){const p=act[0];if(c[p]>=2){M.push({s,pa:p,pb:p,a:null,b:null,ok:0});c[p]-=2}else{M.push({s,pa:p,a:null,by:1});c[p]--}s++;continue}
    const mins={};for(const p of act)mins[p]=Math.min(...act.filter(q=>q!==p).map(q=>met[k(p,q)]||0));
    let best=null,bs=-Infinity;for(const mt of shuffle(dMatchings(act))){let sc=mt.length*1e6;for(const [a,b] of mt){const x=met[k(a,b)]||0;sc-=(x-mins[a]+x-mins[b])*1e4;sc+=(c[a]+c[b])*10}if(sc>bs){bs=sc;best=mt}}
    for(const [a,b] of best){M.push({s,pa:a,pb:b,a:null,b:null,ok:0});c[a]--;c[b]--;met[k(a,b)]=(met[k(a,b)]||0)+1}s++}
  return {t:'d',ids:ids.slice(),n:ids.length,m:M}}
/* Decks eines Spielers, die in dieser Runde noch nicht eingesetzt sind */
const dFree=(T,R,p)=>{const used=new Set(R.m.flatMap(m=>[m.a,m.b]));return (R.ids||[]).filter(id=>tD(T,id)?.pl===p&&!used.has(id))};
/* Ist die Wahl erzwungen (nur noch so viele Decks wie offene Plätze in einer Partie), wird sie automatisch eingetragen */
function dFill(T,R){if(!R?.ids)return;for(let ch=1,g=0;ch&&g<50;g++){ch=0;for(const p of new Set(R.ids.map(id=>tD(T,id)?.pl))){const fr=dFree(T,R,p),sl=[];
  for(const m of R.m){if(m.pa===p&&!m.a)sl.push([m,'a']);if(m.pb===p&&!m.b&&!m.by)sl.push([m,'b'])}
  if(sl.length&&sl.length===fr.length&&(sl.length===1||sl.every(x=>x[0]===sl[0][0]))){sl.forEach(([m,s],i)=>m[s]=fr[i]);ch=1}}}}
/* Deck-Auswahl reihum (Snake): Durchgang 1 vorwärts, Durchgang 2 rückwärts usw. */
const dPicker=T=>{const n=T.P.length,k=(T.D||[]).length;if(!n||k>=n*(T.nd||8))return null;const r=Math.floor(k/n),i=k%n;return T.P[r%2?n-1-i:i]};
const dAvail=T=>(T.pool||[]).filter(id=>LOCS.has(id)&&!(T.D||[]).some(d=>d.loc===id)).map(id=>LOCS.get(id)).sort((a,b)=>a.name.localeCompare(b.name));
function dPick(T,loc){const p=dPicker(T);if(!p)return;const l=LOCS.get(loc);T.D=T.D||[];T.D.push({id:rid(),n:l?.name||'?',pl:p.id,loc,pk:T.D.length+1});T.ph=dPicker(T)?'draft':''}
const dWin=R=>R.m.map(m=>mRes(m)===1?m.a:mRes(m)===2?m.b:null).filter(Boolean);
const dLabel=(R,i)=>{const n=R.n||R.m.reduce((a,m)=>a+(m.b?2:1),0);return n===2?_t('Finale'):n<=4&&n>2?_t('Halbfinale'):n<=8&&n>4&&i>0?_t('Viertelfinale'):_t('Runde *').replace('*',i+1)};
function deckStats(T){const P=new Map(T.P.map(p=>[p.id,{p,w:0,l:0,nd:0,left:0}])),D=new Map((T.D||[]).map(d=>[d.id,{d,w:0,l:0,r:-1}]));
  for(const d of T.D||[])if(P.get(d.pl))P.get(d.pl).nd++;
  T.R.forEach((R,i)=>{for(const id of R.ids||R.m.flatMap(m=>[m.a,m.b]))if(id&&D.has(id))D.get(id).r=i;for(const m of R.m){const r=mRes(m);if(r===null||!m.a||!m.b)continue;const W=D.get(r===1?m.a:m.b),Lo=D.get(r===1?m.b:m.a);if(!W||!Lo)continue;W.w++;Lo.l++;if(W.d.pl!==Lo.d.pl){P.get(W.d.pl)&&P.get(W.d.pl).w++;P.get(Lo.d.pl)&&P.get(Lo.d.pl).l++}}});
  const L=T.R[T.R.length-1];if(L){const lost=new Set(L.m.map(m=>mRes(m)===1?m.b:mRes(m)===2?m.a:null).filter(Boolean));for(const id of L.ids||L.m.flatMap(m=>[m.a,m.b])){const d=tD(T,id);if(d&&!lost.has(id)&&P.get(d.pl))P.get(d.pl).left++}}
  const pl=[...P.values()].sort((a,b)=>b.w-a.w||a.l-b.l||a.p.n.localeCompare(b.p.n)),dk=[...D.values()].sort((a,b)=>b.r-a.r||b.w-a.w||dNm(a.d).localeCompare(dNm(b.d)));return {pl,dk}}
const pct=(w,l)=>w+l?Math.round(w/(w+l)*100)+' %':'–';
/* Ergebnis einer Partie: 1 = a gewinnt, 2 = b gewinnt, 0 = unentschieden, null = offen */
const mRes=m=>m.by||(!m.b&&!m.pb)?1:m.ok?(m.ga>m.gb?1:m.gb>m.ga?2:0):null;
function standings(T){const S=new Map(T.P.map(p=>[p.id,{p,mp:0,w:0,l:0,d:0,gw:0,gl:0,op:[],bye:0}]));
  for(const R of T.R){if(R.t==='k'&&T.fmt!=='ko')continue;for(const m of R.m){const r=mRes(m);if(r===null)continue;const A=S.get(m.a),B=m.b&&S.get(m.b);if(!A)continue;
    if(!m.b){A.mp+=3;A.w++;A.bye++;A.gw+=T.bo>1?2:1;continue}if(!B)continue;A.op.push(m.b);B.op.push(m.a);A.gw+=m.ga;A.gl+=m.gb;B.gw+=m.gb;B.gl+=m.ga;
    if(r===1){A.mp+=3;A.w++;B.l++}else if(r===2){B.mp+=3;B.w++;A.l++}else{A.mp++;B.mp++;A.d++;B.d++}}}
  const mw=x=>{const n=x.w+x.l+x.d-x.bye;return n?Math.max(1/3,(x.mp-3*x.bye)/(3*n)):1/3};
  for(const x of S.values()){x.mwp=mw(x);x.gwp=x.gw+x.gl?Math.max(1/3,x.gw/(x.gw+x.gl)):1/3}
  for(const x of S.values())x.omw=x.op.length?x.op.reduce((a,o)=>a+(S.get(o)?.mwp||1/3),0)/x.op.length:0;
  for(const x of S.values())x.oomw=x.op.length?x.op.reduce((a,o)=>a+(S.get(o)?.omw||0),0)/x.op.length:0;
  return [...S.values()].sort((a,b)=>b.mp-a.mp||b.omw-a.omw||b.gwp-a.gwp||b.oomw-a.oomw||a.p.n.localeCompare(b.p.n))}
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=crypto.getRandomValues(new Uint32Array(1))[0]%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
function played(T,a,b){return T.R.some(R=>R.m.some(m=>(m.a===a&&m.b===b)||(m.a===b&&m.b===a)))}
function swissRound(T){const act=T.P.filter(p=>!p.drop).map(p=>p.id);let order=T.R.some(R=>R.t==='s')?standings(T).map(x=>x.p.id).filter(id=>act.includes(id)):shuffle(act);const M=[];
  if(order.length%2){const hadBye=id=>T.R.some(R=>R.m.some(m=>m.a===id&&!m.b));const by=[...order].reverse().find(id=>!hadBye(id))||order[order.length-1];order=order.filter(id=>id!==by);M.push({a:by,b:null,ok:1})}
  let steps=0;const pair=L=>{if(!L.length)return [];if(++steps>20000)return null;const a=L[0];for(let j=1;j<L.length;j++){if(played(T,a,L[j]))continue;const r=pair(L.filter((_,k)=>k&&k!==j));if(r)return [{a,b:L[j]},...r]}return null};
  let P=pair(order);if(!P){P=[];for(let i=0;i<order.length;i+=2)P.push({a:order[i],b:order[i+1]})}
  return {t:'s',m:[...P,...M]}}
function koSeeds(n){let s=[1];while(s.length<n){const m=s.length*2+1;s=s.flatMap(x=>[x,m-x])}return s}
function koStart(T,ids){let sz=1;while(sz<ids.length)sz*=2;const seeds=koSeeds(sz);const M=[];for(let i=0;i<sz;i+=2){const a=ids[seeds[i]-1]||null,b=ids[seeds[i+1]-1]||null;M.push(a?{a,b,ok:b?0:1}:{a:b,b:null,ok:1})}return {t:'k',m:M}}
function koNext(T){const L=T.R[T.R.length-1],W=L.m.map(m=>{const r=mRes(m);return r===1?m.a:m.b});if(W.length<2)return null;const M=[];for(let i=0;i<W.length;i+=2)M.push({a:W[i],b:W[i+1],ok:0});return {t:'k',m:M}}
function rrSched(ids){const L=ids.slice();if(L.length%2)L.push(null);const n=L.length,R=[];for(let r=0;r<n-1;r++){const m=[];for(let i=0;i<n/2;i++){const a=L[i],b=L[n-1-i];if(a===null&&b===null)continue;m.push(a===null?{a:b,b:null,ok:1}:{a,b,ok:b===null?1:0})}R.push(m);L.splice(1,0,L.pop())}return R}
const swissN=n=>Math.max(1,Math.ceil(Math.log2(Math.max(2,n))));
const tRoundDone=R=>R&&R.m.every(m=>mRes(m)!==null);
function tStage(T){const L=T.R[T.R.length-1];if(T.done)return 'done';if(T.fmt==='deck'&&T.ph==='draft'&&!L)return 'draft';if(!L)return 'start';if(T.fmt==='deck')dFill(T,L);if(!tRoundDone(L))return 'play';
  if(T.fmt==='deck')return dWin(L).length<=1?'final':'next';
  if(T.fmt==='ko'||L.t==='k')return L.m.length===1?'final':'next';
  if(T.fmt==='rr')return T.R.length>=(T.sched||[]).length?'final':'next';
  const sR=T.R.filter(R=>R.t==='s').length;return sR>=(T.rounds||swissN(T.P.length))?(T.cut&&!T.R.some(R=>R.t==='k')?'cut':'final'):'next'}
function tAdvance(T){const st=tStage(T);if(st==='draft')return;if(T.fmt==='deck'&&st!=='final'){T.R.push(dRound(T,st==='start'?(T.D||[]).map(d=>d.id):dWin(T.R[T.R.length-1])));T.tm={left:(T.min||40)*60000,run:0,end:0};return}if(st==='start'){if(T.fmt==='swiss')T.R.push(swissRound(T));else if(T.fmt==='ko')T.R.push(koStart(T,shuffle(T.P.filter(p=>!p.drop).map(p=>p.id))));else{T.sched=rrSched(shuffle(T.P.map(p=>p.id)));T.R.push({t:'r',m:T.sched[0]})}}
  else if(st==='next'){const L=T.R[T.R.length-1];if(L.t==='k'){const n=koNext(T);if(n)T.R.push(n)}else if(T.fmt==='rr')T.R.push({t:'r',m:T.sched[T.R.length].filter(m=>!(tP(T,m.a)?.drop||(m.b&&tP(T,m.b)?.drop)))});else T.R.push(swissRound(T))}
  else if(st==='cut')T.R.push(koStart(T,standings(T).filter(x=>!x.p.drop).slice(0,T.cut).map(x=>x.p.id)));
  else if(st==='final'){T.done=1;T.win=tWinner(T)}T.tm={left:(T.min||40)*60000,run:0,end:0}}
function tWinner(T){const L=T.R[T.R.length-1];if(T.fmt==='deck')return L?dWin(L)[0]:null;if(L&&L.t==='k'&&L.m.length===1){const r=mRes(L.m[0]);return r===1?L.m[0].a:L.m[0].b}return standings(T)[0]?.p.id}
/* Timer: end = Zeitpunkt (ms) wenn läuft, sonst left = Restzeit; für alle gleich, weil gespeichert */
const tLeft=T=>{const t=T.tm||{};return t.run?Math.max(0,t.end-Date.now()):(t.left??(T.min||40)*60000)};
const mmss=ms=>{const s=Math.ceil(ms/1000),m=Math.floor(s/60);return `${m}:${String(s%60).padStart(2,'0')}`};
let TBEEP=null;function beep(){try{const a=new (window.AudioContext||window.webkitAudioContext)();[0,.35,.7].forEach(t=>{const o=a.createOscillator(),g=a.createGain();o.frequency.value=880;o.connect(g);g.connect(a.destination);g.gain.setValueAtTime(.25,a.currentTime+t);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+t+.3);o.start(a.currentTime+t);o.stop(a.currentTime+t+.3)})}catch(e){}}
setInterval(()=>{const el=$('#ttime');if(!el)return;const T=TOURS[el.dataset.t];if(!T)return;const l=tLeft(T);el.textContent=mmss(l);el.classList.toggle('low',l<5*60000);el.classList.toggle('zero',l<=0);
  if(l<=0&&T.tm?.run&&TBEEP!==T.id+T.tm.end){TBEEP=T.id+T.tm.end;beep();toast(_t('Zeit ist um!'))}},250);
/* ---------- Deck-K.O.-Statistik ---------- */
/* alle entschiedenen Partien (ohne Freilose) */
function dGames(L){const G=[];for(const T of L)T.R.forEach((R,ri)=>{for(const m of R.m){if(!m.a||!m.b)continue;const r=mRes(m);if(r!==1&&r!==2)continue;const A=tD(T,m.a),B=tD(T,m.b);if(!A||!B)continue;const W=r===1?A:B,Lo=r===1?B:A;G.push({T,ri,W,L:Lo,wp:tP(T,W.pl)?.n||'?',lp:tP(T,Lo.pl)?.n||'?'})}});return G}
const dLink=(loc,n)=>loc&&LOCS.has(loc)?`<a href="#ort-${esc(loc)}">${esc(n)}</a>`:esc(n);
/* Kreuztabelle: Zeile gegen Spalte, Siege-Niederlagen */
function mxTable(pairs){const N=[...new Set(pairs.flatMap(x=>[x.w,x.l]))].sort((a,b)=>a.localeCompare(b));if(N.length<2)return '<p class="mut">Noch zu wenige Partien.</p>';const R={};for(const x of pairs)if(x.w!==x.l)R[x.w+'|'+x.l]=(R[x.w+'|'+x.l]||0)+1;
  const cell=(a,b)=>{if(a===b)return '<td class="num mut">–</td>';const w=R[a+'|'+b]||0,l=R[b+'|'+a]||0;if(!w&&!l)return '<td class="num mut">·</td>';const p=w/(w+l),c=p>=.5?'#1f9e5a':'var(--bad)';return `<td class="num" style="background:color-mix(in srgb,${c} ${Math.round(Math.abs(p-.5)*70)}%,transparent)" title="${pct(w,l)}">${w}-${l}</td>`};
  return `<div class="tscr"><table class="tsd tmx"><thead><tr><th></th>${N.map(n=>`<th class="num">${esc(n)}</th>`).join('')}</tr></thead><tbody>${N.map(a=>`<tr><th>${esc(a)}</th>${N.map(b=>cell(a,b)).join('')}</tr>`).join('')}</tbody></table></div>`}
function dAgg(L){L=L.slice().sort((a,b)=>(a.d||'').localeCompare(b.d||'')||(a.upd||0)-(b.upd||0));const G=dGames(L),g=(M,k,o)=>{if(!M.has(k))M.set(k,o());return M.get(k)};
  const PL=new Map(),DK=new Map(),PD=new Map(),DD=new Map(),PVD=new Map();
  const np=n=>()=>({n,t:new Set(),c:0,f:0,w:0,l:0,dk:new Set(),st:0,mx:0,mir:0}),nd=()=>({n:'',loc:null,pls:new Set(),t:new Set(),c:0,f:0,w:0,l:0,pk:[],rr:[],st:0,mx:0,beat:new Map(),lost:new Map()});
  for(const T of L){const fin=T.R.findIndex(R=>(R.n||R.m.reduce((a,m)=>a+(m.b?2:1),0))===2);const {dk}=deckStats(T);
    for(const x of dk){const d=x.d,pn=tP(T,d.pl)?.n||'?',k=dKey(d),D=g(DK,k,nd);D.n=dNm(d);D.loc=d.loc||null;D.pls.add(pn);D.t.add(T.id);if(d.pk)D.pk.push(d.pk);if(x.r>=0)D.rr.push(x.r+1);
      const P=g(PL,pn,np(pn));P.t.add(T.id);P.dk.add(k);const E=g(PD,pn+'|'+k,()=>({p:pn,k,n:'',loc:null,t:new Set(),c:0,w:0,l:0}));E.n=D.n;E.loc=D.loc;E.t.add(T.id);
      if(fin>=0&&(T.R[fin].ids||T.R[fin].m.flatMap(m=>[m.a,m.b])).includes(d.id)){D.f++;P.f++}
      if(T.done&&T.win===d.id){D.c++;P.c++;E.c++}}}
  for(const x of G){const wk=dKey(x.W),lk=dKey(x.L),Dw=g(DK,wk,nd),Dl=g(DK,lk,nd);Dw.w++;Dl.l++;Dw.st++;Dw.mx=Math.max(Dw.mx,Dw.st);Dl.st=0;
    Dw.beat.set(lk,(Dw.beat.get(lk)||0)+1);Dl.lost.set(wk,(Dl.lost.get(wk)||0)+1);
    g(PD,x.wp+'|'+wk,()=>({p:x.wp,k:wk,n:Dw.n,loc:Dw.loc,t:new Set(),c:0,w:0,l:0})).w++;g(PD,x.lp+'|'+lk,()=>({p:x.lp,k:lk,n:Dl.n,loc:Dl.loc,t:new Set(),c:0,w:0,l:0})).l++;
    const Pw=g(PL,x.wp,np(x.wp)),Pl=g(PL,x.lp,np(x.lp));if(x.wp===x.lp)Pw.mir++;else{Pw.w++;Pl.l++;Pw.st++;Pw.mx=Math.max(Pw.mx,Pw.st);Pl.st=0;
      g(PVD,x.wp+'|'+lk,()=>({p:x.wp,k:lk,w:0,l:0})).w++;g(PVD,x.lp+'|'+wk,()=>({p:x.lp,k:wk,w:0,l:0})).l++}
    const [a,b]=[wk,lk].sort(),e=g(DD,a+'#'+b,()=>({a,b,wa:0,wb:0}));if(a===wk)e.wa++;else e.wb++}
  return {L,G,PL,DK,PD,DD,PVD}}
const avg=a=>a.length?(a.reduce((x,y)=>x+y,0)/a.length):null;
const fx=(x,d=1)=>x===null?'–':x.toFixed(d).replace('.',',');
function deckTables(T){const {pl,dk}=deckStats(T),RL=i=>i<0?'–':T.R[i]?dLabel(T.R[i],i):'–',G=dGames([T]),live=!T.done&&T.R.length;
  const rows=T.R.map((R,i)=>`<tr><td><span>${RL(i)}</span></td>${T.P.map(p=>`<td class="num">${(R.ids||R.m.flatMap(m=>[m.a,m.b])).filter(id=>tD(T,id)?.pl===p.id).length||'·'}</td>`).join('')}</tr>`).join('');
  return `<section><h3>Spieler</h3><table class="stack tsd"><thead><tr><th class="num">#</th><th>Spieler</th><th class="num">Punkte</th><th class="num">S-N</th><th class="num">Quote</th><th class="num">${live?'Decks übrig':'Decks'}</th></tr></thead><tbody>${pl.map((x,i)=>`<tr><td class="num">${i+1}</td><td>${esc(x.p.n)}</td><td class="num"><b>${x.w*3}</b></td><td class="num">${x.w}-${x.l}</td><td class="num">${pct(x.w,x.l)}</td><td class="num">${live?x.left+' / '+x.nd:x.nd}</td></tr>`).join('')}</tbody></table>
  <h3 style="margin-top:18px">Decks</h3><table class="stack tsd"><thead><tr><th>Deck</th><th>Spieler</th>${(T.D||[]).some(d=>d.pk)?'<th class="num" title="Position bei der Deck-Auswahl">Pick</th>':''}<th class="num">S-N</th><th>Erreicht</th></tr></thead><tbody>${dk.map(x=>`<tr><td>${dLink(x.d.loc,dNm(x.d))}</td><td>${esc(tP(T,x.d.pl)?.n||'')}</td>${(T.D||[]).some(d=>d.pk)?`<td class="num">${x.d.pk||''}</td>`:''}<td class="num">${x.w}-${x.l}</td><td>${T.done&&T.win===x.d.id?'🏆 <span>Sieger</span>':`<span>${RL(x.r)}</span>`}</td></tr>`).join('')}</tbody></table>
  <p class="mut" style="font-size:13px">Pro Sieg 3 Punkte. Freilose und Partien zweier Decks desselben Spielers zählen nicht für die Spieler.</p>
  ${G.length?`<details><summary>Spieler gegen Spieler</summary>${mxTable(G.map(x=>({w:x.wp,l:x.lp})))}</details>`:''}
  ${T.R.length?`<details><summary>Decks pro Runde</summary><div class="tscr"><table class="tsd"><thead><tr><th></th>${T.P.map(p=>`<th class="num">${esc(p.n)}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div></details>`:''}</section>`}
let TSF={g:''};
function vTStat(v){const ALL=Object.values(TOURS).filter(T=>T.fmt==='deck'),L=ALL.filter(T=>!TSF.g||(TSF.g==='man'?!T.grp:T.grp===TSF.g)),A=dAgg(L);
  const row=(q,cells,nf,tx=[])=>`<tr data-q="${esc(q.toLowerCase())}">${cells.map((c,i)=>`<td${i>=nf&&!tx.includes(i)?' class="num"':''}>${c}</td>`).join('')}</tr>`,th=(a,nf,tx=[])=>`<thead><tr>${a.map((x,i)=>`<th${i>=nf&&!tx.includes(i)?' class="num"':''}>${x}</th>`).join('')}</tr></thead>`;
  const DN=k=>A.DK.get(k)?.n||k.slice(1),DL=k=>{const d=A.DK.get(k);return d?dLink(d.loc,d.n):esc(k.slice(1))};
  const P=[...A.PL.values()].sort((a,b)=>b.c-a.c||b.w-a.w||a.l-b.l||a.n.localeCompare(b.n)),D=[...A.DK.values()].sort((a,b)=>b.c-a.c||b.w-a.w||a.l-b.l||a.n.localeCompare(b.n));
  const bestDeck=p=>{const x=[...A.PD.values()].filter(e=>e.p===p.n&&e.w+e.l>=3).sort((a,b)=>b.c-a.c||b.w/(b.w+b.l)-a.w/(a.w+a.l)||b.w-a.w)[0];return x?`${dLink(x.loc,x.n)} <small class="mut">${pct(x.w,x.l)}</small>`:'–'};
  const top=(m,f)=>{let b=null,bk=null;for(const [k,v] of m)if(v>(b??0)){b=v;bk=k}return bk?`${DL(bk)} <small class="mut">${f(b)}</small>`:'–'};
  const q5=D.filter(d=>d.w+d.l>=5).sort((a,b)=>b.w/(b.w+b.l)-a.w/(a.w+a.l)||b.w-a.w)[0],stk=D.slice().sort((a,b)=>b.mx-a.mx)[0],pc=P.slice().sort((a,b)=>b.c-a.c||b.w-a.w)[0];
  const grps=[...new Set(A.G.flatMap(x=>[x.W.loc&&dGrp(x.W.loc),x.L.loc&&dGrp(x.L.loc)]).filter(Boolean))];
  v.innerHTML=`<p><a href="#turniere">← Turniere</a></p><div class="row" style="margin-bottom:8px"><h2 style="margin:0">Deck K.O. – Statistik</h2><span class="sp"></span>
  <label class="row" style="gap:6px"><span>Gruppe</span><select id="tsg"><option value="">Alle Turniere</option>${DGRP.map(g=>`<option value="${g}"${TSF.g===g?' selected':''}>${g}</option>`).join('')}<option value="all"${TSF.g==='all'?' selected':''}>Alle Decks</option><option value="man"${TSF.g==='man'?' selected':''}>Frei eingetragen</option></select></label></div>
  ${!L.length?'<p class="mut">Noch keine Deck-K.O.-Turniere.</p>':`<div class="tkpi"><div><b>${L.length}</b><span>Turniere</span></div><div><b>${A.G.length}</b><span>Partien</span></div><div><b>${A.DK.size}</b><span>Decks</span></div><div><b>${A.PL.size}</b><span>Spieler</span></div>
  <div><b>${pc&&pc.c?esc(pc.n):'–'}</b><span>Meiste Titel</span></div><div><b>${D[0]&&D[0].c?dLink(D[0].loc,D[0].n):'–'}</b><span>Erfolgreichstes Deck</span></div><div><b>${q5?dLink(q5.loc,q5.n)+' · '+pct(q5.w,q5.l):'–'}</b><span>Beste Quote (ab 5 Spielen)</span></div><div><b>${stk&&stk.mx?dLink(stk.loc,stk.n)+' · '+stk.mx:'–'}</b><span>Längste Siegesserie</span></div></div>
  <input type="search" id="tsq" placeholder="Spieler oder Deck suchen …" style="width:100%;margin:14px 0">
  <section><h3>Spieler</h3><div class="tscr"><table class="stack tsd flt">${th(['Spieler','Turniere','Titel','Finale','S-N','Quote','Serie','Decks','Bestes Deck'],1,[8])}<tbody>${P.map(p=>row(p.n,[esc(p.n),p.t.size,p.c,p.f,`${p.w}-${p.l}`,pct(p.w,p.l),p.mx,p.dk.size,bestDeck(p)],1,[8])).join('')}</tbody></table></div>
  <p class="mut" style="font-size:13px">Finale = Decks im Finale. Serie = längste Siegesserie. Partien zweier Decks desselben Spielers zählen nicht für die Spieler.</p></section>
  <details open><summary>Spieler gegen Spieler</summary>${mxTable(A.G.map(x=>({w:x.wp,l:x.lp})))}</details>
  <details open><summary>Decks</summary><div class="tscr"><table class="stack tsd flt">${th(['Deck','Gruppe','Gespielt von','Turniere','Titel','Finale','S-N','Quote','Ø Runde','Ø Pick','Serie'],3)}<tbody>${D.map(d=>row(d.n+' '+[...d.pls].join(' '),[dLink(d.loc,d.n),d.loc?dGrp(d.loc)||'–':'–',esc([...d.pls].join(', ')),d.t.size,d.c,d.f,`${d.w}-${d.l}`,pct(d.w,d.l),fx(avg(d.rr)),fx(avg(d.pk)),d.mx],3)).join('')}</tbody></table></div>
  <p class="mut" style="font-size:13px">Ø Runde = durchschnittlich erreichte Runde. Ø Pick = durchschnittliche Position bei der Deck-Auswahl (kleiner = früher gewählt).</p></details>
  <details><summary>Lieblingsgegner und Angstgegner der Decks</summary><div class="tscr"><table class="stack tsd flt">${th(['Deck','Am häufigsten geschlagen','Am häufigsten verloren gegen'],3)}<tbody>${D.filter(d=>d.w+d.l).map(d=>row(d.n,[dLink(d.loc,d.n),top(d.beat,n=>n+'×'),top(d.lost,n=>n+'×')],3)).join('')}</tbody></table></div></details>
  <details><summary>Deck gegen Deck</summary><div class="tscr"><table class="stack tsd flt">${th(['Deck','Bilanz','Deck','Spiele'],1,[2])}<tbody>${[...A.DD.values()].sort((a,b)=>b.wa+b.wb-a.wa-a.wb||DN(a.a).localeCompare(DN(b.a))).map(e=>`<tr data-q="${esc((DN(e.a)+' '+DN(e.b)).toLowerCase())}"><td class="${e.wa>e.wb?'win':''}">${DL(e.a)}</td><td class="num"><b>${e.wa} : ${e.wb}</b></td><td class="${e.wb>e.wa?'win':''}">${DL(e.b)}</td><td class="num">${e.wa+e.wb}</td></tr>`).join('')}</tbody></table></div></details>
  <details><summary>Spieler × Deck</summary><div class="tscr"><table class="stack tsd flt">${th(['Spieler','Deck','Turniere','Titel','S-N','Quote'],2)}<tbody>${[...A.PD.values()].sort((a,b)=>a.p.localeCompare(b.p)||b.c-a.c||b.w-a.w).map(e=>row(e.p+' '+e.n,[esc(e.p),dLink(e.loc,e.n),e.t.size,e.c,`${e.w}-${e.l}`,pct(e.w,e.l)],2)).join('')}</tbody></table></div></details>
  <details><summary>Spieler gegen Deck</summary><div class="tscr"><table class="stack tsd flt">${th(['Spieler','Gegnerisches Deck','S-N','Quote'],2)}<tbody>${[...A.PVD.values()].sort((a,b)=>a.p.localeCompare(b.p)||b.w+b.l-a.w-a.l).map(e=>row(e.p+' '+DN(e.k),[esc(e.p),DL(e.k),`${e.w}-${e.l}`,pct(e.w,e.l)],2)).join('')}</tbody></table></div></details>
  ${grps.length>1?`<details><summary>Gruppe gegen Gruppe</summary>${mxTable(A.G.filter(x=>x.W.loc&&x.L.loc&&dGrp(x.W.loc)&&dGrp(x.L.loc)).map(x=>({w:dGrp(x.W.loc),l:dGrp(x.L.loc)})))}</details>`:''}
  <details><summary>Turniere</summary><table class="stack tsd">${th(['Turnier','Datum','Gruppe','Sieger'],9)}<tbody>${L.slice().sort((a,b)=>(b.d||'').localeCompare(a.d||'')).map(T=>`<tr><td><a href="#turnier-${esc(T.id)}">${esc(T.n)}</a></td><td>${esc(T.d||'')}</td><td>${esc(T.grp==='all'?_t('Alle Decks'):T.grp||'–')}</td><td>${T.done?tPn(T,T.win):'<span class="mut">läuft</span>'}</td></tr>`).join('')}</tbody></table></details>`}`;
  $('#tsg').onchange=e=>{TSF.g=e.target.value;vTStat(v)};
  const q=$('#tsq');if(q)q.oninput=()=>{const s=q.value.trim().toLowerCase();for(const tr of v.querySelectorAll('tr[data-q]'))tr.hidden=!!s&&!tr.dataset.q.includes(s);if(s)for(const d of v.querySelectorAll('details'))d.open=true}}
function vTurniere(v){const L=Object.values(TOURS).sort((a,b)=>(b.d||'').localeCompare(a.d||'')||b.upd-a.upd),VL=Object.entries(TVORL);
  v.innerHTML=`<div class="row" style="margin-bottom:16px"><h2 style="margin:0">Turniere</h2><span class="sp"></span>${L.some(T=>T.fmt==='deck')?'<button class="ghost" id="tstat">📊 <span>Statistik</span></button>':''}${canWrite?'<button class="ghost" id="tgrp">Deck-Gruppen</button><button class="pri" id="tnew">Neues Turnier</button>':''}</div>
  <p class="mut" style="margin-top:0">Für kleine private Turniere: Deck K.O., Swiss, K.-o. oder Jeder gegen jeden, mit Rundentimer, Tabelle und Tiebreakern (OMW %, GW %).</p>
  ${canWrite&&VL.length?`<div class="row" style="flex-wrap:wrap;gap:6px;margin-bottom:14px"><span class="mut">Aus Vorlage:</span>${VL.map(([k,x])=>`<button type="button" class="sm" data-tv="${esc(k)}">▶ ${esc(x.n)}</button>`).join('')}</div>`:''}
  <div class="tlist">${L.map(T=>`<a class="tcard" href="#turnier-${esc(T.id)}"><b>${esc(T.n)}</b><span class="mut">${esc(T.d||'')} · <span>${esc(TFMT[T.fmt])}</span> · Bo${T.bo} · <span>${T.P.length} Spieler</span>${T.fmt==='deck'?` · <span>${(T.D||[]).length} Decks</span>${T.grp&&T.grp!=='all'?' · '+esc(T.grp):''}`:''}</span><span class="tst ${T.done?'fin':'run'}">${T.done?`<span>Beendet</span> · <span>Sieger:</span> ${tPn(T,T.win)}`:T.R.length?`<span>Runde ${T.R.length}</span>`:T.ph==='draft'?'<span>Deck-Auswahl läuft</span>':'Noch nicht gestartet'}</span></a>`).join('')||'<p class="mut">Noch keine Turniere angelegt.</p>'}</div>`;
  const b=$('#tnew');if(b)b.onclick=()=>tourDlg();const s=$('#tstat');if(s)s.onclick=()=>location.hash='turnier-statistik';const gb=$('#tgrp');if(gb)gb.onclick=grpDlg;
  for(const x of v.querySelectorAll('[data-tv]'))x.onclick=()=>tourDlg(null,x.dataset.tv)}
function tourDlg(T0,vid){const V=!T0&&vid&&TVORL[vid];
  const T=T0||{id:rid(),n:V?.tn||'',d:today(),fmt:V?.fmt||'deck',bo:V?.bo||1,min:V?.min||40,cut:V?.cut||0,rounds:V?.rounds||0,nd:V?.nd||8,src:V?.src||'pool',grp:V?.grp||'',P:(V?.pl||[]).map(n=>({id:rid(),n,drop:0})),R:[]};
  if(V&&V.dk){T.D=[];for(const [pn,L] of Object.entries(V.dk)){const p=T.P.find(p=>p.n===pn);if(p)for(const n of L)T.D.push({id:rid(),n,pl:p.id})}}
  const started=T.R.length>0,lock=started||(T.fmt==='deck'&&T.src==='pool'&&(T.D||[]).length>0);
  const gopt=()=>`<option value="">– Gruppe wählen –</option>${DGRP.map(g=>`<option value="${g}"${T.grp===g?' selected':''}>${g} (${grpDecks(g).length})</option>`).join('')}<option value="all"${T.grp==='all'?' selected':''}>Alle Decks (${allDecks().length})</option>`;
  openDlg(`<h2>${T0?'Turnier bearbeiten':'Neues Turnier'}</h2>
  ${T0?'':`<div class="row" style="align-items:end;gap:6px"><label style="flex:1">Vorlage<select id="tvsel"><option value="">– keine –</option>${Object.entries(TVORL).map(([k,x])=>`<option value="${esc(k)}"${k===vid?' selected':''}>${esc(x.n)}</option>`).join('')}</select></label><button type="button" class="ghost" id="tvsave" title="Speichert Format, Spieler und Einstellungen für das nächste Mal">Als Vorlage speichern</button><button type="button" class="ghost" id="tvdel" title="Vorlage löschen">✕</button></div>`}
  <label>Name<input name="n" required value="${esc(T.n)}" placeholder="z. B. Freitagsrunde"></label>
  <div class="grid2" style="gap:12px"><label>Datum<input name="d" type="date" value="${esc(T.d)}"></label><label>Format<select name="fmt"${lock?' disabled':''}>${Object.entries(TFMT).map(([k,n])=>`<option value="${k}"${T.fmt===k?' selected':''}>${n}</option>`).join('')}</select></label>
  <label>Matches<select name="bo"${started?' disabled':''}><option value="1"${T.bo==1?' selected':''}>Best of 1</option><option value="3"${T.bo==3?' selected':''}>Best of 3</option></select></label><label>Rundenzeit (Minuten)<input name="min" type="number" min="1" max="180" value="${T.min}"></label>
  <label class="nodk">Swiss-Runden (0 = automatisch)<input name="rounds" type="number" min="0" max="15" value="${T.rounds||0}"></label><label class="nodk">Top Cut nach Swiss<select name="cut">${[[0,'Kein Top Cut'],[2,'Top 2 (Finale)'],[4,'Top 4'],[8,'Top 8']].map(([k,n])=>`<option value="${k}"${T.cut==k?' selected':''}>${n}</option>`).join('')}</select></label></div>
  <label><span>Spieler (einer pro Zeile)</span> <small class="mut dkonly">Die Reihenfolge ist die Reihenfolge bei der Deck-Auswahl.</small><textarea name="pl" rows="6" placeholder="Wladi&#10;Max&#10;Anna"${lock&&!started?' readonly':''}>${esc(T.P.filter(p=>!p.drop||!started).map(p=>p.n).join('\n'))}</textarea></label>
  <div id="tdk" class="tdk"><div class="grid2" style="gap:12px"><label>Decks pro Spieler<input name="nd" type="number" min="1" max="40" value="${T.nd||8}"${lock?' disabled':''}></label>
    <label>Decks<select name="src"${lock?' disabled':''}><option value="pool"${T.src!=='man'?' selected':''}>Vorhandene Decks verknüpfen</option><option value="man"${T.src==='man'?' selected':''}>Frei eintragen</option></select></label></div>
    <div class="tpool"><label>Gruppe<select name="grp"${lock?' disabled':''}>${gopt()}</select></label>
    <p class="mut" style="margin:0;font-size:14px">Die Spieler wählen reihum ein Deck aus der Gruppe. Jeder Durchgang läuft in umgekehrter Reihenfolge, bis jeder seine Decks hat.</p>
    <details><summary>Deck-Gruppen zuweisen</summary><p class="mut" style="font-size:13px;margin:4px 0">Die Gruppe wird in die Notiz des Decks geschrieben.</p><input type="search" id="tgq" placeholder="Deck suchen …" style="width:100%"><div class="dglist" id="tgl"></div></details></div>
    <p class="mut" style="margin:0;font-size:14px">Runde 1 hat so viele Teilrunden wie Decks pro Spieler. In jeder Teilrunde spielen die Spieler gegeneinander (erst gegen jeden einmal, bevor sich ein Duell wiederholt) und jeder wählt eins seiner Decks. Die Sieger-Decks kommen in die nächste Runde, bis zum Finale.</p>
    <div id="tdkm" class="tdk"></div></div>
  ${started?'<p class="mut" style="margin:0;font-size:14px">Neue Namen werden als Nachzügler ab der nächsten Runde gepaart. Entfernte Namen werden als ausgestiegen markiert.</p>':''}
  <div class="row"><button value="cancel" formnovalidate>Abbrechen</button><span class="sp"></span><button class="pri" value="ok">Speichern</button></div>`,async f=>{
    const fm=lock?T.fmt:f.fmt.value,names=[...new Set(f.pl.value.split('\n').map(x=>x.trim()).filter(Boolean))],man=[];
    if(fm==='deck'&&!lock&&f.src.value==='man')for(const n of names){const ta=[...f.querySelectorAll('[data-dpl]')].find(x=>x.dataset.dpl===n);for(const dn of (ta?.value||'').split('\n').map(x=>x.trim()).filter(Boolean))man.push({n:dn,pn:n})}
    T.n=f.n.value.trim()||_t('Turnier');T.d=f.d.value;if(!lock)T.fmt=fm;if(!started)T.bo=+f.bo.value;T.min=Math.max(1,+f.min.value||40);T.rounds=Math.max(0,+f.rounds.value||0);T.cut=+f.cut.value||0;
    if(fm==='deck'&&!lock){T.nd=Math.max(1,+f.nd.value||8);T.src=f.src.value;T.grp=T.src==='pool'?f.grp.value:''}
    if(!(lock&&!started)){for(const p of T.P)p.drop=names.includes(p.n)?0:1;if(!started)T.P=T.P.filter(p=>!p.drop);
      for(const n of names)if(!T.P.some(p=>p.n===n))T.P.push({id:rid(),n,drop:0});if(!started)T.P.sort((a,b)=>names.indexOf(a.n)-names.indexOf(b.n))}
    if(T.P.filter(p=>!p.drop).length<2){toast(_t('Mindestens 2 Spieler'));return}
    if(fm==='deck'&&!started){if(T.src==='pool'){T.pool=[...new Set([...(lock?T.pool||[]:[]),...grpDecks(T.grp).map(l=>l.id)])];if(!lock)T.D=[];T.ph=dPicker(T)?'draft':''}
      else{const byN=new Map(allDecks().map(l=>[l.name.trim().toLowerCase(),l.id])),old=T.D||[];T.D=man.map(x=>{const p=T.P.find(p=>p.n===x.pn);const o=old.find(d=>d.n===x.n&&d.pl===p?.id);return {id:o?.id||rid(),n:x.n,pl:p?.id,loc:byN.get(x.n.toLowerCase())||null}});T.ph='';if(T.D.length<2){toast(_t('Mindestens 2 Decks'));return}}}
    if(!T.tm)T.tm={left:T.min*60000,run:0,end:0};else if(!T.tm.run)T.tm.left=Math.min(T.tm.left??Infinity,T.min*60000);
    await saveTour(T);location.hash='turnier-'+T.id;render()});
  const f=$('#dlgf'),cache={};for(const d of T.D||[]){const n=tP(T,d.pl)?.n;if(n)(cache[n]=cache[n]||[]).push(d.n)}
  const nm=()=>[...new Set(f.pl.value.split('\n').map(x=>x.trim()).filter(Boolean))];
  const check=()=>{const fm=lock?T.fmt:f.fmt.value,need=nm().length*Math.max(1,+f.nd.value||8),g=f.grp.value,have=grpDecks(g).length;
    f.grp.setCustomValidity(fm==='deck'&&!lock&&f.src.value==='pool'?(!g?_t('Bitte eine Gruppe wählen'):have<need?_t(`Die Gruppe hat nur ${have} Decks (gebraucht: ${need})`):''):'')};
  const draw=()=>{const fm=lock?T.fmt:f.fmt.value,src=lock?T.src:f.src.value,box=$('#tdkm');for(const ta of box.querySelectorAll('[data-dpl]'))cache[ta.dataset.dpl]=ta.value.split('\n');
    $('#tdk').hidden=fm!=='deck';for(const x of f.querySelectorAll('.nodk'))x.hidden=fm==='deck';for(const x of f.querySelectorAll('.dkonly'))x.hidden=fm!=='deck';f.querySelector('.tpool').hidden=src==='man';
    box.innerHTML=fm==='deck'&&src==='man'?`<p class="mut" style="margin:0;font-size:14px">Namen, die genau einem vorhandenen Deck entsprechen, werden automatisch verknüpft.</p>${nm().map(n=>`<label><span>Decks von <b>${esc(n)}</b> (eines pro Zeile)</span><textarea data-dpl="${esc(n)}" rows="4"${started?' disabled':''}>${esc((cache[n]||[]).join('\n'))}</textarea></label>`).join('')}`:'';check()};
  const glist=()=>{const q=($('#tgq').value||'').trim().toLowerCase();$('#tgl').innerHTML=allDecks().filter(l=>!q||l.name.toLowerCase().includes(q)).map(l=>`<div class="dgr"><span>${esc(l.name)}</span><span class="seg">${[...DGRP,''].map(g=>`<button type="button" class="sm ${dGrp(l.id)===g?'pri':'ghost'}" data-g="${g}" data-l="${esc(l.id)}"${canWrite?'':' disabled'}>${g||'–'}</button>`).join('')}</span></div>`).join('')||'<p class="mut">Keine Decks gefunden.</p>'};
  $('#tgl').onclick=async e=>{const b=e.target.closest('[data-l]');if(!b)return;b.disabled=true;if(await setGrp(b.dataset.l,b.dataset.g)){const v=f.grp.value;f.grp.innerHTML=gopt();f.grp.value=v;glist();check()}else b.disabled=false};
  $('#tgq').oninput=glist;glist();
  f.pl.addEventListener('input',draw);f.fmt.addEventListener('change',draw);f.src.addEventListener('change',draw);f.grp.addEventListener('change',()=>{T.grp=f.grp.value;check()});f.nd.addEventListener('input',check);draw();
  const vs=$('#tvsel');if(vs){vs.onchange=()=>{const k=vs.value;if(k){$('#dlg').close();tourDlg(null,k)}};
    $('#tvsave').onclick=async()=>{const n=prompt(_t('Name der Vorlage'),vs.value?TVORL[vs.value]?.n:f.n.value||'');if(!n)return;const k=vs.value&&TVORL[vs.value]?.n===n?vs.value:rid();draw();
      TVORL={...TVORL,[k]:{n:n.trim(),tn:f.n.value.trim(),fmt:f.fmt.value,bo:+f.bo.value,min:+f.min.value||40,rounds:+f.rounds.value||0,cut:+f.cut.value||0,pl:nm(),nd:+f.nd.value||8,src:f.src.value,grp:f.grp.value,...(f.src.value==='man'?{dk:Object.fromEntries(nm().map(p=>[p,(cache[p]||[]).map(x=>x.trim()).filter(Boolean)]))}:{})}};
      await saveVorl();vs.innerHTML=`<option value="">– keine –</option>${Object.entries(TVORL).map(([x,o])=>`<option value="${esc(x)}">${esc(o.n)}</option>`).join('')}`;vs.value=k;toast(_t('Vorlage gespeichert'))};
    $('#tvdel').onclick=async()=>{const k=vs.value;if(!k||!confirm(_t('Vorlage „*“ löschen?').replace('*',TVORL[k].n)))return;const N={...TVORL};delete N[k];TVORL=N;await saveVorl();vs.querySelector(`option[value="${CSS.escape(k)}"]`)?.remove();vs.value=''}}}
function vTurnier(v,id){if(id==='statistik')return vTStat(v);const T=TOURS[id];if(!T){v.innerHTML='<p>Dieses Turnier gibt es nicht (mehr). <a href="#turniere">Zurück</a></p>';return}
  const st=tStage(T),S=standings(T),cur=T.R[T.R.length-1],ri=T.R.length-1,w=canWrite,RES=T.bo>1?[[2,0],[2,1],[1,1],[1,2],[0,2]]:[[1,0],[0,0],[0,1]];
  const rLabel=(R,i)=>R.t==='d'?dLabel(R,i):R.t==='k'?(R.m.length===1?_t('Finale'):R.m.length===2?_t('Halbfinale'):R.m.length===4?_t('Viertelfinale'):_t('K.-o.-Runde *').replace('*',i+1)):_t('Runde *').replace('*',i+1);
  const side=(m,k,R,live)=>{const id=m[k],p=k==='a'?m.pa:m.pb;if(id)return tPn(T,id)+(live&&w&&!m.ok&&!m.by?` <button type="button" class="sm ghost" data-un="${k}" title="Deck neu wählen">↺</button>`:'');if(k==='b'&&m.by)return '<i class="mut">Freilos</i>';
    const pn=`<b>${esc(tP(T,p)?.n||'?')}</b>`;if(!live||!w)return pn+' <small class="mut">Deck offen</small>';const fr=dFree(T,R,p).filter(x=>x!==m[k==='a'?'b':'a']);
    return `${pn}<br><select data-ds="${k}"><option value="">Deck wählen …</option>${fr.map(x=>`<option value="${esc(x)}">${esc(dNm(tD(T,x)))}</option>`).join('')}<option value="?">🎲 Zufällig</option></select>`};
  const mRow=(m,i,R,live)=>{const r=mRes(m),nd='pa' in m,full=!nd||(m.a&&m.b);return `<tr data-m="${i}"><td class="num mut">${i+1}</td><td class="${r===1&&full?'win':''}">${nd?side(m,'a',R,live):tPn(T,m.a)}</td><td class="num tres">${!m.b&&!m.pb?'<span class="mut">–</span>':m.ok?`${m.ga} : ${m.gb}${r===0?' <small class="mut">Unentschieden</small>':''}`:'<span class="mut">offen</span>'}</td><td class="${r===2?'win':''}">${nd?side(m,'b',R,live):tPn(T,m.b)}</td>
    <td class="num">${live&&w&&m.a&&m.b?`<span class="rbtns">${RES.filter(([x,y])=>!((R.t==='k'||R.t==='d')&&x===y)).map(([x,y])=>`<button type="button" class="sm${m.ok&&m.ga===x&&m.gb===y?' pri':' ghost'}" data-r="${x}-${y}">${x===y?(x?'1:1':'='):x+':'+y}</button>`).join('')}${m.ok?'<button type="button" class="sm ghost" data-r="x" title="Ergebnis löschen">✕</button>':''}</span>`:''}</td></tr>`};
  const mTab=(R,live)=>{let last=-1;const own=new Set((R.ids||[]).map(id=>tD(T,id)?.pl));return `<table class="stack tm"><tbody>${R.m.map((m,i)=>{let h='';if(m.s!==undefined&&m.s!==last){last=m.s;const inS=new Set(R.m.filter(x=>x.s===m.s).flatMap(x=>[x.pa,x.pb])),out=T.P.filter(p=>own.has(p.id)&&!inS.has(p.id));
    h=`<tr class="tsub"><td colspan="5"><span>Teilrunde ${m.s+1}</span>${out.length?` <small class="mut">· <span>Pause:</span> ${esc(out.map(p=>p.n).join(', '))}</small>`:''}</td></tr>`}return h+mRow(m,i,R,live)}).join('')}</tbody></table>`};
  const nextLbl={start:'Turnier starten (Runde 1 paaren)',next:'Nächste Runde paaren',cut:'Top Cut starten',final:'Turnier beenden'}[st];
  let left='',right='';
  if(st==='draft'){const p=dPicker(T),n=T.P.length,k=(T.D||[]).length,tot=n*(T.nd||8),av=dAvail(T),DS=dAgg(Object.values(TOURS).filter(x=>x.fmt==='deck'&&x.id!==T.id)).DK;
    left=`<section><h3>Deck-Auswahl</h3>${p?`<p class="note" style="margin-top:0"><b>${esc(p.n)}</b> <span>wählt</span> · <span>Pick ${k+1} von ${tot}</span> · <span>Durchgang ${Math.floor(k/n)+1}</span>${Math.floor(k/n)%2?' <span>(rückwärts)</span>':''}</p>`:''}
    <input type="search" id="dpq" placeholder="Deck suchen …" style="width:100%;margin-bottom:8px"><div class="dpool">${av.map(l=>{const s=DS.get('L'+l.id);return `<button type="button" class="dpk" data-pk="${esc(l.id)}" style="--c:${locCol(l.id,l)}"${w?'':' disabled'}><b>${esc(l.name)}</b>${s&&s.w+s.l?`<small>${s.w}-${s.l}${s.c?' · 🏆 '+s.c:''}</small>`:''}</button>`}).join('')||'<p class="mut">Keine Decks mehr in der Gruppe.</p>'}</div>
    ${w?`<div class="row" style="margin-top:10px"><button type="button" class="ghost" id="dundo"${k?'':' disabled'}>Letzten Pick zurücknehmen</button><button type="button" class="ghost" id="drnd">Rest zufällig verteilen</button></div>`:''}</section>`;
    right=`<section><h3>Gewählte Decks</h3><div class="dpicks">${T.P.map(pp=>{const L=(T.D||[]).filter(d=>d.pl===pp.id);return `<div class="${p&&p.id===pp.id?'on':''}"><h4>${esc(pp.n)} <small class="mut">${L.length} / ${T.nd||8}</small></h4><ol>${L.map(d=>`<li>${dLink(d.loc,dNm(d))} <small class="mut">#${d.pk}</small></li>`).join('')}</ol></div>`}).join('')}</div></section>`}
  else{left=`<section><h3>${cur?rLabel(cur,ri):'Paarungen'}</h3>${cur?mTab(cur,!T.done):T.fmt==='deck'&&T.src==='pool'?`<p class="mut">Deck-Auswahl abgeschlossen.</p>`:'<p class="mut">Noch keine Runde gepaart.</p>'}
    ${w&&!T.done?`<div class="row" style="margin-top:12px"><button type="button" class="pri" id="tnext"${st==='play'?' disabled title="Erst alle Ergebnisse eintragen"':''}>${st==='play'?'Nächste Runde (erst alle Ergebnisse eintragen)':nextLbl}</button>${st==='final'?'':cur&&!T.done?'<button type="button" class="ghost" id="tend">Turnier jetzt beenden</button>':''}${st==='start'&&T.fmt==='deck'&&T.src==='pool'?'<button type="button" class="ghost" id="dundo">Letzten Pick zurücknehmen</button>':''}</div>`:''}</section>`;
    right=T.fmt==='deck'?deckTables(T):`<section><h3>Tabelle</h3><table class="stack tsd"><thead><tr><th class="num">#</th><th>Spieler</th><th class="num">Punkte</th><th class="num">S-N-U</th><th class="num" title="Durchschnittliche Match-Gewinnquote der Gegner">OMW %</th><th class="num" title="Eigene Spiel-Gewinnquote">GW %</th>${w&&!T.done?'<th></th>':''}</tr></thead><tbody>${S.map((x,i)=>`<tr class="${x.p.drop?'drop':''}"><td class="num">${i+1}</td><td>${esc(x.p.n)}${x.p.drop?' <small class="mut">ausgestiegen</small>':''}</td><td class="num"><b>${x.mp}</b></td><td class="num">${x.w}-${x.l}-${x.d}</td><td class="num">${(x.omw*100).toFixed(1)}</td><td class="num">${(x.gwp*100).toFixed(1)}</td>${w&&!T.done?`<td class="num"><button type="button" class="sm ghost" data-drop="${esc(x.p.id)}">${x.p.drop?'Wieder rein':'Aussteigen'}</button></td>`:''}</tr>`).join('')}</tbody></table>
    <p class="mut" style="font-size:13px">Sieg 3, Unentschieden 1, Niederlage 0 Punkte. Freilos zählt als Sieg. Gleichstand: OMW %, dann GW %, dann OOMW %.</p></section>`}
  v.innerHTML=`<p><a href="#turniere">← Turniere</a></p>
  <div class="row" style="margin-bottom:4px"><h2 style="margin:0">${esc(T.n)}</h2><span class="sp"></span>${w?'<button class="ghost" id="tedit">Bearbeiten</button><button class="ghost" id="tdel">Löschen</button>':''}<button class="ghost" id="tcopy">Als Text kopieren</button><button class="ghost" id="tprint">Drucken</button></div>
  <p class="mut" style="margin:0 0 16px">${esc(T.d||'')} · <span>${esc(TFMT[T.fmt])}</span> · Bo${T.bo} · <span>${T.P.filter(p=>!p.drop).length} Spieler</span>${T.fmt==='deck'?` · <span>${(T.D||[]).length} Decks</span>${T.grp?' · '+esc(T.grp==='all'?_t('Alle Decks'):T.grp):''}`:''}${T.fmt==='swiss'?` · <span>${T.rounds||swissN(T.P.length)} Swiss-Runden</span>${T.cut?' · Top '+T.cut:''}`:''}</p>
  ${T.done?`<div class="note tchamp">🏆 <span>Sieger:</span> <b>${tPn(T,T.win)}</b></div>`:''}
  ${!T.done&&cur?`<section class="ttimer" id="ttbox"><div class="tl">${rLabel(cur,ri)}</div><div class="tt" id="ttime" data-t="${esc(T.id)}">${mmss(tLeft(T))}</div><div class="row" style="justify-content:center">${w?`<button type="button" class="pri" id="tgo">${T.tm?.run?'Pause':'Start'}</button><button type="button" class="ghost" id="tplus">+1 Min</button><button type="button" class="ghost" id="tmin">−1 Min</button><button type="button" class="ghost" id="trst">Zurücksetzen</button>`:''}<button type="button" class="ghost" id="tfs">Vollbild</button></div></section>`:''}
  <div class="grid2">${left}${right}</div>
  ${T.R.length>1?`<details style="margin-top:18px"><summary>Frühere Runden</summary>${T.R.slice(0,-1).map((R,i)=>`<h4>${rLabel(R,i)}</h4>${mTab(R,false)}`).join('')}</details>`:''}`;
  const sv=async()=>{await saveTour(T);vTurnier(v,id)};
  for(const tr of v.querySelectorAll('.tm tr[data-m]'))tr.onclick=e=>{if(!cur||T.done||!tr.closest('.grid2'))return;const m=cur.m[+tr.dataset.m];const u=e.target.closest('[data-un]');if(u){m[u.dataset.un]=null;sv();return}
    const b=e.target.closest('[data-r]');if(!b)return;if(b.dataset.r==='x'){m.ok=0;delete m.ga;delete m.gb}else{const [x,y]=b.dataset.r.split('-').map(Number);m.ga=x;m.gb=y;m.ok=1}sv()};
  for(const s of v.querySelectorAll('.grid2 select[data-ds]'))s.onchange=()=>{const m=cur.m[+s.closest('tr').dataset.m],k=s.dataset.ds;let val=s.value;if(!val)return;
    if(val==='?')val=shuffle(dFree(T,cur,k==='a'?m.pa:m.pb).filter(x=>x!==m[k==='a'?'b':'a']))[0];if(!val)return;m[k]=val;dFill(T,cur);sv()};
  for(const b of v.querySelectorAll('[data-drop]'))b.onclick=()=>{const p=tP(T,b.dataset.drop);p.drop=p.drop?0:1;sv()};
  for(const b of v.querySelectorAll('[data-pk]'))b.onclick=()=>{dPick(T,b.dataset.pk);sv()};
  const dq=$('#dpq');if(dq)dq.oninput=()=>{const s=dq.value.trim().toLowerCase();for(const b of v.querySelectorAll('[data-pk]'))b.hidden=!!s&&!b.textContent.toLowerCase().includes(s)};
  const du=$('#dundo');if(du)du.onclick=()=>{if(T.R.length||!(T.D||[]).length)return;T.D.pop();T.ph='draft';sv()};
  const dr=$('#drnd');if(dr)dr.onclick=()=>{if(!confirm(_t('Alle übrigen Decks zufällig verteilen?')))return;let g=0;while(dPicker(T)&&g++<999){const av=dAvail(T);if(!av.length)break;dPick(T,shuffle(av)[0].id)}if(dPicker(T))toast(_t('Nicht genug Decks in der Gruppe'));sv()};
  const nx=$('#tnext');if(nx)nx.onclick=()=>{tAdvance(T);sv()};const en=$('#tend');if(en)en.onclick=()=>{if(confirm(_t('Turnier jetzt beenden? Die aktuelle Tabelle gilt als Endstand.'))){T.done=1;T.win=tWinner(T);sv()}};
  const tm=T.tm||(T.tm={left:(T.min||40)*60000,run:0,end:0});
  const g=$('#tgo');if(g)g.onclick=()=>{if(tm.run){tm.left=tLeft(T);tm.run=0}else{tm.end=Date.now()+tLeft(T);tm.run=1}sv()};
  const adj=d=>{if(tm.run)tm.end+=d;else tm.left=Math.max(0,tLeft(T)+d);sv()};const pl=$('#tplus');if(pl)pl.onclick=()=>adj(60000);const mi=$('#tmin');if(mi)mi.onclick=()=>adj(-60000);
  const rs=$('#trst');if(rs)rs.onclick=()=>{T.tm={left:(T.min||40)*60000,run:0,end:0};sv()};
  const fs=$('#tfs');if(fs)fs.onclick=()=>{const b=$('#ttbox');document.fullscreenElement?document.exitFullscreen():b.requestFullscreen?.()};
  const ed=$('#tedit');if(ed)ed.onclick=()=>tourDlg(T);const dl=$('#tdel');if(dl)dl.onclick=async()=>{if(!confirm(_t('Turnier „*“ löschen?').replace('*',T.n)))return;await saveTour(T,1);location.hash='turniere'};
  $('#tprint').onclick=()=>print();
  $('#tcopy').onclick=()=>{const L=[T.n+(T.d?' – '+T.d:''),'',_t('Tabelle')+':',...(T.fmt==='deck'?deckStats(T).pl.map((x,i)=>`${i+1}. ${x.p.n} – ${x.w*3} ${_t('Punkte')} (${x.w}-${x.l})`):S.map((x,i)=>`${i+1}. ${x.p.n} – ${x.mp} ${_t('Punkte')} (${x.w}-${x.l}-${x.d}, OMW ${(x.omw*100).toFixed(1)} %)`))];
    if(cur&&!T.done)L.push('',rLabel(cur,ri)+':',...cur.m.map((m,i)=>`${i+1}. ${m.a?tNm(T,m.a):tP(T,m.pa)?.n||'?'} – ${m.b?tNm(T,m.b):m.pb?tP(T,m.pb)?.n||'?':_t('Freilos')}${m.ok&&m.b?` (${m.ga}:${m.gb})`:''}`));if(T.done)L.push('',_t('Sieger')+': '+tNm(T,T.win));
    navigator.clipboard.writeText(L.join('\n')).then(()=>toast(_t('Text kopiert')),()=>{})}}
async function tLoad(){if(!sb||SETTINGS_OK===false)return;const {data,error}=await sb.from('settings').select('key,value').like('key','tour-%');if(error)return;const N={};for(const x of data||[])if(x.value?.id)N[x.value.id]=x.value;
  for(const [k,T] of Object.entries(TOURS))if(N[k]?(T.upd||0)>(N[k].upd||0):(T.upd||0)>Date.now()-120000)N[k]=T;
  if(JSON.stringify(N)!==JSON.stringify(TOURS)){TOURS=N;localStorage.setItem('ygo-tours',JSON.stringify(N));const h=route();if((h==='turniere'||h.startsWith('turnier-'))&&!$('#dlg').open&&!document.querySelector('#view input:focus,#view select:focus'))render()}}
setInterval(()=>{const h=route();if((h==='turniere'||(h.startsWith('turnier-')&&h!=='turnier-statistik'))&&document.visibilityState==='visible')tLoad()},8000);
/* Set-Fortschritt: alle Sets, frei sortier- und filterbar; je Karte alle Raritäten (vorhanden farbig, fehlend grau) */
const slotK=c=>String(c||'').toUpperCase().replace(/-[A-Z]{0,2}(\d+[A-Z]?)$/,'-$1');
function setOwn(){const code=new Set(),cr=new Set(),ids=new Set();for(const [lid] of LOCS)for(const e of locCards(lid)){if(!e.id||e.mi)continue;ids.add(mainId(e.id));if(e.s){const k=slotK(e.s);code.add(k);cr.add(k+'|'+(e.ra||''))}}return {code,cr,ids}}
function setStats(si,O){const L=setCards(si);const by=new Map();for(const [id,r] of L){const k=slotK(r[0]);let x=by.get(k);if(!x)by.set(k,x={k,code:r[0],id,ras:[]});if(/-EN\d/.test(r[0])&&!/-EN\d/.test(x.code))x.code=r[0];if(!x.ras.includes(r[1])&&!/^Weitere Cardmarket/i.test(r[1]||''))x.ras.push(r[1])}
  let n=0,rt=0,rn=0;for(const x of by.values()){x.have=AF.any?O.ids.has(mainId(x.id))||O.code.has(x.k):O.code.has(x.k);if(x.have)n++;x.hr=x.ras.map(ra=>O.cr.has(x.k+'|'+ra));rt+=x.ras.length;rn+=x.hr.filter(Boolean).length}
  return {si,t:by.size,n,rt,rn,list:[...by.values()]}}
const SORTS=[['date','Erscheinungsdatum aufsteigend'],['date-','Erscheinungsdatum absteigend'],['name','Name A–Z'],['name-','Name Z–A'],['pct','Fortschritt absteigend'],['pct-','Fortschritt aufsteigend'],['size','Meiste Karten'],['size-','Wenigste Karten']];
const SFILT=[['','Alle Sets'],['started','Angefangen'],['part','Angefangen, nicht komplett'],['done','Komplett'],['none','Noch keine Karte'],['multi','Mit mehreren Raritäten pro Karte']];
function aSets(el){const O=setOwn();AF.ss=AF.ss||'date';AF.sf=AF.sf??'';
  const S=[];for(let si=0;si<SETS.length;si++){if(!setCards(si).length)continue;S.push(setStats(si,O))}
  const q=norm(AF.sq||''),f=AF.sf,dt=x=>SDATE[x.si]||'9999',pc=x=>x.n/x.t;
  let L=S.filter(x=>(!q||norm(SETS[x.si]+' '+(x.list[0]?.code||'').split('-')[0]).includes(q))&&(f===''||f==='started'&&x.n||f==='part'&&x.n&&x.n<x.t||f==='done'&&x.n===x.t||f==='none'&&!x.n||f==='multi'&&x.rt>x.t));
  const cmp={date:(a,b)=>dt(a).localeCompare(dt(b))||SETS[a.si].localeCompare(SETS[b.si]),name:(a,b)=>SETS[a.si].localeCompare(SETS[b.si]),pct:(a,b)=>pc(b)-pc(a)||b.n-a.n,size:(a,b)=>b.t-a.t}[AF.ss.replace('-','')];
  L.sort(cmp);if(AF.ss.endsWith('-'))L.reverse();
  const yr=x=>SDATE[x.si]?fmtD(SDATE[x.si]):'';
  el.innerHTML=`<div class="row" style="margin-bottom:10px;flex-wrap:wrap"><input id="ssq" placeholder="Set suchen…" value="${esc(AF.sq||'')}" style="flex:1 1 200px"><select id="ssf" style="flex:0 1 230px">${SFILT.map(([k,n])=>`<option value="${k}"${k===f?' selected':''}>${n}</option>`).join('')}</select><select id="sss" style="flex:0 1 250px">${SORTS.map(([k,n])=>`<option value="${k}"${k===AF.ss?' selected':''}>${n}</option>`).join('')}</select><label class="row" style="gap:6px;flex:0 0 auto"><input type="checkbox" id="sany"${AF.any?' checked':''}> jede Version der Karte zählt</label></div>
  <p class="mut" style="margin-top:0;font-size:14px"><span>${AF.any?'Eine Karte zählt als vorhanden, wenn du sie in irgendeiner Version hast.':'Eine Karte zählt als vorhanden, wenn du genau diesen Set-Code eingetragen hast.'}</span> <span>Raritäten-Symbole: farbig = vorhanden, grau = fehlt.</span> <span>${L.length} von ${S.length} Sets.</span></p>
  ${L.slice(0,AF.slim||150).map(x=>`<details class="setp" data-si="${x.si}"><summary><span>${esc(SETS[x.si])}<small class="mut"> · ${esc((x.list[0]?.code||'').split('-')[0])}${yr(x)?' · '+esc(yr(x)):''}</small></span><span class="pbar"><i style="width:${(x.n/x.t*100).toFixed(1)}%"></i></span><span class="num">${x.n}/${x.t} · ${Math.floor(x.n/x.t*100)} %${x.rt>x.t?`<small class="mut" style="display:block">Raritäten ${x.rn}/${x.rt}</small>`:''}</span></summary><div class="setl"></div></details>`).join('')||'<p class="mut">Keine Sets gefunden.</p>'}
  ${L.length>(AF.slim||150)?`<p><button type="button" id="smore">Weitere ${Math.min(150,L.length-(AF.slim||150))} Sets anzeigen</button></p>`:''}`;
  const re=()=>{const p=$('#ssq').selectionStart,foc=document.activeElement?.id==='ssq';aSets(el);if(foc){const i=$('#ssq');i.focus();i.setSelectionRange(p,p)}};
  $('#ssq').oninput=e=>{AF.sq=e.target.value;AF.slim=0;re()};$('#ssf').onchange=e=>{AF.sf=e.target.value;AF.slim=0;re()};$('#sss').onchange=e=>{AF.ss=e.target.value;re()};$('#sany').onchange=e=>{AF.any=e.target.checked;re()};
  const mo=$('#smore');if(mo)mo.onclick=()=>{AF.slim=(AF.slim||150)+150;re()};
  for(const d of el.querySelectorAll('details.setp'))d.addEventListener('toggle',()=>{if(!d.open)return;const x=setStats(+d.dataset.si,O);
    d.querySelector('.setl').innerHTML=`${x.n===x.t?'<p class="up" style="margin:6px 0">✓ Komplett</p>':''}<ul class="setm">${x.list.map(k=>`<li class="${k.have?'have':'nohave'}"><span class="mut">${esc(k.code)}</span> <span data-cid="${+k.id}" translate="no">${esc(lname(card(k.id)||{en:'#'+k.id}))}</span> <span class="rbs">${k.ras.map((ra,i)=>`<span class="${k.hr[i]?'rhave':'rno'}">${rarBadge(ra)}</span>`).join('')}</span></li>`).join('')}</ul>`})}
function invest(){let k=0,w=0,n=0;const R=[];for(const [lid] of LOCS)for(const e of locCards(lid)){if(e.kp==null||e.mi)continue;const q=+e.q||0,u=unit(e);k+=e.kp*q;w+=u*q;n+=q;R.push({lid,e,q,u,g:(u-e.kp)*q})}return {k,w,n,R}}
function aKauf(el){const I=invest(),g=I.w-I.k;
  el.innerHTML=I.n?`<div class="kpis"><div class="kpi"><span>Bezahlt</span><b class="eur">${esc(eur(I.k))}</b></div><div class="kpi"><span>Heutiger Wert</span><b class="eur">${esc(eur(I.w))}</b></div><div class="kpi"><span>Gewinn/Verlust</span><b class="${g>=0?'up':'dn'}">${g>=0?'+':''}${esc(eur(g))}</b></div><div class="kpi"><span>Karten mit Kaufpreis</span><b>${I.n}</b></div></div>
  <table class="stack"><thead><tr><th>Karte</th><th class="num">Anz.</th><th>Liegt in</th><th class="num">Kaufpreis</th><th class="num">Wert</th><th class="num">Gewinn</th></tr></thead><tbody>${I.R.sort((a,b)=>b.g-a.g).map(r=>`<tr><td>${cellName(r.e)}</td><td class="num">${r.q}</td><td><a href="#ort-${esc(r.lid)}">${esc(LOCS.get(r.lid).name)}</a></td><td class="num">${esc(eur(r.e.kp))}</td><td class="num">${esc(eur(r.u))}</td><td class="num ${r.g>=0?'up':'dn'}">${r.g>=0?'+':''}${esc(eur(r.g))}</td></tr>`).join('')}</tbody></table>`
  :`<p class="mut">Noch keine Kaufpreise erfasst. Schalte unter <a href="#einstellungen" data-hl='[data-show=kp]'>Einstellungen</a> die Spalte „Kaufpreis“ ein und trage in deinen Listen ein, was du pro Stück bezahlt hast.</p>`}
/* ---------- Änderungsprotokoll (settings-Zeilen 'log-…') ---------- */
const LOGQ=[];let logT=0;
function logChange(lid,before,after){const k=e=>[e.id||0,e.pr||0,e.n||'',e.s||'',e.ra||'',e.sd?1:0,e.mi?1:0].join('|'),m=new Map();
  for(const e of before||[]){const x=k(e);m.set(x,{e,d:-(+e.q||0)})}for(const e of after||[]){const x=k(e);const o=m.get(x)||{e,d:0};o.d+=+e.q||0;o.e=e;m.set(x,o)}
  const ch=[...m.values()].filter(o=>o.d).map(o=>[o.d,cname(o.e)+(o.e.s?' ('+o.e.s+')':'')+(o.e.sd?' [Side]':'')+(o.e.mi?' [fehlt]':'')]);if(!ch.length)return;
  LOGQ.push({u:uname(),l:lid,ln:LOCS.get(lid)?.name||'',ch:ch.slice(0,30),more:Math.max(0,ch.length-30)});clearTimeout(logT);logT=setTimeout(flushLog,1500)}
function logAct(t){LOGQ.push({u:uname(),t});clearTimeout(logT);logT=setTimeout(flushLog,500)}
async function flushLog(){if(!SETTINGS_OK||!LOGQ.length)return;const rows=LOGQ.splice(0).map(v=>({key:'log-'+Date.now()+'-'+rid(),value:{...v,ts:Date.now()},upd:Date.now()}));await sb.from('settings').insert(rows)}
async function aLog(el){el.innerHTML='<p class="mut">Lädt …</p>';const {data,error}=await sb.from('settings').select('*').like('key','log-%').order('upd',{ascending:false}).limit(300);
  if(error){el.innerHTML='<p class="mut">Das Protokoll konnte nicht geladen werden.</p>';return}const D=(data||[]).filter(x=>/^log-/.test(x.key));
  const fmt=t=>new Date(t).toLocaleString((window.I18N?I18N.loc():'de-DE'),{dateStyle:'short',timeStyle:'short'});
  el.innerHTML=D.length?`<table class="stack"><thead><tr><th>Wann</th><th>Wer</th><th>Liste</th><th>Änderung</th></tr></thead><tbody>${D.map(({value:v})=>`<tr><td>${esc(fmt(v.ts))}</td><td>${esc(v.u||'')}</td><td>${v.l?(LOCS.has(v.l)?`<a href="#ort-${esc(v.l)}">${esc(LOCS.get(v.l).name)}</a>`:esc(v.ln||'')):''}</td><td>${v.t?esc(v.t):(v.ch||[]).map(([d,n])=>`<span class="${d>0?'up':'dn'}">${d>0?'+':''}${d}</span> ${esc(n)}`).join('<br>')+(v.more?`<br><span class="mut">und ${v.more} weitere</span>`:'')}</td></tr>`).join('')}</tbody></table><p class="mut" style="font-size:14px">Die letzten 300 Änderungen.</p>`:'<p class="mut">Noch keine Änderungen protokolliert. Ab jetzt wird jede Änderung an Listen hier festgehalten.</p>'}
/* ---------- Backup ---------- */
async function backupDl(){const {data:L,error:e1}=await sb.from('locs').select('*');const {data:S}=await sb.from('settings').select('*').not('key','like','log-%');if(e1){toast('Backup fehlgeschlagen: '+e1.message);return}
  dlBlob(new Blob([JSON.stringify({app:'ygo-collection',v:1,date:new Date().toISOString(),locs:L,settings:(S||[]).filter(x=>!/^log-/.test(x.key))},null,1)],{type:'application/json'}),'YGO-Backup '+today()+'.json');logAct('Backup heruntergeladen')}
async function backupRestore(f){let j;try{j=JSON.parse(await f.text())}catch(e){toast('Keine gültige Backup-Datei');return}
  if(j.app!=='ygo-collection'||!Array.isArray(j.locs)){toast('Keine gültige Backup-Datei');return}
  if(!confirm(_t(`Backup vom ${fmtD(j.date)} mit ${j.locs.length} Listen wiederherstellen?`)+'\n\n'+_t('Listen aus dem Backup überschreiben die gleichnamigen (gleiche ID) in der App. Listen, die es nur in der App gibt, bleiben erhalten.')))return;
  const {error}=await sb.from('locs').upsert(j.locs);if(error){toast('Fehler: '+error.message);return}
  if(Array.isArray(j.settings)&&j.settings.length)await sb.from('settings').upsert(j.settings.filter(x=>!/^log-/.test(x.key)));
  for(const l of j.locs)LOCS.set(l.id,l);pend.clear();await loadSettings();logAct(`Backup vom ${fmtD(j.date)} wiederhergestellt (${j.locs.length} Listen)`);render();updHeader();toast('Backup wiederhergestellt')}
/* ---------- Einstellungen ---------- */
function vSettings(v){const A=ALRM(),T=TRD(),X=JSON.parse(localStorage.getItem('ygo-xopt')||'{}');
  v.innerHTML=`<h2 style="margin:0 0 4px">Einstellungen</h2><p class="mut" style="margin:0 0 18px">Anzeige und Design gelten für dieses Gerät, Tags, Zustand &amp; Sprache für alle Mitglieder.</p>
  <div class="sets">
  <section class="card"><h3>Konto &amp; Design</h3><div class="row"><span>Angemeldet als <b>${esc(uname())}</b></span></div><div class="row" style="margin-top:10px"><button type="button" id="s-acc">Konto &amp; Benutzername</button><button type="button" id="s-dsg">Design &amp; Farben</button>${ROLE==='owner'?'<a class="btn" href="#mitglieder">Mitglieder</a>':''}</div></section>
  <section class="card"><h3>Sammlung</h3><div class="row"><button type="button" id="s-kinds" class="rw">Tags verwalten</button><button type="button" id="s-adj" class="rw">Zustand &amp; Sprache, Standard-Sprache</button></div></section>
  ${OPTS.map(([g,L])=>`<section class="card"><h3>Anzeige: ${g}</h3>${L.map(([k,n])=>`<label class="tgl"><input type="checkbox" data-show="${k}"${SHOW(k)?' checked':''}><span>${n}</span></label>`).join('')}</section>`).join('')}
  <section class="card"><h3>Preisalarm</h3><label class="tgl"><input type="checkbox" id="s-aon"${ALON()?' checked':''}><span>Preisalarm aktiv</span></label><label>Hinweis ab einer Änderung von (%)<input type="number" id="s-ap" min="1" max="500" value="${A.p}"${ALON()?'':' disabled'}></label><label>Nur Karten ab einem Stückwert von (€)<input type="number" id="s-am" min="0" step="0.5" value="${A.min}"${ALON()?'':' disabled'}></label><label>Verglichen mit<select id="s-ar"${ALON()?'':' disabled'}>${REFN.map((n,i)=>`<option value="${i}"${A.ref===i?' selected':''}>${n.replace('dem ','')}</option>`).join('')}</select></label></section>
  <section class="card"><h3>Tausch &amp; Verkauf</h3><label class="tgl"><input type="checkbox" id="s-ton"${TRON()?' checked':''}><span>Tausch &amp; Verkauf anzeigen</span></label><label class="tgl"><input type="checkbox" id="s-tman"${WH.man?' checked':''}${canWrite&&TRON()?'':' disabled'}><span>Manuelle Erstellung</span></label><label>Pro Karte behalten (Decks zählen mit)<input type="number" id="s-tk" min="0" max="99" value="${T.keep}"${TRON()&&!WH.man?'':' disabled'}></label><label>Erst ab Stückwert (€)<input type="number" id="s-tm" min="0" step="0.5" value="${T.min}"${TRON()&&!WH.man?'':' disabled'}></label></section>
  <section class="card"><h3>Wants &amp; Haves</h3><label class="tgl"><input type="checkbox" id="s-whon"${WHON()?' checked':''}><span>Wants &amp; Haves anzeigen</span></label><label class="tgl"><input type="checkbox" id="s-whfm"${WH.fm?' checked':''}${canWrite&&WHON()?'':' disabled'}><span>Fehlkarten automatisch als Wants</span></label><p class="mut" style="margin:0;font-size:14px">Die Liste findest du unter <a href="#auswertung" data-at2="wh">Auswertungen</a>. Dort teilst du sie per Link, Bild, Text oder CSV.</p></section>
  <section class="card"><h3>Formate &amp; Banlisten</h3><label>Standardformat für den Turnier-Check<select id="s-fd"${canWrite?'':' disabled'}><option value="none"${TCHK._d==='none'?' selected':''}>Keine – Turnier-Check nur in Decks, in denen du ihn selbst einschaltest</option>${Object.entries(FMTS).map(([k,x])=>`<option value="${k}"${TCHK._d!=='none'&&k===defFmt()?' selected':''}>${x.n} – ${x.d}</option>`).join('')}</select></label><label>Genesys-Punktelimit (Standard)<input type="number" id="s-fc" min="0" step="1" value="${TCHK._cap??100}"${canWrite?'':' disabled'}></label><p class="mut" style="margin:0;font-size:14px">Gilt für Decks mit Turnier-/Competitive-Tag und alle Decks, in denen du den Turnier-Check einschaltest. Im Deck kannst du das Format jederzeit ändern. Banlisten und Genesys-Punkte werden jeden Morgen automatisch aktualisiert.</p></section>
  <section class="card"><h3>Export</h3><label>Standard-Anteil vom Marktpreis bei PDF/Excel (%)<input type="number" id="s-xp" min="1" max="200" value="${X.pct||70}"></label></section>
  <section class="card"><h3>Daten</h3><p class="mut" style="margin-top:0;font-size:14px">Sichert alle Listen, Tags und Einstellungen in einer Datei. Lade ab und zu ein Backup herunter.</p><div class="row"><button type="button" id="s-bk">Backup herunterladen</button>${ROLE==='owner'?'<label class="btn" style="cursor:pointer">Backup wiederherstellen<input type="file" id="s-rs" accept=".json,application/json" style="display:none"></label>':''}<a class="btn ghost" href="#auswertung" id="s-log">Änderungsprotokoll</a></div></section>
  </div>`;
  $('#s-acc').onclick=()=>accDlg();$('#s-dsg').onclick=designDlg;$('#s-kinds').onclick=kindsDlg;$('#s-adj').onclick=adjDlg;$('#s-bk').onclick=backupDl;$('#s-log').onclick=()=>{AF.t='log'};
  const rs=$('#s-rs');if(rs)rs.onchange=e=>{if(e.target.files[0])backupRestore(e.target.files[0]);e.target.value=''};
  for(const c of v.querySelectorAll('[data-show]'))c.onchange=()=>{setShow(c.dataset.show,c.checked);updHeader()};
  const num=(id,f)=>{$(id).onchange=e=>{const n=parseFloat(String(e.target.value).replace(',','.'));if(!isNaN(n)){f(n);saveUI()}}};
  num('#s-ap',n=>UI.alarm={...ALRM(),p:Math.max(1,n)});num('#s-am',n=>UI.alarm={...ALRM(),min:Math.max(0,n)});$('#s-ar').onchange=e=>{UI.alarm={...ALRM(),ref:+e.target.value};saveUI()};
  const tg=(id,f)=>{$(id).onchange=e=>{f(e.target.checked);vSettings(v)}};
  tg('#s-aon',c=>{UI.alarm={...ALRM(),on:c};saveUI()});tg('#s-ton',c=>{UI.trade={...TRD(),on:c};saveUI()});tg('#s-whon',c=>{UI.wh={...(UI.wh||{}),on:c};saveUI()});
  tg('#s-tman',c=>{WH={...WH,man:c};saveWH()});tg('#s-whfm',c=>{WH={...WH,fm:c};saveWH()});
  $('#s-fd').onchange=e=>setTc({_d:e.target.value});$('#s-fc').onchange=e=>setTc({_cap:Math.max(0,Math.round(+e.target.value||0))});
  num('#s-tk',n=>UI.trade={...TRD(),keep:Math.max(0,Math.round(n))});num('#s-tm',n=>UI.trade={...TRD(),min:Math.max(0,n)});
  $('#s-xp').onchange=e=>{const n=Math.max(1,Math.min(200,Math.round(+e.target.value||70)));localStorage.setItem('ygo-xopt',JSON.stringify({...JSON.parse(localStorage.getItem('ygo-xopt')||'{}'),pct:n}))}}
function vHilfe(v){
  v.innerHTML=`<h2>So funktioniert es</h2><div style="max-width:70ch">
  <p><b>Listen</b> sind deine Decks, dein Staple Binder, die Kiste oder alles andere, wo Karten liegen. Jede Karte steht in genau einer Liste; mit „Verschieben“ wanderst du Karten z. B. vom Binder ins Deck.</p>
  <p><b>Karten eintragen:</b> einzeln über die Suche (deutsche und englische Namen) oder per „Liste einfügen“ (eine Karte pro Zeile oder .ydk-Inhalt).</p>
  <p><b>Versionen und Preise:</b> Pro Zeile wählst du Set-Code und Rarität. Der Preis ist dann der Cardmarket-Preistrend genau dieses Drucks (aus Cardmarkets täglicher Preisliste). Ohne Auswahl gilt die günstigste Version der Karte (über YGOPRODeck). Cardmarket unterscheidet nicht zwischen 1. Auflage und Unlimitiert, und wo ein Set eine Karte in mehreren Raritäten hat, ist die Zuordnung geschätzt (mit „≈“ markiert). Ein eigener Preis hat immer Vorrang. Der Wert wird automatisch aus Liste × Preis berechnet, ohne Inventur.</p>
  <p><b>Raritäten:</b> ${['Common','Rare','Super Rare','Ultra Rare','Secret Rare','Ultimate Rare','Ghost Rare','Gold Rare','Platinum Secret Rare','Prismatic Secret Rare','Quarter Century Secret Rare','Starlight Rare',"Collector's Rare",'Starfoil Rare','Shatterfoil Rare','Mosaic Rare'].map(x=>`<span style="white-space:nowrap;margin-right:10px">${rarBadge(x)}${x}</span>`).join(' ')}</p>
  <p><b>Zustand &amp; Sprache:</b> In der Deckliste kannst du pro Zeile Sprache und Zustand wählen. Unter „Decks &amp; Sammlung → Zustand &amp; Sprache“ legst du fest, wie viel Prozent das vom Cardmarket-Preis abweicht. Cardmarket liefert kostenlos keine Preise pro Sprache/Zustand, deshalb ist das eine Schätzung.</p>
  <p><b>Wertverlauf:</b> Einmal pro Tag, an dem jemand die Seite öffnet, wird der Gesamtwert gespeichert und oben als Kurve gezeigt. In einem Deck zeigt die Kurve nur den Wert dieses Decks (ab dem 11.12.2026 aufgezeichnet).</p>
  <p><b>Mitglieder:</b> Wer die App nutzen soll, wird vom Besitzer unter „Mitglieder“ mit seiner E-Mail-Adresse freigeschaltet, als <i>Bearbeiter</i> oder <i>Leser</i>. Beim ersten Besuch erstellt jede Person mit dieser Adresse ein Konto mit eigenem Passwort.</p>
  <p><b>Als App installieren:</b> Am Handy im Browser-Menü „Zum Startbildschirm hinzufügen“ wählen, am PC im Chrome/Edge-Adressfeld auf das Installieren-Symbol klicken.</p>
  <p class="mut">Kartendaten: YGOPRODeck, Stand ${esc(fmtD(cardsV))}. Cardmarket-Preisliste: Stand ${esc(fmtD(printsV))}, wird jeden Morgen automatisch aktualisiert.</p></div>`;
}
function openDlg(html,onOk){const d=$('#dlg'),f=$('#dlgf');f.innerHTML=html;d.returnValue='';
  f.onsubmit=e=>{const sv=e.submitter?.value;if(sv==='ok'){e.preventDefault();if(!f.reportValidity())return;d.close();onOk&&onOk(f)}};d.showModal();f.querySelector('input,textarea')?.focus()}

/* ---------- boot ---------- */
/* ---------- Design ---------- */
const SKINS=[['holo','Holo-Duell','linear-gradient(180deg,#0a1f45,#060b18)','linear-gradient(90deg,#29d3ff,#f2c14e)'],['violett','Violett','radial-gradient(120% 140% at 85% 0%,#3d2a5c,#160f1f)','#e2ad2a'],['nacht','Mitternacht','radial-gradient(90% 120% at 90% 0%,#0e3a5c,#070d18)','#38bdf8'],['pharao','Pharao','linear-gradient(170deg,#2a2015,#17120c)','#d9a521'],['klar','Klar','#ffffff','#2563eb'],['neon','Neon','linear-gradient(120deg,#2e0b3d,#052a33)','linear-gradient(90deg,#f0abfc,#5eead4)'],['blauauge','Blauauge','radial-gradient(110% 140% at 80% 0%,#1d5a8c 0%,#0c2742 45%,#060d18 100%)','#cfe8ff'],['magier','Schwarzer Magier','radial-gradient(120% 140% at 85% 0%,#5b1f8a 0%,#2a0f45 50%,#0e0915 100%)','linear-gradient(90deg,#c084fc,#f472b6)'],['rotauge','Rotauge','radial-gradient(110% 140% at 85% 0%,#7f1d1d 0%,#2a0b0b 50%,#0c0808 100%)','#ef4444'],['millennium','Millennium','linear-gradient(160deg,#3a2c0a 0%,#1a1408 55%,#0d0b07 100%)','#f5c542'],['smaragd','Smaragd','radial-gradient(110% 140% at 85% 0%,#065f46 0%,#06261c 50%,#06100c 100%)','#34d399'],['ozean','Ozean','linear-gradient(170deg,#0e4f5c 0%,#07272e 55%,#051214 100%)','#22d3ee'],['vulkan','Vulkan','radial-gradient(120% 140% at 85% 0%,#9a3412 0%,#3b1308 50%,#100806 100%)','linear-gradient(90deg,#f97316,#fbbf24)'],['frost','Frost','linear-gradient(160deg,#dbeafe 0%,#e0f2fe 50%,#f0f9ff 100%)','#0284c7'],['sakura','Sakura','linear-gradient(160deg,#fbcfe8 0%,#fce7f3 55%,#fdf2f8 100%)','#db2777'],['wald','Wald','linear-gradient(170deg,#1f3a12 0%,#14260c 100%)','#a3e635'],['abendrot','Abendrot','linear-gradient(120deg,#7c2d12 0%,#831843 45%,#3b0764 100%)','linear-gradient(90deg,#fb7185,#fdba74)'],['schatten','Schatten','linear-gradient(180deg,#1c1c1f 0%,#0b0b0c 100%)','#f4f4f5'],['papier','Papier','#ece3cf','#22201b'],['synthwave','Synthwave','linear-gradient(180deg,#2b0b5c 0%,#3d0b4f 55%,#0d0620 100%)','linear-gradient(90deg,#ff4fd8,#22d3ee)'],['terminal','Terminal','linear-gradient(180deg,#05170c 0%,#030806 100%)','#22c55e'],['koenig','Königlich','radial-gradient(110% 140% at 85% 0%,#1e2a6b 0%,#0e1538 50%,#080c1c 100%)','#e6b44c'],['lavendel','Lavendel','linear-gradient(160deg,#ddd6fe 0%,#ede9fe 55%,#f5f3ff 100%)','#7c3aed'],['kupfer','Kupfer','linear-gradient(160deg,#5a2e17 0%,#2a1910 55%,#120d0a 100%)','#d98a5b'],['polarlicht','Polarlicht','linear-gradient(115deg,#064e3b 0%,#0c4a6e 40%,#3b0764 100%)','linear-gradient(90deg,#4ade80,#a78bfa)'],['sand','Wüstensand','linear-gradient(170deg,#e9c88f 0%,#d9ad6a 100%)','#3a2410']];
const KDEF={deck:'#d9773a',binder:'#1f9e8a',box:'#b5407e',other:'#8a8a8a'};
const kdef=k=>CUSTOMK.find(c=>c.k===k)?.c||KB?.c?.[k]||KDEF[k]||'#8a8a8a';
const PAL=['#e5484d','#f76b15','#d9773a','#f5c518','#a3c13a','#30a46c','#1f9e8a','#12a5c4','#3e8ef7','#6e56cf','#8e4ec6','#b5407e','#e93d82','#8d6e52','#8a8a8a','#3a3f4b'];
let UI={};try{UI=JSON.parse(localStorage.getItem('ygo-ui')||'{}')}catch(e){}
/* Anzeige-Einstellungen (pro Gerät): standardmäßig an, außer DEF_OFF */
const DEF_OFF=new Set(['kp','jump']);
function SHOW(k){if(k==='jump')return localStorage.getItem('ygo-jump')==='1';return DEF_OFF.has(k)?!!(UI.on||{})[k]:!(UI.hide||{})[k]}
function setShow(k,v){if(k==='jump'){localStorage.setItem('ygo-jump',v?'1':'0');return}if(DEF_OFF.has(k)){UI.on={...(UI.on||{}),[k]:v}}else{const h={...(UI.hide||{})};if(v)delete h[k];else h[k]=true;UI.hide=h}saveUI()}
const OPTS=[['Kopfbereich',[['total','Gesamtwert der Sammlung'],['chart','Wertverlauf-Diagramm'],['est','Geschätzter Verlauf vor dem ersten gespeicherten Tag'],['delta','Veränderung seit dem Vortag']]],
  ['Listen',[['locnames','Kartennamen und Kartentexte in der App-Sprache (sonst Englisch)'],['thumbs','Kartenbilder (mit Artwork-Auswahl)'],['tip','Großansicht mit Kartentext beim Überfahren mit der Maus'],['again','Feld „+1 weitere Kopie“ nach dem Hinzufügen'],['just','Zuletzt hinzugefügte Karte hervorheben'],['jump','Nach dem Hinzufügen zur neuen Karte springen'],['kp','Spalte Kaufpreis'],['bg','Deck-Hintergrund aus Artworks'],['pres','Anzeigen, wer gerade in derselben Liste ist']]],
  ['Decks',[['ban','Banlist-Markierung / Genesys-Punkte'],['dcheck','Turnier-Check in Decks (pro Deck schaltbar)']]],
  ['Übersicht',[['ov-alarm','Hinweis bei starken Preisänderungen'],['ov-invest','Kaufpreis und Gewinn'],['ov-kinds','Wert nach Tag'],['ov-lists','Wertvollste Listen'],['ov-top','Wertvollste Karten'],['ov-moves','Größte Preisbewegungen']]],
  ['Menü',[['nav-suche','Reiter „Kartensuche“'],['nav-aus','Reiter „Auswertungen“'],['nav-tur','Reiter „Turniere“'],['nav-hilfe','Reiter „Hilfe“']]]];
const ALRM=()=>({p:15,min:1,ref:1,...(UI.alarm||{})});  // ref: 0 = Ø gestern, 1 = Ø 7 Tage, 2 = Ø 30 Tage
const TRD=()=>({keep:3,min:0.5,...(UI.trade||{})});
function applyUI(){setTimeout(fitBig,50);$('#fig')?.classList.toggle('hide',!SHOW('chart'));for(const [k,h] of [['nav-suche','#suche'],['nav-aus','#auswertung'],['nav-tur','#turniere'],['nav-hilfe','#hilfe']])document.querySelector(`#nav a[href="${h}"]`)?.classList.toggle('hide',!SHOW(k));document.fonts?.ready.then(()=>fitBig());const r=document.documentElement;r.classList.toggle('notot',!SHOW('total'));r.dataset.skin=UI.skin||'violett';if(UI.mode)r.dataset.theme=UI.mode;else delete r.dataset.theme;applyCustom();
  for(const k in KINDS)r.style.setProperty('--k-'+k,(UI.kc||{})[k]||kdef(k));
  document.querySelector('meta[name=theme-color]')?.setAttribute('content',getComputedStyle(r).getPropertyValue('--band').trim()||'#241a30')}
function saveUI(){localStorage.setItem('ygo-ui',JSON.stringify(UI));applyUI();if(typeof drawChart==='function')drawChart()}
/* Eigenes Design aus Bausteinen (UI.cu) + hochgeladene Hintergründe (localStorage 'ygo-img-band' / 'ygo-img-page', verkleinert als JPEG) */
const CU_FONTS=[['Barlow Condensed','Barlow Condensed'],['Rajdhani','Rajdhani'],['Cinzel','Cinzel'],['Inter','Inter'],['Playfair Display','Playfair Display'],['Orbitron','Orbitron'],['Space Grotesk','Space Grotesk'],['JetBrains Mono','JetBrains Mono'],['Bebas Neue','Bebas Neue'],['Oswald','Oswald'],['Montserrat','Montserrat'],['Poppins','Poppins'],['Roboto Slab','Roboto Slab'],['Merriweather','Merriweather'],['Cormorant Garamond','Cormorant Garamond'],['Russo One','Russo One'],['Exo 2','Exo 2'],['Press Start 2P','Press Start 2P']];
const CU_EXTRA={'Bebas Neue':'Bebas+Neue','Oswald':'Oswald:wght@500;600;700','Montserrat':'Montserrat:wght@400;500;600;700','Poppins':'Poppins:wght@400;500;600;700','Roboto Slab':'Roboto+Slab:wght@400;500;600;700','Merriweather':'Merriweather:wght@400;700','Cormorant Garamond':'Cormorant+Garamond:wght@500;600;700','Russo One':'Russo+One','Exo 2':'Exo+2:wght@400;500;600;700','Press Start 2P':'Press+Start+2P'};
function cuFont(f){const q=CU_EXTRA[f];if(!q||document.getElementById('cuf-'+q.split(':')[0]))return;const l=document.createElement('link');l.rel='stylesheet';l.id='cuf-'+q.split(':')[0];l.href=`https://fonts.googleapis.com/css2?family=${q.replace(/ /g,'+')}&display=swap`;document.head.append(l)}
const CU_R=[['4px','Eckig'],['10px','Leicht rund'],['16px','Rund'],['24px','Sehr rund']];
const CU_BASE={dark:{bg:'#101018',ink:'#ecebf2',mut:'#a09fb0',line:'#262634',card:'#181824',hover:'#20202e'},light:{bg:'#f5f5f8',ink:'#1a1a22',mut:'#666675',line:'#e2e2ea',card:'#ffffff',hover:'#eeeef5'}};
const cuDef=()=>({base:'dark',acc:'#b897f0',gold:'#e2ad2a',band:'violett',bc:'#2a1f3d',fh:'Barlow Condensed',fb:'Barlow',r:'14px',dim:55,glass:0,...(UI.cu||{})});
const hexA=(h,a)=>{const n=parseInt(h.slice(1),16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`};
const lum=h=>{const n=parseInt(h.slice(1),16);return ((n>>16&255)*.299+(n>>8&255)*.587+(n&255)*.114)/255};
function cuImg(k){try{return localStorage.getItem('ygo-img-'+k)||''}catch(e){return ''}}
function applyCustom(){const r=document.documentElement,st=r.style,P=['--bg','--ink','--mut','--line','--card','--hover','--acc','--acc-ink','--gold','--gold-ink','--band','--band-bg','--band-ink','--band-mut','--band-line','--nav-on','--nav-on-ink','--fh','--fb','--r','--page-bg','--card-solid'];
  for(const p of P)st.removeProperty(p);delete r.dataset.cimg;if(UI.skin!=='custom')return;
  const C=cuDef(),B=CU_BASE[C.base]||CU_BASE.dark,dark=C.base!=='light';r.dataset.theme=dark?'dark':'light';
  const set=(k,v)=>st.setProperty(k,v);set('--bg',B.bg);set('--ink',B.ink);set('--mut',B.mut);set('--line',B.line);set('--hover',B.hover);
  set('--card',C.glass?hexA(B.card,.78):B.card);set('--card-solid',B.card);set('--acc',C.acc);set('--acc-ink',lum(C.acc)>.6?'#111':'#fff');set('--gold',C.gold);set('--gold-ink',C.gold);
  const bi=cuImg('band'),sk=SKINS.find(s=>s[0]===C.band),bandBg=C.band==='img'&&bi?`linear-gradient(rgba(0,0,0,${C.dim/100}),rgba(0,0,0,${C.dim/100})),url(${bi}) center/cover`:C.band==='color'?C.bc:sk?sk[2]:C.bc;
  const bandDark=C.band==='img'?true:C.band==='color'?lum(C.bc)<.55:!/frost|sakura|papier|lavendel|sand|klar/.test(C.band);
  set('--band',C.band==='color'?C.bc:bandDark?'#141018':'#f2eef8');set('--band-bg',bandBg);set('--band-ink',bandDark?'#f4f1f8':'#1a1622');set('--band-mut',bandDark?'#c9c0d8':'#5c5468');set('--band-line',bandDark?'#ffffff22':'#00000022');set('--nav-on',bandDark?'#f4f1f8':'#1a1622');set('--nav-on-ink',bandDark?'#1a1622':'#f4f1f8');
  cuFont(C.fh);cuFont(C.fb);set('--fh',`"${C.fh}",sans-serif`);set('--fb',`"${C.fb}",system-ui,sans-serif`);set('--r',C.r);
  const pi=cuImg('page');if(C.page&&pi){r.dataset.cimg='1';set('--page-bg',`linear-gradient(${hexA(B.bg,C.dim/100)},${hexA(B.bg,C.dim/100)}),url(${pi}) center/cover fixed`)}}
function cuUpload(k,done){const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=()=>{const f=i.files[0];if(!f)return;const im=new Image();im.onload=()=>{const m=1920,s=Math.min(1,m/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);
    let q=.82,u=c.toDataURL('image/jpeg',q);while(u.length>1500000&&q>.4){q-=.12;u=c.toDataURL('image/jpeg',q)}try{localStorage.setItem('ygo-img-'+k,u);done()}catch(e){toast(_t('Bild ist zu groß für den Gerätespeicher'))}URL.revokeObjectURL(im.src)};im.onerror=()=>toast(_t('Bild konnte nicht gelesen werden'));im.src=URL.createObjectURL(f)};i.click()}
function cuPanel(){for(const f in CU_EXTRA)cuFont(f);const C=cuDef(),bi=cuImg('band'),pi=cuImg('page'),sw=(k,cols)=>`<div class="pal">${cols.map(c=>`<button type="button" aria-label="${c}" data-cu="${k}" data-v="${c}" style="--c:${c}" class="${C[k]===c?'on':''}"></button>`).join('')}<input type="color" data-cu="${k}" value="${C[k]}" title="Eigene Farbe"></div>`;
  return `<div class="cubox"><h3 style="margin:6px 0">Eigenes Design</h3>
  <label>Grundton<select data-cu="base"><option value="dark"${C.base==='dark'?' selected':''}>Dunkel</option><option value="light"${C.base==='light'?' selected':''}>Hell</option></select></label>
  <div class="kc"><span>Akzentfarbe</span>${sw('acc',['#b897f0','#6a3fb5','#38bdf8','#22c55e','#ef4444','#f97316','#f472b6','#e2ad2a'])}</div>
  <div class="kc"><span>Farbe für Werte (€)</span>${sw('gold',['#e2ad2a','#f5c542','#22d3ee','#34d399','#f472b6','#ffffff','#7c2d12','#2563eb'])}</div>
  <label>Kopfbereich<select data-cu="band">${SKINS.map(([k,n])=>`<option value="${k}"${C.band===k?' selected':''}>Verlauf: ${n}</option>`).join('')}<option value="color"${C.band==='color'?' selected':''}>Einfarbig</option><option value="img"${C.band==='img'?' selected':''}${bi?'':' disabled'}>Eigenes Bild</option></select></label>
  ${C.band==='color'?`<div class="kc"><span>Farbe Kopfbereich</span>${sw('bc',['#2a1f3d','#0c2742','#1f3a12','#7f1d1d','#111111','#3a2c0a','#dbeafe','#fbcfe8'])}</div>`:''}
  <div class="row"><button type="button" id="cub">${bi?'Bild für Kopfbereich ersetzen':'Bild für Kopfbereich hochladen'}</button>${bi?'<button type="button" class="ghost" id="cubx">Entfernen</button>':''}</div>
  <label class="tgl"><input type="checkbox" data-cu="page"${C.page&&pi?' checked':''}${pi?'':' disabled'}><span>Eigenes Bild als Seitenhintergrund</span></label>
  <div class="row"><button type="button" id="cup">${pi?'Seitenhintergrund ersetzen':'Seitenhintergrund hochladen'}</button>${pi?'<button type="button" class="ghost" id="cupx">Entfernen</button>':''}</div>
  <label>Abdunkeln der Bilder (%)<input type="range" min="0" max="90" step="5" data-cu="dim" value="${C.dim}"></label>
  <label class="tgl"><input type="checkbox" data-cu="glass"${C.glass?' checked':''}><span>Flächen leicht durchsichtig</span></label>
  <label>Schrift für Überschriften<select data-cu="fh">${CU_FONTS.map(([k,n])=>`<option value="${k}"${C.fh===k?' selected':''} style="font-family:'${k}'">${n}</option>`).join('')}</select></label>
  <label>Schrift für Text<select data-cu="fb">${[['Barlow','Barlow'],['Inter','Inter'],['Space Grotesk','Space Grotesk'],['Montserrat','Montserrat'],['Poppins','Poppins'],['Roboto Slab','Roboto Slab'],['Merriweather','Merriweather'],['Exo 2','Exo 2']].map(([k,n])=>`<option value="${k}"${C.fb===k?' selected':''}>${n}</option>`).join('')}</select></label>
  <label>Ecken<select data-cu="r">${CU_R.map(([k,n])=>`<option value="${k}"${C.r===k?' selected':''}>${n}</option>`).join('')}</select></label>
  <p class="mut" style="margin:0;font-size:14px">Bilder werden verkleinert und nur auf diesem Gerät gespeichert.</p></div>`}
function cuWire(draw){const upd=p=>{UI.cu={...cuDef(),...p};saveUI();draw()};
  for(const el of document.querySelectorAll('#dlgf [data-cu]')){const k=el.dataset.cu;
    if(el.tagName==='BUTTON')el.onclick=()=>upd({[k]:el.dataset.v});
    else if(el.type==='checkbox')el.onchange=()=>upd({[k]:el.checked?1:0});
    else if(el.type==='range')el.oninput=()=>{UI.cu={...cuDef(),dim:+el.value};saveUI()};
    else el.onchange=()=>upd({[k]:el.value})}
  const b=$('#cub');if(b)b.onclick=()=>cuUpload('band',()=>upd({band:'img'}));const bx=$('#cubx');if(bx)bx.onclick=()=>{localStorage.removeItem('ygo-img-band');upd({band:cuDef().band==='img'?'violett':cuDef().band})};
  const p=$('#cup');if(p)p.onclick=()=>cuUpload('page',()=>upd({page:1}));const px=$('#cupx');if(px)px.onclick=()=>{localStorage.removeItem('ygo-img-page');upd({page:0})}}
function designDlg(){
  const all=q=>[...document.querySelectorAll(q)];
  const draw=()=>{$('#dlgf').innerHTML=`<h2>Design</h2>
  <div class="skins">${SKINS.map(([k,n,bg,g])=>`<button type="button" class="skin${(UI.skin||'violett')===k?' on':''}" data-skin="${k}"><i style="background:${bg};--sw-g:${g}"></i>${n}</button>`).join('')}<button type="button" class="skin${UI.skin==='custom'?' on':''}" data-skin="custom"><i style="background:conic-gradient(#f472b6,#f5c542,#34d399,#38bdf8,#b897f0,#f472b6)"></i>Eigenes</button></div>${UI.skin==='custom'?cuPanel():''}
  <label>Hell oder dunkel<select id="dmode"><option value="">Wie das Gerät</option><option value="light"${UI.mode==='light'?' selected':''}>Hell</option><option value="dark"${UI.mode==='dark'?' selected':''}>Dunkel</option></select></label>
  <p class="mut" style="margin:0;font-size:14px">Mitternacht und Neon sind immer dunkel, Pharao immer hell. Die Auswahl gilt für dieses Gerät.</p>
  <h3 style="margin-top:8px">Farben der Kategorien</h3>
  ${Object.entries(KINDS).map(([k,n])=>{const cur=(UI.kc||{})[k]||kdef(k);return `<div class="kc"><span class="cn"><i class="fr" style="height:22px;background:var(--k-${k})"></i>${n}</span><div class="pal">${PAL.map(c=>`<button type="button" aria-label="${c}" data-k="${k}" data-c="${c}" style="--c:${c}" class="${c===cur?'on':''}"></button>`).join('')}<input type="color" data-k="${k}" value="${cur}" title="Eigene Farbe"></div></div>`}).join('')}
  <div class="row"><button type="button" class="ghost" id="dreset">Zurücksetzen</button><span class="sp"></span><button class="pri" value="x" formnovalidate>Fertig</button></div>`;
    for(const b of all('#dlgf .skin'))b.onclick=()=>{UI.skin=b.dataset.skin;saveUI();draw()};if(UI.skin==='custom')cuWire(draw);
    $('#dmode').onchange=e=>{UI.mode=e.target.value;saveUI()};
    for(const b of all('#dlgf .pal button:not([data-cu])'))b.onclick=()=>{UI.kc={...(UI.kc||{}),[b.dataset.k]:b.dataset.c};saveUI();draw()};
    for(const i of all('#dlgf .pal input:not([data-cu])'))i.onchange=()=>{UI.kc={...(UI.kc||{}),[i.dataset.k]:i.value};saveUI();draw()};
    $('#dreset').onclick=()=>{UI={};saveUI();draw()}};
  openDlg('',null);draw()}
applyUI();
addEventListener('hashchange',()=>{curLoc=null;render();drawChart();scrollTo(0,0)});
render();loadCards();
function setRole(r){ROLE=r;canWrite=r==='owner'||r==='editor';document.body.classList.toggle('ro',!canWrite);
  $('#navm').classList.toggle('hide',r!=='owner');$('#who').innerHTML=SESSION?`<span>${esc(uname())} · ${esc({owner:'Besitzer',editor:'Bearbeiter',viewer:'Leser'}[r]||'kein Zugriff')}</span><button type="button" class="gear" id="globe" title="Sprache" aria-label="Sprache">🌐</button><a class="btn gear" href="#einstellungen" title="Einstellungen" aria-label="Einstellungen">⚙</a>`:'';
  if(SESSION){$('#globe').onclick=langDlg;if(!SESSION.user.user_metadata?.username&&!accAsked&&!localStorage.getItem('ygo-unskip')){accAsked=true;setTimeout(()=>{if(!SESSION?.user?.user_metadata?.username&&!$('#dlg').open)accDlg(true)},300)}}}
let accAsked=false;
const uname=()=>SESSION?.user?.user_metadata?.username||'Konto';
function langDlg(){openDlg(`<h2>Sprache</h2><div class="langs" translate="no">${I18N.LANGS.map(([k,n])=>`<button type="button" class="${I18N.lang===k?'pri':''}" data-lang="${k}">${n}</button>`).join('')}</div><p class="mut" style="font-size:14px;margin:0">Gilt für die ganze App auf diesem Gerät. Kartennamen und Kartentexte erscheinen in dieser Sprache, wenn es sie dort gibt, sonst auf Englisch. Die Standardsprache deiner Karten springt mit um.</p><div class="row"><span class="sp"></span><button value="x" formnovalidate>Schließen</button></div>`,null);
  for(const b of document.querySelectorAll('#dlgf [data-lang]'))b.onclick=async()=>{const l=b.dataset.lang,cl=(I18N.LANGS.find(x=>x[0]===l)||[])[2]||'EN',d=/^(EN|DE|FR|IT|PT)$/.test(cl)?cl:'EN';
    if(canWrite&&SETTINGS_OK!==false&&ADJ.d&&ADJ.d!==d){ADJ={...ADJ,d};localStorage.setItem('ygo-adj',JSON.stringify(ADJ));await sb.from('settings').upsert({key:'adj',value:ADJ,upd:Date.now()})}
    I18N.set(l)}}
function accDlg(first){openDlg(`<h2>${first?'Wie möchtest du heißen?':'Konto'}</h2>${first?'<p class="mut" style="margin:0">Dieser Benutzername wird oben in der App angezeigt statt deiner E-Mail-Adresse.</p>':''}
  <label>Benutzername<input name="un" required maxlength="30" value="${esc(SESSION.user.user_metadata?.username||'')}" placeholder="z. B. Wladi" autocomplete="nickname"></label>
  ${first?'':`<p class="mut" style="margin:0;font-size:14px">Angemeldet mit ${esc(SESSION.user.email)}</p><div class="row"><button type="button" id="pwc">Passwort ändern</button><button type="button" id="out">Abmelden</button></div>`}
  <div class="row"><span class="sp"></span><button value="x" formnovalidate>${first?'Später':'Schließen'}</button><button class="pri" value="ok">Speichern</button></div>`,
  async f=>{const {data,error}=await sb.auth.updateUser({data:{username:f.un.value.trim()}});if(error){toast('Fehler: '+error.message);return}if(data?.user)SESSION={...SESSION,user:data.user};setRole(ROLE);lastPres='';trackPres();toast('Benutzername gespeichert')});
  if(first)$('#dlgf').querySelector('button[value=x]').addEventListener('click',()=>localStorage.setItem('ygo-unskip','1'));
  if(!first){$('#pwc').onclick=()=>{$('#dlg').close();pwDlg()};$('#out').onclick=async()=>{await sb.auth.signOut();location.reload()}}}
async function loadSettings(){const {data,error}=await sb.from('settings').select('*').not('key','like','log-%');SETTINGS_OK=!error;if(error)return;const ko=(data||[]).find(x=>x.key==='korder')?.value;if(Array.isArray(ko)){KORDER=ko;localStorage.setItem('ygo-korder',JSON.stringify(ko))}const kb=(data||[]).find(x=>x.key==='kbase')?.value;if(kb){KB=kb;localStorage.setItem('ygo-kbase',JSON.stringify(kb))}const k=(data||[]).find(x=>x.key==='kinds');setKinds(k?.value);ART=(data||[]).find(x=>x.key==='art')?.value||{};ALIAS=(data||[]).find(x=>x.key==='alias')?.value||{};TCHK=(data||[]).find(x=>x.key==='tcheck')?.value||{};{const N={};for(const x of data||[])if(/^tour-/.test(x.key)&&x.value?.id)N[x.value.id]=x.value;TOURS=N;localStorage.setItem('ygo-tours',JSON.stringify(N))}const tv=(data||[]).find(x=>x.key==='tvorl')?.value;if(tv){TVORL=tv;localStorage.setItem('ygo-tvorl',JSON.stringify(tv))}const wh=(data||[]).find(x=>x.key==='wh')?.value;if(wh){WH={man:false,fm:true,haves:[],wants:[],...wh};localStorage.setItem('ygo-wh',JSON.stringify(WH))}FZ=null;CUST={};for(const x of data||[])if(/^ca-/.test(x.key)&&x.value?.img)CUST[x.key]=x.value;localStorage.setItem('ygo-cust',JSON.stringify(CUST));const rf=(data||[]).find(x=>x.key==='rarfix')?.value;if(rf){RARFIX=rf;localStorage.setItem('ygo-rarfix',JSON.stringify(rf));PCACHE.clear()}const am=(data||[]).find(x=>x.key==='artmap')?.value;if(am){ARTMAP=am;localStorage.setItem('ygo-artmap',JSON.stringify(am))}const aj=(data||[]).find(x=>x.key==='adj')?.value;if(aj){ADJ=mergeAdj(aj);localStorage.setItem('ygo-adj',JSON.stringify(ADJ))}applyUI();const h=route();setArt(h.startsWith('ort-')?h.slice(4):null)}
async function saveKinds(list){const {error}=await sb.from('settings').upsert({key:'kinds',value:list,upd:Date.now()});if(error){toast('Speichern fehlgeschlagen: '+error.message);return false}setKinds(list);rerender();return true}
function adjDlg(){
  const row=(g,[k,n])=>`<tr><td><span class="cn">${g==='l'?flag(k):condB(k)}&nbsp; <span class="mut">${esc(n)}</span></span></td><td class="num"><input class="pr" type="number" step="1" min="-100" max="100" data-g="${g}" data-k="${k}" value="${ADJ[g]?.[k]??0}"${canWrite?'':' disabled'}> %</td></tr>`;
  openDlg(`<h2>Zustand &amp; Sprache</h2>
  <p class="mut" style="margin-top:0;font-size:14px">Cardmarket liefert kostenlos nur einen Preis pro Druck. Hier legst du fest, wie viel eine Karte je nach Zustand und Sprache vom Cardmarket-Preis abweicht (z. B. −40 für Light Played). Beides wird multipliziert. Eigene Preise bleiben unverändert. Gilt für alle Mitglieder.</p>
  ${SETTINGS_OK===false?'<div class="note">Zum Speichern für alle muss einmal die Datei <b>supabase/erweiterung.sql</b> ausgeführt werden. Bis dahin gilt die Einstellung nur auf diesem Gerät.</div>':''}
  <label style="display:block;margin:0 0 12px"><b>Standardsprache</b> <span class="mut" style="font-size:14px">für alle Karten ohne eigene Sprachwahl, jederzeit änderbar</span><select id="adjd" style="display:block;margin-top:6px;max-width:320px"${canWrite?'':' disabled'}><option value="">Wie die App-Sprache (${esc(LANGS.find(x=>x[0]===defCL())?.[1]||'Englisch')})</option>${LANGS.map(x=>`<option value="${x[0]}"${ADJ.d===x[0]?' selected':''}>${esc(x[1])}</option>`).join('')}</select></label>
  <div class="grid2"><section><h3>Zustand</h3><table><tbody>${CONDS.map(x=>row('c',x)).join('')}</tbody></table></section><section><h3>Sprache</h3><table><tbody>${LANGS.map(x=>row('l',x)).join('')}</tbody></table></section></div>
  <div class="row"><button type="button" class="ghost" id="adjr">Standardwerte</button><span class="sp"></span><button value="x" formnovalidate>Abbrechen</button><button class="pri" value="ok">Speichern</button></div>`,async f=>{
    const n={c:{},l:{},d:f.querySelector('#adjd').value};for(const i of f.querySelectorAll('input[data-g]'))n[i.dataset.g][i.dataset.k]=Math.max(-100,Math.min(100,Math.round(+i.value||0)));
    ADJ=n;localStorage.setItem('ygo-adj',JSON.stringify(n));
    if(SETTINGS_OK!==false){const {error}=await sb.from('settings').upsert({key:'adj',value:n,upd:Date.now()});if(error)toast('Nur auf diesem Gerät gespeichert: '+error.message)}
    rerender();updHeader();snapHist()});
  $('#adjr').onclick=()=>{for(const i of document.querySelectorAll('#dlgf input[data-g]'))i.value=ADJ0[i.dataset.g][i.dataset.k]};
  {const d=$('#dlg');d.classList.add('wide');d.addEventListener('close',()=>d.classList.remove('wide'),{once:true})}}
function kindsDlg(){let ED=null;
  const used=k=>[...LOCS.values()].filter(l=>l.kind===k).length;
  const draw=()=>{$('#dlgf').innerHTML=`<h2>Tags</h2>
  ${SETTINGS_OK===false?'<div class="note">Für eigene Tags muss einmal die Datei <b>supabase/erweiterung.sql</b> im Supabase SQL-Editor ausgeführt werden.</div>':''}
  <p class="mut" style="margin:0;font-size:14px">Mit den Pfeilen legst du die Reihenfolge fest. So werden die Tags in „Decks &amp; Sammlung“ angezeigt.</p>
  <table><tbody>${Object.entries(KINDS).map(([k,n],ix,arr)=>{const c=CUSTOMK.find(x=>x.k===k);return `<tr><td style="white-space:nowrap;width:1%"><button type="button" class="ghost sm" data-mv="${k}" data-d="-1" aria-label="Nach oben"${ix?'':' disabled'}>↑</button><button type="button" class="ghost sm" data-mv="${k}" data-d="1" aria-label="Nach unten"${ix<arr.length-1?'':' disabled'}>↓</button></td><td><span class="cn"><i class="fr" style="background:var(--k-${k})"></i>${esc(n)}</span></td><td class="mut num">${used(k)} Listen</td><td class="num"><button type="button" class="ghost sm" data-ren="${k}">Bearbeiten</button><button type="button" class="ghost sm" data-del="${k}" style="color:var(--bad)">Löschen</button></td></tr>${ED===k?(()=>{const cur=kdef(k);return `<tr class="ked"><td></td><td colspan="3"><div class="row"><input id="ken" maxlength="30" value="${esc(n)}" style="flex:1 1 200px" aria-label="Name"></div><div class="pal" id="kepal">${PAL.map(c=>`<button type="button" aria-label="${c}" data-c="${c}" style="--c:${c}" class="${c===cur?'on':''}"></button>`).join('')}<input type="color" id="kecol" value="${cur}" title="Eigene Farbe"></div><div class="row"><span class="sp"></span><button type="button" class="ghost" id="kecancel">Abbrechen</button><button type="button" class="pri" id="kesave">Speichern</button></div></td></tr>`})():''}`}).join('')}</tbody></table>${KB.h?.length?`<p class="mut" style="font-size:14px;margin:0">Gelöschte Standardtypen: ${KB.h.map(k=>esc(KBASE[k]||'Sonstiges')).join(', ')} <button type="button" class="ghost sm" id="kres">wiederherstellen</button></p>`:''}
  <h3>Neuer Tag</h3>
  <div class="row"><input id="kn" maxlength="30" placeholder="z. B. Sammelmappe, Verkauf, Tauschordner" style="flex:1 1 220px"><button type="button" class="pri" id="kadd">Hinzufügen</button></div>
  <div class="pal" id="kpal">${PAL.map((c,i)=>`<button type="button" aria-label="${c}" data-c="${c}" style="--c:${c}" class="${i===9?'on':''}"></button>`).join('')}</div>
  <p class="mut" style="margin:0;font-size:14px">Name und Farbe kannst du später über „Bearbeiten“ ändern. Tags gelten für alle Mitglieder.</p>
  <div class="row"><span class="sp"></span><button value="x" formnovalidate>Fertig</button></div>`;
    let col=PAL[9];
    for(const b of document.querySelectorAll('#kpal button'))b.onclick=()=>{col=b.dataset.c;for(const x of document.querySelectorAll('#kpal button'))x.classList.toggle('on',x===b)};
    $('#kadd').onclick=async()=>{const n=$('#kn').value.trim();if(!n)return;if(Object.values(KINDS).some(x=>x.toLowerCase()===n.toLowerCase())){toast('Diesen Tag gibt es schon');return}
      if(await saveKinds([...CUSTOMK,{k:'c'+Date.now().toString(36),n,c:col}]))draw()};
    for(const b of document.querySelectorAll('[data-mv]'))b.onclick=async()=>{const ks=Object.keys(KINDS),i=ks.indexOf(b.dataset.mv),j=i+ +b.dataset.d;if(j<0||j>=ks.length)return;[ks[i],ks[j]]=[ks[j],ks[i]];
      KORDER=ks;localStorage.setItem('ygo-korder',JSON.stringify(ks));setKinds(CUSTOMK);draw();rerender();
      if(SETTINGS_OK!==false){const {error}=await sb.from('settings').upsert({key:'korder',value:ks,upd:Date.now()});if(error)toast('Reihenfolge nur auf diesem Gerät gespeichert')}};
    const saveKB=async nk=>{KB=nk;localStorage.setItem('ygo-kbase',JSON.stringify(nk));setKinds(CUSTOMK);rerender();draw();if(SETTINGS_OK!==false){const {error}=await sb.from('settings').upsert({key:'kbase',value:nk,upd:Date.now()});if(error)toast('Nur auf diesem Gerät gespeichert')}};
    const kres=$('#kres');if(kres)kres.onclick=()=>saveKB({...KB,h:[]});
    for(const b of document.querySelectorAll('[data-ren]'))b.onclick=()=>{ED=ED===b.dataset.ren?null:b.dataset.ren;draw();$('#ken')?.focus()};
    if(ED){const k=ED;let col=kdef(k);
      for(const b of document.querySelectorAll('#kepal button'))b.onclick=()=>{col=b.dataset.c;$('#kecol').value=col;for(const x of document.querySelectorAll('#kepal button'))x.classList.toggle('on',x===b)};
      $('#kecol').oninput=e=>{col=e.target.value;for(const x of document.querySelectorAll('#kepal button'))x.classList.remove('on')};
      $('#kecancel').onclick=()=>{ED=null;draw()};
      $('#ken').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('#kesave').click()}};
      $('#kesave').onclick=async()=>{const n=$('#ken').value.trim();if(!n)return;if(Object.entries(KINDS).some(([x,v])=>x!==k&&v.toLowerCase()===n.toLowerCase())){toast('Diesen Tag gibt es schon');return}
        if(UI.kc?.[k]){const kc={...UI.kc};delete kc[k];UI.kc=kc;saveUI()}
        const c=CUSTOMK.find(x=>x.k===k);ED=null;
        if(c){if(await saveKinds(CUSTOMK.map(x=>x===c?{...x,n,c:col}:x))){applyUI();draw();rerender()}}else{await saveKB({...KB,r:{...KB.r,[k]:n},c:{...(KB.c||{}),[k]:col}});applyUI()}}}
    for(const b of document.querySelectorAll('[data-del]'))b.onclick=async()=>{const k=b.dataset.del;if(used(k)){toast(`Noch ${used(k)} Listen haben diesen Tag. Bitte zuerst ändern.`);return}
      if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Wirklich?';return}if(k in KBASE||k==='other'){saveKB({...KB,h:[...new Set([...(KB.h||[]),k])]});return}if(await saveKinds(CUSTOMK.filter(x=>x.k!==k)))draw()}};
  openDlg('',null);draw()}
async function loadHist(){const {data}=await sb.from('hist').select('*').order('d');if(data){HIST=data.map(x=>({...x,total:+x.total}));histReady=true;updHeader()}}
async function loadMembers(){const {data}=await sb.from('members').select('*').order('email');MEMBERS=data||[]}
async function start(){
  const {data:m}=await sb.from('members').select('role').eq('email',SESSION.user.email.toLowerCase()).maybeSingle();
  setRole(m?.role??null);if(!m){render();return}
  const tm=setTimeout(()=>{if(!locsReady)toast('Die Sammlung ist gerade nicht erreichbar')},10000);
  const {data,error}=await sb.from('locs').select('*');clearTimeout(tm);
  if(error){toast('Datenbank-Fehler: '+error.message);return}
  await loadSettings();
  LOCS=new Map(data.map(x=>[x.id,x]));locsReady=true;startPresence();render();updHeader();loadHist();snapHist();syncRa();
  sb.channel('live').on('postgres_changes',{event:'*',schema:'public',table:'locs'},p=>{
    if(p.eventType==='DELETE')LOCS.delete(p.old.id);else{if(timers.has(p.new.id))return;LOCS.set(p.new.id,p.new)}
    const h=route();if(h.startsWith('ort-')&&curLoc===h.slice(4))drawLoc(false);else rerender();updHeader();snapHist();
  }).on('postgres_changes',{event:'*',schema:'public',table:'hist'},()=>loadHist()).on('postgres_changes',{event:'*',schema:'public',table:'settings'},p=>{if(/^log-/.test(p.new?.key||p.old?.key||''))return;loadSettings().then(()=>rerender())}).subscribe();
}
function vSetup(v){v.innerHTML='<div class="note">Die App ist noch nicht mit einer Datenbank verbunden. Trage in <code>config.js</code> die Supabase-URL und den anon-Schlüssel ein (siehe README).</div>'}
function vLogin(v){
  v.innerHTML=`<form class="login" id="lf"><h2>Anmelden</h2><p class="mut" style="margin:0">Mit deiner E-Mail-Adresse und deinem Passwort. Beim ersten Mal wählst du „Konto erstellen“; das klappt nur mit einer Adresse, die der Besitzer freigeschaltet hat.</p>
  <input type="email" id="lmail" required placeholder="name@beispiel.de" autocomplete="username">
  <input type="password" id="lpw" required minlength="8" placeholder="Passwort (mind. 8 Zeichen)" autocomplete="current-password">
  <button class="pri">Anmelden</button><button type="button" id="lnew">Konto erstellen</button><p class="mut" id="lmsg" style="margin:0"></p></form>`;
  const cred=()=>({email:$('#lmail').value.trim().toLowerCase(),password:$('#lpw').value});
  $('#lf').onsubmit=async e=>{e.preventDefault();const {error}=await sb.auth.signInWithPassword(cred());
    if(error)$('#lmsg').textContent=/invalid/i.test(error.message)?'E-Mail oder Passwort falsch.':'Fehler: '+error.message};
  $('#lnew').onclick=async()=>{if(!$('#lf').reportValidity())return;const {data,error}=await sb.auth.signUp(cred());
    if(error)$('#lmsg').textContent=/registered|exists/i.test(error.message)?'Für diese Adresse gibt es schon ein Konto. Bitte anmelden.':'Fehler: '+error.message;
    else if(!data.session)$('#lmsg').textContent='Konto angelegt, aber Supabase verlangt noch eine E-Mail-Bestätigung. Der Besitzer muss „Confirm email“ ausschalten.'};
}
function pwDlg(){openDlg(`<h2>Passwort ändern</h2><input type="password" name="pw" required minlength="8" placeholder="Neues Passwort (mind. 8 Zeichen)" autocomplete="new-password"><div class="row"><span class="sp"></span><button value="x" formnovalidate>Abbrechen</button><button class="pri" value="ok">Speichern</button></div>`,
  async f=>{const {error}=await sb.auth.updateUser({password:f.pw.value});toast(error?'Fehler: '+error.message:'Passwort geändert')})}
function vNoAccess(v){v.innerHTML=`<div class="note">Du bist als <b>${esc(SESSION.user.email)}</b> angemeldet, aber noch nicht freigeschaltet. Bitte den Besitzer der Sammlung, dich unter „Mitglieder“ hinzuzufügen, und lade die Seite dann neu.</div>`}
async function vMembers(v){
  if(ROLE!=='owner'){v.innerHTML='<p class="mut">Nur der Besitzer verwaltet Mitglieder.</p>';return}
  await loadMembers();
  const RL={owner:'Besitzer',editor:'Bearbeiter',viewer:'Leser'};
  v.innerHTML=`<h2>Mitglieder</h2><p class="mut">Freigeschaltete Personen erstellen beim ersten Besuch mit genau dieser E-Mail-Adresse ein Konto und wählen ein eigenes Passwort. Bearbeiter dürfen Decks und Karten ändern, Leser nur ansehen.</p>
  <form class="row" id="mf" style="margin:16px 0"><input type="email" id="mmail" required placeholder="E-Mail-Adresse" style="flex:2 1 220px"><select id="mrole" style="flex:1 1 140px"><option value="editor">Bearbeiter</option><option value="viewer">Leser</option></select><button class="pri">Hinzufügen</button></form>
  <table class="stack"><thead><tr><th>E-Mail</th><th>Rolle</th><th></th></tr></thead><tbody>${MEMBERS.map(m=>`<tr data-m="${esc(m.email)}"><td>${esc(m.email)}</td><td>${m.role==='owner'?'Besitzer':`<select data-mr><option value="editor"${m.role==='editor'?' selected':''}>Bearbeiter</option><option value="viewer"${m.role==='viewer'?' selected':''}>Leser</option></select>`}</td><td class="num">${m.role==='owner'?'':'<button class="sm ghost" data-mx>Entfernen</button>'}</td></tr>`).join('')}</tbody></table>`;
  $('#mf').onsubmit=async e=>{e.preventDefault();const {error}=await sb.from('members').upsert({email:$('#mmail').value.trim().toLowerCase(),role:$('#mrole').value});if(error)toast('Fehler: '+error.message);else{toast('Hinzugefügt');vMembers(v)}};
  for(const s of v.querySelectorAll('[data-mr]'))s.onchange=async()=>{const {error}=await sb.from('members').update({role:s.value}).eq('email',s.closest('tr').dataset.m);toast(error?'Fehler: '+error.message:'Gespeichert')};
  for(const b of v.querySelectorAll('[data-mx]'))b.onclick=async()=>{if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Wirklich?';return}const {error}=await sb.from('members').delete().eq('email',b.closest('tr').dataset.m);if(error)toast('Fehler: '+error.message);else vMembers(v)};
}
let started=false;
if(sb){
  sb.auth.onAuthStateChange((ev,s)=>{SESSION=s;if(s&&!started){started=true;start()}else if(!s){started=false;setRole(null);render()}});
}
render();
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
/* Preisübersicht eines Decks/Ortes als PDF (jsPDF, lazy geladen) und Excel (eigener kleiner XLSX-Schreiber) */
(function(){
const GN={m:_t('Monster'),S:_t('Zauber'),T:_t('Fallen'),f:'Fusion',s:'Synchro',x:'XYZ',l:'Link',D:_t('Side Deck'),P:_t('Produkte'),Z:_t('Zubehör'),o:_t('Sonstiges')};
const SEC={main:'Main Deck',extra:'Extra Deck',side:_t('Side Deck'),rest:_t('Produkte & Zubehör'),rest2:_t('Sonstiges')};
const r2=v=>Math.round((v||0)*100)/100;
const fname=s=>(String(s).replace(/[\\/:*?"<>|]+/g,'_').trim()||'deck');

function reportData(id,o={pct:100,adj:true,own:true}){const pc=(+o.pct||100)/100;
  const l=LOCS.get(id),cs=locCards(id);
  const order=cs.map((e,i)=>[e,i]).sort((a,b)=>(l.kind==='deck'?(+b[0].q||0)-(+a[0].q||0):0)||cname(a[0]).localeCompare(cname(b[0]),'de'));
  const rows=[];
  for(const [sk,,g] of GRPS)for(const [e] of order){if(grpOf(e)!==g)continue;
    const c=e.id&&card(e.id),pr=prow(e),own=e.p!=null&&e.p!=='',base=r2(baseUnit(e)),mu=o.adj?unit(e):(own?+e.p:baseUnit(e)),u=own&&o.own?r2(+e.p):r2(mu*pc),q=+e.q||0;
    const lang=LANGS.find(x=>x[0]===lgOf(e)),cond=CONDS.find(x=>x[0]===(e.c||'NM'));
    rows.push({sec:SEC[sk],grp:GN[g],q,en:cname(e),de:c?.de&&c.de!==c.en?c.de:'',code:e.s||'',rar:e.ra||'',set:pr?(SETS[pr[2]]||''):'',
      ver:e.s?'gewählt':(e.id?'günstigste':''),lang:lang?lang[1]:'',cond:cond?cond[0]+' ('+cond[1]+')':'',condK:cond?cond[0]:'NM',
      base,adj:own&&o.own?null:o.adj?Math.round((adjF(e)-1)*100):0,own,u,mv:r2(mu*q),sum:r2(u*q),pass:e.id||''});{const x=rows.at(-1);x.note=[x.adj==null?'eigener Preis':x.adj?`${x.adj>0?'+':''}${x.adj} % Zustand/Sprache`:'',e.r||''].filter(Boolean).join(' · ')}}
  const tot=rows.reduce((a,x)=>a+x.sum,0),mtot=rows.reduce((a,x)=>a+x.mv,0),n=rows.reduce((a,x)=>a+x.q,0);
  const bySec={};for(const x of rows){bySec[x.sec]=bySec[x.sec]||{q:0,v:0};bySec[x.sec].q+=x.q;bySec[x.sec].v+=x.sum}
  return {l,rows,tot:r2(tot),mtot:r2(mtot),pct:Math.round(pc*100),title:o.title||('Preisübersicht: '+l.name),n,bySec,kind:KINDS[l.kind]||'',stand:fmtD(pricesUpd||printsV||cardsV),date:new Date().toLocaleDateString((window.I18N?I18N.loc():'de-DE'))};
}

/* ---------- Excel ---------- */
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc32=b=>{let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=CRC[(c^b[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0};
function zip(files){const enc=new TextEncoder(),parts=[],cen=[];let off=0;
  for(const [name,txt] of files){const nb=enc.encode(name),d=enc.encode(txt),crc=crc32(d);
    const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(8,0,true);h.setUint32(14,crc,true);h.setUint32(18,d.length,true);h.setUint32(22,d.length,true);h.setUint16(26,nb.length,true);
    parts.push(new Uint8Array(h.buffer),nb,d);
    const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint32(16,crc,true);c.setUint32(20,d.length,true);c.setUint32(24,d.length,true);c.setUint16(28,nb.length,true);c.setUint32(42,off,true);
    cen.push(new Uint8Array(c.buffer),nb);off+=30+nb.length+d.length}
  const cs=cen.reduce((a,x)=>a+x.length,0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cs,true);e.setUint32(16,off,true);
  return new Blob([...parts,...cen,new Uint8Array(e.buffer)],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})}
const xe=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'');
const colL=i=>{let s='';i++;while(i){const m=(i-1)%26;s=String.fromCharCode(65+m)+s;i=(i-1-m)/26}return s};

function toXlsx(D){
  // styles: 0 normal, 1 bold, 2 €, 3 bold €, 4 header, 5 title, 6 section, 7 percent-int, 8 muted
  const H=[_t('Anzahl'),_t('Karte (EN)'),_t('Deutscher Name'),_t('Bereich'),_t('Kategorie'),_t('Set-Code'),_t('Rarität'),'Set',_t('Version'),_t('Sprache'),_t('Notizen'),_t('Zustand'),_t('Cardmarket €/Stk'),_t('Eigener Preis'),(D.pct!==100?D.pct+' % ':'')+_t('Preis €/Stk'),_t('Summe €'),_t('Passcode')];
  const W=[8,34,30,11,11,13,26,34,11,22,28,18,15,12,12,12,11];
  const rows=[];const cell=(v,s=0)=>({v,s});
  rows.push([cell(D.title,5)]);
  rows.push([cell('Tag: '+D.kind+'   ·   Erstellt am '+D.date+'   ·   Preise: Cardmarket, Stand '+D.stand,8)]);
  rows.push([cell(_t('Karten gesamt'),1),cell(D.n,1),cell(''),cell(D.pct!==100?_t(`Wert (${D.pct} % vom Marktpreis)`):_t('Gesamtwert'),1),cell(D.tot,3)]);if(D.pct!==100)rows.push([cell(''),cell(''),cell(''),cell('Marktwert (100 %)'),cell(D.mtot,2)]);
  for(const [k,v] of Object.entries(D.bySec))rows.push([cell(k),cell(v.q),cell(''),cell('Wert'),cell(r2(v.v),2)]);
  rows.push([]);const hdr=rows.length+1;
  rows.push(H.map(h=>cell(h,4)));
  for(const x of D.rows)rows.push([cell(x.q),cell(x.en),cell(x.de),cell(x.sec),cell(x.grp),cell(x.code),cell(x.rar),cell(x.set),cell(x.ver),cell(x.lang),cell(x.note),cell(x.cond),cell(x.base,2),cell(x.own?'ja':''),cell(x.u,2),cell(x.sum,2),cell(x.pass)]);
  const last=rows.length;
  rows.push([cell(D.n,1),cell(_t('Summe'),1),...Array(13).fill(cell('')),{f:`SUM(P${hdr+1}:P${last})`,v:D.tot,s:3}]);
  const sd=rows.map((r,ri)=>`<row r="${ri+1}">${r.map((c,ci)=>{const ref=colL(ci)+(ri+1);if(c.f)return `<c r="${ref}" s="${c.s}"><f>${c.f}</f><v>${c.v}</v></c>`;if(c.v===''||c.v==null)return c.s?`<c r="${ref}" s="${c.s}"/>`:'';
    return typeof c.v==='number'?`<c r="${ref}" s="${c.s}"><v>${c.v}</v></c>`:`<c r="${ref}" s="${c.s}" t="inlineStr"><is><t xml:space="preserve">${xe(c.v)}</t></is></c>`}).join('')}</row>`).join('');
  const sheet=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="${hdr}" topLeftCell="A${hdr+1}" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${W.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${sd}</sheetData><autoFilter ref="A${hdr}:${colL(H.length-1)}${last}"/></worksheet>`;
  const styles=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="2"><numFmt numFmtId="164" formatCode="#,##0.00\\ &quot;€&quot;"/><numFmt numFmtId="165" formatCode="+0;-0;0"/></numFmts>
<fonts count="5"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font><font><b/><sz val="16"/><name val="Calibri"/></font><font><sz val="10"/><color rgb="FF666666"/><name val="Calibri"/></font></fonts>
<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF4B2C83"/></patternFill></fill></fills>
<borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs>
<cellXfs count="9"><xf xfId="0"/><xf xfId="0" fontId="1" applyFont="1"/><xf numFmtId="164" applyNumberFormat="1"/><xf numFmtId="164" fontId="1" applyNumberFormat="1" applyFont="1"/><xf fontId="2" fillId="2" applyFont="1" applyFill="1"/><xf fontId="3" applyFont="1"/><xf fontId="1" applyFont="1"/><xf numFmtId="165" applyNumberFormat="1"/><xf fontId="4" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
  const sn=xe(D.l.name.replace(/[\\/?*[\]:]/g,' ').slice(0,31)||'Deck');
  return zip([
    ['[Content_Types].xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>'],
    ['_rels/.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
    ['xl/workbook.xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="${sn}" sheetId="1" r:id="rId1"/></sheets><definedNames><definedName name="_xlnm._FilterDatabase" localSheetId="0" hidden="1">'${sn.replace(/'/g,"''")}'!$A$${hdr}:$${colL(H.length-1)}$${last}</definedName></definedNames></workbook>`],
    ['xl/_rels/workbook.xml.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'],
    ['xl/styles.xml',styles],['xl/worksheets/sheet1.xml',sheet]])}

/* ---------- PDF ---------- */
let pdfLib=null;
const loadJs=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(new Error('Laden fehlgeschlagen: '+src));document.head.append(s)});
async function getPdf(){if(!pdfLib){await loadJs('vendor/jspdf/jspdf.umd.min.js');await loadJs('vendor/jspdf/jspdf.plugin.autotable.min.js');pdfLib=window.jspdf.jsPDF}return pdfLib}
// Standard-PDF-Schriften kennen nur Windows-1252
const W1252=new Set([...'€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ']);
const pt=s=>[...String(s??'')].map(c=>c.charCodeAt(0)<256||W1252.has(c)?c:(c==='≈'?'~':c==='★'?'*':'?')).join('');
const eu=v=>pt(eur(v));
const CC={MT:[23,162,184],NM:[92,184,92],EX:[163,196,60],GD:[232,195,48],LP:[240,160,60],PL:[232,105,47],PO:[217,54,62]};
async function toPdf(D){
  const J=await getPdf(),doc=new J({orientation:'landscape',unit:'mm',format:'a4'}),Wd=doc.internal.pageSize.getWidth();
  doc.setFont('helvetica','bold');doc.setFontSize(18);doc.text(pt(D.title),14,16);
  doc.setFont('helvetica','normal');doc.setFontSize(9.5);doc.setTextColor(100);
  doc.text(pt(`${_t(D.kind)}  ·  ${_t('Erstellt am *').replace('*',D.date)}  ·  ${_t('Preise: Cardmarket, Stand *').replace('*',D.stand)}`),14,22.5);
  doc.setTextColor(0);doc.setFontSize(11);
  const secTxt=Object.entries(D.bySec).map(([k,v])=>_t(`${k}: ${v.q} Karten, ${eur(v.v)}`)).join('   ·   ');
  doc.setFont('helvetica','bold');doc.text(pt(D.pct!==100?_t(`${D.n} Karten  ·  Wert ${eur(D.tot)} (${D.pct} % vom Marktwert ${eur(D.mtot)})`):_t(`${D.n} Karten  ·  Gesamtwert ${eur(D.tot)}`)),14,30);
  doc.setFont('helvetica','normal');doc.setFontSize(9.5);doc.text(pt(secTxt),14,35.5);
  const body=[];let sec='',grp='';
  for(const x of D.rows){
    if(x.sec!==sec){sec=x.sec;grp='';const s=D.bySec[sec];body.push([{content:pt(_t(`${sec}  (${s.q} Karten · ${eur(s.v)})`)),colSpan:10,styles:{halign:'left',fontStyle:'bold',fontSize:10.5,fillColor:[236,230,246],textColor:[40,20,80]}}])}
    if(x.grp!==grp&&![_t('Sonstiges'),_t('Side Deck')].includes(x.sec)){grp=x.grp;const g=D.rows.filter(r=>r.sec===sec&&r.grp===grp);body.push([{content:pt(`${grp.toUpperCase()}  (${g.reduce((a,r)=>a+r.q,0)})`),colSpan:10,styles:{halign:'left',fontStyle:'bold',fontSize:8,textColor:[110,110,110]}}])}
    body.push([x.q,pt(x.en)+(x.de?'\n'+pt(x.de):''),pt(x.code||(x.ver==='günstigste'?'günstigste':'')),pt(x.rar),pt(x.lang),pt(x.note),{content:x.condK,_c:x.condK},x.base?eu(x.base):'',eu(x.u),eu(x.sum)]);
  }
  doc.autoTable({startY:40,head:[[_t('Anz.'),_t('Karte'),_t('Set-Code'),_t('Rarität'),_t('Sprache'),_t('Notizen'),_t('Zustand'),'CM €/Stk',D.pct!==100?D.pct+' % €/Stk':'€/Stk',_t('Summe')]],body,
    foot:[[{content:String(D.n),styles:{halign:'center'}},{content:D.pct!==100?_t(`Wert (${D.pct} % vom Marktpreis)`):_t('Gesamtwert'),colSpan:8},{content:eu(D.tot),styles:{halign:'right'}}]],showFoot:'lastPage',
    theme:'grid',styles:{font:'helvetica',fontSize:8.5,cellPadding:1.6,lineColor:[220,220,225],lineWidth:.1,valign:'middle'},
    headStyles:{fillColor:[75,44,131],textColor:255,fontStyle:'bold'},footStyles:{fillColor:[75,44,131],textColor:255,fontStyle:'bold'},
    columnStyles:{0:{halign:'center',cellWidth:11},1:{cellWidth:66},2:{cellWidth:24},3:{cellWidth:36},4:{cellWidth:24},5:{cellWidth:30,fontSize:7.5},6:{halign:'center',cellWidth:16},7:{halign:'right',cellWidth:19},8:{halign:'right',cellWidth:19},9:{halign:'right',fontStyle:'bold'}},
    didParseCell:h=>{const k=h.cell.raw&&h.cell.raw._c;if(h.section==='body'&&k&&CC[k]){h.cell.styles.fillColor=CC[k];h.cell.styles.textColor=255;h.cell.styles.fontStyle='bold'}},
    didDrawPage:()=>{const n=doc.internal.getNumberOfPages();doc.setFontSize(8);doc.setTextColor(140);doc.text(pt('YGO-Collection · '+D.l.name),14,doc.internal.pageSize.getHeight()-7);doc.text(_t('Seite ')+n,Wd-14,doc.internal.pageSize.getHeight()-7,{align:'right'});doc.setTextColor(0)}});
  return doc.output('blob')}

function save(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
window.priceExport=(id,kind)=>{const l=LOCS.get(id);if(!l)return;const P=JSON.parse(localStorage.getItem('ygo-xopt')||'{}');
  openDlg(`<h2>${kind==='pdf'?'PDF':'Excel'}-Export: ${esc(l.name)}</h2>
  <label>Titel<input name="title" value="${esc(_t('Preisübersicht: *').replace('*',l.name))}"></label>
  <label>Anteil vom Marktpreis in %<input name="pct" type="number" min="1" max="200" step="1" value="${P.pct??70}" style="max-width:140px"></label>
  <p class="mut" style="margin:-6px 0 0;font-size:13px">Standard 70 %: Jeder Kartenpreis wird mit diesem Anteil angesetzt, der Marktwert (100 %) steht zusätzlich im Kopf.</p>
  <label class="row" style="gap:8px"><input type="checkbox" name="adj" style="width:auto"${P.adj===false?'':' checked'}>Abschläge für Zustand und Sprache einrechnen</label>
  <label class="row" style="gap:8px"><input type="checkbox" name="own" style="width:auto"${P.own===false?'':' checked'}>Eigene Preise unverändert übernehmen</label>
  <div class="row"><span class="sp"></span><button value="x" formnovalidate>Abbrechen</button><button class="pri" value="ok">Exportieren</button></div>`,f=>{
    const o={pct:Math.max(1,Math.min(200,Math.round(+f.pct.value||70))),adj:f.adj.checked,own:f.own.checked};localStorage.setItem('ygo-xopt',JSON.stringify(o));runExport(id,kind,{...o,title:f.title.value.trim()})})};
async function runExport(id,kind,o){const D=reportData(id,o),base=_t('Preisübersicht ')+fname(D.l.name)+' '+today();
  try{if(kind==='pdf'){toast('PDF wird erstellt…');save(await toPdf(D),base+'.pdf');toast('PDF gespeichert')}else{save(toXlsx(D),base+'.xlsx');toast('Excel-Datei gespeichert')}}
  catch(err){console.error(err);toast('Export fehlgeschlagen: '+err.message)}};
window._reportData=reportData;window._toXlsx=toXlsx;
})();
}

/* Erklärtext für jeden Schalter (erscheint beim Darüberfahren) */
const TIPS={oc:'Sucht nicht nur in Listennamen, sondern auch in den Karten darin',og:'Listen nach ihrem Tag (Deck, Binder, Kiste …) in Abschnitte gliedern',
  lsd:'Neu hinzugefügte Karten landen im Side Deck statt im Main/Extra Deck',lnv:'Zeigt nur Karten, bei denen noch kein Set-Code und keine Rarität gewählt ist',
  ljump:'Nach dem Hinzufügen automatisch zur neuen Karte scrollen',tcon:'Prüft das Deck nach den Regeln des gewählten Formats (Deckgröße, Banlist, Punkte)',
  lend:'Die Karte wird nur verliehen: Sie merkt sich, woher sie kommt, und lässt sich mit einem Klick zurückgeben',bad:'Nicht erkannte Zeilen werden als eigene Einträge ohne Kartenzuordnung übernommen',
  sany:'Eine Karte zählt als vorhanden, egal aus welchem Set deine Version stammt',adj:'Preise im Export mit deinen Abschlägen für Zustand und Sprache berechnen',own:'Selbst eingetragene Preise werden nicht mit dem Prozentsatz verrechnet',
  's:chart':'Zeigt oben die Kurve des Sammlungswerts über die Zeit','s:est':'Zeichnet vor dem ersten gespeicherten Tag eine geschätzte Linie aus Cardmarket-Durchschnitten',
  's:total':'Blendet die große Gesamtsumme oben aus; Kartenzahl, Stand und Diagramm werden dafür größer angezeigt','s:delta':'Zeigt oben, wie sich der Wert seit gestern verändert hat','s:locnames':'Kartennamen und Kartentexte in der App-Sprache, sonst Englisch',
  's:thumbs':'Kleine Kartenbilder in den Listen; ein Klick darauf öffnet die Artwork-Auswahl','s:tip':'Großes Kartenbild mit Kartentext, wenn die Maus über einem Kartennamen ist',
  's:again':'Nach dem Hinzufügen erscheint kurz ein Knopf für eine weitere Kopie','s:just':'Die zuletzt hinzugefügte Karte wird farbig markiert',
  's:jump':'Nach dem Hinzufügen automatisch zur neuen Karte scrollen','s:kp':'Zusätzliche Spalte, in der du eintragen kannst, was du pro Karte bezahlt hast',
  's:bg':'Zeigt die gewählten Artworks als Hintergrund im Deck','s:pres':'Zeigt oben an, wer gerade dieselbe Liste geöffnet hat',
  's:ban':'Markiert Karten mit ihrem Banlist-Status oder ihren Genesys-Punkten','s:dcheck':'Bietet in jedem Deck den Turnier-Check an (Format pro Deck wählbar)',
  's:ov-alarm':'Hinweis in der Übersicht, wenn sich Kartenpreise stark verändert haben','s:ov-invest':'Zeigt in der Übersicht Kaufpreis und Gewinn deiner Sammlung',
  's:ov-kinds':'Zeigt den Wert je Tag (Deck, Binder, Kiste …)','s:ov-lists':'Zeigt deine wertvollsten Listen','s:ov-top':'Zeigt deine wertvollsten Karten',
  's:ov-moves':'Zeigt Karten mit den größten Preisänderungen','s:nav-suche':'Reiter „Kartensuche“ im Menü anzeigen','s:nav-aus':'Reiter „Auswertungen“ im Menü anzeigen','s:nav-tur':'Reiter „Turniere“ im Menü anzeigen','s:nav-hilfe':'Reiter „Hilfe“ im Menü anzeigen',
  's-aon':'Schaltet den Preisalarm komplett ein oder aus (Hinweise in Übersicht und Auswertungen)','s-ton':'Zeigt den Reiter „Tausch & Verkauf“ unter Auswertungen an oder blendet ihn ganz aus',
  's-tman':'An: Die Tauschliste startet leer und du fügst Karten selbst hinzu. Aus: Überzählige Karten werden automatisch ermittelt',
  's-whon':'Zeigt den Reiter „Wants & Haves“ unter Auswertungen an oder blendet ihn ganz aus','s-whfm':'Karten, die in deinen Listen als „Fehlt“ markiert sind, erscheinen automatisch bei den Wants','s-whfm2':'Karten, die in deinen Listen als „Fehlt“ markiert sind, erscheinen automatisch bei den Wants'};
function tipBoxes(root){for(const i of (root.querySelectorAll?root:document).querySelectorAll('input[type=checkbox]')){const k=i.id||i.name||(i.dataset.show?'s:'+i.dataset.show:'');const t=TIPS[k]||TIPS['s:'+k];const l=i.closest('label')||i;
  if(i.dataset.tip)continue;i.dataset.tip=1;const tx=t||l.title||l.textContent.trim();if(tx){l.title=tx;i.title=tx}}}
new MutationObserver(()=>tipBoxes(document)).observe(document.documentElement,{childList:true,subtree:true});

/* Links zu den Einstellungen: Ziel-Einstellung anspringen und kurz aufleuchten lassen */
let HL=null;document.addEventListener('click',e=>{const a=e.target.closest?.('a[data-hl]');if(a)HL=a.dataset.hl},true);
document.addEventListener('click',e=>{const a=e.target.closest?.('a[data-at2]');if(a)AF.t=a.dataset.at2},true);
function flashHL(){if(!HL)return;const sel=HL;HL=null;setTimeout(()=>{const els=[...document.querySelectorAll(sel)].map(x=>x.closest('label')||x);if(!els.length)return;
  els[0].scrollIntoView({behavior:'smooth',block:'center'});for(const x of els){x.classList.remove('hlp');void x.offsetWidth;x.classList.add('hlp');setTimeout(()=>x.classList.remove('hlp'),4200)}},120)}
