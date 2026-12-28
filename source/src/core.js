function box(p,m,x0,x1,y0,y1,z0,z1,g){return{p,m,x:[x0,x1],y:[y0,y1],z:[z0,z1],g:g||0}}
function curLang(){return document.documentElement.dataset.lang==='en'?0:1}
const T2=a=>a[curLang()];
const L2txt=(en,zh)=>curLang()?zh:en;
function shade(hex,f){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;if(f>1){const t=f-1;r+=(255-r)*t;g+=(255-g)*t;b+=(255-b)*t}else{r*=f;g*=f;b*=f}return`rgb(${r|0},${g|0},${b|0})`}

function gridRender(boxes,yaw,pitch){
  const u=k=>[...new Set(boxes.flatMap(b=>b[k]))].sort((a,c)=>a-c);
  const X=u('x'),Y=u('y'),Z=u('z'),nx=X.length-1,ny=Y.length-1,nz=Z.length-1;
  if(nx<1||ny<1||nz<1)return[];
  const G=new Int32Array(nx*ny*nz).fill(-1),id=(i,j,k)=>(k*ny+j)*nx+i;
  const ix=new Map(X.map((v,i)=>[v,i])),iy=new Map(Y.map((v,i)=>[v,i])),iz=new Map(Z.map((v,i)=>[v,i]));
  boxes.forEach((b,n)=>{for(let k=iz.get(b.z[0]);k<iz.get(b.z[1]);k++)for(let j=iy.get(b.y[0]);j<iy.get(b.y[1]);j++)for(let i=ix.get(b.x[0]);i<ix.get(b.x[1]);i++)G[id(i,j,k)]=b.p===null?-1:n});
  const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
  const v=[-sy*cp,-cy*cp,sp];
  const P=(x,y,z)=>[x*cy-y*sy,-(z*cp+(x*sy+y*cy)*sp)];
  const at=(i,j,k)=>(i<0||j<0||k<0||i>=nx||j>=ny||k>=nz)?-1:G[id(i,j,k)];
  const faces=[];const N=[nx,ny,nz],C=[X,Y,Z];
  const ord=(n,s)=>{const a=[...Array(n).keys()];return s>0?a:a.reverse()};
  const vis=[0,1,2].filter(a=>Math.abs(v[a])>1e-6);
  for(const k of ord(nz,v[2]))for(const j of ord(ny,v[1]))for(const i of ord(nx,v[0])){
    const n=G[id(i,j,k)];if(n<0)continue;const b=boxes[n],c=[i,j,k];
    for(const a of vis){
      const s=v[a]>0?1:-1,nb=c.slice();nb[a]+=s;if(at(...nb)>=0)continue;
      const a1=(a+1)%3,a2=(a+2)%3;
      const pt=(d1,d2)=>{const q=[0,0,0];q[a]=C[a][c[a]+(s>0?1:0)];q[a1]=C[a1][c[a1]+d1];q[a2]=C[a2][c[a2]+d2];return P(...q)};
      const q=[pt(0,0),pt(1,0),pt(1,1),pt(0,1)];
      const edge=(ax,d)=>{const m=c.slice();m[ax]+=d;const t=at(...m);if(t<0||boxes[t].p!==b.p||boxes[t].m!==b.m)return true;const o=m.slice();o[a]+=s;return at(...o)>=0};
      const E=[edge(a2,-1),edge(a1,1),edge(a2,1),edge(a1,-1)];
      faces.push({q,E,b,f:a===2?(s>0?1.1:.6):a===1?.93:.76});
    }
  }
  return faces;
}
function inPoly(x,y,q){let r=false;for(let i=0,j=q.length-1;i<q.length;j=i++){const[a,b]=q[i],[c,d]=q[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)r=!r}return r}

/* Viewer. model = {parts:{id:[en,zh,descEn,descZh]}, boxes:[], steps:[[en,zh,dEn,dZh,add,removeIds]], gap, yaw, pitch, h} */
function Viewer(host,model,title){
  const isFlow=!!model.steps;
  const canAnim=!!model.paths;const st={anim:false,auto:canAnim&&!matchMedia('(prefers-reduced-motion: reduce)').matches,vis:false,raf:0,t:0,on:true,yaw:model.yaw??-0.62,pitch:model.pitch??0.5,ex:model.ex0||0,cut:model.cut0||0,slice:'',sel:null,labels:true,step:0,grow:1,timer:null};
  const q=s=>host.querySelector(s);
  host.innerHTML=`<figcaption>${title}</figcaption><div class="stage"><canvas></canvas><div class="partpop"></div></div>
  ${isFlow?`<div class="stepbar"><button class="prev" aria-label="previous">◀</button><button class="play">▶ ${L2('Play','播放')}</button><button class="next" aria-label="next">▶▏</button><div class="dots">${model.steps.map(()=>'<span></span>').join('')}</div></div><div class="info stepinfo" style="margin-top:8px"></div>`:''}
  ${canAnim?`<div class="ctrls animbar"><button class="anim"></button><span class="akey"></span></div>`:''}
  <div class="ctrls"><button class="rl" aria-label="rotate left">⟲</button><button class="rr" aria-label="rotate right">⟳</button><button class="lab on">${L2('Labels','标注')}</button>
  <select class="slice"><option value="">3D</option><option value="y" data-en="Cross-section A (front)" data-zh="剖面 A（正向）"></option><option value="x" data-en="Cross-section B (side)" data-zh="剖面 B（侧向）"></option><option value="top" data-en="Top view" data-zh="俯视图"></option></select>
  <label>${L2('Cut away','剖切')}<input type="range" class="cut" min="0" max="85" value="${st.cut}"></label>
  ${model.gap?`<label>${L2('Explode','爆炸图')}<input type="range" class="ex" min="0" max="100" value="${st.ex*100}"></label>`:''}</div>
  <div class="parts"></div><div class="info pinfo">${L2('Tap a part of the drawing, or a name above, for its explanation.','点击图中的部件，或上方名称，查看解释。')}</div>`;
  const cv=q('canvas'),ctx=cv.getContext('2d');let faces=[],xf=null;
  function current(){
    let bs=model.boxes||[],fresh=new Set();
    if(isFlow){bs=[];for(let s=0;s<=st.step;s++){const[, , , ,add,rm]=model.steps[s];if(rm)bs=bs.filter(b=>!rm.includes(b.p));if(add){const c=add.map(b=>({...b,n:s===st.step}));bs=bs.concat(c)}}
      bs=bs.map(b=>b.n&&b.p!==null?{...b,z:[b.z[0],Math.round((b.z[0]+(b.z[1]-b.z[0])*st.grow)*100)/100]}:b).filter(b=>b.z[1]>b.z[0])}
    if(st.ex)bs=bs.map(b=>{const o=Math.round(st.ex*model.gap*b.g*100)/100;return{...b,z:[b.z[0]+o,b.z[1]+o]}});
    return bs;
  }
  function bounds(bs){const r={};for(const k of'xyz')r[k]=[Math.min(...bs.map(b=>b[k][0])),Math.max(...bs.map(b=>b[k][1]))];return r}
  function clip(bs){
    const B=bounds(bs);let yaw=st.yaw,pitch=st.pitch;
    const cl=(k,lo,hi)=>{bs=bs.map(b=>({...b,[k]:[Math.max(b[k][0],lo),Math.min(b[k][1],hi)]})).filter(b=>b[k][1]>b[k][0])};
    if(st.slice==='y'||st.slice==='x'){const k=st.slice,at=model['s'+k]??(B[k][0]+B[k][1])/2;cl(k,at+st.cut/100*(B[k][1]-B[k][0])*.5,at+st.cut/100*(B[k][1]-B[k][0])*.5+0.2);yaw=k==='y'?0:-Math.PI/2;pitch=0}
    else if(st.slice==='top'){const h=B.z[1]-st.cut/100*(B.z[1]-B.z[0]);cl('z',B.z[0],h);yaw=0;pitch=Math.PI/2}
    else if(st.cut){cl('y',B.y[0]+st.cut/100*(B.y[1]-B.y[0]),B.y[1])}
    return{bs,yaw,pitch};
  }
  function draw(){
    const all=current();if(!all.length)return;
    const{bs,yaw,pitch}=clip(all);
    const W=cv.parentElement.clientWidth,H=Math.round(Math.min(Math.max(W*(model.h||.72),250),host.closest('#win')?Math.max(260,innerHeight*.56):480)),d=window.devicePixelRatio||1;
    if(!W)return;
    cv.width=W*d;cv.height=H*d;cv.style.height=H+'px';ctx.setTransform(d,0,0,d,0,0);
    faces=gridRender(bs,yaw,pitch);if(!faces.length)return;
    /* scale from the complete model so it does not jump while rotating or stepping */
    let ref=model.steps?model.steps.flatMap(s=>s[4]||[]):all;const R=bounds(ref);
    const cx=(R.x[0]+R.x[1])/2,cy_=(R.y[0]+R.y[1])/2,cz=(R.z[0]+R.z[1])/2;
    let rx=(R.x[1]-R.x[0]),ry=(R.y[1]-R.y[0]),rz=R.z[1]-R.z[0];
    let spanW,spanH,c=Math.cos(yaw),s=Math.sin(yaw);
    spanW=Math.abs(rx*c)+Math.abs(ry*s);spanH=rz*Math.cos(pitch)+(Math.abs(rx*s)+Math.abs(ry*c))*Math.sin(pitch);
    const sc=Math.min((W-36)/spanW,(H-36)/spanH);
    const mx=cx*c-cy_*s,my=-(cz*Math.cos(pitch)+(cx*s+cy_*c)*Math.sin(pitch));
    xf=p=>[(p[0]-mx)*sc+W/2,(p[1]-my)*sc+H/2];
    faces.forEach(f=>{f.s=f.q.map(xf);const xs=f.s.map(p=>p[0]),ys=f.s.map(p=>p[1]);f.bb=[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]});
    ctx.lineJoin='round';
    /* x-ray while animating: channels are drawn last so they show through everything */
    const order=st.anim&&model.chan?faces.filter(f=>!model.chan.includes(f.b.p)).concat(faces.filter(f=>model.chan.includes(f.b.p))):faces;
    for(const f of order){
      const col=st.anim&&model.chan&&model.chan.includes(f.b.p)&&f.b.m==='si'?'#7ea6f0':MAT[f.b.m][0],dim=st.sel&&st.sel!==f.b.p;
      ctx.globalAlpha=dim?.22:st.anim?(model.chan?(model.chan.includes(f.b.p)?.9:model.solid.includes(f.b.p)?.26:.14):model.solid.includes(f.b.p)?.55:(model.faint||.2)):1;ctx.fillStyle=shade(col,f.f);ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=.7;
      ctx.beginPath();f.s.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.fill();if(st.fast&&faces.length>1500)continue;if(!st.anim)ctx.stroke();
      if(st.anim)ctx.globalAlpha=.3;
      ctx.strokeStyle=f.b.n&&isFlow&&st.step?'#d6006c':'rgba(20,30,50,.55)';ctx.lineWidth=f.b.n&&isFlow&&st.step?1.6:.8;
      ctx.beginPath();for(let e=0;e<4;e++)if(f.E[e]){ctx.moveTo(...f.s[e]);ctx.lineTo(...f.s[(e+1)%4])}ctx.stroke();
    }
    ctx.globalAlpha=1;
    if(st.anim){const cp_=Math.cos(pitch),sp_=Math.sin(pitch);
      st.proj=p=>xf([p[0]*c-p[1]*s,-((p[2]+st.ex*(model.gap||0)*p[3])*cp_+(p[0]*s+p[1]*c)*sp_)]);
      st.base=st.base||document.createElement('canvas');st.base.width=cv.width;st.base.height=cv.height;st.base.getContext('2d').drawImage(cv,0,0);st.size=[W,H,d];particles();
    }else if(st.labels&&!st.fast)callouts(W,H);
  }
  function particles(){
    const[W,H,d]=st.size;ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);ctx.drawImage(st.base,0,0);ctx.setTransform(d,0,0,d,0,0);
    const g=model.gateAt,cyc=st.t%5.4,on=!g||cyc<3.8;
    const ax=g?(g[0]==='x'?0:1):0;
    for(const p of model.paths){
      const pts=p.pts.map(st.proj),len=[0];for(let i=1;i<pts.length;i++)len.push(len[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
      const L=len[len.length-1];if(L<2)continue;const n=Math.max(2,Math.round(L/34)),speed=p.k==='l'?120:p.k==='q'?38:62;
      for(let k=0;k<n;k++){const at=((k/n)*L+st.t*speed)%L;let i=1;while(i<pts.length-1&&len[i]<at)i++;const u=(at-len[i-1])/((len[i]-len[i-1])||1);
        if(!on){const a=p.pts[i-1][ax],b=p.pts[i][ax],w=a+(b-a)*u,forward=p.pts[p.pts.length-1][ax]>p.pts[0][ax];if(forward?w>g[1]:w<g[2])continue}
        const x=pts[i-1][0]+(pts[i][0]-pts[i-1][0])*u,y=pts[i-1][1]+(pts[i][1]-pts[i-1][1])*u,col=KIND[p.k][0];
        ctx.globalAlpha=.3;ctx.beginPath();ctx.arc(x,y,7,0,7);ctx.fillStyle=col;ctx.fill();ctx.globalAlpha=1;ctx.beginPath();ctx.arc(x,y,3.4,0,7);ctx.fill();ctx.lineWidth=1;ctx.strokeStyle='#fff';ctx.stroke();
      }
    }
    if(g){const label=on?L2txt('Gate ON: current flows','栅极开：电流导通'):L2txt('Gate OFF: blocked','栅极关：电流阻断');ctx.font='700 13px system-ui,sans-serif';ctx.textAlign='left';ctx.textBaseline='top';ctx.fillStyle=on?'#c2410c':'#6b7280';ctx.fillText(label,10,9)}
  }
  function loop(now){if(!st.anim||!st.vis||!host.isConnected){st.raf=0;return}st.t+=Math.min(.05,(now-(st.last||now))/1000);st.last=now;if(!st.fast&&st.size)particles();st.raf=requestAnimationFrame(loop)}
  function run(){if(st.anim&&st.vis&&!st.raf){st.last=0;st.raf=requestAnimationFrame(loop)}}
  function animUI(){const b=q('.anim');if(!b)return;b.innerHTML=st.anim?'⏸ '+L2('Show solid structure','看实体结构'):'▶ '+L2('Watch it work','看它运作');b.classList.toggle('on',!st.anim);
    q('.akey').innerHTML=st.anim?[...new Set(model.paths.map(p=>p.k))].map(k=>`<span><i style="background:${KIND[k][0]}"></i>${L2(KIND[k][1],KIND[k][2])}</span>`).join(''):''}
  function setAnim(v){if(v===st.anim)return;st.anim=v;if(v){st.keep={cut:st.cut,slice:st.slice,yaw:st.yaw};st.cut=0;st.slice='';if(model.animYaw)st.yaw=model.animYaw}else if(st.keep){st.cut=st.keep.cut;st.slice=st.keep.slice;if(model.animYaw)st.yaw=st.keep.yaw;st.keep=null}
    q('.cut').value=st.cut;q('.slice').value=st.slice;animUI();draw();run()}
  function leaveAnim(){st.auto=false;if(st.anim){st.anim=false;st.keep=null;animUI()}}
  function hit(x,y){for(let i=faces.length-1;i>=0;i--){const b=faces[i].bb;if(x>=b[0]&&x<=b[2]&&y>=b[1]&&y<=b[3]&&inPoly(x,y,faces[i].s))return faces[i].b.p}return null}
  function partIds(){return Object.keys(model.parts)}
  function callouts(W,H){
    const placed=[];
    partIds().forEach((pid,n)=>{
      const fs=faces.filter(f=>f.b.p===pid);if(!fs.length)return;
      const cand=fs.map(f=>{const[a,b,c,d]=f.s;const area=Math.abs((c[0]-a[0])*(d[1]-b[1])-(d[0]-b[0])*(c[1]-a[1]));return{x:(a[0]+c[0])/2,y:(a[1]+c[1])/2,area}}).sort((a,b)=>b.area-a.area);
      for(const k of cand.slice(0,40)){
        if(hit(k.x,k.y)!==pid||placed.some(p=>Math.hypot(p.x-k.x,p.y-k.y)<21))continue;
        placed.push(k);
        ctx.beginPath();ctx.arc(k.x,k.y,9.5,0,7);ctx.fillStyle=st.sel===pid?'#d6006c':'#111827';ctx.fill();ctx.lineWidth=1.8;ctx.strokeStyle='#fff';ctx.stroke();
        ctx.fillStyle='#fff';ctx.font='700 11px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(n+1,k.x,k.y+.5);break;
      }
    });
  }
  function partsBar(){
    const present=new Map();(isFlow?model.steps.flatMap(s=>s[4]||[]):model.boxes).forEach(b=>{if(b.p&&!present.has(b.p))present.set(b.p,b.m)});
    q('.parts').innerHTML=partIds().map((pid,n)=>`<button data-p="${pid}" class="${st.sel===pid?'on':''}"><b>${n+1}</b><i style="background:${MAT[present.get(pid)||'si'][0]}"></i><span>${L2(model.parts[pid][0],model.parts[pid][1])}</span></button>`).join('');
  }
  function info(){
    const el=q('.pinfo');
    if(!st.sel){el.innerHTML=L2('Tap a part of the drawing, or a name above, for its explanation.','点击图中的部件，或上方名称，查看解释。');return}
    const p=model.parts[st.sel];const b=(isFlow?model.steps.flatMap(s=>s[4]||[]):model.boxes).find(b=>b.p===st.sel);
    el.innerHTML=`<strong>${L2(p[0],p[1])}</strong>${L2(p[2]||'',p[3]||'')}<div style="color:var(--ink3);font-size:12.5px">${L2('Material: '+MAT[b.m][1],'材料：'+MAT[b.m][2])}</div>`;
  }
  function popup(y){
    const el=q('.partpop');if(y===undefined||!st.sel){el.style.display='none';return}
    el.innerHTML=q('.pinfo').innerHTML+'<button class="pclose" aria-label="Close 关闭">✕</button>';
    const low=y>cv.clientHeight/2;el.style.top=low?'8px':'auto';el.style.bottom=low?'auto':'8px';el.style.display='block';
  }
  function select(pid,y){st.sel=st.sel===pid?null:pid;partsBar();info();popup(y);draw()}
  function setStep(k,anim){
    st.step=(k+model.steps.length)%model.steps.length;
    const s=model.steps[st.step];
    q('.stepinfo').innerHTML=`<strong>${st.step+1}/${model.steps.length} · ${L2(s[0],s[1])}</strong>${L2(s[2],s[3])}`;
    host.querySelectorAll('.dots span').forEach((e,i)=>e.classList.toggle('done',i<=st.step));
    if(anim){const t0=performance.now();const tick=t=>{st.grow=Math.min(1,Math.max(.04,(t-t0)/550));draw();if(st.grow<1)requestAnimationFrame(tick)};requestAnimationFrame(tick)}else{st.grow=1;draw()}
  }
  function stop(){clearInterval(st.timer);st.timer=null;const p=q('.play');if(p)p.innerHTML='▶ '+L2('Play','播放')}
  host.addEventListener('click',e=>{
    const t=e.target.closest('button,span');if(!t)return;
    if(t.classList.contains('anim')){st.auto=false;setAnim(!st.anim)}
    else if(t.classList.contains('pclose'))select(st.sel);
    else if(t.dataset.p)select(t.dataset.p);
    else if(t.classList.contains('rl')){st.yaw-=.4;st.slice='';q('.slice').value='';draw()}
    else if(t.classList.contains('rr')){st.yaw+=.4;st.slice='';q('.slice').value='';draw()}
    else if(t.classList.contains('lab')){st.labels=!st.labels;t.classList.toggle('on',st.labels);draw()}
    else if(t.classList.contains('prev')){stop();setStep(st.step-1,true)}
    else if(t.classList.contains('next')){stop();setStep(st.step+1,true)}
    else if(t.classList.contains('play')){if(st.timer)stop();else{t.innerHTML='❚❚ '+L2('Pause','暂停');setStep(st.step+1,true);st.timer=setInterval(()=>{if(!host.isConnected)return stop();setStep(st.step+1,true)},2600)}}
    else if(t.parentElement.classList.contains('dots')){stop();setStep([...t.parentElement.children].indexOf(t),true)}
  });
  q('.cut').oninput=e=>{leaveAnim();st.cut=+e.target.value;draw()};
  if(model.gap)q('.ex').oninput=e=>{st.ex=e.target.value/100;draw()};
  q('.slice').onchange=e=>{leaveAnim();st.slice=e.target.value;draw()};
  function opts(){host.querySelectorAll('option[data-en]').forEach(o=>o.textContent=o.dataset[curLang()?'zh':'en'])}
  let drag=null,raf=0;
  cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,yaw:st.yaw,pitch:st.pitch,moved:false};cv.setPointerCapture(e.pointerId)});
  cv.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>6)drag.moved=true;if(drag.moved&&!st.slice){st.fast=true;st.yaw=drag.yaw+dx*.012;st.pitch=Math.min(1.35,Math.max(.05,drag.pitch+(e.pointerType==='mouse'?dy*.008:0)));if(!raf)raf=requestAnimationFrame(()=>{raf=0;draw()})}});
  cv.addEventListener('pointerup',e=>{if(drag&&!drag.moved){const r=cv.getBoundingClientRect(),y=e.clientY-r.top,p=hit(e.clientX-r.left,y);if(p)select(p,y);else if(st.sel)select(st.sel)}const was=st.fast;st.fast=false;drag=null;if(was)draw()});
  cv.addEventListener('pointercancel',()=>{const was=st.fast;st.fast=false;drag=null;if(was)draw()});
  partsBar();opts();
  if(isFlow)setStep(model.start??0,false);else draw();
  if(canAnim){animUI();new IntersectionObserver(es=>{st.vis=es[es.length-1].isIntersecting;if(st.vis&&st.auto){st.auto=false;setAnim(true)}run()},{threshold:.35}).observe(cv)}
  return{redraw(){opts();animUI();draw();run()},stop};
}
