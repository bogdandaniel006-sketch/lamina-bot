# Guía para hacer un vídeo nuevo (leer SOLO esto)

Estilo que le gusta a Daniel (ver `src/videos/tales_piramide.tsx` y `src/videos/torre_eiffel.tsx` como modelo):
**un único mundo/paisaje a pantalla completa** que no desaparece; la cámara se mueve y hace zoom por él; los personajes
y objetos **se quedan** y actúan (andan, señalan, hablan con bocadillos); los dibujos aparecen **ya enteros** (nunca
trazados a mano); etiquetas tipo motion graphics con línea guía, contadores, tarjetas; todo **sincronizado con lo que
dice la voz**. Subtítulos de una línea arriba (automáticos). La tarjeta final con danidemiguel.com sale sola en todos.

## Contenido
- **Solo datos curiosos** con gancho («¿Sabías que…?»), contados como una historia con personajes y un lugar. Temas:
  geometría, dibujo técnico, arquitectura, ingeniería, diseño, historia de la ciencia. Si encaja, al final un guiño a
  un concepto de Dibujo Técnico (p. ej. «la idea del teorema de Tales»). Nada de tutoriales paso a paso.
- **Solo datos verdaderos y bien establecidos**; si dudas de una cifra, no la pongas («miles de planos» mejor que una
  cifra dudosa). Leyendas: «según cuentan».
- 8 frases, unas 90-110 palabras (≈ 35-40 s de voz).

## Dos tipos de final (cada día de vídeo: UNO de cada)
- **Historia pura**: las 8 frases cuentan el dato; al final solo la tarjeta automática de danidemiguel.com.
- **Conectado con la web** (`"web": true` en el guion de voz): las frases 7 y 8 enlazan el dato con lo que se puede
  hacer en la web, de forma natural y concreta, p. ej. «¿Y tú sabrías trazar esos triángulos semejantes? En
  danidemiguel.com tienes una mesa de dibujo online con compás, escuadra y cartabón para practicarlo gratis».
  En la escena aparece `PortatilLamina` (de lib.tsx) dentro del mundo (un personaje lo usa) con la construcción del
  vídeo dibujada en su lámina. Di SOLO lo que la web tiene de verdad: mesa de dibujo técnico online y gratis; compás,
  escuadra y cartabón, perpendiculares, mediatrices, cotas y texto sobre tus láminas en PDF o imagen; ejercicios de
  geometría, diédrico y PAU (pestañas de homología, afinidad, inversión, tangencias de cónicas, ejercicios PAU); capas
  con lápiz 2H/H/HB. No inventes funciones (nada de «corrige solo», «vídeos», «IA»…).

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

## Temas ya hechos (indica si el final es «historia pura» o «web»)
- tales_piramide · (historia pura) Tales mide la Gran Pirámide con la sombra de un bastón (triángulos semejantes)
- torre_eiffel · (historia pura) la Torre Eiffel crece en verano por la dilatación del hierro
- abejas_hexagono · (web) las abejas y el hexágono: solo 3 polígonos teselan y el hexágono gasta menos cera; Pappus y Hales; trazar el hexágono con compás (lado = radio)
- eratostenes_tierra · (historia pura) Eratóstenes mide la Tierra con la sombra de un palo en Alejandría y el pozo de Siena (ángulos entre paralelas, 1/50 de vuelta)
- panteon_roma · (historia pura) el Panteón de Roma: 43 m de diámetro = 43 m de alto, cabe una esfera; hormigón más ligero arriba (piedra pómez), casetones, óculo de 9 m por el que entra la lluvia; mayor cúpula de hormigón sin armar
- arco_gotico · (web) las catedrales góticas se trazaban a tamaño real en suelos de yeso; plantillas de cantero; arco apuntado = 2 arcos (radio = luz), empuja menos a los lados, arbotantes y vidrieras; trazarlo con compás
