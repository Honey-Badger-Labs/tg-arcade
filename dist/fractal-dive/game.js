const voyage=Ferry.read(location.hash)
const $=s=>document.querySelector(s),canvas=$('canvas'),ctx=canvas.getContext('2d')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const log=[
 ['The missing signal','D.O.T. vanished into a spiral. Watch the numbered lights, then tap them in the same order.'],
 ['A second heartbeat','Vera hears a second pulse behind her own. “I think he’s tapping on the glass.”'],
 ['The reef','A thousand little radios grow on the branches. Every one is tuned to the Gazette.'],
 ['The recording','“Vera, if you can hear this, leave the studio light on.” The voice is very small.'],
 ['The last turn','One window in the spiral shines gold. Tap the final sequence to guide D.O.T. home.'],
 ['The light comes home','A warm weight settles on Vera’s shoulder. “You left the light on,” says D.O.T.']
]
const pads=['#8bfff0','#ffc68f','#e5acff','#ff97b0'].map((c,i)=>{
 const b=document.createElement('button')
 b.textContent=i+1
 b.style.cssText='--c:'+c+';--x:'+[25,75,25,75][i]+'%;--y:'+[26,26,74,74][i]+'%'
 b.onclick=()=>tap(i)
 $('#pads').append(b)
 return b
})
let level=0,seq=[],progress=0,clean=0,perfect=true,phase='ready',ticket=0
let x=origin[0],y=origin[1],z=depths[0],palette=0,free=false,best=null
let ac,on=false,pulse=0
try{best=localStorage.getItem('fractal.clean')}catch{}
function note(n,delay=0,length=1.4,volume=.115){
 if(!on||document.hidden)return
 const t=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain()
 o.frequency.value=220*2**((n+level*2)/12)
 g.gain.setValueAtTime(0,t)
 g.gain.linearRampToValueAtTime(volume,t+.028)
 g.gain.exponentialRampToValueAtTime(.0001,t+length)
 o.connect(g).connect(ac.destination);o.start(t);o.stop(t+length+.05)
}
function drone(){
 if(!on||document.hidden)return
 note([-24,-17,-12,-10,-17,-5,-12,-17][pulse++%8],0,4,.045)
}
setInterval(drone,1050)
$('#audio').onclick=async()=>{
 try{
  ac??=new AudioContext()
  if(on)await ac.suspend()
  else await ac.resume()
  on=ac.state==='running'
  $('#audio').textContent=on?'Sound on':'Sound off'
  $('#audio').setAttribute('aria-pressed',on)
  if(on){drone();note(0)}
 }catch{$('#msg').textContent='Sound unavailable. Follow the lights.'}
}
function paint(){
 const n=canvas.width
 ctx.putImageData(new ImageData(render(n,x,y,z,palette),n,n),0,0)
 $('#depth').textContent=z.toLocaleString('en-US',{maximumFractionDigits:1})+'×'
 $('#back').disabled=z<=1
 if(free)$('#action').disabled=z>=400000
}
function centre(){
 ;[x,y]=origin;z=depths[level];paint()
}
function flash(i,ms,bad=false){
 const b=pads[i],id=(b.count||0)+1
 b.count=id
 b.className=bad?'miss':'lit'
 note(bad?-9:[0,4,7,12][i])
 setTimeout(()=>{if(b.count===id)b.className=''},ms)
}
function cancel(){
 ticket++
 pads.forEach(b=>{b.className='';b.count=(b.count||0)+1})
}
function trace(){
 $('#trace').replaceChildren(...seq.map((n,i)=>{
  const b=document.createElement('b')
  b.textContent=i<progress?n+1:'·'
  if(i<progress)b.className='hit'
  return b
 }))
}
function status(msg,button,disabled=false){
 $('#msg').textContent=msg
 $('#action').textContent=button
 $('#action').disabled=disabled
}
function show(){
 if(voyage){
  cancel()
  phase='ready';progress=0
  $('#level').textContent='Night Ferry · 2 / 3'
  $('#heading').textContent=level?'The reply':'A light in the fog'
  $('#story').textContent=level?'The captain flashes the last four beats. Echo them to open the channel.':'Your first four projects are blinking on the water. Watch, then repeat the lights in order.'
  $('#mode').hidden=true
  $('#score').textContent='Burst '+(level+1)+' of 2 · Replays are free'
  status('Four lights · Tap or use keys 1–4','Play signal')
  trace();centre();return
 }
 cancel()
 phase='ready';progress=0
 $('#level').textContent=free?'Free dive':level===5?'Signal restored':'Signal 0'+(level+1)+' / 05'
 $('#heading').textContent=free?'Seahorse Valley':log[level][0]
 $('#story').textContent=free?'Tap any detail to centre it and zoom in. Try the edges where light meets darkness.':log[level][1]
 $('#pads').hidden=free||level===5
 $('#trace').hidden=free||level===5
 $('#back').hidden=$('#home').hidden=!free
 $('#sea').classList.toggle('free',free)
 $('#mode').textContent=free?'Return to story':'Explore'
 $('#score').textContent='Perfect rounds '+clean+' / 5'+(best!==null?'   ·   Best '+best+' / 5':'')
 if(free)status('No timer. Follow the spiral.','Zoom in')
 else if(level===5)status(clean===5?'★★★★★ Flawless rescue!':'Rescue complete · '+clean+' perfect rounds','Dive again')
 else status(seq.length+' lights · Match on your first try for a star.','Play signal')
 trace();centre()
}
function generate(){
 if(voyage){seq=Ferry.lights(voyage).slice(level*4,level*4+4);perfect=true;return}
 seq=[]
 for(let i=0;i<level+3;i++){
  const choices=[0,1,2,3].filter(n=>n!==seq.at(-1))
  seq.push(choices[Math.floor(Math.random()*choices.length)])
 }
 perfect=true
}
function play(){
 cancel()
 const token=ticket
 phase='watch';progress=0;trace()
 status('Watch the lights…','Playing…',true)
 seq.forEach((n,i)=>setTimeout(()=>{
  if(ticket!==token)return
  flash(n,475)
  $('#msg').textContent='Watch · '+(n+1)
 },320+i*730))
 setTimeout(()=>{
  if(ticket!==token)return
  phase='repeat';status('Your turn · Tap the lights in order.','Replay signal')
 },280+seq.length*730)
}
function tap(i){
 if(free||phase!=='repeat')return
 if(seq[progress]!==i){
  perfect=false;progress=0;trace();flash(i,400,true)
  status('Try from the start, or replay the signal.','Replay signal')
  return
 }
 flash(i,270);progress++;trace()
 if(progress!==seq.length){$('#msg').textContent=progress+' of '+seq.length+' matched';return}
 phase='passed'
 if(voyage){
  $('#score').textContent=level?'Both bursts recovered':'First burst recovered'
  status(level?'The channel is open!':'A voice answers through the static.',level?'Open Star Choir →':'Listen deeper')
  ;[0,7,12,16].forEach((n,j)=>note(n,.16+j*.14))
  return
 }
 if(perfect)clean++
 $('#score').textContent='Perfect rounds '+clean+' / 5'
 status(perfect?'★ Perfect round!':'Signal restored!',level===4?'Bring D.O.T. home':'Dive deeper')
 ;[0,7,12,16].forEach((n,j)=>note(n,.16+j*.14))
}
function zoom(f,dx=0,dy=0){
 if(!free)return
 const next=Math.min(400000,Math.max(1,z*f))
 if(next===z)return
 x+=dx*3.4/z;y-=dy*3.4/z;z=next
 paint();note(Math.round(Math.log2(z)))
}
canvas.onclick=e=>{
 const r=canvas.getBoundingClientRect()
 zoom(2,(e.clientX-r.left)/r.width-.5,(e.clientY-r.top)/r.height-.5)
}
$('#back').onclick=()=>zoom(.5)
$('#home').onclick=centre
$('#colour').onclick=()=>{palette=(palette+1)%palettes.length;paint()}
$('#mode').onclick=()=>{
 if(!free&&phase==="passed"){advance()}
 free=!free;show()
}
function advance(){
 level++
 if(level===5){
  best=Math.max(Number(best),clean)
  try{localStorage.setItem('fractal.clean',best)}catch{}
  seq=[]
 }else generate()
}
$('#action').onclick=()=>{
 if(free)return zoom(2)
 if(level===5){level=clean=0;generate();show();return}
 if(phase!=='passed')return play()
 if(voyage&&level===1){location.href='../star-choir/index.html#ferry='+voyage;return}
 advance()
 const old=canvas.toDataURL()
 const factor=depths[level]/z
 show()
 if(!reduced.matches){
  const layer=new Image()
  layer.src=old
  layer.style.cssText='position:absolute;inset:0;width:100%;pointer-events:none'
  $('#sea').append(layer)
  layer.animate([{transform:'scale(1)'},{transform:'scale('+factor+')',opacity:0}],{duration:1050,easing:'ease-in-out'}).onfinish=()=>layer.remove()
 }
 if(level===5){
  ;[0,4,7,12,16,19,24].forEach((n,j)=>note(n,j*.18,3))
  if(!reduced.matches)for(let j=0;j<54;j++){
   const s=document.createElement('span')
   s.style.cssText='position:absolute;left:50%;top:50%;color:#fff3bc;pointer-events:none'
   s.textContent='✦';$('#sea').append(s)
   const a=j*2.4,d=12+j%15
   s.animate([{transform:'scale(0)'},{transform:'translate('+Math.cos(a)*d+'vmin,'+Math.sin(a)*d+'vmin)',opacity:0}],{duration:1700+j*24}).onfinish=()=>s.remove()
  }
 }
}
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.repeat)return
 if(!free&&/^[1-4]$/.test(e.key))tap(Number(e.key)-1)
 if(free&&e.key.startsWith('Arrow')){
  e.preventDefault()
  x+=.72/z*((e.key==='ArrowRight')-(e.key==='ArrowLeft'))
  y+=.72/z*((e.key==='ArrowUp')-(e.key==='ArrowDown'))
  paint()
 }
})
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&phase==='watch'){cancel();phase='ready';status('Paused · Play the signal again.','Play signal')}
 if(on)document.hidden?ac.suspend():ac.resume()
})
generate();show()
