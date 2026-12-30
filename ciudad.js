'use strict'
// Monedas didácticas. El valor también se lee sin distinguir los metales.
function moneda(n){
 const rama='<path d="M47 91 Q6 80 12 39 M16 65 Q6 58 8 50 M16 65 Q23 61 19 51 M28 80 Q15 78 12 69 M28 80 Q32 72 26 66 M43 89 Q34 86 33 78" />'
 return `<span class="moneda clp${n}"><svg viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.5">${rama}<g transform="translate(100 0) scale(-1 1)">${rama}</g></svg><b>${n}</b><small>PESOS</small></span>`
}
trips[5]={
 setup(r){
  r.coins=r.l===0?[10,50,100]:[10,50,100,500]
  r.cash=[]
  const [min,max]=[[2,19],[21,95],[15,99]][r.l]
  r.price=randomInt(min,max)*10
  r.paid=r.l===2?1000:0
  r.target=r.paid?r.paid-r.price:r.price
  r.prompt=r.paid?`Te pagaron con 1000 pesos. Cuenta las monedas para dar el vuelto de una compra de ${r.price} pesos.`:`Elige monedas para pagar justo ${r.target} pesos en la feria.`
 },
 scene(r){
  return `<div class="receipt"><span>${['🍒 Cerezas','🍐 Peras','🍇 Uvas'][r.round]}</span><b>$${r.price}</b>${r.paid?'Pago $1.000':''}</div>
  <div class="coins">${[...new Set(r.cash)].map(n=>tripBtn(moneda(n)+' × '+r.cash.filter(v=>v===n).length,'remove'+r.cash.indexOf(n),'coinGroup','aria-label="Quitar una moneda de '+n+' pesos"')).join('')||'Aquí van tus monedas'}</div>
  <div class="counter">${r.paid?'Vuelto':'Total'} $${sum(r.cash)}</div>
  ${strip(r.coins.map(n=>tripBtn(moneda(n),n,'peso','draggable="true" aria-label="Agregar '+n+' pesos"')).join(''))}${strip(rewind()+tripBtn(r.paid?'Dar vuelto':'Pagar','pay','primary'))}`
 },
 hint(r){
  const left=r.target-sum(r.cash)
  if(left<0){markTrip('undo');return 'Hay dinero de más. Retira una moneda.'}
  if(left===0){markTrip('pay');return '¡La cantidad es exacta! Confirma la entrega.'}
  const coin=r.coins.filter(n=>n<=left).at(-1)
  markTrip(coin)
  return (r.paid?'Resta el precio a mil. ':'')+`Faltan ${left} pesos. Puedes usar una moneda de ${coin}.`
 },
 act(r,v){
  const amount=sum(r.cash)
  if(v==='pay'){
   if(amount===r.target)return roundWon(r.paid?`${r.price} más ${amount} son mil. ¡Vuelto exacto!`:`¡Pagaste los ${amount} pesos justos!`)
   return retryTrip(amount>r.target?'Te pasaste. Toca una moneda de arriba para quitarla.':'Aún faltan monedas. Sigue sumando.')
  }
  if(v==='undo')r.cash.pop()
  else if(v.startsWith('remove'))r.cash.splice(+v.slice(6),1)
  else if(amount>=r.target)return retryTrip('Revisa el total antes de agregar más.')
  else if(r.coins.includes(+v))r.cash.push(+v)
  tripMove(v,'coin')
 }
}
const letters=[
 ['El perro|encontró|una carta.','La carta|tenía|un dibujo.','El dibujo|mostraba|un tesoro.'],
 ['Una mañana,|Mila oyó|un maullido|en la plaza.','Al mirar|hacia arriba,|descubrió un gato|en la torre.','Con una escalera,|la bombera|rescató|al gatito.'],
 ['Cuando salió el sol,|la cartera descubrió|que su bolsa|tenía un hoyo|en el fondo.','Como faltaban cartas,|siguió las huellas|de su perro|hasta llegar|al mercado.','Para su sorpresa,|el perro había recogido|todas las cartas|y las cuidaba|bajo un toldo.']
]
trips[6]={
 setup(r){
  r.parts=letters[r.l][r.round].split('|')
  r.order=shuffle(range(r.parts.length));r.chosen=[]
  if(r.order.every((n,i)=>n===i))r.order.reverse()
  r.prompt='Arma el mensaje del correo. Toca o arrastra los trozos en orden para descubrir la historia.'
 },
 scene(r){
  return `<div class="mail"><b>✉ &nbsp; Mensaje ${r.round+1} de 3</b><p>${letters[r.l].slice(0,r.round).join(' ').replaceAll('|',' ')}</p>
  <div>${r.parts.map((_,i)=>i<r.chosen.length?tripBtn(r.parts[r.chosen[i]],'take'+i,'fragment placed'):'<span class="space">…</span>').join(' ')}</div></div>
  ${strip(r.order.filter(i=>!r.chosen.includes(i)).map(i=>tripBtn(r.parts[i],i,'fragment','draggable="true"')).join(''))}
  ${strip(rewind()+tripBtn('Enviar carta','post','primary',r.chosen.length===r.parts.length?'':'disabled'))}`
 },
 hint(r){
  if(r.chosen.some((v,i)=>i!==v)){markTrip('undo');return 'Vuelve un paso atrás. Lee lo que tienes desde el inicio.'}
  const next=r.chosen.length
  markTrip(next===r.parts.length?'post':next)
  return next===r.parts.length?'Ya puedes enviar la carta.':'Prueba con «'+r.parts[next]+'».'
 },
 act(r,v){
  if(v==='post'){
   if(r.chosen.some((n,i)=>i!==n))return retryTrip('Prueba el orden que escribió la cartera. Toca un trozo para quitarlo o pide una pista.')
   return roundWon(r.parts.join(' '))
  }
  if(v==='undo')r.chosen.pop()
  else if(v.startsWith('take'))r.chosen.splice(+v.slice(4),1)
  else r.chosen.push(+v)
  tripMove(v,'page')
  if(Number.isInteger(+v))speak(r.parts[+v])
 }
}
const timeText=t=>`${Math.floor(t/60)||12}:${String(t%60).padStart(2,'0')}`
const hourLabel=t=>(Math.floor(t/60)===1?'la ':'las ')+timeText(t)
trips[7]={
 setup(r){
  r.step=[30,15,5][r.l]
  r.time=randomInt(0,11)*60
  const jump=[randomInt(1,4)*60+30,randomInt(1,7)*15,randomInt(4,22)*5][r.l]
  r.target=(r.time+jump)%720
  r.prompt=r.l===2?`El tren sale ${jump} minutos después de ${hourLabel(r.time)}. Mueve las agujas hasta la hora de salida.`:`Ajusta las agujas de la torre para que marquen ${hourLabel(r.target)}.`
 },
 scene(r){
  return `<div class="clockFace">${range(12).map(i=>`<b style="${atPoint(50+41*Math.sin(i*Math.PI/6),50-41*Math.cos(i*Math.PI/6))}">${i||12}</b>`).join('')}
  <span style="rotate:${r.time/2}deg"></span><span class="minute" style="rotate:${r.time*6}deg"></span></div>
  <div class="counter">${timeText(r.time)}</div>
  ${strip([-60,-r.step,r.step,60].map(n=>tripBtn((n<0?'−':'+')+(Math.abs(n)===60?'1 hora':r.step+' min'),n,Math.abs(n)===60?'toy':'toy minuteKey')).join(''))}
  ${strip(tripBtn('Tocar la campana','ring','primary'))}`
 },
 hint(r){
  const delta=(r.target-r.time+720)%720
  markTrip(delta>=60?60:delta?r.step:'ring')
  return `Busca ${hourLabel(r.target)}. La aguja corta marca las horas y la larga los minutos.`
 },
 act(r,v){
  if(v==='ring'){
   if(r.time===r.target){effect('bell');return roundWon('¡Din, don! El reloj marca '+hourLabel(r.target)+'.')}
   return retryTrip('Mira primero la hora y luego los minutos. La aguja larga avanza cinco minutos entre dos números.')
  }
  r.time=(r.time+Number(v)+720)%720
  tripMove(v,'flip')
 }
}
// Dibuja las vías siguiendo el boleto. El tren recorre el camino al terminar.
const tickets=[['EES','SSE','SEE'],['ESEEN','NEESS','SENEE'],['ESSEENN','NEESSES','ENNESSE']]
trips[8]={
 setup(r){
  const route=tickets[r.l][r.round].split('').map(x=>'NOES'.indexOf(x))
  const points=[[0,0]]
  for(const d of route){const [x,y]=points.at(-1);points.push([x+headings[d][0],y+headings[d][1]])}
  const minX=Math.min(...points.map(p=>p[0])),minY=Math.min(...points.map(p=>p[1]))
  r.cols=4+r.l;r.rows=3+r.l
  r.path=points.map(([x,y])=>(y-minY)*r.cols+x-minX)
  r.dirs=route;r.solved=0;r.train=r.path[0]
  r.prompt='Construye la vía desde el tren. Toca una casilla por cada dirección del boleto. El norte está arriba.'
  r.speech=[route.map(n=>headings[n][2]).join(', ')]
 },
 scene(r){
  return strip(r.dirs.map((d,i)=>`<span class="ticketDir ${i<r.solved?'found':''}">${r.l===0?headings[d][3]+' ':''}${headings[d][2]}</span>`).join(''))+
  `<div class="tracks" style="--columns:${r.cols}">${range(r.cols*r.rows).map(i=>{
   const track=r.path.slice(0,r.solved+1).includes(i)
   return tripBtn(r.train===i?spriteTile(15):i===r.path.at(-1)?'🚩':track?'●':'',i,'track'+(track?' laid':''),'aria-label="'+cellName(r,i)+(r.train===i?' tren':track?' vía':'')+'"')
  }).join('')}</div>`+strip('↑ Norte　← Oeste　Este →　↓ Sur')
 },
 hint(r){
  markTrip(r.path[r.solved+1])
  return 'Sigue desde la última vía hacia el '+headings[r.dirs[r.solved]][2]+'.'
 },
 act(r,v){
  if(+v!==r.path[r.solved+1])return retryTrip('Mira la siguiente dirección del boleto y avanza una casilla.')
  r.solved++;tripMove(v,'flip')
  if(r.solved!==r.dirs.length)return
  r.lock=true
  let k=0
  function drive(){
   r.train=r.path[++k];redraw();effect('train')
   if(k===r.dirs.length)return roundWon('¡El tren llegó a destino siguiendo tu ruta!')
   arcDelay(210,drive)
  }
  drive()
 }
}
trips[9]={
 setup(r){
  r.goods=shuffle(range(8)).slice(0,[4,6,8][r.l])
  r.order=shuffle(r.goods).slice(0,2+r.l)
  r.found=[]
  r.prompt='Toca o arrastra la ropa a la maleta en el orden de la lista. Toca una palabra para oírla.'
  r.speech=r.order.map(i=>englishPart(tokenNames[i]))
 },
 scene(r){
  return wordOrder(r)+`<div class="outfits">${r.goods.map(n=>tripBtn(spriteTile(n),n,'garment','draggable="true" aria-label="'+tokenSpanish[n]+'" '+(r.found.includes(n)?'disabled':''))).join('')}</div>
  <div class="bag">${r.found.map(spriteTile).join('')||'Maleta de Mila'}</div>`
 },
 hint:wordClue,act:wordChoice
}
