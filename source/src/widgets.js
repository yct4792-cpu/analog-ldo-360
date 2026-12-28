/* calculators and story animations */
const out=(f,k,v)=>{const o=f.querySelector(`[data-o="${k}"]`);if(o)o.textContent=v};
const logf=(a,b,n=90)=>Array.from({length:n+1},(_,i)=>a*Math.pow(b/a,i/n));
function widget(fig,title,spec,fn,extra,hint){fig.innerHTML=`<figcaption>${L2(...title)}</figcaption>${sliders(spec)}${extra||''}<div class="stats"></div><div class="plot"></div>${hint?`<p class="hint">${L2(...hint)}</p>`:''}`;
 const q=s=>fig.querySelector(s);let v;const run=()=>{if(v)fn(v,q('.plot'),q('.stats'),fig)};const get=bind(fig,x=>{v=x;run()});return run}
/* complex numbers as [re,im] */
const cm=(a,b)=>[a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0]],cd=(a,b)=>{const d=b[0]*b[0]+b[1]*b[1];return[(a[0]*b[0]+a[1]*b[1])/d,(a[1]*b[0]-a[0]*b[1])/d]},cabs=a=>Math.hypot(a[0],a[1]),cpar=(...z)=>cd([1,0],z.reduce((s,x)=>{const y=cd([1,0],x);return[s[0]+y[0],s[1]+y[1]]},[0,0]));
/* one PMOS LDO small-signal model, shared by the loop and PSRR plots */
function ldoModel(p){const w=f=>2*Math.PI*f,I=p.I,gmp=Math.min(I/(1.4*.026),Math.sqrt(2*2*I)),gds=.2*I,Vo=1.2,R1=100e3,R2=200e3,b0=R2/(R1+R2),gmea=200e-6;
 const zo=f=>{const s=w(f);return cpar([1/gds,0],[Vo/I,0],[R1+R2,0],[p.esr,-1/(s*p.co)])};
 const T=f=>{const s=w(f),a=cd([gmea*p.ro,0],cm([1,s*p.ro*p.cg],[1,f/2e7]));const cff=p.cff||0,b=cd(cm([b0,0],[1,s*R1*cff]),[1,s*R1*cff*b0]);return cm(cm(cm(b,a),[gmp,0]),zo(f))};
 return{T,zo,gmp,gds}}
function margins(T){let prev=0,ph=0,last=null,fu=0,pm=null;const g=[],p=[];for(const f of logf(10,1e8,420)){const t=T(f);let a=Math.atan2(t[1],t[0])*180/Math.PI;if(last!==null){let d=a-last;while(d>180)d-=360;while(d<-180)d+=360;ph+=d}else ph=a;last=a;const db=20*Math.log10(cabs(t));g.push([f,db]);p.push([f,ph]);if(pm===null&&db<=0&&prev>0){fu=f;pm=180+ph}prev=db}return{g,p,fu,pm,dc:g[0][1]}}
const verdict=pm=>pm===null?['no crossover','无穿越']:pm<10?['oscillates','振荡']:pm<35?['heavy ringing','严重振铃']:pm<55?['usable, some ringing','可用，略有振铃']:['well damped','阻尼良好'];
W.bode=fig=>widget(fig,['Loop-gain lab: PMOS LDO','环路增益实验台：PMOS LDO'],[['i','Load current (10^x A)','负载电流（10^x A）',-4,-0.7,.1,-1.3],['co','Output capacitor (10^x µF)','输出电容（10^x µF）',-2,1.3,.1,0],['esr','ESR (mΩ)','ESR（mΩ）',0,1500,10,200],['cg','Pass gate capacitance (pF)','功率管栅电容（pF）',1,100,1,20],['ro','Error-amp output resistance (kΩ)','误放输出电阻（kΩ）',20,1000,10,300],['cff','Feed-forward capacitor (pF)','前馈电容（pF）',0,100,1,0]],(v,plot,st,f)=>{
 const I=10**v.i,co=10**v.co*1e-6;out(f,'i',si(I)+'A');out(f,'co',si(co)+'F');
 const M=margins(ldoModel({I,co,esr:v.esr/1000+1e-4,cg:v.cg*1e-12,ro:v.ro*1e3,cff:v.cff*1e-12}).T);
 st.innerHTML=stats([[M.dc.toFixed(0)+' dB','DC loop gain','直流环路增益'],[M.fu?si(M.fu)+'Hz':'–','Unity-gain frequency','单位增益频率'],[M.pm===null?'–':M.pm.toFixed(0)+'°','Phase margin','相位裕度'],[TX(...verdict(M.pm)),'Verdict','结论']]);
 plot.innerHTML='<div></div><div></div>';
 lineChart(plot.children[0],{xlog:true,xlabel:['Frequency (Hz)','频率 (Hz)'],ylabel:['Gain (dB)','增益 (dB)'],y0:-60,series:[{name:['Loop gain','环路增益'],pts:M.g.map(([a,b])=>[a,Math.max(b,-60)])},{name:['0 dB','0 dB'],dash:1,color:'#8a93a3',pts:[[10,0],[1e8,0]]}]});
 lineChart(plot.children[1],{xlog:true,xlabel:['Frequency (Hz)','频率 (Hz)'],ylabel:['Phase (°)','相位 (°)'],series:[{name:['Phase','相位'],color:CAT[1],pts:M.p},{name:['−180° limit','−180° 界限'],dash:1,color:'#c62f2f',pts:[[10,-180],[1e8,-180]]}]})},'',['Simplified 3-pole model for learning. Try: lower the ESR, then raise it; drop the load to 0.1 mA.','教学用简化三极点模型。试试：把 ESR 调小再调大；把负载降到 0.1 mA。']);
W.psrrlab=fig=>widget(fig,['PSRR lab','PSRR 实验台'],[['i','Load current (mA)','负载电流（mA）',1,200,1,50],['co','Output capacitor (10^x µF)','输出电容（10^x µF）',-2,1.3,.1,0],['ro','Error-amp output resistance (kΩ): loop gain','误放输出电阻（kΩ）：决定环路增益',20,1000,10,100],['cg','Gate capacitance (pF): bandwidth','栅电容（pF）：决定带宽',1,100,1,10],['al','Gate follows VIN (%)','栅极跟随 VIN（%）',0,100,1,90]],(v,plot,st,f)=>{
 const co=10**v.co*1e-6;out(f,'co',si(co)+'F');const m=ldoModel({I:v.i/1000,co,esr:.1,cg:v.cg*1e-12,ro:v.ro*1e3});
 const g=v.al/100,open=fr=>cm([m.gmp*(1-g)+m.gds,0],m.zo(fr));
 const ps=fr=>{const t=m.T(fr);return -20*Math.log10(cabs(cd(open(fr),[1+t[0],t[1]])))};
 const fs=logf(10,1e8,200),a=fs.map(x=>[x,ps(x)]),b=fs.map(x=>[x,-20*Math.log10(cabs(open(x)))]);
 st.innerHTML=stats([[ps(1e3).toFixed(0)+' dB','PSRR at 1 kHz','1 kHz 处'],[ps(1e5).toFixed(0)+' dB','at 100 kHz','100 kHz 处'],[ps(1e6).toFixed(0)+' dB','at 1 MHz','1 MHz 处'],[Math.min(...a.map(p=>p[1])).toFixed(0)+' dB','worst point','最差点']]);
 lineChart(plot,{xlog:true,xlabel:['Frequency (Hz)','频率 (Hz)'],ylabel:['PSRR (dB, higher is better)','PSRR (dB，越高越好)'],series:[{name:['With the loop','闭环'],pts:a},{name:['Loop off (pass device and capacitor only)','无环路（只有功率管与电容）'],dash:1,color:CAT[1],pts:b}]})},'',['The gap between the two curves is the help the loop gives: 20·log|1+T|.','两条曲线的差就是环路的贡献：20·log|1+T|。']);
W.transient=fig=>widget(fig,['Load-step simulator','负载阶跃仿真器'],[['i2','Step to (mA)','阶跃到（mA）',10,200,5,100],['co','Output capacitor (10^x µF)','输出电容（10^x µF）',-1,1.3,.1,0],['esr','ESR (mΩ)','ESR（mΩ）',0,500,5,100],['gm','Error-amp gm (µS): bandwidth','误放 gm（µS）：带宽',20,600,10,200],['is','Gate drive current (µA): slew','栅驱动电流（µA）：压摆率',5,500,5,100],['tr','Load edge time (ns)','负载边沿时间（ns）',10,3000,10,100]],(v,plot,st,f)=>{
 const co=10**v.co*1e-6;out(f,'co',si(co)+'F');const k=2,Vt=1.2,I1=.005,I2=v.i2/1000,Cg=20e-12,Ro=20e3,gm=v.gm*1e-6,Is=v.is*1e-6,esr=v.esr/1000,dt=1e-9,T=40e-6,tr=v.tr*1e-9;
 let vsg=.4+Math.sqrt(I1/k),b=vsg,vc=Vt,pts=[],ipt=[],lpt=[],lo=Vt,hi=Vt;
 for(let n=0,t=0;t<T;n++,t+=dt){const IL=t<5e-6?I1:t<5e-6+tr?I1+(I2-I1)*(t-5e-6)/tr:t<22e-6?I2:t<22e-6+tr?I2-(I2-I1)*(t-22e-6)/tr:I1;
  const Ip=vsg>.4?Math.min(.6,k*(vsg-.4)**2):0,vo=vc+esr*(Ip-IL);vc+=(Ip-IL)*dt/co;
  const ie=Math.max(-Is,Math.min(Is,gm*(Vt-vo)+(b-vsg)/Ro));b+=(vsg-b)*dt/2e-6;vsg=Math.max(0,Math.min(1.5,vsg+ie*dt/Cg));
  if(t>4e-6){lo=Math.min(lo,vo);hi=Math.max(hi,vo)}if(n%100===0){pts.push([t*1e6,vo*1000]);ipt.push([t*1e6,Ip*1000]);lpt.push([t*1e6,IL*1000])}}
 st.innerHTML=stats([[((Vt-lo)*1000).toFixed(0)+' mV','Undershoot','下冲'],[((hi-Vt)*1000).toFixed(0)+' mV','Overshoot','过冲'],[si(co*(Vt-lo)/(I2-I1))+'s','ΔV·C/ΔI ≈ response time','≈ 响应时间']]);
 plot.innerHTML='<div></div><div></div>';
 lineChart(plot.children[0],{xlabel:['Time (µs)','时间 (µs)'],ylabel:['VOUT (mV)','VOUT (mV)'],series:[{name:['VOUT','输出电压'],pts}]});
 lineChart(plot.children[1],{xlabel:['Time (µs)','时间 (µs)'],ylabel:['Current (mA)','电流 (mA)'],series:[{name:['Load','负载'],color:CAT[1],pts:lpt},{name:['Pass device','功率管'],color:CAT[2],pts:ipt}]})},'',['A behavioural simulation run in your browser. The capacitor supplies the gap between the two current curves.','在浏览器里运行的行为级仿真。两条电流曲线之间的缺口由电容提供。']);
W.vcospec=fig=>widget(fig,['From VCO needs to LDO specs','从 VCO 需求推导 LDO 指标'],[['k','VCO supply pushing (MHz/V)','VCO 电源推频（MHz/V）',1,200,1,20],['l','VCO phase noise at 1 MHz (dBc/Hz)','VCO 在 1 MHz 处相噪（dBc/Hz）',-140,-100,1,-120],['m','Supply noise sits below it by (dB)','电源噪声须低于它（dB）',3,20,1,10],['vr','Supply ripple on LDO input (mVpp)','LDO 输入纹波（mVpp）',1,100,1,10],['fr','Ripple frequency (MHz)','纹波频率（MHz）',.1,10,.1,2],['sp','Spur limit (dBc)','杂散上限（dBc）',-100,-40,1,-70]],(v,plot,st)=>{
 const K=v.k*1e6,fc=2e5,L=f=>v.l-20*Math.log10(f/1e6)+10*Math.log10(1+fc/f)-10*Math.log10(1+fc/1e6),vn=f=>Math.SQRT2*f*10**((L(f)-v.m)/20)/K;
 const vmax=10**(v.sp/20)*2*v.fr*1e6/K,psrr=20*Math.log10(v.vr/2000/vmax);
 st.innerHTML=stats([[(vn(1e5)*1e9).toFixed(1)+' nV/√Hz','Max LDO noise at 100 kHz','100 kHz 处最大噪声'],[(vn(1e6)*1e9).toFixed(1)+' nV/√Hz','at 1 MHz','1 MHz 处'],[si(vmax)+'V','Max ripple at output (peak)','输出允许纹波（峰值）'],[Math.max(0,psrr).toFixed(0)+' dB','PSRR needed at ripple frequency','纹波频率处所需 PSRR']]);
 lineChart(plot,{xlog:true,ylog:true,xlabel:['Offset frequency (Hz)','频偏 (Hz)'],ylabel:['Allowed LDO noise (nV/√Hz)','允许的 LDO 噪声 (nV/√Hz)'],series:[{name:['Noise mask for the LDO','LDO 噪声模板'],pts:logf(1e3,1e7,100).map(f=>[f,vn(f)*1e9])}]})},'',['v_n,max = √2·f·10^((L−margin)/20) / K. PSRR = ripple in ÷ ripple allowed out.','v_n,max = √2·f·10^((L−余量)/20) / K。PSRR = 输入纹波 ÷ 允许输出纹波。']);
W.noiseout=fig=>widget(fig,['LDO output noise builder','LDO 输出噪声构成'],[['vr','Reference noise at 1 kHz (nV/√Hz)','基准 1 kHz 噪声（nV/√Hz）',20,1000,10,300],['rc','Reference filter corner (10^x Hz)','基准滤波转折（10^x Hz）',0,6,.1,3],['ea','Error-amp input noise floor (nV/√Hz)','误放输入噪声底（nV/√Hz）',2,100,1,15],['g','Gain VOUT/VREF','增益 VOUT/VREF',1,5,.1,2],['bw','Loop bandwidth (10^x Hz)','环路带宽（10^x Hz）',4,7,.1,5.7]],(v,plot,st,f)=>{
 const rc=10**v.rc,bw=10**v.bw;out(f,'rc',si(rc)+'Hz');out(f,'bw',si(bw)+'Hz');
 const ref=x=>v.vr*Math.sqrt(1+100/x)/Math.sqrt(1.1)/Math.sqrt(1+(x/rc)**2),ea=x=>v.ea*Math.sqrt(1+1e4/x),roll=x=>1/Math.sqrt(1+(x/bw)**2);
 const fs=logf(10,1e7,160),A=fs.map(x=>[x,v.g*ref(x)*roll(x)]),B=fs.map(x=>[x,v.g*ea(x)*roll(x)]),C=fs.map((x,i)=>[x,Math.hypot(A[i][1],B[i][1])]);
 let s=0,p=null;for(const x of logf(10,1e5,400)){const y=(v.g*Math.hypot(ref(x),ea(x))*roll(x))**2;if(p)s+=(y+p[1])/2*(x-p[0]);p=[x,y]}
 st.innerHTML=stats([[(Math.sqrt(s)/1000).toFixed(1)+' µVrms','Integrated 10 Hz–100 kHz','积分噪声 10 Hz–100 kHz']]);
 lineChart(plot,{xlog:true,ylog:true,xlabel:['Frequency (Hz)','频率 (Hz)'],ylabel:['nV/√Hz','nV/√Hz'],series:[{name:['Total','总噪声'],pts:C},{name:['From reference','来自基准'],dash:1,color:CAT[1],pts:A},{name:['From error amp','来自误放'],dash:1,color:CAT[2],pts:B}]})});
W.mosiv=fig=>widget(fig,['MOSFET output curves (square law)','MOS 管输出特性（平方律）'],[['vth','Threshold Vth (V)','阈值 Vth（V）',.2,.7,.01,.4],['k','µCox·W/L (mA/V²)','µCox·W/L（mA/V²）',1,50,1,10],['lam','Channel-length modulation λ (1/V)','沟道长度调制 λ（1/V）',0,.4,.01,.1]],(v,plot,st)=>{
 const series=[.6,.8,1,1.2].map((vg,i)=>{const ov=Math.max(0,vg-v.vth);return{name:['VGS = '+vg+' V','VGS = '+vg+' V'],color:CAT[i],pts:range(0,1.5,60).map(d=>[d,d<ov?v.k*(ov-d/2)*d*(1+v.lam*d):v.k/2*ov*ov*(1+v.lam*d)])}});
 st.innerHTML=stats([[(v.k*Math.max(0,1-v.vth)).toFixed(1)+' mS','gm at VGS = 1 V','VGS = 1 V 时 gm'],[v.lam?si(1/(v.lam*v.k/2*Math.max(.01,1-v.vth)**2*1e-3))+'Ω':'∞','ro at VGS = 1 V','VGS = 1 V 时 ro']]);
 lineChart(plot,{xlabel:['VDS (V)','VDS (V)'],ylabel:['ID (mA)','ID (mA)'],series})});
W.gmid=fig=>widget(fig,['gm/ID against inversion level','gm/ID 与反型程度'],[['ic','Inversion coefficient (10^x)','反型系数 IC（10^x）',-2,2,.1,0]],(v,plot,st,f)=>{
 const ic=10**v.ic,n=1.3,U=.0259,g=x=>2/(1+Math.sqrt(1+4*x))/(n*U),ft=x=>(Math.sqrt(1+4*x)-1)/2;out(f,'ic',si(ic));
 st.innerHTML=stats([[g(ic).toFixed(1)+' 1/V','gm/ID','gm/ID'],[ic<.1?TX('weak','弱反型'):ic<10?TX('moderate','中等反型'):TX('strong','强反型'),'Region','区域'],[(ft(ic)/ft(100)*100).toFixed(1)+' %','Speed vs IC = 100','相对速度（IC=100）']]);
 lineChart(plot,{xlog:true,xlabel:['Inversion coefficient IC','反型系数 IC'],ylabel:['gm/ID (1/V) and speed (%)','gm/ID (1/V) 与速度 (%)'],series:[{name:['gm/ID (efficiency)','gm/ID（效率）'],pts:logf(.01,100).map(x=>[x,g(x)])},{name:['Speed (% of max shown)','速度（%）'],color:CAT[1],pts:logf(.01,100).map(x=>[x,ft(x)/ft(100)*100])},{name:['Chosen point','当前点'],dash:1,color:'#8a93a3',pts:[[ic,0],[ic,100]]}]})});
W.gain=fig=>widget(fig,['Intrinsic gain gm·ro','本征增益 gm·ro'],[['va','Early voltage per µm (V/µm)','单位长度厄利电压（V/µm）',3,30,1,10]],(v,plot)=>{
 lineChart(plot,{xlabel:['Channel length L (µm)','沟长 L (µm)'],ylabel:['gm·ro (dB)','gm·ro (dB)'],series:[8,15,22].map((g,i)=>({name:['gm/ID = '+g,'gm/ID = '+g],color:CAT[i],pts:range(.05,1,50).map(L=>[L,20*Math.log10(g*v.va*L)])}))})});
W.pelgrom=fig=>widget(fig,['Mismatch lab: offset of the input pair','失配实验台：输入对管失调'],[['a','AVT (mV·µm)','AVT（mV·µm）',1,10,.5,4],['w','Width W (µm)','宽 W（µm）',1,200,1,10],['l','Length L (µm)','长 L（µm）',.1,4,.1,.5],['g','Gain VOUT/VREF','增益 VOUT/VREF',1,5,.1,2]],(v,plot,st)=>{
 const s=v.a/Math.sqrt(v.w*v.l),so=s*v.g,r=rng(12345),bins=Array(31).fill(0),lim=Math.max(1,so*4);
 for(let i=0;i<3000;i++){const z=Math.sqrt(-2*Math.log(r()+1e-9))*Math.cos(6.2832*r()),x=z*so,k=Math.round((x+lim)/(2*lim)*30);if(k>=0&&k<31)bins[k]++}
 st.innerHTML=stats([[s.toFixed(2)+' mV','σ input offset','输入失调 σ'],[so.toFixed(2)+' mV','σ at VOUT','输出端 σ'],['±'+(3*so).toFixed(1)+' mV','3σ output error','3σ 输出误差'],[(v.w*v.l).toFixed(1)+' µm²','Gate area','栅面积']]);
 lineChart(plot,{xlabel:['Output error (mV)','输出误差 (mV)'],ylabel:['Samples out of 3000','样本数（共 3000）'],series:[{name:['Monte Carlo','蒙特卡洛'],pts:bins.map((c,i)=>[-lim+i*lim/15,c])}]})},'',['Four times the area halves the offset.','面积变四倍，失调减半。']);
W.mosnoise=fig=>widget(fig,['MOSFET input noise','MOS 管输入噪声'],[['gm','gm (µS)','gm（µS）',10,2000,10,200],['kf','Flicker coefficient (relative)','闪烁噪声系数（相对）',1,100,1,20],['wl','Gate area W·L (µm²)','栅面积 W·L（µm²）',1,500,1,20]],(v,plot,st)=>{
 const th=Math.sqrt(4*1.38e-23*300*(2/3)/(v.gm*1e-6))*1e9,fl=f=>Math.sqrt(v.kf*1e-10/(v.wl*f))*1e9,fc=(fl(1)/th)**2;
 st.innerHTML=stats([[th.toFixed(1)+' nV/√Hz','Thermal floor','热噪声底'],[si(fc)+'Hz','1/f corner','1/f 转折频率']]);
 lineChart(plot,{xlog:true,ylog:true,xlabel:['Frequency (Hz)','频率 (Hz)'],ylabel:['nV/√Hz','nV/√Hz'],series:[{name:['Total','总和'],pts:logf(1,1e7).map(f=>[f,Math.hypot(th,fl(f))])},{name:['Thermal','热噪声'],dash:1,color:CAT[1],pts:logf(1,1e7).map(f=>[f,th])},{name:['Flicker','闪烁噪声'],dash:1,color:CAT[2],pts:logf(1,1e7).map(f=>[f,fl(f)])}]})});
W.mirrorv=fig=>widget(fig,['Which mirror holds its current?','哪种电流镜电流更稳？'],[['ov','Overdrive Vov (V)','过驱动 Vov（V）',.05,.35,.01,.15],['lam','λ (1/V)','λ（1/V）',.02,.4,.01,.15]],(v,plot,st)=>{
 const vth=.4,sat=(x,m)=>x>=m?1:Math.max(0,(x/m)*(2-x/m)),V1=vth+v.ov;
 const mk=(min,lam)=>range(0,1.8,90).map(x=>[x,10*sat(x,min)*(1+lam*(x-V1))]);
 st.innerHTML=stats([[v.ov.toFixed(2)+' V','Simple: minimum VOUT','简单镜最低电压'],[(vth+2*v.ov).toFixed(2)+' V','Cascode','共源共栅'],[(2*v.ov).toFixed(2)+' V','Wide-swing','宽摆幅']]);
 lineChart(plot,{xlabel:['VOUT (V)','VOUT (V)'],ylabel:['IOUT (µA)','IOUT (µA)'],series:[{name:['Simple','简单'],pts:mk(v.ov,v.lam)},{name:['Cascode','共源共栅'],color:CAT[1],pts:mk(vth+2*v.ov,v.lam/40)},{name:['Wide-swing','宽摆幅'],color:CAT[2],dash:1,pts:mk(2*v.ov,v.lam/40)}]})});
W.dp=fig=>widget(fig,['Current steering in a differential pair','差分对的电流分配'],[['ov','Overdrive at balance (mV)','平衡时过驱动（mV）',30,300,5,100],['it','Tail current (µA)','尾电流（µA）',2,100,1,20]],(v,plot,st)=>{
 const f=d=>{const x=Math.max(-Math.SQRT2,Math.min(Math.SQRT2,d/v.ov));return v.it*(.5+.5*x*Math.sqrt(1-x*x/4))};
 st.innerHTML=stats([[(v.it/v.ov*1000).toFixed(0)+' µS','gm = IT/Vov','gm = IT/Vov'],['±'+(v.ov*1.41).toFixed(0)+' mV','Fully switched at','完全切换点']]);
 lineChart(plot,{xlabel:['V+ − V− (mV)','V+ − V− (mV)'],ylabel:['Current (µA)','电流 (µA)'],series:[{name:['I1','I1'],pts:range(-450,450,90).map(d=>[d,f(d)])},{name:['I2','I2'],color:CAT[1],pts:range(-450,450,90).map(d=>[d,v.it-f(d)])}]})});
W.bgr=fig=>widget(fig,['Tune a bandgap','调一个带隙基准'],[['k','PTAT weight K','PTAT 权重 K',14,32,.1,23.4]],(v,plot,st)=>{
 const T0=300,U=T=>8.617e-5*T,vbe=T=>1.2-(1.2-.65)*T/T0-2.3*U(T)*Math.log(T/T0),pt=T=>v.k*U(T),ts=range(-40,125,60),ref=ts.map(t=>[t,vbe(t+273.15)+pt(t+273.15)]),ys=ref.map(p=>p[1]),mid=vbe(T0)+pt(T0),tc=(Math.max(...ys)-Math.min(...ys))/mid/165*1e6;
 st.innerHTML=stats([[mid.toFixed(3)+' V','VREF at 27 °C','27 °C 时 VREF'],[tc.toFixed(0)+' ppm/°C','Box temperature coefficient','盒式温度系数'],[tc<40?TX('near flat','接近平坦'):ys[ys.length-1]>ys[0]?TX('too much PTAT','PTAT 过多'):TX('too little PTAT','PTAT 不足'),'Verdict','结论']]);
 plot.innerHTML='<div></div><div></div>';
 lineChart(plot.children[0],{xlabel:['Temperature (°C)','温度 (°C)'],ylabel:['VREF (V)','VREF (V)'],y0:mid-.03,y1:mid+.03,series:[{name:['VREF','VREF'],pts:ref}]});
 lineChart(plot.children[1],{xlabel:['Temperature (°C)','温度 (°C)'],ylabel:['Volts','电压 (V)'],y0:0,series:[{name:['VBE (CTAT)','VBE（负温度系数）'],color:CAT[1],pts:ts.map(t=>[t,vbe(t+273.15)])},{name:['K·VT (PTAT)','K·VT（正温度系数）'],color:CAT[2],pts:ts.map(t=>[t,pt(t+273.15)])},{name:['Sum','相加'],pts:ref}]})});
W.divider=fig=>widget(fig,['Feedback divider calculator','反馈分压计算器'],[['vr','VREF (V)','VREF（V）',.4,1.25,.05,.6],['vo','VOUT target (V)','目标 VOUT（V）',.6,5,.05,1.8],['i','Divider current (µA)','分压电流（µA）',.1,50,.1,5],['tol','Resistor matching (%)','电阻匹配（%）',0,2,.05,.5]],(v,plot,st)=>{
 const vo=Math.max(v.vo,v.vr),R2=v.vr/(v.i*1e-6),R1=R2*(vo/v.vr-1),err=(1-v.vr/vo)*v.tol*Math.SQRT2;
 st.innerHTML=stats([[si(R1)+'Ω','R1 (top)','R1（上）'],[si(R2)+'Ω','R2 (bottom)','R2（下）'],['±'+err.toFixed(2)+' %','Worst VOUT error from resistors','电阻引起的最大误差'],[si(1/(2*Math.PI*(R1*R2/(R1+R2||1))*2e-12))+'Hz','FB pole with 2 pF','2 pF 时 FB 极点']]);plot.innerHTML=''});
W.dropout=fig=>widget(fig,['Dropout and pass-device size','压差与功率管尺寸'],[['w','Total width W (mm)','总宽 W（mm）',1,60,1,10],['l','Length L (µm)','长度 L（µm）',.1,.6,.01,.18],['vin','VIN (V)','VIN（V）',1,3.6,.05,1.8],['rm','Metal + bond resistance (mΩ)','金属＋键合电阻（mΩ）',0,500,10,80]],(v,plot,st)=>{
 const vsg=v.vin,ov=Math.max(.05,vsg-.45),R=w=>1/(80e-6*(w*1000/v.l)*ov)+v.rm/1000;
 st.innerHTML=stats([[(R(v.w)*1000).toFixed(0)+' mΩ','On-resistance','导通电阻'],[(R(v.w)*100).toFixed(0)+' mV','Dropout at 100 mA','100 mA 压差'],[(R(v.w)*500).toFixed(0)+' mV','at 500 mA','500 mA 压差'],[(v.w*v.l*1000*3.5*1e-6*1000).toFixed(2)+' mm²','Rough array area','阵列面积粗估']]);
 lineChart(plot,{xlabel:['Load current (mA)','负载电流 (mA)'],ylabel:['Dropout (mV)','压差 (mV)'],series:[{name:['Your size','当前尺寸'],pts:range(0,500,50).map(i=>[i,i*R(v.w)])},{name:['Half the width','宽度减半'],dash:1,color:CAT[1],pts:range(0,500,50).map(i=>[i,i*R(v.w/2)])},{name:['Double the width','宽度加倍'],dash:1,color:CAT[2],pts:range(0,500,50).map(i=>[i,i*R(v.w*2)])}]})},'',['Illustrative process: µpCox = 80 µA/V², |Vth| = 0.45 V, gate driven to ground.','示例工艺：µpCox = 80 µA/V²，|Vth| = 0.45 V，栅极拉到地。']);
W.capz=fig=>widget(fig,['A real capacitor against frequency','实际电容的阻抗'],[['c','Capacitance (µF)','电容（µF）',.1,22,.1,1],['esr','ESR (mΩ)','ESR（mΩ）',2,500,1,10],['esl','ESL incl. layout (nH)','ESL（含走线，nH）',.2,5,.1,.8],['bias','Capacitance lost to DC bias (%)','直流偏压损失（%）',0,80,5,30]],(v,plot,st)=>{
 const C=v.c*1e-6*(1-v.bias/100),L=v.esl*1e-9,R=v.esr/1000,f0=1/(2*Math.PI*Math.sqrt(L*C));
 st.innerHTML=stats([[si(C)+'F','Effective capacitance','有效电容'],[si(f0)+'Hz','Self-resonance','自谐振频率'],[si(1/(2*Math.PI*R*C))+'Hz','ESR zero','ESR 零点']]);
 lineChart(plot,{xlog:true,ylog:true,xlabel:['Frequency (Hz)','频率 (Hz)'],ylabel:['|Z| (Ω)','|Z| (Ω)'],series:[{name:['Real capacitor','实际电容'],pts:logf(1e3,1e8,160).map(f=>{const w=2*Math.PI*f;return[f,Math.hypot(R,w*L-1/(w*C))]})},{name:['Ideal capacitor','理想电容'],dash:1,color:CAT[1],pts:logf(1e3,1e8,160).map(f=>[f,1/(2*Math.PI*f*v.c*1e-6)])}]})});
W.miller=fig=>widget(fig,['Pole splitting','极点分裂'],[['cc','Miller capacitor Cc (pF)','密勒电容 Cc（pF）',.1,20,.1,2],['gm2','Second-stage gm (mS)','第二级 gm（mS）',.1,10,.1,1],['rz','Nulling resistor Rz (kΩ)','调零电阻 Rz（kΩ）',0,5,.1,0]],(v,plot,st)=>{
 const R1=500e3,R2=20e3,C1=.5e-12,CL=10e-12,g=v.gm2*1e-3,P=cc=>{const p1=1/(2*Math.PI*(R1*(C1+cc*(1+g*R2))+R2*(CL+cc))),p2=1/(4*Math.PI*Math.PI*R1*R2*(C1*CL+cc*(C1+CL))*p1);return[p1,p2]},cc=v.cc*1e-12,[p1,p2]=P(cc),d=1/g-v.rz*1e3;
 st.innerHTML=stats([[si(p1)+'Hz','Dominant pole','主极点'],[si(p2)+'Hz','Second pole','第二极点'],[Math.abs(d)<20?'∞':si(1/(2*Math.PI*cc*Math.abs(d)))+'Hz',d>0?'Right-half-plane zero':'Left-half-plane zero',d>0?'右半平面零点':'左半平面零点']]);
 lineChart(plot,{ylog:true,xlabel:['Cc (pF)','Cc (pF)'],ylabel:['Pole frequency (Hz)','极点频率 (Hz)'],series:[{name:['Dominant pole','主极点'],pts:range(.05,20,100).map(c=>[c,P(c*1e-12)[0]])},{name:['Second pole','第二极点'],color:CAT[1],pts:range(.05,20,100).map(c=>[c,P(c*1e-12)[1]])}]})});
W.pmstep=fig=>widget(fig,['What phase margin looks like in time','相位裕度在时域长什么样'],[['pm','Phase margin (°)','相位裕度（°）',5,90,1,45]],(v,plot,st)=>{
 const z=Math.min(.999,Math.max(.02,v.pm/100)),wd=Math.sqrt(1-z*z),y=t=>1-Math.exp(-z*t)*(Math.cos(wd*t)+z/wd*Math.sin(wd*t));
 st.innerHTML=stats([[(Math.exp(-Math.PI*z/wd)*100).toFixed(0)+' %','Overshoot','过冲'],[z.toFixed(2),'Damping ζ ≈ PM/100','阻尼 ζ ≈ PM/100']]);
 lineChart(plot,{xlabel:['Time (×1/ωn)','时间 (×1/ωn)'],ylabel:['Output','输出'],y0:0,y1:2,series:[{name:['Step response','阶跃响应'],pts:range(0,25,200).map(t=>[t,y(t)])}]})});
W.eff=fig=>widget(fig,['Efficiency and junction temperature','效率与结温'],[['vin','VIN (V)','VIN（V）',1,12,.1,3.3],['vo','VOUT (V)','VOUT（V）',.6,5,.1,1.8],['i','Load (mA)','负载（mA）',1,1000,1,200],['iq','Quiescent current (µA)','静态电流（µA）',1,1000,1,50],['th','θJA (°C/W)','θJA（°C/W）',20,300,5,100],['ta','Ambient (°C)','环境温度（°C）',-40,105,5,40]],(v,plot,st)=>{
 const vo=Math.min(v.vo,v.vin),P=(v.vin-vo)*v.i/1000+v.vin*v.iq*1e-6,e=vo*v.i/(v.vin*(v.i+v.iq/1000))*100,Tj=v.ta+P*v.th,max=Math.min(1,Math.max(0,(125-v.ta)/v.th)/Math.max(.01,v.vin-vo))*1000;
 st.innerHTML=stats([[e.toFixed(1)+' %','Efficiency','效率'],[P.toFixed(3)+' W','Heat in the chip','芯片发热'],[Tj.toFixed(0)+' °C','Junction temperature','结温'],[max.toFixed(0)+' mA','Max load for Tj ≤ 125 °C (to 1 A)','Tj ≤ 125 °C 最大负载（上限 1 A）']]);plot.innerHTML=Tj>125?`<div class="note">${L2('Too hot: lower VIN, add copper, or use a switching regulator first.','太热：降低 VIN、加铜皮，或先用开关电源降压。')}</div>`:''});
W.inrush=fig=>widget(fig,['Inrush current at start-up','启动浪涌电流'],[['co','CO (µF)','CO（µF）',.1,100,.1,10],['vo','VOUT (V)','VOUT（V）',.6,5,.1,1.8],['t','Soft-start time (µs)','软启动时间（µs）',1,2000,1,100]],(v,plot,st)=>{
 const I=v.co*v.vo/v.t*1000;st.innerHTML=stats([[si(I/1000)+'A','Charging current CO·V/t','充电电流 CO·V/t']]);
 lineChart(plot,{xlabel:['Time (µs)','时间 (µs)'],ylabel:['VOUT (V)','VOUT (V)'],series:[{name:['Ramp','斜坡'],pts:[[0,0],[v.t,v.vo],[v.t*1.6,v.vo]]}]})});
W.foldback=fig=>widget(fig,['Current limit and foldback','限流与折返限流'],[['lim','Current limit (mA)','限流值（mA）',100,800,10,400],['sc','Short-circuit current (mA)','短路电流（mA）',20,800,10,120],['vin','VIN (V)','VIN（V）',1.5,6,.1,3.3]],(v,plot,st)=>{
 const vo=1.8,sc=Math.min(v.sc,v.lim);
 st.innerHTML=stats([[(v.vin*v.lim/1000).toFixed(2)+' W','Short-circuit heat, flat limit','短路发热（恒流限）'],[(v.vin*sc/1000).toFixed(2)+' W','with foldback','折返限流']]);
 lineChart(plot,{xlabel:['Output current (mA)','输出电流 (mA)'],ylabel:['VOUT (V)','VOUT (V)'],series:[{name:['Constant limit','恒流限'],dash:1,color:CAT[1],pts:[[0,vo],[v.lim,vo],[v.lim,0]]},{name:['Foldback','折返'],pts:[[0,vo],[v.lim,vo],[sc,0]]}]})},'',['Foldback can fail to start up into a constant-current load: keep the foldback curve above the load line.','恒流负载下折返限流可能启动不起来：折返曲线须高于负载线。']);
W.dldosim=fig=>widget(fig,['Digital LDO: limit-cycle ripple','数字 LDO：极限环纹波'],[['fc','Clock (MHz)','时钟（MHz）',1,200,1,100],['u','Current per switch (mA)','每个开关电流（mA）',.2,5,.1,1],['c','Output capacitor (nF)','输出电容（nF）',1,100,1,40]],(v,plot,st)=>{
 const dt=2e-9,T=20e-6,per=1/(v.fc*1e6),C=v.c*1e-9;let n=10,vo=.8,next=0,pts=[],lo=9,hi=0;
 for(let t=0,k=0;t<T;t+=dt,k++){const IL=t<6e-6?.01:t<14e-6?.05:.01;if(t>=next){next+=per;n=Math.max(0,Math.min(128,n+(vo<.8?1:-1)))}const I=n*v.u/1000*Math.max(0,Math.min(1,(1-vo)/.2));vo+=(I-IL)*dt/C;vo=Math.max(0,Math.min(1,vo));if(t>3e-6&&t<6e-6){lo=Math.min(lo,vo);hi=Math.max(hi,vo)}if(k%20===0)pts.push([t*1e6,vo*1000])}
 st.innerHTML=stats([[((hi-lo)*1000).toFixed(0)+' mV','Steady ripple','稳态纹波'],[(.04/(v.u/1000)/v.fc).toFixed(1)+' µs','Time to add 40 mA','增加 40 mA 所需时间']]);
 lineChart(plot,{xlabel:['Time (µs)','时间 (µs)'],ylabel:['VOUT (mV)','VOUT (mV)'],series:[{name:['VOUT','VOUT'],pts}]})},'',['Load steps 10 → 50 → 10 mA. A fast clock cuts droop but costs power.','负载 10 → 50 → 10 mA。时钟快则跌落小，但更耗电。']);
/* ---------- story animations ---------- */
W.tank=fig=>stage(fig,{title:['An LDO is an automatic valve','LDO 就是一个自动阀门'],h:w=>Math.min(300,Math.max(230,w*.55)),draw:(c,W,H,t)=>{
 const load=(t%10)<5?.35:.9,ripple=Math.sin(t*5)*.06,lvl=.62-.05*Math.exp(-((t%5))*3)*((t%10)>=5?1:-1),open=load*.9+.05-ripple*.5;
 const sx=W*.08,tw=W*.26,tx=W*.56;
 rect(c,sx,30+ripple*120,tw,70-ripple*120,'#5b9be8',6);text(c,TX('VIN (moves)','VIN（波动）'),sx+tw/2,22,'#4a5362');
 rect(c,sx+tw,86,tx-sx-tw,14,'#c8d3e6');const vx=(sx+tw+tx)/2;rect(c,vx-9,70,18,46,'#e4572e',4);c.save();c.translate(vx,93);c.rotate(open*1.4);rect(c,-3,-20,6,40,'#fff',2);c.restore();text(c,TX('valve = pass FET','阀门＝功率管'),vx,132,'#e4572e',12);
 const top=80,bot=H-40,y=bot-(bot-top)*lvl;c.strokeStyle='#8a93a3';c.lineWidth=2;c.strokeRect(tx,top,tw,bot-top);rect(c,tx+2,y,tw-4,bot-y-2,'#2fa37c');
 c.setLineDash([6,4]);c.strokeStyle='#d6006c';c.beginPath();c.moveTo(tx-8,bot-(bot-top)*.62);c.lineTo(tx+tw+8,bot-(bot-top)*.62);c.stroke();c.setLineDash([]);text(c,'VREF',tx+tw+4,bot-(bot-top)*.62-6,'#d6006c',12,'right');
 text(c,TX('VOUT (held)','VOUT（保持）'),tx+tw/2,top-8,'#087f5b');
 for(let i=0;i<8;i++){const p=(t*load*1.5+i/8)%1;dot(c,tx+tw+4+p*(W-tx-tw-12),bot-10,3.5,'#2fa37c')}text(c,TX('load','负载')+(load>.5?' ↑↑':' ↓'),W-30,bot-20,'#087f5b',12);
 for(let i=0;i<8;i++){const p=(t*open+i/8)%1;dot(c,sx+tw+p*(tx-sx-tw),93,2.8,'#257de0')}
 return load>.5?['Load draws more: the level dips a little, the valve opens wider to restore it.','负载抽得多：液位略降，阀门开大把它补回来。']:['Load draws less: the valve closes down. VIN can bob around, VOUT stays put.','负载抽得少：阀门关小。VIN 上下晃动，VOUT 保持不变。']}});
W.loopfix=fig=>stage(fig,{title:['Feedback: one trip round the loop','反馈：绕环一圈'],h:w=>270,draw:(c,W,H,t)=>{
 const p=(t%8)/2,step=Math.floor(p),f=p-step;const nodes=[[W*.5,45,TX('Load grabs current','负载突然取电')],[W*.82,130,TX('VOUT sags','VOUT 下跌')],[W*.5,220,TX('Error amp sees it','误放发现误差')],[W*.18,130,TX('Gate pulled down, FET opens','栅压拉低，功率管开大')]];
 c.strokeStyle='#c3cad6';c.lineWidth=3;c.beginPath();c.ellipse(W*.5,132,W*.32,88,0,0,7);c.stroke();
 const a=-Math.PI/2+p*Math.PI/2;dot(c,W*.5+W*.32*Math.cos(a),132+88*Math.sin(a),9,'#ff7a00');
 nodes.forEach(([x,y,s],i)=>{const bw=Math.min(150,W*.36);rect(c,Math.max(4,Math.min(W-bw-4,x-bw/2)),y-17,bw,34,i===step?'#1f5fd0':'#eef1f7',9);text(c,s,Math.max(4,Math.min(W-bw-4,x-bw/2))+bw/2,y+4,i===step?'#fff':'#14181f',Math.min(12,W/32))});
 return[['1. The load steps up. For a moment only the capacitor supplies it.','2. VOUT falls, and the divider passes that drop to FB.','3. FB is now below VREF: the error amplifier output moves.','4. The pass device conducts more and VOUT recovers. The time for this trip is the loop response.'],['1. 负载突增，这一瞬间只有电容供电。','2. VOUT 下跌，分压器把跌落传给 FB。','3. FB 低于 VREF：误差放大器输出改变。','4. 功率管导通更强，VOUT 恢复。绕这一圈的时间就是环路响应时间。']].map(a=>a[step])}});
W.ripple=fig=>stage(fig,{title:['PSRR: ripple in, ripple out','PSRR：纹波进，纹波出'],modes:[['20 dB','20 dB'],['40 dB','40 dB'],['60 dB','60 dB']],mode:1,h:w=>240,draw:(c,W,H,t,mode)=>{
 const db=[20,40,60][mode],g=10**(-db/20);const wave=(y,amp,col,label)=>{c.strokeStyle=col;c.lineWidth=2.5;c.beginPath();for(let x=10;x<=W-10;x+=3){const v=y-amp*Math.sin(x*.06-t*4);x===10?c.moveTo(x,v):c.lineTo(x,v)}c.stroke();text(c,label,12,y-44,col,12.5,'left')};
 wave(62,30,'#e4572e',TX('VIN ripple: 100 mV','VIN 纹波：100 mV'));wave(180,30*g,'#1f5fd0',TX('VOUT ripple: ','VOUT 纹波：')+(100*g)+' mV');
 rect(c,W/2-50,104,100,30,'#eef1f7',8);text(c,'LDO  '+db+' dB',W/2,124,'#14181f');
 return[`${db} dB means the ripple is divided by ${10**(db/20)}.`,`${db} dB 表示纹波缩小为 1/${10**(db/20)}。`]}});
W.mirrorcopy=fig=>stage(fig,{title:['A current mirror copies','电流镜在复制电流'],modes:[['1 : 1','1 : 1'],['1 : 2','1 : 2'],['1 : 4','1 : 4']],h:w=>240,draw:(c,W,H,t,mode)=>{
 const n=[1,2,4][mode],x1=W*.2,x2=W*.62;const col=(x,label,speed)=>{rect(c,x-14,30,28,170,'#eef1f7',8);for(let i=0;i<6;i++)dot(c,x,32+((t*60*speed+i*28)%166),4.5,'#1d6ff2');text(c,label,x,222)};
 col(x1,'IREF = 10 µA',1);for(let k=0;k<n;k++)col(x2+(k-(n-1)/2)*34,k===Math.floor((n-1)/2)?'IOUT = '+10*n+' µA':'',1);
 c.strokeStyle='#d6006c';c.lineWidth=2.5;c.beginPath();c.moveTo(x1+14,115);c.lineTo(x2-(n-1)*17-14,115);c.stroke();text(c,TX('same VGS','同一 VGS'),(x1+x2-(n-1)*17)/2,108,'#d6006c',12);
 return['Every unit with the same VGS carries the same current, so the ratio is set by counting units.','VGS 相同的每个单元电流相同，所以比例由单元个数决定。']}});
W.pump=fig=>stage(fig,{title:['Charge pump: a voltage above VIN','电荷泵：造出高于 VIN 的电压'],h:w=>250,draw:(c,W,H,t)=>{
 const ph=(t%3)<1.5,k=((t%1.5)/1.5),cx=W*.45,base=ph?200:200-80*Math.min(1,k*2);
 const lv=ph?Math.min(1,k*2)*80:80;rect(c,cx-30,base-lv,60,lv,'#f2a600');c.strokeStyle='#14181f';c.lineWidth=2;c.strokeRect(cx-30,base-80,60,80);rect(c,cx-40,base,80,7,'#8a93a3');
 text(c,'VIN',W*.14,120-6,'#257de0');rect(c,W*.06,120,W*.16,4,'#257de0');rect(c,W*.76,40,W*.18,4,'#e4572e');text(c,'≈ 2 × VIN',W*.85,32,'#e4572e');
 c.setLineDash([5,4]);c.strokeStyle=ph?'#257de0':'#e4572e';c.beginPath();if(ph){c.moveTo(W*.22,122);c.lineTo(cx-30,base-70)}else{c.moveTo(cx+30,base-72);c.lineTo(W*.76,44)}c.stroke();c.setLineDash([]);
 return ph?['Phase 1: the flying capacitor fills up from VIN.','相位 1：飞跨电容从 VIN 充电。']:['Phase 2: its bottom plate is lifted by VIN, so the top reaches about twice VIN and feeds the gate supply.','相位 2：下极板抬高一个 VIN，上极板约达 2×VIN，为栅驱动供电。']}});
W.switches=fig=>stage(fig,{title:['Digital LDO: switching units on','数字 LDO：逐个打开开关'],h:w=>230,draw:(c,W,H,t)=>{
 const load=.5-.38*Math.cos(t*.8),on=Math.round(load*32)+((t*8|0)%2);for(let i=0;i<32;i++){const x=12+(i%8)*(W-24)/8,y=34+Math.floor(i/8)*40;rect(c,x+3,y,(W-24)/8-6,30,i<on?'#e4572e':'#e3e7ef',6)}
 text(c,TX(`${on} of 32 switches on`,`32 个开关中打开 ${on} 个`),W/2,22);text(c,TX('load ','负载 ')+Math.round(load*100)+' %',W/2,212,'#087f5b');
 return['The last switch keeps toggling: that is the limit cycle, a small permanent ripple.','最后一个开关不停翻转：这就是极限环，一种固有的小纹波。']}});
