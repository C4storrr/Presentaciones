# Urbe 3D — guía para la IA

Videos sobre **ciudad, transporte, clima urbano y construcción**, con piezas hechas a la medida de **Bogotá**: TransMilenio, SITP, metro elevado, cerros, barrios de ladrillo y obra civil por fases.
Es la Maqueta 3D con otra escala: aquí todo va en **metros y km/h**. Escribes un guion JSON y sale un MP4.

## Cómo trabajar

1. Escribe el guion, pégalo en el cuadro «Guion» de `urbe/` y corrige hasta que la revisión diga «Sin problemas.».
2. Mira **todas** las miniaturas: la revisión no ve un edificio que tapa la toma.
3. Añade la voz (los tiempos se reajustan) y vuelve a mirar. Después, «Descargar MP4».

## Lo esencial

- `x`, `y` son siempre el **centro** de la pieza, en metros. El **norte es −y**: los cerros van al fondo, con `y` negativa. Una persona mide 1,7 m.
- Lo que tiene `x + y` grande queda delante y tapa. Delante de la vía pon un `parque` o nada; las torres, detrás.
- `corredores` hace la vía entera (carriles, estaciones, buses, carros, árboles, gente). `manzanas` la rodea de ciudad. `entorno` rellena hasta el horizonte.
- Las obras se arman **por fases** con `avance`, pegadas a las palabras de la voz.
- **Toda cifra va en pantalla con su fuente** (`"estilo": "fuente"`). Hay datos ya verificados en [`FUENTES.md`](FUENTES.md); los demás, búscalos. No inventes medidas ni resistencias.
- Tiempos: segundos de la escena o `"@palabra"`, `"@palabra.fin"`, `"@palabra#2"`, con `+` o `-`.

```json
{
  "titulo": "Un carril para mucha gente", "formato": "9:16",
  "mundos": { "caracas": {
    "corredores": [{ "id": "c", "eje": "x", "de": -110, "a": 110, "perfil": "troncal",
      "estaciones": [{ "en": 0, "letrero": "Calle 72", "vagones": 2 }] }],
    "manzanas": [{ "x": 0, "y": -48, "w": 170, "d": 40, "tipo": "ladrillo" }, { "x": 0, "y": 45, "w": 170, "d": 34, "tipo": "parque" }],
    "entorno": true } },
  "escenas": [
    { "nombre": "Dato", "mundo": "caracas", "dice": "En el tramo más cargado de TransMilenio pasan cuarenta y tres mil personas por hora.",
      "camara": { "plano": "cuadra", "giro": 28, "altura": 30, "a": { "ancho": 64 } },
      "textos": [{ "estilo": "numero", "a": 43000, "texto": "por hora y sentido", "desde": "@TransMilenio" },
                 { "estilo": "fuente", "texto": "Universidad Javeriana, tramo crítico" }] },
    { "nombre": "Sección", "mundo": "caracas", "dice": "Dos carriles son solo para el bus.",
      "camara": { "vista": "cenital", "giro": 90, "ancho": 60, "centro": [-60, 0] },
      "seccion": { "corredor": "c", "en": -60, "solo": ["bus"], "desde": "@carriles" } }
  ]
}
```

## Corredores

| Clave | Qué hace |
|---|---|
| `id`, `eje`, `en`, `de`, `a` | Nombre, `"x"` o `"y"`, posición del centro y extremos |
| `perfil` | `troncal`, `troncal simple`, `avenida`, `solo carros`, `corredor verde`, `calle`, `barrio`, `calle completa`, `peatonal`, o uno propio: `[["anden", 4], ["ciclorruta", 2.5], ["mixto", 6.5], ["bus", 7], ["separador", 3], …]` |
| `estaciones` | `[{ "en": 0, "letrero", "vagones": 2, "vagon": 36, "puente": true, "espera": 6, "rampa", "sinTecho": true, "gente": 14 }]`. `sinTecho` deja ver la plataforma y a la gente |
| `buses` | `{ "n", "cada", "vel", "piezas", "expresos", "espera", "fila": true }` o `false`. Paran solos en las estaciones; `fila` los pega como cuando el sistema se llena |
| `vehiculos` | `{ "n", "vel", "piezas": ["carro", "taxi"] }` o `false`; `"atasco": true` tranca la vía |
| `peatones`, `bicis`, `arboles`, `luces` | Número, densidad 0–1 o `false` |
| `sentido`, `cruces`, `flujo`, `colorCiclo`, `z` | Un solo sentido (1 o −1), pasos peatonales, etc. |

Franjas: `anden`, `ciclorruta`, `verde`, `mixto`, `bus`, `separador`, `bordillo`, `estacion`, `parqueo`, `agua`, `peatonal`.

- **Río o lago**: `{ "eje": "y", "en": 0, "de": -300, "a": 300, "perfil": [["agua", 60]], "vehiculos": false, "peatones": false, "arboles": false, "luces": false }` con `"suelo": "pasto"`. El puente es un actor que cruza en `x`, unos 30 m más largo que el río.
- **Puentes y viaductos en vertical**: `"vista": "peaton"`, `giro` 25–50, `altura` 4–12, `ancho` 1,4 veces el largo y la `z` del centro baja (cerca de la mitad del tablero): así la obra queda contra el cielo y por encima del subtítulo. Cables en `"color": "#c4201f"`; los amarillos se pierden.
- **Calle con gente** (ciclovía): separador de 1,2 m para que no tenga árboles en medio, y personas y bicis en `mundo.flota`, una fila por carril.

Para otra ruta (un tren, un bus por el viaducto): un actor con `"ruta": [[x, y, z], …]`, o `mundo.flota`: `[{ "eje", "en", "de", "a", "z", "vel", "n", "sentido", "paradas": [{ "en", "espera" }], "piezas" }]`.

## Manzanas y entorno

- `manzanas`: `x, y, w, d, tipo` (`barrio`, `ladrillo`, `conjunto`, `centro`, `oficinas`, `parque`, `plaza`, `industria`, `lote`, `colonial`, `ladera`, `comercio`, `bloques`), `pisos`, `densidad`, `semilla`, `color`, `frente` (`"-y"`: una sola hilera mirando al norte; sirve en `colonial` y `comercio`). En `barrio` las casas salen mezcladas, con esquineras en las puntas y postes con cables; `estilo` (uno o una lista) limita las casas a esos estilos y `cables: false` quita los postes.
- `entorno`: `true`, un tipo (`mixto`, `barrio`, `centro`, `conjuntos`) o `{ "tipo", "radio", "semilla", "altos" }`. Del lado de la cámara solo pone casas bajas; `"altos": true` lo quita. `"verde": false`: ciudad sin parques ni árboles.
- `suelo`: `cemento` (por defecto), `pasto`, `tierra`, `papel` (fondo liso para explicar una pieza)…

## Piezas de ciudad

- **Vehículos**: `articulado` (18 m), `biarticulado` (27 m), `bus sitp`, `alimentador`, `metro` (134 m), `metro corto`, `carro`, `campero`, `taxi`, `moto`, `bici`, `volqueta`, `mezcladora`, `excavadora` (`brazo`), `compactador`, `piloteadora`.
- **Gente**: `peaton`, `obrero` (casco y chaleco). `peaton` acepta `sombrero: true` (vueltiao), `bigote`, `microfono` y `peinado: "alto"`.
- **Vecinos y ruido**: `parlante`, `ondas` (el sonido que sale), `foco`, `alcoba`, `cama alcoba` (`dormida`), `sofa`. Para ver a la gente de cerca en su cuadra: una sola fila de casas atrás (`y: -17.5`), `"vista": "peaton"`, `giro` 6, `altura` 5 y `ancho` de 3 a 9.
- **Calle**: `estacion brt`, `totem`, `puente peatonal`, `luminaria`, `semaforo bogota`, `paradero`, `valla obra`, `urapan`, `sendero`.
- **Casas de barrio** (`casa barrio`): ladrillo o pañete, voladizo desde el segundo piso, costados en bloque y terraza. `estilo`:
  - `calados`: ladrillo rojo, franjas verdes o blancas, rejas blancas y calados en la terraza. `angosta`: ladrillo oscuro con marcos crema y portón verde.
  - `balcon`: crema, balcón a media fachada, pilastras a rayas y último piso retirado (4 pisos). `zocalo`: crema con franjas terracota, zócalo rojo y rejas de sol.
  - `pintada`: pañete de color con portón dorado. `sin terminar`: bloque a la vista y columnas esperando otro piso.
  - Para ajustar: `pisos`, `w`, `d`, `color`, `acento` (franjas), `esquina` (`"x"` o `"-x"`: segunda fachada), `voladizo` (m), `terraza` (`calado`, `cerrada`, `plana`, `esperas`), `calado` (`marcos`, `rombo`, `onda`), `porton` (`blanco`, `verde`, `negro`, `dorado`, `rombo`, `cortina`, `gris`, `cafe`), `reja` (`barras`, `rombos`, `flor`, `sol`, `corrediza`), `escalera: true` (entrada cubierta), `letrero` (`""` = sin local), `tanque: false`.
  - Ejemplo: `{ "pieza": "casa barrio", "w": 9, "d": 10, "pisos": 2, "estilo": "calados", "acento": "#3f9a6b", "terraza": "cerrada", "porton": "blanco" }`. Las fachadas se aprecian con `altura` de 9 a 16; desde más arriba solo se ven terrazas.
- **Calle de barrio**: `poste luz` (`vano` = metros hasta el siguiente poste, tiende los cables; `casas` 1 o −1 = lado de las acometidas; `transformador: true`), `sardinel pintado` (`w`, `color`).
- **Edificios**: `edificio ladrillo`, `torre ladrillo`, `torre conjunto`, `oficinas`, `torre vidrio`, `torre colpatria`, `torre bacata`.
- **Paisaje**: `loma de casas` (`w`, `d`, `alto`, `casas`: barrio en la montaña, para el fondo), `arbol viejo` (`alto`), `cerros` (`w`, `alto`, `monserrate`, `cumbre`, `iglesia`).
- **`mapa bogota`** (esquemático, no a escala; va en las `piezas` del mundo, no en `actores`): `solo` (lista de troncales), `metro`, `cerros`. Señala puntos con `"en": "mapa:portal norte"` y dibuja un trazo con `"ruta": "mapa:caracas"` (`caracas`, `tunal`, `norte`, `suba`, `calle 80`, `nqs`, `americas`, `calle 26`, `carrera 10`, `avenida 68`, `metro`).

## Lugares de Bogotá

| Lugar | Cómo se arma |
|---|---|
| **La Candelaria** | Calle que sube hacia +x: `calle empinada` (`w`, `d`, `sube` en metros, `suelo`) y dos `manzanas` `colonial` con el mismo `w` y `sube`; la del sur con `"frente": "-y"`. Sueltas: `casa colonial` (`pisos`, `color`, `zocalo`, `madera`, `balcon`, `letrero`, `frente`), `plazoleta` (`suelo`: `empedrado` o `ladrillo`), `fuente colonial`, `terreno inclinado` |
| **TransMiCable** | En el mundo: `"transmicable": [{ "de": -150, "a": 150, "en": 2, "alto": 21, "pilonas": 4 }]`. Pone pilonas, cables y cabinas que van y vuelven. También `eje`, `sube` (lo que trepa), `cada` (metros entre cabinas), `vel`, `estaciones: [{ "en": -80, "letrero": "…" }]`. Las cabinas van 4,7 m debajo del cable. Sueltas: `pilona`, `cabina transmicable`, `estacion transmicable` |
| **Barrio de ladera** | Manzana `ladera` con `sube`: terrazas que suben hacia el fondo, casas de bloque con techo de zinc y escaleras de colores. Detrás, `loma de casas`. Sueltas: `casa ladera` (`pintada`), `terraza`, `escalera ladera` |
| **Plaza de mercado** | `nave mercado` (`w`, `d`) y `puesto mercado` a los lados: `"giro": 90` a la derecha y `-90` a la izquierda; `vende: "flores"` y `letrero` |
| **Iglesia colonial** (San Bernardino, Chorro de Quevedo) | `iglesia colonial` (`muros: false`, `reja: false`) con `plazoleta`, `arbol viejo` y `palomas` delante. La puerta mira a +y |
| **Comercio popular** | Manzana `comercio` con `puesto ambulante` (`vende`: `frutas`, `dulces`, `jugos`), `sombrilla`, `polisombra`, `no pase`, `palomas`. Suelto: `edificio comercio` (`letrero`, `fondo`) |
| **Avenida con conjuntos** | Manzana `bloques` (edificios de seis pisos con techo rojo), `cruce amarillo` en la esquina, `torre balcones`, `matera` |
| **Puente peatonal metálico** | `puente metalico` (`w` = luz, `rampas` 0–2, `pasamanos` de otro color, `cubierta: false`). Cruza a lo largo de x: va sobre un corredor con `eje: "y"` |
| **Parque de barrio** | `parque infantil`, `cancha barrio`, `baranda verde`, sobre una `losa manzana` con `"verde": true` |

- **Calle vista a lo largo**: `"vista": "peaton"`, `giro` −84, `altura` 5, `ancho` 17. Al fondo, `cerros` con `"giro": 90` y `x` 330.
- **La altura**: en una calle que sube, el piso en `x` está en `sube × (x / w + 0,5)`. Suma eso a la `z` de la gente y del centro de la cámara.
- **Sol**: el `giro` se cuenta desde la primera cámara de la escena. Si la escena empieza mirando a lo largo de la calle (giro −84) y luego muestra una fachada, usa `"giro": 150`.
- **Cerros y lomas nítidos**: `"bruma": 0.12` en la escena. Con el valor normal, lo que está lejos se vuelve azul.
- **Dentro de la nave del mercado**: `"vista": "peaton"` y `altura` de 5 a 15; desde más arriba el techo tapa la toma.

Las piezas de la maqueta (`arbol`, `flecha`, `tarjeta`…) también sirven, con sus tamaños en metros.

## Construcción por fases

```json
{ "id": "casa", "pieza": "obra", "sistema": "confinada", "pisos": 2,
  "avance": [[0, "cimientos"], ["@muro", "murosN"], ["@columna", "todo"]] }
```

`avance` es una lista `[tiempo, fase]`: en ese momento la obra **ya llegó** a esa fase, y entre dos marcas se construye de forma pareja. Valen el nombre, un número, `"nada"` y `"todo"`.
`fase` la deja quieta en un punto; `oculta` quita fases; `resalta` ilumina las que nombras. Donde dice N va el piso o el tramo (`muros1`, `losa2`).

| Pieza | Claves | Fases |
|---|---|---|
| `obra` | `sistema`: `porticos`, `confinada`, `industrializado`, `acero`, `guadua`, `tapia`, `prefabricado`; `pisos`, `w`, `d`, `luz`, `hp`, `cimiento: "losa"`, `esperas: true` | `cimientos`, `aisladores`, `columnasN`, `vigasN`, `losaN`, `murosN`, `aceroN`, `formaletaN`, `riostrasN`, `fachadaN`, `cubierta` |
| `puente` | `tipo`: `vigas`, `atirantado`, `voladizos`, `arco`; `vanos`, `torre`, `canto` | `cimientos`, `pilas`, `capiteles`, `vigasN`, `tableroN`, `torre`, `tirantesN`, `dovelasN`, `arcoN`, `pendolones`, `asfalto` |
| `viaducto metro` | `w`, `luz` | `pilas`, `capiteles`, `vanoN`, `vias` |
| `estratos` | `capas`: `[["arcilla blanda", 30, "#6b7a62"], …]` (nombre, espesor, color) de arriba abajo | el nombre de cada capa |
| `pilotes` | `n`, `sup`, `alto`, `radio` | `pilotesN`, `dado` |
| `pavimento` | `tipo`: `flexible`, `rigido`, `articulado`; `capas`, `escalon` | una por capa |
| `hueco en corte` | `w`, `d` | la calle cortada por dentro; en orden: `asfalto` (sana), `grieta`, `agua`, `humedad1`–`5`, `vacio1`–`8`, `hundido`, `charco`, `parche`, `limpio`, `linea`, `corte1`–`6`, `fondo`, `capa1`–`3`, `tapa`, `sello` |
| `bache` | `w`, `d` | visto desde la calle: `hueco1`, `parche1`, `hueco2`, `parche2`, `hueco3` |
| `techo verde` | | `impermeabilizante`, `drenaje`, `sustrato`, `plantas` |

En `hueco en corte` cada estado reemplaza al anterior. La cara cortada mira a `+y` (en `y` = `d`/2) y la superficie queda en `z` 2,5: ahí van los carros, la gente y, detrás, `superficie` con casas en `"z": 2.5`. `avance` puede empezar en cualquier estado.

Sin fases: `detalle columna` (`separacion` de estribos, `descubre`), `muro contencion` (`tipo`: `voladizo`, `gravedad`, `tierra armada`, `anclado`, `gaviones`), `tunel`, `tuneladora`, `viga lanzadora`, `estacion metro`, `grua torre` (`gira`, `pluma`, `carro`, `cuelga`), `andamio`.

**El suelo que se hunde** (`piezas-suelo.js`; esquemas exagerados, escríbelo en pantalla). Tiempos propios: `"baja": { "desde": "@aplasta", "dur": 1.7, "m": 4, "ya": 0 }`, donde `m` son los metros que baja y `ya` lo que había bajado antes de la escena.

| Pieza | Claves |
|---|---|
| `suelo blando` | corte con arena, arcilla con gotas de agua y la superficie encima. `arena`, `arcilla`, `relleno` (espesores), `gotas`, `pasto`, `baja`; `pozo` (posición en `x`) y `agua` `{desde, dur}` sacan las gotas por el tubo (`"ya": 1`: ya sin agua); `encima`: piezas que bajan con el suelo, y con `"cae": 1` llegan una a una según `cae` `{desde, cada}`; `firme`: edificio sobre pilotes, que no baja; `nivel`: línea roja del nivel original, con los postes a esa distancia del centro |
| `entrada` | fachada fija con puerta y andén que baja y deja ver el cimiento. `baja`, `regla` (regla de 30 cm en esa `x`), `escalones` `{desde, n, cada}`, `nivel: false` quita la línea |
| `tubo roto` | edificio firme a la izquierda, calle que `baja` a la derecha; el tubo se parte y sale agua |
| `muro agrietado` | pared con ventana y `grieta` `{desde, dur}` |

En vertical, `suelo blando` con `w` 44, `arena` 7: `{ "ancho": 48, "giro": 8, "altura": 8, "centro": [0, 4, 17] }`. `entrada` y `tubo roto` van con `"z"` de 1,4 a 2,2: por debajo de 0 el piso del mundo los tapa. Añade `"sol": { "giro": 50, "alto": 0.95 }`.

**El agua de la lluvia** (`piezas-agua.js`; esquemas, dilo en pantalla). Mismos tiempos `{desde, dur, m, ya}`.

| Pieza | Claves |
|---|---|
| `barrio bajo el rio` | casas a la izquierda (`encima`, con `x` de −19 a −4), jarillón en medio y río a la derecha. `nivel` (línea punteada a la altura del río; acepta `{desde, dur}`), `bomba` `{desde}` (caseta y tubo por encima del jarillón), `agua` (el barrio se inunda `m` metros) |
| `sumidero` | calle cortada: el agua entra por la rejilla, cae y sigue por el tubo. `encima` (casas, con `"alza": 0.2`), `tapado` `{desde, dur}` (la basura cierra la rejilla), `agua` (la calle se llena y la basura flota) |
| `lluvia en el suelo` | `"tipo": "pasto"` absorbe; `"pavimento"` escurre. Van juntas en un `divide` |
| `humedal que se llena` | cuadrícula `n` × `n` de agua; `llena` `{desde, dur}` deja caer casas hasta que `quedan` tantas casillas |

Con `clima: "lluvia"` usa `"hora": "nublado"`: con cielo azul la lluvia no se cree.

**De dónde sale el agua** (`piezas-paramo.js`; esquemas, dilo en pantalla). Tiempos `{desde, dur, m, ya}`; para algo ya hecho al empezar: `{"desde": -9, "dur": 1}`.

| Pieza | Claves |
|---|---|
| `paramo` | lomas con laguna, `n` frailejones y `nubes`; `bajas: true` las baja hasta las plantas, como niebla. En vertical, `"d": 60` |
| `frailejon` | uno de cerca: `alto`, `flores`, `gotas` (se forman, resbalan y caen), `crece` `{desde, dur}` |
| `hoja con gota` | hoja con pelos y una gota que resbala y cae (`cae`) |
| `cordillera en corte` | Bogotá a la izquierda, La Calera en medio, páramo y Llanos a la derecha. `rio` `{desde, hasta}` baja a los Llanos; `presa`, `embalse` (`m`: 5), `tunel` se arman; `fluye` lleva el agua por el túnel. Con `"ya": 1` el agua ya viene corriendo |
| `embalse` | cortado de frente, con presa y `regla`; `nivel` va de `ya` a `m` (1 = lleno) y deja ver el barro seco |
| `tunel con agua` | por dentro, con el agua hacia la izquierda: `vel`, `r` |
| `ducha` | rincón de baño; `cierra` `{desde}` gira la llave y el agua para |
| `vasos` | `n` vasos; `llena` `{desde, cada, n}` sirve los primeros: para «siete de cada diez» |

**Un edificio que se arma solo** (`piezas-montana.js`): `edificio montaña`, 80 casas que pasan de un lote a una torre y de ahí a una ladera con garaje. Ocupa 58 × 60 m y el lote queda delante, de `y` 44 a 204. Cada clave acepta `true` (ya está hecho) o `{desde, dur}` (se arma en la escena).

| Clave | Qué hace |
|---|---|
| `modo` | `lote`, `torre` o `monte`: cómo empieza |
| `brota`, `apila`, `escalona` | nacen las casas; vuelan del lote a la torre; la torre se corre en escalones |
| `carros`, `patio`, `materas` | 480 carros caen en los patios; tablas y prado en cada techo; jardineras en el borde. `secas` las deja sin agua |
| `garaje`, `ascensor` | placas de colores y carros que entran; cabina inclinada con una persona (`persona`) |
| `tanque`, `llueve`, `nubes`, `riega` | la lluvia llena el tanque y después reverdece las materas |
| `laminas`, `huecos`, `humo` | fachada de atrás, perforaciones que dibujan una montaña, humo que sale en `sale` |
| `vecino`, `abiertas` | almuerzo servido en el patio de `y` 10–15, `z` 9; ventanales sin vidrio |

`llano con ciudad`: alrededores planos con árboles, bloques lejanos y nubes; `claro: true` despeja el costado y la parte de atrás.

**Un edificio de arriba hacia abajo** (`piezas-ugi.js`): `edificio ugi`, el de la carrera 13 con calle 40 en Bogotá. Mide 28 × 18,6 m y 69 m de alto; el lote, 34 × 28. Las claves aceptan `true` o `{desde, dur}`.

| Clave | Qué hace |
|---|---|
| `lote`, `demuele`, `lindero` | casa vieja y bomba de gasolina; se vienen abajo; borde amarillo del lote |
| `parqueadero`, `columnas` | carros en el piso y columnas que les caen encima; `columnas.hasta` las saca y los carros se recuperan |
| `pilas`, `concreto` | corte de 28 m con seis pilotes cavados a mano, que luego se llenan. Va sola, en un mundo con `"suelo": "tierra"`; la calle queda en `z` 30 |
| `nucleo` | el tronco sube con su molde y trabajadores; `ya` y `a` van de 0 a 1 para repartirlo en varias escenas; `"molde": false` lo quita |
| `cubierta`, `plataforma` | vigas del techo que llegan por el aire; plataforma que sube con cables |
| `losas` | pisos hechos, contados desde arriba: `ya` y `m` de 0 a 20; `"parejo": true` va a ritmo constante. La plataforma baja sola |
| `cuelga` | tensores resaltados hasta el `piso` que digas |
| `patio`, `vidrios`, `acabado` | obra con cerca y materiales; ventanas; torre terminada con corona y base (con `losas`, `nucleo` y `cubierta` en `true`) |

La torre entera en vertical: `"vista": "peaton"`, `ancho` 116–134, `altura` 3 y `centro` en `z` 48–56, para que los números no tapen la punta. Si una escena necesita dos estados, pon dos actores: uno con `hasta` y el otro con `aparece`.

**Ideas abstractas** (`piezas-ideas.js`; para filosofía, ciencia o lenguaje, en un mundo con `"suelo": "papel"`). Tiempos `{desde, dur}`.

| Pieza | Claves |
|---|---|
| `palabras apiladas` | `palabras` (hasta 6), `colores`; `llegan` `{desde, cada}` las deja caer una sobre otra y `cae` `{desde}` tumba la torre |
| `libro de pie` | `titulo` (texto o lista de renglones), `autor`, `color` |
| `planta que cambia` | capullo → `flor` → `fruto`. Para una etapa ya hecha: `{"desde": -9, "dur": 1}` |
| `idea y contrario` | un cubo que se parte desde adentro (`abre`), deja ver la esfera que llevaba y se rearma más grande con ella (`une`). `color`, `contrario` |
| `objeto que se vacia` | una fruta que pierde el color (`colorfuera`), la forma (`formafuera`) y el tamaño (`nada`) |
| `devenir` | bloques que aparecen y desaparecen en ola, sin parar |
| `capas que quedan` | `n` ideas; cada una cae, aplasta la anterior y la conserva como capa. `pon` `{desde, cada}` |

En vertical, `ancho` 20–30 y la `z` del centro baja (1,5–3): el objeto queda en la mitad de arriba y el subtítulo no lo tapa.

**Ensayos** (son esquemas exagerados para que se vean; dilo si das un número):

- Sismo en una `obra`: `"sismo": { "desde": 0.4, "hasta": "@quieto", "fuerza": 1, "periodo": 0.8, "base": "aislada" }`. Con base aislada, los aisladores se deforman y el edificio casi no.
- `viga ensayo`: `"peso": { "desde": "@carga", "dur": 1.2, "texto": "CARGA" }`, `flecha`, `refuerzo`, `esfuerzos` (rojo tracción, azul compresión), `grietas`.

## Isla de calor

- En la escena: `"calor": { "desde": "@asfalto", "leyenda": true }` tiñe todo por temperatura **según el material** (asfalto y techos calientes, árboles y agua frescos). Es un esquema, no una medición.
- `perfil termico`: la curva sobre la ciudad. `puntos` `[[posición, temperatura], …]`, `z0`, `alto`, `postes`; se dibuja con `avance`.
- `superficie` con `material` (`asfalto`, `concreto`, `pasto`, `teja`, `blanco`, `metal`, `tierra`) compara muestras lado a lado.

## Cámara y textos

- `plano` en metros: `region` 700, `ciudad` 340, `sector` 200, `barrio` 130, `cuadra` 78, `calle` 44, `esquina` 28, `vehiculo` 18, `persona` 7, `detalle` 3,5; o `ancho`. **En vertical se ve entre el 56 y el 80 % del `ancho`.**
- `centro`, `sigue`, `giro`, `altura`, `vista`, y `"a": { … }` para mover hasta otro encuadre. `camara` como lista son varias tomas en la misma escena.
- Cortes (`corte`): `seco`, `barrido`, `acerca`, `aleja`, `desenfoque`, `iris`, `papel`. Pantalla partida: `divide`.
- `seccion`: `{ "corredor", "en", "desde", "hasta", "cada", "solo", "nombres" }` acota las franjas de la vía con sus medidas. Va bien en `vista` `cenital`.
- Texto `cota`: `de` y `a` (puntos `[x, y, z]`); escribe los metros solo, o los que pongas en `texto`. `lado` la separa.
- Texto `marca`: letrero sobre un punto (`en`: id, `[x, y, z]` o `mapa:…`). `etiqueta`: lo mismo con línea.
- Texto `numero`: cuenta hasta `a`; `texto` es el rótulo, `prefijo`, `sufijo`, `decimales`. Con `"brt": { "buses": 60, "pasajeros": 160, "ocupacion": 0.9 }` calcula los pasajeros por hora.
- `fuente`: de dónde sale el dato. En vertical, los textos entre 280 y 1250 de alto.

Lo demás (curvas, `entra`, `clima`, `grafico`, `trazos`, `hora`, música) es igual que en la maqueta: `maqueta/GUIA-IA.md`.

## Voz

`"ritmo": 60` en el guion deja el movimiento fluido y el MP4 a 60 cuadros por segundo (tarda unas cinco veces más); sin él son 12 posturas por segundo, con aspecto de hecho a mano.

`dice` en cada escena. `"voz": { "proveedor": "edge", "narrador": "en-US-BrianMultilingualNeural" }` (o `en-US-EmmaMultilingualNeural`, de mujer) y la voz se genera con la herramienta del skill; los tiempos con `@palabra` se ajustan solos. Escribe las cifras con palabras en `dice` y con números en pantalla.

## Recetas

- **BRT contra carros**: `divide` con un corredor `solo carros` en `atasco` y otro `troncal simple`; después el dato de cada uno con fuente.
- **Cómo funciona una estación**: `sinTecho` para la plataforma, `marca` en cada vagón, `trazos` por el carril de paso.
- **Antes y después de una calle**: dos mundos con la misma cámara y las mismas manzanas, `avenida` y `corredor verde`.
- **Calle de barrio con mucho cielo** (vertical): dos manzanas `barrio` en `y` −17.5 y 17.5 y la cámara dentro de la calle, `{ "vista": "peaton", "giro": 84, "altura": 12, "ancho": 26, "centro": [0, 0, 4] }`, con `"hora": "despejado"`. Para empezar en el cielo y bajar: `altura` −3 y `centro` con z 17, y `a` hasta la calle. Lo lejano: `giro` 62, `altura` 14, `ancho` 110, `centro` [0, 0, 14].
- **Isla de calor**: perfil térmico → barrio con `calor` → materiales → árboles y techo verde.
- **Sistema constructivo**: la obra completa al principio (gancho), y luego una escena por fase sobre `suelo` `tierra` con `valla obra` y `obrero` para dar escala. Cierra comparando dos sistemas.
- **Suelo y cimentación**: `estratos` + `pilotes` sobre `papel`, con una `marca` por capa.
- **Una idea filosófica**: tumba el resumen de siempre (`palabras apiladas`) → el libro → un ejemplo concreto que se transforma (`planta que cambia`) → el mecanismo (`idea y contrario`) → la palabra clave en pantalla → `capas que quedan` → pregunta.
- **Cadena de problemas** («cómo se llegó a este edificio»): cada escena arregla lo anterior y daña otra cosa. Una sola pieza que se transforma (`edificio montaña`), `vista: "peaton"` con `altura` 5–15 para que se vea el horizonte, un cambio visible por frase y el nombre real solo al final. Para iluminar la cara de atrás (`giro` cerca de 190), `sol` con `giro` 40 a 130.
- **Ojo con las palabras cortas en `desde`**: `@él` también encuentra «el», y `@tú` encuentra «tu». Usa una palabra única o `@riega#2`.
- **De dónde sale el agua**: `ducha` (gancho) → `cordillera en corte` con `fluye` → `paramo` → `frailejon` → la cordillera con `rio`, `presa` y `tunel` → `embalse` → `tunel con agua` → `vasos` → `embalse` que baja → `ducha` que se cierra → `hoja con gota`.
- **Un primer plano se pone azul al fondo**: `"bruma": 0` en la escena.
- **Por qué se inunda**: `barrio bajo el rio` con `nivel` (gancho) → `bomba` → `sumidero` → `divide` con `lluvia en el suelo` → `sumidero` `tapado` → `humedal que se llena` → el barrio con `agua`.
- **La ciudad se hunde**: `suelo blando` con edificios bajando (gancho) → el dato en la calle → `entrada` con `regla` → `pozo` y `agua` → `firme` → `entrada` con `escalones`.
- **Por qué se daña una calle**: `bache` en la calle (gancho), y después `hueco en corte` con `w` 46 y `d` 7: `{ "vista": "peaton", "giro": 6, "altura": 9, "ancho": 6, "centro": [0, 3, 1.7] }`. Amarra cada estado a su palabra y repite la marca anterior justo antes para que el cambio sea rápido: `[["@hunde-0.05", "vacio8"], ["@hunde+0.2", "charco"]]`.
- **Fachadas y cortes con luz** (cámara de frente, `giro` cerca de 0): `"sol": { "giro": 65, "alto": 0.95 }` en la escena. Sin eso, la cara que mira a la cámara queda en sombra y el video se ve oscuro.
- **Puentes, túneles, vías**: la pieza sola sobre `papel`, por fases; después, en su lugar.

## De noche, con personas y planos de cine

### Ciudad estética (poemas, música, voz en off)

**No ilustres los versos.** Si el audio dice «mano», no muestres una mano: la imagen acompaña y el texto habla. Planos de ciudad vacía, largos (3,5 a 5 s), con la cámara casi quieta, cortados en las pausas de la voz.

Ajustes del guion: `"tono": { "color": "bn", "ambiente": 0.55, "brillo": 1.15, "halo": 0.55, "contraste": 0.5, "grano": 0.5 }`, `"letra": "fina"`, `"sonido": false`, y en cada escena `"hora": "noche"`, `"bruma": 0.25`, `"corte": "seco"`.

- **`tono`** (guion o escena; `false` lo apaga): `color` `bn`, `color`, `frio` o `calido`; `ambiente` es la luz general (menos = más noche); `halo`, el resplandor de lo que brilla. Con `tono`, cada ventana sale entera prendida o apagada.
- **`reflejo`** (escena, 0 a 1,5): el piso plano refleja la ciudad como asfalto con lluvia. En una calle inclinada usa `mojado`.
- **`letra: "fina"`**: subtítulo pequeño, con serifa, que aparece y se va suave.
- Piezas: `neon` (`texto`, `vertical`, `tiembla`, `alto`), `edificio clasico` (`w`, `d`, `pisos`, `luces` 0 a 1), `farol` (de pared), `pantalla`, `estelas`.
- Planos que funcionan: avenida entre torres con los cerros al fondo; fachada con neón vertical bajo la lluvia y un taxi que pasa; calle larga con avisos y su reflejo; patio visto desde abajo; La Candelaria vacía con faroles; un biarticulado que cruza el cuadro; estelas de carros desde arriba; el TransMiCable sobre las luces de la loma.
- En una calle a lo largo de x con cámara `giro` −86, los `neon` llevan `giro: 90` para que se lean.

### Con personas

Para una historia corta con protagonistas. Aquí sí conviene cortar cada plano en la palabra que lo pide.

| Pieza | Claves propias |
|---|---|
| `caminante` | Persona con volumen (el `peaton` normal es plano). `paso` (m/s; igual a la velocidad de su `ruta`), `prenda` `abrigo`/`vestido`/`chaqueta`, `ropa`, `pantalon`, `piel`, `pelo`, `peinado` `largo`/`gorro`, `bufanda`, `mochila`, `telefono`, `ojos: "cerrados"`, `cabeza: [giro, inclinación]`, `pose: "acostado"`, `mano` 1 o −1 y `abre` para darse la mano |
| `manos juntas` | `agarra: [segundo, duración]`, `pieles`, `mangas`. Con `escala` 10 y `z` 9 |
| `palma abierta` | Luces que corren como carros por la palma: `luces`, `vel`, `enciende` |
| `fachada viva` | `modo: "ojos"` (las persianas se abren, `abre`) o `"apaga"` (`apaga`, y `quedan: [[columna, fila]]` con siluetas) |
| `estelas` | Avenida vista desde arriba con luces alargadas: `vel` |
| `sabana` | Tela en una cuerda; `abre` la recoge hacia `lado` |
| `isla flotante`, `estrellas`, `luna`, `chispas`, `farolito` | Ambiente. `farolito` es una luz sin lámpara para rellenar una cara |

- **Pareja de la mano**: separados 0,64 m, ella con `mano: 1` y él con `mano: -1`, los dos con el mismo `giro` y `abre: 0.215`. Para caminar hacia +x, `giro: -90`.
- **Suelo mojado**: `"mojado": 1` en la escena (0 a 2). Las luces dejan estelas en lo horizontal.
- **Que algo flote**: en el actor, `"vuela": { "desde": 0.8, "dur": 1.5, "alto": 4, "giro": 40, "vuelco": 20 }`; con `"vuelve": 5` regresa a su sitio.
- **Foco en quien camina**: usa su `id` (`"foco": "ella"`), no un punto fijo: si camina, se sale de foco.
- **Fondo azul vacío en un primer plano** (`ancho` menor de 2): la bruma se calcula con el ancho y tapa la calle. Pon `"bruma": 0`.
- **Corte por forma**: termina un plano y empieza el otro con las mismas líneas (los dedos con luces → cuatro avenidas vistas desde arriba).
- **Un solo color**: la multitud en gris y los protagonistas con rojo y azul se encuentran hasta en el plano más abierto.

## Errores que ya pasaron

- **La toma sale tapada por casas**: la manzana de delante es de edificios. Pon `parque`, sube `altura` o córrela.
- **La plataforma no se ve**: la tapa el techo. Usa `sinTecho` y `altura` de 35 a 45.
- **Obra a medio hacer al acabar la escena**: la última marca de `avance` llega después del corte; termina en `"todo"` antes de la última palabra.
- **El metro sale del cuadro**: mide 134 m. Para verlo entero, `ancho` de 280 en vertical; para verlo pasar, que ya esté entrando en el segundo 0.
- **Vacío alrededor de una obra**: con `entorno` se deja libre el sitio de cada pieza; el resto lo llenan las `manzanas`.
- **Letras que se montan** en `seccion`: usa `solo` con dos o tres franjas.
- **Se acaba el piso abajo en una vista `frontal` ancha**: sube `lente` a 2.5 y `altura` a 16.
- **`clima: "calor"` dentro de una calle** deforma mucho las líneas rectas: úsalo solo en planos lejanos.
- **Un número que no se alcanza a leer**: hazlo salir una o dos palabras antes de decirlo.

## Antes de entregar

Miniaturas vistas, cada cifra con fuente y fecha, sin obras a medias, y ninguna pieza dando por exacto lo que es esquema.
