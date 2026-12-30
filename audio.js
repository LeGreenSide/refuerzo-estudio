'use strict'
// Los saludos y premios en español chileno se pueden reproducir sin esperar la descarga de MMS.
const guideWords=['¡Hola! ¿Cómo te llamas? Escribe tu nombre y vamos a jugar.',
'¡Qué bueno que llegaste! Elige tu próxima aventura.','¡Eso es!','¡Súper bien!','¡Lo descubriste!','¡Qué buena idea!',
'¡Encontraste la pareja!','¡Lo lograste! Mira cómo brilla tu estrella.','¡Misión cumplida! ¿Jugamos otra vez?',
'Vamos de a poquito. Probemos con una pista.','Mira con calma. Tú puedes.','Elige una tarjeta de cada lado y descubre las parejas.',
'¿Qué crees que va a pasar? Tú decides.','¡Mira! Ganaste una pieza del mapa.','¿Leemos juntos? Elige un cuento.',
'¡Tu creación quedó guardada!','Ahora te toca a ti. ¿Cómo sigue la historia?']
const player=new Audio(),brass=new Audio(recordings[17])
let guideTimer,lastCue=2,fxBus
function quiet(){
 clearTimeout(guideTimer)
 player.pause();player.onended=null
 brass.pause()
}
function englishAudio(text,id,next){
 const phrase=text.toLowerCase().replaceAll('___',' blank ').replaceAll('’',"'")
 const key=phrase.replace(/[^a-z' ]/g,' ').replace(/\s+/g,' ').trim()
 const pieces=Object.hasOwn(englishClips,key)?[key]:phrase.split(/[.,!?]/).map(x=>x.trim()).filter(Boolean)
 function play(){
  if(id!==speechId)return
  if(!pieces.length){player.onended=null;next();return}
  const label=pieces.shift()
  if(!Object.hasOwn(englishClips,label))return play()
  player.src=englishClips[label]
  player.playbackRate=state.rate
  player.volume=.93
  player.onended=play
  player.play().catch(()=>{if(id===speechId)play()})
 }
 play()
}
function guideVoice(index,manual=false){
 if(!manual&&!state.voice)return
 if(!state.guideVoice&&!state.chilean&&bestVoice())return speak(chilePhrases[index],manual)
 const token=speechId
 player.src=state.guideVoice?recordings[index]:chileClips[index]
 player.playbackRate=Math.max(.8,Math.min(1.13,state.rate+.05))
 player.volume=.95
 player.play().catch(e=>{
   if(e.name!=='AbortError'&&token===speechId)speak(state.guideVoice?guideWords[index]:chilePhrases[index],true)
 })
}
function guideLine(index,manual=false){stop();guideVoice(index,manual)}
function praise(){
 lastCue=lastCue===5?2:lastCue+1
 return lastCue
}
function celebrate(earned=true){
 stop()
 if(state.effects){
  brass.currentTime=0
  brass.volume=Math.min(.64,state.fxVolume*.77)
  brass.play().catch(()=>effect('win'))
 }
 guideTimer=setTimeout(()=>guideVoice(earned?7:8),state.effects?1790:0)
}
function effect(type){
 if(!state.effects||!window.AudioContext||!state.fxVolume)return
 ctx??=new AudioContext()
 if(ctx.state==='suspended')ctx.resume().catch(()=>{})
 if(!fxBus){fxBus=ctx.createGain();fxBus.connect(ctx.destination)}
 fxBus.gain.value=state.fxVolume
 const play=(f,end,delay,len,volume=.12,wave='sine')=>{
   const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay
   o.type=wave;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+len)
   g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(volume,t+.009)
   g.gain.exponentialRampToValueAtTime(.0001,t+len)
   o.connect(g).connect(fxBus);o.start(t);o.stop(t+len+.01)
 }
 const chime=(freqs,interval=.08)=>freqs.forEach((f,i)=>{
   play(f,f,i*interval,.43,.126)
   play(f*2.007,f*2,i*interval,.19,.046)
 })
 const rustle=(freq,len)=>{
   const data=ctx.createBuffer(1,Math.floor(ctx.sampleRate*len),ctx.sampleRate)
   const samples=data.getChannelData(0)
   for(let i=0;i<samples.length;i++)samples[i]=(Math.random()-.5)*Math.sin(i*Math.PI/samples.length)
   const node=ctx.createBufferSource(),filter=ctx.createBiquadFilter()
   filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=1.6;node.buffer=data
   node.connect(filter).connect(fxBus);node.start()
 }
 switch(type){
  case 'bell':play(782,780,0,.83,.12);play(1569,1565,0,.55,.04);play(590,585,.32,1,.1);break
  case 'camera':rustle(2700,.085);play(220,75,0,.07,.14,'triangle');play(380,90,.08,.06,.1,'triangle');break
  case 'train':rustle(640,.17);play(102,55,0,.13,.17,'triangle');break
  case 'launch':rustle(320,.14);play(190,48,0,.28,.23,'triangle');play(560,1440,.035,.22,.08);break
  case 'pop':play(1020,210,0,.105,.14);play(340,770,.032,.11,.083);break
  case 'wind':rustle(490,.36);play(152,295,0,.36,.048,'triangle');break
  case 'ok':chime([659,831,988]);break
  case 'win':chime([523,659,784,1047,1318],.11);break
  case 'try':play(350,260,0,.23,.09);break
  case 'coin':chime([1318,1760],.062);break
  case 'page':rustle(1800,.22);play(400,240,.1,.11,.06);break
  case 'splash':rustle(810,.36);play(250,710,.02,.165);play(430,950,.13,.18);break
  case 'grow':play(445,960,0,.24);play(689,1210,.1,.24);break
  case 'flip':play(285,180,0,.12,.12,'triangle');play(510,400,.035,.12);break
  case 'hint':chime([880,1175],.12);break
  case 'discover':chime([494,740,988,1480],.085);break
  case 'ink':play(640,300,0,.15);break
  default:play(440,730,0,.105,.09)
 }
}
