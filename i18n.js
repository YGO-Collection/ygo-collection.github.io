/* App-Sprache: übersetzt die deutsche Oberfläche zur Laufzeit (Textknoten und Attribute) anhand von i18n-dict.js.
   Zahlen und Beträge im Text werden als # behandelt und wieder eingesetzt. */
(()=>{
const LANGS=[['de','Deutsch','DE'],['en','English','EN'],['fr','Français','FR'],['it','Italiano','IT'],['es','Español','ES'],['pt','Português','PT'],['ja','日本語','JP'],['ko','한국어','KR']];
const LOC={de:'de-DE',en:'en-GB',fr:'fr-FR',it:'it-IT',es:'es-ES',pt:'pt-PT',ja:'ja-JP',ko:'ko-KR'};
let lang='de';try{lang=localStorage.getItem('ygo-lang')||(navigator.language||'de').slice(0,2)}catch(e){}
if(!LANGS.some(l=>l[0]===lang))lang='de';
const NUM=/[-+−]?(?:€[\s  ]?)?\d[\d.,  ']*(?:[\s  ]?(?:€|%))?/g;
const D=()=>window.I18N_DICT||{};
const MISS=new Set();
function tr(s){if(lang==='de'||s==null)return s;s=String(s);const m=/^(\s*)([\s\S]*?)(\s*)$/.exec(s);const core=m[2];if(!core||!/[A-Za-zÄÖÜäöüß]/.test(core))return s;
  const d=D();let e=d[core];if(e&&e[lang]!=null)return m[1]+e[lang]+m[3];
  const nums=[];const key=core.replace(NUM,x=>{nums.push(x);return '#'});e=d[key];
  if(e&&e[lang]!=null){let i=0;return m[1]+e[lang].replace(/#/g,()=>nums[i++]??'')+m[3]}
  const r=pat(key,nums);if(r!=null)return m[1]+r+m[3];
  if(window.I18N_HARVEST)MISS.add(key);return s}
let PATS=null;
function pats(){if(PATS)return PATS;PATS=[];const d=D();for(const k in d){if(k.indexOf('*')<0)continue;
  const re=new RegExp('^'+k.split(/([#*])/).map(x=>x==='#'?'(#)':x==='*'?'(.+?)':x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('')+'$');PATS.push([re,d[k]])}return PATS}
function pat(key,nums){for(const [re,e] of pats()){const mm=re.exec(key);if(!mm||e[lang]==null)continue;
  let ni=0;const caps=[];const parts=re.source.match(/\((#|\.\+\?)\)/g)||[];
  for(let i=1;i<mm.length;i++){const v=mm[i];if(parts[i-1]==='(#)')caps.push(['#',nums[ni++]]);else{const c=(v.match(/#/g)||[]).length;let j=0;const sub=nums.slice(ni,ni+c);ni+=c;caps.push(['*',tr(v.replace(/#/g,()=>sub[j++]??''))])}}
  let a=0,b=0;const hs=caps.filter(c=>c[0]==='#'),ss=caps.filter(c=>c[0]==='*');
  return e[lang].replace(/[#*]/g,x=>x==='#'?(hs[a++]?.[1]??''):(ss[b++]?.[1]??''))}return null}
const done=new WeakMap();
const SKIP=new Set(['SCRIPT','STYLE','TEXTAREA','CODE']);
function trNode(n){if(n.nodeType===3){const p=n.parentNode;if(!p||SKIP.has(p.nodeName)||p.closest?.('[translate=no]'))return;const v=n.data;if(done.get(n)===v)return;const t=tr(v);done.set(n,t);if(t!==v)n.data=t;return}
  if(n.nodeType!==1||SKIP.has(n.nodeName)||n.getAttribute('translate')==='no')return;
  for(const a of ['placeholder','title','aria-label']){const v=n.getAttribute(a);if(v){const t=tr(v);if(t!==v)n.setAttribute(a,t)}}
  if(n.nodeName==='INPUT'&&(n.type==='button'||n.type==='submit')&&n.value)n.value=tr(n.value);
  for(const c of n.childNodes)trNode(c)}
function apply(){if(lang==='de'&&!window.I18N_HARVEST)return;trNode(document.body)}
const mo=new MutationObserver(ms=>{if(lang==='de'&&!window.I18N_HARVEST)return;for(const m of ms){if(m.type==='characterData')trNode(m.target);else if(m.type==='attributes')trNode(m.target);else for(const n of m.addedNodes)trNode(n)}});
function start(){mo.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['placeholder','title','aria-label']});apply();document.documentElement.lang=lang}
if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
window.I18N={LANGS,get lang(){return lang},loc:()=>LOC[lang],tr,miss:()=>[...MISS].sort(),
  cardLang:()=>(LANGS.find(l=>l[0]===lang)||[])[2]||'EN',
  set(l){if(!LANGS.some(x=>x[0]===l))return;localStorage.setItem('ygo-lang',l);location.reload()}};
})();
