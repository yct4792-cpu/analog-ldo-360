/* router, navigation, search, language, depth, technology map */
const $=s=>document.querySelector(s);
const PARTS=BOOK.parts,CH=BOOK.ch,byId=Object.fromEntries(CH.map(c=>[c.id,c]));
const root=document.documentElement;
const store={get(k,d){try{return localStorage.getItem('s360_'+k)??d}catch(e){return d}},set(k,v){try{localStorage.setItem('s360_'+k,v)}catch(e){}}};
let redraws=[];
const strip=h=>{const d=document.createElement('div');d.innerHTML=h;return d.textContent};
const color=c=>PARTS[c.part][2];
function setLang(l){root.dataset.lang=l;root.lang=l==='en'?'en':'zh-CN';store.set('lang',l);document.querySelectorAll('#lang').forEach(b=>b.textContent={both:'中+EN',zh:'中',en:'EN'}[l]);$('#search').placeholder=l==='en'?'Search chapters':'搜索章节 / Search';redraws.forEach(f=>f());search($('#search').value)}
function buildToc(){let h='';for(const[pid,[en,zh,col]]of Object.entries(PARTS)){h+=`<div class="part" style="--c:${col}">${L2(en,zh)}</div>`;CH.filter(c=>c.part===pid).forEach(c=>h+=`<a href="#${c.id}" data-id="${c.id}"><i>${c.n}</i><span class="t">${L2(c.en,c.zh)}</span></a>`)}$('#list').innerHTML=h}
let INDEX=null;
function index(){if(INDEX)return INDEX;INDEX=CH.map(c=>{const d=document.createElement('div');d.innerHTML=c.html;const get=cls=>{const e=d.cloneNode(true);e.querySelectorAll(cls+',.lv').forEach(x=>x.remove());return[...e.querySelectorAll('h2,p,li,td,th,.fact,.note,.eq')].map(x=>x.textContent).join(' · ').replace(/\s+/g,' ')};return{c,en:c.en+' · '+strip(c.lede_en)+' · '+get('.zh'),zh:c.zh+' · '+strip(c.lede_zh)+' · '+get('.en')}});return INDEX}
const esc=s=>s.replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
function search(q){const box=$('#results');q=(q||'').trim().toLowerCase();$('#list').style.display=q?'none':'';if(!q){box.innerHTML='';return}
  const words=q.split(/\s+/),hits=[];
  for(const r of index()){const all=(r.en+' '+r.zh).toLowerCase();if(!words.every(w=>all.includes(w)))continue;const title=(r.c.en+' '+r.c.zh).toLowerCase();let score=words.reduce((s,w)=>s+(title.includes(w)?100:0)+Math.min(20,all.split(w).length-1),0);
    const src=/[\u3400-\u9fff]/.test(q)?r.zh:r.en,low=src.toLowerCase();let i=low.indexOf(words[0]);let snip='';if(i>=0){snip=esc(src.slice(Math.max(0,i-30),i))+'<mark>'+esc(src.slice(i,i+words[0].length))+'</mark>'+esc(src.slice(i+words[0].length,i+words[0].length+60))}hits.push({r,score,snip})}
  hits.sort((a,b)=>b.score-a.score);
  box.innerHTML=hits.length?hits.slice(0,25).map(h=>`<a class="hit" href="#${h.r.c.id}" data-id="${h.r.c.id}"><b>${L2(h.r.c.en,h.r.c.zh)}</b><small>…${h.snip}…</small></a>`).join(''):`<p>${L2('No match.','没有匹配。')}</p>`}
function home(){
  return{html:`<div class="opener" style="--pc:#1f5fd0"><div class="kicker">${L2('An interactive visual encyclopedia','交互式图解百科')}</div><h1>Semiconductor Technology 360</h1><p class="lede">${L2('Transistor evolution, process technology and advanced packaging: from the first switch to the whole system.','晶体管演进、工艺技术与先进封装：从一个开关到整个系统。')}</p></div>
  <figure class="viz" data-viz="viz3d" data-arg="nanosheet,cowos_s~From one transistor to one package~从一个晶体管到一个封装"></figure>
  <div class="grid">${Object.entries(PARTS).map(([pid,[en,zh,col]])=>{const l=CH.filter(c=>c.part===pid);return`<a class="tile" style="--c:${col}" href="#${l[0].id}"><h3>${L2(en,zh)}</h3><p>${l.map(c=>L2(c.en,c.zh)).join(' · ')}</p></a>`}).join('')}</div>
  <div class="note">${L2(`${CH.length} chapters · built from public sources, facts as of ${BOOK.date}. Figures are original schematics, not to scale. Roadmap dates are announced plans and can change.`,`共 ${CH.length} 章 · 基于公开资料，信息截至 ${BOOK.date}。插图为原创示意图，非按比例。路线图日期为已公布计划，可能变动。`)}</div>`}}
W.refs=fig=>{const tag={r:['read','已读'],s:['listed','检索所见'],c:['classic','经典']};fig.outerHTML=`<ol class="refs">${BOOK.refs.map(r=>refLi(r,tag)).join('')}</ol>`};
const refLi=(r,tag)=>`<li id="ref-${r[0]}">${r[3]?`<a href="${r[3]}" target="_blank" rel="noopener noreferrer">${r[1]}</a>`:r[1]}. <i>${r[2]}</i>. <span class="tag">${L2(...tag[r[4]])}</span></li>`;
W.map=fig=>{
  let sel='nanosheet';
  const groups=Object.entries(PARTS).filter(([p])=>!['rm','ap'].includes(p));
  const draw=()=>{const c=byId[sel];
    const out=c.rel.map(r=>({id:r[0],en:r[1],zh:r[2],dir:'→'})),inc=CH.filter(o=>o.rel.some(r=>r[0]===sel)&&!c.rel.some(r=>r[0]===o.id)).map(o=>{const r=o.rel.find(r=>r[0]===sel);return{id:o.id,en:r[1],zh:r[2],dir:'←'}});
    const links=new Set([...out,...inc].map(x=>x.id));
    fig.innerHTML=`<figcaption>${L2('Technology map: tap any box to see what it connects to','技术关系图：点任意方框看它与谁相关')}</figcaption>${groups.map(([pid,[en,zh,col]])=>`<div style="margin:7px 0"><div style="font-size:11.5px;font-weight:800;color:${col}">${L2(en,zh)}</div><div style="display:flex;flex-wrap:wrap;gap:5px">${CH.filter(x=>x.part===pid).map(x=>`<button data-n="${x.id}" style="font-size:12px;min-height:30px;padding:2px 8px;border:2px solid ${x.id===sel?col:links.has(x.id)?col:'var(--line)'};${x.id===sel?`background:${col};color:#fff`:links.has(x.id)?`background:color-mix(in srgb,${col} 18%,var(--card))`:'opacity:.6'}">${TX(x.en,x.zh)}</button>`).join('')}</div></div>`).join('')}
    <div class="info" style="margin-top:8px"><strong>${L2(c.en,c.zh)}</strong>${[...out,...inc].map(x=>`<div>${x.dir} <a href="#${x.id}">${L2(byId[x.id].en,byId[x.id].zh)}</a>: ${L2(x.en,x.zh)}</div>`).join('')}<div style="margin-top:4px"><a href="#${c.id}">${L2('Open this chapter','打开本章')} →</a></div></div>`;
    fig.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{sel=b.dataset.n;draw()})};
  draw();return draw};
function chapter(c){
  const i=CH.indexOf(c),p=PARTS[c.part],tag={r:['read','已读'],s:['listed','检索所见'],c:['classic','经典']};
  const rel=c.rel.length?`<h2>${L2('Connected technologies','关联技术')}</h2>${c.rel.map(([id,en,zh])=>`<a class="rel" style="--c:${color(byId[id])}" href="#${id}"><b>${L2(byId[id].en,byId[id].zh)}</b><span class="why">${L2(en,zh)}</span></a>`).join('')}`:'';
  const refs=c.refs.length?`<h2>${L2('References for this chapter','本章参考')}</h2><ol class="refs">${c.refs.map(k=>refLi(BOOK.refs.find(r=>r[0]===k),tag).replace(/ id="[^"]*"/,'')).join('')}</ol>`:'';
  const pager=`<div class="pager">${CH[i+1]?`<a href="#${CH[i+1].id}">${L2('Next: ','下一章：')}${L2(CH[i+1].en,CH[i+1].zh)} →</a>`:''}${CH[i-1]?`<a href="#${CH[i-1].id}">← ${L2(CH[i-1].en,CH[i-1].zh)}</a>`:''}</div>`;
  return{html:`<div class="opener"><span class="num">${c.n}</span><div class="kicker">${L2(p[0],p[1])}</div><h1>${L2(c.en,c.zh)}</h1><p class="lede">${L2(c.lede_en,c.lede_zh)}</p></div>${c.html}${rel}${refs}${pager}`}}
let lastId=null;
function route(){
  const id=decodeURIComponent(location.hash.slice(1)),c=byId[id];
  UI.beforeRoute();redraws=[];
  const page=c?chapter(c):home();
  const art=$('#page');art.innerHTML=page.html;
  document.body.style.setProperty('--pc',c?color(c):'#1f5fd0');
  document.title=(c?c.en+' · ':'')+'Semiconductor Technology 360';
  art.querySelectorAll('figure[data-viz]').forEach(f=>{f.classList.add('viz');try{const r=W[f.dataset.viz](f,f.dataset.arg||'');if(typeof r==='function'){redraws.push(r);f._redraw=r}}catch(e){f.innerHTML='<p>Figure could not be drawn.</p>';console.error(f.dataset.viz,e)}});
  $('#toc').querySelectorAll('a[data-id]').forEach(a=>a.classList.toggle('cur',a.dataset.id===id));
  const cur=$('#toc a.cur');if(cur&&innerWidth>960)cur.scrollIntoView({block:'nearest'});
  document.body.classList.remove('menu');
  UI.afterRoute(c);
  if(lastId!==null)window.scrollTo(0,0);lastId=id;
}
function init(){
  buildToc();
  root.dataset.lang=store.get('lang','both');
  if(store.get('theme','light')==='dark')root.dataset.theme='dark';
  const depth=$('#depth');depth.value=store.get('depth','3');document.body.classList.add('d'+depth.value);
  depth.onchange=()=>{document.body.classList.remove('d1','d2','d3');document.body.classList.add('d'+depth.value);store.set('depth',depth.value)};
  $('#menuBtn').onclick=()=>document.body.classList.toggle('menu');
  $('#scrim').onclick=()=>document.body.classList.remove('menu');
  $('#home').onclick=()=>{if(location.hash)location.hash='';else window.scrollTo(0,0)};
  $('#lang').onclick=()=>setLang({both:'zh',zh:'en',en:'both'}[root.dataset.lang]);
  $('#theme').onclick=()=>{const d=root.dataset.theme==='dark';if(d)delete root.dataset.theme;else root.dataset.theme='dark';store.set('theme',d?'light':'dark');redraws.forEach(f=>f())};
  $('#searchBtn').onclick=()=>{if(innerWidth<=960)document.body.classList.add('menu');$('#search').focus()};
  $('#search').addEventListener('input',e=>search(e.target.value));
  $('#search').addEventListener('keydown',e=>{if(e.key==='Enter'){const a=$('#results a');if(a){location.hash=a.dataset.id;document.body.classList.remove('menu')}}});
  $('#toc').addEventListener('click',e=>{const a=e.target.closest('a');if(a){document.body.classList.remove('menu');if(a.getAttribute('href')===location.hash)window.scrollTo(0,0)}});
  window.addEventListener('hashchange',route);
  window.addEventListener('scroll',()=>{const m=document.documentElement.scrollHeight-innerHeight;$('#progress').style.width=(m>0?scrollY/m*100:0)+'%'},{passive:true});
  let w=innerWidth,t;window.addEventListener('resize',()=>{if(innerWidth===w)return;w=innerWidth;clearTimeout(t);t=setTimeout(()=>redraws.forEach(f=>f()),150)});
  setLang(root.dataset.lang);route();
}
init();
/* keep slider positions if the hosted page reloads for a new version */
(()=>{const h=window.claude&&window.claude.hot;if(!h)return;const all=()=>[...document.querySelectorAll('#page input,#page select')];
h.snapshot&&h.snapshot(()=>({h:location.hash,v:all().map(e=>e.value)}));
const put=d=>{if(!d||d.h!==location.hash||!d.v)return;all().forEach((e,i)=>{if(d.v[i]!==undefined&&e.value!==d.v[i]){e.value=d.v[i];for(const t of['input','change'])e.dispatchEvent(new Event(t,{bubbles:true}))}})};
h.ready?h.ready(put):put(h.data)})();
