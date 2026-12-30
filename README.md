# Isla Curiosa

[Jugar en el navegador](https://legreenside.github.io/refuerzo-estudio/)

Aplicación de refuerzo de verano para estudiantes que se preparan para 3° básico en Chile. Funciona como una SPA estática. Se puede abrir index.html directamente o servir esta carpeta con un servidor web. No se necesita una cuenta.

## Para las familias

- Ingresa un apodo y elige un nivel. Para compartir el equipo usa la inicial del encabezado y «Nuevo perfil». La configuración de sonido y accesibilidad se comparte en el dispositivo.
- Cada unidad tiene un desafío con pistas y un juego de parejas y un desafío de memoria con cartas que puedes destapar. Los niveles cambian la cantidad de opciones y los retos. En Matemática también cambian los números. Hay un minijuego adicional por materia.
- Una estrella indica que se completó una actividad en un nivel. En la portada se cuenta una unidad al terminar al menos una actividad de esa unidad. Se puede repetir sin perder avances.
- En Lectura, cada cuento tiene tres escenas ilustradas, dos rutas, un objeto para encontrar y un juego para ordenar la historia. La opción «Mostrar dónde» señala el objeto. Para trabajar la fluidez, prueba escuchar un párrafo, leerlo por turnos y conversar sobre las pistas del texto. «Una frase a la vez» permite acotar el campo de lectura. El ritmo visual es orientativo. La medición opcional estima palabras por minuto con el tiempo declarado. No hay micrófono, evaluación de pronunciación ni metas obligatorias.
- En Crear puedes diseñar preguntas, escribir un cuento por partes o dibujar. Guarda el dibujo antes de salir y descárgalo como PNG para conservar una copia. No ingreses datos personales ni privados.
- En Ajustes puedes cambiar la velocidad, el tamaño de letra, la voz, los efectos y el modo tranquilo. Los audífonos de cada página permiten pedir la lectura aunque se haya desactivado la narración automática.

## Currículum y selección

Actividades originales organizadas por las cuatro unidades de cada programa del Ministerio de Educación de Chile. Los nombres de las misiones y los niveles son propios de esta aplicación. Se practica una selección de objetivos por unidad. No reemplaza el programa anual ni una evaluación escolar.

| Programa oficial del Mineduc | Unidad 1 | Unidad 2 | Unidad 3 | Unidad 4 |
| --- | --- | --- | --- | --- |
| [Matemática](https://www.curriculumnacional.cl/614/articles-18978_programa.pdf) | Numeración y cálculo | Geometría, perímetro y tablas | Patrones, horas y datos | Fracciones, masa y giros |
| [Lenguaje y Comunicación](https://www.curriculumnacional.cl/614/articles-18962_programa.pdf) | Cuento e inferencias | Poesía y rima | Narración y pronombres | Avisos y cartas |
| [Historia, Geografía y Ciencias Sociales](https://www.curriculumnacional.cl/614/articles-18970_programa.pdf) | Mapas y climas | Grecia | Roma | Convivencia y derechos |
| [Ciencias Naturales](https://www.curriculumnacional.cl/614/articles-20716_programa.pdf) | Luz y sonido | Sistema solar | Plantas y ambiente | Alimentos e higiene |
| [Inglés, propuesta curricular](https://www.curriculumnacional.cl/614/articles-20546_programa.pdf) | My clothes | The natural world | My house | Food |

Se consultaron las lecturas sugeridas en el programa de Lenguaje. Las versiones breves de El león y el ratón y El zorro y las uvas se inspiran en las fábulas de Félix María Samaniego. El gato con botas adapta un episodio de Charles Perrault. El traje nuevo del emperador adapta el relato de Hans Christian Andersen. Son textos reescritos para esta aplicación, con tres extensiones y preguntas propias. El faro de Chiloé y El viaje de una semilla son textos originales.

## Voz y privacidad

Los datos de progreso, nombres, textos y dibujos están en localStorage del navegador actual. No se sincronizan entre equipos ni con GitHub. Quien use el mismo navegador puede acceder a los perfiles. Si se limpia el almacenamiento se pierden. La navegación privada y las cuotas del navegador pueden limitar el guardado. El sitio no usa analítica propia.

La narradora de las bienvenidas, ayudas y celebraciones usa frases pregrabadas con Sound. No contienen datos de estudiantes. En Ajustes se puede probar la voz y la fanfarria por separado. El control de volumen solo cambia los efectos. El modo tranquilo desactiva las animaciones y silencia los efectos.

Para la narración dinámica de cuentos, instrucciones y nombres la aplicación prioriza [Microsoft Catalina, español de Chile](https://learn.microsoft.com/es-es/azure/ai-services/speech-service/language-support?tabs=tts) cuando el navegador la incluye en Web Speech. En otros casos elige una voz disponible. Los ejemplos de Inglés usan la voz inglesa del navegador. Las voces en línea pueden enviar al proveedor el texto que se lee, incluido el apodo. Para restringir la narración del sistema a voces locales, activa «Solo voces del dispositivo». La disponibilidad y la calidad dependen del navegador, sistema operativo e idioma instalado.

En Ajustes se puede descargar voluntariamente una voz alternativa masculina de Chile. Usa el [modelo MMS en español chileno de ylacombe](https://huggingface.co/ylacombe/mms-spa-finetuned-chilean-monospeaker), bajo [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/), para fines no comerciales. Se carga en el navegador con [Transformers.js](https://github.com/huggingface/transformers.js) desde jsDelivr y Hugging Face. El modelo no se distribuye en este repositorio. Los proveedores reciben peticiones de descarga. La síntesis se realiza en el dispositivo y puede tardar o tener errores de pronunciación. Se necesita conexión para la descarga inicial y para reponer archivos si se borra la caché. No hay claves de API ni créditos de voz. La fanfarria es original, generada con Sound. Los demás efectos se sintetizan con Web Audio.

## Desarrollo

Editar los archivos JS y CSS y recargar. Ejecutar `node check.cjs` para comprobar los bancos de preguntas, las parejas, las lecturas y los números de voz. No hay proceso de compilación. GitHub Pages sirve la raíz de la rama main.

- content.js y books.js contienen actividades y textos.
- app.js controla la navegación, perfiles, ajustes y audio. chile.js implementa la opción descargable.
- games.js, missions.js, memory.js, explore.js, reader.js y studio.js contienen las pantallas de juego, práctica lectora y creación.
- audio.js gestiona la narradora, los efectos y los premios. assets/sonidos.js contiene los clips. Los archivos CSS de libroA, libroB e islas contienen las ilustraciones de las escenas.
- assets/local.css incluye las ilustraciones y las fuentes Nunito y Baloo 2 para uso sin conexión. Los iconos proceden de Lucide. Ver [licencias](assets/licenses.txt).
