# Terror: guía para la IA

Escribes un **guion JSON** (sin HTML ni código) y el motor lo convierte en una historia de terror **en primera persona**: se ve lo que
ve quien narra, con sus manos, su linterna o su celular. Casas, hospitales, bosques, puertas que se abren solas, presencias y sustos.
Todo se dibuja y se oye por programa: no hay fotos, modelos ni sonidos de otros. Historias, seres y textos siempre **propios**.

## Cómo trabajar

1. Escribe la narración primero, en frases cortas. Cada escena lleva **una** idea y dura de 2 a 5 segundos.
2. Escribe el guion, pégalo en la página (`terror/`) y corrige lo que diga la **Revisión automática**.
3. **Mira la hoja de contacto.** La revisión no ve si un plano se entiende.
4. Ponle voz: escenas, miradas, puertas y subtítulos **se ajustan solos a la voz**.
5. «Descargar MP4».

## Un guion completo

```json
{
  "titulo": "La que toca", "formato": "vertical", "ritmo": 60,
  "escenas": [
    { "nombre": "Gancho", "lugar": "casa", "luces": "apagadas", "lleva": "linterna", "miedo": 0.4,
      "dice": "Anoche tocaron a la puerta del baño. Vivo solo.",
      "yo": [{ "en": [0.75, 7], "mira": "puerta del bano" }, { "a": [0.75, 5.8], "modo": "lento", "mira": "puerta del bano" }],
      "pasa": [{ "que": "toca", "a": "puerta del bano", "t": "@tocaron" }] },
    { "nombre": "Abre", "miedo": 0.7, "dice": "Y se abrió despacio.", "despues": 0.6,
      "yo": [{ "t": 0, "mira": "puerta del bano" }],
      "pasa": [{ "que": "entreabre", "a": "puerta del bano", "t": "@abrió" }] },
    { "nombre": "Ella", "miedo": 1, "dura": 2,
      "pasa": [{ "que": "parpadea", "a": "linterna", "t": 0, "dur": 0.5 }, { "que": "susto", "quien": "mujer", "t": 0.9, "dur": 0.8 }] }
  ]
}
```

## Medidas

Todo va en **metros** y un punto es `[x, z]`: `x` crece a la derecha del plano y `z` hacia abajo. La altura es `y`. Quien narra mide 1,70.
`gira` va en grados: `0` mira hacia `z` positivo, `90` hacia `x` positivo, `180` hacia `z` negativo.
Los muebles se arriman solos a la pared más cercana y miran hacia el cuarto; los objetos chicos se apoyan solos en la mesa que tengan debajo.

## El guion

| Clave | Valores |
|---|---|
| `formato` | `vertical` o `9:16` (TikTok), `horizontal` o `16:9` (YouTube), `cuadrado` |
| `ritmo` | `60` cuadros por segundo (recomendado: caminar en primera persona a 30 marea), `30` o `24` |
| `escenas` | La historia, en orden. Cada una hereda de la anterior el lugar, la posición, la luz y lo que se lleva en la mano |
| `lugares` | Lugares propios, o uno incluido con cambios. Ver **Armar un lugar** |
| `seres` | Presencias con nombre: `{ "el": { "ser": "persona", "ropa": "#2c333b", "ojos": "huecos" } }` |
| `manos` | `{ "piel": "#b98a6a", "manga": "#2c333b" }` |
| `imagen` | `luz` (1; súbela a 1,2–1,5 si algo no se lee), `ambiente` (luz de relleno), `humo`, `grano`, `tono`, `hora` (la del celular) |
| `subtitulos` · `sonido` | `false` los quita |

### Una escena

| Clave | Valores |
|---|---|
| `lugar` | Uno incluido o uno tuyo |
| `dice` | La narración, o una lista `[{ "quien": "mama", "di": "¿Eres tú?" }]`. Sin narración, pon `dura` |
| `antes` · `despues` | Segundos callados antes y después de la voz. Úsalos: el miedo necesita silencio |
| `hora` | `noche`, `luna llena`, `sin luna`, `niebla`, `tormenta`, `atardecer`, `dia` (gris y con bruma), `despejado` (sol y cielo azul: sirve para el «antes» o para contrastar con la noche) |
| `luces` | `encendidas`, `apagadas` o por nombre: `{ "lampara": true, "tubo 1": false }` |
| `lleva` | `linterna`, `celular`, `vela`, `llave`, `nada` |
| `miedo` | 0 a 1: respiración, latido, pulso de la mano, bordes oscuros y tensión de fondo |
| `camara` | `ojos` (normal), `{ "tipo": "grabadora", "nocturna": true }` o `{ "tipo": "seguridad", "en": [7, 5], "mira": "silla", "rotulo": "CÁM 02" }`, o la cámara de cine: `{ "tipo": "cine", "de": [0, 1.75, 3.6], "a": [0.3, 1.7, -0.6], "mira": [0, 1.6, -6] }`. Va de `de` a `a` durante la escena, en `[x, altura, z]`, sin rótulos ni rayas; `miraA` mueve también la mirada y `lente` son los grados. Úsala para lo que el narrador no pudo ver: el lugar desde lejos, el pasado, el plano final |
| `corte` | `seco`, `negro`, `parpadeo` (abrir los ojos), `estatica`, `blanco` |
| `yo` | Lo que hace quien narra |
| `pasa` | Lo que pasa alrededor |
| `texto` | Un letrero en pantalla: `"3:07 a. m."` |

**Tiempos.** `t` va en segundos desde que empieza la escena, o atado a la voz: `"@puerta"` es cuando se dice «puerta», `"@puerta-0.3"` un poco
antes y `"@puerta.fin"` cuando se termina de decir.

### `yo`

Una lista de pasos: `[{ "en": [0.75, 6], "mira": "reloj" }, { "t": "@fondo", "a": "sala", "modo": "lento", "mira": "ventana" }]`

- `en` aparece ahí; `a` camina hasta ahí **esquivando muros y muebles** y abre las puertas del camino con la mano. Los dos aceptan un punto, un cuarto o una cosa.
- `mira`: una cosa, un ser, un punto `[x, altura, z]`, `celular`, `atras`, `arriba`, `abajo`. `rapido: true` voltea de golpe.
- `modo`: `lento`, `camina`, `rapido`, `corre`, `agachado`, `arrastra`. Los pasos suenan solos según el piso.
- `postura`: `pie`, `agachado`, `sentado`, `acostado`, `suelo`, `debajo` (de la cama).

### `pasa`

| `que` | Con | Qué hace |
|---|---|---|
| `abre` `entreabre` `cierra` `azota` `revienta` | `a` | Puertas, armarios, neveras |
| `enciende` `apaga` `parpadea` | `a` (una luz, `linterna`, o nada para todas) | Luces |
| `cae` `levita` `gira` `para` `tiembla` `mueve` `quita` `pon` | `a` | Cosas de la casa |
| `aparece` `desaparece` | `quien`, `en`, `pose`, `mira` | Un ser |
| `camina` `corre` `gatea` `arrastra` | `quien`, `a`, `vel` | El ser se mueve |
| `pose` `mira` `espasmo` | `quien` | Cambia de postura · mira algo (`yo`) · se sacude |
| `asoma` | `quien`, `en`, `lado` | Medio cuerpo tras una puerta o un muro |
| `susto` | `quien`, `dur` | La cara encima, con grito |
| `toca` `suena` `mensaje` | `a`, `veces` · `texto`, `hora` | Golpes en una puerta · un teléfono · un mensaje en el celular |
| `trueno` `temblor` `miedo` `negro` `vuelve` | `fuerza` | Relámpago · sacudida · sube el miedo · pantalla negra y vuelta |
| `sonido` | `nombre`, `lejos`, `pan` (-1 a 1) | `paso crujido portazo pestillo toques golpe impacto susto subida latido respira aliento susurro grito trueno telefono vibra piano raspon clic gota vidrio chispa estatica caida campana` |

## Presencias

`mujer` (pelo en la cara; en el susto se le ve), `nina`, `palido` (flaco, sin ojos, sonríe), `anciana`, `persona`, `encapuchado`, `sombra` (dos puntos de luz), `maniqui`.

Poses: `quieto camina corre arrastra gatea senala alcanza ladea llora sentado agachado acostado techo asoma cuelga`.

Se cambian con `ropa`, `pantalon`, `piel`, `pelo` (`corto`, `largo`, `cara`, `recogido`, `calvo`), `colorPelo`, `ojos` (`normal`, `negros`, `blancos`, `huecos`, `brillan`, `nada`),
`boca` (`cerrada`, `abierta`, `sonrisa`, `nada`), `flaco`, `escala`. Son personas o figuras humanas: nada de animales con cuerpo de persona.

## Lugares incluidos

Entre paréntesis, la esquina `[x, z]` y el tamaño de cada cuarto. Los nombres sirven en `mira`, `a`, `en` y `pasa`.

| Lugar | Cuartos | Cosas con nombre |
|---|---|---|
| `casa` | pasillo (0, 0; 1.5 × 8) · sala (1.5, 3.8; 4.8 × 4.2) · cocina (1.5, 0; 3.8 × 3.8) · cuarto (-4, 0; 4 × 4) · bano (-2.6, 4; 2.6 × 2.4) | puerta del cuarto, puerta del bano, puerta de la cocina, arco, puerta de la calle, ventana de la sala, ventana del cuarto, ventana de la cocina, cama, mesita, lampara, armario, cortina, alfombra, sofa, mesa del televisor, televisor, mecedora, estante, lampara de pie, mueble, estufa, nevera, mesa, silla, bombillo de la cocina, bombillo, banera, lavamanos, espejo, bombillo del bano, inodoro, cuadro, cuadro 2, reloj, cuadro de la sala |
| `edificio` | pasillo (0, 0; 2 × 16) · apartamento (2, 6; 4.4 × 4.6) · escaleras (-3.2, 12.6; 3.2 × 3.4) | 401, 402, 403, 404, 405, puerta de las escaleras, ventana, ventana del apartamento, tubo 1, tubo 2, tubo 3, letrero, sofa, mesa del televisor, televisor, telefono, cuadro, escalera |
| `hospital` | pasillo (0, 0; 2.8 × 18) · sala (2.8, 6; 5 × 5) · consultorio (-4, 2; 4 × 4) | puerta de la sala, puerta del consultorio, puerta del fondo, ventana, tubo 1, tubo 2, tubo 3, tubo de la sala, camilla, camilla con sabana, camilla 2, silla de ruedas, escritorio, telefono, letrero, manchas |
| `sotano` | sotano (0, 0; 8 × 6) · cuarto del fondo (8, 1.5; 3 × 3) | puerta, ventanuco, escalera, caldera, estante, caja 1, caja 2, caja 3, silla, bombillo, manchas, mecedora |
| `escuela` | pasillo (0, 0; 3 × 16) · salon (3, 4; 7 × 6) | puerta del salon, puerta de salida, puerta cerrada, ventana 1, ventana 2, casilleros, casilleros 2, tubo 1, tubo 2, tubo del salon, tablero, pupitre 1…, reloj |
| `bosque` | cabana (-2.4, -6.6; 4.8 × 4.4) | puerta, ventana, ventana de atras, cama, mesa, vela, silla, cruz |
| `carretera` | al aire libre | auto, farol, letrero |
| `cementerio` | capilla (-2.2, -16; 4.4 × 5.6) | puerta, farol, lapida 1 a lapida 26 |
| `casona` | hotel viejo al borde de un abismo: `salon` (-6, -8; 12 × 8), `vestibulo` (-2, 0; 4 × 5.5), `pasillo` (6, -3.2; 7.4 × 1.9), `cuarto siete` (8.6, -7.7; 4.6 × 4.5) y mirador hasta z = -13.5 | puerta principal, arco del salon, puerta del mirador, arco del pasillo, puerta del siete, arana, arana del vestibulo, piano, espejo, reloj, retrato, mecedora |
| `casona afuera` | la casona de frente (mira a z positivo), bosque y camino de [8, 22] a [8, -9]; detrás, desde z = -22, el barranco, el río y la cascada (se ven bien con cámara de cine desde z = -50 a -80) | casona, abismo, farol |

**Cambiar la casona:** en `lugares`, `{ "con gente": { "tipo": "casona afuera", "cosas": [{ "id": "casona", "encendidas": 11, "figuras": true }] } }` enciende once ventanas con siluetas, y `{ "id": "abismo", "agua": "#8f8160" }` ensucia el río (`hondo` es la profundidad en metros). `barranco`, `balaustrada`, `arana`, `piano` y `casona` también sirven como cosas en otros lugares.

**Muchas personas en una escena:** cada persona distinta tarda unos segundos en armarse la primera vez. Siete están bien; al exportar solo pasa una vez.

**Leyendas de sitios reales:** cuenta lo que se dice como dicho («cuentan que…»), separa lo comprobado de la leyenda, no nombres a particulares ni detalles muertes, y si el tema toca el suicidio termina con una línea de ayuda del lugar.

`vacio` no trae nada.

## Armar un lugar

Lo más barato es **cambiar uno incluido**:

```json
"lugares": { "mi casa": { "tipo": "casa", "quita": ["reloj"],
  "habitaciones": [{ "n": "otro pasillo", "x": 0, "z": -9, "w": 1.5, "d": 9, "piso": "tablas", "pared": "tapiz", "color": "#7c6a52" }],
  "puertas": [{ "id": "sexta puerta", "en": [0.75, 0], "color": "#33211a" }],
  "cosas": [{ "id": "cuadro nuevo", "que": "cuadro", "en": [1.5, -5.2], "semilla": 2 }] } }
```

- **Cuarto**: `n`, `x`, `z` (esquina), `w`, `d`, `alto`, `piso`, `pared`, `color`, `colorPiso`, `techo`, `friso: { "alto", "mat", "color" }`. Dos cuartos se tocan cuando comparten un borde.
- **Puerta y ventana**: `en` tiene que caer **sobre un muro**. Puerta: `w`, `material`, `color`, `vidrio`, `hoja: false` (un arco), `hacia: -1` (abre al otro lado).
- **Materiales**: `liso tapiz tablas veta concreto baldosa ladrillo tierra corteza metal tela techo alfombra pintura azulejo hojas papel asfalto`.
- **Afuera**: `terreno: { "piso", "color", "tam", "ondula" }`, `sendero: { "puntos", "w", "mat" }`, `bosque: { "n", "pinos" }`, `tejado`, `exterior`.

## Lista de cosas

`puerta ventana cortina cama cuna armario mesa mesita silla mecedora sofa estante alfombra nevera estufa "mueble cocina" banera lavamanos inodoro espejo cuadro reloj
telefono radio nota letrero manchas camilla "silla de ruedas" casilleros pupitre caja caldera escalera muneca arbol pino lapida cruz cerca banca auto`

**Dan luz**: `bombillo` (`cable`), `lampara`, `"lampara de pie"`, `tubo`, `vela`, `televisor`, `farol`, con `fuerza`, `color` y `apagado: true`. Hasta 6 luces a la vez: cuentan las más cercanas.

Opciones: todas aceptan `color`, `gira`, `y`; `nota` y `letrero`, `texto`; `cuadro` y `manchas`, `semilla`; `reloj`, `hora` (3.12 son las 3:07); `cama`, `bulto: true` (alguien bajo la cobija).

## Voz

`"voz": { "proveedor": "edge", "narrador": "en-US-BrianMultilingualNeural", "velocidad": 1.25 }` y el resto lo hace `voz.py`, igual que en los demás motores.
Escribe los números en letras si se leen («tres y siete», no «3:07»). En terror no aceleres más: las pausas van en `antes` y `despues`, no en la voz.

## Cómo se dirige el miedo

1. **Gancho en la primera frase**, con un dato imposible y verificable: «En mi casa hay cinco puertas. Anoche conté seis».
2. **Enseña lo normal antes de romperlo.** El público tiene que conocer el pasillo para notar qué sobra.
3. **La amenaza, primero en el borde del plano**: quieta y sin sonido. Que la vea el público antes que quien narra.
4. **Haz que aparezca mientras no se mira**: voltea a un cuadro o haz fallar la linterna, y al volver ya está.
5. **Un solo susto fuerte por minuto**, después de un silencio. Si todo grita, nada asusta.
6. **Sube el `miedo` por escalones** (0,3 → 0,5 → 0,7 → 1) y bájalo antes del giro final.
7. **El final cambia lo que se entendió** y deja una pregunta que el público pueda contestar en los comentarios.
8. **Luz**: la linterna debe alcanzar a leer el cuarto. Oscuro no es negro: si la hoja de contacto no se entiende en un celular, sube `imagen.luz`.

Se asusta con lo que se intuye: nada de sangre ni heridas a la vista. Tampoco autolesiones ni niños lastimados.

## Errores que ya pasaron

| Se ve | Arreglo |
|---|---|
| Un cuadro casi negro | La linterna apuntaba a una puerta pegada a la cara. Aléjate del muro (0,8 m o más) o sube `imagen.luz` |
| La figura se ve antes de que se nombre | Ponla con `aparece` atado a la palabra, y tapa el momento con `parpadea` de la linterna |
| Al mirar una cosa cercana, el plano queda vacío | Mira desde 2 m o más |
| El subtítulo tapa el celular | Espera a que termine de subir: `mira: "celular"` y `despues: 0.8` |
| Una puerta nueva no aparece | Su `en` no cae sobre un muro: lo dice la revisión |
| Cuatro exportaciones a la vez se quedan paradas | Saturan la tarjeta gráfica: tres como máximo |
