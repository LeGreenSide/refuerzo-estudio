'use strict'
// En cada fila, la primera alternativa es la solución. Se mezclan al jugar.
function unit(name,title,topic,pairs,rows='',scene=''){
 return {name,title,topic,scene,pairs:pairs.split('|').map(p=>p.split('=')),questions:rows.trim().split(/\n(?=[^\n|]+\|)/).filter(Boolean).map(row=>{
   const [text,right,b,c,hint,clue]=row.split('|')
   return {text,right,wrong:[b,c],hint,clue}
 })}
}
const subjects=[
{name:'Matemática',units:[
unit('Números del tesoro','El cofre perdido','Conteo, valor posicional, sumas y restas','1 decena=10|3 decenas=30|1 centena=100|4 centenas y 5 unidades=405|6 centenas y 9 decenas=690'),
unit('Formas y medidas','Construye el campamento','Cuerpos, perímetro, tablas y repartos','Cubo=6 caras cuadradas|Esfera=Como una pelota|Cilindro=Como una lata|Cono=Una base circular y una punta|Pirámide cuadrada=4 caras triangulares y una base cuadrada'),
unit('Patrones y tiempo','La carrera de botes','Secuencias, tablas del 7 y del 9, horas y datos','Una hora=60 minutos|Media hora=30 minutos|Un cuarto de hora=15 minutos|Tres cuartos de hora=45 minutos|Un día=24 horas'),
unit('Partes y giros','La feria de la isla','Fracciones, masa, movimientos y ángulos','Un medio=1 de 2 partes iguales|Un cuarto=1 de 4 partes iguales|Traslación=Deslizar|Reflexión=Ver en un espejo|Rotación=Girar')
]},
{name:'Lenguaje',units:[
unit('Huellas en la arena','El misterio de la playa','Cuento, inferencias y vocabulario','Orilla=Borde del mar|Huellas=Marcas de pisadas|Diminuto=Muy pequeño|Rastrear=Seguir pistas|Refugio=Lugar protegido',`
¿Quién encontró las huellas?|Lía|Tomi|Una gaviota|Busca quién vio las marcas primero.
¿Dónde acababan las marcas?|Junto a una roca|En el muelle|En un árbol|Sigue el recorrido que leyó Lía.
¿Qué significa «diminutas»?|Muy pequeñas|Profundas|Muy largas|Piensa en las patas de un animal pequeño.
¿Por qué esperó Lía en silencio?|Para no asustar al animal|Para dormir|Para borrar las huellas|Quería descubrir quién se escondía.
¿Qué título resume mejor la aventura?|El dueño de las huellas|El paseo en bote|Un día de lluvia|Relaciona la primera pista con lo que apareció al final.`, 'Lía vio unas huellas diminutas en la arena. Las siguió hasta una roca. Algo se movió detrás de ella. Lía esperó en silencio para no espantar a su visitante.'),
unit('Rimas del mar','La botella de versos','Poemas, imágenes y palabras que riman','Mar=Cantar|Arena=Sirena|Ventana=Mañana|Caracol=Girasol|Espuma=Pluma',`
¿Quién canta en el poema?|La ola|Una niña|Un loro|Fíjate en el primer verso.
¿Qué rima con «sol»?|Caracol|Piedra|Río|Escucha cómo terminan las dos palabras.
¿Qué parece un pañuelo?|La espuma|El cielo|La arena|Mira qué lleva la ola.
¿Qué hace la ola como si fuera una persona?|Canta|Se mueve|Tiene agua|Busca una acción que podrías hacer con la voz.
¿Qué palabra rima con «espuma» y es ligera?|Pluma|Montaña|Cuna|Repite despacio el final «uma».`, 'La ola canta bajo el sol,\nle cuenta un sueño al caracol.\nCon su pañuelo de espuma,\nsaluda al viento y a la bruma.'),
unit('El mensaje secreto','La carta de Nina','Narración, pronombres y secuencia','Nina=Ella|Bruno=Él|Nina y yo=Nosotras o nosotros|Bruno y Leo=Ellos|Tú y Nina=Ustedes',`
¿Quién escribió la nota?|Nina|Bruno|El abuelo|Busca la firma de la nota.
¿Qué hizo primero Bruno?|Leyó la nota|Regó el jardín|Recogió flores|Primero tenía que saber dónde buscar.
¿A quién reemplaza «ella»?|A Nina|A la nota|Al abuelo|Busca una persona que dejó la pista.
¿Qué palabra une una causa con su resultado?|Porque|Luego|Ayer|Busca la explicación de por qué llevaron agua.
¿Cómo cambiaría la historia si ya hubiera llovido?|Quizás no haría falta regar|No habría nota nunca|El abuelo no sabría leer|Piensa en cómo estaría la tierra.`, 'Bruno leyó una nota. «Busca junto al limonero. Con cariño, Nina». Ella dejó allí una regadera. La tierra estaba seca porque no había llovido.'),
unit('Noticias del puerto','Reporteros en acción','Avisos, información y escritura de cartas','¿Cuándo?=El sábado|¿Dónde?=En la plaza|¿Quién?=La vecina|¿Para qué?=Para cuidar el mar|¿Cómo?=Con cuidado',`
¿Cuándo será la jornada?|El sábado|El jueves|El lunes|Busca el día en el aviso.
¿Qué hay que llevar?|Guantes|Un bote|Un cuaderno|Fíjate en la palabra «trae».
¿Para qué se escribió este aviso?|Para invitar a limpiar|Para vender pescado|Para contar un sueño|Piensa qué esperan que hagas al leerlo.
¿Cómo empezarías una carta a la alcaldesa?|Estimada alcaldesa,|Hasta pronto.|Atentamente,|Al principio va un saludo.
¿Qué dato falta si vienes de otra ciudad?|El nombre de la localidad|La hora|El día|Varios pueblos tienen un muelle.`, '¡Cuidemos la costa! Este sábado a las diez nos reuniremos junto al muelle para limpiar la playa. Trae guantes y ven con una persona adulta. Organiza el club del puerto.')
]},
{name:'Historia',units:[
unit('Un mapa del mundo','Rumbo al tesoro','Cuadrículas, océanos y zonas climáticas','Norte=Arriba en este mapa|Sur=Abajo en este mapa|Este=Derecha en este mapa|Oeste=Izquierda en este mapa|Ecuador=Separa los hemisferios norte y sur',`
¿Qué océano baña las costas de Chile continental?|Pacífico|Atlántico|Índico|Está al oeste de América del Sur.
¿Qué hay en B2?|El faro|La playa|El bosque|Busca la columna B y la fila 2.|A1 Cerro · B1 Bosque\nA2 Playa · B2 Faro
Con el norte arriba, ¿hacia dónde vas desde la playa al faro?|Este|Oeste|Norte|Avanza una casilla hacia la derecha.|A1 Cerro · B1 Bosque\nA2 Playa · B2 Faro
¿En qué zona suele hacer más calor durante el año?|Cerca del ecuador|Junto al polo sur|En el polo norte|Allí los rayos del sol llegan más directamente.
¿En qué continente y hemisferio está Santiago de Chile?|América, sur|Europa, norte|América, norte|Chile continental se extiende al sur del ecuador.`),
unit('Viaje a Grecia','La plaza de Atenas','Paisaje y legado de la antigua Grecia','Atenas=Ciudad griega|Ágora=Plaza pública|Olimpia=Juegos atléticos|Teatro=Comedias y tragedias|Acrópolis=Zona alta de la ciudad',`
¿Qué competencia recuerda a la antigua Grecia?|Los Juegos Olímpicos|El Mundial de fútbol|El Tour de Francia|Su nombre recuerda la ciudad de Olimpia.
¿Dónde verías una tragedia griega representada?|En el teatro|En un barco|En una huerta|Busca el lugar donde hay actores y público.
¿Qué facilitaba viajar entre islas?|La navegación|Los trenes|Los túneles|Muchas comunidades estaban rodeadas de mar.
¿Por qué crecieron ciudades independientes entre montañas?|Era difícil viajar por tierra|No conocían los barcos|No había costas|Los cerros separaban los valles.
¿En qué se diferencia la democracia ateniense de la chilena actual?|En Atenas las mujeres no votaban|En Atenas votaban todos los niños|En Chile nadie vota|La ciudadanía ateniense excluía a muchos habitantes.`),
unit('Caminos de Roma','La ciudad sin agua','Obras romanas, vida cotidiana y legado','Acueducto=Transporta agua|Calzada=Une ciudades|Termas=Baños públicos|Latín=Lengua de Roma|Foro=Plaza romana',`
¿Qué obra llevaría agua desde un manantial?|Un acueducto|Un circo|Una muralla|Su nombre comienza como «agua» en latín.
¿Qué usarías para viajar por tierra?|Una calzada|Las termas|Una fuente|Es un camino construido con varias capas.
¿Qué lengua antigua dio origen al español?|Latín|Inglés|Alemán|La hablaban los antiguos romanos.
¿Por qué eran útiles las calzadas para comerciar?|Facilitaban transportar productos|Hacían llover|Guardaban los alimentos|Piensa en el viaje entre ciudades.
¿En qué se parecían el foro romano y el ágora griega?|Eran lugares de reunión|Eran montañas|Servían para regar|Ambos eran espacios públicos.`),
unit('Mi comunidad','El consejo de la isla','Derechos, deberes, acuerdos e instituciones','Escuela=Aprender|Biblioteca=Pedir libros|Bomberos=Combatir incendios|Municipalidad=Administrar la comuna|Hospital=Atender enfermedades',`
¿Cuál es un derecho de la infancia?|Recibir educación|Ganar siempre|Elegir todos los turnos|Debe cumplirse para cada niño y niña.
¿Qué deber tienes al pedir un libro prestado?|Cuidarlo y devolverlo|Pintar sus páginas|Esconderlo|Otra persona lo necesitará.
Dos grupos quieren la cancha. ¿Qué acuerdo es justo?|Organizar turnos|Dejar fuera a un grupo|Gritar más|Busca una opción en que ambos jueguen.
¿A quién propondrías instalar bancos en la plaza comunal?|A la municipalidad|A un cine|Al aeropuerto|Busca la institución a cargo de la comuna.
Alguien no puede subir al escenario. ¿Qué hace más inclusivo el acto?|Ofrecer una ruta accesible|Pedirle que no participe|Cerrar las puertas|Busca una forma de que todos lleguen.`)
]},
{name:'Ciencias Naturales',units:[
unit('Luces y sonidos','Laboratorio de sombras','Fuentes de luz, reflexión y vibración','Sol=Luz natural|Linterna=Luz artificial|Espejo=Refleja la luz|Objeto opaco=Bloquea la luz|Cuerda que vibra=Produce sonido',`
¿Cuál da luz natural?|El Sol|Una linterna|Un foco|Busca algo que no hayamos fabricado.
¿Qué material deja pasar mejor la luz?|Vidrio transparente|Cartón grueso|Una piedra|Imagínate mirando por la ventana.
¿Qué necesitas para formar una sombra en la pared?|Un objeto opaco frente a la luz|Una campana|Un imán|El objeto debe bloquear el paso de la luz.
¿Por qué suena la cuerda al pulsarla?|Vibra|Se derrite|Se vuelve más larga para siempre|Observa cómo se mueve de un lado a otro.
Acercas una figura a una linterna sin mover la pared. ¿Qué suele ocurrir?|La sombra crece|La sombra se vuelve roja|La pared se mueve|La figura intercepta más rayos cerca del foco.`),
unit('Viaje espacial','Misión lunar','Sistema solar, movimientos y fases','Sol=Estrella|Tierra=Planeta|Luna=Satélite natural|Rotación terrestre=Día y noche|Traslación de la Tierra=Un año por vuelta',`
¿Cuál es la estrella de nuestro sistema?|El Sol|La Luna|La Tierra|Emite su propia luz.
¿Qué cuerpo gira alrededor de la Tierra como satélite natural?|La Luna|El Sol|Marte|Lo vemos cambiar de forma aparente.
¿Qué movimiento explica el día y la noche?|Rotación de la Tierra|Viaje de un cometa|Giro de la Luna|Piensa en un trompo que gira sobre sí mismo.
¿Cuánto demora la Tierra en dar una vuelta al Sol?|Un año|Un día|Una semana|Es el movimiento de traslación.
¿Por qué vemos distintas fases de la Luna?|Vemos distintas porciones iluminadas|La Luna cambia de tamaño|Las nubes le dan forma|El Sol ilumina la mitad de la Luna y nuestra vista cambia.`),
unit('El jardín secreto','Rescata el huerto','Plantas, ciclo de vida y residuos','Raíz=Absorbe agua|Tallo=Sostiene hojas|Hoja=Capta luz|Flor=Participa en la reproducción|Fruto=Protege las semillas',`
¿Por dónde toma agua del suelo una planta?|Por las raíces|Por los pétalos|Por los frutos|Busca la parte que suele crecer bajo tierra.
¿Qué ayuda a las hojas a fabricar alimento?|Luz|Plástico|Pintura|Piensa en lo que llega del Sol.
¿Qué sucede al germinar una semilla?|Empieza a crecer una planta|Aparecen frutos maduros|Se seca el río|Es el comienzo de una nueva planta.
¿Qué puede pasar cuando una abeja lleva polen a otra flor compatible?|Ayuda a formar semillas|La planta deja de necesitar luz|La raíz se convierte en flor|El polen participa en la reproducción.
Quieres comprobar si influye la luz. ¿Qué cambias entre dos plantas similares?|Solo la luz|El agua y la tierra|La maceta y la especie|Para comparar, deja las otras condiciones iguales.`),
unit('La cocina limpia','La mochila de picnic','Alimentos variados e higiene','Antes de cocinar=Lavar las manos|Manzana=Fruta|Zanahoria=Hortaliza|Lentejas=Legumbres|Yogur=Lácteo',`
¿Qué hacemos antes de preparar el picnic?|Lavar las manos|Tocar el suelo|Guardar los platos sucios|Usa agua y jabón.
¿Qué es una manzana?|Una fruta|Un cereal|Una legumbre|Crece en un árbol frutal.
¿Qué grupo ofrece más variedad?|Pan, tomate y huevo|Solo galletas|Solo pan|Busca distintos tipos de alimentos.
¿Cómo limpiamos una pera antes de comerla?|Con agua potable|Con pintura|Con un papel sucio|El agua debe ser apta para beber.
¿Por qué separamos el pollo crudo de la ensalada?|Para evitar el paso de microbios|Para cambiar el color|Para que pese menos|La ensalada se sirve sin cocinar.`)
]},
{name:'Inglés',units:[
unit('My clothes','La maleta de Sam','Ropa, colores y descripciones','Hat=Sombrero|Shoes=Zapatos|Dress=Vestido|Jacket=Chaqueta|Socks=Calcetines',`
¿Qué se pone Sam en la cabeza?|A hat|Shoes|Socks|Busca la prenda que protege del sol.|I have a blue hat.
Elige los zapatos rojos.|Red shoes|Blue shoes|Red socks|Red significa rojo.|I need red shoes.
Completa la frase.|wearing|eating|sleeping|Busca el verbo para llevar ropa.|I am ___ a jacket.
¿Cuál es la pregunta de Sam?|What color is it?|How old are you?|Where is my cat?|La respuesta menciona un color.|It is green.
¿Qué lleva puesto Kim?|A yellow dress|A blue dress|A yellow hat|Yellow significa amarillo. Escucha la segunda oración.|Sam has a blue hat. Kim is wearing a yellow dress.`),
unit('The natural world','Safari de sonidos','Animales, paisajes y habilidades','Bird=Pájaro|Fish=Pez|River=Río|Tree=Árbol|Mountain=Montaña',`
Encuentra el pájaro.|Bird|Fish|Tree|Tiene plumas.|A little bird sings.
¿Dónde está el pez?|In the river|In the sky|On the moon|River significa río.|The fish is in the river.
Completa la habilidad del pájaro.|fly|read|write|Usa sus alas.|The bird can ___.
¿Qué animal describe la pista?|A frog|A tree|A mountain|Jump es saltar.|It is green. It can jump and swim.
¿Quién está debajo del árbol?|The dog|The cat|The bird|Under significa debajo.|The cat is in the tree. The dog is under it.`),
unit('My house','La llave perdida','Habitaciones y ubicación','Kitchen=Cocina|Bedroom=Dormitorio|Bathroom=Baño|Garden=Jardín|Living room=Sala de estar',`
¿Dónde duerme Lily?|Bedroom|Kitchen|Garden|Bed significa cama.|I sleep in my bedroom.
¿Dónde prepara el almuerzo?|Kitchen|Bathroom|Bedroom|Piensa dónde está la cocina.|I cook in the kitchen.
¿Dónde está la llave?|Under the bed|On the bed|In the box|Under quiere decir debajo.|The key is under the bed.
Completa la pregunta.|Where|Who|When|Pregunta por un lugar.|___ is my book? On the table.
¿Dónde buscarías la pelota?|In the garden|In the kitchen|In the bathroom|Escucha la pista después de «now».|My ball was in the kitchen. Now it is outside in the garden.`),
unit('Food','El café de Lily','Alimentos, gustos y pedidos','Apple=Manzana|Bread=Pan|Milk=Leche|Cheese=Queso|Water=Agua',`
Elige la manzana.|Apple|Bread|Milk|Es una fruta.|An apple, please.
¿Qué quiere tomar Lily?|Water|Milk|Juice|Escucha la última palabra.|I want water.
¿Qué le gusta a Leo?|Cheese|Milk|Fish|Like expresa gusto.|I like cheese. I don’t like milk.
Completa el pedido amable.|please|red|morning|Busca la palabra que significa por favor.|Can I have some bread, ___?
¿Qué pedido sirve para los dos?|Two apples|Two pears|Two sandwiches|Busca la fruta que les gusta a ambos.|I like apples and pears. Sam likes apples but not pears.`)
]}]
const units=subjects.flatMap(s=>s.units)
const range=n=>Array.from({length:n},(_,i)=>i)
function shuffle(items){
 const a=[...items]
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function numberQ(text,value,hint,clue='',step=1){
 const wrong=shuffle([...new Set([value-step,value+step,value+2*step,value-2*step])].filter(x=>x>=0)).slice(0,2)
 return {text,right:String(value),wrong:wrong.map(String),hint,clue}
}
function mathQuestions(id,l){
 const rand=(a,b)=>a+Math.floor(Math.random()*(b-a+1))
 const a=rand(2,5+l*2),b=rand(2,4+l*2),f=[2,5,8][l],n=rand(1,7),m=[5,10,100][l],base=[0,100,500][l]+10*a+b
 const by=[2,7,9][l],start=rand(1,4),hour=rand(1,9),minutes=[30,15,45][l]
 if(id===0)return [
 numberQ('¿Qué número sigue?',(n+3)*m,'Suma '+m+' al último número.',[n,n+1,n+2].map(x=>x*m).join('   ·   '),m),
 numberQ('¿Cuántas monedas tienes en total?',base+a*2,'Suma las unidades primero. Cada grupo de diez forma una decena.',`Tienes ${base} monedas. Encuentras ${a*2} más.`),
 numberQ('¿Cuántas conchas quedan?',base-b*2,'Quita primero las unidades y luego las decenas.',`Hay ${base} conchas. Regalas ${b*2}.`),
 numberQ(`¿Cuánto vale el ${a} en el lugar de las decenas?`,a*10,'Cada decena vale diez.',String(base),10),
 numberQ('¿Qué número abre el cofre?',base-b*3,'Usa la operación inversa. Resta para descubrir el número que falta.',`___ + ${b*3} = ${base}`,3)]
 if(id===1)return [
 numberQ('¿Cuántas caras tiene un cubo?',6,'Cuenta la tapa, la base y las cuatro caras de los lados.','🎲'),
 numberQ('¿Cuántas estacas hay en total?',a*f,'Suma la misma cantidad por cada grupo.',`${a} bolsas de ${f} estacas.`,f),
 numberQ('¿Cuánta cuerda rodea el campamento?',(a+b)*2,'Suma los cuatro lados, incluidos los dos que no ves.',`Rectángulo de ${a} metros de largo y ${b} de ancho.`,2),
 numberQ('¿Cuántos recibe cada equipo?',b,'Busca el número que multiplicado por los equipos da el total.',`${b*f} cascos para ${f} equipos iguales.`),
 numberQ('¿Cuántas aristas tiene un cubo?',12,'Cuenta los bordes de arriba, los de abajo y los que los unen.','🎲',2)]
 if(id===2)return [
 numberQ('¿Qué número sigue en la serie?',(start+3)*by,`Avanza en saltos de ${by}.`,range(3).map(i=>(start+i)*by).join(' · '),by),
 numberQ('¿Cuántos remos llevan los botes?',by*b,'Suma grupos iguales.',`${by} botes con ${b} remos cada uno.`,by),
 numberQ(`¿Cuántos minutos han pasado desde ${hour===1?'la una':'las '+hour}?`,minutes,'Mira el número después de los dos puntos.',`${hour}:${minutes}`,15),
 numberQ('¿Cuántos votos obtuvo el bote rojo?',a*(l+1),'Multiplica los puntos rojos por el valor de cada punto.',`Cada punto vale ${l+1} voto${l?'s':''}.\nRojo ${'🔴'.repeat(a)}\nAzul ${'🔵'.repeat(b)}`,l+1),
 numberQ('¿Cuántos botes necesitas?',a,'Usa la tabla del '+by+'.',`Hay ${a*by} personas. Caben ${by} en cada bote.`)]
 const parts=[2,4,8][l]
 return [
 numberQ('¿En cuántos trozos iguales cortaron la torta?',parts,'Cuenta los cuadros, incluidos los que ya se repartieron.','🟧'.repeat(parts/2)+'⬜'.repeat(parts/2)),
 numberQ('¿Cuántos trozos forman la mitad?',parts/2,'Reparte todos los trozos en dos grupos iguales.',`Hay ${parts} trozos iguales.`),
 numberQ('¿Cuántos gramos faltan para un kilo?',1000-100*a,'Un kilo equivale a mil gramos.',`La bolsa pesa ${a*100} gramos.`,100),
 numberQ('¿Cuántos grados gira la flecha?',90,'Un cuarto de giro forma un ángulo recto.','↑   hacia   →',45),
 numberQ('¿Cuántos cuartos de kilo hay en la bolsa?',4*b,'En cada kilo caben cuatro cuartos.',`La bolsa pesa ${b} kilos.`,4)]
}
