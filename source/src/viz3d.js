W.viz3d=(fig,arg)=>{
  const [ids,titleEn,titleZh]=arg.split('~'),list=ids.split(',');
  const names={nmos:['NMOS','NMOS'],pmos:['PMOS','PMOS']};
  const title=L2(titleEn,titleZh||titleEn);let v=null,cur=list[0];
  const tabs=list.length>1?`<div class="ctrls tabs">${list.map(id=>`<button data-m="${id}">${L2(...(names[id]||[id,id]))}</button>`).join('')}</div>`:'';
  fig.innerHTML=(list.length>1?`<figcaption>${title}</figcaption>`:'')+tabs+'<div class="vh"></div><p class="hint">'+L2('Drag to rotate · tap parts for explanations · use the slicer for cross-sections. Schematic, not to scale.','拖动旋转 · 点击部件看解释 · 用剖切查看截面。示意图，非按比例。')+'</p>';
  const show=id=>{cur=id;if(v)v.stop();const old=fig.querySelector('.vh'),h=document.createElement('div');h.className='vh';old.replaceWith(h);v=Viewer(h,MODELS[id],list.length>1?'':title);fig.querySelectorAll('[data-m]').forEach(b=>b.classList.toggle('on',b.dataset.m===id))};
  fig.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>show(b.dataset.m));
  show(cur);return()=>v.redraw();
};
