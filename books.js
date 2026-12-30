'use strict'
function book(title,cover,credit,word,meaning,passages,quiz){
 return {title,cover,credit,word,meaning,passages,questions:quiz.trim().split('\n').map(line=>{
 const [text,right,b,c,hint]=line.split('|')
 return {text,right,wrong:[b,c],hint}
 })}
}
const books=[
book('El león y el ratón','🦁','Versión libre de la fábula de Samaniego','roer','Cortar algo poco a poco con los dientes.',[
'Un ratón despertó a un león. El león lo dejó ir. Días después, una red atrapó al león. El ratón volvió y empezó a roer las cuerdas. ¡Los dos salieron libres!',
'Un ratón tropezó con la cola de un león dormido. El león abrió un ojo y lo sujetó con su gran pata. El ratón prometió ayudarlo si lo dejaba ir. El león se rio, pero abrió la pata.\n\nDías después, un rugido sacudió el bosque. Una red atrapaba al león. Al reconocer la voz, el ratón corrió a roer cada nudo hasta abrir una salida. El león le dio las gracias.',
'En la sombra de un boldo, un ratón confundió la cola de un león con una rama. Cuando quiso saltarla, una enorme pata lo detuvo. El ratón prometió que algún día le devolvería el favor. El león soltó una carcajada. ¿En qué podría ayudarlo alguien del tamaño de su oreja? Aun así, lo dejó partir.\n\nPasaron varios días. Un rugido sacudió las hojas y el ratón reconoció aquella voz. Una red de cuerdas gruesas se había cerrado sobre el león. Cuanto más tiraba de ella, más apretados quedaban los nudos.\n\nEl ratón le pidió que se quedara quieto. Empezó a roer un hilo y después otro. Al atardecer, los dos caminaban juntos. Esta vez, el león acortó sus pasos para ir al ritmo de su amigo.'],`
¿Quién quedó atrapado en la red?|El león|El ratón|Un pájaro|Busca al dueño del rugido.
¿Con qué cortó las cuerdas el ratón?|Con sus dientes|Con una tijera|Con la cola|Recuerda qué significa roer.
¿Qué promesa cumplió el ratón?|Ayudar al león|Buscar comida|Cuidar un árbol|Piensa por qué volvió.
¿Qué aprendió el león?|Alguien pequeño puede ayudar mucho|Solo la fuerza resuelve problemas|Los ratones hacen redes|Compara el tamaño de los amigos con lo que lograron.`),
book('El zorro y las uvas','🍇','Versión libre de la fábula de Samaniego','racimo','Grupo de frutos unidos a un mismo tallo.',[
'Un zorro vio un racimo de uvas. Saltó y saltó. Las uvas estaban muy altas. El zorro se fue sin probarlas. Dijo que estaban verdes.',
'Una tarde, un zorro se detuvo bajo una parra. Encima de su cabeza colgaba un racimo de uvas moradas. Dio un salto y rozó una hoja. Tomó impulso, saltó otra vez y cayó sobre el pasto.\n\nUn tordo lo miraba desde una rama. El zorro se sacudió el polvo. Sin probar una sola uva, anunció que estaban verdes y siguió su camino.',
'Una parra cubría el techo de un patio. Entre las hojas brillaba un racimo de uvas moradas. Un zorro que pasaba por allí imaginó el jugo dulce y frío. Estiró el cuello, pero las uvas quedaban demasiado altas.\n\nRetrocedió hasta la reja, corrió y saltó. Apenas rozó una hoja. En el siguiente intento perdió el equilibrio y aterrizó sentado. Desde el parrón, un tordo inclinó la cabeza.\n\nEl zorro se acomodó la cola y anunció que no quería uvas verdes. Se fue sin probar una sola. El tordo picó una y se limpió el jugo dulce en una rama.'],`
¿Qué fruta buscaba el zorro?|Uvas|Moras|Manzanas|Piensa en el título.
¿Por qué no pudo probarla?|Estaba muy alta|Había una puerta cerrada|Se quedó dormido|Recuerda sus saltos.
¿Qué sabemos de verdad?|No alcanzó las uvas|Probó el jugo|Estaban verdes|Distingue lo que hizo de lo que dijo.
¿Por qué habrá dicho que estaban verdes?|Para disimular su frustración|Para enseñar a cultivar|Porque las probó|Piensa en cómo se sintió después de tantos intentos.`),
book('El gato con botas','🥾','Versión libre de un episodio de Charles Perrault','ingenio','Capacidad de imaginar una solución.',[
'Un joven recibió un gato. El gato pidió botas y un saco. Con mucho ingenio atrapó un conejo. Fue al palacio y llevó el regalo al rey.',
'Un joven molinero heredó un gato. Pensó que no podrían vivir de aquella herencia. El gato pidió un saco y un par de botas. Con las botas cruzó el campo sin clavarse espinas.\n\nPuso hojas frescas dentro del saco y esperó. Cuando un conejo curioso entró, cerró el saco. Gracias a su ingenio pudo llevar un regalo al rey en nombre del molinero.',
'Al repartir la herencia del molino, al hijo menor le tocó un gato. El muchacho suspiró. Sus hermanos tendrían harina y un burro para repartirla. ¿Qué podría hacer él con un gato?\n\nEl animal escuchó la pregunta y, para sorpresa del joven, respondió que solo necesitaba unas botas y un saco. Con las patas protegidas, cruzó un matorral de espinas hasta el borde de un huerto. Dejó unas hojas frescas dentro del saco abierto y se tendió de costado, inmóvil.\n\nUn conejo se acercó a mordisquear las hojas. En un instante, el gato cerró el saco. Esa tarde llegó al palacio con un regalo para el rey en nombre de su dueño. El joven empezó a sospechar que el ingenio de su compañero valía más que un molino.'],`
¿Qué animal recibió el joven?|Un gato|Un conejo|Un perro|Busca al que pidió botas.
¿A quién le llevó un regalo?|Al rey|A un pescador|A la vecina|Piensa quién vive en un palacio.
¿Para qué le sirvieron las botas?|Para proteger sus patas|Para esconder el saco|Para saltar más alto|Recuerda las espinas.
¿Qué hizo el gato para atraer al conejo?|Usó hojas como cebo|Le ofreció harina|Llamó al rey|Fíjate en lo que dejó en el saco.`),
book('El traje nuevo del emperador','👑','Versión libre de Hans Christian Andersen','fingir','Hacer creer algo que no es verdad.',[
'Dos hombres prometieron un traje al emperador. No hicieron nada. Todos decidieron fingir que veían el traje. Una niña dijo la verdad. ¡No había traje!',
'Dos viajeros prometieron al emperador un traje que solo la gente lista podría ver. No cosieron ni una manga. El emperador miró el telar vacío y decidió fingir que veía una tela hermosa.\n\nEn el desfile, la gente aplaudió por miedo a parecer torpe. Una niña preguntó dónde estaba el traje. Los vecinos se miraron. Al fin se atrevieron a decir que tampoco lo veían.',
'Dos viajeros instalaron un telar en el palacio y pidieron hilos de oro. Dijeron que su tela era tan especial que solo las personas inteligentes podían verla. Cada noche guardaban el oro en sus bolsos. Cada mañana movían las manos sobre el telar vacío.\n\nEl emperador fue a ver el trabajo. No distinguió una sola hebra. Miró de reojo a su ministro, que elogiaba los colores, y decidió fingir que también los veía. Pronto todo el palacio hablaba del traje maravilloso.\n\nDurante el desfile, una niña preguntó dónde estaba el traje. Nadie contestó al principio. Entonces un panadero dijo que él tampoco lo veía. La pregunta pasó de boca en boca hasta que el emperador comprendió el engaño.'],`
¿A quién le prometieron un traje?|Al emperador|A una niña|Al panadero|Lee el título.
¿Quién se atrevió a decir lo que veía?|Una niña|Uno de los viajeros|Un ministro|Busca quién rompió el silencio.
¿Por qué fingía la gente?|Por miedo a parecer poco inteligente|Por sueño|Por frío|Recuerda la promesa de los viajeros.
¿Qué cambió tras la pregunta de la niña?|Otros se animaron a hablar|Apareció la tela|Los viajeros aprendieron a coser|Compara el silencio inicial con el final.`),
book('El faro de Chiloé','🌊','Cuento original','bruma','Niebla ligera que dificulta ver de lejos.',[
'La bruma cubrió el mar. Paz subió al faro con su tía. La luz giró. Desde un bote, su papá vio el destello. ¡Ya sabía dónde estaba la costa!',
'En una isla de Chiloé, Paz visitó el faro donde trabajaba su tía. Desde la ventana vio el bote de su papá. De pronto llegó la bruma y el bote desapareció de su vista.\n\nLa lámpara del faro giró y mandó destellos sobre el agua. Más tarde, en el muelle, su papá contó que vio la luz antes de ver la costa. Paz dibujó el faro en su cuaderno.',
'Cada verano, Paz visitaba a su tía en un faro de Chiloé. Esta vez llevaba un cuaderno nuevo. Dibujó la escalera de caracol, los vidrios gruesos y el pequeño bote de su papá, que regresaba de la pesca.\n\nDe repente llegó la bruma. Primero desaparecieron los cerros. Luego se borró el bote. Paz apretó el lápiz y miró a su tía. Ella le mostró cómo la lámpara enviaba dos destellos y luego hacía una pausa. Otros faros tenían ritmos distintos.\n\nAl anochecer, su papá la esperaba en el muelle. Le contó que reconoció los dos destellos mucho antes de distinguir la costa. Paz abrió el cuaderno y, al lado del dibujo, anotó dos puntos y una raya larga.'],`
¿Quién subió al faro con Paz?|Su tía|Su abuelo|Su hermano|Busca la persona que la acompaña.
¿Quién vio la luz desde el bote?|Su papá|Paz|Su tía|Busca quién regresaba por mar.
¿Por qué dejó de verse el bote?|Llegó la bruma|El bote se hundió|Cerraron la ventana|Recuerda cómo cambia la vista con niebla.
¿Para qué sirvió la luz?|Para reconocer la costa|Para secar el cuaderno|Para calentar el agua|Piensa qué vio primero su papá.`),
book('El viaje de una semilla','🌱','Texto informativo original','germinar','Empezar a crecer una planta desde una semilla.',[
'El viento lleva una semilla. La semilla cae en tierra húmeda. Empieza a germinar. Sale una raíz. Luego crece un tallo.',
'La semilla del diente de león cuelga de un pequeño penacho. El viento la empuja como si llevara un paracaídas. Al caer en tierra húmeda, puede germinar si tiene aire y una temperatura adecuada.\n\nPrimero asoma la raíz. Después crece un tallo y se abren las hojas. Con luz, agua y aire, la planta fabrica su alimento.',
'¿Has soplado alguna vez un diente de león? Cada pequeño paracaídas que se aleja lleva una semilla. Los pelitos del penacho frenan la caída. Así, el viento puede transportarla hasta un lugar donde no tenga que competir con la planta madre por luz y espacio.\n\nCuando encuentra humedad, aire y una temperatura adecuada, la semilla puede germinar. La primera raíz crece hacia abajo, sujeta la planta y absorbe agua. El tallo busca la luz y aparecen las primeras hojas.\n\nLa planta joven ya puede fabricar su propio alimento. Con el tiempo producirá flores amarillas y después nuevos paracaídas. El viaje vuelve a empezar.'],`
¿Qué transporta la semilla?|El viento|Un tren|Una hormiga|Busca lo que mueve el paracaídas.
¿Qué sale primero al germinar?|La raíz|La flor|Un fruto|Busca el comienzo del crecimiento.
¿A qué se parece el penacho?|A un paracaídas|A una piedra|A una lupa|Piensa en un objeto que frena la caída.
¿Qué necesita la semilla para germinar?|Humedad, aire y temperatura adecuada|Solo viento|Oscuridad y hielo|Busca las condiciones que encuentra al caer.`)
]
