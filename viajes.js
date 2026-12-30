'use strict'
const trips={}
const destinations=['Isla','Ciudad','Bosque']
const stops=['La feria','El correo','La torre','El tren','La tienda','Colmena','Biblioteca','Huerto','Puente','Refugio']
const locations=[[17,25],[50,24],[82,23],[30,67],[70,66]]
arcadeTitles.push('La feria de frutas','Cartas enredadas','La torre del reloj','Tren a la cordillera','La tienda de Mila',
 'El reparto de miel','El árbol de los cuentos','Agua para el huerto','Puente de fracciones','Safari en inglés')
treasureNames.push('Moneda de la feria','Sello viajero','Reloj de la plaza','Tren cordillerano','Sombrero de Mila',
 'Abeja de oro','Libro del bosque','Brote del sur','Puente del río','Foto del refugio')
const arcSubject=i=>i<5?i:[0,1,0,2,4,0,1,3,0,4][i-5]
const spriteTile=i=>`<span class="piece" aria-hidden="true" style="--xy:${i%4*100/3}% ${Math.floor(i/4)*100/3}%"></span>`
function placeArt(i){
 const [x,y]=locations[i%5]
 return `<span aria-hidden="true" class="placeArt area${Math.floor(i/5)}" style="background-position:${(x-14)/.72}% ${(y-21)/.58}%"></span>`
}
const badgeArt=i=>i<5?crew(i):placeArt(i)
function travelMenu(zone){
 return `<div class="section travelHeader"><h2>${icon('compass')}Explorar</h2>${levelPicker()}</div>
 <div class="rail" role="group" aria-label="Destinos">${destinations.map((name,z)=>{
 const total=range(5).filter(j=>kid?.done[arcadeKey(5*z+j,kid.level)]).length
 return button(`<span class="stationPic"></span><span>${name}</span><small>${icon('star','star')} ${total}/5</small>`,'travel:'+z,'area'+z,'aria-pressed="'+(z===zone)+'"')
 }).join('')}</div>`
}
function destination(z){
 return travelMenu(z)+`<section class="trip area${z}">
 <div class="between"><h1>${z===1?'Ciudad Cordillera':'Bosque del Sur'}</h1>${round('headphones','Escuchar el mapa','mapListen','soft')}</div>
 <p>${nameHtml()}, toca un lugar para jugar.</p>
 <div class="landMap">${range(5).map(j=>{
 const i=z*5+j,done=kid.done[arcadeKey(i,kid.level)]
 return button(`<span>${done?icon('star','star'):icon('play')} ${stops[i-5]}</span>`,'arc:'+i,'landmark',`style="left:${[17,50,83,30,70][j]}%;top:${j<3?3:48}%" aria-label="${arcadeTitles[i]}, ${subjects[arcSubject(i)].name}${done?', completado':''}"`)
 }).join('')}</div></section>`
}
actions.travel=z=>{
 kid.zone=+z;save();go('home');effect('wind')
 if(!kid.zone)document.querySelector('.travelHeader').scrollIntoView({block:'start'})
 speak(kid.name+', llegamos a '+destinations[z]+'. Elige un juego.')
}
actions.mapListen=()=>speak([main.querySelector('h1').innerText,'Toca un lugar para jugar.',...arcadeTitles.slice(kid.zone*5,kid.zone*5+5)],true)
function tripBoard(r){
 return `<div class="tripBoard area${Math.floor(r.index/5)} board${r.index}">${trips[r.index].scene(r)}</div>`
}
const tripBtn=(label,value,cls='toy',extra='')=>button(label,'trip:'+value,cls,extra)
const strip=html=>`<div class="strip">${html}</div>`
const rewind=()=>tripBtn(icon('undo-2')+'Deshacer','undo','outline')
function markTrip(value){
 document.querySelectorAll('.tripBoard .marked').forEach(el=>el.classList.remove('marked'))
 main.querySelector(`[data-action="trip:${value}"]`)?.classList.add('marked')
}
function tripMove(value,fx='pop'){
 stop();effect(fx);arcMsg('',false);redraw('trip:'+value)
}
function retryTrip(msg){effect('try');arcMsg(msg)}
actions.trip=value=>{
 if(page!=='arcade'||run.lock)return
 trips[run.index].act(run,value)
}
const englishPart=text=>({lang:'en',text})
const tokenNames=['cap','a yellow hat','jacket','a yellow dress','red shoes','blue shoes','red socks','a blue dress','bird','fish','a frog','tree','the cat','the dog']
const tokenSpanish=['gorra','sombrero amarillo','chaqueta','vestido amarillo','zapatillas rojas','zapatillas azules','calcetines rojos','vestido azul','pájaro','pez','rana','árbol','gato','perro']
function wordOrder(r){
 return strip(r.order.map((n,i)=>tripBtn((r.found.includes(n)?'✓ ':'')+tokenNames[n],'hear'+n,'wordChip '+(r.found.includes(n)?'found':''),'lang="en"')).join(''))
}
function wordChoice(r,v){
 if(v.startsWith('hear')){speak([englishPart(tokenNames[+v.slice(4)])],true);return}
 const n=+v
 if(r.found.includes(n))return
 const target=r.order[r.found.length]
 if(n!==target){effect('try');arcMsg('Eso es '+tokenSpanish[n]+'. Busca la siguiente pista.',false);speak([englishPart(tokenNames[n]),'Busca',englishPart(tokenNames[target])]);return}
 r.found.push(n);tripMove(v,r.index===9?'coin':'camera')
 if(r.found.length===r.order.length)roundWon(r.index===9?'¡Pedido listo! Mila ya puede abrir la tienda.':'¡Completaste tu álbum de fotos!')
 else speak([englishPart(tokenNames[n]),'Ahora busca',englishPart(tokenNames[r.order[r.found.length]])])
}
function wordClue(r){
 const n=r.order[r.found.length]
 markTrip(n)
 return 'Busca en la imagen lo que significa '+tokenSpanish[n]+'.'
}
// El toque simple y el teclado usan la misma acción que arrastrar.
const dropPlaces={5:'.coins',6:'.mail',9:'.bag',13:'.river'}
main.addEventListener('pointerdown',e=>{
 const tile=e.target.closest('.tripBoard [draggable=true]:not(:disabled)')
 if(!tile||e.button!==0||!e.isPrimary||run.lock)return
 const goal=main.querySelector(dropPlaces[run.index])
 const startX=e.clientX,startY=e.clientY
 let dragging=false
 tile.setPointerCapture(e.pointerId)
 tile.onpointermove=move=>{
  const dx=move.clientX-startX,dy=move.clientY-startY
  if(!dragging&&Math.hypot(dx,dy)<9)return
  dragging=true
  goal.classList.add('dropHere')
  tile.style.translate=dx+'px '+dy+'px'
  tile.classList.add('carried')
 }
 tile.onlostpointercapture=()=>{
  tile.classList.remove('carried')
  goal.classList.remove('dropHere')
  tile.style.translate=''
  tile.onpointermove=tile.onpointerup=tile.onlostpointercapture=null
 }
 tile.onpointerup=up=>{
  if(!dragging)return
  const b=goal.getBoundingClientRect()
  tile.onclick=ev=>ev.stopPropagation()
  setTimeout(()=>{tile.onclick=null},0)
  if(up.clientX>=b.left&&up.clientX<=b.right&&up.clientY>=b.top&&up.clientY<=b.bottom)actions.trip(tile.dataset.action.split(':')[1])
 }
})
main.addEventListener('dragstart',e=>{
 if(e.target.closest('.tripBoard'))e.preventDefault()
})

