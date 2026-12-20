
// Episode 3 excerpts. One media element keeps the performance tied to a user gesture.
class RocketPost extends HTMLElement {
 connectedCallback(){
  if(this.shadowRoot)return
  const root=this.attachShadow({mode:'open'})
  root.innerHTML=`<style>
  :host{display:block;color:#f9ebce;font:16px/1.4 system-ui}
  *{box-sizing:border-box}article{max-width:590px;margin:auto;border:1px solid #a6855c;border-radius:18px;background:linear-gradient(#132a3d,#0b1424);overflow:hidden}
  header,footer,.line{display:flex;align-items:center;justify-content:space-between;gap:7px;flex-wrap:wrap}
  header{padding:9px 14px;background:#0b1827}
  small{font:600 11px monospace;color:#ffcd7d;text-transform:uppercase;letter-spacing:.09em}
  h2{font:normal clamp(26px,6vw,36px)/1.08 Georgia;margin:6px 0 9px}
  p{margin:7px 0 12px}button,a{font:600 14px system-ui;color:#99ecde;text-decoration:none;cursor:pointer;background:#0b1d30;border:1px solid #4c7a83;border-radius:12px;padding:10px 12px;min-height:44px;touch-action:manipulation}
  button:focus-visible,a:focus-visible{outline:3px solid #f6b860}
  .gold{display:block;background:linear-gradient(105deg,#ffe2a2,#ffb963);color:#201528;border:none;width:100%;font-size:16px}
  .film{position:relative;background:#0c1e2e;overflow:hidden}
  img{width:100%;display:block;max-height:210px;object-fit:cover;object-position:center 31%}
  .tag{position:absolute;bottom:10px;left:12px;padding:5px 9px;background:#0a1628ea;border-radius:6px;color:#ffe0a2}
  .body{padding:13px 16px 16px}
  .caption{font:italic 18px/1.32 Georgia;min-height:48px;color:#ffedcd;margin:0 0 8px}
  .labels{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
  .labels button{padding:9px 4px}
  .line button{flex:1}
  .chart{display:block;width:100%;background:radial-gradient(ellipse at 30% 120%,#36536b,#081629);border-radius:12px;margin:8px 0}
  .fine,details{font-size:13px;color:#bcd0dc}details{margin-top:12px}summary{cursor:pointer}
  details a{padding:0;border:0;text-decoration:underline}
  footer{margin-top:10px}footer button{font-size:13px;padding:6px 9px}
  #warn{color:#fcba7b;font-size:14px}
  [hidden]{display:none!important}
  @media(max-height:720px){img{max-height:130px}.body{padding:10px 12px}}
  </style>
  <article><header><small>✦ Rocket Post · TG 03</small><button id="mute">Mute</button></header>
  <div class="film"><img alt=""><small class="tag">Vera Tomorrow</small></div>
  <div class="body"><div aria-live="polite" class="caption"></div><div id="warn" role="status"></div>
  <div id="panel"></div>
  <footer><button id="again">↻ Replay clip</button><button id="theme">♫ Theme</button><button id="exit">Close</button></footer>
  <details><summary>Recording &amp; music credits</summary>Edited from Tomorrow Gazette, Episode 3, Mail by Missile. Original AI character performances by Vera Tomorrow and D.O.T. Music includes “Waunobe March” (edited) by <a href="https://incompetech.com/">Kevin MacLeod</a>, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. The time travel story is fiction.</details>
  </div></article>`
  const q=s=>root.querySelector(s),panel=q('#panel'),player=new Audio(),path=this.getAttribute('path')||'../studio/'
  const clips={
   welcome:[[0,0,'Good evening, citizens of tomorrow!'],[4.1,1,'♪ D.O.T. connects']],
   question:[[0,0,'What would you send by rocket?']],
   paid:[[0,1,'Postage paid.']],
   parcel:[[0,1,'So… where is my parcel?'],[2.12,0,'Patience, dear. It’s coming by rocket.']],
   check:[[0,1,'Truth-engine. Checking the post.']],
   sign:[[0,1,'Signature required.'],[2.05,0,'I’ll sign, dear. From a safe distance.']],
   return:[[0,1,'Return to sender.']],
   brass:[[0,0,'♪ Tomorrow Gazette · Brass theme']],
   bye:[[0,0,'And remember, the future is closer than you think.']]
  }
  let clip='welcome',muted=false,run=0,stage=0,target=0,signal=0,errors=0,steps=0,cargo=0,route=[],last=''
  const labels=['A seed','A letter','A song']
  function frame(){
   const [,dot,text]=clips[clip].filter(x=>x[0]<=(muted?0:player.currentTime)).at(-1)
   if(last===text)return
   last=text
   const img=q('img')
   img.hidden=false
   img.src=path+(dot?'dot':'vera')+'.webp'
   img.alt=dot?'D.O.T.':'Vera Tomorrow'
   q('.tag').textContent=img.alt
   q('.caption').textContent=muted?clips[clip].map(x=>x[2]).join('  '):text
  }
  q('img').onerror=()=>{q('img').hidden=true}
  const stop=()=>{run++;player.pause();player.ontimeupdate=null}
  this.stop=stop
  function play(key){
   stop()
   const token=run
   clip=key;last=''
   q('#warn').textContent=''
   if(muted){frame();return}
   player.src=path+key+'.wav'
   frame()
   player.ontimeupdate=frame
   player.play().catch(()=>{
    if(token!==run)return
    q('#warn').textContent='Sound unavailable. The full caption is below the studio picture.'
    q('.caption').textContent=clips[key].map(x=>x[2]).join('  ')
   })
  }
  q('#mute').onclick=()=>{
   muted=!muted;q('#mute').textContent=muted?'Enable audio':'Mute'
   play(clip)
  }
  q('#again').onclick=()=>play(clip)
  q('#theme').onclick=()=>play('brass')
  q('#exit').onclick=()=>{stop();if(this.exit)this.exit();else location.href='../'}
  if(!this.exit)q('#exit').textContent='Arcade'
  this.hide=()=>{if(document.hidden)stop()}
  document.addEventListener('visibilitychange',this.hide)
  const action=(text,fn)=>{const b=document.createElement('button');b.textContent=text;b.className='gold';b.onclick=fn;panel.append(b)}
  function intro(){
   panel.innerHTML='<small>Bay 7 · 2058</small><h2>Special delivery</h2><p>Naledi has one stamp left. Help her send a parcel to her family in the year 3000.</p>'
   action('Choose a parcel →',choose)
  }
  function choose(){
   play('question')
   panel.innerHTML='<small>One stamp · 942 years</small><h2>What goes in the tin?</h2><div class="labels"></div>'
   labels.forEach((name,i)=>{
    const b=document.createElement('button')
    b.textContent=name
    b.onclick=()=>{
     cargo=i;stage=errors=steps=0
     route=[1,2,3].map(n=>[2,3,4,5][(i+n+Math.floor(Math.random()*4))%4])
     play('paid');leg()
    }
    q('.labels').append(b)
   })
  }
  const years=[2100,2450,3000]
  const log=[
   ['The clinic needs shade. Naledi saves a pip from the last pear at the market.','Amara finds the pip wrapped in a map. She presses it into damp ground.','Lindi sits in the shade of a pear tree. She puts two pips in the tin.'],
   ['Naledi writes her address on the lid. The street has already changed its name.','Amara adds a map drawn from memory. She marks the spot where the market stood.','Lindi opens the letter. Inside is the first drawing anyone has found of her street.'],
   ['Naledi records the call of a kingfisher over the market.','Amara teaches the children to whistle the tune. One of them adds a harmony.','Lindi whistles the first four notes. From the river, a kingfisher answers.']
  ]
  function leg(){
   target=route[stage];signal=0
   panel.innerHTML='<small>Relay '+(stage+1)+' / 3 · '+years[stage]+' · '+labels[cargo]+'</small><div id="sky"></div><p class="fine">Move the gold rocket into the blue ring. The controls move one or three places and wrap around.</p><div class="line"><button id="left">← 1</button><button id="right">3 →</button><button id="launch">Launch</button></div><div id="message" role="status"></div>'
   const draw=()=>{
    const x=i=>23+45*i
    q('#sky').innerHTML='<svg class="chart" viewBox="0 0 316 82" role="img" aria-label="Rocket '+(signal+1)+', target '+(target+1)+'"><path d="M23 34H293" stroke="#8daabe" stroke-dasharray="3 4"/>'+Array.from({length:7},(_,j)=>'<circle cx="'+x(j)+'" cy="34" r="4" fill="#80a1bc"/><text x="'+x(j)+'" y="70" fill="white" text-anchor="middle" font-size="13">'+(j+1)+'</text>').join('')+'<circle cx="'+x(target)+'" cy="34" r="19" stroke="#7df6fe" stroke-width="3" fill="#32e5ff22"/><g transform="translate('+x(signal)+' 34)"><path fill="#ffc96b" d="M-14 -8L15 0L-14 8L-8 0Z"/><circle r="3" fill="#411c44"/></g></svg>'
   }
   draw()
   const move=n=>{signal=(signal+n+7)%7;steps++;draw();q('#message').textContent=signal===target?'Locked on. Launch!':''}
   q('#left').onclick=()=>move(-1)
   q('#right').onclick=()=>move(3)
   q('#launch').onclick=()=>{
    if(signal!==target){errors++;play('return');q('#message').textContent='Missed the relay. Try again from here.';return}
    play(['parcel','check','sign'][stage])
    panel.innerHTML='<small>✦ Received · '+years[stage]+'</small><p>'+log[cargo][stage]+'</p>'
    stage++
    action(stage===3?'Open the final edition →':'Next relay →',stage===3?finish:leg)
   }
  }
  function finish(){
   play('bye')
   panel.innerHTML='<small>Tomorrow Gazette · 3000</small><h2>'+(errors===0?'★★★ Perfect delivery':errors===1?'★★ Safe landing':'★ Delivered')+'</h2><p>'+labels[cargo]+' crossed 942 years in '+steps+' moves. Missed launches · '+errors+'.</p><p class="fine">Three stars for no misses. Try a different parcel for another family story.</p>'
   action('Send another parcel',choose)
  }
  this.begin=()=>{intro();play('welcome')}
  if(!this.exit){
   q('.caption').textContent='The original voices of Vera and D.O.T. · Episode 3'
   q('img').src=path+'vera.webp'
   panel.innerHTML='<small>Tomorrow Gazette · Radio Arcade</small><h2>One stamp to the year 3000</h2>'
   action('▶ Tune in',this.begin)
  }
 }
 disconnectedCallback(){this.stop?.();document.removeEventListener('visibilitychange',this.hide)}
}
customElements.define('rocket-post',RocketPost)

// Archive artwork from tomorrow-gazette-archive, telegraph desk portraits.
// A broadcast owns its playback only while visible. Keep manual reading available.
class GazetteStudio extends HTMLElement {
 static active=null
 disconnectedCallback(){this.stop?.();this.cleanup?.()}
 connectedCallback(){
  if(this.shadowRoot){this.listen();return}
  const root=this.attachShadow({mode:'open'})
  root.innerHTML=`<style>
  :host{display:block;margin:10px 0 14px;color:#fff3d9;font:16px/1.38 system-ui;text-align:left}
  *{box-sizing:border-box}
  section{overflow:hidden;border-radius:16px;background:linear-gradient(120deg,#172e39,#11192b);border:1px solid #c6a56f88}
  .film{position:relative;background:#162332;overflow:hidden}
  img{display:block;width:100%;max-height:215px;object-fit:cover;object-position:50% 30%}
  small{font:600 11px monospace;letter-spacing:.09em;text-transform:uppercase;color:#ffd694}
  .bug{position:absolute;top:8px;left:8px;padding:5px 7px;background:#071522eb;border-radius:6px;color:white}
  .bug:before{content:"● ";color:#ff826d}
  .copy{padding:12px 14px 6px}
  p{margin:5px 0;font:normal 18px/1.36 Georgia,serif}
  footer{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:4px 12px 12px;flex-wrap:wrap}
  button{font:600 14px system-ui;cursor:pointer;min-height:44px;color:#8ef1de;border:1px solid #72c6bf77;background:#0c1625;padding:8px 11px;border-radius:12px}
  button:focus-visible{outline:3px solid #ffdd93}
  button[hidden]{display:none}
  #next{background:#fed695;color:#152435;flex:1}
  #listen[aria-pressed=true]{background:#9defd9;color:#162436}
  #status{font:13px/1.4 system-ui;color:#bad2dc;flex-basis:100%}
  #status:empty{display:none}
  .cut{position:absolute;bottom:8px;right:9px;width:22%;max-width:94px;aspect-ratio:1;border:2px solid #efd4a5;border-radius:50%;box-shadow:0 2px 12px #0009;overflow:hidden;background:#11212f}
  .cut img,.cut svg{position:absolute;inset:0;width:100%;height:100%}
  .cut svg{display:none}
  .cut.robot svg{display:block}
  .strip{height:3px;background:#ffffff24}
  .strip div{height:100%;background:#6de6cd}
  @media(prefers-reduced-motion:no-preference){
   .cut.robot path{transform-origin:240px 212px;animation:blink 4.1s 2 ease-in-out}
   .cut.robot circle{animation:beam 2s 4 ease-in-out}
   @keyframes blink{0%,26%,34%,100%{transform:scaleY(0)}30%{transform:scaleY(1)}}
   @keyframes beam{50%{opacity:.16}}
   .strip div{transition:width .3s}
  }
  @media(max-width:540px){img{max-height:150px}p{font-size:17px}button{font-size:13px;padding:7px 9px}}
  </style><section><div class="film"><img alt=""><small class="bug">On air</small>
  <div class="cut" aria-hidden="true"><img alt=""><svg viewBox="0 0 480 480" fill="none"><path d="M147 224 Q230 199 333 224 C325 316 162 316 147 224" fill="#496174" stroke="#161e2d" stroke-width="5" style="transform:scaleY(0)"/><circle cx="241" cy="58" r="15" fill="#fff8b9"/></svg></div>
  </div><div class="strip"><div></div></div>
  <button id="air" type="button" style="width:100%;border-radius:0;color:#ffdc99">▶ Rocket Post · Original voices</button><div class="copy" aria-live="polite" aria-atomic="true"><small></small><p></p></div>
  <footer><button id="next" type="button"></button><button type="button" id="listen" aria-pressed="false">Device reader</button><button type="button" id="ask" hidden>Ask D.O.T.</button><span id="status" role="status"></span></footer></section>`
  const el=q=>root.querySelector(q),img=el('img'),button=el('#next'),cut=el('.cut'),listener=el('.cut img')
  const data=this.episode(),lines=data.lines,listen=el('#listen'),status=el('#status'),ask=el('#ask')
  let turn=0,aside=null,utterance=null,timer,voiceList=[]
  const current=()=>aside||lines[turn]
  img.onerror=()=>{img.hidden=true;img.style.display='none';el('.bug').style.position='static';cut.hidden=true}
  listener.onerror=()=>{cut.hidden=true}
  function show(){
   const [dot,line]=current()
   img.style.display='block';img.hidden=false;cut.hidden=false;el('.bug').style.position=''
   img.src=data.path+(dot?'dot':'vera')+'.webp'
   img.alt=dot?'D.O.T. at the studio microphone':'Vera Tomorrow at the studio microphone'
   listener.src=data.path+(dot?'vera':'dot')+'-close.webp'
   cut.classList.toggle('robot',!dot)
   el('.copy small').textContent=(dot?'D.O.T.':'Vera Tomorrow')+' · '+data.label+' · '+(aside?'Forecast':(turn+1)+'/'+lines.length)
   el('p').textContent=line
   el('.strip div').style.width=(turn+1)*100/lines.length+'%'
   button.textContent=aside?'Back to studio':turn===lines.length-1?'↻ Replay':lines[turn+1][0]?'D.O.T. replies →':'Vera replies →'
   ask.hidden=!data.advice||!!aside
  }
  const stop=(msg='')=>{
   if(GazetteStudio.active===this)GazetteStudio.active=null
   clearTimeout(timer)
   if(utterance){utterance.onend=utterance.onerror=null;utterance=null;window.speechSynthesis.cancel()}
   listen.textContent='Device reader';listen.setAttribute('aria-pressed','false')
   status.textContent=msg
  }
  let post=null
  const leave=()=>{
   if(!post)return
   post.remove();post=null;el('section').hidden=false
   if(GazetteStudio.active===this)GazetteStudio.active=null
  }
  this.stop=()=>{leave();stop()}
  el('#air').onclick=()=>{
   GazetteStudio.active?.stop()
   stop()
   GazetteStudio.active=this
   post=document.createElement('rocket-post')
   post.setAttribute('path',data.path)
   post.exit=()=>{leave();el('#air').focus({preventScroll:true})}
   el('section').hidden=true
   root.append(post)
   post.begin()
  }
  const play=()=>{
   const [dot,line]=current()
   const fallback=()=>stop('No local English voice available. Use the gold button to read along.')
   try{
    const synth=window.speechSynthesis
    if(!synth||!window.SpeechSynthesisUtterance)return fallback()
    voiceList=synth.getVoices().filter(v=>v.localService&&/^en([-_]|$)/i.test(v.lang))
    if(!voiceList.length)return fallback()
    const u=new SpeechSynthesisUtterance(line.replaceAll('D.O.T.','Dot').replaceAll(' · ','. ').replace(/−/g,' minus '))
    u.voice=voiceList[dot&&voiceList.length>1?1:0];u.lang=u.voice.lang
    u.rate=dot?1.02:.94;u.pitch=dot?1.16:1
    u.onerror=()=>{if(utterance===u)fallback()}
    u.onend=()=>{
     if(utterance!==u)return
     clearTimeout(timer);utterance=null
     if(aside||turn===lines.length-1)return stop()
     timer=setTimeout(()=>{turn++;show();play()},340)
    }
    utterance=u
    timer=setTimeout(()=>stop('Playback paused. Tap Device reader to try again.'),45000)
    synth.speak(u)
   }catch{fallback()}
  }
  listen.onclick=()=>{
   if(GazetteStudio.active===this)return stop()
   GazetteStudio.active?.stop()
   GazetteStudio.active=this
   listen.textContent='■ Stop';listen.setAttribute('aria-pressed','true')
   status.textContent='Device narration · Local English voices'
   play()
  }
  button.onclick=()=>{stop();if(aside)aside=null;else turn=(turn+1)%lines.length;show();data.cue(current()[0])}
  ask.onclick=()=>{stop();aside=[1,data.advice()];show();data.cue(true);button.focus({preventScroll:true})}
  const hide=()=>{if(document.hidden)stop()}
  const close=()=>this.stop()
  this.listen=()=>{
   const dialog=this.closest('dialog'),details=this.closest('details')
   document.addEventListener('visibilitychange',hide)
   dialog?.addEventListener('close',close)
   details?.addEventListener('toggle',close)
   this.cleanup=()=>{document.removeEventListener('visibilitychange',hide);dialog?.removeEventListener('close',close);details?.removeEventListener('toggle',close)}
  }
  this.listen()
  try{window.speechSynthesis?.getVoices()}catch{}
  show()
 }
}


customElements.define('gazette-studio',class extends GazetteStudio{
 episode(){
  const scene=simulate(moves,hard),n=moves.length
  const weak=stats[scene.values.indexOf(scene.weakest)]
  const cue=dot=>chord(dot?[24,19]:[7,11])
  const lines=[
   [0,'Coming to you from the future… allegedly. We’re live in Bay 7. Our youngest correspondent has a request.'],
   [1,'Naledi Ndlovu. Age eight in 2058. She wants to know what you’re building on Plot 1.'],
   [0,'She’s keeping a little tin for the first thing she finds there. Pick a project. We’ll follow her family all the way to 3000.']]
  if(n){
   const r=scene.reports[n-1]
   const object=['a heron feather','a square of blue glass','a brass washer','a seed in a paper twist','a little red door key'][r.k]
   const update=r.p===0?'Naledi just put '+object+' in her lunch tin. She’s making a time capsule.':r.body
   const measure=stats.map((name,i)=>({name,d:r.delta[i]+r.impact[i]})).sort((a,b)=>a.d-b.d)[0]
   lines.splice(0,3,
    [0,update],
    [1,'Plot '+(r.p+1)+' · '+plans[r.k][0]+'. '+measure.name+' '+signed(measure.d)+' this year, including weather. '+weak+' now sets your score at '+scene.weakest+'.'],
    [0,n===8?'The press is rolling. Thirty-one years from now, this very street plan will land on your desk.':r.p===0?'She’s addressed it to “whoever lives here next”. I think that includes you, D.O.T.':r.pairs.length?'Two neighbours just made each other more useful. '+r.pairs.join(' · ')+'.':'One more year on the clock. What would you put next door?'])
  }
  function advice(){
   const options=plans.map(([name],i)=>{
    const next=simulate([...moves,[selected,i]],hard)
    return {name,score:next.weakest,values:next.values}
   }).sort((a,b)=>b.score-a.score)
   const best=options[0],change=best.score-scene.weakest
   const tie=options[1].score===best.score
   return 'Plot '+(selected+1)+'. I’d pick '+best.name.toLowerCase()+'. '+(change>0?'That lifts your lowest score by '+change:change===0?'That holds your lowest score steady':'Even the best option costs '+(-change)+' points')+' this year. '+stats.map((name,i)=>name+' '+best.values[i]).join(', ')+'. '+(tie?'Another project ties it. ':'')+'I checked all five, including weather.'
  }
  return {lines,advice:n<8?advice:null,path:'../studio/',label:'Bay 7 · '+(2050+n),cue}
 }
})
