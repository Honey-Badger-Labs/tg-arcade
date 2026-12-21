const fs=require('node:fs'),assert=require('node:assert/strict'),{clips}=require('./dist/studio/catalog.js')
assert.equal(Object.keys(clips).length,9)
for(const [id,lines] of Object.entries(clips)){
 const wav=fs.readFileSync('dist/studio/'+id+'.wav')
 assert.equal(wav.toString('ascii',0,4),'RIFF')
 const duration=wav.readUInt32LE(40)/wav.readUInt32LE(28)
 assert.equal(lines[0][0],0)
 for(const [at,speaker,line] of lines)assert(at>=0&&at<duration&&[0,1].includes(speaker)&&line)
}
