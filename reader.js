'use strict'
let bookId=0,phrase=0,guide=false,pace=70,readingTimer,started=0,readingSize=1.3
const passage=()=>books[bookId].passages[kid.level]
const sentences=()=>passage().match(/[^.!?]+[.!?]+[ \n]*/g)||[passage()]
const words=s=>s.trim().split(/\s+/).length
const readingKey=()=>bookId+'-'+kid.level
function shelf(){
 return topbar()+`<div class="band s1">${art(6)}<div><h1>Club de lectura</h1><p>Elige tu camino, busca pistas y descubre dos finales.</p></div></div>
 <div class="grid shelf">${books.map((b,i)=>`<section class="card cover s${i%5}">
 ${button(picture(3*i,pictures[i][0]),'tale:'+i,'illustration','aria-label="Jugar '+b.title+'"')}
 <div class="stack"><h3>${b.title} ${kid.done['tale-'+i+'-'+kid.level]?icon('star','star'):''}</h3><small>${b.credit} · ${words(b.passages[kid.level])} palabras</small>
 ${button(icon('play')+'Jugar el cuento','tale:'+i,'primary')}
 ${button(icon('book-open')+'Practicar lectura','read:'+i,'flat')}</div></section>`).join('')}</div>`
}
function readerScreen(){
 const b=books[bookId],history=kid.library[readingKey()]||[]
 return `<div class="narrow">${topbar('books',false)}
 <article class="card">${picture(3*bookId,pictures[bookId][0],'readingArt')}<small>${b.credit} · Nivel ${levels[kid.level]}</small><h1>${b.title} ${b.cover}</h1>
 <div class="group">${button(icon('headphones')+'Escuchar cuento','readAll','soft')}${button(icon('square')+'Detener','stop','flat')}
 ${button('A−','resize:-1','outline','aria-label="Reducir texto"')}${button('A+','resize:1','outline','aria-label="Ampliar texto"')}
 ${button(guide?'Texto completo':'Una frase a la vez','guide','outline')}</div>
 <p class="story" id="passage" style="--read:${readingSize}rem">${sentences().map((s,i)=>`<button data-action="phrase:${i}" ${guide&&i!==phrase?'hidden':''}>${esc(s.trim())}</button>${s.endsWith('\n')?'\n\n':' '}`).join('')}</p>
 <div class="between">${round('chevron-left','Frase anterior','step:-1')}<span id="phraseNumber">Frase ${phrase+1} de ${sentences().length}</span>${round('chevron-right','Frase siguiente','step:1')}</div>
 <p class="small">Toca una frase para escucharla. Usa las flechas para practicar por partes.</p>
 <div class="clue group"><strong>${b.word}</strong> ${b.meaning} ${round('volume-2','Escuchar palabra','word')}</div>
 <div class="group">${button('¿Qué entendí? '+icon('arrow-right'),'quiz','primary')}${button(icon('book-open')+'Volver a leer','reread','outline')}</div></article>
 <section class="card stack" style="margin-top:18px"><h2>Practica la fluidez</h2>
 <p>Sigue la luz amarilla con la vista. Elige un ritmo cómodo y haz pausas en los puntos.</p>
 <div class="row"><label>Ritmo <select id="pace">${[40,55,70,85,100,120].map(n=>`<option value="${n}" ${n===pace?'selected':''}>${n} palabras/min</option>`).join('')}</select></label>
 ${button(icon('play')+'Guiar mi lectura','pace','soft')}${button('Parar','stop','outline')}</div>
 <h3>Mi tiempo de lectura</h3><p>Si quieres, lee el texto completo en voz alta. Pulsa al empezar y al terminar. Solo se mide el tiempo, sin grabar tu voz.</p>
 <div class="row">${button(icon('clock-3')+'Empezar a medir','measure','outline','id="measure"')}${button('Cancelar','cancelTime','flat')}</div>
 <div id="results" role="status">${history.length?'Últimos ritmos estimados en palabras por minuto — '+history.join(' · '):''}</div>
 <small>La velocidad es aproximada. Lo importante es comprender lo que lees.</small></section></div>`
}
function focusPhrase(i){
 phrase=Math.max(0,Math.min(i,sentences().length-1))
 const items=[...document.querySelectorAll('#passage button')]
 items.forEach((n,j)=>{n.hidden=guide&&j!==phrase;n.classList.toggle('reading',j===phrase)})
 $('#phraseNumber').textContent=`Frase ${phrase+1} de ${items.length}`
 items[phrase].scrollIntoView({block:'nearest'})
 return items[phrase]
}
function resetReader(){
 clearTimeout(readingTimer);started=0;phrase=0
}
function quizBook(i){
 bookId=Number(i)
 const b=books[i]
 game={book:bookId,title:b.title,passage:passage(),returnTo:'reader',key:'book-'+readingKey(),index:0,qs:b.questions.slice(0,2+kid.level)}
 nextTurn()
}
Object.assign(actions,{
 read(i){bookId=Number(i);guide=false;go('reader');speak(books[i].title)},
 readAll(){
  if(guide){guide=false;render()}
  speak([...document.querySelectorAll('#passage button')].map(el=>({text:el.textContent,el})),true)
 },
 phrase(i){const el=focusPhrase(+i);speak([{text:el.textContent,el}],true)},
 step(i){stop();const el=focusPhrase(phrase+Number(i));if(state.voice)speak([{text:el.textContent,el}])},
 resize(i){readingSize=Math.min(2.4,Math.max(1,readingSize+Number(i)*.15));$('#passage').style.setProperty('--read',readingSize+'rem')},
 guide(){stop();guide=!guide;started=0;render();focusPhrase(phrase)},
 word(){const b=books[bookId];speak(b.word+'. '+b.meaning,true)},
 quiz(){quizBook(bookId)},
 reread(){go('reader')},
 pace(){
  stop();pace=+$('#pace').value
  const parts=sentences()
  function step(i){
    if(i>=parts.length){stop();return}
    focusPhrase(i)
    readingTimer=setTimeout(()=>step(i+1),60000*words(parts[i])/pace)
  }
  step(0)
 },
 cancelTime(){started=0;$('#measure').textContent='Empezar a medir'},
 measure(){
  if(!started){
    stop()
    if(guide){guide=false;render()}
    started=performance.now();$('#measure').textContent='Terminé de leer'
    $('#passage').scrollIntoView({block:'center'});return
  }
  const elapsed=performance.now()-started
  const speed=Math.round(words(passage())*60000/elapsed)
  actions.cancelTime()
  if(speed>350||speed<1){$('#results').textContent='Prueba otra vez cuando tengas tiempo para leer todo el texto.';return}
  const key=readingKey()
  const history=kid.library[key]=[...(kid.library[key]||[]),speed].slice(-5)
  save();$('#results').textContent=`Ritmos estimados en palabras por minuto — ${history.join(' · ')}`
  speak(`¡Terminaste, ${kid.name}! Ahora prueba las preguntas.`)
 }
})
