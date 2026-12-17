const assert=require('node:assert/strict')
const {chapters,daily,shift,correction}=require('./dist/star-choir/patterns')
for(let g=1;g<256;g++){
 for(let n=0;n<8;n++){
  const mask=shift(g,n),d=correction(mask,g)
  assert.equal(shift(mask,d),g)
  for(let j=0;j<Math.abs(d);j++){
   assert.notEqual(shift(mask,j),g)
   assert.notEqual(shift(mask,-j),g)
  }
 }
}
function par([,goals,offsets]){
 return goals.reduce((sum,g,i)=>sum+Math.abs(correction(shift(g,offsets[i]),g)),0)
}
console.log('Story pars',chapters.map(par))
for(let i=0;i<1000;i++){
 const day=new Date(Date.UTC(2026,0,i+1)).toISOString().slice(0,10)
 assert.deepEqual(daily(day),daily(day))
 assert.ok(par(daily(day))>0)
}
const vm=require('node:vm'),html=require('node:fs').readFileSync('dist/index.html','utf8')
const games=['a','b','c','d'].map(href=>({href})),localStorage={lastArcade:'d'}
vm.runInNewContext(html.slice(html.indexOf('function historyList'),html.indexOf('function recentGames'))+
 'assert.equal(historyList()[0].href,"d");for(const g of [...games,games[1]])remember(g);assert.equal(historyList().map(g=>g.href).join(""),"bdc")',{games,localStorage,assert})
