/* pop-up windows (terms, chapter previews, enlarged figures, topic lists) and the locked topic tab bar */
const TERMS=__TERMS__;
const SHORT=__SHORT__;
const SEC=__SEC__;
const UI=(()=>{
  let winEl,box,body,ttl,moved=null,lastFocus=null,curCh=null,heads=[],locked=true,lastY=0;
  const two=(en,zh)=>L2(en,zh);
  function closeWin(){if(!winEl||!winEl.classList.contains('open'))return;winEl.classList.remove('open');document.body.classList.remove('noscroll');
    if(moved){const{fig,mark}=moved;mark.replaceWith(fig);moved=null;fig._redraw&&fig._redraw()}body.innerHTML='';if(lastFocus&&lastFocus.isConnected)lastFocus.focus({preventScroll:true})}
  function open(title,content,big){closeWin();lastFocus=document.activeElement;ttl.innerHTML=title;box.classList.toggle('big',!!big);body.innerHTML='';if(typeof content==='string')body.innerHTML=content;else body.appendChild(content);winEl.classList.add('open');document.body.classList.add('noscroll');body.scrollTop=0;winEl.querySelector('.x').focus({preventScroll:true})}
  function preview(id){const c=byId[id];const d=document.createElement('div');d.innerHTML=c.html;const s=[...d.querySelectorAll('section')].find(x=>x.querySelector('h2'));const p=s&&s.querySelector('p');
    open(two(c.en,c.zh),`<p class="lede">${two(c.lede_en,c.lede_zh)}</p>${p?p.outerHTML:''}<a class="go" href="#${c.id}">${two('Open this chapter','打开本章')} →</a>`)}
  function term(i){const[en,zh,den,dzh,id]=TERMS[i];open(two(en,zh),`<p>${two(den,dzh)}</p>${curCh&&curCh.id===id?'':`<a class="go" href="#${id}">${two('Read: '+byId[id].en,'阅读：'+byId[id].zh)} →</a>`}`)}
  function topics(pid){const list=CH.filter(c=>c.part===pid);open(two(PARTS[pid][0],PARTS[pid][1]),`<div class="topics">${list.map(c=>`<a href="#${c.id}" class="${curCh&&curCh.id===c.id?'cur':''}"><i style="color:${PARTS[pid][2]}">${c.n}</i><span>${two(c.en,c.zh)}</span></a>`).join('')}</div>`)}
  function enlarge(fig){const mark=document.createElement('div');mark.style.height=fig.offsetHeight+'px';fig.replaceWith(mark);const cap=fig.querySelector('figcaption');
    open(cap&&cap.textContent.trim()?cap.innerHTML:two('Figure','图'),fig,true);moved={fig,mark};requestAnimationFrame(()=>fig._redraw&&fig._redraw())}
  /* underline the first use of each term, once per chapter and language */
  function linkTerms(art){
    for(const lang of['en','zh']){
      const used=new Set();
      const spans=art.querySelectorAll(`section p>.${lang}, section li>.${lang}, .fact>.${lang}`);
      for(const sp of spans){
        const walker=document.createTreeWalker(sp,NodeFilter.SHOW_TEXT);const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
        for(let node of nodes){
          while(node){
            let best=null;
            TERMS.forEach((t,i)=>{if(used.has(i))return;let at=-1,len=0;
              if(lang==='zh'){const k=t[1];at=node.data.indexOf(k);len=k.length;if(at<0&&k!==t[0]&&/^[A-Z][A-Za-z-]*[A-Z]/.test(t[0])){const m=node.data.match(new RegExp('(?<![A-Za-z-])'+t[0]+'(?![A-Za-z-])'));if(m){at=m.index;len=m[0].length}}}
              else{const caps=/[A-Z].*[A-Z]/.test(t[0]);const m=node.data.match(new RegExp('(?<![A-Za-z-])'+t[0]+'s?(?![A-Za-z-])',caps?'':'i'));if(m){at=m.index;len=m[0].length}}
              if(at>=0&&(!best||at<best.at||(at===best.at&&len>best.len)))best={at,len,i}});
            if(!best)break;
            used.add(best.i);
            const mid=node.splitText(best.at),rest=mid.splitText(best.len);
            const b=document.createElement('span');b.className='term';b.tabIndex=0;b.setAttribute('role','button');b.dataset.term=best.i;mid.replaceWith(b);b.appendChild(mid);
            node=rest;
          }
        }
      }
    }
  }
  const tabs=()=>$('#tabs');
  const offset=()=>$('header').offsetHeight+tabs().offsetHeight+8;
  function measure(){document.documentElement.style.setProperty('--tabsh',tabs().offsetHeight+'px')}
  function buildTabs(){
    $('#parts').innerHTML=Object.entries(PARTS).map(([pid,p])=>`<button data-part="${pid}" style="--c:${p[2]}" class="${curCh&&curCh.part===pid?'cur':''}">${two(...SHORT[pid])}</button>`).join('');
    heads=[...$('#page').querySelectorAll('h2')].filter(h=>h.offsetParent!==null);
    $('#secs').innerHTML=curCh?`<button data-sec="-1">↑ ${two('Top','顶部')}</button>`+heads.map((h,i)=>{const c=h.cloneNode(true);c.querySelectorAll('.lv').forEach(x=>x.remove());const e=c.querySelector('.en'),z=c.querySelector('.zh');const en=e?e.textContent:c.textContent,zh=z?z.textContent:en;const s=SEC[en]||[en,zh];return`<button data-sec="${i}">${two(esc(s[0]),esc(s[1]))}</button>`}).join(''):'';
    $('#secs').style.display=curCh?'':'none';
    const cur=$('#parts .cur');if(cur)$('#parts').scrollLeft=Math.max(0,cur.offsetLeft-($('#parts').clientWidth-cur.offsetWidth)/2);
    measure();spy();
  }
  function spy(){if(!curCh)return;let k=-1;const lim=offset()+24;heads.forEach((h,i)=>{if(h.getBoundingClientRect().top<lim)k=i});
    if(innerHeight+scrollY>=document.documentElement.scrollHeight-4&&heads.length)k=heads.length-1;
    const row=$('#secs');row.querySelectorAll('button').forEach(b=>{const on=+b.dataset.sec===k;if(on&&!b.classList.contains('cur'))row.scrollLeft=b.offsetLeft-row.clientWidth/3;b.classList.toggle('cur',on)})}
  function setLock(v){locked=v;store.set('lock',v?'1':'0');const b=$('#lockBtn');b.textContent=v?'🔒':'🔓';b.setAttribute('aria-pressed',v);b.title=v?'Tab bar locked 标签栏已锁定':'Tab bar hides while scrolling 滚动时隐藏';if(v)tabs().classList.remove('away')}
  function init(){
    winEl=$('#win');box=winEl.querySelector('.box');body=winEl.querySelector('.wbody');ttl=winEl.querySelector('.wtitle');
    winEl.querySelector('.x').onclick=closeWin;
    winEl.addEventListener('click',e=>{if(e.target===winEl)closeWin();const a=e.target.closest('a[href^="#"]');if(a&&!a.closest('figure')){const same=a.getAttribute('href')===location.hash;closeWin();if(same)window.scrollTo(0,0)}else if(a)closeWin()},true);
    document.addEventListener('keydown',e=>{if(e.key==='Escape')closeWin();if((e.key==='Enter'||e.key===' ')&&e.target.classList&&e.target.classList.contains('term')){e.preventDefault();term(+e.target.dataset.term)}});
    document.addEventListener('click',e=>{
      const t=e.target.closest('.term');if(t){term(+t.dataset.term);return}
      const r=e.target.closest('#page a.rel');if(r){e.preventDefault();preview(r.getAttribute('href').slice(1))}});
    tabs().addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
      if(b.id==='lockBtn')setLock(!locked);
      else if(b.dataset.part)topics(b.dataset.part);
      else if(b.dataset.sec!==undefined){const i=+b.dataset.sec;window.scrollTo({top:i<0?0:heads[i].getBoundingClientRect().top+scrollY-offset(),behavior:'smooth'})}});
    window.addEventListener('scroll',()=>{const y=scrollY;if(!locked){if(y>lastY+6&&y>120)tabs().classList.add('away');else if(y<lastY-6||y<=120)tabs().classList.remove('away')}lastY=y;spy()},{passive:true});
    window.addEventListener('resize',measure);
    $('#depth').addEventListener('change',buildTabs);
    $('#lang').addEventListener('click',()=>setTimeout(buildTabs,0));
    setLock(store.get('lock','1')!=='0');
  }
  let ready=false;
  function beforeRoute(){closeWin()}
  function afterRoute(c){if(!ready){ready=true;init()}curCh=c||null;const art=$('#page');
    if(c&&c.id!=='glossary'&&c.id!=='refs')linkTerms(art);
    art.querySelectorAll('figure[data-viz]').forEach(f=>{if(f.dataset.viz==='map')return;const bar=document.createElement('div');bar.className='figbar';bar.innerHTML=`<button>⤢ ${two('Open in window','弹窗放大')}</button>`;f.before(bar);bar.firstChild.onclick=()=>enlarge(f)});
    tabs().classList.remove('away');buildTabs()}
  return{beforeRoute,afterRoute,close:closeWin};
})();
