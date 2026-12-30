'use strict'
const arcadeTitles=['Cañón de burbujas','Vuelo de sílabas','El mapa pirata','La cueva de luz','Chef a la carta']

const treasureNames=['Cañón dorado','Avión del sur','Velero del tesoro','Cristal solar','Gorro de chef']
const crew=(n,c='')=>`<span class="crew ${c}" aria-hidden="true" style="--pos:${n%3*50}% ${Math.floor(n/3)*50}%"></span>`
const atPoint=(x,y)=>`left:${x}%;top:${y}%`
const arcadeKey=(i,l)=>`arcade-${i}-${l}`
function arcadeMenu(){
 const lvl=kid?.level??initialLevel
 if(kid?.zone)return destination(kid.zone)
 return `${travelMenu(0)}
 <div class="arcCards">${arcadeTitles.slice(0,5).map((title,i)=>button(`<span class="thumbnail view${i}">${crew(i)}</span><span class="headline">${title}</span><span class="arcSubject">${subjects[i].name} ${kid?.done[arcadeKey(i,lvl)]?icon('star','star'):icon('play')}</span>`,'arc:'+i,'arcTile s'+i)).join('')}</div>`
}
function trophyShelf(){
 return `<section class="cabinet"><h2>Mis tesoros</h2><div class="arcCards">${treasureNames.map((name,i)=>{
   const earned=levels.filter((_,l)=>kid.done[arcadeKey(i,l)]).length
   return button(`${badgeArt(i)}<strong>${name}</strong><span>${earned} de 3 ${icon('star','star')}</span>`,'arc:'+i,'arcTile s'+arcSubject(i)+(earned?'':' pending'))
 }).join('')}</div></section>`
}
let run
function beginArcade(i){
 i=Number(i)
 subject=arcSubject(i)
 kid.zone=Math.floor(i/5)
 save()
 run={index:i,l:kid.level,round:0,goal:3,lock:false,finished:false}
 if(i===1)run.words=shuffle(wordLists[kid.level]).slice(0,run.goal)
 if(i===2)run.maps=shuffle(seaCharts[kid.level])
 nextArcadeRound()
}
function nextArcadeRound(){
 const r=run
 r.lock=false;r.won=false
 r.tip='';r.detail='';r.speech=null
 const setup=[bubbleSetup,planeSetup,sailSetup,lightSetup,cafeSetup][r.index]||trips[r.index].setup
 setup(r)
 go('arcade')
 sayRound()
}
function sayRound(force=false){
 const r=run
 if(r.finished)return guideLine(8,force)
 if(r.won)return speak(r.detail,force)
 speak([`${kid.name}, ${r.prompt}`,...(r.speech||[])],force)
}
function arcadeScreen(){
 const r=run
 const top=`<div class="between top">${back('home','Juegos')}<div class="row">${button(icon('headphones')+'Escuchar','arcListen','soft')}${round('square','Detener','stop')}${r.finished||r.won?'':button(icon('lightbulb')+'Pista','arcHint','soft')}</div></div>`
 if(r.finished)return `<div class="narrow">${top}<section class="card center">${reward()}<h1>¡Lo lograste, ${nameHtml()}!</h1>
 <div class="loot">${badgeArt(r.index)}<div><h2>${treasureNames[r.index]}</h2>${r.earned?'¡Nuevo tesoro en tu colección!':'¡Otra aventura completa!'} · ${levels[r.l]}</div></div>
 <div class="group">${button('Mis tesoros','awards','outline')}${button('Repetir','arc:'+r.index,'outline')}${button('Otro juego '+icon('arrow-right'),'arc:'+((r.index+1)%arcadeTitles.length),'primary')}</div></section></div>`
 return `<div class="arcWrap s${arcSubject(r.index)}">${top}<div class="between arcTitle"><h1>${arcadeTitles[r.index]}</h1><span class="gems" aria-label="Ronda ${r.round+1} de 3">${levels[r.l]} ${range(r.goal).map(i=>icon('star',i<r.round+Number(r.won)?'star':'')).join('')}</span></div>
 <div class="instruct">${r.prompt}</div>
 <section id="playSpace">${world(r)}</section>
 <div id="arcMsg" role="status">${r.tip}</div></div>`
}
function world(r){
 if(r.index>=5)return tripBoard(r)
 return [bubbleScene,planeScene,sailScene,lightScene,cafeScene][r.index](r)
}
function redraw(focus){
 const area=$('#playSpace')
 if(!area)return
 area.innerHTML=world(run)
 if(focus)area.querySelector(`[data-action="${focus}"]`)?.focus({preventScroll:true})
}
function arcMsg(text,voice=true){
 run.tip=text;$('#arcMsg').textContent=text
 if(voice)speak(text)
}
function pauseMotion(){return state.calm||matchMedia('(prefers-reduced-motion: reduce)').matches}
function arcDelay(ms,fn){
 const r=run,stage=r.round
 if(pauseMotion())return fn()
 setTimeout(()=>{if(r===run&&r.round===stage&&page==='arcade')fn()},ms)
}
function roundWon(detail){
 const r=run
 r.lock=true;r.won=true;r.detail=detail
 stop();effect('discover')
 $('#arcMsg').innerHTML=`<div class="roundPrize"><strong>${icon('star','star')} ${detail}</strong>${button((r.round===r.goal-1?'Abrir cofre':'Siguiente ronda')+icon('arrow-right'),'arcNext','primary')}</div>`
 document.querySelectorAll('.gems svg')[r.round].classList.add('star')
 $('#playSpace').inert=true
 $('#arcMsg button').focus({preventScroll:true})
 $('#arcMsg button').scrollIntoView({block:'nearest'})
 speak(detail)
}
function arcNext(){
 const r=run
 if(!r.won||r.finished)return
 if(++r.round<r.goal){effect('page');nextArcadeRound();return}
 r.finished=true
 const id=arcadeKey(r.index,r.l)
 r.earned=!kid.done[id];kid.done[id]=true;save();go('arcade');celebrate(r.earned)
}
function arcHint(){
 if(run.lock)return
 effect('hint')
 if(run.index>=5)return arcMsg(trips[run.index].hint(run))
 arcMsg([bubbleHint,planeHint,sailHint,lightHint,cafeHint][run.index](run))
}
const randomInt=(a,b)=>a+Math.floor(Math.random()*(b-a+1))
const sum=a=>a.reduce((x,y)=>x+y,0)
function bubbleSetup(r){
 const size=r.l===0?2:3
 r.values=shuffle(range([9,16,20][r.l]).map(i=>(i+1)*[1,2,5][r.l])).slice(0,5+r.l)
 r.target=sum(r.values.slice(0,size));r.values=shuffle(r.values);r.selected=[]
 r.prompt=`Revienta burbujas con el cañón hasta sumar ${r.target}.`
 r.spots=[[18,29],[48,25],[79,28],[34,57],[67,57],[88,72],[49,80]]
}
function shots(r){return r.selected.map(j=>r.values[j])}
function bubbleScene(r){
 return `<div class="world view0" id="bay">
 ${r.values.map((n,i)=>{
   const [x,y]=r.spots[i]
   return r.selected.includes(i)?'':button(n,'fire:'+i,'orb',`style="${atPoint(x,y)};--b:${i};--tint:${[336,43,174,268,20,211,320][i]}" aria-label="Disparar al ${n}"`)
 }).join('')}
 ${crew(0,'cannon')}<div class="ball"></div>
 </div><div class="arcTools"><strong class="equation">${shots(r).join(' + ')||'0'} = ${sum(shots(r))} <span>Meta ${r.target}</span></strong>
 ${button(icon('undo-2')+'Deshacer','arcUndo','outline',!r.selected.length?'disabled':'')}</div>`
}
function combinations(r){
 const left=r.target-sum(shots(r)),available=range(r.values.length).filter(i=>!r.selected.includes(i))
 for(let mask=1;mask<(1<<available.length);mask++){
  const set=available.filter((n,i)=>mask&(1<<i))
  if(sum(set.map(j=>r.values[j]))===left)return set
 }
 return []
}
function bubbleHint(r){
 const path=combinations(r)
 if(!path.length)return 'Deshaz el último disparo para probar otra combinación.'
 const i=path[0]
 $(`[data-action="fire:${i}"]`).classList.add('marked')
 return `Faltan ${r.target-sum(shots(r))}. Prueba con el ${r.values[i]}.`
}
function fire(value){
 const r=run,j=+value
 if(r.lock||r.selected.includes(j))return
 r.lock=true;stop();effect('launch')
 const bay=$('#bay'),ball=$('.ball'),cannon=$('.cannon')
 const [x,y]=r.spots[j]
 const angle=Math.atan2((y-74)*bay.clientHeight,(x-18)*bay.clientWidth)*180/Math.PI
 cannon.style.rotate=(angle+32)+'deg'
 if(!pauseMotion()){
  ball.animate(range(21).map(k=>{
    const t=k/20
    return {left:18+(x-18)*t+'%',top:74+(y-74)*t-58*t*(1-t)+'%',opacity:1}
  }),{duration:360,easing:'linear'})
 }
 arcDelay(360,()=>{
  r.selected.push(j);r.lock=false;effect('pop')
  const total=sum(shots(r))
  if(total>r.target){
    r.selected.pop();effect('try')
    arcMsg(`¡Casi! ${total} supera la meta. Busca un número menor.`);return
  }
  redraw()
  if(total===r.target){roundWon(`¡Suma exacta! ${shots(r).join(' más ')} son ${total}.`);return}
  if(!combinations(r).length)arcMsg('No queda una suma exacta. Deshaz un disparo y cambia de ruta.')
  else arcMsg(`¡Pop! Faltan ${r.target-total}.`,false)
 })
}

const wordLists=[
 [['lu','na'],['ga','to'],['ve','la'],['ma','pa'],['bo','te'],['ra','na'],['pla','ya']],
 [['pe','lo','ta'],['brú','ju','la'],['co','ne','jo'],['ca','ba','llo'],['es','tre','lla'],['bo','te','lla'],['ga','vio','ta']],
 [['ma','ri','po','sa'],['a','ven','tu','ra'],['he','li','cóp','te','ro'],['te','les','co','pio'],['co','co','dri','lo'],['ca','ra','me','lo']]
]
function planeSetup(r){
 r.parts=r.words[r.round]
 const extras=shuffle(['sol','ti','pa','que','me','no','mi'].filter(v=>!r.parts.includes(v))).slice(0,r.l+1)
 r.clouds=shuffle([...r.parts,...extras])
 r.locations=[[32,24],[58,30],[84,21],[25,62],[51,64],[81,60],[39,84],[70,85]]
 r.collected=[];r.x=9;r.y=43
 r.prompt=`Pilota el avión y recoge en orden las sílabas de «${r.parts.join('')}».`
}
function planeScene(r){
 return `<div class="world view1" id="sky">${crew(1,'flyer')}${r.clouds.map((v,i)=>r.collected.includes(i)?'':button(v,'fly:'+i,'cloud',`style="${atPoint(...r.locations[i])}"`)).join('')}</div>
 <div class="arcTools"><div class="chunks">${r.parts.map((v,i)=>`<strong class="${i<r.collected.length?'got':''}">${i<r.collected.length||!r.l?v:'…'}</strong>`).join('')}</div><small>Toca una nube o usa las flechas.</small></div>`
}
function planeHint(r){
 const value=r.parts[r.collected.length]
 const i=r.clouds.findIndex((v,j)=>value===v&&!r.collected.includes(j))
 $(`[data-action="fly:${i}"]`).classList.add('marked')
 return `Escucha las partes. ${r.parts.join(', ')}. Ahora vuela a ${value}.`
}
function fly(i){
 const r=run,j=+i
 if(r.lock||r.collected.includes(j))return
 r.lock=true;stop();effect('wind')
 const [x,y]=r.locations[j],plane=$('.flyer')
 plane.style.scale=x<r.x?'-1 1':'1 1'
 plane.style.left=x+'%';plane.style.top=y+'%'
 r.x=x;r.y=y
 arcDelay(430,()=>{
   r.lock=false
   if(r.clouds[j]!==r.parts[r.collected.length]){
     plane.style.top=Math.max(8,y-14)+'%'
     effect('try');arcMsg('Esa nube va en otro lugar. Escucha. '+r.parts.join(', '));return
   }
   effect('coin');r.collected.push(j)
   $(`[data-action="fly:${j}"]`).remove()
   const slot=document.querySelectorAll('.chunks strong')[r.collected.length-1]
   slot.textContent=r.clouds[j];slot.classList.add('got')
   if(r.collected.length===r.parts.length)roundWon(`¡Aterrizaje perfecto! ${r.parts.join('')} tiene ${r.parts.length} sílabas.`)
   else arcMsg(r.parts.slice(0,r.collected.length).join(' · '),false)
 })
}
function pilot(dx,dy){
 const r=run
 const options=r.locations.slice(0,r.clouds.length).map(([x,y],i)=>{
   const a=x-r.x,b=y-r.y
   return {i,score:a*dx+b*dy>0&&!r.collected.includes(i)?Math.hypot(a,b)+Math.abs(a*dy-b*dx):Infinity}
 }).sort((a,b)=>a.score-b.score)
 if(Number.isFinite(options[0].score))fly(options[0].i)
}

// Filas del mapa de arriba hacia abajo. El bote recoge los objetos en el orden del encargo.
const seaCharts=[
 [['S..A','.#..','C..F'],['S.C.','..#.','A..F'],['A..C','.#..','S..F']],
 [['S..A.','.#.#.','C..#.','.#..F'],['..F..','A#.#.','..C..','S.#..'],['C#..S','...#.','.#..A','F..#.']],
 [['S..#.A','.#...#','C..#..','##..#.','...F..'],['..C..F','.#.#..','A..#.#','##...S','...#..'],['F....A','.#.#.#','..C#..','.#..#.','S..#..']]
]
const headings=[[0,-1,'Norte','↑'],[-1,0,'Oeste','←'],[1,0,'Este','→'],[0,1,'Sur','↓']]
const ports={A:'la isla de las palmeras',C:'el cofre',F:'el faro'}
function sailSetup(r){
 const map=r.maps[r.round]
 r.cols=map[0].length;r.rows=map.length;r.water=map.join('');r.boat=r.water.indexOf('S')
 r.waypoints=shuffle(['A','F']).slice(0,r.l===0?1:2).concat('C')
 r.route=[];sailPrompt(r)
}
function position(r,i){return {x:i%r.cols,y:Math.floor(i/r.cols)}}
function cellName(r,i){const p=position(r,i);return String.fromCharCode(p.x+65)+(p.y+1)}
function sailPrompt(r){
 const target=ports[r.waypoints[0]],place=cellName(r,r.water.indexOf(r.waypoints[0]))
 r.prompt=`Navega hasta ${target} en ${place}. El norte está arriba.`
}
function sailScene(r){
 const {x,y}=position(r,r.boat)
 return `<div class="world view2" id="ocean" style="--nx:${r.cols};--ny:${r.rows}">
 ${range(r.cols).map(i=>`<b class="mapX" style="left:${(i+.5)*100/r.cols}%">${String.fromCharCode(i+65)}</b>`).join('')}
 ${range(r.rows).map(i=>`<b class="mapY" style="top:${(i+.5)*100/r.rows}%">${i+1}</b>`).join('')}
 ${[...r.water].map((v,i)=>button(v==='C'?art(5):v==='A'?crew(6):v==='F'?crew(8):v==='#'?crew(7):r.route.includes(i)?'·':'','sailCell:'+i,'seaCell '+(v===r.waypoints[0]?'port':''),`aria-label="${cellName(r,i)} ${ports[v]||(v==='#'?'rocas':'agua')}"`)).join('')}
 <span class="ship" style="${atPoint((x+.5)*100/r.cols,(y+.5)*100/r.rows)}">${crew(2)}</span></div>
 <div class="compassBar">${headings.map(([,,name,glyph],i)=>button(`<b>${glyph}</b>${name}`,'sail:'+i,'outline')).join('')}</div>`
}
function seaNeighbor(r,c,i){
 const {x,y}=position(r,c),[dx,dy]=headings[i]
 if(x+dx<0||x+dx>=r.cols||y+dy<0||y+dy>=r.rows)return -1
 const dest=c+dy*r.cols+dx
 return r.water[dest]==='#'?-1:dest
}
function routeStep(r){
 const seen=new Set([r.boat]),todo=[[r.boat,null]]
 for(const [c,first] of todo){
  for(let i=0;i<4;i++){
    const d=seaNeighbor(r,c,i)
    if(d===-1||seen.has(d))continue
    if(r.water[d]===r.waypoints[0])return first??i
    seen.add(d);todo.push([d,first??i])
  }
 }
}
function sailHint(r){
 const i=routeStep(r)
 $(`[data-action="sail:${i}"]`).classList.add('marked')
 return 'Prueba ir una casilla al '+headings[i][2].toLowerCase()+'.'
}
function sailCell(i){
 const idx=headings.findIndex((_,j)=>seaNeighbor(run,run.boat,j)===+i)
 if(idx<0)arcMsg('Avanza de a una casilla por el agua. Usa las flechas de la brújula.')
 else sail(idx)
}
function sail(dir){
 const r=run
 if(r.lock)return
 const dest=seaNeighbor(r,r.boat,+dir)
 if(dest===-1){effect('try');arcMsg('¡Cuidado! No hay paso. Busca agua libre.');return}
 stop();effect('splash');r.lock=true;r.route.push(r.boat);r.boat=dest
 const {x,y}=position(r,dest)
 $('.ship').style.cssText=atPoint((x+.5)*100/r.cols,(y+.5)*100/r.rows)
 arcDelay(240,()=>{
   r.lock=false
   if(r.water[dest]===r.waypoints[0]){
    r.waypoints.shift();effect('coin')
    if(!r.waypoints.length){roundWon(`¡Tesoro a bordo! Llegaste a ${cellName(r,dest)}.`);return}
    sailPrompt(r);$('.instruct').textContent=r.prompt
    arcMsg('¡Puerto encontrado! '+r.prompt)
   }else arcMsg(`${headings[dir][2]} · Ahora estás en ${cellName(r,dest)}.`,false)
   redraw('sail:'+dir)
 })
}
