const longEdition=new URLSearchParams(location.search).get('bay')==='1'
const night=!longEdition&&new URLSearchParams(location.search).get('night')==='1'
const $=q=>document.querySelector(q),key=longEdition?'sustaincity.bay.1':night?'sustaincity.ferry.1':'sustaincity.1'
let moves=[],hard=false,selected=0,choice=0,sound=false,audio,bests=[null,null]
try{
 const saved=JSON.parse(localStorage.getItem(key))
 if(saved && typeof saved.hard==="boolean" && Array.isArray(saved.bests) && saved.bests.length===2 && saved.bests.every(v=>v===null||Number.isFinite(v)) && Array.isArray(saved.moves) && saved.moves.every(m=>Array.isArray(m)&&m.length===2&&m.every(Number.isInteger))){
  simulate(saved.moves,saved.hard)
  ;({moves,hard,bests}=saved)
 }
}catch{}
const signed=n=>n>0?'+'+n:String(n)
const explain=a=>a.map((n,i)=>n?stats[i]+' '+signed(n):'').filter(Boolean).join(' · ')
function chord(notes){
 if(!sound)return
 notes.forEach((n,j)=>{
  const osc=audio.createOscillator(),vol=audio.createGain(),t=audio.currentTime+j*.13
  osc.frequency.value=220*2**(n/12)
  vol.gain.setValueAtTime(0,t);vol.gain.linearRampToValueAtTime(.09,t+.025)
  vol.gain.exponentialRampToValueAtTime(.0001,t+2.2)
  osc.connect(vol).connect(audio.destination);osc.start(t);osc.stop(t+2.3)
 })
}
$('#sound').onclick=async()=>{
 try{
  audio??=new AudioContext()
  if(sound)await audio.suspend()
  else await audio.resume()
  sound=!sound
  $('#sound').textContent=sound?'Sound on':'Sound off'
  $('#sound').setAttribute('aria-pressed',sound)
  chord([0,7,12])
 }catch{$('#sound').textContent='Audio unavailable'}
}
function report(r,i){
 return '<small>Vera reports · '+(2051+i)+' · Plot '+(r.p+1)+'</small><h3>'+r.headline+'</h3><p>'+r.body+'</p>'+r.pairs.map(t=>'✦ '+t+'<br>').join('')+'<p>'+explain(r.delta)+(i?'<br>'+weather[i][0]+' · '+explain(r.impact):'')+'</p>'
}
function draw(built=false){
 const s=simulate(moves,hard),n=moves.length,last=s.reports.at(-1),done=n===8
 if(s.board[selected]!==-1)selected=s.board.indexOf(-1)
 const m=$('#map'),panel=$('#panel')
 $('#year').textContent=(hard?'Hard · ':'')+(2050+n)+' · '+n+'/8 built'
 $('#meters').innerHTML=stats.map((name,i)=>'<div>'+name+'<strong>'+s.values[i]+'</strong><div class="track"><b style="width:'+Math.max(0,Math.min(100,s.values[i]))+'%;background:'+['#71ccff','#ffcf83','#8ce6ae'][i]+'"></b></div></div>').join('')
 m.innerHTML=city(s.board,selected,built?last?.p:-1,done&&s.stars>=3)
 s.board.forEach((k,p)=>{
  if(k!==-1)return
  const b=document.createElement('button'),j=Math.floor(p/3)
  b.textContent=p+1;b.setAttribute('aria-label','Plot '+(p+1))
  b.setAttribute('aria-pressed',p===selected)
  b.style.left=(360+(p%3-j)*111)/7.2+'%';b.style.top=(123+(p%3+j)*55)/4.5+'%'
  b.onclick=()=>{selected=p;draw();$('#map [aria-pressed=true]').focus({preventScroll:true})}
  m.append(b)
 })
 if(night){
  $('#route').textContent='Night Ferry · 1 / 3　'+moves.map(([,k])=>['♪','♫','♩','♬','♭'][k]).join(' ')+' · '+(done?'Signal ready. Open Fractal Dive below.':'Each project adds a beat to the harbour beacon. Build eight to guide the ferry home.')
 }
 if(longEdition){
  $('#route').textContent='The Long Edition · 1 / 4 · '+(done?'Your city is ready. Take it to the newsroom below.':'Build eight projects. Your weakest service makes the front page in 2089.')
 }
 if(!longEdition)$('#news').innerHTML=last?report(last,n-1):'<small>Mayor’s brief · Bay 7</small><p>Build around the central market. Pair wetlands with food forests or solar roofs with repair yards. The white marks show your target.</p>'
 if(longEdition){
  const news=$('#news')
  const id=JSON.stringify([moves,selected,hard])
  if(news.dataset.run!==id){
   news.dataset.run=id
   news.replaceChildren(document.createElement('gazette-studio'))
  }
 }
 $('#archive').innerHTML=s.reports.map(report).join('')||'Build your first project to start the archive.'
 $('#undo').disabled=!n
 $('#hard').textContent=hard?'Standard mode':'Hard mode'
 if(done){
  const i=Number(hard),record=bests[i]===null||s.weakest>bests[i]
  if(record)bests[i]=s.weakest
  const title=['A city divided','A foothold','Almost there','A city in balance','A flourishing bay','A city for the ages'][s.stars]
  const weak=stats[s.values.indexOf(s.weakest)],count=s.reports.flatMap(r=>r.pairs).length
  const story=s.stars>=3?'The ferry runs late tonight. The crew have stopped to watch the lights on the bay.':'At the last council meeting, the longest queue is at the '+weak.toLowerCase()+' desk.'
  panel.innerHTML='<small>Tomorrow Gazette · 2058</small><div id="stars">'+'★'.repeat(s.stars)+'☆'.repeat(5-s.stars)+'</div><h2>'+title+'</h2><p>'+story+'</p><h3>'+s.weakest+' points · Best '+bests[i]+'</h3><p>'+count+' neighbourhood links. '+weak+' set your score as the lowest measure. '+(s.stars===5?'You reached the highest rating.': 'Reach '+[30,45,60,70,80][s.stars]+' in every measure for another star.')+'</p><button class="go" id="copy">Copy my Gazette edition</button><p id="result" role="status"></p>'
  if(night){
   const code=moves.map(m=>m[1]).join('')
   panel.insertAdjacentHTML('afterbegin','<small>Bay 7 · 23∶48</small><h2>The ferry missed its turn</h2><p>Fog has swallowed the pier. Naledi lifts her radio. Behind the hiss, the eight notes of your city come back in two short bursts.</p><a class="go" style="display:block;padding:14px;border-radius:12px;margin-bottom:18px" href="../fractal-dive/index.html#ferry='+code+'">Decode in Fractal Dive →</a>')
  }
  if(!night){
   const code='1'+s.board.filter(k=>k!==5).join('')+s.values.indexOf(s.weakest)+s.stars
   panel.insertAdjacentHTML('afterbegin','<small>Bay 7 · Next stop 2089</small><h2>Thirty-one years later</h2><p>'+weak+' makes the front page. Your street plan goes to The Last Editor, then your paper goes to The Council. Their vote reaches Earth in Civilisation 3000.</p><a class="go" style="display:block;padding:14px;border-radius:12px;margin-bottom:18px" href="../../tg-the-last-editor/?bay='+code+'">Take the night shift →</a>')
  }
  $('#copy').onclick=async()=>{
   const edition='Tomorrow Gazette · SustainCity 2058 · '+(hard?'Hard':'Standard')+'\n'+title+' · '+s.stars+'/5 stars\n'+stats.map((t,i)=>t+' '+s.values[i]).join(' · ')+'\n'+story+'\n'+s.reports.map((r,j)=>(2051+j)+' · '+r.headline).join('\n')+'\nhttps://honey-badger-labs.github.io/tg-arcade/sustaincity/index.html'+(longEdition?'?bay=1':night?'?night=1':'')
   try{await navigator.clipboard.writeText(edition);$('#result').textContent='Edition copied.'}
   catch{const t=document.createElement('textarea');t.value=edition;$('#result').replaceChildren(t);t.select()}
  }
 }else{
  const options=plans.map((_,k)=>simulate([...moves,[selected,k]],hard).reports.at(-1))
  panel.innerHTML='<small>Council · '+(2051+n)+' · Plot '+(selected+1)+'</small><h2>'+weather[n][0]+'</h2><p>'+weather[n][2]+' '+explain(options[0].impact)+'</p><div id="numbers">Water　Power　Jobs</div><div id="plans"></div><div id="forecast" aria-live="polite"></div><button class="go" id="build">Build</button>'
  function preview(){
   const r=options[choice]
   Array.from($('#plans').children).forEach((b,j)=>b.setAttribute('aria-pressed',j===choice))
   $('#forecast').textContent=(r.pairs.length?r.pairs.join(' · ')+'. ':'')+'After this year → '+stats.map((t,i)=>t+' '+r.values[i]).join(' · ')
   $('#build').textContent='Build '+plans[choice][0].toLowerCase()+' on plot '+(selected+1)
  }
  options.forEach((r,j)=>{
   const b=document.createElement('button')
   b.innerHTML=plans[j][0]+'<span>'+r.delta.map(v=>signed(v).padStart(4)).join('  ')+'</span>'
   b.onclick=()=>{choice=j;preview();chord([j*2])}
   $('#plans').append(b)
  })
  preview()
  $('#build').onclick=()=>{
   moves.push([selected,choice]);draw(true)
   const stars=simulate(moves,hard).stars
   chord(n<7?[choice*2,7,12]:stars>=3?[0,4,7,12,16,19,24,28]:[7,5,2,0])
   window.scrollTo(0,0)
  }
 }
 try{localStorage.setItem(key,JSON.stringify({moves,hard,bests}))}catch{}
}
$('#guide').innerHTML=Object.entries(links).map(([pair,[a,t]])=>'<p>'+plans[pair[0]][0]+' + '+plans[pair[1]][0]+'<br>'+t+' · '+explain(a)+'</p>').join('')
$('#undo').onclick=()=>{if(moves.length)[selected,choice]=moves.pop();draw()}
function restart(toggle){
 if(moves.length&&!confirm('Start a fresh city? Your best scores will stay.'))return
 if(toggle)hard=!hard
 moves=[];choice=selected=0;draw();window.scrollTo(0,0)
}
$('#reset').onclick=()=>restart(false)
$('#hard').onclick=()=>restart(true)
draw()
