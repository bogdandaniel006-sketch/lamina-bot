# Resumen para escribir guiones (leer SOLO esto)

Todo lo necesario para escribir un guion nuevo sin leer el LEEME ni el motor. Guiones en `video/historias/AAAAMMDD_slug.json`.
Al crear un guion, **añade su línea al final de "Temas ya hechos"** en el mismo commit.

## Formato

```json
{
  "titulo": "…", "tipo": "dato|explicacion|imagina|historia",
  "descripcion_tiktok": "Una frase con gancho 📐 #dibujotecnico #geometria #2bachillerato #PAU",
  "voz": "es-ES-AlvaroNeural", "velocidad": "+6%",
  "reparto": {"lucia": {"color": "#ff6b6b", "pelo": "coleta", "pelo_color": "#4a2f20", "piel": "media"}},
  "escenas": [
    {"fondo": "plano", "narracion": "Frase que dice el narrador.", "destacar": ["palabra"],
     "camara": "zoom_in", "transicion": "flash",
     "actores": [{"id": "lucia", "x": 0.3, "cara": "pensativo", "mira": "derecha", "escala": 0.9}],
     "objetos": [{"tipo": "figura", "id": "c", "forma": "circulo", "color": "#4dabf7", "x": 0.5, "y": 0.52, "escala": 0.9}],
     "eventos": [{"quien": "c", "hace": "dibujar", "palabra": "Frase", "dur": 1.2},
                 {"hace": "texto", "texto": "¡OJO!", "x": 0.5, "y": 0.8, "palabra": "narrador"}]}
  ]
}
```

- `x`, `y` de 0 a 1 (centro 0.5). Mantener entre 0.15 y 0.85; con actor a un lado, objeto al otro (actor x≈0.25, objeto x≈0.65).
- Evento: `palabra` (debe estar tal cual en la narración de esa escena) o `t` (segundos) o `momento` (0-1 de la escena); `dur` en segundos o `"fin"`.
- Objeto sin `id` se llama tipo+índice (`compas0`). `"capa": "detras"`, `"flotar": true`, `"rot": 20` opcionales.
- `reparto` solo si hay personajes. El cierre con danidemiguel.com se añade solo: no mencionar la web.

## Vocabulario

- **Fondos:** aula, examen, habitacion, biblioteca, pasillo, calle, salon, escenario, magia, bokeh, bokeh_azul, bokeh_calido, plano, cuaderno, espacio, mesa, negro.
- **Cámara:** zoom_in, zoom_out, paneo_izq, paneo_der, enfoque (+ `"foco": "<id actor>"`), fijo. **Transición:** corte, flash.
- **Personaje:** color, pelo (corto, coleta, pincho, largo, melena, rizado, calvo, flequillo, moño, gorra), pelo_color, piel (clara, media, morena, oscura, rosada), ojos_color, gafas, bigote, altura. Actor: cara, mira (izquierda/derecha), brazos (p. ej. señalar), escala.
- **Caras:** neutral, feliz, muy_feliz, triste, sorpresa, asustado, enfadado, serio, guiño, agotado, dormido, pensativo.
- **Acciones de personaje:** saltar, sorpresa, temblar, llorar, agobiado, celebrar, reir, pensar, señalar, saludar, hablar, enfadarse, dormir, caer, andar/salir (`"a": x destino`), entrar, girar, mirar, cara (`"cara": …`).
- **Objetos:** compas, escuadra, cartabon, regla, lapiz (inclinada), goma, lamina (estilo "mal", inclinada), portatil, movil, pizarra (texto), pupitre, examen (nota, texto), reloj (velocidad), libros (cantidad), bombilla, cartel (texto, color), calendario (texto, mes), estrella, rayo, bocadillo (texto, cola), trofeo (texto), check, cruz, flecha (largo, color), alcantarilla (forma circulo/cuadrado), panal, persona.
- **Objetos de datos:** `figura` (forma: circulo, triangulo, cuadrado, pentagono, hexagono, reuleaux; color; `ancho_cte`), `tangencia` (dos circunferencias + tangente; `radios`), `contador` (desde, hasta, prefijo, sufijo, etiqueta, tam, miles), `barras` (datos: [{etiqueta, valor, decimales, sufijo, color}], alto), `cuadricula` (objeto, item, filas, columnas, ancho, alto, escala_item), `texto` (texto, tam, color; `\n` para varias líneas).
- **Acciones de objeto:** aparecer, desaparecer, contar, dibujar, girar, crecer (factor), brillar, temblar, flotar, romper, caer.
- **Efectos** (sin `quien`, con x/y): confeti, flash, sacudir, texto (`"texto": "¡PUM!"`, color), humo, destellos.

## Reglas

Español de España · gancho en la primera frase · 6-10 escenas · 90-140 palabras en total · 1-3 eventos por escena · solo datos
verdaderos y bien establecidos · alternar el tipo respecto al último guion.

**Comprobar** (sin renderizar): `python3 video/comprobar_guion.py video/historias/<archivo>.json` → debe decir "✓ Guion correcto".

## Temas ya hechos (tipo · archivo · tema)

- dato · dato_alcantarillas · por qué las alcantarillas son redondas, anchura constante, triángulo de Reuleaux
- dato · dato_panal · por qué las abejas usan hexágonos, teselaciones regulares
- explicacion · explica_tangencias · qué es una tangencia, radio perpendicular a la tangente
- historia · ejemplo_compas_roto · se rompen los compases antes de la PAU
- explicacion · 20261129_explica_tales_division · dividir un segmento en partes iguales con el teorema de Tales
- dato · 20261129_dato_aureo_pentagono · diagonal/lado del pentágono regular = número áureo, pentagrama
