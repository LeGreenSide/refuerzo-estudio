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
const code = ['explore.js','memory.js','reader.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n')
const {paths,sceneText,select}=vm.runInNewContext(code+';({paths,sceneText,select:(i,l)=>{bookId=i;kid.level=l}})',{actions:{},kid:{},books})
assert.equal(paths.length,books.length)
for(const [i,path] of paths.entries()){
  assert.equal(path.choices.length,2)
  for(let l=0;l<3;l++){
    select(i,l)
    const parts=[0,1,2].map(sceneText)
    assert(parts.every(Boolean))
    assert.equal(parts.join(' ').replace(/\s+/g,' '),books[i].passages[l].replace(/\s+/g,' '))
  }
}
const clips=vm.runInNewContext(fs.readFileSync(__dirname+'/assets/sonidos.js','utf8')+';recordings')
assert.equal(clips.length,18)
assert(clips.every(x=>x.startsWith('data:audio/mpeg;base64,')&&x.length>10000))
console.log('Verificación correcta de 20 unidades, lecturas, escenas, clips y números para voz.')
const games = ['content.js','arcade.js','lab.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n')
const sim=vm.runInNewContext(games+';({seaCharts,sailSetup,routeStep,seaNeighbor,lightSetup,traceLight,bubbleSetup,combinations})',
 {actions:{},pages:{},document:{addEventListener(){}}})
for(let l=0;l<3;l++)for(let round=0;round<3;round++){
 const r={l,round,maps:sim.seaCharts[l]}
 sim.sailSetup(r)
 for(let i=0;i<60&&r.waypoints.length;i++){
   const dir=sim.routeStep(r)
   assert(Number.isInteger(dir),'No existe ruta al puerto')
   r.boat=sim.seaNeighbor(r,r.boat,dir)
   if(r.water[r.boat]===r.waypoints[0])r.waypoints.shift()
 }
 assert.equal(r.waypoints.length,0)
 sim.lightSetup(r)
 assert(!sim.traceLight(r).hit)
 let solved=false
 for(let mask=0;mask<2**r.mirrors.length;mask++){
   r.mirrors.forEach((m,j)=>m.tilt=(mask>>j)&1?1:-1)
   if(sim.traceLight(r).hit)solved=true
 }
 assert(solved,'El cristal es inalcanzable')
 for(let i=0;i<30;i++){
   sim.bubbleSetup(r)
   assert(sim.combinations(r).length)
 }
}
console.log('Tableros de luz, navegación y cálculo verificados.')
const voices = vm.runInNewContext(fs.readFileSync(__dirname+'/assets/voces-cl.js','utf8')+';chileClips')
assert.equal(voices.length,17)
assert(voices.every(v=>v.startsWith('data:audio/mpeg;base64,')&&v.length>2500))
const source=fs.readFileSync(__dirname+'/app.js','utf8')
const list=[{lang:'es-ES',name:'Microsoft Helena',localService:true}]
const options={voiceName:'Microsoft Helena'}
const choose=vm.runInNewContext(source.slice(source.indexOf('function voices('),source.indexOf('let speechId'))+';bestVoice',{state:options,synth:{getVoices:()=>list}})
assert.equal(choose(),undefined)
list.push({lang:'es-CL',name:'Lorenzo'},{lang:'es_CL',name:'Catalina'})
assert.equal(choose().name,'Catalina')
options.local=true
assert.equal(choose(),undefined)
console.log('Voces chilenas y migración de selección verificadas.')
const zones=['viajes.js','ciudad.js','bosque.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n')
const {trips,arcadeTitles,treasureNames,pipeFlow,twistTube,tokenNames,combinations}=vm.runInNewContext(
 games+'\n'+zones+'\n;({trips,arcadeTitles,treasureNames,pipeFlow,twistTube,tokenNames,combinations})',
 {actions:{},main:{addEventListener(){}},pages:{},document:{addEventListener(){}}})
assert.equal(arcadeTitles.length,15)
assert.equal(treasureNames.length,15)
const english=vm.runInNewContext(fs.readFileSync(__dirname+'/assets/english.js','utf8')+';englishClips')
for(const name of tokenNames)assert(english[name],name)
for(let l=0;l<3;l++)for(let round=0;round<3;round++){
 for(let index=5;index<15;index++){
  const r={index,l,round,branch:[0,1]}
  trips[index].setup(r)
  assert(r.prompt)
  if(index===5){
   assert.deepEqual(Array.from(r.coins),l===0?[10,50,100]:[10,50,100,500])
   for(const amount of [r.price,r.paid,r.target])assert.equal(amount%10,0)
   assert(r.target>0)
   assert.equal(r.target,l===2?1000-r.price:r.price)
  }
  if(index===8||index===12){
   const cells=r.path||r.cells
   assert.equal(new Set(cells).size,cells.length)
   for(const n of cells)assert(n>=0&&n<r.cols*(r.rows||r.cols))
  }
  if(index===11&&round===2)assert.equal(r.choices.filter(c=>c[2]).length,1)
  if(index===12){
   assert(pipeFlow(r)<r.cells.length)
   for(let i=0;i<4*r.cells.length&&pipeFlow(r)<r.cells.length;i++){
    const j=pipeFlow(r);r.pipes[j]=twistTube(r.pipes[j])
   }
   assert.equal(pipeFlow(r),r.cells.length)
  }
  if(index===13)assert(combinations(r).length)
 }
}
console.log('Verificados los diez juegos de la ciudad y el bosque en los tres niveles.')



