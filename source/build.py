#!/usr/bin/env python3
import re,json,os,html as H,hashlib,shutil
ROOT=os.path.dirname(os.path.abspath(__file__));S=ROOT+'/src/';C=ROOT+'/content/'
rd=lambda p:open(p,encoding='utf-8').read()
DATE='28 Dec 2026'

def brace(s,i):
    d=0
    for j in range(i,len(s)):
        if s[j]=='{':d+=1
        elif s[j]=='}':
            d-=1
            if d==0:return s[i+1:j],j+1
    raise ValueError('brace '+s)
def mk(s):
    """escape, then fractions, subscripts, superscripts"""
    s=H.escape(s.strip(),quote=False)
    while True:
        m=re.search(r'\\(f|overline)\{',s)
        if not m:break
        a,j=brace(s,m.end()-1)
        if m.group(1)=='f':
            b,k=brace(s,j)
            s=s[:m.start()]+'<span class="frac"><span>\x01'+a+'\x02</span><span>\x01'+b+'\x02</span></span>'+s[k:]
        else:s=s[:m.start()]+'<span style="text-decoration:overline">'+a+'</span>'+s[j:]
    s=s.replace('\x01','').replace('\x02','')
    for ch,tag in (('_','sub'),('^','sup')):
        while True:
            i=s.find(ch+'{')
            if i<0:break
            a,j=brace(s,i+1);s=s[:i]+f'<{tag}>{a}</{tag}>'+s[j:]
    s=re.sub(r'\^(−?-?\d+|T)',r'<sup>\1</sup>',s)
    s=re.sub(r'(?<=[A-Za-zµθΔσ])_([A-Za-z0-9]+)',r'<sub>\1</sub>',s)
    return s
def L2(en,zh):return f'<span class="en">{en}</span><span class="zh">{zh}</span>'
def bi(t):
    a=t.split(' || ')
    if len(a)==1:a=[a[0],a[0]]
    return L2(mk(a[0]),mk(a[1]))
LV={1:('Intro','入门'),2:('Engineer','工程'),3:('Advanced','进阶')}

def parse():
    chs=[]
    for f in sorted(os.listdir(C)):
        for block in re.split(r'^=== ',rd(C+f),flags=re.M)[1:]:
            lines=block.rstrip().split('\n')
            head=[x.strip() for x in lines[0].split('|')]
            cid,part=head[0].split()
            c=dict(id=cid,part=part,en=head[1],zh=head[2],rel=[],refs=[])
            out=[];mode=None;sec=False
            def close():
                nonlocal mode
                if mode=='ul':out.append('</ul>')
                elif mode=='ol':out.append('</ol>')
                elif mode=='pc':
                    out.append('<div class="pc">'+''.join(f'<div class="{k}"><h3>{L2(*t)}</h3><ul>'+''.join(f'<li>{x}</li>' for x in pc[k])+'</ul></div>' for k,t in (('pro',('Advantages','优点')),('con',('Disadvantages','缺点'))) if pc[k])+'</div>')
                elif mode=='tb':
                    cell=lambda x:L2(*[mk(y) for y in (x.split(' ^^ ')*2)[:2]]) if ' ^^ ' in x else mk(x)
                    out.append('<div class="tw"><table>'+''.join('<tr>'+''.join(f'<{"th" if i==0 else "td"}>{cell(x)}</{"th" if i==0 else "td"}>' for x in r)+'</tr>' for i,r in enumerate(tb))+'</table></div>')
                mode=None
            def open_(m):
                nonlocal mode
                if mode!=m:
                    close();mode=m
                    if m=='ul':out.append('<ul>')
                    if m=='ol':out.append('<ol class="flow">')
            pc={'pro':[],'con':[]};tb=[]
            for ln in lines[1:]:
                if not ln.strip():continue
                if ln.startswith('> '):a=ln[2:].split(' || ');c['lede_en']=mk(a[0]);c['lede_zh']=mk(a[1])
                elif ln.startswith('## '):
                    close()
                    if sec:out.append('</section>')
                    m=re.match(r'## (.*?) \[(\d)\]$',ln);t,l=m.group(1),int(m.group(2));sec=True
                    out.append(f'<section class="lvl{l}"><h2>{bi(t)}<span class="lv">{L2(*LV[l])}</span></h2>')
                elif ln.startswith('@ '):
                    close();a=ln[2:].split(' ',1);v=a[0];arg=a[1] if len(a)>1 else ''
                    if v in ('viz3d','sch'):out.append(f'<figure data-viz="{v}" data-arg="{H.escape(arg)}"></figure>')
                    else:out.append(f'<figure data-viz="{v}" data-arg="{H.escape(arg)}"></figure>')
                elif ln.startswith('rel '):
                    a=ln[4:].split(' ',1);en,zh=a[1].split(' || ');c['rel'].append([a[0],mk(en),mk(zh)])
                elif ln.startswith('ref '):c['refs']=ln[4:].split()
                elif ln.startswith('- '):open_('ul');out.append(f'<li>{bi(ln[2:])}</li>')
                elif re.match(r'\d+\. ',ln):open_('ol');out.append(f'<li>{bi(ln.split(" ",1)[1])}</li>')
                elif ln.startswith('$ '):
                    close();f_,note=ln[2:].split(' || ',1)
                    out.append(f'<div class="eq"><div class="f">{mk(f_)}</div><small>{bi(note)}</small></div>')
                elif ln.startswith('! '):close();out.append(f'<div class="note">{bi(ln[2:])}</div>')
                elif ln.startswith('* '):close();out.append(f'<div class="fact">{bi(ln[2:])}</div>')
                elif ln[:2] in ('+ ','~ '):
                    if mode!='pc':close();mode='pc';pc={'pro':[],'con':[]}
                    pc['pro' if ln[0]=='+' else 'con'].append(bi(ln[2:]))
                elif ln.startswith('| '):
                    if mode!='tb':close();mode='tb';tb=[]
                    tb.append([x.strip() for x in ln.strip()[1:-1].split(' | ')])
                elif ln.startswith('? '):
                    close();q,a=ln[2:].split(' | ')
                    out.append(f'<details class="qa"><summary>{bi(q)}</summary><p>{bi(a)}</p></details>')
                else:close();out.append(f'<p>{bi(ln)}</p>')
            close()
            if sec:out.append('</section>')
            c['html']=''.join(out);chs.append(c)
    return chs

PARTS={'start':['Start here','从这里开始','#1f5fd0'],'sp':['Deciding the specs','指标怎么定','#d9480f'],'dev':['Device basics','器件基础','#6f42c1'],'blk':['Building blocks','电路积木','#087f5b'],'ea':['Error amplifier','误差放大器','#0b7285'],'pass':['Pass device','功率管','#c92a2a'],'loop':['Loop and stability','环路与稳定性','#b7791f'],'perf':['Performance','性能指标','#a61e4d'],'adv':['Advanced architectures','进阶架构','#364fc7'],'flow':['Design and verification','设计与验证','#2b8a3e'],'ap':['Appendix','附录','#495057']}
SHORT={'start':['Start','入门'],'sp':['Specs','定指标'],'dev':['Device','器件'],'blk':['Blocks','积木'],'ea':['Error amp','误放'],'pass':['Pass FET','功率管'],'loop':['Loop','环路'],'perf':['PSRR & more','性能'],'adv':['Advanced','进阶'],'flow':['Design','设计'],'ap':['Appendix','附录']}
SEC={'In plain words':['Intro','通俗'],'Structure':['Structure','结构'],'How it works':['How','原理'],'Advantages and disadvantages':['Pros/Cons','优缺点']}
# chapter order inside each part
ORDER={'start':'what whyldo specs path','sp':'specmethod loadspecs vcospec pllspec verifyspec','dev':'mos smallsig gmid shortch mismatch noise pvt','blk':'cs mirror cascode diffpair ota5 bias bgr subbg divider','ea':'eareq twostage folded classab buffer offset','pass':'passtype dropout passlayout chargepump reverse','loop':'feedback bode ldopoles outcap miller zeros nested stbsim','perf':'psrr psrrpath ldonoise dcacc transient iq thermal startup protect protect2','adv':'capless fvf lowiq hipsrr lownoise dldo hybrid finfet special','flow':'specarch example tb layout reliab bringup debug trimtest','ap':'formulas interview glossary refs'}

REFS=[
['slva079','Understanding the Terms and Definitions of LDO Voltage Regulators (SLVA079)','Texas Instruments','https://edgeworker.ti.com/lit/pdf/slva079','r'],
['slva118','Linear Regulator Design Guide for LDOs (SLVA118A)','Texas Instruments','https://ti.com/lit/pdf/slva118','r'],
['slva072','Technical Review of Low Dropout Voltage Regulator Operation and Performance (SLVA072)','Texas Instruments','https://edgeworker.ti.com/lit/pdf/slva072','s'],
['slva115','ESR, Stability, and the LDO Regulator (SLVA115)','Texas Instruments','https://edgeworker.ti.com/lit/pdf/slva115','s'],
['slaa414','LDO PSRR Measurement Simplified (SLAA414A), title and contents only','Texas Instruments','https://ti.com/document-viewer/lit/html/slaa414a','s'],
['rm2','Analog IC Design with Low Dropout Regulators, 2nd ed.','G. A. Rincón-Mora, McGraw-Hill','https://rincon-mora.gatech.edu/publicat/books/ana-ldo2','s'],
['razavi','Design of Analog CMOS Integrated Circuits','B. Razavi, McGraw-Hill','','c'],
['gray','Analysis and Design of Analog Integrated Circuits','Gray, Hurst, Lewis, Meyer, Wiley','','c'],
['allen','CMOS Analog Circuit Design','Allen and Holberg, Oxford','','c'],
['sansen','Analog Design Essentials','W. Sansen, Springer','','c'],
['pelgrom','Matching properties of MOS transistors, JSSC 1989','Pelgrom et al.','','c'],
['silveira','A gm/ID based methodology for the design of CMOS analog circuits, JSSC 1996','Silveira, Flandre, Jespers','https://people.engr.tamu.edu/hoyos/courses/474/gm_ID_methodology_silveira_jssc_1996.pdf','s'],
['brokaw','A simple three-terminal IC bandgap reference, JSSC 1974','A. P. Brokaw','','c'],
['banba','A CMOS bandgap reference circuit with sub-1-V operation, JSSC 1999','Banba et al.','','c'],
['middlebrook','Measurement of loop gain in feedback systems, 1975','R. D. Middlebrook','','c'],
['gupta','Analysis and design of monolithic, high PSR, linear regulators for SoC applications, 2004','Gupta, Rincón-Mora, Raha','','c'],
['elk','Ripple feed-forward and high-PSR LDO designs, JSSC','El-Nozahi et al.','','c'],
['alshyoukh','A transient-enhanced low-quiescent current LDO with buffer impedance attenuation, JSSC 2007','Al-Shyoukh et al.','','c'],
['milliken','Full on-chip CMOS low-dropout voltage regulator, TCAS-I 2007','Milliken, Silva-Martínez, Sánchez-Sinencio','https://researchr.org/publication/MillikenSS07/bibtex','s'],
['hazucha','Area-efficient linear regulator with ultra-fast load regulation, JSSC 2005','Hazucha et al.','','c'],
['carvajal','The flipped voltage follower: a useful cell for low-voltage low-power circuit design, TCAS-I 2005','Carvajal et al.','https://produccioncientifica.uhu.es/documentos/5f8e8d382999527b469fd834','s'],
['okuma','0.5-V input digital LDO, CICC 2010','Okuma et al.','','c'],
['dsurvey','Review, survey, and benchmark of recent digital LDO voltage regulators','IEEE','https://ieeexplore.ieee.org/document/9772734/','s'],
['trends','CMOS low-dropout voltage regulator design trends: an overview','Electronics (MDPI)','https://doi.org/10.3390/electronics11020193','s'],
['hbmrev','High-performance on-chip LDO regulators for HBM and SoC power integrity','Electronics (MDPI)','https://doi.org/10.3390/electronics15174023','s'],
]
T='''DIBL|漏致势垒降低|A high drain voltage lowers the source barrier, so threshold falls and leakage rises.|高漏压拉低源端势垒，阈值下降、漏电上升。|shortch
dropout|压差|The smallest VIN − VOUT at which the regulator still regulates.|仍能稳压的最小 VIN − VOUT。|dropout
quiescent current|静态电流|Current the regulator consumes itself, not delivered to the load.|稳压器自身消耗、不送给负载的电流。|iq
PSRR|电源抑制比|How much smaller input ripple appears at the output, in dB.|输入纹波到输出端缩小多少（dB）。|psrr
loop gain|环路增益|Gain once round the feedback loop; errors are divided by 1 + loop gain.|沿反馈环一圈的增益；误差除以 1＋环路增益。|feedback
phase margin|相位裕度|How far the loop phase is from −180° where gain equals one.|增益为 1 处相位离 −180° 还有多远。|bode
unity-gain frequency|单位增益频率|Frequency where loop gain falls to 1 (0 dB).|环路增益降到 1（0 dB）的频率。|bode
dominant pole|主极点|The lowest-frequency pole, which sets how gain rolls off.|频率最低、决定增益下降的极点。|ldopoles
ESR|等效串联电阻|The series resistance inside a real capacitor.|实际电容内部的串联电阻。|outcap
ESL|等效串联电感|The series inductance of a capacitor and its mounting.|电容及其安装回路的串联电感。|outcap
pass device|功率管|The series transistor that carries the load current.|串联承载负载电流的晶体管。|passtype
error amplifier|误差放大器|Compares feedback with reference and drives the pass device.|比较反馈与基准并驱动功率管。|eareq
bandgap|带隙基准|A reference that combines rising and falling temperature terms.|正负温度系数相加得到的基准。|bgr
overdrive|过驱动电压|V_GS minus the threshold voltage.|V_GS 减去阈值电压。|mos
transconductance|跨导|Change in drain current per volt of gate voltage.|栅压每变 1 V 漏电流的变化。|smallsig
subthreshold|亚阈值|Operation below threshold, where current is exponential in gate voltage.|阈值以下，电流随栅压指数变化。|mos
Miller effect|密勒效应|A capacitor across a gain stage appears multiplied by the gain.|跨接增益级的电容等效放大。|miller
slew rate|压摆率|The fastest rate at which a node can move, set by current over capacitance.|节点电压最快变化速度，由电流/电容决定。|classab
body effect|体效应|Threshold rises when the source is above the body.|源极高于体极时阈值升高。|shortch
mismatch|失配|Random difference between two identical-drawn devices.|画得一样的两个器件间的随机差异。|mismatch
offset|失调|The input voltage needed to balance an amplifier.|使放大器平衡所需的输入电压。|offset
common centroid|共质心|A layout where both devices share the same centre, cancelling gradients.|两器件重心重合以抵消梯度的版图。|mismatch
Monte Carlo|蒙特卡洛|Repeated simulation with random device variation.|对器件随机扰动反复仿真。|pvt
charge pump|电荷泵|A switched-capacitor circuit that makes a voltage above its supply.|用开关电容造出高于电源的电压。|chargepump
foldback|折返限流|Reducing the current limit as the output voltage falls.|输出电压越低限流值越小。|protect
UVLO|欠压锁定|Keeps the circuit off until the supply is high enough.|电源不够高时保持关断。|protect2
soft start|软启动|Raising the output slowly to limit inrush current.|缓慢抬升输出以限制浪涌。|startup
electromigration|电迁移|Metal atoms pushed by electron flow, eventually opening voids.|电子流推动金属原子，最终形成空洞。|reliab
SOA|安全工作区|The voltage and current range a device survives.|器件能承受的电压电流范围。|reliab
latch-up|闩锁|A parasitic thyristor turning on and shorting the supply.|寄生晶闸管导通使电源短路。|reliab
phase noise|相位噪声|Random frequency jitter of an oscillator seen in the spectrum.|振荡器频率随机抖动在频谱上的表现。|vcospec
spur|杂散|A discrete unwanted tone in the output spectrum.|输出频谱中的离散多余频点。|vcospec
jitter|抖动|Timing uncertainty of clock edges.|时钟边沿时间的不确定性。|pllspec
supply pushing|电源推频|How much an oscillator's frequency changes per volt of supply.|电源每变 1 V 振荡频率的变化量。|vcospec
VCO|压控振荡器|An oscillator whose frequency follows a control voltage.|频率受控制电压调节的振荡器。|vcospec
PLL|锁相环|A feedback system that locks an oscillator to a reference clock.|把振荡器锁到参考时钟的反馈系统。|pllspec
PTAT|正温度系数|Proportional to absolute temperature.|与绝对温度成正比。|bgr
CTAT|负温度系数|Falls as temperature rises.|随温度升高而下降。|bgr
kickback|回踢|A disturbance fed backwards by a switching circuit.|开关电路向前级反灌的扰动。|dldo
limit cycle|极限环|A small permanent oscillation in a quantised loop.|量化环路中固有的小幅持续振荡。|dldo
Kelvin sense|开尔文取样|Sensing voltage on a separate wire that carries no load current.|用不走负载电流的独立走线取样。|passlayout'''
TERMS=[x.split('|') for x in T.split('\n')]

def main():
    ch=parse();byid={c['id']:c for c in ch}
    order=[i for p in PARTS for i in ORDER[p].split()]
    miss=set(order)-set(byid);extra=set(byid)-set(order)
    assert not miss and not extra,(miss,extra)
    ch=[byid[i] for i in order]
    keys={r[0] for r in REFS}
    for n,c in enumerate(ch):
        c['n']=n+1
        assert c['id'] not in ('',) and c['part'] in PARTS and c.get('lede_en'),c['id']
        for r in c['rel']:assert r[0] in byid or r[0]=='eff',(c['id'],r)
        c['rel']=[r for r in c['rel'] if r[0] in byid]
        for k in c['refs']:assert k in keys,(c['id'],k)
    used={k for c in ch for k in c['refs']}
    book=dict(date=DATE,parts=PARTS,refs=[r for r in REFS if r[0] in used],ch=ch)
    core=rd(S+'core.js');models=rd(S+'models.js')
    mat,rest=models.split('/*CORE*/')
    helpers=rd(S+'helpers.js');helpers=helpers[:helpers.index('/* 3D figure with several')] if '/* 3D figure with several' in helpers else helpers
    ui=rd(S+'ui.js').replace('__TERMS__',json.dumps(TERMS,ensure_ascii=False)).replace('__SHORT__',json.dumps(SHORT,ensure_ascii=False)).replace('__SEC__',json.dumps(SEC,ensure_ascii=False))
    router=rd(S+'router.js')
    a=router.index('function home(){');b=router.index('W.refs=')
    router=router[:a]+rd(S+'home.js')+router[b:]
    router=router.replace("'s360_'","'ldo360_'").replace("let sel='nanosheet';","let sel='ldopoles';").replace("!['rm','ap'].includes(p)","p!=='ap'").replace("'Semiconductor Technology 360'","'Analog LDO Design 360'")
    router=router.replace("'>${L2(en,zh)}</div><div style=\"display:flex","'>${L2(en+' · ',zh)}</div><div style=\"display:flex")
    router=router.replace("W.map=fig=>{","W.glossary=fig=>{const d=()=>{fig.outerHTML='<div class=\"tw\"><table>'+TERMS.map(t=>`<tr><th>${L2(t[0],t[1])}</th><td>${L2(t[2],t[3])} <a href=\"#${t[4]}\">→</a></td></tr>`).join('')+'</table></div>'};d()};\nW.map=fig=>{")
    js='\n'.join(['const BOOK='+json.dumps(book,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')+';',mat,core,rest,rd(S+'schem.js') if False else '',helpers,rd(S+'viz3d.js'),rd(S+'schem.js'),rd(S+'widgets.js'),rd(S+'story.js'),ui,router])
    css=rd(S+'base.css')+rd(S+'extra.css')
    body=rd(S+'body.html')
    desc='An interactive bilingual (English and Chinese) visual textbook on analog LDO (low-dropout regulator) circuit design, from MOSFET basics, current mirrors and error amplifiers to loop stability, PSRR, spec setting for PLL and VCO loads, and verification. Readers rotate 3D schematics, tap circuit diagrams, move sliders in simulators and search chapters.'
    def page(pwa):
        head=f'''<!DOCTYPE html>
<html lang="zh-CN" data-lang="both">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Analog LDO Design 360</title>
<meta name="claude:search" content="{desc}">
<meta name="theme-color" content="#ffffff">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="LDO 360">
'''
        if pwa:head+='<link rel="manifest" href="manifest.webmanifest">\n<link rel="icon" href="icon-192.png">\n<link rel="apple-touch-icon" href="apple-touch-icon.png">\n'
        tail="<script>if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});</script>\n" if pwa else ''
        return head+f'<style>{css}</style>\n</head>\n<body>\n{body}\n<script>\n{js}\n</script>\n{tail}</body>\n</html>\n'
    os.makedirs(ROOT+'/app',exist_ok=True)
    open(ROOT+'/analog-ldo-360.html','w',encoding='utf-8').write(page(False))
    app=page(True);open(ROOT+'/app/index.html','w',encoding='utf-8').write(app)
    v=hashlib.sha1(app.encode()).hexdigest()[:8]
    open(ROOT+'/app/manifest.webmanifest','w').write(json.dumps({"name":"Analog LDO Design 360","short_name":"LDO 360","start_url":"./","scope":"./","display":"standalone","background_color":"#ffffff","theme_color":"#ffffff","icons":[{"src":"icon-192.png","sizes":"192x192","type":"image/png"},{"src":"icon-512.png","sizes":"512x512","type":"image/png"},{"src":"icon-mask-512.png","sizes":"512x512","type":"image/png","purpose":"maskable"}]},indent=1))
    open(ROOT+'/app/sw.js','w').write('''// offline cache: serve from cache, refresh in the background
const C='ldo-360-%s';
const CORE=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('ldo-360-')&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith(caches.open(C).then(c=>c.match(e.request,{ignoreSearch:true}).then(hit=>{const net=fetch(e.request).then(r=>{if(r&&r.ok)c.put(e.request,r.clone());return r}).catch(()=>hit);return hit||net})))});
'''%v)
    icons()
    print(len(ch),'chapters',os.path.getsize(ROOT+'/analog-ldo-360.html'),'bytes')

def icons():
    from PIL import Image,ImageDraw,ImageFont
    def draw(n,pad):
        im=Image.new('RGB',(1024,1024),(31,95,208));d=ImageDraw.Draw(im)
        s=lambda v:int(512+(v-512)*(1-pad))
        L=lambda pts,w=42:d.line([(s(x),s(y)) for x,y in pts],fill='white',width=int(w*(1-pad)),joint='curve')
        # pass transistor symbol with output
        L([(512,170),(512,300),(440,300),(440,480),(512,480),(512,590),(810,590)]);L([(372,300),(372,480)],52);L([(220,390),(360,390)]);L([(400,170),(624,170)])
        d.ellipse([s(482),s(560),s(542),s(620)],fill=(255,190,40))
        try:f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',int(200*(1-pad)))
        except Exception:f=ImageFont.load_default(int(200*(1-pad)))
        d.text((512,s(790)),'LDO 360',font=f,fill='white',anchor='mm')
        return im.resize((n,n),Image.LANCZOS)
    draw(192,0).save(ROOT+'/app/icon-192.png');draw(512,0).save(ROOT+'/app/icon-512.png');draw(512,.22).save(ROOT+'/app/icon-mask-512.png');draw(180,0).save(ROOT+'/app/apple-touch-icon.png')
main()
