'use strict'
const missions=['La tienda de la isla','Palabras revueltas','Navega hasta el tesoro','El ciclo de la planta','Pack my bag']
const phraseGames=[
 [['El','zorro','salta.'],['Mi','gato','duerme.'],['La','ola','canta.']],
 [['Una','semilla','cae','al','suelo.'],['Los','barcos','llegaron','al','puerto.'],['Mi','hermana','lee','un','cuento.']],
 [['La','niña','encontró','una','carta','bajo','la','mesa.'],['El','perro','buscaba','su','pelota','entre','las','flores.'],['Los','amigos','construyeron','un','castillo','de','arena.']]
]
const growth=[['🌰','Semilla'],['🌱','Germinación'],['🌿','Aparecen hojas'],['🪴','Planta adulta'],['🌼','Flor'],['🍎','Fruto con semillas']]
const bag=[['🧢','cap'],['🧥','jacket'],['🍎','apple'],['🥛','milk'],['👗','dress'],['👟','shoes'],['🍞','bread'],['🧦','socks'],['🧀','cheese']]
let mission
function beginMission(){
 const level=kid.level
 const m=mission={level,chosen:[],done:false}
 if(subject===0){
   m.total=[12,53,324][level]+Math.floor(Math.random()*6)
   m.items=[1,5,10,50,100].slice(0,level+3)
   m.prompt=`Compra una brújula por ${m.total} pesos. Toca las monedas para pagar justo.`
 }else if(subject===2){
   m.size=3+level;m.boat=0;m.goal=m.size*m.size-1
   m.rocks=[[4],[2,5,10],[2,6,8,13,16,22]][level]
   m.prompt='Lleva el barco al cofre sin pasar por las rocas. El norte está arriba.'
 }else{
   if(subject===1){
     m.order=shuffle(phraseGames[level])[0]
     m.prompt='Arma la oración. Comienza con mayúscula y termina con un punto.'
   }else if(subject===3){
     m.order=growth.filter((_,i)=>level===2||level===1&&i!==3||[0,1,4,5].includes(i)).map(x=>x.join(' '))
     m.prompt='Ordena las etapas de una planta desde la semilla hasta el fruto.'
   }else{
     const items=shuffle(bag).slice(0,5+2*level)
     m.order=items.slice(0,2+level).map(x=>x[0]);m.items=shuffle(items)
     m.english='Pack these things in order. '+items.slice(0,m.order.length).map(x=>x[1]).join(', ')+'.'
     m.prompt='Guarda las cosas en la mochila en el orden que escuches.'
   }
   if(!m.items)m.items=shuffle(m.order)
 }
 go('mission');effect(['coin','page','splash','grow','flip'][subject]);sayMission()
}
function sayMission(force=false){
 const m=mission
 speak([kid.name+', '+m.prompt,{text:m.english||'',lang:'en'}],force)
}
function missionScreen(){
 const m=mission
 let board
 if(subject===2){
   board=`<div class="ocean" style="--n:${m.size}">${range(m.size**2).map(i=>`<span>${i===m.boat?'⛵':i===m.goal?'💰':m.rocks.includes(i)?'🪨':'·'}</span>`).join('')}</div>
   <p class="small">Fila ${Math.floor(m.boat/m.size)+1}, columna ${m.boat%m.size+1}. Meta en fila y columna ${m.size}.</p>
   <div class="group">${['↑ Norte','← Oeste','Este →','↓ Sur'].map((s,i)=>button(s,'move:'+i,'soft')).join('')}</div>`
 }else{
  const amount=m.chosen.reduce((a,i)=>a+(subject===0?m.items[i]:1),0)
  const tile=i=>subject===4?m.items[i][0]:m.items[i]
  board=`${m.english?`<p class="clue" lang="en">${m.english}</p>`:''}
  ${subject===0?`<h2>${icon('compass')} $${m.total}</h2><p>Has pagado $${amount}.</p>`:''}
  <div class="slots">${m.chosen.map(i=>`<span>${subject===0?'$':''}${tile(i)}</span>`).join('')||'Toca una pieza para empezar'}</div>
  <div class="group">${m.items.map((x,i)=>button((subject===0?'$':'')+tile(i),'piece:'+i,subject===0?'coin':'outline '+(subject===4?'emoji':''),(subject!==0&&m.chosen.includes(i)?'disabled ':'')+(subject===4?`aria-label="${x[1]}"`:''))).join('')}</div>
  <div class="group">${button(icon('undo-2')+'Deshacer','takeBack','flat')}${button('Comprobar','verify','primary')}</div>`
 }
 return `<div class="narrow s${subject}">${topbar('subject',false)}<div class="card center">${m.done?'':picture(18+subject,'','missionArt')}<h1>${missions[subject]}</h1>
 ${m.done?`${reward()}<h2>¡Lo lograste, ${nameHtml()}!</h2><p>${m.result}</p><div class="group">${button('Volver','leaveMission','outline')}${button('Otra vez','mission','primary')}</div>`:
 `<p class="prompt">${m.prompt}</p><div class="row">${button(icon('headphones')+'Escuchar','sayMission','soft')}${button(icon('lightbulb')+'Pista','missionHint','flat')}</div>${board}<div class="feedback" role="status"></div>`}</div></div>`
}
function missionWin(){
 const key=`extra-${subject}-${kid.level}`,fresh=!kid.done[key]
 mission.done=true;mission.result=kid.done[key]?'¡Completaste otra ronda!':'¡Una estrella más para tu colección!'
 kid.done[key]=true;save();render();celebrate(fresh)
}
function slotValue(i){return subject===4?mission.items[i][0]:mission.items[i]}
function missionHint(){
 const m=mission
 if(subject===0){
  const left=m.total-m.chosen.reduce((a,i)=>a+m.items[i],0)
  feedback(left<0?'Te pasaste por '+(-left)+' pesos. Prueba deshacer.':left===0?'¡Ya puedes comprobar!':`Faltan ${left} pesos. Prueba una moneda de ${m.items.filter(x=>x<=left).at(-1)}.`)
 }else if(subject===2){
  feedback(m.level===2?'Desde el inicio, baja dos casillas, ve dos al este y rodea la roca por debajo.':'Desde el inicio, sigue la primera columna hacia el sur y después gira al este.')
 }else{
  const error=m.chosen.findIndex((v,i)=>slotValue(v)!==m.order[i])
  feedback(error>=0?`Mira la posición ${error+1}. Deshaz hasta allí.`:m.chosen.length===m.order.length?'¡Comprueba tu respuesta!':'Ahora busca '+m.order[m.chosen.length]+'.')
 }
}
Object.assign(actions,{
 mission:beginMission,leaveMission:()=>go('subject'),sayMission:()=>sayMission(true),missionHint,
 piece(i){
   const m=mission
   if(subject===0&&m.chosen.length>=m.total){missionHint();return}
   m.chosen.push(+i);effect(['coin','flip','splash','grow','flip'][subject]);render()
   if(subject===4)speak([{text:m.items[i][1],lang:'en'}])
 },
 takeBack(){mission.chosen.pop();effect('flip');render()},
 verify(){
   const m=mission
   if(subject===0?m.chosen.reduce((a,i)=>a+m.items[i],0)===m.total:m.chosen.length===m.order.length&&m.chosen.every((x,i)=>slotValue(x)===m.order[i]))missionWin()
   else{effect('try');missionHint()}
 },
 move(i){
   const m=mission,n=m.size,next=m.boat+[-n,-1,1,n][+i]
   if(next<0||next>=n*n||Math.abs(next%n-m.boat%n)>1){feedback('Ese es el borde del mapa. Prueba otra dirección.');return}
   if(m.rocks.includes(next)){effect('try');feedback('Hay una roca. Busca otro camino.');return}
   m.boat=next
   if(next===m.goal)missionWin()
   else{effect('splash');render()}
 }
})
