import fs from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
const code=['lessons','bank','engine'].map(k=>fs.readFileSync(k+'.js','utf8')).join('\n')
const {units,lessons,bank}=vm.runInNewContext(code+'\n;({units,lessons,bank})')
assert.equal(lessons.length,69)
assert.equal(units.length,16)
assert.equal(new Set(lessons.map(t=>t.label)).size,69)
assert.equal(new Set(bank.map(x=>x.id)).size,207)
assert.equal(new Set(units.flatMap(u=>u[1])).size,69)
for(const [i,t] of lessons.entries()){
 assert.equal(t.n,i+1)
 assert(units[t.u][1].includes(t.n))
 assert(t.title && t.brief && t.ref && t.body)
 for(const [,p] of t.body.matchAll(/src="(.*?)"/g))assert(fs.existsSync(p),p)
}
for(const x of bank){
 assert(x.prompt)
 if(x.mode)assert(x.why && x.options.every(Boolean) && new Set(x.options).size===3)
}
console.log('Проверено 69 тем, 69 карточек и 138 тестовых заданий')
