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
  <div class="copy" aria-live="polite" aria-atomic="true"><small></small><p></p></div>
  <footer><button id="next" type="button"></button><button type="button" id="listen" aria-pressed="false">▶ Listen</button><button type="button" id="ask" hidden>Ask D.O.T.</button><span id="status" role="status"></span></footer></section>`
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
   listen.textContent='▶ Listen';listen.setAttribute('aria-pressed','false')
   status.textContent=msg
  }
  this.stop=stop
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
    timer=setTimeout(()=>stop('Playback paused. Tap Listen to try again.'),45000)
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
  const close=()=>stop()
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
