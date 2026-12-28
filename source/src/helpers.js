const si=v=>{const u=[[1e9,'G'],[1e6,'M'],[1e3,'k'],[1,''],[1e-3,'m'],[1e-6,'µ'],[1e-9,'n'],[1e-12,'p']];const a=Math.abs(v);if(!a)return'0';for(const[k,p]of u)if(a>=k*.999)return +(v/k).toPrecision(3)+p;return v.toExponential(1)};
/* SVG charts, calculators and custom illustrations. W[name](figure, arg) returns an optional redraw() */
const W={};
const L2=(en,zh)=>en===zh?en:`<span class="en">${en}</span><span class="zh">${zh}</span>`;
const TX=(en,zh)=>curLang()?zh:en;
const CAT=['#257de0','#f47230','#00b894','#f2a600','#6a4ce2','#ec4647','#008a17'];
const fmt=v=>{if(!isFinite(v))return'–';const a=Math.abs(v);if(a===0)return'0';if(a>=1000)return Math.round(v).toLocaleString('en-US');if(a>=100)return v.toFixed(0);if(a>=10)return v.toFixed(1);if(a>=.1)return v.toFixed(2);return v.toExponential(1)};
function sliders(spec){return`<div class="ctrls">${spec.map(([id,en,zh,min,max,step,val,unit])=>`<label><span class="lb">${L2(en,zh)}</span><input type="range" data-k="${id}" min="${min}" max="${max}" step="${step}" value="${val}"><output data-o="${id}">${val}</output>${unit?`<small>${unit}</small>`:''}</label>`).join('')}</div>`}
function bind(fig,fn){const get=()=>{const v={};fig.querySelectorAll('[data-k]').forEach(e=>{v[e.dataset.k]=e.type==='range'?+e.value:e.value;const o=fig.querySelector(`[data-o="${e.dataset.k}"]`);if(o)o.textContent=e.value});return v};const run=()=>fn(get());fig.addEventListener('input',run);run();return run}
const stats=a=>a.map(([v,en,zh])=>`<div><b>${v}</b>${L2(en,zh)}</div>`).join('');
/* line chart with hover read-out and a data table */
function lineChart(host,o){
  const Wd=Math.max(300,Math.min(host.clientWidth||640,760)),H=Math.round(Math.max(230,Wd*.52)),m={l:52,r:14,t:12,b:42};
  const xs=o.series.flatMap(s=>s.pts.map(p=>p[0])),ys=o.series.flatMap(s=>s.pts.map(p=>p[1])).filter(v=>isFinite(v)&&(!o.ylog||v>0));
  const x0=Math.min(...xs);let x1=Math.max(...xs);if(!(x1>x0))x1=x0+1;
  let y0=o.y0??Math.min(...ys),y1=o.y1??Math.max(...ys);
  if(o.ylog){y0=Math.pow(10,Math.floor(Math.log10(y0)));y1=Math.pow(10,Math.ceil(Math.log10(y1)))}else if(o.y1==null)y1*=1.06;
  if(y1<=y0)y1=y0+1;
  const xf_=v=>o.xlog?Math.log10(v):v,X=v=>m.l+(xf_(v)-xf_(x0))/(xf_(x1)-xf_(x0))*(Wd-m.l-m.r),Y=v=>{const t=o.ylog?(Math.log10(Math.max(v,y0))-Math.log10(y0))/(Math.log10(y1)-Math.log10(y0)):(v-y0)/(y1-y0);return H-m.b-t*(H-m.t-m.b)};
  let g='';const yt=o.ylog?Array.from({length:Math.round(Math.log10(y1/y0))+1},(_,i)=>y0*10**i):Array.from({length:5},(_,i)=>y0+(y1-y0)*i/4);
  for(const v of yt)g+=`<line x1="${m.l}" x2="${Wd-m.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text class="mut" x="${m.l-6}" y="${Y(v)+4}" text-anchor="end" font-size="11">${o.ylog&&v<.01?'1e'+Math.round(Math.log10(v)):fmt(v)}</text>`;
  const xt=o.xlog?Array.from({length:Math.floor(Math.log10(x1)+1e-9)-Math.ceil(Math.log10(x0)-1e-9)+1},(_,i)=>10**(Math.ceil(Math.log10(x0)-1e-9)+i)):range(x0,x1,4);for(const v of xt){g+=`<text class="mut" x="${X(v)}" y="${H-m.b+16}" text-anchor="middle" font-size="11">${o.xlog?si(v):fmt(v)}</text>`}
  g+=`<text class="mut" x="${(m.l+Wd-m.r)/2}" y="${H-6}" text-anchor="middle" font-size="12">${TX(...o.xlabel)}</text><text class="mut" transform="translate(13 ${(H-m.b+m.t)/2}) rotate(-90)" text-anchor="middle" font-size="12">${TX(...o.ylabel)}</text>`;
  o.series.forEach((s,i)=>{g+=`<polyline fill="none" stroke="${s.color||CAT[i]}" stroke-width="2.2" ${s.dash?'stroke-dasharray="6 4"':''} points="${s.pts.filter(p=>isFinite(p[1])).map(p=>X(p[0]).toFixed(1)+','+Y(p[1]).toFixed(1)).join(' ')}"/>`});
  const tb=o.series[0].pts.filter((_,i,a)=>i%Math.ceil(a.length/8)===0||i===a.length-1).map(p=>`<tr><td>${o.xlog?si(p[0]):fmt(p[0])}</td>${o.series.map(s=>{const q=s.pts.reduce((a,b)=>Math.abs(b[0]-p[0])<Math.abs(a[0]-p[0])?b:a);return`<td>${fmt(q[1])}</td>`}).join('')}</tr>`).join('');
  host.innerHTML=`<div class="legend">${o.series.length>1?o.series.map((s,i)=>`<span><i style="background:${s.color||CAT[i]}"></i>${TX(...s.name)}</span>`).join(''):''}</div><div class="chartwrap"><svg viewBox="0 0 ${Wd} ${H}" width="${Wd}">${g}<line class="xh" y1="${m.t}" y2="${H-m.b}" stroke="var(--ink3)" stroke-dasharray="3 3" style="display:none"/></svg><div class="tip"></div></div><details class="data"><summary>${TX('Data table','数据表')}</summary><div class="tw"><table><tr><th>${TX(...o.xlabel)}</th>${o.series.map(s=>`<th>${TX(...s.name)}</th>`).join('')}</tr>${tb}</table></div></details>`;
  const svg=host.querySelector('svg'),tip=host.querySelector('.tip'),xh=host.querySelector('.xh');
  const move=e=>{const r=svg.getBoundingClientRect(),px=(e.clientX-r.left)*Wd/r.width,tx=xf_(x0)+(px-m.l)/(Wd-m.l-m.r)*(xf_(x1)-xf_(x0)),xv=o.xlog?10**tx:tx;if(xv<x0*(1-1e-9)||xv>x1*(1+1e-9)){tip.style.display='none';xh.style.display='none';return}
    const rows=o.series.map((s,i)=>{const q=s.pts.reduce((a,b)=>Math.abs(b[0]-xv)<Math.abs(a[0]-xv)?b:a);return`<span style="color:${s.color||CAT[i]}">■</span> ${TX(...s.name)}: <b>${fmt(q[1])}</b>`});
    tip.innerHTML=`${TX(...o.xlabel)}: <b>${o.xlog?si(xv):fmt(xv)}</b><br>`+rows.join('<br>');tip.style.display='block';xh.style.display='';xh.setAttribute('x1',px);xh.setAttribute('x2',px);
    const left=(e.clientX-r.left)+12;tip.style.left=Math.max(0,left+tip.offsetWidth>r.width?left-tip.offsetWidth-24:left)+'px';tip.style.top='8px'};
  svg.addEventListener('pointermove',move);svg.addEventListener('pointerdown',move);svg.addEventListener('pointerleave',()=>{tip.style.display='none';xh.style.display='none'});
}
const range=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n);
/* horizontal bars */
function bars(host,rows,unit,log){const max=Math.max(...rows.map(r=>r[1])),min=Math.min(...rows.map(r=>r[1]));
  host.innerHTML=rows.map(([name,v,c,note])=>{const w=log?(Math.log10(v/min)+.25)/(Math.log10(max/min)+.25)*100:v/max*100;return`<div style="margin:9px 4px" title="${v} ${unit}"><div style="display:flex;justify-content:space-between;gap:10px;font-size:13px"><span>${name}</span><b style="white-space:nowrap">${fmt(v)} ${unit}</b></div><div style="height:10px;background:var(--soft);border-radius:5px"><div style="height:10px;width:${Math.max(2,w)}%;background:${c||CAT[0]};border-radius:0 5px 5px 0"></div></div>${note?`<small style="color:var(--ink3)">${note}</small>`:''}</div>`}).join('')}