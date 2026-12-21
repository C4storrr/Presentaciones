---
name: animar-videos
description: Crea animaciones y videos terminados (MP4 o página que lo descarga) para TikTok, Reels, Shorts y YouTube con cinco motores incluidos - pizarra animada, recortes de papel, maqueta isométrica 3D, personajes de bloques y 3D retro tipo PS1. Úsalo siempre que alguien pida una animación, un video corto, un video explicativo, una historia o un chiste animado, un guion animado, recrear o imitar la escena de un video, poner voz o subtítulos a una animación, o corregir un guion JSON de estos motores, aunque no nombre el motor ni el formato («hazme un video sobre…», «anima esto», «quiero un tiktok de…»). No es para editar video grabado, hacer diapositivas ni animar la interfaz de una web.
---

# Animar videos

Tú escribes un **guion JSON**; el motor dibuja, sincroniza, pone sonido y saca el video. No dibujes a mano en HTML, canvas ni Python: los motores ya resuelven poses, cámara, bocas, subtítulos, efectos y exportación, y una animación hecha de cero sale peor y no se puede corregir.

Lo que decide la calidad es que **mires lo que salió**. La revisión automática encuentra nombres mal escritos y tiempos imposibles, pero no sabe si un personaje tapa a otro o si el plano no se entiende.

## 1. Entender el pedido

Si falta algo, elige y dilo al entregar; pregunta solo si no hay tema. Por defecto: vertical 9:16, 30 a 45 segundos, en el idioma de quien pide, sin voz grabada (el ritmo se estima).

## 2. Elegir el motor

| Pedido | Motor |
|---|---|
| Explicar un tema, ciencia, matemáticas, «por qué…» | `pizarra` |
| Diálogo, humor, sátira, cuento con personajes planos de papel | `taller` |
| Ciudad, noticia con datos, proceso, recorrido, vista isométrica | `maqueta` |
| Historia rápida estilo videojuego de bloques, deportes, baile, memes | `bloques` |
| Aventura, terror, nostalgia, batallas, menús, planos de cine, interiores de auto | `retro3d` |

Si piden un estilo por el nombre de una serie o un juego, usa el motor cuya técnica se parezca, con personajes, nombres, textos y logotipos propios.

## 3. Leer antes de escribir

- `references/<motor>.md` **completo**: las claves cambian de un motor a otro (`dura`/`dur`, `mundo`/`fondo`, `giro`…) y mezclarlas es el error más común. Dentro del repositorio está en `<motor>/GUIA-IA.md`.
- Un ejemplo parecido de `assets/ejemplos/<motor>-*.json`. Copia su estructura, no su historia. Dentro del repositorio, los ejemplos están en `<motor>/ejemplo.js`.
- `references/direccion.md`: gancho, planos, luz, errores conocidos y cómo recrear un video de referencia.

## 4. Escribir

Primero decide en pocas líneas: el gancho, qué cambia en cada escena y el final. Después escribe `guion.json` en una carpeta nueva. Ata los tiempos a la voz (`"@palabra"`, `id.fin` o lo que use ese motor) en vez de segundos sueltos: cuando cambie la voz, todo seguirá en su sitio.

## 5. Revisar y mirar

```bash
python3 scripts/animar.py revisar retro3d carpeta/guion.json
```

Da los avisos, las hojas de contacto `hoja-N.jpg` y `texto-para-la-voz.txt`. Repite este ciclo:

1. Corrige hasta «sin problemas». Un aviso puede quedarse solo si es a propósito.
2. **Abre todas las hojas de contacto y mira cada cuadro.** ¿Se entiende sin leer? ¿Quién habla se ve y nadie lo tapa? ¿Los textos caben y no pisan caras ni subtítulos? ¿El primer cuadro sirve de miniatura? ¿Hay tres cuadros seguidos casi iguales? ¿Alguna escena abre vacía o es solo texto?
3. Lo dudoso, en grande: `python3 scripts/animar.py ver retro3d carpeta/guion.json --tiempos 3.2,7.5`.
4. Corrige y vuelve a mirar. Casi ningún guion queda bien a la primera: cuenta con dos o tres vueltas.

Si no puedes abrir imágenes, dilo: entregar sin haber mirado no es lo mismo que haber comprobado.

## 6. Entregar

```bash
python3 scripts/animar.py mp4  retro3d carpeta/guion.json     # el video
python3 scripts/animar.py html retro3d carpeta/guion.json     # página única: ver, cambiar, añadir voz y descargar el MP4
```

Con audio, añade `--voz voz.mp3` y `--musica tema.mp3` a cualquier orden, y vuelve a revisar: los tiempos cambian.

El MP4 puede tardar varios minutos sin tarjeta gráfica: ejecútalo en segundo plano, o usa `--tam 720`. Entrega el MP4, la página HTML y `guion.json`. Si el MP4 no sale, la página basta: se abre en Chrome o Edge con doble clic y tiene el botón «Descargar MP4».

En el mensaje final, en pocas líneas: qué cuenta el video, qué decidiste tú y qué no comprobaste (por ejemplo, el sonido, que no puedes oír).

## Voz

Si no hay grabación, entrega `texto-para-la-voz.txt` y explica: generar **un solo audio**, en ese orden y sin cambiar palabras, con cualquier IA de voz, y cargarlo con «Añadir voz» o devolvértelo.

## Si algo falla

- `python3 scripts/animar.py motores` dice qué navegador y qué ejemplos hay.
- Sin navegador: intenta instalar el que propone el programa. Si no hay red, entrega la página `html`, avisa de que no pudiste ver el resultado y pide una captura de «Escenas» y el texto de «Revisión automática».
- No modifiques los archivos de los motores para salir del paso: busca otra forma de contarlo con lo que hay.
