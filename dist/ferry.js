// Only eight project types in build order travel between games.
const Ferry={
 read(hash){
  return /^#ferry=[0-4]{8}$/.test(hash)?hash.slice(7):null
 },
 lights(code){
  return [...code].map((digit,i)=>(Number(digit)+i)%4)
 },
 music(code){
  // Reeds, rooftop lights, machinery, birds and homes have distinct chords.
  const chords=[1,2,4,3,6]
  return [1,2,4].map(bit=>[...code].reduce((mask,d,i)=>mask|((chords[d]&bit)?1<<i:0),0))
 },
 parse(hash){
  if(!/^#mix=[0-9a-f]{6}$/i.test(hash))return null
  return hash.slice(5).match(/../g).map(s=>parseInt(s,16))
 },
 encode(masks){
  return '#mix='+masks.map(m=>m.toString(16).padStart(2,'0')).join('')
 }
}
if(typeof module!=='undefined')module.exports=Ferry
