// Episode 3 · Mail by Missile. Time in seconds, speaker (0 Vera, 1 DOT), caption.
const GazetteAudio=(()=>{
 const base=typeof document==='undefined'?'':new URL('.',document.currentScript.src)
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
 function url(id){
  if(!Object.hasOwn(clips,id))throw Error('Unknown clip')
  return new URL(id+'.wav',base).href
 }
 return {clips,url}
})()
if(typeof module!=='undefined')module.exports=GazetteAudio
