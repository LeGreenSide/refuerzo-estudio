'use strict'
let game
const gameKey=(id,kind)=>`unit-${id}-${kind}-${kid.level}`
function unitList(){
 const s=subjects[subject]
 return topbar()+`<div class="featured s${subject}">${picture(18+subject)}
 <div><small>${s.name} · ${levels[kid.level]}</small><h1>${missions[subject]}</h1><p>${nameHtml()}, ${['compra una brújula con tus monedas.','ordena las palabras para contar una historia.','navega entre las rocas y encuentra el cofre.','haz crecer una planta desde la semilla.','escucha en inglés y prepara la mochila.'][subject]}</p>
 <div class="group">${button(icon('play')+'Jugar ahora'+(kid.done['extra-'+subject+'-'+kid.level]?icon('star','star'):''),'mission','primary')}${subject===1?button('Elegir cuento','books','outline'):''}</div></div></div>
 ${arcadeTitles.map((title,i)=>arcSubject(i)===subject?button(badgeArt(i)+'<span>'+title+'</span>'+icon('play'),'arc:'+i,'arcLink s'+subject):'').join('')}
 <div class="grid">${s.units.map((u,i)=>{
 const id=subject*4+i
 const play=(type,ic,t)=>button(icon(ic)+t+(kid.done[gameKey(id,type)]?icon('star','star'):''),type+':'+id,type==='start'?'primary':'outline')
 return `<section class="card s${subject}"><small>Unidad ${i+1}</small><h2>${u.name}</h2><p>${u.topic}</p>
 <div class="group">${play('start','play',u.title)}${play('pairGame','gamepad-2','Une parejas')}${play('memory','sparkles','Memoria')}</div></section>`
 }).join('')}</div>`
}
const branches=[
 [['Seguir un silbido','Un pitido suave la guio hasta una lagartija que miraba desde la roca.'],['Mirar entre las algas','Entre las algas asomó un cangrejito de patas rápidas.']],
 [['Llamar a la luna','La luna se asomó sobre el mar. El caracol le regaló el poema.'],['Buscar una concha','La ola dejó una concha para el caracol. Dentro se oía la canción del mar.']],
 [['Llamar al abuelo','El abuelo les enseñó a regar sin perder una gota.'],['Buscar a Nina','Nina y Bruno llenaron la regadera y llevaron agua al limonero.']],
 [['Ayudar en el muelle','El sábado juntamos las botellas del muelle y las llevamos a reciclar.'],['Preparar un cartel','Dibujamos una playa limpia e invitamos a los vecinos a participar.']]
]
function startGame(id,pairs=false){
 id=Number(id)
 subject=Math.floor(id/4)
 const unit=units[id],l=kid.level
 const all=id<4?mathQuestions(id,l):unit.questions
 const qs=l===0?all.slice(0,3):l===1?all.slice(1):all.slice(2).concat(all.slice(0,2))
 game={id,title:pairs?'Une parejas':unit.title,returnTo:'subject',key:gameKey(id,pairs?'pairGame':'start'),english:id>=16,index:0,qs,scene:unit.scene,branch:!!unit.scene&&!pairs}
 if(pairs){
  const list=unit.pairs.slice(0,l+3)
  game.matches=[shuffle(list.map(p=>p[0])),shuffle(list.map(p=>p[1]))]
  game.matched=[];game.list=list
 }
 nextTurn()
}
function current(){return game.qs[game.index]}
function nextTurn(){
 const g=game
 if(!g.branch&&!g.matches){
   const q=current()
   g.options=shuffle([q.right,...shuffle(q.wrong).slice(0,kid.level?2:1)])
 }
 g.solved=false;g.failed=0
 go('game');narrate()
}
function narrate(force=false){
 const g=game,q=g.solved?g.qs[g.index-1]:current()
 if(g.finished)return guideLine(8,force)
 if(g.matches)return guideLine(11,force)
 if(g.branch)return speak([g.scene,`${kid.name}, ¿cómo sigue la historia?`,...branches[g.id-4].map(b=>b[0])],force)
 const lang=g.english?'en':'es'
 speak([g.index===0||force?g.scene||'':'',{text:q.clue||'',lang},`${kid.name}, ${q.text}`,...g.options.map(text=>({text,lang}))],force)
}
function gameScreen(){
 const g=game
 const title=esc(g.title)
 if(g.finished)return `<div class="narrow">${topbar(g.returnTo,false)}<section class="card center">${reward()}
 <h1>¡Misión cumplida, ${nameHtml()}!</h1><p>${title} · ${levels[kid.level]}</p>
 <h2>${icon('star','star')} ${g.earned?'¡Una nueva estrella!':'¡Otra ronda completa!'}</h2>
 <div class="group">${button('Volver','return','outline')}${button(icon('refresh-cw')+'Jugar de nuevo','repeat','primary')}</div></section></div>`
 const count=g.matches?g.list.length:g.qs.length
 const q=current()
 const right=g.english?'lang="en"':''
 let task
 if(g.matches){
   task=`<p class="prompt">Elige una tarjeta de cada columna.</p><div class="pairs">${range(count).map(i=>[0,1].map(col=>button(esc(g.matches[col][i]),'match:'+col+'-'+i,'',col===0?right:'')).join('')).join('')}</div>`
 }else if(g.branch){
   task=`<div class="clue">${esc(g.scene)}</div><p class="prompt">¿Cómo sigue la historia?</p><div class="answers">${branches[g.id-4].map(([t],i)=>button(t,'branch:'+i,'')).join('')}</div>`
 }else{
   task=`${g.scene?`<p class="clue">${esc(g.scene)}</p>`:''}
   ${q.clue?`<div class="clue" ${right}>${esc(q.clue)}</div>`:''}
   <p class="prompt">${nameHtml()}, ${esc(q.text)}</p>
   <div class="answers">${g.options.map((o,i)=>button(esc(o),'answer:'+i,'',right)).join('')}</div>`
 }
 return `<div class="narrow s${subject}"><div class="between top">${back('return','Salir del juego')}<span>${levels[kid.level]}</span></div>
 <section class="card center"><div class="between"><h2>${title}</h2><strong id="counter">${g.index} de ${count}</strong></div>
 <progress aria-label="Avance" value="${g.index}" max="${count}"></progress>
 <div class="row">${button(icon('headphones')+'Escuchar','replay','soft')}${round('square','Detener','stop')}
 ${g.branch?'':button(icon('lightbulb')+'Pista','hint','flat')}</div>
 <div class="game">${g.scene?picture(23+g.id-4,'','storyArt'):g.book!=null?picture(3*g.book+Math.min(2,g.index),'','storyArt'):g.matches?'':trail(g.index,count)}${task}</div><div class="feedback" role="status"></div><div class="group" id="next"></div>
 ${g.book!=null?`<details><summary>Consultar el texto</summary><p class="story">${esc(g.passage)}</p></details>`:''}
 </section></div>`
}
function feedback(message,good=false,cue=-1){
 const box=$('.feedback')
 box.textContent=message;box.classList.toggle('good',good)
 if(cue>=0)guideLine(cue)
 else speak(message)
}
function hint(){
 const g=game
 if(g.matches){
   const pair=g.list.find(([a,b])=>!g.matched.includes(a)&&(!g.pick||(g.pick.col===0?a:b)===g.pick.word))
   if(pair)feedback('Prueba unir «'+pair[0]+'» con «'+pair[1]+'».')
 }else if(!g.solved)feedback(current().hint)
}
function advance(){
 const g=game
 g.index++;g.solved=true
 $('progress').value=g.index
 $('#counter').textContent=`${g.index} de ${$('progress').max}`
 if(g.index===$('progress').max){
   g.earned=!kid.done[g.key]
   kid.done[g.key]=true
   save();drawHeader()
 }
}
function nextButton(last){
 $('#next').innerHTML=button((last?'Ver mi logro':'Siguiente')+icon('arrow-right'),'next','primary')
 $('#next button').focus({preventScroll:true})
 $('#next button').scrollIntoView({block:'nearest'})
}
function answer(i,el){
 const g=game,q=current()
 if(g.solved)return
 if(g.options[i]===q.right){
   el.classList.add('correct')
   document.querySelectorAll('.answers button').forEach(b=>b.disabled=true)
   advance();effect('ok');feedback(`¡Muy bien, ${kid.name}! ${q.why||''}`,true,praise());if($('.trail'))$('.trail').outerHTML=trail(g.index,g.qs.length)
   nextButton(g.index===g.qs.length)
 }else{
   g.failed++;effect('try')
   feedback(`Prueba de nuevo, ${kid.name}. ${q.hint}`+(g.failed>=2?` Busca «${q.right}».`:''),false,g.failed===1?9:-1)
 }
}
function match(code,el){
 const [col,i]=code.split('-').map(Number),g=game
 if(g.solved)return
 const word=g.matches[col][i]
 if(!g.pick||g.pick.col===col){
   effect('flip')
   g.pick?.el.classList.remove('picked')
   g.pick={col,el,word};el.classList.add('picked')
   speak([{text:word,lang:col===0&&g.english?'en':'es'}]);return
 }
 const other=g.pick
 const [a,b]=col===1?[other.word,word]:[word,other.word]
 other.el.classList.remove('picked');g.pick=null
 if(g.list.some(p=>p[0]===a&&p[1]===b)){
   for(const n of [other.el,el]){n.classList.add('correct');n.disabled=true}
   g.matched.push(a);advance();effect('ok')
   feedback(`¡Encontraste una pareja, ${kid.name}!`,true,6)
   if(g.index===g.list.length)nextButton(true)
   else g.solved=false
 }else{effect('try');feedback('Todavía no coinciden. Elige otra pareja o pide una pista.',false,10)}
}
Object.assign(actions,{
 start:i=>startGame(i),pairGame:i=>startGame(i,true),return:()=>go(game.returnTo),
 branch(i){effect('page');const g=game;g.branch=false;g.scene+='\n'+branches[g.id-4][i][1];nextTurn()},
 replay:()=>narrate(true),answer,match,hint,
 next(){
   if(game.matches||game.index===game.qs.length){
     game.finished=true;go('game');celebrate(game.earned)
   }else{effect('page');nextTurn()}
 },
 repeat(){
  if(game.book!=null)quizBook(game.book)
  else if(game.custom)playCustom(game.custom)
  else startGame(game.id,!!game.matches)
 }
})
function awards(){
 return topbar('home',false)+`<div class="band s2">${art(5)}<div><h1>${nameHtml()}, tienes ${winCount()} ${winCount()===1?'estrella':'estrellas'}</h1><p>Gana una por cada juego que completes en un nivel nuevo.</p></div></div>
 ${trophyShelf()}<div class="grid">${subjects.map((s,i)=>`<section class="card s${i}"><h2>${s.name}</h2>${s.units.map((u,j)=>{
 const total=Object.keys(kid.done).filter(k=>k.startsWith('unit-'+(i*4+j)+'-')).length
 return `<div class="between"><span>${u.name}</span><span>${icon('star','star')} ${total}/9</span></div>`
 }).join('')}<div class="between">${missions[i]}<span>${icon('star','star')} ${levels.filter((_,l)=>kid.done['extra-'+i+'-'+l]).length}/3</span></div>${button('Jugar','subject:'+i,'soft')}</section>`).join('')}
 <section class="card"><h2>Mis lecturas</h2>${books.map((b,i)=>`<div class="between"><span>${b.title}</span><span>${Object.keys(kid.done).filter(k=>k.startsWith('book-'+i+'-')||k.startsWith('tale-'+i+'-')).length}/6 ${icon('star','star')}</span></div>`).join('')}${button('Leer','books','soft')}</section></div>`
}
