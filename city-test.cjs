const {simulate,adjacent}=require('./dist/sustaincity/model')
const assert=require('node:assert/strict')
assert(!adjacent(2,3))
assert.throws(()=>simulate([[4,0]]))
assert.throws(()=>simulate([[0,0],[0,1]]))
assert.deepEqual(simulate([[0,0],[1,3]]).reports[1].delta,[-2,-2,16])
let scores=[[0,0,0,0,0,0],[0,0,0,0,0,0]],max=[0,0],best=[]
function visit(moves){
 if(moves.length<8){
  const p=moves.length+(moves.length>=4)
  for(let k=0;k<5;k++)visit([...moves,[p,k]])
  return
 }
 for(let h=0;h<2;h++){
  const s=simulate(moves,h)
  scores[h][s.stars]++
  if(s.weakest>max[h]){max[h]=s.weakest;best[h]=moves.map(m=>m[1])}
 }
}
visit([])
console.log(scores,max,best)
assert(scores.every(a=>a.every(Boolean)))
for(let k=0;k<5;k++){
 const r=simulate([0,1,2,3,5,6,7,8].map(p=>[p,k])).reports
 assert.equal(new Set(r.map(a=>a.headline)).size,8)
}
