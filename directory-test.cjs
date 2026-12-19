const fs=require('node:fs'),assert=require('node:assert/strict')
const html=fs.readFileSync('dist/index.html','utf8')
const urls=[...html.matchAll(/class="game" href="([^"]+)"/g)].map(m=>new URL(m[1],'https://honey-badger-labs.github.io/tg-arcade/'))
assert.equal(new Set(urls.map(u=>u.pathname)).size,11)
for(const url of urls){
 assert.equal(url.origin,'https://honey-badger-labs.github.io')
 if(url.pathname.startsWith('/tg-arcade/'))assert(fs.existsSync('dist/'+url.pathname.slice(11)))
}
console.log('All eleven game routes passed')
