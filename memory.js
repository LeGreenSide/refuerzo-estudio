'use strict'
function reward(){
 return `<div class="reward" aria-hidden="true">${art(5)}${range(12).map(i=>`<i style="--i:${i};--hue:${i*30}">${i%2?'✦':'★'}</i>`).join('')}</div>`
}
function trail(at,total){
 return `<div class="trail" aria-hidden="true">${range(total+1).map(i=>`<span class="${i===at?'here':i<at?'passed':''}">${i===at&&i!==total?'⛵':i===total?art(5):i<at?icon('star','star'):'·'}</span>`).join('')}</div>`
}
let deck
function beginMemory(id){
 subject=Math.floor(+id/4)
 const list=shuffle(units[id].pairs).slice(0,3+kid.level)
 deck={id:+id,open:[],solved:[],tiles:shuffle(list.flatMap(([left,right],i)=>[{i,text:left,first:true},{i,text:right,first:false}]))}
 go('memory');effect('flip');speak(`${kid.name}, destapa dos cartas. Une cada pista con su significado. Tienes todos los intentos que quieras.`)
}
function memoryScreen(){
 const d=deck,complete=d.solved.length===d.tiles.length/2
 const cards=d.tiles.map(({i,text,first},j)=>{
   const matched=d.solved.includes(i),visible=matched||d.open.includes(j)
   const lang=subject===4&&first&&visible?'lang="en"':''
   const label=visible?esc(text):`${art(first?subject:5)}<span>${j+1}</span>`
   return button(label,'flip:'+j,'memoryCard '+(visible?'face':'back')+(matched?' correct':''),`${lang} ${matched?'disabled':''} aria-label="${visible?esc(text):'Carta '+(j+1)+(first?', pista':', significado')}"`)
 }).join('')
 return `<div class="narrow s${subject}">${topbar('subject',false)}
 <section class="card center">${complete?`${reward()}<h1>¡Todas las parejas, ${nameHtml()}!</h1>
 <div class="group">${button('Más juegos','leaveMemory','outline')}${button('Otra vez','memory:'+d.id,'primary')}</div>`:
 `<div class="between"><h2>Memoria · ${units[d.id].name}</h2><strong>${d.solved.length} de ${d.tiles.length/2}</strong></div>
 <p>Destapa una pista y un cofre que vayan juntos.</p>
 <div class="memory" style="--cols:${d.tiles.length/2}">${cards}</div>
 <div class="feedback" role="status"></div>
 <div class="group">${button(icon('lightbulb')+'Ver una pareja','peek','soft')}${d.open.length===2?button('Seguir jugando','hidePair','primary'):''}</div>`}</section></div>`
}
function faceCard(j){
 const d=deck,tile=d.tiles[j]
 return {text:tile.text,lang:subject===4&&tile.first?'en':'es'}
}
function refreshCards(j){
 const y=window.scrollY
 render();window.scrollTo(0,y)
 if(j!=null)$(`[data-action="flip:${j}"]`)?.focus({preventScroll:true})
}
Object.assign(actions,{
 memory:beginMemory,leaveMemory:()=>go('subject'),
 hidePair(){deck.open=[];refreshCards();effect('flip');stop()},
 peek(){
  const d=deck,i=d.open.length===1?d.tiles[d.open[0]].i:d.tiles.find(t=>!d.solved.includes(t.i)).i
  d.open=range(d.tiles.length).filter(j=>d.tiles[j].i===i)
  refreshCards();effect('hint');speak(['Recuerda estos dos lugares.',...d.open.map(faceCard)])
  $('.feedback').textContent='Recuerda estos dos lugares. Luego intenta unirlos.'
 },
 flip(index){
  const d=deck,j=+index,t=d.tiles[j]
  if(d.open.length===2)d.open=[]
  if(d.open.includes(j)){speak([faceCard(j)],true);return}
  d.open.push(j)
  if(d.open.length===1){refreshCards(j);effect('flip');speak([faceCard(j)]);return}
  if(d.tiles[d.open[0]].i!==t.i){
   refreshCards(j);effect('try')
   $('.feedback').textContent='Estas pistas van con otras cartas. Toca otra para continuar.'
   speak([faceCard(j),'Prueba con otra carta.']);return
  }
  d.solved.push(t.i);d.open=[]
  if(d.solved.length===d.tiles.length/2){
   const key=gameKey(d.id,'memory'),fresh=!kid.done[key];kid.done[key]=true;save();go('memory');celebrate(fresh)
  }else{
   refreshCards(d.tiles.findIndex(v=>!d.solved.includes(v.i)))
   effect('ok');feedback(`¡Bien, ${kid.name}! ${d.tiles.filter(v=>v.i===t.i).map(v=>v.text).join(' · ')}`,true,6)
  }
 }
})
