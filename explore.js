'use strict'
const pictures=[
 ['El ratón en la cola de un león','Un león bajo la red','Los amigos rompen los últimos nudos'],
 ['Un racimo sobre el zorro','Un salto entre las parras','Un tordo prueba las uvas'],
 ['Un molinero le da botas a un gato','El gato espera en el huerto','Una visita al palacio'],
 ['Tejedores en el taller','El emperador mira el telar','Una niña observa el desfile'],
 ['Paz dibuja cerca del faro','Un haz de luz atraviesa la bruma','Paz y su papá se abrazan'],
 ['El viento lleva las semillas','Una raíz crece bajo tierra','Flores amarillas en un prado']
]
function picture(n,alt='',cls=''){
 const pos=n%9
 return `<span class="painting ${cls}" ${alt?`role="img" aria-label="${esc(alt)}"`:'aria-hidden="true"'} style="--sheet:var(--${['libroA','libroB','islas'][Math.floor(n/9)]});--xy:${pos%3*50}% ${Math.floor(pos/3)*50}%"></span>`
}
// Cortes por oración, rutas del lector y puntos de interés en la ilustración.
const paths=[
 {cuts:[[2,3],[4,6],[6,10]],ask:'¿Qué llevarás al bosque?',choices:[
 ['Una lupa','Busca el lugar donde la cuerda es más delgada.','Con tu lupa encuentras una hebra suelta. El ratón empieza por ahí.','El ratón te enseña a reconocer sus diminutas huellas con la lupa.'],
 ['Una campanita','Haz que el ratón vuelva hacia el rugido.','Tu campanita guía al ratón entre los árboles. ¡Ya ve la red!','Los amigos acuerdan tocar la campanita si se vuelven a perder.']],
 find:['la red',75,43],challenge:'El ratón necesita tu ayuda. Encuentra la red que aprieta al león.'},
 {cuts:[[1,3],[2,5],[3,8]],ask:'¿Desde dónde mirarás el salto?',choices:[
 ['Desde una rama','Estás junto al tordo. Busca el punto más alto del salto.','Desde arriba ves un espacio entre las patas y las uvas. Faltó muy poquito.','El tordo baja un racimo. El zorro por fin prueba una uva y cambia de opinión.'],
 ['Desde el camino','Ponte junto al zorro y mira hacia arriba.','Desde abajo ves el racimo balancearse. Ni una uva cayó al suelo.','Dibujas una escalera en la tierra. Al verla, el zorro decide pedir ayuda.']],
 find:['el racimo',65,18],challenge:'¿Qué intenta alcanzar el zorro? Toca el racimo.'},
 {cuts:[[2,3],[3,6],[5,9]],ask:'¿Qué llevarás para ayudar al gato?',choices:[
 ['Una lechuga','Hay que atraer al conejo con una pista deliciosa.','Dejas una hoja junto al saco. El conejo la olfatea y se acerca.','Con las semillas que quedan, el molinero y tú plantan un huerto.'],
 ['Un cascabel','Necesitas una señal cuando llegue el conejo.','Cuelgas el cascabel de la rama más baja. ¡Tilín! Ya llegó el conejo.','Al volver, cuelgas el cascabel en la puerta del molino para anunciar visitas.']],
 find:['el conejo',81,62],challenge:'Encuentra al visitante de orejas largas.'},
 {cuts:[[1,3],[2,3],[4,8]],ask:'¿Qué pista llevarás al desfile?',choices:[
 ['Un hilo rojo','Compara el hilo de verdad con la nueva tela.','Tu hilo rojo se ve perfectamente. En el telar no hay otro hilo que comparar.','Con tu hilo rojo y muchos más, los vecinos cosen una capa de verdad.'],
 ['Una libreta','Dibuja solo lo que puedes observar.','Dibujas un marco de madera y dejas el centro vacío. ¡Eso es lo que ves!','Tu dibujo del telar vacío llega al periódico. Ya nadie duda de la niña.']],
 find:['el telar',29,43],challenge:'Toca el marco de madera donde se supone que hay una tela.'},
 {cuts:[[2,3],[2,4],[3,9]],ask:'¿Cómo acompañarás a Paz?',choices:[
 ['Contar destellos','Uno, dos… una pausa. Recuerda el ritmo.','Cuentas dos destellos. El barco cambia de rumbo hacia la luz.','Paz y tú inventan un saludo de dos palmadas para recibir a su papá.'],
 ['Dibujar la ruta','Sigue el haz de luz desde la torre hasta el agua.','Pintas una línea dorada hasta el bote. Ya sabes por dónde regresará.','Paz le regala el dibujo a su papá. Él lo guarda junto a la brújula.']],
 find:['el bote',77,68],challenge:'Busca el bote que navega entre la bruma.'},
 {cuts:[[1,4],[2,4],[4,7]],ask:'¿Qué usarás para cuidar la semilla?',choices:[
 ['Una regadera','La tierra está seca. Dale un poco de agua.','La tierra se humedece. La raíz ya puede absorber el agua.','Vuelves con la regadera. Rodeada de flores, una abeja vino a visitar tu jardín.'],
 ['Una pala','Prepara un espacio para que la raíz se extienda.','Aflojas la tierra con cuidado. Ahora hay espacio para que la raíz crezca.','Con la pala preparas otra parcela para las semillas que viajarán con el viento.']],
 find:['la raíz',49,79],challenge:'Busca la parte que crece bajo tierra.'}
]
let tale
function followBook(id){
 bookId=+id
 tale={stage:0,route:null,found:false,order:shuffle([0,1,2]),sorted:0}
 if(tale.order.join('')==='012')tale.order.reverse()
 go('tale');effect('page');tell()
}
function sceneText(i){
 const [a,b]=paths[bookId].cuts[kid.level]
 return sentences().slice([0,a,b][i],[a,b,undefined][i]).join('').trim()
}
const chapter=()=>picture(3*bookId+tale.stage,pictures[bookId][tale.stage])
function tell(manual=false){
 const p=paths[bookId],i=tale.stage,route=p.choices[tale.route]
 if(i===4)return guideLine(8,manual)
 if(i===3)return speak('Ordena las imágenes del cuento. Encuentra primero el inicio.',manual)
 const text=i===0?[sceneText(0),p.ask,...p.choices.map(c=>c[0])]:i===1?(tale.found?[route[2]]:[sceneText(1),route[1],p.challenge]):[sceneText(2),'Tu final.',route[3]]
 speak(text,manual)
}
function taleScreen(){
 const b=books[bookId],p=paths[bookId],s=tale.stage,choice=p.choices[tale.route]
 const top=`<div class="between top">${back('books','Cuentos')}<div class="row">${button(icon('headphones')+'Escuchar','tell','soft')}${round('square','Detener','stop')}</div></div>`
 if(s===4)return `<div class="narrow">${top}<section class="center card">${reward()}<h1>¡Historia completa, ${nameHtml()}!</h1><p>Ordenaste el inicio, el desarrollo y el final.</p>
 <div class="group">${button('Otro final','tale:'+bookId,'outline')}${button('Descubrir pistas','quiz','primary')}${button('Más cuentos','books','soft')}</div></section></div>`
 if(s===3)return `${top}<section class="card center"><h1>Reconstruye la historia</h1><p class="prompt">Toca ${['el inicio','lo que pasó después','el final'][tale.sorted]}.</p>
 <div class="film">${tale.order.map(n=>button(picture(3*bookId+n,pictures[bookId][n])+(n<tale.sorted?`<strong>${icon('check')} ${n+1}</strong>`:''),'order:'+n,'frame',n<tale.sorted?'disabled':'')).join('')}</div>
 <div role="status" class="feedback"></div></section>`
 const [item,x,y]=p.find
 return `${top}<section class="spread card"><div class="artpage"><div class="hotScene">
 ${chapter()}${s===1&&!tale.found?'<button class="seek" aria-label="Explorar la ilustración" data-action="seek"></button>':''}${s===1?`<button class="target ${tale.found?'found':''}" data-action="findIt" aria-label="Encontrar ${item}" style="left:${x}%;top:${y}%">${tale.found?icon('check'):icon('sparkles')}</button>`:''}</div>
 <div class="between"><strong>${['Inicio','En busca de pistas','Desenlace'][s]} · ${s+1} de 3</strong>${button('Practicar lectura','read:'+bookId,'flat')}</div></div>
 <div class="stack"><h1>${b.title}</h1><div class="prose">${esc(sceneText(s))}</div>
 ${s===0?`<h3>${p.ask}</h3><div class="row">${p.choices.map(([label],i)=>button(label+icon('arrow-right'),'route:'+i,'soft')).join('')}</div>`:
 s===1?`<div class="bubble">${choice[tale.found?2:1]}</div>${tale.found?button('Ver mi final '+icon('arrow-right'),'turn:2','primary'):`<strong>${p.challenge}</strong><span id="look" role="status"></span>${button(icon('lightbulb')+'Mostrar dónde','reveal','outline')}`}`:
 `<div class="bubble"><strong>Tu final · ${choice[0]}</strong><p>${choice[3]}</p></div>${button('Ordenar la historia '+icon('arrow-right'),'turn:3','primary')}`}
 ${s?button('Volver una página','turn:'+(s-1),'flat'):''}</div></section>`
}
Object.assign(actions,{
 tale:followBook,tell:()=>tell(true),
 route(i){tale.route=+i;tale.found=false;actions.turn(1)},
 turn(i){tale.stage=+i;go('tale');effect('page');tell()},
 seek(_,el){
  const msg=['Mira los nudos que rodean al león.','Busca arriba, entre las hojas.','Busca dos orejas a la derecha.','Fíjate en el marco a la izquierda.','Sigue el haz de luz hacia el agua.','Mira bajo la tierra.'][bookId]
  $('#look').textContent=msg;effect('try');speak(msg)
 },
 reveal(){$('.target').classList.add('visible');$('.target').focus();effect('hint')},
 findIt(){if(!tale.found){tale.found=true;stop();render();effect('discover');tell()}},
 order(i){
  if(+i!==tale.sorted){effect('try');feedback(`Busca esta escena. ${sceneText(tale.sorted).split(/[.?!]/)[0]}.`);return}
  tale.sorted++
  if(tale.sorted===3){
   const key=`tale-${readingKey()}`,fresh=!kid.done[key]
   kid.done[key]=true;save();tale.stage=4;go('tale');celebrate(fresh)
  }else{render();effect('ok');guideLine(praise())}
 }
})
