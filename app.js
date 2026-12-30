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
let state={kids:[],active:0,voice:true,effects:true,local:false,rate:.95,calm:false,large:false,voiceName:'',fxVolume:.52,guideVoice:false}
function warn(msg){$('#notice').textContent=msg}
try{Object.assign(state,JSON.parse(localStorage.getItem(key)))}catch{warn('No se pudo abrir el progreso en este navegador.')}
// Las preferencias antiguas podían elegir una voz de España incluso en modo automático.
if(!state.chileOnly){
 state.chileOnly=true
 state.voiceName=''
 state.guideVoice=false
}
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
  const score=v=>(/catalina/i.test(v.name)?8:0)+(/natural|neural|premium|enhanced/i.test(v.name)?4:0)+(/en-US/i.test(v.lang)?1:0)
  const region=lang==='es'?/^es[-_]CL(?:$|[-_])/i:/^en(?:$|[-_])/i
  return (synth?.getVoices()||[]).filter(v=>region.test(v.lang)&&(!state.local||v.localService)).sort((a,b)=>score(b)-score(a))
}
function bestVoice(lang='es'){
  const all=voices(lang)
  return all.find(v=>v.name===state.voiceName)||all[0]
}
let speechId=0
function stop(){speechId++;voiceStatus('');quiet();clearTimeout(readingTimer);if(playing){playing.onended=null;playing.stop();playing=null}synth?.cancel();document.querySelectorAll('.reading').forEach(e=>e.classList.remove('reading'))}
function speak(parts,manual=false){
  stop()
  if(!manual&&!state.voice)return
  const id=speechId,queue=[].concat(parts)
  function next(){
    if(id!==speechId||!queue.length)return
    const piece=queue.shift()
    const {text,lang='es',el}=typeof piece==='string'?{text:piece}:piece
    if(!text?.trim())return next()
    if(lang==='es'&&text.length>65){
      const parts=text.match(/[^.!?]+[.!?]+|[^.!?]+$/g)
      if(parts?.length>1){queue.unshift(...parts.map(t=>({text:t,lang,el})));return next()}
    }
    const voice=bestVoice(lang)
    if(lang==='es'&&(state.chilean||!voice)){
      const sections=text.match(/.{1,130}(?:\s|$)|.{1,130}/g)
      if(sections.length>1)queue.unshift(...sections.slice(1).map(text=>({text,lang,el})))
      const part={text:sections[0],el}
      return speakChilean(part,id,next)
    }
    if(lang==='en'&&!voice)return englishAudio(text,id,next)
    const u=new SpeechSynthesisUtterance(text.replaceAll('×',' por ').replaceAll('÷',' dividido por ').replaceAll('−',' menos ').replaceAll('___',' espacio '))
    u.voice=voice
    u.lang=voice.lang
    u.rate=state.rate
    if(voice?.localService)u.pitch=1.04
    u.onstart=()=>{if(id===speechId)el?.classList.add('reading')}
    u.onend=()=>{el?.classList.remove('reading');next()}
    u.onerror=e=>{
      el?.classList.remove('reading')
      if(id!==speechId||['canceled','interrupted'].includes(e.error))return
      if(lang==='es')speakChilean({text,el},id,next)
      else englishAudio(text,id,next)
    }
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
  daily(){beginArcade(dailyId()%arcadeTitles.length)},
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
 const selected=state.chilean?'mms':bestVoice()?.name===state.voiceName?state.voiceName:''
 select.innerHTML=[['','Chile · Automática'],['mms','Chile · MMS en el dispositivo'],...all.map(v=>[v.name,v.name])].map(([v,t])=>`<option value="${esc(v)}" ${selected===v?'selected':''}>${esc(t)}</option>`).join('')
 $('#voiceInfo').textContent='Voz de lectura · '+(!state.chilean&&auto?bestVoice().name:'MMS Chile, masculina. Los saludos y premios ya están listos. La primera lectura necesita conexión.')
}
synth?.addEventListener('voiceschanged',updateVoiceList)
function settings(){
 const toggle=(id,label)=>`<label class="between">${label}<input type="checkbox" data-pref="${id}" ${state[id]?'checked':''}></label>`
 popup('Ajustes',`${toggle('voice','Narración automática')}
 <label>Español de Chile<select id="voice" data-pref="voiceName"></select></label><small id="voiceInfo"></small>
 <div class="row">${button(icon('volume-2')+'Probar voz','test','soft')}${button('Detener','stop','flat')}</div>
 <div id="voiceStatus" role="status" class="small"></div>
 <label class="between">Velocidad <input aria-label="Velocidad" type="range" min=".75" max="1.15" step=".05" value="${state.rate}" data-pref="rate"></label>
 ${toggle('local','Solo voces del dispositivo')}
 <small>Automática prefiere una voz chilena del navegador. Si falta, se descarga <a href="https://huggingface.co/ylacombe/mms-spa-finetuned-chilean-monospeaker" target="_blank" rel="noopener">MMS Chile</a> y el motor de lectura. Este modelo gratuito para uso no comercial procesa el texto en el equipo. Las voces en línea del navegador pueden enviar lo leído al proveedor.</small>
 ${toggle('effects','Efectos y fanfarrias')}
 <label class="between">Volumen de efectos<input type="range" data-pref="fxVolume" min="0" max="1" step=".05" value="${state.fxVolume}"></label>
 ${button(icon('trophy')+'Probar fanfarria','previewWin','outline','id="previewWin" '+(state.effects?'':'disabled'))}
 ${toggle('guideVoice','Usar voz anterior en saludos y premios')}
 <small>Las grabaciones originales tienen un acento diferente. Déjalas apagadas para escuchar la voz de Chile en todo el juego.</small>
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
 if(k==='voiceName'){
   state.chilean=t.value==='mms'
   if(state.chilean)state.voiceName=''
   updateVoiceList()
 }
 if(k==='local'){state.voiceName='';updateVoiceList()}
 save();drawHeader()
}
function drawHeader(){
 document.documentElement.classList.toggle('large',!!state.large)
 document.body.classList.toggle('calm',!!state.calm)
 const active=({arcade:'home',memory:'home',mission:'home',subject:'home',game:game?.book!=null?'books':game?.custom?'studio':'home',tale:'books',reader:'books',draw:'studio',write:'studio',make:'studio'})[page]||page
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
 return Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000)
}
function home(){
 const daily=dailyId()
 return `${kid?.zone?'':`<section class="hero"><div class="panel">
 <span class="tag">${icon('graduation-cap')} 3° básico</span>
 <h1>${kid?'¡Hola, '+nameHtml()+'!':'¡Hola, explorador!'}</h1>
 <p>${kid?'¿Qué aventura elegimos hoy?':'¿Cómo te llamas?'}</p>
 ${kid?`<div class="group">${button(icon('sparkles')+'Desafío del día','daily','primary')}${button(icon('user-round')+'Mi perfil','profiles','')}</div>`:nameForm()}
 </div>${round('headphones','Escuchar bienvenida','welcome','ear')}</section>`}
 ${arcadeMenu()}
 <div class="section"><h2>${icon('compass')}Mis materias</h2></div>
 <div class="subjects">${subjects.map((s,i)=>button(`${art(i)}<span class="headline">${s.name}</span><span class="go">${kid?completed(i)+' de ':''}4 unidades ${icon('arrow-right')}</span>`,'subject:'+i,'subject s'+i)).join('')}</div>
 <div class="tiles">${[['books',6,'Club de lectura','Cuentos interactivos',1],['studio',7,'Taller creativo','Dibuja e inventa',3],['daily',5,'Desafío del día',arcadeTitles[daily%arcadeTitles.length],2]].map(([id,img,label,sub,color])=>button(`${art(img)}<span><span class="headline">${label}</span><small>${sub}</small></span>${icon('chevron-right','arrow')}`,id,'tile s'+color)).join('')}</div>`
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
 if(!kid&&['books','studio','subject','daily','awards','arc','travel'].includes(key)){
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
