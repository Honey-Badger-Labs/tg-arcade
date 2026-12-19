const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const path='dist/fractal-dive/'
const {render,origin,depths}=require('./'+path+'deep')
for(const z of depths)for(let palette=0;palette<3;palette++){
 const pixels=render(90,...origin,z,palette)
 assert.ok(new Set(pixels.filter((_,i)=>i%4===0)).size>80,'Low detail at '+z)
}
const nodes={},timers=[]
function element(){return {style:{},classList:{toggle(){}},append(){},replaceChildren(){},width:24,getContext:()=>({putImageData(){}}),toDataURL(){}}}
const run=vm.createContext({Ferry:require('./dist/ferry.js'),location:{hash:''},document:{querySelector:s=>nodes[s]??=element(),createElement:element,addEventListener(){}},ImageData:class{},localStorage:{},setInterval(){},setTimeout:f=>timers.push(f),matchMedia:()=>({matches:true}),assert})
const js=s=>vm.runInContext(s,run)
for(const src of ['deep.js','game.js'])js(fs.readFileSync(path+src,'utf8'))
const action=()=>nodes['#action'].onclick()
const drain=()=>{while(timers.length)timers.shift()()}
for(let i=0;i<5;i++){
 action();drain()
 assert.equal(js('phase'),'repeat')
 assert.equal(js('seq.length'),i+3)
 if(i===1)js('tap((seq[0]+1)%4)')
 js('seq.forEach(tap)');drain()
 assert.equal(js('phase'),'passed')
 action()
}
assert.equal(js('clean'),4)
assert.equal(js('level'),5)
action()
action()
nodes['#mode'].onclick();drain()
assert.equal(js('free'),true)
action();assert.equal(js('z'),200)
nodes['#back'].onclick();assert.equal(js('z'),100)
nodes['#mode'].onclick();assert.equal(js('phase'),'ready')
console.log('18 scene checks, rescue, scoring, replay and exploration passed')
