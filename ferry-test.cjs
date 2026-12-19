const assert=require('node:assert/strict'),f=require('./dist/ferry')
for(const bad of ['','123','#ferry=99999999','#ferry=01234012x','#mix=12345!']){
 assert.equal(f.read(bad),null)
 assert.equal(f.parse(bad),null)
}
for(const code of ['01234012','44444444','00000000','32103210']){
 assert.equal(f.read('#ferry='+code),code)
 assert.equal(f.lights(code).length,8)
 assert(f.lights(code).every(n=>n>=0&&n<4))
 assert.equal(f.music(code).reduce((a,b)=>a|b),255)
}
for(let m=0;m<256;m++){
 const notes=[m,255-m,m^127]
 assert.deepEqual(f.parse(f.encode(notes)),notes)
}
console.log('Ferry signals and tune links passed')
