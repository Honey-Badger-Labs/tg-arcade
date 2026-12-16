// Run from the repository root with Node 22+. No network, credentials or deployment.
const fs = require('node:fs')
const path = require('node:path')
const {Script} = require('node:vm')
const {createHash} = require('node:crypto')
const assert = require('node:assert/strict')
const config = JSON.parse(fs.readFileSync('wrangler.json','utf8'))
const root = path.resolve(config.assets.directory)
assert.equal(root, path.resolve('dist'))
const manifest = {}
const files = fs.readdirSync(root,{recursive:true}).sort()
for (const file of files) {
  const full = path.join(root,file)
  const stat = fs.lstatSync(full)
  assert(!stat.isSymbolicLink(), 'Unexpected link '+file)
  if(stat.isDirectory()) continue
  assert(stat.isFile() && stat.size > 0 && stat.size <= 25*1024*1024, 'Invalid asset size '+file)
  assert(/\.(html|js|webp|css|png|svg|ico|woff2|mp3|ogg|wav)$/i.test(file), 'Review file type before publishing '+file)
  const data = fs.readFileSync(full)
  if(file.endsWith('.js')) new Script(data.toString(), {filename:file})
  manifest[file] = createHash('sha256').update(data).digest('hex')
}
assert(Object.keys(manifest).length<=20000)
const html = fs.readFileSync(path.join(root,'index.html'),'utf8')
assert.match(html,/<meta\s+name=["']?viewport\b/i)
assert.match(html,/<title>[^<]+<\/title>/i)
const links = new Set()
// Keep external script tags but exclude HTML templates inside JavaScript.
const markup = html.replace(/(<script\b[^>]*>)[\s\S]*?<\/script>/gi,'$1</script>')
for(const [,tag,attrs] of markup.matchAll(/<(a|img|link|script|source)\b([^>]*)>/gi)){
  const attr = attrs.match(/\s(?:src|href)\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>]+))/i)
  if(!attr) continue
  const url = new URL(attr[1]||attr[2]||attr[3], 'https://local.invalid/index.html')
  if(url.protocol==='data:')continue
  assert.equal(url.protocol,'https:',url.href)
  if(url.hostname==='local.invalid'){
    assert(Object.hasOwn(manifest,decodeURIComponent(url.pathname.slice(1))), 'Missing '+url.href)
  } else if(tag==='a') links.add(url.href)
}
for(const [,body] of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)){
  if(body.trim())new Script(body,{filename:'index.html'})
}
const shelf='https://honey-badger-labs.github.io/'
assert(links.has(shelf),'Missing main shelf link')
const hub='https://tg-arcade.peppylace32.chatgpt.site/'
if(config.name==='tg-arcade'){
  const games=['civilisation-3000','dot-lost-in-time','the-council','orbit-rescue','quantum-escape','blackout','signal-drift-2089','the-last-editor-2089']
  for(const game of games){
    const url='https://tg-'+game+'.peppylace32.chatgpt.site/'
    assert(links.has(url),'Missing game link '+url)
  }
} else assert(links.has(hub),'Missing Arcade link')
console.log(config.name, Object.keys(manifest).length, 'files verified')
console.log('SHA256',createHash('sha256').update(JSON.stringify(manifest)).digest('hex'))
