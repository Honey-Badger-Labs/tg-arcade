// Archive artwork from tomorrow-gazette-archive, telegraph desk portraits.
// The host chooses all strings. No save fields or timers are required.
class GazetteStudio extends HTMLElement {
 connectedCallback(){
  if(this.shadowRoot)return
  const root=this.attachShadow({mode:'open'})
  root.innerHTML=`<style>
  :host{display:block;margin:10px 0 14px;color:#fff3d9;font:16px/1.38 system-ui;text-align:left}
  *{box-sizing:border-box}
  section{overflow:hidden;border-radius:16px;background:linear-gradient(120deg,#172e39,#11192b);border:1px solid #c6a56f88}
  .film{position:relative;background:#162332}
  img{display:block;width:100%;max-height:212px;object-fit:cover;object-position:50% 30%}
  small{font:600 11px monospace;letter-spacing:.09em;text-transform:uppercase;color:#ffd694}
  .bug{position:absolute;top:9px;left:9px;padding:6px 9px;background:#071522eb;border-radius:6px;color:white}
  .bug:before{content:"● ";color:#ff826d}
  .copy{padding:12px 15px 6px}
  p{margin:5px 0;font:normal 18px/1.36 Georgia,serif}
  footer{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:3px 12px 12px}
  button{font:600 14px system-ui;cursor:pointer;min-height:44px;color:#8ef1de;border:1px solid #72c6bf77;background:#0c1625;padding:8px 12px;border-radius:12px}
  button:focus-visible{outline:3px solid #ffdd93}
  .bars{display:flex;align-items:center;gap:3px;height:24px}
  i{width:3px;background:#ffc875;height:var(--h);border-radius:4px}
  @media(prefers-reduced-motion:no-preference){i{animation:meter .45s alternate 4;animation-delay:var(--d)}@keyframes meter{to{transform:scaleY(.25)}}}
  @media(max-width:540px){img{max-height:152px}p{font-size:17px}}
  </style><section><div class="film"><img alt=""><small class="bug">On air</small></div>
  <div class="copy" aria-live="polite" aria-atomic="true"><small></small><p></p></div>
  <footer><div class="bars" aria-hidden="true"></div><button type="button"></button></footer></section>`
  const el=q=>root.querySelector(q),img=el('img'),button=el('button')
  const data=this.episode(),lines=data.lines
  let turn=0
  img.onerror=()=>{img.hidden=true;img.style.display='none';el('.bug').style.position='static'}
  function show(){
   const [isDot,line]=lines[turn]
   img.style.display='block';img.hidden=false
   img.src=data.path+(isDot?'dot':'vera')+'.webp'
   img.alt=isDot?'D.O.T. at the studio microphone':'Vera Tomorrow at the studio microphone'
   el('.copy small').textContent=(isDot?'D.O.T.':'Vera Tomorrow')+' · '+data.label+' · '+(turn+1)+'/'+lines.length
   el('p').textContent=line
   el('.bars').innerHTML=[6,12,18,9,21,14,5,11].map((h,i)=>'<i style="--h:'+h+'px;--d:'+(-i*.09)+'s"></i>').join('')
   button.textContent=turn===lines.length-1?'↻ Replay':lines[turn+1][0]?'D.O.T. replies →':'Vera replies →'
  }
  button.onclick=()=>{turn=(turn+1)%lines.length;show();data.cue(lines[turn][0])}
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
  return {lines,path:'../studio/',label:'Bay 7 · '+(2050+n),cue}
 }
})
