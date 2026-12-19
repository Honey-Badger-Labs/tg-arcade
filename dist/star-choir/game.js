const $=s=>document.querySelector(s), names=['Lyra','Vela','Orion'], colors=['#76f9e4','#ffc674','#ed98ff']
const levels=[...chapters,daily(new Date().toISOString().slice(0,10))]
const pick=$('#pick'),end=$('#ending'),canvas=$('canvas'),ctx=canvas.getContext('2d')
const calm=matchMedia('(prefers-reduced-motion: reduce)')
let level,goal,rows,historyStack,par,best,key,won,beat=0,started=0,audio,sound=false
levels.forEach(([title],i)=>pick.add(new Option(i<5?(i+1)+' · '+title:title,i)))
names.forEach((name,i)=>{
 const el=document.createElement('div')
 el.className='track'
 el.style.setProperty('--c',colors[i])
 el.innerHTML='<div class="row"><b>'+name+'</b><span></span></div><div class="row"><button aria-label="Move '+name+' left">‹</button><div class="beats" role="img">'+'<i></i>'.repeat(8)+'</div><button aria-label="Move '+name+' right">›</button></div>'
 el.querySelectorAll('button').forEach((b,d)=>b.onclick=()=>{
  if(won)return
  historyStack.push(rows.slice())
  rows[i]=shift(rows[i],d?1:-1)
  paint()
 })
 $('#tracks').append(el)
})
const voyage=Ferry.read(location.hash),shared=Ferry.parse(location.hash)
const seed=voyage?Ferry.music(voyage):shared||[0,0,0]
let studio=false,draft=seed.slice()
pick.add(new Option(voyage?'Night Ferry':shared?'Shared tune':'Free studio',levels.length))
if(voyage||shared)pick.selectedIndex=levels.length
names.forEach((name,i)=>{
 const label=document.createElement('b'),line=document.createElement('div')
 label.textContent=name
 line.className='notes'
 line.style.setProperty('--ink',colors[i])
 for(let j=0;j<8;j++){
  const b=document.createElement('button')
  b.textContent=j+1
  b.setAttribute('aria-label',name+' beat '+(j+1))
  b.onclick=()=>{
   historyStack.push(rows.slice())
   rows[i]^=1<<j
   if(sound&&(rows[i]>>j&1))strike([12,7,0][i]+[0,2,4,7,9,7,4,2][j])
   paint()
  }
  line.append(b)
 }
 $('#keys').append(label,line)
})
function replaceNotes(notes){
 historyStack.push(rows.slice())
 rows=notes.slice()
 paint()
}
$('#wipe').onclick=()=>replaceNotes([0,0,0])
$('#restore').onclick=()=>replaceNotes(seed)
$('#share').onclick=async()=>{
 const link=location.href.split('#')[0]+Ferry.encode(rows)
 try{await navigator.clipboard.writeText(link);$('#notice').textContent='Tune link copied. Send it to a friend.'}
 catch{const input=$('#tune');input.hidden=false;input.value=link;input.select();$('#notice').textContent='Copy the selected link.'}
}
function start(){
 studio=pick.selectedIndex===levels.length
 $('#studio').hidden=!studio
 $('#tracks').hidden=$('#hint').hidden=$('#reset').hidden=studio
 $('#tune').hidden=true
 $('#instructions').textContent=studio?'Tap a beat to add or remove a note. Switch transmissions above to play the puzzles.':'Slide each row until every dot sits inside a ring. The beats wrap around.'
 if(studio){
  rows=draft.slice();goal=[0,0,0];historyStack=[];beat=7
  $('#story').textContent=voyage?'Night Ferry · 3 / 3 · The ferry is home. As Naledi steps ashore, the streetlights play your eight projects in order. Turn on sound to hear the city.':shared?'A transmission for you. Make it yours.':'Three orbits. Eight beats. Write your own transmission.'
  paint();return
 }
 level=levels[pick.selectedIndex]
 goal=level[1]
 rows=goal.map((m,i)=>shift(m,level[2][i]))
 historyStack=[]
 par=rows.reduce((sum,m,i)=>sum+Math.abs(correction(m,goal[i])),0)
 key='choir.v1.'+level[0]
 best=0
 try{best=Number(localStorage.getItem(key))||0}catch{}
 $('#story').textContent=level[3]
 paint()
}
function beats(mask){return Array.from({length:8},(_,j)=>mask>>j&1?j+1:null).filter(Boolean).join(', ')}
function paint(){
 if(studio){
  draft=rows.slice();won=false;end.hidden=true
  $('#undo').parentElement.hidden=false
  $('#undo').disabled=!historyStack.length
  $('#notice').textContent=$('#best').textContent=''
  $('#tune').hidden=true
  $('#score').textContent=rows.reduce((s,m)=>s+m.toString(2).split('1').length-1,0)+' notes · 8 beats'
  document.querySelectorAll('#keys button').forEach((b,j)=>b.setAttribute('aria-pressed',!!(rows[j>>3]>>(j%8)&1)))
  draw(performance.now());return
 }
 won=rows.every((m,i)=>m===goal[i])
 const moves=historyStack.length
 $('#notice').textContent=''
 document.querySelectorAll('.track').forEach((el,i)=>{
  el.querySelector('span').textContent=rows[i]===goal[i]?'✓ In tune':'Align beats'
  el.querySelector('.beats').ariaLabel='Dots '+beats(rows[i])+'. Rings '+beats(goal[i])
  el.querySelectorAll('i').forEach((cell,j)=>cell.className=(rows[i]>>j&1?'note ':'')+(goal[i]>>j&1?'target':''))
  el.querySelectorAll('button').forEach(b=>b.disabled=won)
 })
 $('#score').textContent=moves+' moves · Par '+par
 $('#undo').disabled=!moves
 $('#undo').parentElement.hidden=won
 end.hidden=!won
 if(won){
  started=performance.now()
  if(!best||moves<best){
   best=moves
   try{localStorage.setItem(key,best)}catch{}
  }
  $('#ending b').textContent=moves===par?'★★★ Perfect harmony':moves<=par+2?'★★ Clear signal':'★ Signal recovered'
  $('#ending h2').textContent=level[4]
  $('#ending p').textContent=level[5]
  $('#next').textContent=pick.selectedIndex===5?'Replay story':pick.selectedIndex===4?'Daily signal':'Next signal'
  $('#next').focus({preventScroll:true})
  end.scrollIntoView({block:'nearest',behavior:calm.matches?'instant':'smooth'})
  if(sound) [0,4,7,12,16].forEach((n,i)=>strike(n+12,i*.11))
 }
 $('#best').textContent=best?'Best '+best:''
 draw(performance.now())
}
pick.onchange=start
$('#reset').onclick=start
$('#repeat').onclick=()=>{start();pick.focus()}
$('#next').onclick=()=>{pick.selectedIndex=(pick.selectedIndex+1)%levels.length;start();window.scrollTo(0,0)}
$('#undo').onclick=()=>{if(historyStack.length){rows=historyStack.pop();paint()}}
$('#hint').onclick=()=>{
 const i=rows.findIndex((m,j)=>m!==goal[j]),d=correction(rows[i],goal[i])
 $('#notice').textContent='Move '+names[i]+' '+Math.abs(d)+' beat'+(Math.abs(d)>1?'s':'')+(d<0?' left.':' right.')
}
function strike(n,delay=0){
 const t=audio.currentTime+delay
 for(const ratio of [1,2.01,3.99]){
  const o=audio.createOscillator(),v=audio.createGain()
  o.frequency.value=130.813*2**(n/12)*ratio
  v.gain.setValueAtTime(0,t)
  v.gain.linearRampToValueAtTime(.085/(ratio*ratio),t+.008)
  v.gain.exponentialRampToValueAtTime(.00001,t+2.4/ratio)
  o.connect(v).connect(audio.destination)
  o.start(t);o.stop(t+2.5)
 }
}
$('#play').onclick=async()=>{
 try{
  audio??=new AudioContext()
  if(sound)await audio.suspend()
  else await audio.resume()
  sound=audio.state==='running'
  $('#play').textContent=sound?'Mute':'Play sound'
  $('#play').setAttribute('aria-pressed',sound)
  if(sound)tick()
 }catch{$('#notice').textContent='Sound unavailable. You can still solve every signal.'}
}
document.addEventListener('visibilitychange',()=>{
 if(sound)document.hidden?audio.suspend():audio.resume()
})
function tick(){
 if(document.hidden)return
 beat=(beat+1)%8
 document.querySelectorAll(studio?'#keys button':'.beats i').forEach((cell,j)=>cell.classList.toggle('now',j%8===beat&&(!calm.matches||sound)))
 if(sound)rows.forEach((mask,i)=>{if(mask>>beat&1)strike([12,7,0][i]+[0,2,4,7,9,7,4,2][beat])})
 if(!calm.matches||sound)draw(performance.now())
}
const sky=document.createElement('canvas')
sky.width=900;sky.height=720
const c=sky.getContext('2d')
function disc(g,x,y,r,color){
 g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill()
}
function glow(g,x,y,r,color){
 const grad=g.createRadialGradient(x,y,0,x,y,r)
 grad.addColorStop(0,color);grad.addColorStop(1,color.slice(0,7)+'00')
 disc(g,x,y,r,grad)
}
glow(c,370,410,320,'#7933cd88');glow(c,600,280,270,'#2562bc88')
for(let j=0;j<1250;j++){
 const x=Math.random()*900,y=Math.random()*720
 if(((x-450)/440)**2+((y-360)/350)**2<1)disc(c,x,y,Math.random()**5*2.3+.45,'#f3eaffaa')
}
function draw(t){
 ctx.clearRect(0,0,900,720);ctx.drawImage(sky,0,0)
 ctx.save();ctx.translate(450,360);ctx.rotate(-.39)
 rows.forEach((mask,i)=>{
  const r=178+119*i,col=colors[i]
  ctx.beginPath();ctx.ellipse(0,0,r,r*.61,0,0,2*Math.PI)
  ctx.strokeStyle=col+'99';ctx.lineWidth=2;ctx.stroke()
  for(let j=0;j<8;j++){
   const a=j*Math.PI/4-1.57+i*.27,x=r*Math.cos(a),y=r*.61*Math.sin(a)
   const active=j===beat&&(!calm.matches||sound)
   if(goal[i]>>j&1){ctx.beginPath();ctx.arc(x,y,21,0,7);ctx.strokeStyle=col;ctx.lineWidth=3;ctx.stroke()}
   if(mask>>j&1){
    glow(ctx,x,y,active?65:34,col)
    disc(ctx,x,y,active?15:11,col);disc(ctx,x-4,y-4,4,'white')
   }else disc(ctx,x,y,4,col+'88')
  }
 })
 glow(ctx,0,0,175,'#ff9b42');glow(ctx,0,0,95,'#fff680')
 disc(ctx,0,0,52,'#fff3b3');glow(ctx,-9,-12,46,'#ffffff')
 const p=(t-started)/1900
 if(won&&!calm.matches&&p<1){
  for(let j=0;j<96;j++){
   const a=j*2.4,r=(90+j%7*45)*Math.sqrt(p)
   disc(ctx,r*Math.cos(a),r*Math.sin(a),5*(1-p),colors[j%3])
  }
  requestAnimationFrame(frame)
 }
 ctx.restore()
}
let lastFrame=-1
function frame(t){if(won&&lastFrame!==t){lastFrame=t;draw(t)}}
start()
setInterval(tick,400)
