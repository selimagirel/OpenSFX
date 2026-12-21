// Four monophonic voices, tick-level arbitration, persistent phase and shift register.
const defaults={pitch:0,speed:100,bend:0,attack:0,tail:100,punch:0,width:0,pulse:100,bass:100,noise:100,grain:0,short:0,arp:0,vib:0,warmth:38,echo:0}
const fields={
 pitch:['Pitch',-12,12,' st'],speed:['Tempo',55,170,'%'],bend:['Slide',-24,24,' st'],attack:['Attack',0,32,' ms'],tail:['Decay',20,150,'%'],punch:['Transient',0,100,'%'],
 width:['Pulse duty',0,3,['Score','12.5%','25%','50%']],pulse:['Pulse level',0,140,'%'],bass:['Triangle',0,140,'%'],noise:['Noise level',0,140,'%'],grain:['Noise pitch',-6,6,''],short:['Noise mode',0,1,['Long','Metal']],
 arp:['Arpeggio',0,4,['Off','Octave','Fifth','Major','Minor']],vib:['Vibrato',0,8,''],warmth:['Warmth',0,100,'%'],echo:['Echo',0,100,'%']
}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),SR=48000,clock=1789773
const periods=[4,8,16,32,64,96,128,160,202,254,380,508,762,1016,2034,4068]
function score(events){
 let rows=[]
 for(let [at,nn,vv,dd] of events)for(let t=0;t<nn.length;t++){
  let r=rows[at+t]??=[[],[],[]],d=dd[t],lane=d==='noise'?2:d==='tri'?1:0
  r[lane].push([nn[t],vv[t],d])
 }
 return Array.from(rows,r=>r?r.flatMap((a,j)=>{a.sort((x,y)=>y[1]-x[1]);return j?[a[0]]:[a[0],a[1]]}):[])
}
function render(rows,p){
 const tick=Math.round(80000/p.speed),len=tick*rows.length,delay=4800
 const y=new Float32Array(len+480+(p.echo?delay*3:0)),phase=[0,0,0,0]
 let reg=1,dc=0,lp=0,lp2=0
 let cutoff=11000*2**(-p.warmth/30),alpha=1-Math.exp(-6.283*cutoff/SR)
 const arp=[[0],[0,12],[0,7],[0,4,7],[0,3,7]][p.arp]
 for(let j=0;j<rows.length;j++){
  let frac=j/Math.max(rows.length-1,1),slide=p.pitch+Math.round(p.bend*frac)+p.vib*.12*Math.sin(j*.74)
  let env=Math.min(1.6,(1+p.punch*.009*Math.exp(-j*.8))*2**((p.tail-100)*frac/28))
  const voices=rows[j].map((event,ch)=>{
   if(!event)return null
   const [n,v,d]=event
   let amp=clamp(Math.round(v*env),0,15)/15
   if(ch===3){
    let want=n*2**(slide/12),best=periods.reduce((b,r,i)=>Math.abs(Math.log(clock/r/want))<Math.abs(Math.log(clock/periods[b]/want))?i:b,0)
    return [clock/periods[clamp(best-p.grain,0,15)]/SR,amp*p.noise*.006,0]
   }
   const freq=440*2**((n+slide+(ch<2?arp[j%arp.length]:0)-69)/12),div=ch===2?32:16
   let hz=clock/div/clamp(Math.round(clock/div/freq),9,2048)
   return [hz/SR,amp*(ch===2?p.bass*.0105:p.pulse*.007),[d,.125,.25,.5][p.width]]
  })
  for(let i=j*tick;i<(j+1)*tick;i++){
   let sum=0
   for(let ch=0;ch<4;ch++){
    let v=voices[ch];if(!v)continue
    let [step,amp,duty]=v,x=0
    for(let z=0;z<4;z++){
     phase[ch]+=step*.25
     while(phase[ch]>=1){
      phase[ch]--
      if(ch===3)reg=(reg>>1)|(((reg^(reg>>(p.short?6:1)))&1)<<14)
     }
     let u=phase[ch]
     x+=ch===3?(reg&1?1:-1):ch===2?(Math.floor(Math.abs(u*2-1)*16)/7.5-1):((u<duty?1:0)-duty)*1.85
    }
    sum+=amp*x*.25
   }
   dc+=.006*(sum-dc);lp+=alpha*(sum-dc-lp);lp2+=alpha*(lp-lp2)
   y[i]=lp2*Math.min(1,i/(16+p.attack*48),(len-1-i)/100)
  }
 }
 if(p.echo)for(let i=len-1;i>=0;i--)for(let n=1;n<=3;n++)y[i+n*delay]+=y[i]*(p.echo*.0055)**n
 let peak=0,energy=0,max=0
 for(let i=0;i<y.length;i++){
  peak=Math.max(peak,Math.abs(y[i]));energy+=y[i]**2
  if(i>=4800)energy-=y[i-4800]**2
  max=Math.max(max,energy)
 }
 const trim=Math.min(.46/(peak||1),.144/Math.sqrt(max/4800||1),1)*Math.min(1,Math.max(...rows.flatMap(r=>r.map((v,i)=>v?(i<2?p.pulse:i===2?p.bass:p.noise):0)),0)/100)
 for(let i=0;i<y.length;i++)y[i]*=trim
 return y
}
function wav(y){
 const a=new Uint8Array(44+2*y.length),d=new DataView(a.buffer)
 for(let [i,s] of [[0,'RIFF'],[8,'WAVEfmt '],[36,'data']])a.set(new TextEncoder().encode(s),i)
 for(let [i,v] of [[4,a.length-8],[16,16],[24,SR],[28,SR*2],[40,a.length-44]])d.setUint32(i,v,true)
 for(let [i,v] of [[20,1],[22,1],[32,2],[34,16]])d.setUint16(i,v,true)
 y.forEach((v,i)=>d.setInt16(44+2*i,Math.round(v*32767),true));return a
}
// Re-scored cues. Each character in a volume string is one tick of a 4-bit envelope.
function arrange(name,original){
 let events=[]
 function emit(at,key,vol,d=.25){
  let seq=Array.from(vol,c=>parseInt(c,16))
  events.push([at,seq.map((_,i)=>Array.isArray(key)?key[i%key.length]:key),seq,seq.map(()=>d)])
 }
 const hiss=(at,r,v)=>emit(at,r.map(x=>1000*x),v,'noise'),low=(at,k,v)=>emit(at,k,v,'tri')
 switch(name){
 case 'Cursor':emit(0,79,'932',.125);low(0,[64,67,67],'c84');break
 case 'Confirm':emit(0,71,'c84');emit(3,78,'eb976431',.5);low(3,59,'c853');break
 case 'Cloud Hop':low(0,[39,46,50,55,59],'fc962');emit(1,[57,61,64,67,69,71,72,73,74,75,76],'dbba9876542',.5);hiss(0,[5,2],'73');break
 case 'Star Coin':emit(0,83,'fb7',.5);emit(3,90,'fdb987654332211',.25);low(0,71,'c81');emit(8,78,'5231',.125);break
 case 'Moonblade':hiss(0,[2,5,9,14,18,11,6,4,2,1,.7],'49effda8652');low(0,[72,65,57,52,48,44,40,38],'59efeb83');emit(4,[90,83,78,72],'b841',.125);emit(6,85,'853221',.125);break
 case 'Arcade Pistol':hiss(0,[18,10,6,3,2,1,.6,.45],'ffda8531');low(0,[68,54,44,40,37,34],'ffa742');emit(0,[75,57,45],'b73',.125);hiss(8,[6,2],'41');break
 case 'Pulse Carbine':emit(0,[92,81,72,65,59,54,50,46,43],'fecba8642',.125);low(0,[62,51,44,42,39],'fda73');hiss(0,[12,6,2],'e93');emit(6,[80,69,60,53,47],'54221',.25);break
 case 'Cinder Orb':low(0,[57,49,44,40,37,35,33,32],'ffeec952');hiss(0,[10,5,3,2,4,2,1,.8,1.5,.8,.6,.5,.7,.45],'ffedcbba986542');emit(1,[45,40,43,38,41,36,39,34],'97655432',.125);hiss(16,[3,1,.5],'521');break
 case 'Prism Break':hiss(0,[16,9,6,3,2],'fc852');low(0,[63,48,42,36],'fd92');[88,93,81,86,74,79,67].forEach((k,i)=>emit([0,2,4,7,10,14,19][i],k,['e951','a631','9441','7421','5321','421','321'][i],.125));break
 case 'Heart Bloom':for(let i=0;i<5;i++){let k=[64,68,71,76,83][i];emit(i*4,k,'b852',.5);emit(i*4+6,k,'4321',.125);low(i*4,k-12,'9742')}emit(20,[76,80,83,88],'766554433221');break
 case 'Slime Bounce':for(let i=0;i<2;i++){low(i*10,[43,39,37,45,54,61,64,58,48],i?'a89875432':'fecfed963');emit(i*10+3,[57,66,73,76,70],i?'54321':'97532',.5)}break
 case 'Phase Dash':hiss(0,[15,10,7,5,4,2,1,.5],'fdca8531');emit(0,[86,74,81,69,76,64,71,59],'da986532',.125);low(0,[63,52,44,38],'ec84');emit(5,[86,74,81,69,76,64,71,59],'54332211',.125);break
 case 'Laser':emit(0,[95,87,81,76,72,68,64,60,56,52,48,44],'feca98765421',.25);break
 default:return original
 }
 return events
}
