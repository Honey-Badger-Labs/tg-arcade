// Eight beats per bar, one bit per beat. Symmetric rhythms can have multiple solutions.
function shift(mask,n){
 n=(n%8+8)%8
 return ((mask<<n)|(mask>>>(8-n)))&255
}
function correction(mask,goal){
 for(let n=0;n<=4;n++)for(let d of [n,-n])if(shift(mask,d)===goal)return d
 throw Error('Unreachable rhythm')
}
const chapters=[
 ['First light',[17,68,129],[1,-1,0],'“The observatory closed in 2089. So why is someone playing my opening theme?” — Vera','A light in the dust','One window lights up on the abandoned ridge. A little machine is still listening.'],
 ['The long echo',[37,144,74],[-2,1,2],'D.O.T. finds a tape marked “For the last person on Earth”. Underneath, someone has written “or the first one back”.','The tape turns','There’s a train whistle, a kettle boiling and a girl practising three notes.'],
 ['Night train',[137,82,21],[3,-2,1],'“That whistle belongs to the last train out of Johannesburg. I was on it.” Vera reaches for the volume.','Platform seven','The station clock is in the recording. It strikes thirteen. D.O.T. checks the date twice.'],
 ['Thirteen bells',[39,145,84],[2,3,-3],'One of the bells is arriving a century early. D.O.T. thinks he can send a reply through the gap.','An answer','“Hello? I’m still learning the drum.” Vera recognises her own voice, aged nine.'],
 ['Duet',[147,106,49],[4,-3,2],'Vera leans into the microphone. “I know this part is tricky. Shall we play it together?”','The night the stars sang','Two versions of Vera finish the tune a century apart. On the ridge, the little machine finally turns off its light.']
]
function daily(day){
 let seed=Number(day.replaceAll('-',''))
 function roll(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
 let goals=[],offsets=[]
 for(let i=0;i<3;i++){
  let mask=0
  while(mask.toString(2).split('1').length<4)mask|=1<<roll(8)
  goals.push(mask);offsets.push(1+roll(7))
 }
 return ['Daily · '+day,goals,offsets,'A fresh signal arrives at midnight UTC. Everyone gets the same sky. Can you solve it in the fewest moves?','Signal archived','D.O.T. files today’s recording beneath the date. Tomorrow the sky will play a different bar.']
}
if(typeof module!=='undefined')module.exports={chapters,daily,shift,correction}
