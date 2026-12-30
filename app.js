'use strict'
const $=s=>document.querySelector(s)
const main=$('main'),modal=$('dialog'),header=$('header')
const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const icon=(n,c='')=>`<svg aria-hidden="true" class="${c}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.3" fill="none" stroke-linecap="round" stroke-linejoin="round">${icons[n]||''}</svg>`
const art=n=>`<span aria-hidden="true" class="sprite" style="--pos:${n%3*50}% ${Math.floor(n/3)*50}%"></span>`
const button=(label,action,cls='outline',extra='')=>`<button type="button" class="${cls}" data-action="${action}" ${extra}>${label}</button>`
const round=(ic,label,act,cls='')=>button(icon(ic),act,'round '+cls,`title="${label}" aria-label="${label}"`)
const back=(dest='home',label='Volver')=>button(icon('chevron-left')+label,dest,'flat')
const levels=['Fácil','Medio','Difícil']
const key='isla-curiosa-v1'
const newKid=name=>({name,level:0,done:{},library:{},works:[],draft:{}})
let state={kids:[],active:0,voice:true,effects:true,local:false,rate:.95,calm:false,large:false,voiceName:'',fxVolume:.52,guideVoice:true}
function warn(msg){$('#notice').textContent=msg}
try{Object.assign(state,JSON.parse(localStorage.getItem(key)))}catch{warn('No se pudo abrir el progreso en este navegador.')}
let kid=state.kids[state.active],page='home',subject=0,afterName='home'
const nameHtml=()=>esc(kid?.name||'')
function save(){
  try{localStorage.setItem(key,JSON.stringify(state));return true}
  catch{warn('No pude guardar los cambios. Revisa el espacio o los permisos de este navegador antes de salir.');return false}
}
const winCount=()=>Object.keys(kid?.done||{}).length
let ctx
const synth=window.speechSynthesis
function voices(lang='es'){
  const score=v=>(/^es[-_]cl/i.test(v.lang)?100:0)+(/catalina/i.test(v.name)?45:0)+(/natural|neural|premium|enhanced|google/i.test(v.name)?38:0)+(/sabina|elvira|paulina|monica|dalia|samantha|aria|helena|mónica|lucia|female|sofia/i.test(v.name)?12:0)+(/es-(MX|AR)|en-US/i.test(v.lang)?6:0)
  return (synth?.getVoices()||[]).filter(v=>v.lang.toLowerCase().startsWith(lang)&&(!state.local||v.localService)).sort((a,b)=>score(b)-score(a))
}
function bestVoice(lang='es'){
  const all=voices(lang)
  return all.find(v=>v.name===state.voiceName)||all[0]
}
let speechId=0
function stop(){speechId++;quiet();clearTimeout(readingTimer);if(playing){playing.onended=null;playing.stop();playing=null}synth?.cancel();document.querySelectorAll('.reading').forEach(e=>e.classList.remove('reading'))}
function speak(parts,manual=false){
  stop()
  if(!manual&&!state.voice)return
  if(!synth&&!state.chilean){warn('Este navegador no tiene lectura en voz alta. Prueba con Microsoft Edge.');return}
  const id=speechId,queue=[].concat(parts)
  function next(){
    if(id!==speechId||!queue.length)return
    const piece=queue.shift()
    const {text,lang='es',el}=typeof piece==='string'?{text:piece}:piece
    if(!text?.trim())return next()
    if(lang==='es'&&text.length>140){
      const parts=text.match(/[^.!?]+[.!?]+|[^.!?]+$/g)
      if(parts?.length>1){queue.unshift(...parts.map(t=>({text:t,lang,el})));return next()}
    }
    if(state.chilean&&lang==='es'){
      const sections=text.match(/.{1,130}(?:\s|$)|.{1,130}/g)
      if(sections.length>1)queue.unshift(...sections.slice(1).map(text=>({text,lang,el})))
      const part={text:sections[0],el}
      return speakChilean(part,id,next,()=>{queue.unshift(part);next()})
    }
    if(!synth){warn('No se encontró una voz para este idioma.');return}
    const voice=bestVoice(lang)
    if(!voice&&state.local){warn('Necesitas instalar una voz local para este idioma o desmarcar «Solo voces del dispositivo».');return}
    const u=new SpeechSynthesisUtterance(text.replaceAll('×',' por ').replaceAll('÷',' dividido por ').replaceAll('−',' menos ').replaceAll('___',' espacio '))
    if(voice)u.voice=voice
    u.lang=voice?.lang||(lang==='en'?'en-US':'es-CL')
    u.rate=state.rate
    if(voice?.localService)u.pitch=1.04
    u.onstart=()=>{if(id===speechId)el?.classList.add('reading')}
    u.onend=()=>{el?.classList.remove('reading');next()}
    u.onerror=e=>{el?.classList.remove('reading');if(id===speechId&&!['canceled','interrupted'].includes(e.error))warn('No pude leer con esa voz. Prueba otra en Ajustes.')}
    synth.speak(u)
  }
  next()
}
function readPage(){
  if(!modal.open&&page==='tale'&&tale.stage<4)return tell(true)
  const root=modal.open?modal:main
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
  let n,parts=[]
  while(n=walker.nextNode()){
    const el=n.parentElement
    if(el.closest('[aria-hidden=true],select,svg,textarea,script,[hidden]')||!el.getClientRects().length||!n.textContent.trim())continue
    const lang=el.closest('[lang=en]')?'en':'es'
    const prev=parts.at(-1)
    if(prev?.lang===lang&&prev.text.length<170)prev.text+=' . '+n.textContent.trim()
    else parts.push({text:n.textContent.trim(),lang})
  }
  speak(parts,true)
}
const actions={
  listen:readPage,stop,
  sound(){state.effects=state.voice=!(state.effects||state.voice);stop();save();drawHeader();effect('tap')},
  home:()=>go('home'),books:()=>{go('books');guideLine(14)},studio:()=>go('studio'),awards:()=>go('awards'),
  subject(i){if(i!=null)subject=Number(i);go('subject')},
  close(){stop();afterName='home';modal.close()},settings,profiles,
  edit(){askName(true)},new(){askName(false)},
  switch(i){strokes=[];state.active=Number(i);kid=state.kids[i];save();go('home')},
  demoGuide(){guideLine(1,true)},previewWin(){stop();brass.currentTime=0;brass.volume=state.fxVolume*.77;brass.play().catch(()=>effect('win'))},
  test(){speak(`¡Hola, ${kid?.name||'explorador'}! ¿Vamos a jugar juntos? Tómate tu tiempo.`,true)},
  daily(){startGame(dailyId())},
  sources(){popup('Para las familias',`<p>Juegos de práctica para 3° básico en Chile. Cada asignatura tiene cuatro unidades. En Inglés seguimos la propuesta del Mineduc.</p>
    ${subjects.map((s,i)=>`<a href="https://www.curriculumnacional.cl/614/articles-${[18978,18962,18970,20716,20546][i]}_programa.pdf" target="_blank" rel="noopener">${s.name} · Programa en PDF</a>`).join('')}
    <p>Usen un apodo. Los perfiles, avances y creaciones se guardan en este navegador y son visibles para quien use el dispositivo. Borrar los datos del sitio los elimina.</p>
    <p>Las voces en línea pueden procesar lo leído en el servicio de voz del navegador. Puedes elegir solo voces locales en Ajustes.</p>`)}
}
function popup(title,body){
  stop()
  modal.innerHTML=`<div class="stack"><div class="between"><h2 id="dialogTitle">${title}</h2><div class="row">${round('headphones','Escuchar','listen')}${round('x','Cerrar','close')}</div></div>${body}</div>`
  if(!modal.open)modal.showModal()
}
modal.oncancel=()=>{stop();afterName='home'}
function nameForm(edit=false){
 return `<form class="row" data-name="${edit?'edit':'add'}"><input aria-label="Tu nombre o apodo" name="nickname" autocomplete="off" maxlength="22" placeholder="Tu nombre o apodo" required pattern=".*\\S.*" value="${edit?nameHtml():''}"><button class="primary" type="submit">${edit?'Guardar':'¡Empezar!'} ${icon('arrow-right')}</button></form>`
}
function askName(edit=false){
  popup(edit?'Cambiar mi nombre':'¿Cómo te llamas?',nameForm(edit)+`<small>Usa solo tu nombre o un apodo.</small>`)
  modal.querySelector('input').focus()
}
function profiles(){
  popup('¿Quién juega?',state.kids.map((k,i)=>button(esc(k.name)+(k===kid?icon('check'):''),'switch:'+i,k===kid?'soft':'outline')).join('')+
    button(icon('plus')+'Nuevo perfil','new','primary')+(kid?button('Cambiar mi nombre','edit','flat'):''))
}
function updateVoiceList(){
 const select=$('#voice')
 if(!select)return
 const all=voices(),auto=all[0]
 select.innerHTML=[['','Automática'+(auto?' · '+auto.name:'')],...all.map(v=>[v.name,v.name+' · '+v.lang])].map(([v,t])=>`<option value="${esc(v)}" ${state.voiceName===v?'selected':''}>${esc(t)}</option>`).join('')
 $('#voiceInfo').textContent=all.some(v=>/^es[-_]cl/i.test(v.lang))?'Hay una voz de Chile disponible.':'Sin voz chilena detectada. Prueba Edge con conexión a internet o selecciona otra voz en español.'
}
synth?.addEventListener('voiceschanged',updateVoiceList)
function settings(){
 const toggle=(id,label)=>`<label class="between">${label}<input type="checkbox" data-pref="${id}" ${state[id]?'checked':''}></label>`
 popup('Ajustes',`${toggle('voice','Narración automática')}${toggle('guideVoice','Narradora en juegos y premios')}
 <div class="row">${button(icon('volume-2')+'Oír a la narradora','demoGuide','soft')}${button('Detener','stop','flat')}</div>
 <small>Los saludos y premios usan una grabación. Los cuentos, nombres y preguntas usan la voz de lectura.</small>
 ${toggle('effects','Efectos y fanfarrias')}
 <label class="between">Volumen de efectos<input type="range" data-pref="fxVolume" min="0" max="1" step=".05" value="${state.fxVolume}"></label>
 ${button(icon('trophy')+'Probar fanfarria','previewWin','outline','id="previewWin" '+(state.effects?'':'disabled'))}
 <label>Voz del navegador en español<select id="voice" data-pref="voiceName"></select></label><small id="voiceInfo"></small>
 <div class="stack"><strong>Voz chilena en el dispositivo</strong>
 <small id="modelInfo">${state.chilean?'Activa. Se usa en español en lugar de la voz del navegador.':'Opcional · Voz masculina gratuita para uso no comercial. Descarga el modelo desde Hugging Face y su motor desde jsDelivr. Se procesa en tu equipo.'} <a href="https://huggingface.co/ylacombe/mms-spa-finetuned-chilean-monospeaker" target="_blank" rel="noopener">MMS Chile</a></small>
 ${button(state.chilean?'Usar voz del navegador':'Descargar y usar voz chilena','install','soft','id="install"')}</div>
 <small>Las voces en línea pueden enviar lo leído al proveedor del navegador.</small>
 ${toggle('local','Solo voces del dispositivo')}
 <label class="between">Velocidad <input aria-label="Velocidad" type="range" min=".65" max="1.15" step=".05" value="${state.rate}" data-pref="rate"></label>
 <div class="row">${button(icon('volume-2')+'Probar voz','test','soft')}${button('Detener','stop','flat')}</div>
 ${toggle('large','Letra grande')}${toggle('calm','Modo tranquilo')}
 <small>El modo tranquilo reduce las ilustraciones, quita el movimiento y apaga los efectos. Puedes volver a activarlos.</small>
 ${button('Listo','close','primary')}`)
 updateVoiceList()
}
modal.onchange=e=>{
 const t=e.target,k=t.dataset.pref
 if(!k)return
 stop()
 state[k]=t.type==='checkbox'?t.checked:t.type==='range'?+t.value:t.value
 if(k==='calm'&&t.checked){state.effects=false;$('[data-pref=effects]').checked=false}
 $('#previewWin').disabled=!state.effects
 if(k==='fxVolume')effect('coin')
 if(k==='voiceName'&&state.chilean){state.chilean=false;settings()}
 if(k==='local'){state.voiceName='';updateVoiceList()}
 save();drawHeader()
}
function drawHeader(){
 document.documentElement.classList.toggle('large',!!state.large)
 document.body.classList.toggle('calm',!!state.calm)
 const active=({memory:'home',mission:'home',subject:'home',game:game?.book!=null?'books':game?.custom?'studio':'home',tale:'books',reader:'books',draw:'studio',write:'studio',make:'studio'})[page]||page
 header.innerHTML=`<div class="wrap">
 ${button(art(8)+'<span>Isla <em>Curiosa</em></span>','home','brand')}
 <nav aria-label="Principal">${[['home','house','Inicio'],['books','book-open','Lectura'],['studio','palette','Crear'],['awards','trophy','Logros']].map(([id,ic,t])=>button(icon(ic)+t,id,id===active?'active':'',id===active?'aria-current="page"':'')).join('')}</nav>
 <div class="actions">${button(icon('star','star')+winCount(),'awards','count','aria-label="Mis estrellas"')}
 ${state.voice||state.effects?round('volume-2','Silenciar','sound'):round('volume-x','Activar sonido','sound')}
 ${round('settings','Ajustes','settings')}${kid?button(esc(kid.name[0].toUpperCase()),'profiles','round soft','aria-label="Cambiar perfil"'):''}</div></div>`
}
const levelPicker=()=>`<label class="levels">${icon(['sprout','mountain','rocket'][kid?.level??initialLevel])}<select id="difficulty" aria-label="Nivel de dificultad">${levels.map((v,i)=>`<option value="${i}" ${i===(kid?.level??0)?'selected':''}>Nivel ${v.toLowerCase()}</option>`).join('')}</select>${icon('chevron-down')}</label>`
let initialLevel=0
const topbar=(dest='home',level=true)=>`<div class="between top">${back(dest)}<div class="row">${level?levelPicker():''}${round('headphones','Escuchar página','listen')}${round('square','Detener lectura','stop')}</div></div>`
function dailyId(){
 const date=new Date()
 return (date.getDate()+date.getMonth()*31)%20
}
function home(){
 const daily=dailyId()
 return `<section class="hero"><div class="panel">
 <span class="tag">${icon('graduation-cap')} 3° básico</span>
 <h1>${kid?'¡Hola, '+nameHtml()+'!':'¡Hola, explorador!'}</h1>
 <p>${kid?'¿Qué aventura elegimos hoy?':'¿Cómo te llamas?'}</p>
 ${kid?`<div class="group">${button(icon('sparkles')+'Desafío del día','daily','primary')}${button(icon('user-round')+'Mi perfil','profiles','')}</div>`:nameForm()}
 </div>${round('headphones','Escuchar bienvenida','welcome','ear')}</section>
 <div class="section"><h2>${icon('compass')}Mis materias</h2>${levelPicker()}</div>
 <div class="subjects">${subjects.map((s,i)=>button(`${art(i)}<span class="headline">${s.name}</span><span class="go">${kid?completed(i)+' de ':''}4 unidades ${icon('arrow-right')}</span>`,'subject:'+i,'subject s'+i)).join('')}</div>
 <div class="tiles">${[['books',6,'Club de lectura','Cuentos interactivos',1],['studio',7,'Taller creativo','Dibuja e inventa',3],['daily',5,'Desafío del día',units[daily].name,2]].map(([id,img,label,sub,color])=>button(`${art(img)}<span><span class="headline">${label}</span><small>${sub}</small></span>${icon('chevron-right','arrow')}`,id,'tile s'+color)).join('')}</div>`
}
actions.welcome=()=>guideLine(kid?1:0,true)
const completed=i=>subjects[i].units.filter((u,j)=>Object.keys(kid.done).some(key=>key.startsWith(`unit-${4*i+j}-`))).length
const pages={home,memory:()=>memoryScreen(),tale:()=>taleScreen(),mission:()=>missionScreen(),subject:()=>unitList(),game:()=>gameScreen(),books:()=>shelf(),reader:()=>readerScreen(),awards:()=>awards(),studio:()=>studio(),make:()=>make(),draw:()=>draw(),write:()=>writeStory()}
function go(id){
 if(modal.open)modal.close()
 stop();resetReader();page=id;render();window.scrollTo(0,0);main.focus({preventScroll:true})
}
function render(){
 drawHeader()
 main.innerHTML=pages[page]()
 $('footer').innerHTML=`${button(icon('headphones')+'Escuchar página','listen','flat')}${button('Detener','stop','flat')}${button('Para las familias','sources','flat')}`
 if(page==='draw')initCanvas()
 
 if(page==='home'&&!kid)$('#difficulty').value=initialLevel
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button[data-action]')
 if(el){
 const [key,arg]=el.dataset.action.split(':')
 if(!kid&&['books','studio','subject','daily','awards'].includes(key)){
   afterName=el.dataset.action;askName();return
 }
 if(['hint','missionHint'].includes(key))effect('hint')
 if(key==='step')effect('flip')
 if(['subject','start','pairGame','books','studio','read','pick','daily'].includes(key))effect('tap')
 actions[key](arg,el)
 }
})
document.addEventListener('submit',e=>{
 e.preventDefault()
 const f=e.target
 if(!f.dataset.name)return
 const name=f.elements.nickname.value.trim()
 if(!name)return
 if(f.dataset.name==='edit')kid.name=name
 else{
   strokes=[];kid=newKid(name);kid.level=initialLevel
   state.active=state.kids.push(kid)-1
 }
 save()
 const [key,arg]=afterName.split(':');afterName='home'
 if(modal.open)modal.close()
 actions[key](arg)
 if(page==='home'){effect('ok');guideLine(1)}
})
document.addEventListener('change',e=>{
 if(e.target.id!=='difficulty')return
 const value=+e.target.value
 if(!kid){initialLevel=value;const field=$('[name=nickname]');const valueBefore=field.value;render();$('[name=nickname]').value=valueBefore;return}
 kid.level=value;save();render();speak('Nivel '+levels[value])
})
