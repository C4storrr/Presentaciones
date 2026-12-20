// Guiones de ejemplo: todo lo que una IA tiene que escribir para estos videos.
window.GUION_EJEMPLOS = [
  {
    "titulo": "La partida que dejaste",
    "formato": "9:16",
    "consola": {"resolucion": 270, "tele": 0.3},
    "musica": {"tema": "pueblo", "vol": 0.45},
    "reparto": {
      "nino": {"edad": "nino", "pelo": "corto", "colorPelo": "#5a3420", "ropa": "rayas", "color": "#d8483c", "pantalon": "#3a4a78"},
      "adulto": {"pelo": "corto", "colorPelo": "#5a3420", "barba": true, "ropa": "sudadera", "color": "#d8483c", "pantalon": "#3a4a78"},
      "ilan": {"nombre": "Ilán", "pelo": "puas", "colorPelo": "#e8b440", "ropa": "tunica", "color": "#2c8c78", "pantalon": "#4a3a30", "capa": "#b83830", "ojos": "#2c8c78"},
      "huesos": {"nombre": "Don Huesos", "raza": "esqueleto", "sombrero": "sombrero", "colorSombrero": "#6a4a8c"}
    },
    "mundos": {
      "cuarto98": {
        "suelo": "nada", "hora": "interior",
        "piezas": [
          {"pieza": "cuarto", "w": 6, "d": 5, "h": 2.9, "color": "#8fb0d8", "acento": "#c89868"},
          {"pieza": "alfombra", "x": -0.3, "y": 0.2, "w": 2.6, "d": 2, "color": "#4a6ab8"},
          {"pieza": "tele", "x": -2.35, "y": 0.2, "giro": -90},
          {"pieza": "consola", "x": -1.45, "y": 0.2, "giro": -90},
          {"pieza": "cama", "x": 1.9, "y": -1.3, "color": "#d8a040"},
          {"pieza": "afiche", "x": -0.5, "y": -2.45, "letrero": "ILÁN", "fondoLetrero": "#7a3aa8"},
          {"pieza": "estante", "x": -1.9, "y": -2.2}, {"pieza": "ventana", "x": 0.75, "y": -2.45},
          {"pieza": "lampara", "x": 2.5, "y": 0.6}
        ],
        "luces": [{"x": -1.6, "y": 0.2, "z": 1, "color": "#80b8ff", "radio": 3.4, "fuerza": 1.1, "titila": 0.6}]
      },
      "cuarto26": {
        "suelo": "nada", "hora": "penumbra",
        "piezas": [
          {"pieza": "cuarto", "w": 6, "d": 5, "h": 2.9, "color": "#b8b4ac", "acento": "#a89484"},
          {"pieza": "tele", "x": -2.35, "y": 0.2, "giro": -90},
          {"pieza": "consola", "x": -1.45, "y": 0.2, "giro": -90},
          {"pieza": "caja", "x": 0.9, "y": -0.5, "escala": 0.7}, {"pieza": "caja", "x": 2.2, "y": -1.9}, {"pieza": "caja", "x": 2.15, "y": -1.9, "z": 1, "escala": 0.7, "giro": 20},
          {"pieza": "ventana", "x": -0.4, "y": -2.45}, {"pieza": "lampara", "x": 2.5, "y": 0.4}
        ],
        "luces": [{"x": -1.5, "y": 0.2, "z": 1, "color": "#80b8ff", "radio": 4, "fuerza": 1.4, "titila": 0.6}]
      },
      "claro": {
        "suelo": "pasto", "cielo": {"montanas": true, "estrellas": 1},
        "piezas": [
          {"pieza": "fogata", "x": 0, "y": 0, "id": "fuego"}, {"pieza": "tronco", "x": -1.5, "y": -0.5, "w": 1.6, "giro": 70}, {"pieza": "tronco", "x": 1.6, "y": -0.5, "w": 1.6, "giro": 110},
          {"pieza": "guardado", "x": 0.2, "y": -4.2, "color": "#50c8ff", "id": "punto"}, {"pieza": "ruinas", "x": -6, "y": -7}, {"pieza": "castillo", "x": 10, "y": -38}, {"pieza": "roca", "x": 3.6, "y": -2.6}
        ],
        "zonas": [{"tipo": "bosque", "x": -24, "y": -26, "w": 48, "d": 15, "densidad": 0.8}, {"tipo": "pradera", "x": -12, "y": -10, "w": 24, "d": 18, "densidad": 0.35}]
      }
    },
    "escenas": [
      {
        "nombre": "Guardar", "mundo": "cuarto98", "dice": "En mil novecientos noventa y ocho guardaste la partida.",
        "camara": {"centro": [-0.9, 0.2, 0.75], "ancho": 3.3, "giro": 22, "altura": 12},
        "textos": [{"estilo": "guardar", "texto": "GUARDAR PARTIDA", "elige": 3}]
      },
      {
        "nombre": "Ya vuelvo", "mundo": "cuarto98", "corte": "pixel", "dice": "Dijiste: ya vuelvo, voy a comer. Y no volviste nunca.",
        "actores": [
          {"id": "nino", "x": -0.35, "y": 0.2, "giro": 180, "accion": [[0, "juega"], ["@vuelvo", "quieto"]], "ruta": [[-0.35, 0.2], [0.4, 1.1], [3.6, 1.5]], "desde": "@voy", "vel": 1.6, "tieneI": "control", "suelta": "@vuelvo"}
        ],
        "camara": [{"centro": [-0.9, 0.2, 0.75], "ancho": 4, "giro": 40, "altura": 14}, {"desde": "@Y", "centro": [-2, 0.2, 0.75], "ancho": 3.6, "giro": 66, "altura": 9, "movimiento": "acerca"}],
        "textos": [{"estilo": "lugar", "texto": "1998", "sub": "un martes", "hasta": 2.4}], "fundido": "sale"
      },
      {
        "nombre": "Espera", "mundo": "claro", "hora": "tarde", "dice": "Así que el héroe se sentó a esperarte.",
        "actores": [{"id": "ilan", "x": -1.15, "y": -0.35, "giro": 30, "accion": "sienta", "cara": "feliz"}],
        "camara": {"centro": [-0.3, -0.3, 0.9], "ancho": 5.2, "giro": 18, "altura": 8, "movimiento": "acerca"},
        "fundido": "entra", "musica": {"tema": "triste", "vol": 0.6}
      },
      {
        "nombre": "Inviernos", "mundo": "claro", "hora": {"de": "dia", "a": "noche"}, "clima": "nieve", "filtro": "frio", "dice": "Pasó un invierno. Pasaron veintiocho.",
        "actores": [{"id": "ilan", "x": -1.15, "y": -0.35, "giro": 30, "accion": [[0, "sienta"]], "cara": [[0, "normal"], ["@Pasaron", "triste"]]}],
        "camara": {"centro": [0, -0.6, 1.1], "ancho": 8.5, "giro": -14, "altura": 14, "movimiento": {"tipo": "orbita", "cuanto": 34}},
        "textos": [{"estilo": "numero", "de": 1998, "a": 2026, "texto": "", "desde": 0.2, "dur": 2.6, "tam": 9, "pos": "arriba"}]
      },
      {
        "nombre": "Amigos", "mundo": "claro", "hora": "noche", "dice": "Tanto esperó, que se hizo amigo de los monstruos.",
        "actores": [
          {"id": "ilan", "x": -0.75, "y": 1.35, "giro": 70, "accion": "baila", "cara": "feliz"}, {"id": "huesos", "x": 0.75, "y": 1.35, "giro": 110, "accion": "baila_robot"},
          {"pieza": "slime", "x": -1.1, "y": -1.5, "accion": "salta"}, {"pieza": "slime", "x": 1.1, "y": -1.6, "accion": "salta", "color": "#e86a9c", "desde": 0.3}, {"pieza": "murcielago", "ruta": [[-3, -2.4, 2.3], [3, -2.4, 2.6]], "vel": 1.4}
        ],
        "efectos": [{"tipo": "notas", "en": "huesos", "desde": 0.6}], "camara": {"centro": [0, 0.6, 1.15], "ancho": 6, "giro": -8, "altura": 10, "movimiento": {"tipo": "orbita", "cuanto": 16}}, "musica": {"tema": "fiesta", "vol": 0.55}
      },
      {
        "nombre": "La duda", "mundo": "claro", "hora": "noche", "camara": "dialogo",
        "dice": [{"quien": "huesos", "texto": "¿Y si ya no vuelve?"}, {"quien": "ilan", "texto": "Claro que vuelve. Solo fue a comer.", "cara": "feliz"}],
        "actores": [{"id": "ilan", "x": -1.15, "y": -0.35, "giro": 30, "accion": "sienta", "mira": "huesos"}, {"id": "huesos", "x": 1.25, "y": -0.35, "giro": 150, "accion": "sienta", "mira": "ilan"}],
        "musica": {"tema": "triste", "vol": 0.5}
      },
      {
        "nombre": "La caja", "mundo": "cuarto26", "corte": "fundido", "dice": "Hasta que una noche, alguien abrió una caja vieja.",
        "actores": [{"id": "adulto", "ruta": [[-1.4, -1.5], [0.9, -1.4]], "vel": 1.5, "giro": 90, "accion": [[0, "quieto"], ["@abrió", "recoge"], ["@vieja", "muestra"]], "tiene": "disco", "toma": "@caja", "cara": [[0, "normal"], ["@caja", "feliz"]]}],
        "efectos": [{"tipo": "brillo", "en": "adulto", "desde": "@vieja"}], "camara": [{"centro": [0.5, -1, 1.05], "ancho": 4.6, "giro": 14, "altura": 8}, {"desde": "@caja-0.1", "sigue": "adulto", "plano": "medio", "giro": -16, "altura": 4, "movimiento": "acerca"}],
        "musica": {"tema": "misterio", "vol": 0.5}
      },
      {
        "nombre": "Continuar", "mundo": "cuarto26", "dice": "Y la consola todavía encendía.", "cola": 0.9,
        "actores": [{"id": "adulto", "x": -0.35, "y": 0.2, "giro": 180, "accion": "juega", "tieneI": "control", "cara": "susto"}],
        "camara": {"centro": [-1.3, 0.2, 0.85], "ancho": 4.4, "giro": 46, "altura": 13, "movimiento": {"tipo": "acerca", "cuanto": 1.2}}, "sonidos": [{"tipo": "arranque", "en": 0, "vol": 0.7}],
        "textos": [{"estilo": "menu", "texto": "¿Continuar?", "opciones": ["Nueva partida", "Continuar"], "elige": 1, "desde": "@todavía", "pos": [540, 560]}]
      },
      {
        "nombre": "Volviste", "mundo": "claro", "cola": 0.6, "hora": "amanecer", "corte": "blanco",
        "dice": [{"quien": "ilan", "texto": "¡Volviste!", "cara": "feliz"}, {"quien": "huesos", "texto": "¡Yo sabía!"}],
        "actores": [{"id": "ilan", "x": -0.55, "y": 1.3, "giro": 90, "accion": [[0, "celebra"], ["#2", "rie"]], "mira": "camara"}, {"id": "huesos", "x": 0.6, "y": 1, "giro": 95, "accion": [[0, "sorpresa"], ["#2", "victoria"]]}],
        "efectos": [{"tipo": "confeti", "en": [0, 1]}], "camara": {"centro": [0, 1, 1.15], "ancho": 4.6, "giro": 4, "altura": 3, "mano": 0.4, "movimiento": "acerca"}, "musica": {"tema": "victoria", "vol": 0.55}
      },
      {
        "nombre": "El dragón", "mundo": "claro", "hora": "tarde", "corte": "batalla", "dice": "El dragón también te estaba esperando.", "cola": 0.5,
        "actores": [
          {"id": "ilan", "x": 0, "y": 2.6, "giro": -90, "accion": "guardia", "tiene": "espada"}, {"id": "huesos", "x": 1.5, "y": 3, "giro": -95, "accion": "guardia", "tiene": "escudo"},
          {"id": "jefe", "pieza": "dragon", "x": 0.3, "y": -5.5, "giro": 90, "talla": 1.4, "accion": [[0, "quieto"], ["@estaba", "ataca"]], "entra": "cae"}
        ],
        "hud": {"nombre": "ILÁN", "corazones": 5, "maxCorazones": 5, "jefe": {"nombre": "EL DRAGÓN PACIENTE", "vida": [[0, 0], [0.5, 100]]}},
        "efectos": [{"tipo": "polvo", "en": "jefe", "desde": 0.45, "tam": 2.5}, {"tipo": "corazones", "en": "jefe", "desde": "@esperando", "tam": 2.2}],
        "camara": {"centro": [0.4, -1, 2], "ancho": 11, "giro": 10, "altura": 7, "golpe": [0.45], "movimiento": "acerca"}, "musica": {"tema": "batalla", "vol": 0.5}
      },
      {
        "nombre": "Pregunta", "mundo": "claro", "hora": "noche", "corte": "iris", "dice": "¿Y tú? ¿Quién te sigue esperando en una partida vieja?", "cola": 0.8,
        "actores": [{"id": "ilan", "x": -1.15, "y": -0.35, "giro": 60, "accion": [[0, "sienta"]], "mira": "camara", "cara": "feliz"}, {"id": "huesos", "x": 1.25, "y": -0.35, "giro": 120, "accion": "sienta", "mira": "camara"}, {"id": "jefe", "pieza": "dragon", "x": 0.2, "y": -5, "giro": 90, "talla": 1.3, "accion": "duerme"}, {"pieza": "slime", "x": 0.5, "y": 1.2, "talla": 0.7}],
        "camara": {"centro": [0, -0.6, 1.3], "ancho": 6.6, "giro": 0, "altura": 9, "movimiento": {"tipo": "aleja", "cuanto": 1.25}}, "clima": "luciernagas",
        "textos": [{"estilo": "pulsa", "texto": "PULSA CONTINUAR", "desde": "@partida", "pos": [540, 470]}], "musica": {"tema": "pueblo", "vol": 0.6}, "fundido": "sale"
      }
    ]
  },
  {
    "titulo": "La gasolinera de las tres",
    "formato": "9:16",
    "consola": {"resolucion": 270, "tele": 0.5, "temblor": 1.2},
    "musica": {"tema": "terror", "vol": 0.7},
    "reparto": {"vega": {"nombre": "Vega", "silueta": "curva", "pelo": "coleta", "colorPelo": "#2a1c18", "ropa": "chaqueta", "color": "#c8502c", "sombrero": "gorra", "colorSombrero": "#c8502c"}, "el": {"nombre": "???", "raza": "maniqui", "ropa": "traje", "color": "#14161c", "pantalon": "#14161c"}},
    "mundos": {
      "ruta": {
        "suelo": "pasto", "color": "#56684a", "hora": "terror", "niebla": {"color": "#141826", "de": 6, "a": 30},
        "calles": [{"eje": "x", "en": 9, "ancho": 7}],
        "piezas": [{"pieza": "gasolinera", "x": 0, "y": 0}, {"pieza": "tienda", "x": 0, "y": -9, "letrero": "ABIERTO 24H", "toldo": "#8c2c2c"}, {"pieza": "farola", "x": -8, "y": 5}, {"pieza": "expendedora", "x": 5.2, "y": -5.2}, {"pieza": "poste", "x": 10, "y": 4.6}, {"pieza": "basura", "x": -4.8, "y": -5.2}],
        "zonas": [{"tipo": "pinar", "x": -30, "y": -32, "w": 60, "d": 16}, {"tipo": "pinar", "x": -30, "y": 15, "w": 60, "d": 12}]
      },
      "caja": {"suelo": "nada", "hora": "penumbra", "piezas": [{"pieza": "cuarto", "w": 7, "d": 6, "color": "#9aa89c", "textura": "azulejo", "suelo": "baldosa", "acento": "#a8a8a0"}, {"pieza": "mesa", "x": 0, "y": 0.2, "w": 2.6}, {"pieza": "estante", "x": -2.2, "y": -2.6}, {"pieza": "estante", "x": -1, "y": -2.6}, {"pieza": "nevera", "x": 2.6, "y": -2.5}, {"pieza": "reloj", "x": 0.7, "y": -2.9}, {"pieza": "puerta", "x": 3.4, "y": 1, "giro": 90}], "luces": [{"x": 0, "y": 0, "z": 2.6, "color": "#d8f0c8", "radio": 6, "fuerza": 1.1, "titila": 2}]}
    },
    "escenas": [
      {"nombre": "Turno", "mundo": "ruta", "dice": "Trabajo de noche en una gasolinera. Solo hay dos reglas.", "actores": [{"id": "vega", "ruta": [[-2, 4], [0.6, -4]], "vel": 1.2}], "camara": [{"centro": [0, -1, 2.2], "ancho": 15, "giro": 28, "altura": 12, "movimiento": "acerca"}, {"desde": "@Solo", "sigue": "vega", "plano": "entero", "vista": "tercera"}], "textos": [{"estilo": "lugar", "texto": "2:51 A. M.", "sub": "kilómetro 40", "hasta": 2.6}]},
      {"nombre": "Regla uno", "mundo": "caja", "corte": "fundido", "dice": "Una: a las tres, apaga las luces.", "actores": [{"id": "vega", "x": 0, "y": -0.8, "accion": [[0, "espera"], ["@tres", "busca"]]}], "camara": {"centro": [0, -0.6, 1.25], "ancho": 3.2, "giro": -16, "altura": 6, "movimiento": "acerca"}, "sonidos": [{"tipo": "estatica", "en": 0.3, "vol": 0.4}]},
      {"nombre": "Regla dos", "mundo": "ruta", "dice": "Dos: si llega un carro sin conductor, no salgas.", "actores": [{"id": "carro", "pieza": "auto", "color": "#2c2e38", "ruta": [[-26, 10.6], [-9, 10.6], [-3.5, 5.6], [0, 5.2]], "vel": 8, "curva": "frena"}], "camara": [{"centro": [-5, 6, 1], "ancho": 13, "giro": -24, "altura": 8}, {"desde": "@conductor", "sigue": "carro", "ancho": 5, "giro": -60, "altura": 6, "movimiento": "acerca"}]},
      {"nombre": "Anoche", "mundo": "caja", "dice": "Anoche llegó. Y yo no salí.", "actores": [{"id": "vega", "x": 0, "y": -0.8, "accion": [[0, "miedo"]], "cara": "susto"}], "camara": {"centro": [0, -0.8, 1.5], "plano": "medio", "giro": 14, "altura": 2, "mano": 0.8, "movimiento": "acerca"}, "sonidos": [{"tipo": "latido", "en": 0.2}, {"tipo": "latido", "en": 1.2}, {"tipo": "latido", "en": 2.1}]},
      {"nombre": "Detrás", "mundo": "caja", "dice": "Pero el conductor ya estaba adentro.", "cola": 1.2, "actores": [{"id": "vega", "x": 0, "y": -0.6, "accion": "miedo", "cara": "susto"}, {"id": "el", "x": 0.55, "y": -2, "aparece": "@conductor", "accion": "quieto"}], "camara": [{"centro": [0.2, -0.8, 1.5], "plano": "medio", "giro": 6, "altura": 2}, {"desde": "@adentro", "centro": [0.55, -2, 1.62], "plano": "detalle", "giro": 4, "altura": 0, "movimiento": "acerca", "golpe": [0]}], "sonidos": [{"tipo": "susto", "en": "@adentro"}], "filtro": "frio", "textos": [{"estilo": "fin", "texto": "FIN DEL TURNO", "desde": "@adentro.fin+0.3"}]}
    ]
  },
  {
    "titulo": "Copa Turbo",
    "formato": "16:9",
    "musica": {"tema": "carrera", "vol": 0.8},
    "reparto": {"rayo": {"nombre": "Rayo", "ropa": "tactico", "color": "#e8b020", "sombrero": "casco", "colorSombrero": "#e8b020"}},
    "mundos": {"pista": {"suelo": "pasto", "hora": "tarde", "cielo": {"montanas": true}, "calles": [{"eje": "x", "en": 0, "ancho": 14, "acera": 1}], "piezas": [{"pieza": "meta", "x": 40, "y": 0, "giro": 90, "w": 16, "letrero": "META"}, {"pieza": "neumaticos", "x": -60, "y": 9.5, "repite": {"n": 20, "paso": [6, 0]}}, {"pieza": "neumaticos", "x": -60, "y": -9.5, "repite": {"n": 20, "paso": [6, 0]}}, {"pieza": "farola", "x": -60, "y": -11, "repite": {"n": 8, "paso": [16, 0]}}, {"pieza": "letrero", "x": -20, "y": -12, "letrero": "TURBO", "escala": 1.6}], "zonas": [{"tipo": "pinar", "x": -90, "y": -50, "w": 190, "d": 34}, {"tipo": "parque", "x": -90, "y": 16, "w": 190, "d": 20}]}},
    "escenas": [
      {"nombre": "Título", "mundo": "pista", "dur": 3.2, "actores": [{"pieza": "carreras", "color": "#f0b020", "numero": 7, "x": -50, "y": 2, "giro": 0}, {"pieza": "carreras", "color": "#3c68d0", "x": -54, "y": -2}, {"pieza": "carreras", "color": "#d83c3c", "x": -58, "y": 2}], "camara": {"centro": [-52, 0, 0.8], "ancho": 13, "giro": 40, "altura": 8, "movimiento": {"tipo": "orbita", "cuanto": -60}}, "textos": [{"estilo": "titulo", "texto": "COPA TURBO", "sub": "LA GRAN FINAL"}, {"estilo": "pulsa", "texto": "PULSA INICIO", "desde": 1.4}]},
      {"nombre": "Salida", "mundo": "pista", "dur": 6, "corte": "batalla", "actores": [{"id": "a", "pieza": "carreras", "color": "#f0b020", "ruta": [[-50, 2], [-10, 2], [10, -1], [60, -1]], "vel": 15, "curva": "arranca", "desde": 1}, {"id": "b", "pieza": "carreras", "color": "#3c68d0", "ruta": [[-44, -2], [60, -3]], "vel": 12, "desde": 1}, {"id": "c", "pieza": "carreras", "color": "#d83c3c", "ruta": [[-40, 3.4], [60, 4]], "vel": 10.5, "desde": 1}], "camara": [{"sigue": "a", "vista": "carrera", "ancho": 8.5}, {"desde": 4, "sigue": "a", "vista": "perfil", "ancho": 9, "altura": 5}], "hud": {"vuelta": "3/3", "puesto": "3°", "tiempo": 61.2}, "textos": [{"estilo": "grito", "texto": "¡YA!", "desde": 0.9, "hasta": 1.9}], "sonidos": [{"tipo": "acelera", "en": 1}]},
      {"nombre": "Meta", "mundo": "pista", "dur": 4, "actores": [{"id": "a", "pieza": "carreras", "color": "#f0b020", "ruta": [[14, -1], [58, -1]], "vel": 15}, {"id": "b", "pieza": "carreras", "color": "#3c68d0", "ruta": [[10, -4], [54, -4]], "vel": 14}], "camara": {"centro": [40, 0, 1.6], "ancho": 17, "giro": 62, "altura": 5, "mano": 0.6}, "efectos": [{"tipo": "confeti", "en": [40, 0], "desde": 1.6, "tam": 2, "n": 70}], "textos": [{"estilo": "grito", "texto": "¡PRIMER LUGAR!", "desde": 1.9}]},
      {"nombre": "Podio", "mundo": "pista", "dur": 3.4, "corte": "tiras", "actores": [{"id": "rayo", "x": -20, "y": -9, "accion": [[0, "salta"], [1.2, "victoria"]], "cara": "feliz"}], "camara": {"sigue": "rayo", "plano": "entero", "vista": "heroe", "movimiento": "acerca"}, "efectos": [{"tipo": "confeti", "en": "rayo"}], "textos": [{"estilo": "objeto", "texto": "Copa de oro", "icono": "estrella", "desde": 0.8}], "musica": "victoria"}
    ]
  },
  {
    "titulo": "¿Cuánto cabe en un disco?",
    "formato": "9:16",
    "musica": {"tema": "menu", "vol": 0.6},
    "reparto": {"lia": {"nombre": "Lía", "silueta": "curva", "pelo": "melena", "colorPelo": "#b8402c", "ropa": "overol", "color": "#e8c040", "gafas": true}},
    "mundos": {
      "lab": {"suelo": "cuadros", "hora": "interior", "cielo": ["#2a3a78", "#6a7ac8"], "niebla": 60, "piezas": [{"pieza": "computador", "x": -2, "y": -1.6}, {"pieza": "tele", "x": 2, "y": -1.8}, {"pieza": "planta", "x": 3.4, "y": -1.2}]},
      "torre": {"suelo": "cuadros", "hora": "interior", "cielo": ["#2a3a78", "#6a7ac8"], "niebla": 90, "piezas": [{"pieza": "cilindro", "x": 1.4, "y": 0, "w": 1.4, "d": 1.4, "h": 0.12, "color": "#c8d0e8", "repite": {"n": 40, "paso": [0, 0, 0.16], "colores": ["#c8d0e8", "#a8b4dc", "#e8d0e0"]}}]}
    },
    "escenas": [
      {"nombre": "Disco", "mundo": "lab", "dice": "En un disco de los noventa cabían seiscientos cincuenta megas.", "actores": [{"id": "lia", "x": 0, "y": 0, "accion": [[0, "muestra"]], "tiene": "disco", "mira": "camara"}], "camara": {"sigue": "lia", "ancho": 4, "giro": 14, "altura": 5, "movimiento": "acerca"}, "textos": [{"estilo": "numero", "de": 0, "a": 650, "sufijo": " MB", "texto": "en un solo disco", "desde": "@seiscientos", "pos": "arriba"}]},
      {"nombre": "Hoy", "mundo": "lab", "dice": "Un juego de hoy puede pesar cien gigas.", "actores": [{"id": "lia", "x": 0, "y": 0, "accion": [[0, "habla"], ["@cien", "sorpresa"]], "cara": [[0, "normal"], ["@cien", "susto"]]}], "camara": {"sigue": "lia", "plano": "medio", "giro": -18, "altura": 3, "movimiento": "acerca"}, "textos": [{"estilo": "numero", "de": 0, "a": 100, "sufijo": " GB", "texto": "un juego de hoy", "desde": "@cien", "pos": "arriba", "color": "fuego"}]},
      {"nombre": "Torre", "mundo": "torre", "corte": "tiras", "dice": "Son más de ciento cincuenta discos, uno encima de otro.", "cola": 0.5, "actores": [{"id": "lia", "x": -0.8, "y": 0.6, "giro": 60, "accion": "senalaArriba", "mira": [1.4, 0, 5]}], "camara": {"centro": [0.4, 0, 1.2], "ancho": 4.5, "giro": 10, "altura": 6, "a": {"centro": [0.6, 0, 3], "ancho": 8, "altura": -4}}, "textos": [{"estilo": "numero", "de": 1, "a": 150, "prefijo": "+", "texto": "discos", "desde": "@ciento", "pos": "arriba"}]}
    ]
  },
  {
    "titulo": "Vitrina de mundos",
    "formato": "16:9",
    "musica": {"tema": "aventura", "vol": 0.7},
    "reparto": {"kai": {"nombre": "Kai", "pelo": "cresta", "colorPelo": "#3c50c8", "ropa": "abrigo", "color": "#5a3c8c"}, "nox": {"nombre": "Nox", "raza": "demonio", "ropa": "armadura", "color": "#3a2c3c", "capa": "#a02c2c"}, "maga": {"nombre": "Maga", "silueta": "curva", "pelo": "largo", "colorPelo": "#e8e0f0", "ropa": "vestido", "color": "#3c6cb8", "sombrero": "mago", "colorSombrero": "#3c6cb8"}},
    "mundos": {
      "mazmorra": {"mapa": {"planta": ["#########", "#...C...#", "#.a...a.#", "#...B...#", "####.####", "   #.#   ", "####.####", "#b.....b#", "#...A...#", "#########"], "leyenda": {"a": {"pieza": "antorcha"}, "b": {"pieza": "fogata"}, "C": {"pieza": "cofre", "id": "cofre"}}}},
      "ciudad": {"suelo": "cemento", "hora": "noche", "cielo": {"ciudad": 1}, "calles": [{"eje": "x", "en": 0}, {"eje": "y", "en": 0}], "piezas": [{"pieza": "farola", "x": -30, "y": 5, "repite": {"n": 6, "paso": [12, 0]}}, {"pieza": "neon", "x": 12, "y": -5.6, "letrero": "ARCADE"}, {"pieza": "semaforo", "x": 5.2, "y": 5.2}], "zonas": [{"tipo": "edificios", "x": -45, "y": -45, "w": 90, "d": 39, "densidad": 1}, {"tipo": "torres", "x": -60, "y": -90, "w": 120, "d": 40}], "trafico": [{"calle": 0, "n": 5, "vel": 9}, {"calle": 0, "n": 4, "vel": 8, "sentido": -1}], "gente": [{"pieza": "persona", "ruta": [[-40, 4.6], [40, 4.6]], "repite": {"n": 5, "paso": [-7, 0], "colores": ["#c84c3c", "#3c78c8", "#4a8c5a"]}}]},
      "estacion": {"suelo": "nada", "hora": "espacio", "piezas": [{"pieza": "plataforma", "w": 16, "d": 12, "x": 0, "y": 0, "z": -1, "textura": "panel", "color": "#8a94a8"}, {"pieza": "panel", "x": -3, "y": -3}, {"pieza": "tanque", "x": 3, "y": -3, "color": "#50e8a0"}, {"pieza": "portal", "x": 0, "y": -4.4, "gira": 0}]},
      "lava": {"suelo": "lava", "hora": "infierno", "piezas": [{"pieza": "plataforma", "x": 0, "y": 0, "w": 12, "d": 8, "h": 1, "textura": "roca", "color": "#6a5048"}, {"pieza": "trono", "x": 0, "y": -2.6, "z": 1}, {"pieza": "columna", "x": -4.6, "y": -2.6, "z": 1}, {"pieza": "columna", "x": 4.6, "y": -2.6, "z": 1}]}
    },
    "escenas": [
      {"nombre": "Mazmorra", "mundo": "mazmorra", "dur": 6, "actores": [{"id": "kai", "ruta": ["A", "B"], "vel": 2.6, "tiene": "antorcha", "accion": [[0, "carga"]]}, {"id": "cofre2", "pieza": "cofre", "en": "C", "y": 1.5, "abre": 5}], "camara": [{"sigue": "kai", "vista": "tercera", "ancho": 5}, {"desde": 3.6, "sigue": "kai", "vista": "frente", "plano": "medio"}], "hud": {"nombre": "KAI", "vida": 82, "energia": 60, "cuenta": 12, "icono": "llave"}},
      {"nombre": "Ciudad", "mundo": "ciudad", "dur": 4.4, "corte": "persianas", "clima": "lluvia", "actores": [{"id": "kai", "ruta": [[-8, -4.6], [4, -4.6]]}], "camara": {"sigue": "kai", "ancho": 9, "giro": 24, "altura": 15, "a": {"ancho": 22, "altura": 20, "giro": 40}}, "textos": [{"estilo": "lugar", "texto": "Puerto Neón", "sub": "distrito sur"}]},
      {"nombre": "Estación", "mundo": "estacion", "dur": 4, "corte": "espiral", "actores": [{"id": "maga", "x": -0.8, "y": 0, "accion": "conjura", "mira": "dron"}, {"id": "dron", "pieza": "dron", "x": 1.4, "y": 0.4, "giro": 180}], "efectos": [{"tipo": "portal", "en": [0, -3.4, 0]}], "camara": {"centro": [0, -1, 1.2], "ancho": 8, "giro": -20, "altura": 12, "movimiento": {"tipo": "orbita", "cuanto": 50}}},
      {"nombre": "Batalla", "mundo": "lava", "dur": 5, "corte": "batalla", "musica": "batalla", "actores": [{"id": "maga", "x": -3, "y": 0.6, "z": 1, "giro": 0, "accion": [[0, "guardia"], [1, "conjura"], [2.4, "guardia"]], "tiene": "baston"}, {"id": "nox", "x": 3, "y": 0.4, "z": 1, "giro": 180, "accion": [[0, "guardia"], [1.8, "recibe"], [2.6, "ataca"]], "tiene": "espadon"}], "efectos": [{"tipo": "disparo", "en": "maga", "a": "nox", "desde": 1.4, "color": "#60b0ff", "tam": 1.4}, {"tipo": "explosion", "en": "nox", "desde": 1.8}], "camara": [{"centro": [0, 0, 1.9], "ancho": 10, "giro": 20, "altura": 14, "movimiento": {"tipo": "orbita", "cuanto": 24}}, {"desde": 2.6, "sigue": "nox", "plano": "entero", "vista": "heroe"}], "hud": {"nombre": "MAGA", "vida": 64, "energia": [[0, 80], [1.2, 52]], "jefe": {"nombre": "NOX", "vida": [[0, 100], [1.8, 61]]}}, "textos": [{"estilo": "menu", "opciones": ["Atacar", "Magia", "Objeto"], "elige": 1, "cuando": 0.9, "hasta": 1.3, "pos": [420, 700]}]}
    ]
  },
  {
    "titulo": "Taxi de noche",
    "formato": "16:9",
    "musica": "noche",
    "subtitulado": "cine",
    "consola": {"resolucion": 360, "temblor": 0.6, "deforma": 0.4, "tramado": 0.8, "colores": 48, "posturas": 15},
    "reparto": {
      "chofer": {"nombre": "Chofer", "pelo": "corto", "colorPelo": "#17110f", "bigote": true, "ropa": "chaqueta", "color": "#4a4a30", "color2": "#6a2a26", "pantalon": "#23252e", "piel": "#cf9a74", "ojos": "#2a1c14"},
      "rubia": {"silueta": "curva", "pelo": "largo", "colorPelo": "#e8dcb0", "ropa": "chaqueta", "color": "#22202c", "pantalon": "#34508c", "piel": "#d8a888"},
      "coral": {"silueta": "curva", "pelo": "melena", "colorPelo": "#a0582c", "ropa": "vestido", "color": "#d06a52", "piel": "#e0b090"},
      "blanca": {"silueta": "curva", "pelo": "melena", "colorPelo": "#2a1a14", "ropa": "camisa", "color": "#b8b098", "pantalon": "#c8bc9c", "piel": "#b88058"},
      "camisa": {"pelo": "corto", "colorPelo": "#1a1412", "ropa": "camisa", "color": "#8c7434", "pantalon": "#1c1c22", "sombrero": "gorra", "colorSombrero": "#2a2420", "complexion": "fuerte", "piel": "#c08c64"},
      "musculosa": {"pelo": "afro", "colorPelo": "#140e0c", "ropa": "camiseta", "color": "#c0bca8", "pantalon": "#7c90b0", "piel": "#6a4430"},
      "roja": {"pelo": "rapado", "ropa": "camiseta", "color": "#a83028", "pantalon": "#3c5484", "sombrero": "sombrero", "colorSombrero": "#d8c8a0", "piel": "#b07c58"},
      "azul": {"pelo": "corto", "colorPelo": "#2a1c14", "ropa": "camisa", "color": "#7c9cb4", "pantalon": "#24242c", "sombrero": "sombrero", "colorSombrero": "#c8b890", "piel": "#a8744c"},
      "gris": {"pelo": "corto", "colorPelo": "#120c0a", "ropa": "camiseta", "color": "#a8a48c", "pantalon": "#3c3c34", "piel": "#946040"}
    },
    "mundos": {
      "acera": {
        "suelo": "asfalto",
        "color": "#4a4648",
        "hora": "madrugada",
        "niebla": {"color": "#060405", "de": 14, "a": 40},
        "calles": [{"eje": "x", "en": 8, "ancho": 9, "acera": 3.5}],
        "piezas": [
          {
            "pieza": "escaparate",
            "x": 6.2,
            "y": -3,
            "w": 5,
            "h": 4,
            "color": "#701814",
            "acento": "#ffd88a",
            "texto": "CAFÉ 2|CALDO|PAN 1",
            "letrero": "LONCHERÍA",
            "fondoLetrero": "#7a1812",
            "tinta": "#ffe4a0",
            "zocalo": "#3a2420",
            "luz": 0.6
          },
          {
            "pieza": "escaparate",
            "x": 0.2,
            "y": -3,
            "w": 7,
            "h": 4,
            "color": "#8c1e16",
            "acento": "#ffcf86",
            "texto": "DESAYUNOS|HUEVOS 90|TINTO 25|SOPA DEL DÍA",
            "letrero": "DESAYUNOS 24 HORAS",
            "fondoLetrero": "#8c1c14",
            "tinta": "#ffe9b0",
            "zocalo": "#221616",
            "semilla": 3,
            "luz": 0.6
          },
          {
            "pieza": "escaparate",
            "x": -5.1,
            "y": -3,
            "w": 3.6,
            "h": 4,
            "color": "#b09a60",
            "acento": "#ffe27a",
            "texto": "AREPAS|JUGOS",
            "letrero": "EMPANADAS",
            "fondoLetrero": "#2c5a3c",
            "tinta": "#f4e48c",
            "zocalo": "#a09870",
            "toldo": "#b04c34",
            "semilla": 5,
            "luz": 0.75
          },
          {
            "pieza": "escaparate",
            "x": -10,
            "y": -3,
            "w": 6.2,
            "h": 4,
            "color": "#988c70",
            "acento": "#8cf0a4",
            "puerta": true,
            "texto": "$ 4500|REVISTAS",
            "letrero": "DROGUERÍA LA 22",
            "fondoLetrero": "#d0c498",
            "tinta": "#4c2c20",
            "zocalo": "#9c9478",
            "toldo": "#a83c30",
            "semilla": 8,
            "luz": 0.7
          },
          {"pieza": "bloque", "x": -13.6, "y": -3, "w": 1, "d": 6, "h": 5, "textura": "ladrillo", "color": "#5c3428"},
          {"pieza": "bloque", "x": -18.1, "y": -3.2, "w": 8, "d": 6, "h": 5, "textura": "chapa", "color": "#262228"},
          {"pieza": "bloque", "x": -26, "y": -3, "w": 8, "d": 6, "h": 5, "textura": "ladrillo", "color": "#342420"},
          {"pieza": "bloque", "x": 12, "y": -3, "w": 7, "d": 6, "h": 5, "textura": "ladrillo", "color": "#342420"},
          {"pieza": "basura", "x": 2.6, "y": 2.6},
          {"pieza": "hidrante", "x": -3.4, "y": 3.2, "color": "#4a3028"},
          {"pieza": "auto", "x": -15.2, "y": 4.7, "giro": 180, "color": "#14161c", "acento": "#1c222a", "luz": 0},
          {"pieza": "auto", "x": -20.6, "y": 4.7, "giro": 180, "color": "#1c1416", "acento": "#1c222a", "luz": 0}
        ],
        "luces": [{"x": -1, "y": 3, "z": 3.4, "color": "#ffb070", "radio": 9, "fuerza": 0.5}, {"x": -8, "y": 3.4, "z": 3.4, "color": "#ffd898", "radio": 9, "fuerza": 0.5}]
      },
      "avenida": {
        "suelo": "asfalto",
        "color": "#3c3a3e",
        "hora": "madrugada",
        "niebla": {"color": "#050405", "de": 10, "a": 140},
        "piezas": [
          {"pieza": "bokeh", "x": 32, "y": -13, "w": 8, "d": 5, "h": 3.4, "z": 0.6, "n": 9, "radio": 0.42, "colores": ["#ffe9a0", "#fff2c0", "#ffd070"], "luz": 1.2},
          {"pieza": "bokeh", "x": 30, "y": -11, "w": 1, "d": 2.6, "h": 0.1, "z": 0.8, "n": 3, "radio": 0.4, "colores": ["#fff0b8"], "luz": 1.4},
          {"pieza": "bokeh", "x": 32, "y": 9, "w": 6, "d": 15, "h": 3.4, "z": 0.5, "n": 26, "radio": 0.5, "largo": 3.2, "colores": ["#48f0a0", "#58e8b0", "#2cc890", "#8cf8c0", "#ffd070"], "luz": 1},
          {"pieza": "bokeh", "x": 30, "y": 7.5, "w": 1, "d": 3, "h": 0.4, "z": 3.7, "n": 3, "radio": 0.55, "largo": 3, "colores": ["#ff3424"], "luz": 1.5}
        ]
      },
      "lateral": {
        "suelo": "asfalto",
        "color": "#3c3a3e",
        "hora": "madrugada",
        "niebla": {"color": "#040506", "de": 8, "a": 120},
        "piezas": [
          {"pieza": "bokeh", "x": 3, "y": -9, "w": 1, "d": 0.5, "h": 0.1, "z": 1.8, "n": 3, "radio": 0.22, "largo": 13, "colores": ["#50f0c0"]},
          {"pieza": "bokeh", "x": 5, "y": -14, "w": 14, "d": 4, "h": 2, "z": 0.8, "n": 12, "radio": 0.36, "colores": ["#2c6a60", "#285048", "#6a3c30"], "luz": 0.8},
          {"pieza": "bokeh", "x": 12.5, "y": -10, "w": 3, "d": 0.4, "h": 0.2, "z": 2.9, "n": 6, "radio": 0.5, "largo": 4, "colores": ["#c8a070", "#a8583c"], "luz": 0.6},
          {"pieza": "bokeh", "x": 13, "y": -11, "w": 8, "d": 3, "h": 1.2, "z": 0.8, "n": 26, "radio": 0.26, "colores": ["#ffb080", "#ff6a50", "#ffe0a0", "#8cd890"], "luz": 0.8},
          {"pieza": "bokeh", "x": 14.6, "y": -9, "w": 0.2, "d": 0.2, "h": 0.1, "z": 2.0, "n": 1, "radio": 0.42, "colores": ["#ff3020"], "luz": 1.4}
        ],
        "luces": [
          {"x": 1.5, "y": 1.5, "z": 2.2, "color": "#ffd0a0", "radio": 5, "fuerza": 0.7},
          {"x": 6, "y": 1.5, "z": 2.2, "color": "#a0e8d0", "radio": 5, "fuerza": 0.5},
          {"x": 10, "y": 1.5, "z": 2.2, "color": "#ffc890", "radio": 5, "fuerza": 0.7},
          {"x": 14, "y": 1.5, "z": 2.2, "color": "#ffb090", "radio": 5, "fuerza": 0.6}
        ]
      },
      "atras": {
        "suelo": "asfalto",
        "color": "#3c3a3e",
        "hora": "madrugada",
        "niebla": {"color": "#050405", "de": 10, "a": 140},
        "piezas": [
          {"pieza": "bokeh", "x": -26, "y": -1, "w": 10, "d": 16, "h": 5, "z": 1.2, "n": 30, "radio": 0.55, "colores": ["#58d890", "#b8f0c0", "#ff5a40", "#ffd890", "#40c0a0"], "luz": 0.95},
          {"pieza": "bokeh", "x": -20, "y": 1.2, "w": 1, "d": 3, "h": 0.1, "z": 1.5, "n": 5, "radio": 0.5, "colores": ["#fff0b0"], "luz": 1.3},
          {"pieza": "bokeh", "x": -18, "y": -4, "w": 0.5, "d": 1, "h": 1, "z": 2.6, "n": 2, "radio": 0.75, "colores": ["#ff2c1c"], "luz": 1.3}
        ],
        "luces": [{"x": 2.2, "y": -2.2, "z": 2.3, "color": "#ffc898", "radio": 4.5, "fuerza": 0.6}, {"x": 6.6, "y": -2.2, "z": 2.3, "color": "#ffc898", "radio": 4.5, "fuerza": 0.6}]
      },
      "mojada": {
        "suelo": "asfalto",
        "color": "#56554a",
        "hora": "madrugada",
        "mojado": 1,
        "niebla": {"color": "#050604", "de": 8, "a": 50},
        "piezas": [
          {"pieza": "bloque", "x": 20.2, "y": 0, "w": 0.16, "d": 40, "h": 0.02, "textura": "liso", "color": "#e4e0c8"},
          {"pieza": "bloque", "x": 48, "y": 0.95, "w": 46, "d": 0.035, "h": 0.015, "giro": 0.6, "textura": "liso", "color": "#8c9468"},
          {"pieza": "bloque", "x": 48, "y": 1.1, "w": 46, "d": 0.035, "h": 0.015, "giro": 0.8, "textura": "liso", "color": "#8c9468"},
          {"pieza": "bloque", "x": 48, "y": 1.5, "w": 46, "d": 0.035, "h": 0.015, "giro": 0.4, "textura": "liso", "color": "#8c9468"},
          {"pieza": "bloque", "x": 48, "y": -0.7, "w": 46, "d": 0.035, "h": 0.015, "giro": -0.6, "textura": "liso", "color": "#8c9468"},
          {"pieza": "bloque", "x": 48, "y": -0.85, "w": 46, "d": 0.035, "h": 0.015, "giro": -0.4, "textura": "liso", "color": "#8c9468"}
        ],
        "luces": [
          {"x": 62, "y": 0.6, "z": 7, "color": "#c8f070", "radio": 12, "fuerza": 2.4},
          {"x": 66, "y": -9, "z": 6, "color": "#e8f0b0", "radio": 9, "fuerza": 1},
          {"x": 64, "y": -12.5, "z": 6, "color": "#d8e8c0", "radio": 9, "fuerza": 1},
          {"x": 70, "y": -1.8, "z": 6, "color": "#30d8c8", "radio": 8, "fuerza": 1},
          {"x": 46, "y": 0.5, "z": 6, "color": "#a8d860", "radio": 10, "fuerza": 1.3}
        ]
      }
    },
    "escenas": [
      {
        "nombre": "La acera",
        "mundo": "acera",
        "dur": 9,
        "actores": [
          {"id": "taxi", "pieza": "cabina_auto", "ruta": [[0.5, 7.6], [-18, 7.6]], "vel": 1.9},
          {"id": "rubia", "ruta": [[-1.2, 1.5], [-10.6, 1.7]], "vel": 1.15},
          {"id": "coral", "ruta": [[-0.4, 1], [-6.2, 0.9]], "vel": 1.25},
          {"id": "musculosa", "ruta": [[-2, 0.9], [-9, 1.1]], "vel": 1.2},
          {"id": "azul", "ruta": [[-4.4, 2.1], [3, 2.4]], "vel": 1.3},
          {"id": "camisa", "ruta": [[-6.4, 2.8], [2, 2.9]], "vel": 1.15},
          {"id": "roja", "ruta": [[-6, 1.9], [2, 2]], "vel": 1.1},
          {"id": "blanca", "x": -9.2, "y": 0.9, "giro": 40, "accion": "habla"},
          {"id": "gris", "x": -8.4, "y": 1.2, "giro": 200, "accion": "cruza"},
          {"id": "p1", "pieza": "persona", "pelo": "largo", "colorPelo": "#2a1812", "silueta": "curva", "ropa": "camisa", "color": "#4c7c74", "pantalon": "#2c2c34", "x": 2, "y": 0.6, "giro": 80, "accion": "espera"},
          {"id": "p2", "pieza": "persona", "pelo": "afro", "colorPelo": "#140e0c", "ropa": "camiseta", "color": "#b8b298", "pantalon": "#2a2c38", "piel": "#6a4430", "x": -11.7, "y": 2.1, "giro": -70, "accion": "espera"},
          {"id": "p3", "pieza": "persona", "pelo": "corto", "colorPelo": "#1c1410", "ropa": "camiseta", "color": "#989078", "pantalon": "#2c2824", "piel": "#9a6848", "x": -12.6, "y": 1.8, "giro": -110, "accion": "cruza"},
          {"id": "p4", "pieza": "persona", "pelo": "cresta", "colorPelo": "#180e0a", "ropa": "camiseta", "color": "#94402c", "pantalon": "#24242c", "piel": "#a87450", "x": -13.5, "y": 1.2, "giro": 10, "accion": "habla"},
          {
            "id": "p5",
            "pieza": "persona",
            "pelo": "corto",
            "ropa": "camisa",
            "color": "#d8d0b8",
            "pantalon": "#2c2c34",
            "sombrero": "sombrero",
            "colorSombrero": "#e0d8bc",
            "piel": "#7c5038",
            "x": -16.8,
            "y": 1.4,
            "giro": 30,
            "accion": "espera"
          },
          {"id": "p6", "pieza": "persona", "silueta": "curva", "pelo": "melena", "colorPelo": "#7c3820", "ropa": "vestido", "color": "#b03c34", "x": -15.8, "y": 1.1, "giro": 160, "accion": "rie"}
        ],
        "camara": {"monta": "taxi", "ojo": [-0.76, 0.02, 1.27], "centro": [-0.7, 6, 1.42], "lente": 2.1, "mano": 0.5},
        "sonidos": [{"tipo": "ciudad", "en": 0, "dura": 9, "vol": 0.8}]
      },
      {
        "nombre": "La nuca",
        "mundo": "avenida",
        "dur": 1.75,
        "actores": [{"id": "taxi", "pieza": "cabina_auto", "ruta": [[0, 0], [30, 0]], "vel": 5}, {"id": "chofer", "monta": "taxi", "accion": "maneja"}],
        "camara": {"monta": "taxi", "ojo": [-1.12, -0.28, 1.27], "centro": [0.7, -0.2, 1.17], "mano": 0.4},
        "sonidos": [{"tipo": "ciudad", "en": 0, "dura": 1.75, "vol": 0.6}]
      },
      {
        "nombre": "El perfil",
        "mundo": "lateral",
        "dur": 1.67,
        "actores": [{"id": "taxi", "pieza": "cabina_auto", "ruta": [[0, 0], [40, 0]], "vel": 7}, {"id": "chofer", "monta": "taxi", "accion": "maneja"}],
        "camara": {"monta": "taxi", "ojo": [0.2, 0.62, 1.2], "centro": [0.16, -0.38, 1.14], "mano": 0.4},
        "sonidos": [{"tipo": "ciudad", "en": 0, "dura": 1.67, "vol": 0.6}]
      },
      {
        "nombre": "El volante",
        "mundo": "atras",
        "dur": 2.33,
        "actores": [{"id": "taxi", "pieza": "cabina_auto", "ruta": [[0, 0], [30, 0]], "vel": 2.5}, {"id": "chofer", "monta": "taxi", "accion": "maneja"}],
        "camara": {"monta": "taxi", "ojo": [1.25, -0.1, 1.2], "centro": [-0.1, -0.26, 1.14], "mano": 0.4},
        "sonidos": [{"tipo": "ciudad", "en": 0, "dura": 2.33, "vol": 0.6}]
      },
      {
        "nombre": "La calle mojada",
        "mundo": "mojada",
        "dur": 7,
        "actores": [{"id": "taxi", "pieza": "cabina_auto", "ruta": [[0, 0], [60, 0]], "vel": 5.2}],
        "camara": {"monta": "taxi", "ojo": [2.6, 0, 1.15], "centro": [6.4, 0, 0], "mano": 0.6, "a": {"ojo": [2.6, 0, 1.15], "centro": [7.6, 0, 0.2]}},
        "sonidos": [{"tipo": "ciudad", "en": 0, "dura": 7, "vol": 0.7}],
        "fundido": "sale"
      }
    ],
    "subtitulos": [
      {"desde": 1.5, "hasta": 4.3, "texto": "De noche salen todos."},
      {"desde": 4.5, "hasta": 9, "texto": "Los que no duermen, los que perdieron el último bus, los que nadie espera."},
      {"desde": 10.6, "hasta": 13, "texto": "Cansados… solos…"},
      {"desde": 15.9, "hasta": 19.8, "texto": "Algún día va a caer una lluvia de verdad, y esta calle va a amanecer limpia."}
    ]
  }
];
