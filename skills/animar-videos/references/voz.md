# Que la voz no suene leída

`scripts/voz.py` ya humaniza la voz sin pedirlo. Lee esto si quieres ajustarla, si el audio viene de otra IA o si «suena a robot».

## 1. Primero el texto

Ningún ajuste arregla una frase que nadie diría. `python3 scripts/humaniza.py texto guion.json` señala lo que suena escrito. Al escribir `dice`:

- Mezcla largos: una frase de doce palabras y luego una de tres. «Anoche conté seis.» pesa porque es corta.
- Pocas frases sueltas de una o dos palabras («Vuelve.», «Se hunde.»): la voz las dice más graves y a veces las pronuncia mal. Mejor «lo tapan, y vuelve» que «Lo tapan. Vuelve.». En un guion de prueba, unirlas bajó a la mitad los cambios de tono entre frases. Con los nombres de lugares pasa más: «Paloquemao.» suelto salía irreconocible y «La plaza de Paloquemao.» se entendió completo.
- Una idea por frase. Más de 22 palabras no caben en una respiración.
- Usa la puntuación como dirección: el punto baja, la pregunta sube, «…» deja en suspenso, la coma toma impulso.
- Deja la revelación después de la última coma: «al fondo, donde estuvo el reloj, había otra». Esa parte sale sola un poco más lenta.
- Los giros («pero», «hasta que», «de repente», «solo que») reciben una pausa delante. Uno por escena; si todo es giro, nada lo es.
- Números en letras. Nada de «asimismo», «cabe destacar», «dicho», «mediante».

## 2. Ajustes en el guion

```json
"voz": { "proveedor": "edge", "narrador": "en-US-BrianMultilingualNeural", "humano": "natural" }
```

| `humano` | Qué hace |
|---|---|
| `"natural"` | Lo normal, y lo que se usa si no pones nada |
| `"suave"` | Para datos y explicaciones serias |
| `"actuado"` | Historias, terror y humor |
| `false` | La voz tal como sale del servicio |
| `{ "nivel": "natural", "respira": false, "cuarto": false, "semilla": 2 }` | Sin respiraciones, sin el fondo de cuarto, u otra versión de la misma lectura |

Una escena, o un renglón de `dice`, puede llevar `"como"`: `susurro`, `grito`, `emocion`, `triste`, `miedo`, `enojo`, `calma`, `sorpresa` o `misterio`.
Con `edge` cambia el ritmo, el volumen y la pausa que sigue, nunca el tono: es una aproximación, no un susurro de verdad. Con `elevenlabs` lo actúa la propia voz. Úsalo en dos o tres frases del video, no en todas.

## 3. Con un audio de otra IA

`python3 scripts/humaniza.py aplica voz.wav voz.srt salida/` cambia las pausas, pone respiraciones y varía el volumen; deja el audio y los subtítulos ya corridos.
No toca el ritmo de cada frase: eso solo se puede pedir al crear la voz.

## 4. Comprobar sin oír

`python3 scripts/humaniza.py mide voz.wav voz.srt`. Referencia, narración de 43 s con Brian:

| | Tal como sale | `natural` | `actuado` |
|---|---|---|---|
| Variación de las pausas | 12 % | 52 % | 59 % |
| Salto de tono de una frase a la siguiente (semitonos) | 1,2 | 1,0 | 1,0 |
| Saltos de más de 1,5 semitonos | 6 de 29 | 3 de 29 | 5 de 29 |

Las pausas deben variar más que en la voz original; el tono **no debe saltar más**. `voz.py` lo mide al terminar (línea `TONO:`) y avisa si es mucho. Con el mismo guion informativo, Brian y Emma dan 0,4, Salomé 0,6, Gonzalo 1,0 y Jorge (México) 2,1: esa voz salta sola.
Son medidas, no naturalidad: eso lo decide quien escucha. Entrega siempre una muestra antes de rehacer varios videos.

## Lo que se aprendió

- **No subas ni bajes el tono por frase.** La primera versión lo hizo y quien la oyó dijo que pasaba «de agudo a grave en distintas frases». El `pitch` del servicio mueve también el timbre (−14 % baja un 13 % los dos), y cada frase parece dicha por otra persona. El ritmo (`rate`) sí deja el timbre igual.
- La melodía que trae la voz ya es buena (varía unos 4 semitonos dentro de las frases). Lo que faltaba era variedad en las pausas y en el paso.
- El servicio de Microsoft admite **dos ritmos por pedido como máximo**; con tres corta la conexión. Rechaza `break`, `emphasis`, estilos y `range`.
- Hasta unas 200 letras por pedido responde siempre; con 420, Brian no respondió ninguna de seis veces. Andrew se queda sin responder a menudo, con cualquier largo.
- Para probar un cambio, compara cada frase con la voz original (`"humano": false`): si cambia la altura o el timbre, está mal aunque las demás medidas mejoren.

Ideas de otros: [prosodia frase por frase, Ouali y otros 2025](https://arxiv.org/abs/2508.17494) (en francés, 15 de 18 oyentes la prefirieron), [pausas según el contexto](https://github.com/stkzlv/ContentEngineAI/issues/439), [respiraciones y cuarto, tiny-voca](https://github.com/lele394/tiny-voca), [variación de volumen, BOTS](https://github.com/ved-astro-tech/BOTS/pull/2). El código es propio.
