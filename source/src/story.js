/* ---------- story animations ---------- */
function stage(fig,o){
  fig.innerHTML=`<figcaption>${L2(...o.title)}</figcaption>${o.controls||''}<div class="ctrls"><button class="pp"></button>${(o.modes||[]).map((m,i)=>`<button data-m="${i}">${L2(...m)}</button>`).join('')}</div><div class="stage"><canvas></canvas></div><div class="info"></div>`;
  const cv=fig.querySelector('canvas'),ctx=cv.getContext('2d'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const st={mode:o.mode||0,t:reduced?(o.still??2):0,playing:!reduced,vis:false,raf:0,last:0};
  const pp=fig.querySelector('.pp');let cap='';
  const label=()=>{pp.innerHTML=st.playing?'⏸ '+L2('Pause','暂停'):'▶ '+L2('Play','播放')};
  function frame(){
    const W=cv.parentElement.clientWidth,H=o.h(W),d=window.devicePixelRatio||1;if(!W)return;
    if(cv.width!==Math.round(W*d)||cv.height!==Math.round(H*d)){cv.width=Math.round(W*d);cv.height=Math.round(H*d);cv.style.height=H+'px'}
    ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,W,H);ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.font='600 12.5px system-ui,sans-serif';
    const c=o.draw(ctx,W,H,st.t,st.mode,getComputedStyle(fig).color);
    if(c){const h=L2(...c);if(h!==cap){cap=h;fig.querySelector('.info').innerHTML=h}}
  }
  function tick(now){if(!st.playing||!st.vis||!fig.isConnected){st.raf=0;return}st.t+=Math.min(.05,(now-(st.last||now))/1000);st.last=now;frame();st.raf=requestAnimationFrame(tick)}
  function go(){if(!st.raf&&st.playing&&st.vis){st.last=0;st.raf=requestAnimationFrame(tick)}}
  pp.onclick=()=>{st.playing=!st.playing;label();go()};
  fig.querySelectorAll('[data-m]').forEach(b=>{b.classList.toggle('on',+b.dataset.m===st.mode);b.onclick=()=>{st.mode=+b.dataset.m;st.t=0;fig.querySelectorAll('[data-m]').forEach(x=>x.classList.toggle('on',x===b));if(!st.playing)st.t=o.still??2;frame();go()}});
  fig.addEventListener('input',()=>{if(!st.playing)frame()});
  new IntersectionObserver(es=>{st.vis=es[es.length-1].isIntersecting;go()}).observe(cv);
  fig._seek=v=>{st.t=v;frame();go()};
  label();frame();
  return()=>{label();cap='';frame();go()};
}
const dot=(c,x,y,r,col)=>{c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=col;c.fill()};
const rect=(c,x,y,w,h,col,r)=>{c.fillStyle=col;c.beginPath();c.roundRect?c.roundRect(x,y,w,h,r||0):c.rect(x,y,w,h);c.fill()};
const text=(c,s,x,y,col,size,align)=>{c.fillStyle=col||'#4a5362';c.font=`700 ${size||12.5}px system-ui,"PingFang SC",sans-serif`;c.textAlign=align||'center';c.fillText(s,x,y)};
const rng=seed=>()=>(seed=(seed*16807)%2147483647)/2147483647;