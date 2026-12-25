import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const read=f=>fs.readFileSync(f,'utf8');
const {bank,lessons,units,keys,exercises,schedule}=vm.runInNewContext(
 ['lessons.js','bank.js','engine.js'].map(read).join('\n')+'\n;({bank,lessons,units,keys,exercises,schedule})'
);
assert.equal(lessons.length,40);
assert.equal(exercises.length,120);
assert.equal(keys.length,40);
assert.equal(units.length,10);
assert.equal(new Set(bank.map(x=>x.id)).size,120);
const ids=units.flatMap(u=>Array.from(u[1]));
assert.equal(ids.length,40);
let images=0;
for(const t of lessons){
 assert.equal(ids.filter(n=>n===t.n).length,1);
 assert.ok(t.title&&t.ref&&t.body.length>400&&!t.body.includes('$'));
 const [id,brief]=keys[t.n-1];
 assert.ok(brief&&(id==='-'||t.body.includes('data-key="'+id+'"')),t.name);
 for(const [,f] of t.body.matchAll(/src="([^"]+)"/g)){
  assert.ok(fs.existsSync(f)&&fs.statSync(f).size>0,f);images++;
 }
}
for(const x of bank){
 assert.ok(x.prompt&&x.t.u>=0);
 if(x.mode)assert.ok(x.why&&x.correct&&x.options.every(Boolean)&&new Set(x.options).size===3,x.prompt)
}
const sample=schedule([[0,1,2],[5,1,2],[8,2,0],[12,3,1]]);
assert.equal(sample[1].level,1);
assert.equal(sample[2].level,0);
assert.equal(sample[3].level,0);
assert.equal(schedule([[0,1,2],[86400001,1,2]])[1].level,2);
console.log('10 блоков, 40 конспектов, 40 карточек, 80 тестовых заданий. Иллюстраций в тексте: '+images);
if(process.argv[2]){
 const inline=f=>'data:image/'+(f.endsWith('.png')?'png':'svg+xml')+';base64,'+fs.readFileSync(f).toString('base64');
 const html=read('index.html').replaceAll('icon.svg',inline('icon.svg'))
 .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read('style.css').replace('assets/dam.svg',inline('assets/dam.svg'))+'</style>')
 .replace(/<script src="([^"]+)"><\/script>/g,(_,f)=>'<script>'+read(f).replace(/assets\/[\w.]+\.(png|svg)/g,inline)+'</script>');
 assert.ok(!html.includes('assets/'));
 fs.writeFileSync(process.argv[2],html);
}
