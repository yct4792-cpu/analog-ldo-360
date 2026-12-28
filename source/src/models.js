const MAT={
 si:['#9aa7b8','Silicon (p substrate)','硅（p 衬底）'],nwell:['#c9b8e8','n-well','n 阱'],pw:['#b7c6d9','p-well / body','p 阱／体区'],
 np:['#3f7fd6','n⁺ diffusion','n⁺ 扩散区'],pp:['#d0609c','p⁺ diffusion','p⁺ 扩散区'],ox:['#bfe3f5','Oxide / STI','氧化物／STI'],gox:['#ffd34d','Gate dielectric','栅介质'],
 poly:['#d8704a','Gate (poly or metal)','栅（多晶硅或金属）'],m1:['#e6a23c','Metal 1','金属 1'],m2:['#8e6fd0','Metal 2','金属 2'],tm:['#e08a3c','Thick top metal (Cu)','厚顶层铜'],via:['#7c8791','Contact / via','接触孔／通孔'],
 dmy:['#b9c0c9','Dummy device','虚拟器件'],devA:['#3f6fd1','Device A','器件 A'],devB:['#2fa37c','Device B','器件 B'],
 bgr:['#d9822b','Reference block','基准模块'],ea:['#3f6fd1','Error amplifier','误差放大器'],pass:['#e4572e','Pass transistor array','功率管阵列'],cap:['#2fa37c','Capacitor','电容'],res:['#b06fc4','Resistor','电阻'],prot:['#c9a227','Protection','保护电路'],pad:['#d9dde3','Bond pad / bump','焊盘／凸点'],
 pcb:['#2f6b4a','Board (PCB)','电路板 PCB'],trace:['#d99a4e','Copper trace / plane','铜走线／铜皮'],mold:['#4a4f57','Package mould','塑封料'],die:['#5c6f94','Silicon die','硅裸片'],epad:['#c8ccd2','Exposed thermal pad','底部散热焊盘'],
 cer:['#d9c3a0','Ceramic dielectric (BaTiO₃)','陶瓷介质（钛酸钡）'],term:['#c8ccd2','End terminal','端电极'],elec:['#a66a3f','Internal electrode','内电极'],fringe:['#e6a23c','Metal finger','金属指条'],em:['#3f7fd6','Emitter p⁺','发射极 p⁺'],base_:['#c9b8e8','Base (n-well)','基区（n 阱）'],col:['#9aa7b8','Collector (p substrate)','集电极（p 衬底）']
};
/*CORE*/
const MODELS={};
const KIND={e:['#1d6ff2','electrons','电子'],h:['#e0399b','holes','空穴'],p:['#ff7a00','power current','功率电流'],d:['#00a896','signal','信号'],q:['#ff2d20','heat','热'],g:['#6a4ce2','gate drive','栅极驱动']};
const path=(k,pts)=>({k,pts});
function anim3(key,paths,solid,extra){Object.assign(MODELS[key],{paths,solid},extra||{})}
{
const B=box;
/* MOSFET: nmos and pmos */
function mos(p){const sd=p?'pp':'np';const b=[B('sub','si',0,16,0,10,0,3,0)];
 if(p)b.push(B('well','nwell',.8,15.2,.8,9.2,1,3));else b.push(B('well','pw',.8,15.2,.8,9.2,1,3));
 b.push(B('src',sd,1.8,5.5,2,8,2,3),B('drn',sd,10.5,14.2,2,8,2,3),B('ch',p?'nwell':'pw',5.5,10.5,2,8,2.6,3),
  B('gox','gox',5.3,10.7,1.6,8.4,3,3.35,1),B('gate','poly',5.5,10.5,1.6,8.4,3.35,5,1),
  B('cs','via',3,4.2,4,6,3,5.6,2),B('cd','via',11.8,13,4,6,3,5.6,2),B('cg','via',7.4,8.6,8.4,9.4,3.35,5.6,2),B('cg','poly',7.4,8.6,8.4,9.4,3.35,4.2,1),
  B('ms','m1',2,5,3,7,5.6,6.4,3),B('md','m1',11,14,3,7,5.6,6.4,3),B('mg','m1',6.6,9.4,7.8,9.8,5.6,6.4,3));return b}
const mosParts=p=>({src:['Source','源极',p?'Connected to VIN in a PMOS pass device. Holes enter the channel here.':'Electrons enter the channel here.',p?'PMOS 功率管中接 VIN，空穴从这里进入沟道。':'电子从这里进入沟道。'],
 drn:['Drain','漏极',p?'The regulator output in a PMOS pass device.':'Collects the carriers; high-voltage end of an NMOS.',p?'PMOS 功率管的漏极就是稳压输出。':'收集载流子；NMOS 的高电位端。'],
 ch:['Channel','沟道','Thin inversion layer under the gate. Its charge is set by the gate voltage.','栅下的反型层，电荷量由栅压决定。'],
 gox:['Gate dielectric','栅介质','Sets Cox. Thinner gives more gm but lower voltage rating.','决定 Cox。越薄跨导越大，但耐压越低。'],
 gate:['Gate','栅极','Control terminal. A wide pass device has a huge gate capacitance, which is a key pole in the LDO.','控制端。宽功率管的栅电容很大，是 LDO 的关键极点来源。'],
 well:[p?'n-well':'p-well',p?'n 阱':'p 阱',p?'Body of the PMOS. Tied to the higher potential to keep the junctions off.':'Body of the NMOS.',p?'PMOS 的体端，接较高电位使结保持反偏。':'NMOS 的体区。'],
 sub:['Substrate','衬底','Common silicon base. Noise and current can couple through it.','公共硅基底，噪声和电流会经它耦合。'],
 cs:['Source contact','源接触孔','Many contacts in parallel lower resistance and electromigration risk.','并联多个接触孔可降低电阻和电迁移风险。'],cd:['Drain contact','漏接触孔','Carries the full load current in a pass device.','功率管中承载全部负载电流。'],cg:['Gate contact','栅接触','Placed outside the channel on the field oxide.','做在沟道外的场氧上。'],
 ms:['Source metal','源金属','First routing layer.','第一层走线。'],md:['Drain metal','漏金属','First routing layer.','第一层走线。'],mg:['Gate metal','栅金属','Route from the error amplifier or buffer.','来自误差放大器或缓冲器的走线。']});
MODELS.nmos={boxes:mos(false),parts:mosParts(false),gap:1.1,yaw:-.5,sy:5,h:.66};
MODELS.pmos={boxes:mos(true),parts:mosParts(true),gap:1.1,yaw:-.5,sy:5,h:.66};
anim3('nmos',[3.2,5,6.8].map(y=>path('e',[[3,y,2.85,0],[13,y,2.85,0]])),['src','drn','ch'],{chan:['ch','src','drn'],faint:.3});
anim3('pmos',[3.2,5,6.8].map(y=>path('h',[[3,y,2.85,0],[13,y,2.85,0]])),['src','drn','ch'],{chan:['ch','src','drn'],faint:.3});
/* multi-finger power transistor */
{const b=[B('sub','si',0,21,0,14,0,2),B('well','nwell',.5,20.5,.5,13.5,1,2)];
 for(let i=0;i<9;i++){const x=1+i*2.2;b.push(B(i%2?'drn':'src','pp',x,x+1.4,2,12,2,2.4),B(i%2?'mdr':'msr','m1',x+.25,x+1.15,2,12,2.8,3.4,1),B('via','via',x+.45,x+.95,6,8,2.4,2.8,0))}
 for(let i=0;i<8;i++){const x=2.4+i*2.2;b.push(B('gate','poly',x,x+.8,1,12.6,2.4,3.0,0))}
 b.push(B('gbus','poly',2.4,18.6,12.6,13.4,2.4,3.0,0),
  B('vin','m2',.8,20.2,2.4,5.6,4.0,4.8,2),B('vout','m2',.8,20.2,8.4,11.6,4.0,4.8,2),
  B('via2','via',1.4,2,3,5,3.4,4,1),B('via2','via',5.8,6.4,3,5,3.4,4,1),B('via2','via',10.2,10.8,3,5,3.4,4,1),B('via2','via',14.6,15.2,3,5,3.4,4,1),B('via2','via',19,19.6,3,5,3.4,4,1),
  B('via2','via',3.6,4.2,9,11,3.4,4,1),B('via2','via',8,8.6,9,11,3.4,4,1),B('via2','via',12.4,13,9,11,3.4,4,1),B('via2','via',16.8,17.4,9,11,3.4,4,1),
  B('tin','tm',.8,9.8,2.4,5.6,5.6,7,3),B('tout','tm',11.2,20.2,8.4,11.6,5.6,7,3),B('pin','pad',.8,4,2.8,5.2,7,7.8,3),B('pout','pad',17,20.2,8.8,11.2,7,7.8,3));
 MODELS.powerfet={boxes:b,gap:.9,yaw:-.55,h:.66,parts:{
  src:['Source fingers','源指','Every other diffusion stripe, tied to VIN.','每隔一条扩散区为源，接 VIN。'],drn:['Drain fingers','漏指','Shared between two gates, tied to VOUT. Sharing halves the junction capacitance.','两条栅共享一个漏区，接 VOUT；共享使结电容减半。'],
  gate:['Gate fingers','栅指','Thousands in a real device. Total width = fingers × finger width × multiplier.','真实器件有成千上万根。总宽 = 指数 × 指宽 × 并联数。'],gbus:['Gate bus','栅总线','Its resistance delays the far end of each finger, so it is often fed from both sides.','其电阻会使指远端响应变慢，常从两端馈电。'],
  msr:['Source M1','源端 M1','Narrow metal strap; its resistance adds to dropout.','窄金属条，其电阻直接增加压差。'],mdr:['Drain M1','漏端 M1','Narrow metal strap on the output side.','输出侧窄金属条。'],
  vin:['VIN bus (M2)','VIN 母线 (M2)','Wide metal collecting all source straps.','汇集所有源条的宽金属。'],vout:['VOUT bus (M2)','VOUT 母线 (M2)','Wide metal collecting all drain straps.','汇集所有漏条的宽金属。'],
  tin:['Top metal VIN','顶层 VIN','Thick copper with low sheet resistance.','低方阻厚铜。'],tout:['Top metal VOUT','顶层 VOUT','Current leaves here to the pad.','电流从这里到焊盘。'],pin:['VIN pad','VIN 焊盘','Bond wire or bump.','键合线或凸点。'],pout:['VOUT pad','VOUT 焊盘','Kelvin sense the feedback from here, not from inside the array.','反馈应从这里做开尔文取样，而不是阵列内部。'],
  via:['Contacts','接触孔','Fill every contact possible.','能打的接触孔都打上。'],via2:['Vias','通孔','Via arrays limit electromigration.','通孔阵列限制电迁移。'],well:['n-well','n 阱','Needs frequent taps to avoid latch-up.','需要密集阱接触防闩锁。'],sub:['Substrate','衬底','Guard rings surround the whole array.','整个阵列外围加保护环。']}};
 anim3('powerfet',[...[1.7,6.1,10.5,14.9,19.3].map((x,i)=>path('p',[[2.4,4,7.4,3],[x,4,6,3],[x,4,4.4,2],[x,4,3.1,1],[x,7,3.1,1],[x,7,2.2,0]])),...[3.9,8.3,12.7,17.1].map(x=>path('p',[[x,7,2.2,0],[x,7,3.1,1],[x,10,3.1,1],[x,10,4.4,2],[x,10,6,3],[18.6,10,7.4,3]]))],['src','drn','pin','pout'],{faint:.25})}
/* common centroid */
{const b=[B('sub','si',0,21,0,13,0,1.4),B('ring','pp',.4,20.6,.4,1.1,1.4,2),B('ring','pp',.4,20.6,11.9,12.6,1.4,2),B('ring','pp',.4,1.1,1.1,11.9,1.4,2),B('ring','pp',19.9,20.6,1.1,11.9,1.4,2)];
 const pat=[['dmy','A','B','B','A','dmy'],['dmy','B','A','A','B','dmy']];
 pat.forEach((row,j)=>row.forEach((t,i)=>{const x=1.8+i*3,y=1.9+j*5;const id=t==='dmy'?'dum':t==='A'?'mA':'mB',m=t==='dmy'?'dmy':t==='A'?'devA':'devB';
  b.push(B(id,m,x,x+2.4,y,y+4,1.4,2.4),B('gates','poly',x+.9,x+1.5,y-.3,y+4.3,2.4,3,1))}));
 MODELS.centroid={boxes:b,gap:1,yaw:-.55,h:.62,parts:{mA:['Unit of device A','器件 A 单元','Four units placed as ABBA / BAAB so their centre matches B’s.','四个单元按 ABBA / BAAB 排布，使重心与 B 重合。'],mB:['Unit of device B','器件 B 单元','Same centroid as A, so linear gradients cancel.','与 A 同重心，线性梯度相互抵消。'],dum:['Dummy units','虚拟单元','Give the edge units the same neighbourhood as the inner ones.','让边缘单元与内部单元处于相同环境。'],gates:['Gates','栅极','Same orientation for every unit.','所有单元取向一致。'],ring:['Guard ring','保护环','Collects substrate noise and carriers.','收集衬底噪声与载流子。'],sub:['Substrate','衬底','Temperature and oxide thickness vary slowly across it.','温度与氧化层厚度在其上缓慢变化。']}}}
/* on-chip LDO floorplan */
{const b=[B('die','die',0,24,0,18,0,1.2),
 B('pass','pass',9.5,22.5,2,13,1.2,3,1),B('bgr','bgr',1.5,6.5,11,16,1.2,3,1),B('bias','bgr',1.5,6.5,7.5,10,1.2,2.4,1),B('ea','ea',1.5,6.5,2,6.5,1.2,3,1),B('buf','ea',7.2,8.8,4,9,1.2,2.6,1),
 B('cc','cap',9.5,15,14,16.5,1.2,2.2,1),B('fb','res',16,22.5,14,16.5,1.2,2.2,1),B('prot','prot',7.2,8.8,10,16.5,1.2,2.4,1),
 B('vinbus','tm',9.5,22.5,3,5.5,4.2,5,2),B('voutbus','tm',9.5,22.5,9.5,12,4.2,5,2),
 B('pvin','pad',21,23.6,3,5.5,5,6.4,3),B('pvout','pad',21,23.6,9.5,12,5,6.4,3),B('pgnd','pad',.4,3,.3,1.8,1.2,3,3),B('pen','pad',4,6.5,.3,1.8,1.2,3,3)];
 MODELS.chip={boxes:b,gap:.9,yaw:-.5,h:.66,parts:{die:['Die','裸片','Schematic floorplan of an integrated LDO.','集成 LDO 的示意平面布局。'],pass:['Pass array','功率管阵列','Largest block. Placed next to the pads to shorten high-current routes.','面积最大，紧邻焊盘以缩短大电流路径。'],bgr:['Bandgap','带隙基准','Kept away from the pass array, which heats up with load.','远离发热的功率管。'],bias:['Bias and start-up','偏置与启动','Creates the currents for every block.','为各模块提供电流。'],ea:['Error amplifier','误差放大器','Matched input pair, quiet corner of the die.','输入对需匹配，放在安静角落。'],buf:['Gate buffer','栅缓冲','Sits close to the pass gate.','紧靠功率管栅极。'],cc:['Compensation capacitor','补偿电容','MOM or MIM capacitor.','MOM 或 MIM 电容。'],fb:['Feedback divider','反馈分压电阻','Unit resistors with dummies, away from heat.','单位电阻加虚拟条，远离热源。'],prot:['Protection','保护电路','Current limit, thermal sensor, UVLO.','限流、温度传感、欠压锁定。'],vinbus:['VIN top metal','VIN 顶层金属','Wide and short.','要宽而短。'],voutbus:['VOUT top metal','VOUT 顶层金属','Sense line taps at the load end.','取样线接在负载端。'],pvin:['VIN pad','VIN 焊盘','Input supply.','输入电源。'],pvout:['VOUT pad','VOUT 焊盘','Regulated output.','稳压输出。'],pgnd:['GND pad','地焊盘','Return for bias current.','偏置电流回路。'],pen:['EN pad','使能焊盘','Turns the regulator on and off.','开启和关闭稳压器。']}};
 anim3('chip',[path('p',[[22,4.2,6,3],[10.5,4.2,4.8,2],[10.5,4.2,2.6,1],[10.5,10.7,2.6,1],[10.5,10.7,4.8,2],[22,10.7,6,3]]),path('p',[[22,4.2,6,3],[15,4.2,4.8,2],[15,4.2,2.6,1],[15,10.7,2.6,1],[15,10.7,4.8,2],[22,10.7,6,3]]),path('d',[[19,10.7,4.6,2],[19,15,2.3,1],[5,15,2.3,1],[5,4,3.2,1]]),path('g',[[4,4,3.2,1],[8,6,2.8,1],[12,7,3.1,1]]),path('d',[[4,13,3.2,1],[3,4,3.2,1]])],['pass','ea','bgr','fb','buf'],{faint:.3})}
/* PCB with LDO */
{const b=[B('pcb','pcb',0,30,0,18,0,1.2),
 B('vin','trace',1,10,7,11,1.2,1.6),B('vout','trace',17,29,7,11,1.2,1.6),B('gnd','trace',1,29,1,3.5,1.2,1.6),B('gpour','trace',10.5,16.5,5,13,1.2,1.6),
 B('cin','cer',7,9,3.5,7,1.6,3.4,1),B('cin','term',7,9,2.4,3.5,1.6,3.4,1),B('cin','term',7,9,7,8.1,1.6,3.4,1),
 B('cout','cer',19,21.4,3.5,7,1.6,3.8,1),B('cout','term',19,21.4,2.4,3.5,1.6,3.8,1),B('cout','term',19,21.4,7,8.1,1.6,3.8,1),
 B('ep','epad',11.6,15.4,6.5,11.5,1.6,2,0),B('die','die',12,15,7,11,2,3,1),B('mold','mold',10,17,5,13,3,4.6,2),
 B('leads','term',9,10,7.5,8.5,1.6,2.6),B('leads','term',9,10,9.5,10.5,1.6,2.6),B('leads','term',17,18,7.5,8.5,1.6,2.6),B('leads','term',17,18,9.5,10.5,1.6,2.6),
 B('load','mold',24,28,6,12,1.6,3.6,1)];
 MODELS.board={boxes:b,gap:1.3,yaw:-.55,h:.6,parts:{pcb:['Board','电路板','Its copper is the real heat sink of a small package.','小封装真正的散热器是板上的铜。'],vin:['VIN trace','VIN 走线','Keep short and wide.','短而宽。'],vout:['VOUT trace','VOUT 走线','Its resistance and inductance degrade transient and load regulation.','其电阻电感会恶化瞬态和负载调整率。'],gnd:['Ground','地','Solid ground plane under everything.','下方铺完整地平面。'],gpour:['Thermal copper','散热铜皮','Vias carry heat to inner planes.','过孔把热导到内层。'],
  cin:['Input capacitor','输入电容','Next to the IN pin.','紧靠 IN 引脚。'],cout:['Output capacitor','输出电容','Next to OUT and GND pins; sets stability.','紧靠 OUT 与 GND 引脚，决定稳定性。'],ep:['Exposed pad','散热焊盘','Main heat exit (θJC bottom).','主要散热出口。'],die:['Die','裸片','Where the power (VIN−VOUT)×I turns into heat.','(VIN−VOUT)×I 在此变成热。'],mold:['Package','封装','Explode to see the die.','用爆炸图看裸片。'],leads:['Pins','引脚','IN, EN, OUT, FB/GND.','IN、EN、OUT、FB/GND。'],load:['Load','负载','Sense close to here if a sense pin exists.','有取样脚时应接到靠近这里。']}};
 anim3('board',[path('p',[[2,9,1.8,0],[9,9,1.8,0],[11,9,2.6,0],[12.5,9,3,1]]),path('p',[[14.5,9,3,1],[16,9,2.6,0],[18,9,1.8,0],[25,9,1.8,0]]),...[[12.5,7.5],[13.5,10],[14.5,8]].map(([x,y])=>path('q',[[x,y,3,1],[x,y,1.9,0],[x,y,.2,0],[x+(x-13.5)*5,y+(y-9)*3,.2,0]]))],['die','ep','cin','cout','load'],{faint:.3})}
/* MLCC */
{const b=[B('cer','cer',2,18,0,8,0,7)];
 for(let i=0;i<6;i++){const z=.7+i*1.05;b.push(B(i%2?'eb':'ea_',  'elec',i%2?4:2,i%2?18:16,.6,7.4,z,z+.35))}
 b.push(B('ta','term',0,2,0,8,0,7),B('tb','term',18,20,0,8,0,7));
 MODELS.mlcc={boxes:b,yaw:-.45,h:.6,sy:4,cut0:35,parts:{cer:['Ceramic dielectric','陶瓷介质','Class II ceramics (X5R, X7R) lose capacitance with DC bias and temperature.','II 类陶瓷（X5R、X7R）电容会随直流偏压和温度下降。'],ea_:['Electrodes A','电极 A','Interleaved plates, all joined to one terminal.','交错极板，接同一端。'],eb:['Electrodes B','电极 B','The other set of plates.','另一组极板。'],ta:['Terminal A','端子 A','Solders to the board. Its loop with the pads sets ESL.','焊到板上，与焊盘的回路决定 ESL。'],tb:['Terminal B','端子 B','Solders to ground.','接地端。']}}}
/* MOM capacitor and serpentine resistor */
{const b=[B('sub','si',0,22,0,12,0,1),B('ox','ox',0,22,0,12,1,1.6),B('ca','fringe',1,10,1,2,1.6,2.6),B('cb','m2',1,10,10,11,1.6,2.6)];
 for(let i=0;i<8;i++){const x=1.2+i*1.1;b.push(i%2?B('cb','m2',x,x+.6,3,10,1.6,2.6):B('ca','fringe',x,x+.6,2,9,1.6,2.6))}
 for(let i=0;i<6;i++){const x=12+i*1.6;b.push(B(i===0||i===5?'rd':'r','res',x,x+1,2,10,1.6,2.4));if(i<4&&i>0)b.push(B('r','res',x+1,x+1.6,i%2?9:2,i%2?10:3,1.6,2.4))}
 b.push(B('rm','m1',13,13.6,2,3,2.4,3),B('rm','m1',19.2,19.8,2,3,2.4,3));
 MODELS.passives={boxes:b,gap:1,yaw:-.5,h:.56,parts:{ca:['MOM plate A','MOM 极板 A','Metal fingers; capacitance comes from side walls.','金属指条，电容来自侧壁。'],cb:['MOM plate B','MOM 极板 B','Interdigitated with plate A.','与 A 交叉排列。'],r:['Resistor strips','电阻条','Unit segments of unsilicided poly in series.','非硅化多晶硅单位段串联。'],rd:['Dummy strips','虚拟电阻条','Make edge segments etch like inner ones.','使边缘段的刻蚀与内部一致。'],rm:['Resistor taps','电阻抽头','Taps give the FB node and trim points.','抽头提供 FB 节点与修调点。'],ox:['Field oxide','场氧','Isolates passives from the substrate.','把无源器件与衬底隔开。'],sub:['Substrate','衬底','Parasitic capacitance to here couples noise.','到衬底的寄生电容会耦合噪声。']}}}
/* vertical PNP */
{const b=[B('col','col',0,18,0,12,0,4),B('base','base_',2,13,2,10,2,4),B('emit','em',4,8,4,8,3,4),B('bcon','np',10,12,4,8,3.3,4),B('ccon','pp',15,17,4,8,3.3,4),B('iso','ox',8.6,9.4,2,10,3.4,4.05),B('iso','ox',13.4,14.4,2,10,3.4,4.05),
 B('me','m1',5,7,5,7,4,5.4,1),B('mb','m1',10.4,11.6,5,7,4,5.4,1),B('mc','m1',15.4,16.6,5,7,4,5.4,1)];
 MODELS.pnp={boxes:b,gap:1,yaw:-.45,h:.56,sy:6,cut0:40,parts:{emit:['Emitter','发射极','p⁺ diffusion. Current leaves here into the base.','p⁺ 扩散，向基区注入载流子。'],base:['Base','基区','The n-well.','n 阱。'],col:['Collector','集电极','The p substrate, always at ground, so the collector cannot be used freely.','p 衬底恒接地，所以集电极不能自由使用。'],bcon:['Base contact','基极接触','n⁺ contact to the n-well.','n 阱的 n⁺ 接触。'],ccon:['Substrate contact','衬底接触','p⁺ ground tap.','p⁺ 接地。'],iso:['STI','浅沟槽隔离','Separates diffusions.','隔离扩散区。'],me:['Emitter metal','发射极金属','Bandgap node.','带隙节点。'],mb:['Base metal','基极金属','Usually tied to ground.','通常接地。'],mc:['Collector metal','集电极金属','Ground.','接地。']}}}
/* build-up flow */
MODELS.flow_ldo={yaw:-.55,h:.66,parts:{die:['Silicon','硅片','',''],ref:['Reference','基准','',''],ea:['Error amplifier','误差放大器','',''],pass:['Pass device','功率管','',''],fb:['Feedback divider','反馈分压','',''],cc:['Compensation','补偿','',''],prot:['Protection','保护','',''],out:['Output capacitor and load','输出电容与负载','','']},steps:[
 ['Start: a supply that moves','起点：会波动的电源','VIN sags, ripples and carries switching noise. The load needs a steady voltage.','VIN 会跌落、有纹波和开关噪声，而负载需要稳定电压。',[B('die','die',0,24,0,18,0,1.2)]],
 ['1. A reference','1. 基准','A bandgap makes a voltage that barely moves with temperature or supply.','带隙基准产生几乎不随温度和电源变化的电压。',[B('ref','bgr',1.5,6.5,11,16,1.2,3)]],
 ['2. A pass device','2. 功率管','A big transistor in series: the valve that drops VIN − VOUT.','串联的大晶体管，是承担 VIN−VOUT 压差的“阀门”。',[B('pass','pass',9.5,22.5,2,13,1.2,3)]],
 ['3. A feedback divider','3. 反馈分压','Scales VOUT down so it can be compared with the reference.','把 VOUT 按比例缩小，便于与基准比较。',[B('fb','res',16,22.5,14,16.5,1.2,2.2)]],
 ['4. An error amplifier','4. 误差放大器','Compares the two and drives the pass gate until they match. The loop is now closed.','比较两者并驱动功率管栅极直到相等，环路闭合。',[B('ea','ea',1.5,6.5,2,6.5,1.2,3)]],
 ['5. Compensation','5. 频率补偿','Capacitors and zeros keep the loop from oscillating.','电容与零点使环路不振荡。',[B('cc','cap',9.5,15,14,16.5,1.2,2.2)]],
 ['6. Protection','6. 保护','Current limit, thermal shutdown and UVLO keep it alive in bad conditions.','限流、过温关断和欠压锁定让它在恶劣条件下不损坏。',[B('prot','prot',7.2,8.8,10,16.5,1.2,2.4)]],
 ['7. Output capacitor and load','7. 输出电容与负载','The capacitor supplies sudden current while the loop reacts.','环路反应之前，由电容提供突变电流。',[B('out','cap',25,28,3,7,0,4),B('out','prot',25,28,9,14,0,2.6)]]]};
}
