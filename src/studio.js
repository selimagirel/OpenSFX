function peaks(y){
 let w=Array(100).fill(0)
 y.forEach((v,i)=>{let j=Math.floor(i*100/y.length);w[j]=Math.max(w[j],Math.round(102*Math.abs(v)))})
 return w
}
const rows=scores.map(([,n,s])=>score(arrange(n,s)))
function valid(p){return p&&Object.keys(fields).every(k=>Number.isInteger(p[k])&&p[k]>=fields[k][1]&&p[k]<=fields[k][2])}
const storage=i=>'chip-v1-'+scores[i][1]
const states=rows.map((_,i)=>{
 let data;try{data=JSON.parse(localStorage.getItem(storage(i)))}catch{}
 return {p:valid(data?.p)?data.p:{...defaults},locks:new Set(Array.isArray(data?.locks)?data.locks:[]),options:[],index:-1}
})
const bank=scores.map(([g,n],i)=>{let y=render(rows[i],states[i].p);return [g,n,y.length/SR,peaks(y)]})
const $=s=>document.querySelector(s),cats=[...new Set(bank.map(a=>a[0]))],colors=['8bbaff','65e5d1','ffa174','ff7485','c098ff','ffd265','fa8db8','b8e878','72ceff','ff9060','71ebec','f0b6ff'],color=i=>'#'+colors[cats.indexOf(bank[i][0])]
let chosen=0,cat='All sounds',visible=[],fav=new Set(),serial=0,ctx,source,gain,timer,loop=false
try{fav=new Set(JSON.parse(localStorage.getItem('opensfx-stars')||'[]'))}catch{}
const paint=k=>k.style.setProperty('--v',100*(k.value-Number(k.min||0))/((+k.max||100)-(+k.min||0))+'%')
document.addEventListener('input',e=>{if(e.target.type==='range')paint(e.target)})
const icons=['01000/11100/11110/11111/10100/00010','00100/01110/11111/00100/00100/01110','0000011/0000111/0001110/1011100/0111000/0011000/1100100','0111111/1111111/1111000/1101000/1100000','0001000/0011000/0111111/1111111/0011100/0011000/0010000','0011100/0111110/1101111/1101111/1101111/0111110/0011100','0110110/1111111/1111111/0111110/0011100/0001000','0100010/0011100/0111110/1101011/1111111/1011101/0100010','0011100/0111110/0011100/0111110/1111111/0001000/0001000','1001001/0101010/0011100/1111111/0011100/0101010/1001001','0011100/0100010/1111111/1111111/0010100/0100010','0011111/0010001/0010001/0010111/1110111/1110000']
function art(c,i){
 let g=c.getContext('2d'),idx=cats.indexOf(bank[i][0]),name=bank[i][1],symbol=icons[idx]
 if(/Gem|Prism|Ice/.test(name))symbol='0111110/1111111/1111111/0111110/0011100/0001000'
 if(/Fire|Cinder|Campfire/.test(name))symbol='0001000/0001100/0101110/0111110/1111111/1111111/0111110'
 if(/Key/.test(name))symbol='0111000/1101100/1101100/0111100/0000110/0000011/0000110'
 if(/Star Coin/.test(name))symbol=icons[5]
 if(/Confirm/.test(name))symbol='0000001/0000011/0000110/1101100/0111000/0010000'
 if(/Cancel/.test(name))symbol='1100011/0110110/0011100/0001000/0011100/0110110/1100011'
 if(/Laser|Arrow/.test(name))symbol='0000100/0000010/1111111/0000010/0000100'
 const extra={
 'Thunderbolt':'0000110/0001100/0011000/0111110/0001100/0011000/0110000',
 'Mana Charge':'0001000/0011100/0111110/0110110/1101011/0111110/0011100',
 'Portal':'0011100/0100010/1100011/1100011/1100011/0100010/0011100',
 'Hex':'0111110/1101011/1111111/1001001/0111110/0010100',
 'Potion':'0011100/0001000/0011100/0100010/1111111/1111111/0111110',
 'Chest Open':'0111110/1111111/1000001/1111111/1110111/1111111',
 'Reload':'0011100/0011100/0011100/0011100/0011100/0000000/0011100',
 'Iron Parry':'1001001/1111111/1111111/1111111/0111110/0011100/0001000',
 'Ground Slam':'1111100/1111100/1111100/0010000/0010000/0010000',
 'Text Blip':'1111111/1111111/1010101/1111111/0011000/0010000',
 'Menu Open':'1111111/0000000/1111111/0000000/1111111',
 'Locked':'0011100/0100010/0100010/1111111/1110111/1110111/1111111',
 'Wall Slide':'0100001/0111001/0111001/0100001/0100001/0100001',
 'Landing':'0001000/0001000/0111110/0011100/0001000/0000000/1111111',
 'Grass Step':'0000001/1001010/0101010/0111110/0011100/1111111',
 'Stone Step':'0001100/0011110/0111110/1111111/1111111',
 'Low HP':'0001000/0001000/0001000/0001000/0000000/0001000',
 'Shield Up':'0111110/1111111/1101011/1111111/0111110/0011100/0001000',
 'Extra Life':icons[6],'Crown Up':'1001001/1101011/1111111/0111110/0111110',
 'Water Drop':'0001000/0011100/0011100/0111110/1111111/0111110',
 'Radar':'0001000/0111110/0100010/1101011/0100010/0111110/0001000'}
 symbol=extra[name]||symbol
 let lines=symbol.split('/'),h=lines.length,w=lines[0].length
 c.width=36;c.height=28
 const shade=f=>'rgb('+color(i).slice(1).match(/../g).map(v=>Math.round(parseInt(v,16)*f)).join(',')+')'
 for(let layer=0;layer<2;layer++)lines.forEach((r,y)=>[...r].forEach((v,x)=>{
 if(+v){const a=18-Math.ceil(w*1.5)+x*3,b=14-Math.ceil(h*1.5)+y*3
 if(!layer){g.fillStyle='#03040a';g.fillRect(a-1,b-1,5,6);return}
 g.fillStyle=shade(.62);g.fillRect(a,b,3,3);g.fillStyle=shade(.95);g.fillRect(a,b,r[x+1]==1?3:2,lines[y+1]?.[x]==1?3:2)
 if(lines[y-1]?.[x]!=1){g.fillStyle=shade(1.48);g.fillRect(a,b,2,1)}
 }}))
}
function wave(c,w,col){
 const g=c.getContext('2d');g.clearRect(0,0,c.width,100);g.fillStyle=col
 w.forEach((v,i)=>g.fillRect(i*c.width/w.length,49-v,c.width/w.length*.69,2*v+2))
}
$('#category').innerHTML=['All sounds',...cats].map(s=>'<option>'+s+'</option>').join('')
function filter(){stopAudio();draw();if(visible.length)select(visible[0])}
$('#category').onchange=e=>{cat=e.target.value;$('#q').value='';filter()}
$('#stars').onclick=()=>{$('#stars').classList.toggle('on');filter()}
function draw(){
 $('#category').value=cat;$('#grid').innerHTML='';visible=[]
 bank.forEach(([group,n,d,w],i)=>{
 if(!(cat==='All sounds'||cat===group)||$('#stars').classList.contains('on')&&!fav.has(i)||!(group+' '+n).toLowerCase().includes($('#q').value.toLowerCase().trim()))return
 visible.push(i)
 let tile=document.createElement('div');tile.className='tile'
 tile.innerHTML='<button class="pad '+(chosen===i?'active':'')+'" data-i="'+i+'"><canvas></canvas>'+n+'<canvas class=mini width=300 height=100></canvas></button><button aria-label="Favorite '+n+'" class="fav '+(fav.has(i)?'on':'')+'">'+(fav.has(i)?'★':'☆')+'</button>'
 tile.firstChild.onclick=()=>play(i)
 tile.lastChild.onclick=()=>{fav.has(i)?fav.delete(i):fav.add(i);try{localStorage.setItem('opensfx-stars',JSON.stringify([...fav]))}catch{}let top=$('#grid').scrollTop;draw();$('#grid').scrollTop=top}
 art(tile.querySelector('canvas'),i);wave(tile.querySelector('.mini'),w,color(i));$('#grid').append(tile)
 })
 $('#count').textContent=visible.length;$('#all').disabled=!visible.length
 if(!visible.length)$('#grid').textContent='No matching sounds.'
}
let samples,anim,startAt
function scope(y){
 samples=y;cancelAnimationFrame(anim)
 const c=$('#scope canvas'),g=c.getContext('2d'),w=c.width=Math.round(c.clientWidth*2),h=c.height=Math.round(c.clientHeight*2)
 const bars=Math.max(1,Math.floor(w/11)),amp=new Float32Array(bars)
 y.forEach((v,i)=>{let j=Math.floor(i*bars/y.length);amp[j]=Math.max(amp[j],Math.abs(v))})
 const gradient=g.createLinearGradient(0,0,w,0);gradient.addColorStop(0,'#68fac8');gradient.addColorStop(.5,'#65dfff');gradient.addColorStop(1,'#bc97ff')
 const time=y.length/SR
 $('#times').innerHTML=Array.from({length:6},(_,j)=>'<span>'+Math.round(time*200*j)+' ms</span>').join('')
 const scale=h*.42/Math.max(.15,...amp)
 function frame(){
  let progress=source&&ctx?Math.max(0,(ctx.currentTime-startAt)/time):0
  if(loop)progress%=1
  g.clearRect(0,0,w,h);g.fillStyle='#ffffff28';g.fillRect(0,h/2,w,1)
  g.fillStyle=gradient
  amp.forEach((v,j)=>{let a=Math.max(2,Math.round(v*scale));g.fillRect(Math.round(j*w/bars),Math.round(h/2)-a,7,a*2)})
  if(source){g.fillStyle='#ffffff1a';g.fillRect(0,0,progress*w,h);g.fillStyle='white';g.fillRect(progress*w,0,3,h);anim=requestAnimationFrame(frame)}
 }
 frame()
}
new ResizeObserver(()=>{if(samples)scope(samples)}).observe($('#scope'))
function lanes(){
 const rs=rows[chosen],p=state().p;$('#lanes').innerHTML=''
 ;['Pulse 1 ','Pulse 2 ','Triangle','Noise   '].forEach((name,i)=>{
 let box=document.createElement('div');box.innerHTML='<span style="white-space:pre">'+name+'</span><canvas width=900 height=32></canvas>';$('#lanes').append(box)
 let g=box.lastChild.getContext('2d');g.fillStyle='#242337';g.fillRect(0,16,900,1)
 g.fillStyle=['#67f7cb','#70c9ff','#c199fa','#ffb96b'][i]
 rs.forEach((r,t)=>{if(!r[i])return;let [k,v]=r[i];g.globalAlpha=Math.min(1,v/12*(i<2?p.pulse:i===2?p.bass:p.noise)/100);let height=i===3?Math.log2(k/400)*4:(k-30)*.3;g.fillRect(900*t/rs.length,24-clamp(height,0,22),Math.max(2,900/rs.length-2),7)})
 })
}
$('#lines').classList.add('on')
$('#lines').onclick=()=>$('#lines').classList.toggle('on',!$('#stage').classList.toggle('plain'))
$('#focus').onclick=()=>$('main').classList.toggle('focus')
$('#loop').onclick=()=>{loop=$('#loop').classList.toggle('on');if(source)source.loop=loop}
for(let [id,d] of [['prev',-1],['next',1]])$('#'+id).onclick=()=>{if(visible.length)play(visible[(visible.indexOf(chosen)+d+visible.length)%visible.length])}
lucide.createIcons()

let tab=0
const state=()=>states[chosen],say=t=>$('#hint').textContent=t
function persist(){
 let {p,locks}=state()
 try{localStorage.setItem(storage(chosen),JSON.stringify({p,locks:[...locks]}))}catch{say('Storage unavailable. Save a preset file to keep your edits.')}
}
function display(){
 const s=state(), keys=Object.keys(fields).slice(tab*6,tab*6+6)
 $('#group').textContent=['Timing & envelope','Chip channels','Modulation & tone'][tab]
 const knobs=$('#knobs');knobs.replaceChildren()
 document.querySelectorAll('#tabs button').forEach((b,j)=>b.classList.toggle('on',j===tab))
 for(const k of keys){
  const [title,min,max,unit]=fields[k],box=document.createElement('div')
  box.innerHTML='<output></output><input type=checkbox aria-label="Lock '+title+'"><label for="'+k+'">'+title+'</label><input id="'+k+'" type=range min="'+min+'" max="'+max+'">'
  let [lock,input]=box.querySelectorAll('input')
  lock.title="Lock "+title;lock.checked=s.locks.has(k);lock.onchange=()=>{if(lock.checked)s.locks.add(k);else s.locks.delete(k);s.options=[];choices();persist()}
  input.value=s.p[k]
  const update=()=>box.firstChild.value=Array.isArray(unit)?unit[+input.value]:input.value+unit
  update();paint(input)
  input.oninput=()=>{s.p[k]=+input.value;update();s.options=[];choices();refresh()}
  input.onchange=()=>{persist();audition(s.p)}
  knobs.append(box)
 }
 choices()
}
function refresh(){
 let y=render(rows[chosen],state().p),w=peaks(y)
 bank[chosen][3]=w;const mini=$('.pad.active .mini');if(mini)wave(mini,w,color(chosen));scope(y);lanes();$('#duration').value=(y.length/SR).toFixed(3)+' s'
}
function select(i){
 chosen=i;let [g,n]=bank[i]
 $('#tag').textContent=g+'   ·   '+rows[i].length+' ticks   ·   4 channels';$('h1').textContent=n;const pad=$('#grid .pad[data-i="'+i+'"]'),grid=$('#grid')
 if(pad){const r=pad.getBoundingClientRect(),g=grid.getBoundingClientRect()
 if(r.bottom>g.bottom||r.top<g.top)grid.scrollTop+=r.top-g.top-(g.height-r.height)/2
 if(r.left<g.left||r.right>g.right)grid.scrollLeft+=r.left-g.left}
 document.querySelectorAll('.pad').forEach(b=>b.classList.toggle('active',+b.dataset.i===i))
 display();refresh();if(!state().options.length&&!state().locks.size)$('#mutate').click()
}
function stopAudio(){serial++;clearTimeout(timer);if(source){source.onended=null;source.stop();source=null}$('#listen').classList.remove('playing')}
async function audition(p,list=[]){
 stopAudio();let id=serial,y=render(rows[chosen],p)
 if(!ctx){ctx=new AudioContext();gain=ctx.createGain();gain.connect(ctx.destination)}
 await ctx.resume();if(id!==serial)return
 let buffer=ctx.createBuffer(1,y.length,SR);buffer.copyToChannel(y,0)
 gain.gain.value=$('#vol').value/100;source=ctx.createBufferSource();source.buffer=buffer;source.connect(gain)
 $('#listen').classList.add('playing')
 source.onended=()=>{if(id!==serial)return;source=null;$('#listen').classList.remove('playing');if(!list.length)refresh();if(list.length)timer=setTimeout(()=>play(list.shift(),list),310)}
 source.loop=loop;startAt=ctx.currentTime;source.start();scope(y)
}
function play(i,list=[]){select(i);audition(state().p,list)}
function choices(){
 const s=state(),box=$('#choices');box.replaceChildren()
 say(s.options.length?'Select a take to apply it. Base restores your starting sound.':'')
 s.options.forEach((p,j)=>{
  const b=document.createElement('button');b.innerHTML='<canvas width=180 height=100></canvas>'+(j?'Take '+j:'Base');wave(b.firstChild,peaks(render(rows[chosen],p)),j===s.index?'#67f7cb':'#9492bd');b.className=j===s.index?'on':''
  b.onclick=()=>{s.index=j;s.p={...p};display();refresh();persist();audition(p)}
  box.append(b)
 })
}
$('#amount').oninput=()=>$('#strength').value=$('#amount').value+'%'
$('#mutate').onclick=()=>{
 const s=state(),amount=+$('#amount').value/100
 const limits={pitch:9,speed:46,bend:15,attack:12,tail:62,punch:80,width:3,pulse:52,bass:60,noise:60,grain:5,short:1,arp:4,vib:6,warmth:48,echo:40}
 const keys=Object.keys(fields).filter(k=>!s.locks.has(k))
 const seen=new Set()
 function signature(p){
  let y=render(rows[chosen],p),hash=17,peak=0
  for(let i=0;i<y.length;i+=5){hash=Math.imul(hash,31)+Math.round(y[i]*32767)|0;peak=Math.max(peak,Math.abs(y[i]))}
  return peak>.01?hash:null
 }
 s.options=[{...s.p}];s.index=0;seen.add(signature(s.p))
 for(let attempt=0;attempt<80&&keys.length&&s.options.length<7;attempt++){
  let p={...s.p}
  for(let k of keys){
   if(Math.random()>(keys.length<=3?.9:['arp','short','echo','vib'].includes(k)?.25:.56))continue
   let [,lo,hi]=fields[k],change=Math.ceil(Math.random()*limits[k]*amount)
   p[k]=clamp(p[k]+(Math.random()<.5?-change:change),lo,hi)
  }
  const hash=signature(p)
  if(hash!==null&&!seen.has(hash)){seen.add(hash);s.options.push(p)}
 }
 choices()
 if(s.options.length<7)say('Generated '+(s.options.length-1)+' distinct takes. Unlock more controls or increase Amount for more variety.')
}
$('#vol').oninput=()=>{if(gain)gain.gain.value=$('#vol').value/100}
document.querySelectorAll('#tabs button:not(#reset)').forEach((b,j)=>b.onclick=()=>{tab=j;display()})
$('#reset').onclick=()=>{let s=state();s.p={...defaults};s.options=[];play(chosen);persist()}
$('#q').oninput=()=>{stopAudio();draw();if(visible.length)select(visible[0])}
$('#listen').onclick=()=>audition(state().p);$('#stop').onclick=()=>{stopAudio();refresh()};$('#all').onclick=()=>{loop=false;$('#loop').classList.remove('on');play(visible[0],visible.slice(1))}
$('#compare').onclick=()=>audition(defaults)
onkeydown=e=>{if(e.key==='Escape')stopAudio();if(e.code==='Space'&&!e.repeat&&!e.target.matches('input,button')){e.preventDefault();audition(state().p)}}
function download(data,ext,type){
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=bank[chosen][1].replaceAll(' ','-')+'-chip'+ext;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
$('#save').onclick=()=>download(wav(render(rows[chosen],state().p)),'.wav','audio/wav')
$('#store').onclick=()=>download(JSON.stringify({version:1,sound:bank[chosen][1],p:state().p,locks:[...state().locks]},null,2),'.json','application/json')
$('#load').onclick=()=>$('#file').click()
$('#file').onchange=async e=>{
 try{
  const data=JSON.parse(await e.target.files[0].text()),i=bank.findIndex(b=>b[1]===data.sound)
  if(data.version!==1||i<0||!valid(data.p)||!Array.isArray(data.locks))throw Error()
  states[i]={p:data.p,locks:new Set(data.locks),options:[],index:-1}
  $('#stars').classList.remove('on');cat=bank[i][0];$('#q').value='';draw();play(i);persist()
 }catch{say('Choose a valid OpenSFX Chip preset JSON file.')}finally{e.target.value=''}
}
document.querySelectorAll('input[type=range]').forEach(paint);draw();select(bank.findIndex(b=>b[1]==='Star Coin'))
