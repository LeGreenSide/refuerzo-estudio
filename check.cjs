const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const src = ['content.js','books.js','chile.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n')
const {units, books, mathQuestions, sayNumber}=vm.runInNewContext(src+'\n;({units,books,mathQuestions,sayNumber})',{actions:{}})
function testQ(q) {
  assert(q.text && q.hint && q.right && q.wrong.every(Boolean),JSON.stringify(q))
  assert.equal(new Set([q.right,...q.wrong]).size,3)
}
assert.equal(units.length,20)
units.forEach((u,i)=>{
  for(const side of [0,1])assert.equal(new Set(u.pairs.map(p=>p[side])).size,5,u.name)
  if(i>=4){assert.equal(u.questions.length,5,u.name);u.questions.forEach(testQ)}
  else for(let level=0;level<3;level++)for(let t=0;t<80;t++){
    const qs=mathQuestions(i,level)
    assert.equal(qs.length,5)
    qs.forEach(testQ)
    if(i===0)assert(Number(qs[0].right)<=1000)
  }
})
books.forEach(b=>{
 assert.equal(b.passages.length,3)
 assert.equal(b.questions.length,4)
 b.questions.forEach(testQ)
})
assert.equal(sayNumber(942),'novecientos cuarenta y dos')
console.log('Verificación correcta de 20 unidades, lecturas y números para voz.')
