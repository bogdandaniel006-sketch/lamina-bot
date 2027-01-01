# Guía para hacer un vídeo nuevo (leer SOLO esto)

## 🆕 ESTILO V3: BLANCO Y AZUL DE LA WEB + PERSONAJES NUEVOS (24-dic-2026, pedido por Daniel) — manda sobre TODO lo de abajo
Daniel: «colores de la web, blanco y azul, más normalito y más promoción de la web; sin palabrotas, coloquial pero
tampoco tanto; hazlos mucho más diferentes; no cambies la información ni el tema». Y después, al ver la primera
prueba: «quiero que esté contado por PERSONAJES como antes, SIN poner el fondo de la página como tal, solo los colores;
el fondo como antes y los personajes hechos de otra manera». Sustituye a «ESTILO V2 + HUMOR» (anulada). **Se mantiene
igual**: calendario, formato GUÍA (8 frases, 90-100 palabras como máximo, 3 pasos, título-promesa desde el segundo 0,
«Guárdalo» + llamada a comentar), «NIVEL DE LA INFORMACIÓN», «ENFOQUE: DIÉDRICO» (temas y proporción), lo que hace el
modo diédrico y la regla de solo contenido correcto.
- **Cómo es un vídeo v3** (`estilo: "v3"`; el marco pone solos los subtítulos en caja blanca y el cierre blanco con la
  píldora azul de danidemiguel.com). **Modelo: `src/videos/plano_paralelo_web.tsx`**. Como los vídeos de antes: un
  **mundo persistente con escenario** (sala, aula, biblioteca, cafetería, parque…) por el que la cámara viaja de zona
  en zona, y **personajes que lo cuentan**: andan, señalan, se equivocan, preguntan y se responden con `BocadilloV3`
  (frases cortas que acompañan a la voz, no la copian entera). La construcción aparece bien hecha en una pizarra, una
  lámina, un cuaderno gigante… en el orden de la voz. **NUNCA la página de la web como fondo**: de la web se toman solo
  los colores; la web sale como objeto dentro del mundo (`PortatilV3` en la frase 7, un móvil en la mano, una
  `PildoraV3` «danidemiguel.com»).
- **Personajes nuevos**: `PersonajeV3` de `lib.tsx` (dibujo plano y moderno, sin contorno negro, ropa en azules y
  blancos): `lucia` (sudadera azul, coleta), `marco` (camiseta blanca, pelo rizado), `profe` (gafas, chaqueta marino),
  `nora` (camiseta azul claro, pelo recogido). Gestos `brazo` (abajo, señalar, arriba, pensar, saludar), `cejas`
  (normal, duda, sorpresa, pena), `boca`, `lleva` (lápiz, móvil, carpeta). Puedes AÑADIR tipos o accesorios en el
  mismo estilo. NO uses los personajes antiguos (`Personaje`, la niña, la estudiante de cómic).
- **Colores**: paleta `V3` (blanco, azules claros de fondo, `V3.azul` de acento, `V3.tinta` para el texto;
  verde/naranja/rojo SOLO para «bien», «ojo» y «error»); letra Inter (`FUENTE_V3`); rótulos con `PasoV3` (1/2/3),
  `EtiquetaV3`, `PildoraV3`, `TarjetaV3`. Fondos luminosos (pared azul clarísimo, ventanales, cielo claro, suelo
  azul grisáceo). «Normalito»: sobrio, sombras suaves, animaciones suaves, sonidos suaves (`pop`, `tic`, `ding`,
  `whoosh` a volumen 0.4-0.6; sin `golpe`). NADA de neón, pizarra oscura, letras de cómic, `Pegatina`,
  `BocadilloComic` ni `Onomatopeya`.
- **Tono**: sin palabrotas y sin `#humor`. Coloquial pero sin pasarse (tuteo, frases cortas, «¿te lías con…?», «ojo»,
  «listo», «así de fácil»); sin gritos ni quejas enfadadas. Se puede hacer gracia suave con los personajes (el que se
  equivoca y dice «vale, borro»), sin burlas. En el guion quita `"humor"`, `"estabilidad"` y `"estilo"` y pon
  `"estilo_visual": "v3"`. Frase 1: problema + promesa + «guárdalo».
- **Más promoción de la web** (sin inventar funciones; ver «Lo que hace el modo diédrico» y «Conectado con la web»):
  `PildoraV3` «danidemiguel.com» en el gancho; la frase 7 es SIEMPRE la web (en diédrico, una función del modo
  diédrico útil para ese vídeo; en otros temas, la mesa de dibujo online y gratis…), con un personaje usándola en un
  `PortatilV3` o un móvil bien grande; `descripcion_tiktok` nombra danidemiguel.com en su segunda frase. Hashtags:
  `#diedrico` (si toca) `#dibujotecnico #PAU #selectividad #bachillerato`. El vídeo enseña a hacerlo a mano.
- **Mucho más diferentes entre sí**: cada vídeo cambia respecto a los DOS anteriores (mira «Temas ya hechos»): otro
  **escenario** (sala de estudio, aula, biblioteca, cafetería, parque, tren, examen, casa…), otra **pareja o reparto de
  personajes** (Lucía y Marco, Nora y la profe, Marco solo con el móvil, dos amigos por videollamada…), otra
  **dinámica** (uno enseña a otro, competición «a ver quién lo saca antes», el profe corrige, alguien lo cuenta por
  el móvil…), otro **soporte de la construcción** (pizarra, lámina en la mesa, cuaderno gigante, cristal de la
  ventana, pantalla del portátil) y otro diseño del título del segundo 0 y de los movimientos de cámara.
- **Domingos (dato curioso)**: también v3 y con personajes `PersonajeV3`, contado en tono tranquilo y sin palabrotas.
- En «Temas ya hechos» márcalos como `(guía v3, web)`, `(dato v3, historia pura)`… y anota escenario y personajes.
- `plano_paralelo_web` es SOLO el modelo visual (mismo tema que `plano_paralelo_humor`): **no se lanza nunca**.

## 🎯 ENFOQUE: DIÉDRICO + MODO DIÉDRICO DE LA WEB (desde el 16-dic-2026, pedido por Daniel) — sigue vigente con el estilo v3
El diédrico es lo que más preocupa en 2.º de Bachillerato, y danidemiguel.com tiene ahora un **modo diédrico** que lo
facilita mucho. El estilo v2, el humor, los 3 pasos y el nivel de la información siguen igual; cambia el tema:
- **De lunes a viernes, al menos 4 de cada 5 GUÍAS son de diédrico.** Mira los últimos temas hechos: solo toca otro tema
  de DT/PAU si los 4 vídeos de guía anteriores fueron de diédrico. Los domingos (dato curioso), cuando haya un dato
  verdadero que encaje, acércalo a la geometría descriptiva, sin repetir `monge_secreto_diedrico`.
- **Di «diédrico» claramente**: en la frase 1, en el título enorme del segundo 0, en `titulo` y en `descripcion_tiktok`
  (con `#diedrico` como primer hashtag).
- **Todas las GUÍAS de diédrico mencionan el modo diédrico** en la frase 7 (`"web": true`), en una frase corta y
  natural, nombrando la función que sirve para ESE vídeo. Cambia la frase y la función de un vídeo a otro. Ejemplos:
  «En danidemiguel punto com, el modo diédrico te saca las trazas solo. Gratis.» · «¿Te lías con las primas? El modo
  diédrico de danidemiguel punto com pone los nombres solo.» También en `descripcion_tiktok`, en pocas palabras.
- **Lo que hace el modo diédrico (dicho por Daniel; no añadas nada más)**: línea de tierra automática; trazas
  automáticas; nombra solo rectas y planos en sus proyecciones, distinguiendo lo que está por encima y por debajo de la
  línea de tierra; visibilidades. NO digas que resuelve o corrige ejercicios, ni que hace intersecciones,
  abatimientos, verdaderas magnitudes o 3D. Si el tema del vídeo no tiene función propia, di lo que sí ayuda
  (p. ej. «te pone la línea de tierra y los nombres para que practiques esto»).
- **El vídeo enseña a hacerlo a mano** (es lo que se pide en el examen); la web es para practicar y comprobar. No vendas
  la web en más de una frase: el truco de experto tiene que seguir estando (en la frase 6 o dentro de un paso).
- **En pantalla** (en v3: `PortatilV3` con `foco`, usado por un personaje; lo de abajo era para v2): `PortatilDiedrico` de `lib.tsx` (estilo v2) durante la frase 7, con `foco` en la función que se
  nombra (`lt|nombres|trazas|visibilidad`); tarda unos 3 s en completarse, así que aparece al empezar la frase. No uses
  el `PortatilLamina` antiguo en vídeos v2.
- **Temas de diédrico por hacer** (uno por vídeo; no repitas los de «Temas ya hechos»): notación y leer un punto por su
  cota y alejamiento (en qué cuadrante está), visibilidad de una recta (por qué cuadrantes pasa), posiciones de la recta
  (horizontal, frontal, de punta, vertical, de perfil), posiciones del plano y cómo reconocerlo por sus trazas, plano por
  dos rectas o tres puntos (unir trazas del mismo nombre), recta contenida en un plano, rectas notables del plano (máxima
  pendiente e inclinación), intersección recta-plano (plano auxiliar) y su visibilidad, paralelismo, perpendicularidad
  recta-plano, distancia punto-plano y entre planos paralelos, abatimientos, cambios de plano, giros, secciones planas
  de prisma o pirámide, representación de poliedros. Empieza por lo básico y sube de nivel; mismo aviso de siempre: si
  dudas de una construcción, elige otro tema.

## (ANULADA el 24-dic-2026 por «ESTILO V3» de arriba: nada de palabrotas, #humor ni estética v2) ESTILO V2 + HUMOR EN TODOS LOS VÍDEOS
Daniel cree que TikTok ya ve los vídeos como repetitivos por la estética (aunque la información cambie) y que el humor
funciona mejor. Desde ahora, en **todos** los vídeos (GUÍAS de lunes a viernes y dato curioso del domingo):
- **Estética v2** (`estilo: "v2"` en el DefVideo): pizarra oscura con cuadrícula (`V2.pizarra`), colores neón (`V2.lima`,
  `V2.rosa`, `V2.cian`, `V2.naranja`, `V2.violeta`), hojas de papel crema con cuadrícula pegadas con cinta, letras de
  cómic (`Comic`, `Bloque`, `Texto`), `Pegatina` (en vez de `Etiqueta`), `BocadilloComic` (con `grito` para chillar),
  `Onomatopeya` («¡ZAS!», «¡ÑAAA!», «¡2×1!»), protagonista `Personaje tipo="estudiante"` con `cejas` (`enfado`,
  `sorpresa`, `pena`), rotulador fluorescente bajo la línea clave, insignias 1/2/3 cuadradas y torcidas, final
  «GUÁRDALO» en pegatina lima + tarjeta de comentario. Con `estilo: "v2"` el marco ya pone los subtítulos y el cierre
  nuevos. **Modelo: `src/videos/pentagono_humor.tsx`** (cópialo en vez de `pau_dt_3_pasos.tsx`). No vuelvas a los
  colores pastel, a la niña (`nina`), a `Rotulo`/`Sans800` ni a las etiquetas redondeadas.
- Varía el escenario de un vídeo a otro (pizarra, mesa de estudio, examen, biblioteca de noche…) y los objetos de humor,
  pero con la paleta y las piezas v2. Daniel irá diciendo si se cambia más o se deja.
- **Humor en todos**, no solo en diédrico: la frase 1 empieza con un **gancho con palabrota**, en tono de queja o
  enfado, contra el tema (nunca contra personas): «¿Cómo coño se hace un pentágono sin transportador?», «¿Quién inventó
  el puto diédrico?», «¿Por qué cojones no me sale esta tangencia?». Luego 1-2 bromas más (una puede llevar otra
  palabrota suave: «joder»). Sin insultar a nadie, sin burlarse de quien suspende y sin palabrotas más fuertes.
  La broma no se come la explicación: los 3 pasos siguen siendo concretos y correctos (vale todo lo de «NIVEL DE LA
  INFORMACIÓN»).
- **Voz más enfadada en algunos momentos**: en el guion pon `"estabilidad": 0.3, "estilo": 0.6` (más expresiva) y usa
  signos de exclamación en las frases de queja. Añade también `"humor": true` y `"estilo_visual": "v2"`.
- **`descripcion_tiktok`**: el primer hashtag es siempre `#humor` (p. ej. `#humor #dibujotecnico #PAU #selectividad
  #bachillerato`), y sigue invitando a comentar.
- Reparto de temas: ver «ENFOQUE: DIÉDRICO» arriba (al menos 4 de cada 5 GUÍAS).
- En «Temas ya hechos» márcalos como `(guía humor v2, …)` o `(dato humor v2, …)`.

## Qué publicamos (desde diciembre 2026)
- **1 publicación al día.** De lunes a viernes: vídeo en formato **GUÍA** (abajo). **Sábados**: carrusel (lo hace el
  bot, sin vídeo). **Domingos**: vídeo de **dato curioso** (formato antiguo, ver «Formato dato curioso»).
- **Nunca repetir**: ni el mismo vídeo, ni el mismo tema, ni un título parecido a uno de «Temas ya hechos». TikTok
  reparte menos las cuentas que resuben contenido. Cada vídeo se lanza UNA sola vez.
- Por qué: los vídeos de curiosidades se quedaban en ~200 visitas; lo que hizo crecer la cuenta (miles de visitas)
  era contenido útil para estudiantes de Dibujo Técnico y PAU, que la gente guarda y comparte.
- **Confirmado (3-dic-2026)**: la primera GUÍA (`pau_dt_3_pasos`, preparar la PAU de DT en 3 pasos) se está
  viralizando (casi 5.000 visitas el primer día y subiendo), aunque en TikTok quedó cortada en el segundo 36.
  Sigue esta línea: problemas reales de estudiantes de DT/PAU, consejos prácticos, título-promesa claro y vídeos
  CORTOS (ver duración abajo). Busca temas igual de útiles, sin repetir el de ese vídeo.
- **Confirmado (5-dic-2026)**: las GUÍAS siguen funcionando (unas 18.000 y 22.000 visitas, +120 seguidores con
  `diedrico_3_pasos`), pero casi sin comentarios → todas las GUÍAS cierran pidiendo comentarios (frase 8).

## Formato GUÍA (el principal) — modelo: `src/videos/pau_dt_3_pasos.tsx`
Un problema real de un estudiante de Dibujo Técnico / PAU y su solución en 3 pasos concretos que se pueden aplicar hoy.
Temas: organizarse para el examen o la PAU, cómo estudiar DT, cómo entender diédrico/tangencias/normalización sin
memorizar, cómo leer un enunciado, cómo no perder puntos por limpieza o cotas, qué hacer la semana/el día antes,
cómo gestionar el tiempo en el examen, cómo practicar con exámenes de otros años, material imprescindible, errores
típicos de un tema concreto y cómo evitarlos…
- **Segundo 0**: título-promesa ENORME en pantalla (p. ej. «PAU DE DIBUJO TÉCNICO · prepárala en 3 pasos»,
  «DIÉDRICO · entiéndelo en 3 pasos»). Que quien pasa el dedo sepa en 1 s qué gana quedándose.
- **Guion (8 frases, 90-100 palabras como MÁXIMO, ≈ 38-42 s de voz)**. Ojo: Luca habla a unas 2,4 palabras/s;
  `pau_dt_3_pasos` tenía 127 palabras y duró 52 s de voz (56 s con el cierre), demasiado. Cuenta las palabras
  antes del push (`python3 -c "import json;print(sum(len(f.split()) for f in json.load(open('voz/guiones/<id>.json'))['frases']))"`)
  y recorta si pasa de 100. Frases cortas y directas; la idea clave de cada paso en los primeros segundos:
  1. Gancho con el problema + «guarda este vídeo» (en 2.ª persona: «Si tienes…», «Si te bloqueas con…»).
  2. El error típico / por qué falla lo que hace casi todo el mundo.
  3-6. «Paso uno / dos / tres: …» — acciones concretas, con verbo, que se puedan hacer hoy (puede haber una frase
     extra que desarrolle un paso).
  7. La web, SOLO si encaja de verdad con el problema (ver «Conectado con la web»); si no encaja, otro consejo.
  8. Cierre con «Guárdalo» + **llamada a comentar** (pedido por Daniel el 5-dic-2026: los vídeos tienen muchas visitas
     pero casi ningún comentario). Mezcla siempre las dos preguntas: qué paso le cuesta más (1, 2 o 3) y qué tema
     quiere para el próximo vídeo. P. ej. «Guárdalo y comenta: ¿qué paso te cuesta más? ¿Y qué tema quieres en el
     próximo vídeo?». No prometas regalos ni nada que no se vaya a cumplir.
- **Mundo**: un único escenario persistente (habitación de estudio, aula, biblioteca, mesa de examen…) con una zona
  por paso; la cámara viaja de una zona a otra; la estudiante (o el personaje que toque) va andando y señala.
- Cada paso tiene un **objeto que muestra el resultado** (calendario rellenándose, montón de exámenes, lámina con
  correcciones en rojo, lista que se tacha, cronómetro…) y una **insignia grande «1/2/3»** en el primer plano.
- Final: marcapáginas grande «GUÁRDALO» + bocadillo grande «COMENTA · ¿qué paso te cuesta más? 1 · 2 · 3» y un rótulo
  «¿y el próximo tema? dímelo» (modelo: `Final` en `src/videos/tiempo_examen_3_pasos.tsx`).
- En `descripcion_tiktok` invita también a comentar.
- Consejos honestos y generales: no inventes datos del examen (número de ejercicios, puntuaciones, fechas) porque
  cambian según la comunidad; di «mira los exámenes de tu comunidad».
- En el guion de voz: `"tipo": "guia"`.

## NIVEL DE LA INFORMACIÓN (pedido por Daniel el 8-dic-2026) — OBLIGATORIO en todas las GUÍAS
`limpieza_lamina_3_pasos` quedó flojo: «traza fino con lápiz duro» o «no borres las construcciones» son consejos que
cualquier estudiante de 2.º de Bachillerato ya conoce. Desde ahora cada GUÍA tiene que enseñar algo que el estudiante
NO sabía o no sabía hacer:
- **Prueba antes de escribir**: si un alumno de 2.º de Bachillerato que estudia DT diría «eso ya lo sé», el paso no
  vale. Cada paso dice el **cómo** (la construcción, la propiedad o la comprobación concreta), no solo el **qué**.
  Mal: «busca dónde está el centro». Bien: «el centro está en la bisectriz; dibuja una circunferencia cualquiera
  tangente a las dos rectas y lleva el punto con una homotecia desde el vértice».
- **Prioriza temas de contenido de DT** (una construcción o un tipo de ejercicio de PAU y cómo resolverlo) frente a
  hábitos de estudio genéricos. Organización, limpieza, material o tiempo de examen solo si aportan un método
  concreto que no sea de sentido común (y como mucho uno de cada cinco GUÍAS).
- **Al menos un «truco de experto»** por vídeo: una propiedad que ahorra trabajo, una comprobación rápida para saber
  si la solución está bien, o la trampa concreta en la que cae casi todo el mundo y POR QUÉ (frase 2: un error
  concreto de ese tema, no «memorizar sin entender» ni «estudiar el día antes»).
- Ejemplos del nivel buscado (todos correctos): trazas de una recta en diédrico (donde r' corta a la LT, sube
  perpendicular hasta r'' y ahí está la traza vertical); pentágono inscrito con el punto medio del radio; vistas
  en sistema europeo (la planta debajo del alzado y el perfil izquierdo a la DERECHA del alzado); tangencias por
  homotecia o por potencia; cómo comprobar una tangencia (radio perpendicular a la tangente, centros alineados con el
  punto de tangencia); escalas (cómo sacar la escala gráfica y no equivocarse con 1:50 frente a 50:1)…
- Gana densidad recortando paja, no superando las 100 palabras: gancho de una línea, sin frases de relleno («es muy
  importante», «mucha gente»…), y nombres técnicos exactos (bisectriz, homotecia, traza, línea de tierra, cota…).
- **Lo que se ve tiene que enseñar**: la construcción aparece en el mundo bien hecha y en el orden de la voz (arcos,
  puntos con letra, rectas auxiliares finas y la solución remarcada), para que el vídeo se pueda seguir sin sonido.
- **Solo contenido correcto**: si no estás seguro al 100 % de una construcción o de una regla, elige otra. Ante la
  duda entre un paso sencillo y uno avanzado pero dudoso, cambia de tema.

## (ANTIGUA, sustituida el 14-dic-2026 por «ESTILO V2 + HUMOR EN TODOS» de arriba) PRUEBA: GUÍAS de DIÉDRICO con humor
El diédrico es el tema más difícil de DT y a casi nadie le gusta: estos vídeos se «meten» con él a base de bromas,
pero lo siguen explicando de verdad. Es una prueba: se hacen algunos, se mira cómo funcionan y Daniel dirá si se
sigue, se cambia o se vuelve a lo de antes. Hasta que diga otra cosa:
- **Lunes, miércoles y viernes**: GUÍA de **diédrico con humor**. **Martes y jueves**: GUÍA normal como siempre
  (cualquier tema útil de DT/PAU, sin chistes forzados). Domingos y sábados, sin cambios.
- Mismo formato GUÍA (8 frases, 90-100 palabras como MÁXIMO, 3 pasos, título enorme, insignias 1/2/3, GUÁRDALO +
  COMENTA). La broma no puede comerse la explicación: cada paso sigue siendo una acción concreta y correcta.
- **1-2 bromas por vídeo**, cortas y dentro de las frases (sobre todo en el gancho, el error típico y alguna
  coletilla de un paso), del tipo quejarse del diédrico como de un enemigo común: «el diédrico: ese tema que te
  mira desde dos planos a la vez», «si la recta tiene dos proyecciones, tú tienes dos dolores de cabeza»… Sin
  insultar a nadie (ni profes ni alumnos), sin palabrotas y sin burlarse de quien suspende: la broma va contra el
  diédrico, y quien ve el vídeo está del lado de la estudiante.
- Visualmente, también gracioso: la estudiante pone caras (boca «o», sudor, se rasca la cabeza), la línea de tierra
  como un precipicio, proyecciones que «se escapan», una recta personificada con cara de malvada, un rótulo
  «DIÉDRICO 0 · TÚ 1» al acertar… Todo con las piezas de siempre (puedes añadir piezas nuevas a lib.tsx sin romper
  las existentes).
- Temas de diédrico (uno por vídeo, sin repetir `diedrico_3_pasos`, que ya explicó el folio doblado en L y el
  boceto): notación y cómo leer puntos (cota y alejamiento), trazas de una recta, pertenencia punto-recta-plano,
  trazas de un plano, intersección de planos, intersección recta-plano, paralelismo, perpendicularidad recta-plano,
  verdadera magnitud con abatimientos, cambios de plano, giros, distancias, secciones de cuerpos… Solo contenido
  correcto: si dudas de una construcción, elige otra.
- El título puede llevar el tono («DIÉDRICO · deja de odiarlo en 3 pasos», «LAS TRAZAS · sin llorar»).
- En el guion de voz añade `"humor": true`; en «Temas ya hechos» márcalo como `(guía humor, …)` para poder comparar
  luego cómo funcionan frente a las GUÍAS normales.

## Formato dato curioso (solo domingos)
Estilo (ver `src/videos/tales_piramide.tsx` y `src/videos/torre_eiffel.tsx`):
**un único mundo/paisaje a pantalla completa** que no desaparece; la cámara se mueve y hace zoom por él; los personajes
y objetos **se quedan** y actúan (andan, señalan, hablan con bocadillos); los dibujos aparecen **ya enteros** (nunca
trazados a mano); etiquetas tipo motion graphics con línea guía, contadores, tarjetas; todo **sincronizado con lo que
dice la voz**. Subtítulos de una línea arriba (automáticos). La tarjeta final con danidemiguel.com sale sola en todos.
También aquí, desde el segundo 0, un título grande con la pregunta-gancho.

## Contenido del dato curioso
- **Solo datos curiosos** con gancho («¿Sabías que…?»), contados como una historia con personajes y un lugar. Temas:
  geometría, dibujo técnico, arquitectura, ingeniería, diseño, historia de la ciencia. Si encaja, al final un guiño a
  un concepto de Dibujo Técnico (p. ej. «la idea del teorema de Tales»). Nada de tutoriales paso a paso.
- **Solo datos verdaderos y bien establecidos**; si dudas de una cifra, no la pongas («miles de planos» mejor que una
  cifra dudosa). Leyendas: «según cuentan».
- 8 frases, unas 90-110 palabras (≈ 35-40 s de voz).

## Tipos de final del dato curioso
- **Historia pura**: las 8 frases cuentan el dato; al final solo la tarjeta automática de danidemiguel.com.
- **Conectado con la web** (también vale para la frase 7 de las GUÍAS) (`"web": true` en el guion de voz): las frases 7 y 8 enlazan el dato con lo que se puede
  hacer en la web, de forma natural y concreta, p. ej. «¿Y tú sabrías trazar esos triángulos semejantes? En
  danidemiguel.com tienes una mesa de dibujo online con compás, escuadra y cartabón para practicarlo gratis».
  En la escena aparece `PortatilLamina` (de lib.tsx) dentro del mundo (un personaje lo usa) con la construcción del
  vídeo dibujada en su lámina. Di SOLO lo que la web tiene de verdad: mesa de dibujo técnico online y gratis; compás,
  escuadra y cartabón, perpendiculares, mediatrices, cotas y texto sobre tus láminas en PDF o imagen; ejercicios de
  geometría, diédrico y PAU (pestañas de homología, afinidad, inversión, tangencias de cónicas, ejercicios PAU); capas
  con lápiz 2H/H/HB; y el modo diédrico (funciones exactas en «ENFOQUE: DIÉDRICO»). No inventes funciones (nada de «corrige solo», «vídeos», «IA»…).

## Archivos de cada vídeo (id = `slug_con_guiones_bajos`)
1. `voz/guiones/<id>.json`:
   `{"titulo", "tipo": "dato", "descripcion_tiktok": "1 frase + 4-5 hashtags", "voz": "tPj27q4aRdkqwcZ2tKGY", "modelo": "eleven_multilingual_v2", "frases": [8 frases]}`
2. `remotion/src/videos/<id>.tsx` exportando `export const <id>: DefVideo = {...}` (tipo en `src/marco.tsx`):
   - `D`: segundo **de diseño** en que empieza cada frase + final (9 valores para 8 frases, p. ej.
     `[0, 3.2, 7.5, 12, 17, 21, 26, 29.5, 34]`). Anima todo en esos tiempos: el marco los estira a la voz real.
   - `camara(t)` → `{x, y, s}` con `tramos(t, [[seg, valor], ...])`; suelo `G = 1400` y
     `y = G - (1390 - 960) / s` deja el suelo abajo y espacio para los subtítulos. Zoom útil 0.8-1.5.
   - `Mundo`: SVG en coordenadas del mundo (ancho útil x ≈ -300…2700). Fondo con capas (cielo vía `fondo(t)`,
     edificios/dunas lejanos, suelo, **primer plano relleno**: nada de mitad inferior vacía), objetos, personajes,
     y al final los rótulos.
   - `sonidos`: `[segundo_diseño, "pop"|"whoosh"|"ding"|"golpe"|"tic"|"paso", volumen?]` en cada aparición/cambio;
     `pasos`: tramos en que alguien anda.
   - `destacar`: palabras que salen en amarillo en los subtítulos.
3. Añadir el import y el id a `remotion/src/videos/index.ts`.

## Piezas disponibles (`src/lib.tsx`)
- `Personaje` x, y (pies), tipo `tales|egipcio|ingeniero|obrero|nina|romano|maestro`, mira 1/-1, andando, brazo
  `abajo|señalar|arriba|baston`, boca `cerrada|hablando|sonrisa|o`, escala. Puedes añadir tipos nuevos en lib.tsx
  (mismo estilo: contorno #2b2233 de 4 px, colores planos) sin romper los existentes.
- `Etiqueta` x, y, texto, sub, desde, hasta, color, tam, hacia=[x,y] (línea guía).
- `tramos`, `useT()` (tiempo de diseño), `usePop(desde)` (rebote 0→1), `interpolate`/`spring` de Remotion.
- En los vídeos modelo hay piezas para copiar: Bocadillo, Contador, Palmera, Pirámide, Nube, Pájaro, Camello,
  Edificio, Árbol, Farola, Termómetro, Sol con cara, nieve, calor, planos que vuelan, tarjeta con barra.
- Mantén los rótulos por debajo de y_pantalla ≈ 520 (los subtítulos ocupan la franja superior).

## Comprobar
Antes del push, revisa que `D` tenga 9 valores, que el id coincida en los 3 sitios y que el import esté en `index.ts`.
No hace falta renderizar en local: si el render falla en GitHub, lee el log del paso «Renderizar vídeo», corrige y
relanza (la voz ya queda guardada en `remotion/public/voz/` y no se vuelve a gastar).

## Publicar
Commit y push a main; luego el flujo «Hacer vídeo (Remotion + ElevenLabs)» (`video-remotion.yml`, inputs
`video=<id>`, `modo=tiktok`): genera la voz de Luca (solo la primera vez), renderiza y lo manda a TikTok.

## Temas ya hechos (indica el formato/final; «(pendiente de publicar)» = escrito pero aún sin lanzar)
- tales_piramide · (historia pura) Tales mide la Gran Pirámide con la sombra de un bastón (triángulos semejantes)
- torre_eiffel · (historia pura) la Torre Eiffel crece en verano por la dilatación del hierro
- abejas_hexagono · (web) las abejas y el hexágono: solo 3 polígonos teselan y el hexágono gasta menos cera; Pappus y Hales; trazar el hexágono con compás (lado = radio)
- eratostenes_tierra · (historia pura) Eratóstenes mide la Tierra con la sombra de un palo en Alejandría y el pozo de Siena (ángulos entre paralelas, 1/50 de vuelta)
- panteon_roma · (historia pura) el Panteón de Roma: 43 m de diámetro = 43 m de alto, cabe una esfera; hormigón más ligero arriba (piedra pómez), casetones, óculo de 9 m por el que entra la lluvia; mayor cúpula de hormigón sin armar
- arco_gotico · (web) las catedrales góticas se trazaban a tamaño real en suelos de yeso; plantillas de cantero; arco apuntado = 2 arcos (radio = luz), empuja menos a los lados, arbotantes y vidrieras; trazarlo con compás
- pau_dt_3_pasos · (guía, web) cómo preparar Dibujo Técnico para la PAU en 3 pasos: exámenes de otros años y qué se repite, calendario con un bloque al día y ejercicio cronometrado, corregir y lista de fallos
- diedrico_3_pasos · (guía, web) cómo entender el diédrico en 3 pasos: folio doblado en L (pliegue = línea de tierra) y un lápiz con sus proyecciones r' y r'', boceto rápido en perspectiva antes de trazar, comprobar la solución con el folio
- tiempo_examen_3_pasos · (guía, web) cómo no quedarte sin tiempo en el examen de DT en 3 pasos: leer todo y empezar por lo que dominas, hora límite por ejercicio apuntada en una esquina, si te atascas pasar al siguiente y volver; minutos finales para repasar y remarcar
- monge_secreto_diedrico · (dato, web) Gaspard Monge en la escuela militar de Mézières resuelve los muros de una fortaleza dibujando (proyecciones sobre dos planos); se guardó como secreto militar y luego lo enseñó en París como geometría descriptiva; planta y alzado
- tangencias_3_pasos · (guía, web) cómo entender las tangencias en 3 pasos: dos reglas (radio perpendicular a la recta tangente; centros y punto de tangencia alineados), buscar el lugar del centro (bisectriz, mediatriz o paralela), marcar los puntos de tangencia y unir los arcos ahí sin escalones
- limpieza_lamina_3_pasos · (guía, web) cómo no perder puntos por limpieza en la lámina en 3 pasos: construcciones finas con lápiz duro y sin apretar (se borran sin surco), no borrar las construcciones (muestran el proceso), remarcar solo la solución al final con lápiz blando y un papel bajo la mano — Daniel: consejos demasiado simples, NO repetir este nivel
- trazas_recta_humor · (guía humor, sin web) las trazas de una recta en diédrico sin llorar: error típico (poner H donde r' corta la LT, eso es v'), paso 1 alargar r'' hasta la LT (h'') y perpendicular hasta r' (h'), paso 2 al revés para V (v' en la LT, v'' sobre r''), paso 3 comprobar que cada traza tiene una proyección en la LT; truco: r' paralela a la LT → no hay traza vertical
- vistas_europeo_3_pasos · (guía, sin web) las vistas de una pieza en sistema europeo en 3 pasos: error típico (perfil izquierdo a la izquierda; va a la DERECHA), paso 1 alzado = vista con más detalle y menos aristas ocultas, paso 2 planta debajo y perfil izquierdo a la derecha (miras desde la izquierda y la vista cae detrás de la pieza), paso 3 comprobar con líneas de referencia (misma anchura alzado-planta, misma altura alzado-perfil) y profundidad de planta a perfil con la recta a 45°
- punto_en_plano_humor · (guía humor, sin web) meter un punto en un plano en diédrico sin drama (pertenencia punto-plano con una horizontal del plano): error típico (A' sobre la traza horizontal, solo vale con cota cero), paso 1 h'' por A'' paralela a la LT y donde corta la traza vertical (v'') bajar a la LT (v'), paso 2 h' por v' paralela a la traza horizontal, paso 3 bajar de A'' hasta h' = A'; truco: todas las horizontales del plano tienen h' paralela a la traza horizontal
- brunelleschi_perspectiva · (dato, historia pura) Brunelleschi en Florencia pinta el baptisterio en una tabla con las líneas que se alejan juntándose en un punto, hace un agujero en ese punto y se mira por detrás con un espejo; al bajar el espejo, la pintura encaja con el edificio real; Alberti escribe las reglas (De pictura, 1435); punto de fuga y perspectiva cónica
- interseccion_planos_humor · (guía humor, sin web) intersección de dos planos en diédrico sin choques: error típico (unir directamente los dos cruces de trazas), paso 1 cruce de trazas horizontales = h' y h'' en la LT, paso 2 cruce de trazas verticales = v'' y v' en la LT, paso 3 unir h'-v' (r') y h''-v'' (r''); truco: trazas horizontales paralelas → r'' paralela a la LT (y r' paralela a ellas)
- pentagono_humor · (guía humor v2, sin web) primer vídeo del estilo v2: pentágono inscrito sin transportador: error típico (llevar el lado dando la vuelta entera, el error se acumula), paso 1 diámetros perpendiculares y M punto medio de un radio, paso 2 arco de centro M y radio MA que corta el diámetro en N, paso 3 AN = lado, llevarlo desde A dos veces a cada lado; truco: ON = lado del decágono; «¿sale torcido? repite el arco»
- verdadera_magnitud_humor · (guía humor v2, sin web) verdadera magnitud de un segmento en diédrico (escenario: biblioteca de noche): error típico (medir una proyección; si está inclinado sale más corta), paso 1 diferencia de cotas en el alzado, paso 2 perpendicular a A'B' por B' en la planta y llevar ahí esa diferencia, paso 3 unir con A' = longitud real; truco: el ángulo en A' es el ángulo con el plano horizontal; A'B' paralela a la LT → A''B'' ya está en verdadera magnitud
- visibilidad_recta_humor · (guía humor v2, web) visibilidad de una recta en diédrico y por qué cuadrantes pasa (escenario: andén de metro de noche, la recta es un tren): error típico (pintarla entera continua; solo se ve el primer cuadrante), paso 1 trazas V y H = 3 trozos, paso 2 un punto por trozo, P'' encima y P' debajo de la LT = primero, continua, paso 3 las dos arriba = segundo, las dos abajo = cuarto (al revés, tercero), a rayas; truco: pisa 3 cuadrantes como mucho; web: modo diédrico con foco en visibilidad
- posiciones_recta_humor · (guía humor v2, web) posiciones de la recta en diédrico (escenario: rueda de reconocimiento de comisaría, rectas sospechosas con cara, fichas policiales): error típico (r' paralela a la LT y llamarla horizontal: es frontal), paso 1 r'' paralela a la LT = horizontal, r' paralela = frontal, paso 2 r'' es un punto = de punta, r' es un punto = vertical, paso 3 las dos perpendiculares a la LT = de perfil (necesitas dos puntos); truco: en horizontal y frontal la otra proyección está en verdadera magnitud; web: modo diédrico con foco en nombres
- durero_elipse_huevo · (dato humor v2, historia pura) Durero (Underweysung der Messung, 1525, geometría para artistas) corta un cono con un plano y saca la curva con dos vistas, alzado y planta (más de 250 años antes que Monge); le sale más gorda por abajo, con forma de huevo; en realidad la sección es una elipse simétrica respecto a sus dos ejes; «tu elipse tiene perdón»
- plano_tres_puntos_humor · (guía humor v2, web) trazas del plano que pasa por tres puntos en diédrico (escenario: cafetería de noche, mesa coja de cuatro patas y taburete de tres que no cojea): error típico (unir los tres puntos: es un triángulo, «un nacho», no las trazas), paso 1 rectas AB y BC en las dos vistas, paso 2 donde r'' y s'' cortan la LT se baja perpendicular = H, donde r' y s' la cortan se sube = V, paso 3 H con H y V con V, nunca mezclar; truco: las dos trazas se cortan en la LT (o son las dos paralelas a ella); web: modo diédrico con foco en trazas
- posiciones_plano_humor · (guía humor v2, web) posiciones del plano en diédrico y cómo reconocerlo por sus trazas (escenario: plató del concurso «¿QUÉ PLANO SOY?», atril que suma aciertos, mesa con cara que «no toca el suelo»): error típico (buscar la traza horizontal del plano horizontal: no tiene, es paralelo al PH), paso 1 solo traza vertical paralela a la LT = horizontal, solo horizontal = frontal, paso 2 una traza perpendicular a la LT = proyectante, se apellida como su traza oblicua, paso 3 dos perpendiculares = de perfil, dos paralelas = paralelo a la LT, si no oblicuo; truco: en un proyectante todo cae sobre su traza oblicua (la planta de un triángulo es una raya); web: modo diédrico con foco en trazas
- maxima_pendiente_humor · (guía humor v2, web) la recta de máxima pendiente de un plano en diédrico (escenario: pista de esquí de noche, cartel «PISTA NEGRA: DIÉDRICO», bola de nieve que baja por la ladera y acaba en la cara de la estudiante): error típico (las dos proyecciones perpendiculares a las trazas: esa es la recta perpendicular al plano, no está en él), paso 1 r' perpendicular a la traza horizontal → h' sobre ella y v' en la LT, paso 2 v'' sobre la traza vertical encima de v' y h'' en la LT, paso 3 unir h''-v'' = r'' (no es perpendicular a nada); truco: es por donde rodaría una bola y su ángulo con el PH es el del plano; web: modo diédrico con foco en trazas
- plano_paralelo_humor · (guía humor v2, web) plano paralelo a otro que pasa por un punto en diédrico (escenario: autovía de noche con vallas publicitarias, carriles paralelos, coche que pasa a toda leche y señal «NUNCA SE CORTAN»; broma «nunca se cruzan, como tú y tu crush»): error típico (trazar las trazas por P'' y P': P no está en ellas y ni se cortan en la LT), paso 1 horizontal r por P (r'' paralela a la LT, r' paralela a α'), paso 2 r' corta la LT en v', subir a r'' = v'' y por ahí β'' paralela a α'', paso 3 donde β'' corta la LT, β' paralela a α'; truco: si las trazas son paralelas a la LT la horizontal no la corta → usar el perfil; web: modo diédrico con foco en nombres
- plano_paralelo_web · (MODELO v3, NO SE LANZA: mismo tema que plano_paralelo_humor) modelo del estilo v3 (escenario: sala de estudio luminosa con pizarra de marco azul; Lucía explica y Marco se equivoca y pregunta; portátil con el modo diédrico)
- planos_azules_cianotipia · (dato v3, web) por qué los planos de antes eran azules: copias a mano, cianotipia de John Herschel (1842, papel con sales de hierro que se vuelve azul con la luz), dibujo en papel transparente encima y al sol, las líneas tapan la luz y al lavarlo quedan blancas sobre azul; durante décadas se copiaron así plantas y alzados, de ahí «blueprint»; web: mesa de dibujo online (escenario: museo luminoso de arquitectura con cordones azules, caballete junto al ventanal y pared de planos; personajes: la profe de guía y Nora de visitante)
- interseccion_recta_plano · (guía v3, web) intersección recta-plano en diédrico con plano auxiliar de canto: error típico (tomar el cruce de r'' con α'' y el de r' con α': no están en la misma perpendicular a la LT), paso 1 plano de canto β por r (β'' sobre r'', β' perpendicular a la LT), paso 2 cruce de trazas del mismo nombre (h', v'') y unir v'-h' = i', paso 3 i' corta a r' en I' y subir a r'' = I''; truco: i'' coincide con r'' (β de canto), solo se dibuja la planta; web: modo diédrico con foco en trazas (escenario: vagón de tren de cercanías de día con el paisaje pasando, cartel de estación como título, cuaderno gigante de cuadrícula, hoja pegada al cristal y móvil grande; personajes: Nora y Marco, «a ver quién lo saca antes»)
- abatir_punto_diedrico · (guía v3, web) abatir un punto de un plano sobre el PH (charnela = traza horizontal α'): error típico (usar la cota como radio del giro: se queda corto), paso 1 perpendicular a α' por A' → M, paso 2 paralela a α' por A' y llevar la cota de A → MC = radio (hipotenusa), paso 3 centro M, girar hasta la perpendicular = (A); truco: (A) siempre más lejos de la charnela que A' (hipotenusa > cateto); web: modo diédrico con foco en trazas (escenario: aula de dibujo con ventanales con persianas, tableros al fondo, tablero de dibujo grande con paralex y lámina con cinta, corcho del truco y mesa de la profe con portátil; personajes: Lucía y la profe, «la profe corrige»)
- cuadrante_punto_diedrico · (guía v3, web) leer un punto en diédrico: cota, alejamiento y cuadrante: error típico (creer que debajo de la LT es negativo; en planta, debajo es delante), paso 1 cota = de P'' a la LT (arriba +), paso 2 alejamiento = de P' a la LT (abajo +), paso 3 signos → cuadrante (++ I, −− III, mezclados manda la cota: + II, − IV); truco: si P' y P'' coinciden, segundo bisector; web: modo diédrico con la LT automática, en un móvil (escenario: cocina de casa con nevera y hoja con imanes, hoja en los azulejos y pizarrita de la lista de la compra, mesa redonda; personajes NUEVOS: Hugo le enseña a su abuela, que pregunta y se equivoca)
- perpendicular_recta_plano · (guía v3, web) recta perpendicular a un plano por un punto en diédrico: error típico (hacerla perpendicular a la línea de tierra; es a las trazas), paso 1 por P'' r'' perpendicular a la traza vertical α'', paso 2 por P' r' perpendicular a la traza horizontal α' (cada proyección, a su traza), paso 3 el pie con un plano de canto por r (β'' = r'', β' perpendicular a la LT) e intersección (v'' y h' → i', I' sobre r', I'' sobre r''); truco: la de máxima pendiente solo es perpendicular en planta, la perpendicular al plano en las dos; web: modo diédrico con foco en nombres (escenario: parque de día con ciudad lejana, árboles, fuente y farolas, bloc de dibujo grande con espiral en un caballete, panel informativo del parque «¿Cuál es cuál?» y mesa de picnic con el portátil; personajes: Nora y Lucía, reto «¿te atreves?»: Nora explica, Lucía lo intenta, se equivoca y lo saca)
- cambio_plano_diedrico · (guía v3, web) cambio de plano vertical en diédrico: error típico (llevar el alejamiento; al cambiar el PV se conserva la cota), paso 1 nueva línea de tierra LT₁ (la planta no se mueve), paso 2 perpendicular a LT₁ por P', paso 3 llevar la cota desde LT₁ al otro lado = P₁''; truco: LT₁ paralela a r' → r queda frontal y r₁'' sale en verdadera magnitud; web: modo diédrico con foco en la LT automática (escenario: estudio de arquitectura luminoso con ventanales a la ciudad, maquetas blancas en peanas, planos enrollados; construcción en un rollo de papel colgado de una barra, truco en un tablero de pared con chinchetas, mesa con portátil; título en un cartel que se desenrolla; personajes: Marco le enseña a Hugo, que llega con la carpeta y quiere llevar el alejamiento)
