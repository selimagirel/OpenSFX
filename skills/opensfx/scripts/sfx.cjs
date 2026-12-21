// Node 18+ • no modules to install. The editor embeds this same engine and bank.
const fs = require('node:fs')
const path = require('node:path')
const scores = require('./scores.json')
const engine = fs.readFileSync(path.join(__dirname, 'engine.js'), 'utf8')
const {defaults, fields, render, score, arrange, wav} =
  require('node:vm').runInNewContext(engine+'\n;({defaults,fields,render,score,arrange,wav})',{TextEncoder})
const id = name => name.toLowerCase().replace(/[^a-z0-9]+/g,'-')
function make(name, tweaks = {}) {
  const item = scores.find(([,n])=>id(n)===id(name))
  if (!item) throw Error('Unknown sound. Run list to see the available IDs.')
  const p = {...defaults}
  for (const [key,value] of Object.entries(tweaks)) {
    if (!Object.hasOwn(fields,key)) throw Error('Unknown control '+key)
    const [,min,max] = fields[key]
    if (!Number.isInteger(value)||value<min||value>max) throw Error(key+' needs an integer from '+min+' to '+max)
    p[key]=value
  }
  const [group,sound,notes] = item
  const y = render(score(arrange(sound,notes)),p)
  if (!y.every(Number.isFinite)||!y.some(v=>Math.abs(v)>.001)) throw Error('Silent or invalid cue. Check voice levels.')
  return {group, sound, p, data:Buffer.from(wav(y))}
}
module.exports = {scores, make}
function main([cmd,name,file,...args]) {
  if (cmd==='list') {
    const list=scores.map(([g,n])=>({category:g,id:id(n),name:n}))
    return console.log(JSON.stringify(list.filter(row=>JSON.stringify(row).toLowerCase().includes((name||'').toLowerCase())),null,2))
  }
  if (cmd==='controls') return console.log(JSON.stringify({defaults,fields},null,2))
  if (!['render','preset'].includes(cmd)||!name||!file||!file.toLowerCase().endsWith('.wav'))
    throw Error('Use list [query], controls, render <id> <out.wav> [key=value ...] or preset <file.json> <out.wav>')
  let tweaks={}
  if (cmd==='preset') {
    const patch=JSON.parse(fs.readFileSync(name,'utf8'))
    if (patch.version!==1||typeof patch.sound!=='string'||!patch.p) throw Error('Expected OpenSFX version 1 JSON')
    name=patch.sound
    tweaks=patch.p
  }
  const changes=args.map(arg=>{
    const m=/^([a-z]+)=(-?\d+)$/.exec(arg)
    if (!m) throw Error('Expected key=integer, got '+arg)
    return [m[1],Number(m[2])]
  })
  const {group,sound,p,data}=make(name,{...tweaks,...Object.fromEntries(changes)})
  fs.mkdirSync(path.dirname(file),{recursive:true})
  fs.writeFileSync(file,data,{flag:'wx'})
  console.log(JSON.stringify({file,group,duration:(data.length-44)/96000,preset:{version:1,sound,p,locks:[]}}))
}
if (require.main===module) {
  try { main(process.argv.slice(2)) } catch(err) { console.error(err.message);process.exitCode=1 }
}
