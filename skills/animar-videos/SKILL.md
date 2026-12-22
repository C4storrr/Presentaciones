---
name: animar-videos
description: Crea animaciones y videos terminados (MP4 o página que lo descarga) para TikTok, Reels, Shorts y YouTube con motores incluidos, en 3D por defecto - personajes de bloques, maqueta isométrica y 3D retro tipo PS1; también recortes de papel y pizarra si se piden. Úsalo siempre que alguien pida una animación, un video corto, un video explicativo, una historia o un chiste animado, un guion animado, recrear o imitar la escena de un video, poner voz o subtítulos a una animación, o corregir un guion JSON de estos motores, aunque no nombre el motor ni el formato («hazme un video sobre…», «anima esto», «quiero un tiktok de…»). No es para editar video grabado, hacer diapositivas ni animar la interfaz de una web.
---

# Animar videos

Escribes un **guion JSON**; el motor dibuja, sincroniza, pone sonido y saca el video. No dibujes a mano en HTML, canvas ni Python: sale peor y no se puede corregir. Lo que decide la calidad es que **mires los cuadros**: la revisión automática no sabe si alguien tapa a otro.

Si falta algo en el pedido, elige y dilo al entregar; pregunta solo si no hay tema. Por defecto: vertical, 30 a 45 segundos, en el idioma de quien pide, sin voz grabada.

## 1. Elegir el motor: 3D salvo que pidan otro

| Pedido | Motor |
|---|---|
| Lo normal: historias, explicaciones con personajes, humor, deportes, baile | `bloques` |
| Lugares, ciudades, noticias con datos, procesos, «cómo funciona…», vista isométrica | `maqueta` |
| Aventura, terror, nostalgia, batallas, menús de juego, planos de cine, interiores de auto, ambientes de noche (cuartos, tiendas, bodegones), clips cortos estilo PS1 (personas realistas como en los juegos de PS1 y PS2, animales, caballeros, navidad con nieve, «PULSA ⊗ PARA SALTAR», leyendas de redes) | `retro3d` |
| **Solo si piden** recortes de papel o estilo stop motion | `taller` |
| **Solo si piden** pizarra o dibujos con tiza | `pizarra` |

Si nombran una serie o un juego, usa el motor de técnica parecida, con personajes, textos y logotipos propios. Los personajes son personas: no hagas animales con cuerpo de persona (furros) salvo que lo pidan de forma explícita.

## 2. Leer lo justo

```bash
python3 scripts/animar.py guia bloques                    # lo esencial, con un guion completo de muestra
python3 scripts/animar.py guia bloques objetos efectos    # solo las secciones que vayas a usar
```

Con eso basta casi siempre. Las claves cambian de un motor a otro (`dura`/`dur`, `mundo`/`fondo`), así que no escribas de memoria. No abras la guía entera ni los ejemplos (`assets/ejemplos/`, o `<motor>/ejemplo.js` en el repositorio): algunos son muy largos y solo valen la pena si algo no te sale. `references/direccion.md`, para recrear la escena de un video o si los cuadros no convencen y no sabes por qué.

## 3. Escribir

Decide en pocas líneas el gancho, qué cambia en cada escena y el final. Escribe `guion.json` en una carpeta nueva, sin copiarlo en el chat.

- Los dos primeros segundos ya muestran algo raro, una pregunta o un problema; sin saludos.
- Una idea por escena, unas 2,5 palabras por segundo, algo nuevo cada 2 o 3 segundos, planos de distinto tamaño.
- Cada `dice`, una frase completa: la voz hace pausa al cambiar de escena.
- Ata los tiempos a la voz (`"@palabra"`, `id.fin`…): si la voz cambia, todo sigue en su sitio.
- En vertical cabe poco a lo ancho: junta a la gente. Textos arriba, subtítulos abajo, caras libres.
- Datos: solo los que te dieron o comprobaste, con la fuente en pantalla.

## 4. Revisar y mirar

```bash
python3 scripts/animar.py revisar bloques carpeta/guion.json
```

1. Abre las hojas de contacto que indica. ¿Se entiende sin sonido? ¿Nadie tapa a quien habla, ni los subtítulos una boca o una cifra? ¿Algo sale cortado, vacío o repetido? ¿El primer cuadro sirve de miniatura?
2. Apunta **todos** los fallos y corrígelos juntos con cambios puntuales; no reescribas el archivo entero.
3. Revisa otra vez: la hoja trae solo las escenas que cambiaron (`--todo` las muestra todas). Dos o tres vueltas es lo normal; para cuando no quede ningún fallo que se note.
4. Solo si un cuadro se ve dudoso en pequeño: `ver bloques carpeta/guion.json --tiempos 3.2,7.5`.

Si no puedes abrir imágenes, dilo al entregar.

## 5. Entregar

```bash
python3 scripts/animar.py mp4  bloques carpeta/guion.json    # el video
python3 scripts/animar.py html bloques carpeta/guion.json    # página única: ver, cambiar, añadir voz y descargar el MP4
```

Hazlo una sola vez, al final. Sin tarjeta gráfica tarda varios minutos: en segundo plano, o con `--tam 720`. Entrega el MP4, la página y `texto-para-la-voz.txt`. Si el MP4 no sale, basta la página: se abre en Chrome o Edge y tiene «Descargar MP4».

**Voz:** se genera **un solo audio** con ese texto, sin cambiar palabras, en cualquier IA de voz, y se carga con «Añadir voz» o te lo devuelven: `--voz voz.mp3` (y `--musica tema.mp3`) en cualquier orden. Con voz los tiempos cambian: revisa otra vez.

Mensaje final breve: qué cuenta, qué decidiste y qué no comprobaste (el sonido no lo oyes).

## Si algo falla

- `python3 scripts/animar.py motores` dice qué navegador y qué ejemplos hay.
- Sin navegador: intenta instalar el que propone el programa. Si no hay red, entrega la página, avisa de que no viste el resultado y pide una captura de «Escenas» y el texto de «Revisión automática».
- No modifiques los archivos de los motores: cuéntalo de otra forma.
