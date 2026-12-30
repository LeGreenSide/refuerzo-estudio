'use strict'
trips[10]={
 setup(r){
  const count=r.l+2
  r.share=randomInt(2+r.l,4+r.l*2)
  r.honey=range(count).map(()=>0)
  r.total=r.share*count;r.spoon=1
  r.prompt=`Reparte ${r.total} gotas de miel entre ${count} abejas por igual. ${r.l?'Elige cuántas gotas y toca una abeja.':'Toca una abeja para darle una gota.'}`
 },
 scene(r){
  const left=r.total-sum(r.honey)
  return `<div class="counter">Quedan ${left} gotas</div>
  ${r.l?strip([1,2,3].map(n=>tripBtn('+'+n+' '+(n===1?'gota':'gotas'),'ladle'+n,r.spoon===n?'primary':'toy','aria-pressed="'+(r.spoon===n)+'"')).join('')):''}
  <div class="hives">${r.honey.map((n,i)=>`<div>${tripBtn(spriteTile(14)+`<b>${n}</b>`,i,'bee','aria-label="Abeja '+(i+1)+', '+n+' gotas"')}
   <div class="jar"><span style="height:${Math.min(n*100/(r.share+2),100)}%"></span></div>
   ${tripBtn('−1','less'+i,'outline','aria-label="Quitar una gota a la abeja '+(i+1)+'" '+(!n?'disabled':''))}</div>`).join('')}</div>
  ${strip(tripBtn('Revisar reparto','check','primary'))}`
 },
 hint(r){
  const extra=r.honey.findIndex(n=>n>r.share)
  const few=r.honey.indexOf(Math.min(...r.honey))
  if(r.spoon>1&&r.honey[few]+r.spoon>r.share){markTrip('ladle1');return 'Usa la cuchara de una gota para ajustar el reparto.'}
  markTrip(extra>=0?'less'+extra:sum(r.honey)===r.total?'check':few)
  return extra>=0?'Quita una gota del frasco que tiene de más.':'Da una gota a cada abeja por turno hasta que los frascos queden iguales.'
 },
 act(r,v){
  if(v==='check'){
   if(r.honey.every(n=>n===r.share))return roundWon(`${r.total} dividido entre ${r.honey.length} da ${r.share}. ¡Todas tienen lo mismo!`)
   return retryTrip(sum(r.honey)<r.total?'Todavía queda miel por repartir.':'Compara los frascos. Quita una gota del que tiene más.')
  }
  if(v.startsWith('ladle'))r.spoon=+v.slice(5)
  else if(v.startsWith('less'))r.honey[+v.slice(4)]--
  else if(sum(r.honey)+r.spoon<=r.total)r.honey[+v]+=r.spoon
  else if(sum(r.honey)<r.total)return retryTrip('Queda menos miel. Elige una cuchara más pequeña.')
  else return retryTrip('Ya repartiste toda la miel. Puedes quitar una gota o revisar el reparto.')
  tripMove(v,'pop')
 }
}
// Cada decisión cambia la escena siguiente y las pistas del desenlace.
const forestBooks=[
 {title:'Un nido para Pío',intro:'Pío bajó a buscar semillas. Al volver, todos los árboles le parecieron iguales. ¿A quién pedimos ayuda?',
 routes:[[10,'A la rana','La rana vio caer una pluma junto al río.','río'],[12,'Al gato','El gato oyó un pío al lado del puente.','puente']],
 clues:[[14,'Seguir a la abeja','La abeja señaló una flor roja junto al nido.','flor roja'],[13,'Seguir al perro','El perro encontró una cinta azul bajo el nido.','cinta azul']],
 task:'¿Dónde está el nido de Pío?',end:'Pío volvió a su nido y guardó una semilla para cada amigo.'},
 {title:'El concierto de medianoche',intro:'En el bosque se apagaron los faroles. Para guiar al público hasta el concierto, Nina necesita averiguar dónde cantará el coro. ¿Qué pista investigas?',
 routes:[[8,'Un silbido','El pájaro ensayaba junto al roble. Dijo que el coro cantaría allí mismo.','roble'],[10,'Un chapoteo','La rana afinaba su voz en la laguna. Allí iban a reunirse los cantantes.','laguna']],
 clues:[[12,'Abrir el sobre del gato','Dentro había un dibujo del cielo lleno de estrellas. La función empezaría después del atardecer.','de noche'],[14,'Leer la nota de la abeja','La nota decía que el concierto se adelantó hasta la salida del sol.','al amanecer']],
 task:'Elige el cartel con el lugar y el momento correctos.',end:'Nina puso el cartel y el bosque se llenó de música.'},
 {title:'La biblioteca sumergida',intro:'Una tormenta inundó la biblioteca. Queda un solo libro seco. Si desciframos dónde está y cómo entrar, podremos salvar sus cuentos. ¿Qué camino eliges?',
 routes:[[9,'Seguir las burbujas','El pez descartó la torre porque se había mojado. En la otra sala, la cueva, todavía había polvo sobre los estantes.','cueva'],[8,'Seguir las plumas','El pájaro vio agua en la cueva. En cambio, las ventanas de la torre estaban cerradas desde antes de la tormenta.','torre']],
 clues:[[13,'Buscar en la mochila','El perro encontró dos llaves. La de plata estaba doblada y la de cobre seguía intacta.','llave de cobre'],[12,'Mirar bajo la manta','El gato encontró un papel que decía que la llave de cobre abría el huerto. La otra, de plata, abría la sala seca.','llave de plata']],
 task:'Combina las pistas para rescatar el libro.',end:'Al abrir el libro, las primeras palabras fueron los nombres de quienes lo rescataron.'}
]
trips[11]={
 setup(r){
  const b=forestBooks[r.l]
  if(!r.round)r.branch=[]
  r.lines=[b.intro]
  if(r.round>0)r.lines.push(b.routes[r.branch[0]][2])
  if(r.round>1)r.lines.push(b.clues[r.branch[1]][2])
  r.prompt=[b.title+'. Elige el camino que quieras.','Elige cómo sigue la aventura.',b.task][r.round]
  r.speech=r.lines.slice(-1)
  if(r.round<2)r.choices=r.round?b.clues:b.routes
  else{
   const [x,y]=r.branch
   r.choices=shuffle([[x,y],[1-x,y],[x,1-y],...(r.l?[[1-x,1-y]]:[])].map(([i,j])=>[null,b.routes[i][3]+' · '+b.clues[j][3],i===x&&j===y]))
  }
  r.speech.push(...r.choices.map(c=>c[1]))
 },
 scene(r){
  const b=forestBooks[r.l]
  return `<article class="openPage">${spriteTile([11,b.routes[r.branch[0]]?.[0],b.clues[r.branch[1]]?.[0]][r.round])}<h2>${b.title}</h2>
  ${r.lines.map((t,i)=>`<p class="${i===r.round?'currentLine':''}">${t}</p>`).join('')}</article>`+
  strip(r.choices.map(([n,label],i)=>tripBtn((n==null?'':spriteTile(n))+label,i,'storyPick')).join(''))
 },
 hint(r){
  if(r.round<2)return 'Los dos caminos sirven. Elige el que te dé más curiosidad.'
  markTrip(r.choices.findIndex(c=>c[2]))
  return 'Busca el lugar en la segunda parte y la otra pista en la última.'
 },
 act(r,v){
  if(r.round<2){
   r.branch.push(+v);markTrip(v)
   return roundWon(r.round?'¡Ya tienes las dos pistas!':'¡Vamos por ese camino!')
  }
  if(!r.choices[v][2])return retryTrip('Una pista no coincide. Vuelve a leer las dos últimas partes.')
  markTrip(v);roundWon(forestBooks[r.l].end)
 }
}
// Las bocas de cada tubo son N, E, S y O en el sentido del reloj.
const pipePaths=[['ES','SE','ES'],['EESS','SESE','ESSE'],['EEESSWSE','SSEENESS','ESESES']]
function pipeDir(a,b,cols){return [-cols,1,cols,-1].indexOf(b-a)}
function pipeFlow(r){
 let i=0
 while(i<r.pipes.length&&r.pipes[i].every(n=>r.solution[i].includes(n)))i++
 return i
}
function twistTube(t){return t.map(n=>(n+1)%4)}
trips[12]={
 setup(r){
  r.cols=r.l+2
  r.cells=[0]
  for(const d of pipePaths[r.l][r.round])r.cells.push(r.cells.at(-1)+({E:1,S:r.cols,W:-1,N:-r.cols})[d])
  r.solution=r.cells.map((n,i)=>[i?pipeDir(n,r.cells[i-1],r.cols):3,i===r.cells.length-1?1:pipeDir(n,r.cells[i+1],r.cols)])
  r.pipes=r.solution.map(t=>randomInt(0,2)?twistTube(t):t)
  if(pipeFlow(r)===r.cells.length)r.pipes[0]=twistTube(r.pipes[0])
  r.prompt='Gira los tubos para llevar el agua desde la gota hasta las raíces. Sigue el camino azul.'
 },
 scene(r){
  const wet=pipeFlow(r)
  return `<div class="garden"><span>💧→</span><div class="pipes" style="--columns:${r.cols}">${range(r.cols**2).map(n=>{
   const i=r.cells.indexOf(n)
   if(i<0)return '<span>🌿</span>'
   const t=r.pipes[i]
   return tripBtn(t.map(d=>`<i style="rotate:${90*d}deg"></i>`).join(''),i,'tube'+(i<wet?' wet':''),`aria-label="Tubo ${cellName(r,n)}, ${t.map(d=>['norte','este','sur','oeste'][d]).join(' y ')}"`)
  }).join('')}</div><span>→${wet===r.cells.length?'🌻':'🌱'}</span></div>
  ${strip('Las raíces absorben agua del suelo.')}`
 },
 hint(r){markTrip(pipeFlow(r));return 'Gira la pieza marcada hasta que reciba el agua y apunte al siguiente tubo.'},
 act(r,v){
  r.pipes[v]=twistTube(r.pipes[v]);tripMove(v,'splash')
  if(pipeFlow(r)===r.cells.length)roundWon('¡Agua para las raíces! El tallo lleva el agua hacia las hojas.')
 }
}
trips[13]={
 setup(r){
  const [size,pieces]=[
   [[2,[1,1]],[3,[1,1,1]],[4,[1,1,2,2]]],
   [[4,[1,2,2,2]],[6,[3,2,1,3]],[8,[4,2,1,1,4]]],
   [[6,[2,2,3,2]],[8,[2,1,1,4,2]],[12,[6,4,3,2,3]]]
  ][r.l][r.round]
  r.target=size;r.values=shuffle(pieces)
  r.selected=[]
  r.prompt='Completa el puente con tablones que sumen un entero. '+(r.target===2?'Usa dos mitades.':'Mira cuántas partes cubre cada tablón.')
 },
 scene(r){
  const count=sum(shots(r))
  return `<div class="river"><div class="crossing"><span class="walker" style="left:${100*count/r.target}%">${spriteTile(10)}</span>
  <div class="spanLine" style="--columns:${r.target}">${range(r.target).map(()=>'<i></i>').join('')}</div>
  <div class="built">${shots(r).map(n=>`<b style="width:${100*n/r.target}%">1/${r.target/n}</b>`).join('')}</div></div></div>
  <div class="counter">${count} de ${r.target} partes</div>
  ${strip(r.values.map((n,i)=>r.selected.includes(i)?'':tripBtn('1/'+(r.target/n),i,'plank',`draggable="true" style="--units:${n}"`)).join('')+rewind())}`
 },
 hint(r){
  const n=combinations(r)[0]
  if(n==null){markTrip('undo');return 'No hay un tablón que encaje. Deshaz el último paso y prueba otra combinación.'}
  markTrip(n)
  return `El puente tiene ${r.target} partes iguales. Este tablón cubre ${r.values[n]}.`
 },
 act(r,v){
  if(v==='undo')r.selected.pop()
  else if(sum(shots(r))+r.values[v]>r.target)return retryTrip('Ese tablón es demasiado largo. Prueba otro o deshaz el último paso.')
  else r.selected.push(+v)
  tripMove(v,'flip')
  if(sum(shots(r))===r.target)roundWon(`¡La rana cruzó! ${shots(r).map(n=>'1/'+(r.target/n)).join(' + ')} = 1.`)
 }
}
trips[14]={
 setup(r){
  r.animals=shuffle([8,9,10,11,12,13]).slice(0,4+r.l)
  r.order=shuffle(r.animals).slice(0,2+r.l)
  r.found=[]
  r.prompt='Fotografía los seres vivos en el orden que escuches. Toca cada palabra para oírla de nuevo.'
  r.speech=r.order.map(i=>englishPart(tokenNames[i]))
 },
 scene(r){
  return wordOrder(r)+`<div class="safari">${r.animals.map(n=>{
   const [x,y]=[[20,15],[28,81],[50,68],[81,22],[51,27],[78,72]][n-8]
   return tripBtn(spriteTile(n),n,'wild'+(r.found.includes(n)?' found':''),`style="${atPoint(x,y)}" aria-label="Fotografiar ${tokenSpanish[n]}"`)
  }).join('')}</div>`+strip(r.found.map(n=>`<span class="snapshot">${spriteTile(n)}<small>${tokenSpanish[n]}</small></span>`).join(''))
 },
 hint:wordClue,act:wordChoice
}
