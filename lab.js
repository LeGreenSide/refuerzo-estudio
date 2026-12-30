'use strict'
// La fuente siempre sale hacia el este. Cada punto interior indica un espejo.
const beams=[
 [[3,[2,3],[2,1],1],[1,[4,1],[4,3],3],[4,[3,4],[3,2],2]],
 [[4,[2,4],[2,1],[4,1],[4,3],3],[1,[1,1],[1,3],[5,3],[5,0],0],[3,[2,3],[2,0],[5,0],[5,2],2]],
 [[3,[1,3],[1,0],[4,0],[4,4],[5,4],[5,2],2],[0,[4,0],[4,2],[2,2],[2,4],[5,4],[5,1],1],[4,[2,4],[2,1],[1,1],[1,0],[5,0],[5,3],3]]
]
function lightSetup(r){
 const path=beams[r.l][r.round]
 r.source=path[0];r.gem=path.at(-1)
 r.mirrors=path.slice(1,-1).map(([x,y])=>({x,y,tilt:Math.random()<.5?1:-1}))
 if(traceLight(r).hit)r.mirrors[0].tilt*=-1
 r.prompt='Gira los espejos para que la luz llegue al cristal.'
}
function traceLight(r){
 let x=0,y=r.source,dx=1,dy=0
 const points=[[x,y]],visited=[]
 for(let step=0;step<80;step++){
   x+=dx;y+=dy
   if(x<0||x>6||y<0||y>4){
     points.push([x,y])
     return {points,visited,hit:false}
   }
   if(x===6&&y===r.gem){points.push([x,y]);return {points,visited,hit:true}}
   const i=r.mirrors.findIndex(m=>m.x===x&&m.y===y)
   if(i===-1)continue
   points.push([x,y]);visited.push(i)
   const t=r.mirrors[i].tilt
   ;[dx,dy]=[dy*t,dx*t]
 }
 return {points,visited,hit:false}
}
const lightXY=(x,y)=>atPoint((x+.5)*100/7,(y+.5)*20)
function lightScene(r){
 const {points,hit}=traceLight(r)
 const path=points.map(([x,y])=>[x+.5,y+.5].join(',')).join(' ')
 return `<div class="world view3 ${hit?'glowing':''}"><div class="lightGrid">
 <svg class="beam" viewBox="0 0 7 5" preserveAspectRatio="none" aria-hidden="true"><polyline points="${path}" fill="none" stroke="#ffe444" stroke-width=".09"/><polyline points="${path}" fill="none" stroke="white" stroke-width=".035"/></svg>
 <div class="sunbeam" style="${lightXY(0,r.source)}">${icon('sun')}</div>
 <div class="solarGem" style="${lightXY(6,r.gem)}">${crew(3)}</div>
 ${r.mirrors.map(({x,y,tilt},i)=>button('<span></span>','tilt:'+i,'glass',`style="${lightXY(x,y)};--deg:${tilt*45}deg" aria-label="Girar espejo ${i+1}, diagonal ${tilt>0?'descendente':'ascendente'}"`)).join('')}
 </div></div><div class="arcTools"><small>La luz viaja en línea recta. Cada espejo cambia su dirección.</small></div>`
}
function lightHint(r){
 const {visited}=traceLight(r)
 const path=beams[r.l][r.round]
 const positions=[[0,r.source],...path.slice(1,-1),[6,r.gem]]
 const i=range(r.mirrors.length).find(i=>{
  const [x0,y0]=positions[i],[x1,y1]=positions[i+2]
  return Math.sign((x1-x0)*(y1-y0))!==r.mirrors[i].tilt
 })
 if(i==null)return '¡El cristal ya brilla!'
 $(`[data-action="tilt:${i}"]`).classList.add('marked')
 return visited.includes(i)?'Gira el espejo marcado. Mira hacia dónde se refleja la luz.':'Busca la pieza marcada.'
}
function tilt(i){
 const r=run
 if(r.lock)return
 stop();effect('hint');r.mirrors[i].tilt*=-1
 redraw('tilt:'+i)
 if(traceLight(r).hit)roundWon('¡El cristal se encendió! Desviaste la luz por reflexión.')
 else arcMsg('Sigue el recorrido del rayo.',false)
}
const fillings=[
 ['tomato','tomate','#f0432d'],['cheese','queso','#ffcd27'],['lettuce','lechuga','#60b42c'],
 ['avocado','palta','#abc93a'],['egg','huevo','#fff8de'],['onion','cebolla','#c473c4']
]
function cafeSetup(r){
 const count=2+r.l
 r.available=shuffle(range(fillings.length)).slice(0,count+1+r.l%2)
 r.order=shuffle(r.available).slice(0,count)
 r.stack=[];r.served=false
 r.request=r.order.map(i=>fillings[i][0]).join(', ')+', please!'
 r.speech=[{lang:'en',text:r.request}]
 r.prompt='Prepara el sándwich de abajo hacia arriba, en el orden del pedido.'
}
function ingredient(i,cls=''){
 return `<span class="slice fill${i} ${cls}" style="--ingredient:${fillings[i][2]}" aria-hidden="true"></span>`
}
function cafeScene(r){
 return `<div class="world view4">
 <div class="ticket"><strong lang="en">Order ${r.round+1}</strong>${r.order.map((n,i)=>`<span lang="en" class="${r.stack[i]===n?'checked':''}">${i+1}. ${fillings[n][0]} ${r.stack[i]===n?'✓':''}</span>`).join('')}</div>
 ${crew(4,'chef')}
 <div class="serving"><span class="dish"></span><span class="bread baseBun"></span>${r.stack.map(i=>ingredient(i)).join('')}${r.served?'<span class="bread topBun"></span>':''}</div>
 </div>
 <div class="pantry">${r.available.map(n=>button(ingredient(n)+`<span>${fillings[n][1]}</span>`,'stack:'+n,'outline',`draggable="true" ${r.stack.includes(n)?'disabled':''}`)).join('')}</div>
 <div class="arcTools">${button(icon('undo-2')+'Quitar','arcUndo','outline',r.stack.length?'':'disabled')}${button('¡Servir! '+icon('check'),'serve','primary')}</div>`
}
function cafeHint(r){
 const i=r.stack.findIndex((n,i)=>n!==r.order[i])
 if(i!==-1)return `Mira el ingrediente ${i+1}. Retira las capas hasta llegar ahí.`
 const n=r.order[r.stack.length]
 if(n==null)return '¡Todo listo! Toca servir.'
 $(`[data-action="stack:${n}"]`).classList.add('marked')
 return `Agrega ${fillings[n][1]}.`
}
function stack(n){
 const r=run
 if(r.lock||r.stack.includes(+n)||r.stack.length>=r.order.length)return
 r.stack.push(+n);effect('pop');redraw()
 const [en,es]=fillings[n]
 speak([{lang:'en',text:en}])
 arcMsg(`${es} · ${en}`,false)
}
function serve(){
 const r=run
 if(r.lock)return
 if(r.order.some((n,i)=>r.stack[i]!==n)){effect('try');arcMsg(cafeHint(r));return}
 r.served=true;redraw();roundWon('¡Pedido perfecto! Preparaste todas las capas en orden.')
}
function arcUndo(){
 const r=run
 if(r.lock)return
 const list=r.index===0?r.selected:r.stack
 list.pop();stop();effect('flip');arcMsg('',false);redraw()
}
Object.assign(actions,{
 arc:beginArcade,arcNext,arcListen:()=>sayRound(true),arcHint,arcUndo,fire,fly,sail,sailCell,tilt,stack,serve
})
pages.arcade=arcadeScreen
document.addEventListener('keydown',e=>{
 if(page!=='arcade'||run.lock||modal.open||e.ctrlKey||e.altKey||e.metaKey)return
 const i=['ArrowUp','ArrowLeft','ArrowRight','ArrowDown'].indexOf(e.key)
 if(i<0||![1,2].includes(run.index))return
 e.preventDefault()
 if(run.index===2)sail(i)
 else pilot(...headings[i])
})
document.addEventListener('dragstart',e=>{
 const item=e.target.closest('.pantry button:not(:disabled)')
 if(item)e.dataTransfer.setData('application/x-isla',item.dataset.action.split(':')[1])
})
document.addEventListener('dragover',e=>{
 if(e.target.closest('.world.view4'))e.preventDefault()
})
document.addEventListener('drop',e=>{
 if(page!=='arcade'||run.index!==4||!e.target.closest('.world.view4'))return
 e.preventDefault()
 const n=e.dataTransfer.getData('application/x-isla')
 if(n&&run.available.includes(+n))stack(+n)
})
