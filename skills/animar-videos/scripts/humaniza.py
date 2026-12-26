"""Hace que una voz de IA suene menos leída: da ritmo a cada frase, varía las pausas y pone respiraciones.

voz.py lo usa solo (se quita con "voz": { "humano": false }). También sirve con un audio de cualquier otra IA:

  python humaniza.py aplica voz.wav voz.srt salida/ [--nivel natural] [--semilla 1] [--sin-respiracion]
  python humaniza.py mide voz.wav [voz.srt]      cuánto varían las pausas, el ritmo y el volumen, y si el tono salta entre frases
  python humaniza.py texto guion.json            frases que suenan escritas y no habladas

Por qué suena a robot, medido en nuestras voces: casi todas las pausas duran lo mismo (0,37 s, con un 12 a 22 % de
variación) y todo va al mismo paso, lo importante y lo que no.

Qué hace:
  1. dirige()    el ritmo de cada frase según lo que dice: el giro («pero…»), el remate, las cifras y lo que va tras la última
                 coma, más despacio; las listas y las frases largas, un poco más rápido.  (solo edge)
  2. pausas      cortas dentro de una idea, largas antes de un giro, después de una pregunta y con puntos suspensivos.
  3. respiración antes de una frase larga, si hay pausa donde quepa.
  4. acabado     volumen que baja un poco a lo largo de cada idea y un cuarto apenas audible.
El tiempo de cada palabra se mueve con el sonido: los subtítulos siguen exactos.

El tono no se toca. La primera versión subía y bajaba cada frase y sonó mal: el servicio, al mover el tono, mueve igual el
timbre (con −14 % bajan un 13 % los dos), así que cada frase parecía dicha por otra persona. La melodía que trae la voz es buena.

Ideas tomadas de: Ouali y otros 2025 (arXiv 2508.17494, ritmo y pausas frase por frase), ContentEngineAI n.º 439 (pausas según
el contexto), tiny-voca y BOTS n.º 2 (respiración, cuarto y volumen). El código es propio.
"""
import argparse, hashlib, json, re, sys, unicodedata, wave
from pathlib import Path

import numpy as np

SR = 24000
NIVELES = {'suave': 0.6, 'natural': 1.0, 'actuado': 1.5}
# Ritmo de una frase según lo que hace (1 = igual). El tono no se toca nunca: ver «El tono» arriba
RITMO = {'fila': 1.04, 'larga': 1.04, 'cifra': 0.96, 'giro': 0.95, 'suspenso': 0.95, 'cierre': 0.94, 'revela': 0.94, 'remate': 0.93}
# ritmo, volumen en dB y largo de la pausa que sigue. Se escriben en el guion con "como"
TONOS = {'susurro': (0.92, -5, 1.1), 'grito': (1.06, 2.5, 0.9), 'emocion': (1.06, 1, 0.85), 'triste': (0.87, -1.5, 1.35), 'miedo': (1.05, -1.5, 0.8),
         'enojo': (1.05, 1.5, 0.8), 'calma': (0.93, -1, 1.25), 'sorpresa': (0.97, 1, 1.1), 'misterio': (0.91, -1.5, 1.35)}
GIRO = {'hasta que', 'solo que', 'sin embargo', 'de repente', 'de pronto', 'y entonces', 'y ahi', 'y al', 'resulta que', 'excepto que', 'salvo que'}
SIGUE = {'y', 'o', 'porque', 'que', 'asi', 'por'}
CIFRA = re.compile(r'\d|\b(mil|millon|millones|cien|ciento|cientos|veinte|treinta|cuarenta|cincuenta|sesenta|setenta|ochenta|noventa|por ciento)\b')


def llano(t):
    return re.sub(r'[^\w ]', '', ''.join(c for c in unicodedata.normalize('NFD', str(t).lower()) if unicodedata.category(c) != 'Mn')).strip()


def opciones(h):
    """"humano" del guion: true, false, "suave" | "natural" | "actuado", o { "nivel", "respira", "cuarto", "semilla" }."""
    if h is False:
        return None
    d = {'nivel': h} if isinstance(h, str) else dict(h) if isinstance(h, dict) else {}
    n = d.get('nivel', 'natural')
    if n not in NIVELES:
        raise SystemExit(f'"humano": usa {", ".join(NIVELES)}, o false para quitarlo.')
    return {'k': NIVELES[n], 'nivel': n, 'respira': d.get('respira', True) is not False, 'cuarto': d.get('cuarto', True) is not False, 'semilla': int(d.get('semilla', 1))}


def cierra(w):
    t = re.sub(r'["»”\')\]]+$', '', w.strip())
    return '…' if t.endswith(('...', '…')) else t[-1:] if t[-1:] in '.!?,;:' else ''


def oraciones(P):
    """P = [{ w, esc, quien, como }] → [{ i, j, texto, … }]: una oración va de la palabra i a la j (sin incluirla)."""
    O, i = [], 0
    for k, p in enumerate(P):
        u = k + 1 == len(P); c = cierra(p['w'])
        if u or c in ('.', '!', '?', '…') and c or P[k + 1]['esc'] != p['esc'] or P[k + 1]['quien'] != p['quien']:
            O.append({'i': i, 'j': k + 1, 'texto': ' '.join(q['w'] for q in P[i:k + 1]), 'n': k + 1 - i, 'esc': p['esc'], 'quien': p['quien'], 'como': p.get('como'), 'fin': c or '.'}); i = k + 1
    return O


def seguidas(a, b):
    """«El baño. La cocina. La sala.»: frases sueltas que van en fila."""
    return bool(a and b) and a['n'] <= 3 and b['n'] <= 3 and a['fin'] == b['fin'] == '.' and a['quien'] == b['quien']


def dirige(P, op):
    """Decide cómo se dice cada oración. Añade a cada una: tramos [(i, j, ritmo)], db, pausa (después, en segundos) y respira (antes).
    Cada cambio de ritmo o de volumen sale de lo que dice el texto; al azar solo varía un poco el largo de las pausas."""
    O, k = oraciones(P), op['k']
    if not O:
        return O
    az = np.random.default_rng(int(hashlib.sha1((str(op['semilla']) + '|'.join(o['texto'] for o in O)).encode()).hexdigest()[:8], 16))
    # la idea: lo seguido de una voz en una escena, o hasta cuatro frases. Dentro de ella las pausas son cortas
    ideas, u = [], None
    for q, o in enumerate(O):
        o['corta'] = o['n'] <= 4; o['lista'] = seguidas(O[q - 1] if q else None, o) or seguidas(o, O[q + 1] if q + 1 < len(O) else None)
        if u and not seguidas(u[-1], o) and (u[-1]['quien'] != o['quien'] or len(u) >= 4 or u[-1]['esc'] != o['esc'] and (len(u) > 1 or u[-1]['n'] > 7)):
            u = None
        if u is None:
            u = []; ideas.append(u)
        u.append(o); o['idea'] = len(ideas)
    for u in ideas:
        for q, o in enumerate(u):
            o['pos'] = q / (len(u) - 1) if len(u) > 1 else 0.5
    for q, o in enumerate(O):
        t = llano(o['texto']); pal = t.split() + ['', '']; ant = O[q - 1] if q else None; sig = O[q + 1] if q + 1 < len(O) else None
        o['giro'] = q > 0 and (pal[0] == 'pero' or f'{pal[0]} {pal[1]}' in GIRO)
        o['remate'] = not o['lista'] and (sig is None or o['corta'] and bool(ant) and ant['n'] >= 7)
        R = [RITMO[c] for c, si in (('fila', o['lista'] and seguidas(o, sig)), ('cierre', o['lista'] and not seguidas(o, sig)), ('remate', o['remate']), ('larga', o['n'] >= 13),
                                    ('cifra', CIFRA.search(t)), ('giro', o['giro']), ('suspenso', o['fin'] == '…')) if si] or [1.0]
        r = 1 + k * ((min(R) if min(R) < 1 else max(R)) - 1); db = k * (0.4 - 0.8 * o['pos'] + (0.7 if o['fin'] == '!' else 0)); c = TONOS.get(llano(o['como'] or ''))
        if c: r *= c[0]; db += c[1]
        o['db'] = float(db); o['tramos'] = [(o['i'], o['j'], round(r, 2))]
        # en una frase larga, lo que va tras la última coma es la revelación: más despacio
        comas = [x for x in range(o['i'], o['j'] - 1) if cierra(P[x]['w']) in (',', ':', ';')]
        if comas and o['fin'] != '?' and o['n'] >= 7 and 1 <= o['j'] - 1 - comas[-1] <= 5:
            o['tramos'] = [(o['i'], comas[-1] + 1, round(r, 2)), (comas[-1] + 1, o['j'], round(r * (1 + k * (RITMO['revela'] - 1)), 2))]
    # pausas y respiraciones
    aire = 0.0
    for q, o in enumerate(O):
        sig = O[q + 1] if q + 1 < len(O) else None; o['respira'] = False; aire += o['n'] * 0.33
        if not sig:
            o['pausa'] = 0.0; break
        prim = (llano(sig['texto']).split() + [''])[0]
        p = 0.17 if o['lista'] and sig['lista'] else 0.2 if prim in SIGUE and sig['idea'] == o['idea'] and not sig['giro'] else 0.32 if sig['idea'] == o['idea'] else 0.44
        if o['fin'] == '?': p += 0.18
        if o['fin'] == '…': p += 0.3
        if sig['giro']: p += 0.2
        if sig['remate']: p += 0.12
        if o['fin'] in ',;:': p = min(p, 0.24)               # la frase sigue en la otra escena
        if sig['quien'] != o['quien']: p = min(p, 0.24)      # en un diálogo se contesta rápido
        p = 0.32 + (p - 0.32) * (0.5 + 0.5 * k); p *= float(np.exp(az.normal(0, 0.16 * k))) * TONOS.get(llano(o['como'] or ''), (1, 0, 1))[2]
        larga = sig['n'] >= 6 or sig['j'] < len(P) and sig['n'] + (O[q + 2]['n'] if q + 2 < len(O) else 0) >= 9
        if op['respira'] and p >= 0.3 and larga and (aire > 4.2 or sig['quien'] != o['quien'] and aire > 2) and llano(sig['como'] or '') != 'grito':
            sig['toma'] = True; p = max(p, 0.46); aire = 0.0
        o['pausa'] = float(np.clip(p, 0.1, 1.0))
    for o in O: o['respira'] = bool(o.pop('toma', False))
    return O


def une(T):
    """Junta los tramos vecinos que van al mismo ritmo."""
    S = []
    for i, j, r in T:
        if S and S[-1][2] == r: S[-1] = (S[-1][0], j, r)
        else: S.append((i, j, r))
    return S


def pedidos(O, tope):
    """Reparte las oraciones en pedidos: [{ i, j, quien, como, esc, tramos }]. Cuanto más texto va junto, mejor enlaza la voz las frases.
    tope(quien) → (letras por pedido, ritmos por pedido). Con 0 letras, cada oración va sola; con 0 ritmos, el proveedor no los admite."""
    L = []
    for o in O:
        letras, ritmos = tope(o['quien']); n = len(o['texto']) + 1; T = une(o['tramos'] if ritmos else [(o['i'], o['j'], 1.0)]); u = L[-1] if L else None
        if u and u['quien'] == o['quien'] and u['n'] + n <= letras and len(une(u['tramos'] + T)) <= max(1, ritmos):
            u.update(tramos=une(u['tramos'] + T), j=o['j'], n=u['n'] + n)
        else:
            L.append({'i': o['i'], 'j': o['j'], 'n': n, 'quien': o['quien'], 'como': o['como'], 'esc': o['esc'], 'tramos': T})
    return L


def huecos(P, O, op):
    """Segundos de silencio que se quieren después de cada palabra (None: como esté). Las comas también varían."""
    az = np.random.default_rng(op['semilla'] + 77); H = [None] * len(P)
    for o in O:
        for x in range(o['i'], o['j'] - 1):
            c = cierra(P[x]['w'])
            if c in (',', ';', ':', '…'):
                lejos = o['j'] - 1 - x <= 5 and len(o['tramos']) > 1 and x == o['tramos'][0][1] - 1
                p = {',': 0.13, ';': 0.22, ':': 0.26, '…': 0.48}[c] + (0.1 if lejos else 0)
                H[x] = float(p * np.exp(az.normal(0, 0.22 * op['k'])))
        H[o['j'] - 1] = o['pausa']
    return H


def respiro(dura, brillo, az):
    """Una toma de aire: ruido con las resonancias de una boca entreabierta, que crece despacio y se corta pronto."""
    n = int(dura * SR); f = np.fft.rfftfreq(n, 1 / SR); s = np.fft.rfft(az.standard_normal(n)); g = np.zeros(len(f))
    for c, b, a in ((620, 380, 0.5), (1650, 420, 1.0), (2750, 520, 0.8), (4300, 900, 0.45), (6500, 1500, 0.2)):
        c = c * brillo * az.uniform(0.95, 1.05); g += a / (1 + ((f - c) / (b / 1.6)) ** 2)
    g *= 1 / np.sqrt(1 + (260 / np.maximum(f, 1)) ** 6); y = np.fft.irfft(s * g, n)
    u = np.linspace(0, 1, n); pico = az.uniform(0.6, 0.72); e = np.where(u < pico, np.sin(np.pi / 2 * u / pico) ** 1.6, np.clip(np.cos(np.pi / 2 * (u - pico) / (1 - pico)), 0, 1) ** 1.2)
    lento = np.interp(u, np.linspace(0, 1, 7), az.uniform(0.82, 1.1, 7)); y *= e * lento
    return y / (np.sqrt(np.mean(y ** 2)) + 1e-9)


def envolvente(x, ms=8):
    n = max(1, int(ms / 1000 * SR)); return np.sqrt(np.convolve(x.astype(np.float64) ** 2, np.ones(n) / n, 'same'))


def acomoda(x, T, H, resp=(), op=None, agudo=False):
    """x: audio a 24 kHz · T: [(desde, hasta)] de cada palabra · H: silencio que se quiere tras cada una.
    Devuelve el audio con las pausas nuevas y T corrido igual. resp: palabras (índice) antes de las que se toma aire."""
    x = np.asarray(x, np.float64); az = np.random.default_rng((op or {}).get('semilla', 1) + 5); E = envolvente(x); hab = E > 0.1 * E.max()
    nivel = np.sqrt(np.mean(x[hab] ** 2)) if hab.any() else 0.1; calla = max(1e-4, nivel * 0.05)
    sal, corr, pos, largo, T2, hechas = [], 0.0, 0, 0, [], 0
    def pon(y):
        nonlocal largo
        sal.append(y); largo += len(y)
    for i, (a, b) in enumerate(T):
        T2.append([a + corr, b + corr])
        if i + 1 == len(T) or H[i] is None:
            continue
        lo, hi = int(max(0, (a + b) / 2) * SR), int(min(len(x) / SR, T[i + 1][0] + 0.06) * SR); q = E[lo:hi] < calla
        if hi - lo < 200 or not q.any():
            continue
        d = np.diff(np.concatenate([[0], q.astype(int), [0]])); s, e = np.flatnonzero(d == 1), np.flatnonzero(d == -1); m = int(np.argmax(e - s)); s, e = lo + int(s[m]), lo + int(e[m])
        if e - s < int(0.03 * SR):
            continue
        quiere = int(H[i] * SR); izq = min(int(0.045 * SR), (e - s) // 2, quiere // 2); der = min(int(0.03 * SR), (e - s) // 2, quiere // 2); medio = max(0, quiere - izq - der)
        t = x[pos:s + izq].copy(); n = min(izq, int(0.02 * SR), len(t))
        if n: t[-n:] *= np.linspace(1, 0, n)
        pon(t); relleno = np.zeros(medio)
        if i + 1 in resp and medio > int(0.24 * SR):
            dura = min(az.uniform(0.2, 0.32), medio / SR - 0.09); y = respiro(dura, 1.13 if agudo else 1.0, az) * nivel * 10 ** (-az.uniform(25, 29) / 20)
            fin = medio - int(az.uniform(0.03, 0.055) * SR); relleno[fin - len(y):fin] += y; hechas += 1
        pon(relleno); pos = e - der; n = min(der, int(0.008 * SR))
        if n: x[pos:pos + n] *= np.linspace(0, 1, n)
        T2[-1][1] = min(T2[-1][1], s / SR + corr + 0.02); corr = largo / SR - pos / SR
    pon(x[pos:]); return np.concatenate(sal), [(float(a), float(max(b, a + 0.02))) for a, b in T2], hechas


def volumen(x, T, O):
    """Cada oración con su volumen; el cambio cae en la pausa."""
    if not O or not len(x): return x
    t, g = [], []
    for o in O:
        t += [T[o['i']][0], T[o['j'] - 1][1]]; g += [o['db'], o['db']]
    t = np.maximum.accumulate(np.array(t) + np.arange(len(t)) * 1e-6)
    return x * 10 ** (np.interp(np.arange(len(x)) / SR, t, g) / 20)


def cuarto(x, k=1.0, semilla=1):
    """Primeras reflexiones de un cuarto pequeño y un fondo de aire a unos −66 dB. Sin él, los silencios son un vacío."""
    az = np.random.default_rng(semilla + 9); y = np.array(x, np.float64)
    for ms, g in ((4.1, -0.055), (7.3, 0.045), (11.9, -0.035), (18.7, 0.028), (27.1, -0.02)):
        d = int(ms * SR / 1000)
        if d < len(x):
            s = x[:-d]; y[d:] += k * g * np.convolve(s, [0.25, 0.5, 0.25], 'same')
    f = np.fft.rfftfreq(len(x), 1 / SR); s = np.fft.rfft(az.standard_normal(len(x))) / np.sqrt(1 + (f / 900) ** 2) / np.sqrt(1 + (60 / np.maximum(f, 1)) ** 4)
    r = np.fft.irfft(s, len(x)); return y + r / (r.std() + 1e-9) * 10 ** (-66 / 20) * k


def acaba(x, T, P, O, op, agudo=False):
    """Pausas, respiraciones, volumen y cuarto sobre una voz ya hecha. T y P van palabra por palabra."""
    R = {o['i'] for o in O if o['respira']}; y, T2, n = acomoda(x, T, huecos(P, O, op), R, op, agudo); y = volumen(y, T2, O)
    if op['cuarto']: y = cuarto(y, 1.0, op['semilla'])
    return y.astype(np.float32), T2, n


# ── medir ──
def melodia(x, paso=0.01, lo=65, hi=420):
    """Tono (Hz, 0 si no hay voz) y volumen cada 10 ms: autocorrelación y el camino más suave entre los candidatos."""
    N = int(0.045 * SR); H = int(paso * SR); n = max(1, (len(x) - N) // H); ven = np.hanning(N); a, b = int(SR / hi), int(SR / lo)
    w = np.fft.irfft(np.abs(np.fft.rfft(ven, 4096)) ** 2)[:N]; w = w / w[0] + 1e-9; C, Q, E = np.zeros((n, 6)), np.full((n, 6), 9.0), np.zeros(n); Q[:, 5] = 0.52
    for i in range(n):
        s = x[i * H:i * H + N]
        if len(s) < N: break
        E[i] = np.sqrt((s ** 2).mean()); s = (s - s.mean()) * ven; r = np.fft.irfft(np.abs(np.fft.rfft(s, 4096)) ** 2)[:N]
        if r[0] < 1e-9: continue
        q = (r / r[0] / w)[a:b]; k = np.flatnonzero((q[1:-1] > q[:-2]) & (q[1:-1] >= q[2:])) + 1; k = k[np.argsort(-(q[k] - 0.012 * np.log2((k + a) / a)))][:5]
        C[i, :len(k)] = SR / (k + a); Q[i, :len(k)] = 1 - q[k] + 0.03 * np.log2((k + a) / a)
    Q[E <= 0.06 * np.percentile(E, 95), :5] += 1; D, B = Q[0], np.zeros((n, 6), int)
    for i in range(1, n):
        u, v = C[i - 1][:, None], C[i][None]; Z = D[:, None] + np.where((u > 0) & (v > 0), 0.45 * np.abs(np.log2(np.maximum(u, 1) / np.maximum(v, 1))), np.where((u > 0) != (v > 0), 0.12, 0)); B[i] = Z.argmin(0); D = Z.min(0) + Q[i]
    F, j = np.zeros(n), int(D.argmin())
    for i in range(n - 1, -1, -1): F[i] = C[i, j]; j = B[i, j]
    return F, E


def saltos(F, T, O):
    """Cuántos semitonos cambia la altura media de una frase a la siguiente de la misma voz. En una lectura normal, alrededor de 1."""
    V, A = {}, []
    for o in O:
        s = F[int(T[o['i']][0] * 100):int(T[o['j'] - 1][1] * 100)]; s = 12 * np.log2(s[s > 0]); V.setdefault(o['quien'], []).append(s); A.append((o['quien'], s))
    M = {q: np.median(np.concatenate(v)) if sum(map(len, v)) else 0 for q, v in V.items()}   # la altura de cada voz: lo que se aparta casi una octava es un error de medida
    A = [(q, float(s[np.abs(s - M[q]) < 11].mean())) if (np.abs(s - M[q]) < 11).sum() > 8 else None for q, s in A]
    return [abs(b[1] - a[1]) for a, b in zip(A, A[1:]) if a and b and a[0] == b[0]]


def mide(x, T=None, W=None):
    """Lo que delata a una voz sintética, en números. Con los tiempos y el texto mide también frase por frase."""
    F, E = melodia(x); v = F[F > 0]; med = float(np.median(v)) if len(v) else 0; db = 20 * np.log10(E + 1e-6); hab = db > np.percentile(db, 95) - 30; p, i = [], 0
    while i < len(hab):
        j = i
        while j < len(hab) and not hab[j]: j += 1
        if i and j < len(hab) and j - i >= 12: p.append((j - i) * 0.01)
        i = max(j, i + 1)
    p = np.array(p or [0.0]); R = {'segundos': round(len(x) / SR, 1), 'tono_hz': round(med), 'tono_semitonos': round(float((12 * np.log2(v / med)).std()), 1) if med else 0, 'pausas': len(p), 'pausa_media_s': round(float(p.mean()), 2), 'pausas_variacion_%': round(float(p.std() / max(p.mean(), 1e-6) * 100))}
    if T and W:
        O = oraciones([{'w': w, 'esc': 0, 'quien': None} for w in W]); s, r, g = saltos(F, T, O), [], []
        for o in O:
            a, b = T[o['i']][0], T[o['j'] - 1][1]
            if b - a > 0.3 and o['n'] >= 3:
                r.append(sum(max(1, len(re.findall(r'[aeiou]+', llano(w)))) for w in W[o['i']:o['j']]) / (b - a)); g.append(20 * np.log10(np.sqrt((x[int(a * SR):int(b * SR)] ** 2).mean()) + 1e-9))
        if len(r) > 2: R |= {'salto_de_tono_entre_frases_st': round(float(np.mean(s)), 1) if s else 0, 'saltos_de_mas_de_1.5_st': f'{sum(q > 1.5 for q in s)} de {len(s)}', 'entre_frases_ritmo_%': round(float(np.std(r) / np.mean(r) * 100)), 'entre_frases_volumen_db': round(float(np.std(g)), 1)}
    return R


# ── el texto ──
def revisa_texto(G):
    """Señales de que el guion se escribió para leerse. El mejor audio no arregla una frase que nadie diría."""
    P = []
    for e, s in enumerate(G.get('escenas') or []):
        d = s.get('dice'); L = [d] if isinstance(d, str) else [x.get('di') or x.get('texto') or '' if isinstance(x, dict) else str(x) for x in d] if isinstance(d, list) else []
        P += [{'w': w, 'esc': e + 1, 'quien': None} for t in L for w in t.split() if llano(w)]
    O = oraciones(P); A = []
    if not O: return ['El guion no tiene "dice".']
    n = np.array([o['n'] for o in O])
    if len(O) > 5 and n.std() / n.mean() < 0.4: A.append(f'Todas las frases miden casi lo mismo ({n.min()} a {n.max()} palabras). Mezcla una larga con una de dos o tres palabras.')
    for o in O:
        t = llano(o['texto'])
        if o['n'] > 22: A.append(f'Escena {o["esc"]}: {o["n"]} palabras sin tomar aire. Pártela: «{o["texto"][:60]}…»')
        m = re.search(r'\b(asimismo|no obstante|por consiguiente|cabe (destacar|resaltar|mencionar)|dicho|dicha|el cual|la cual|los cuales|las cuales|en virtud de|con el fin de|a fin de|respecto a|es decir|adicionalmente|posteriormente|mediante|debido a que)\b', t)
        if m: A.append(f'Escena {o["esc"]}: «{m.group(0)}» se escribe, pero casi nadie lo dice.')
        if re.search(r'\d', o['texto']): A.append(f'Escena {o["esc"]}: escribe los números en letras, como se dicen: «{o["texto"][:60]}»')
    sueltas = list(dict.fromkeys(f'«{o["texto"]}»' for o in O if o['n'] <= 2 and o['fin'] in '.…'))
    if sueltas: A.append(f'Frases de una o dos palabras: {", ".join(sueltas[:5])}. La voz suele decirlas más graves y a veces las pronuncia mal. Únelas con una coma a la de al lado; deja sueltas solo las que deban golpear.')
    if len(O) > 6 and not any(o['fin'] in '?!…' for o in O): A.append('No hay ni una pregunta, exclamación o puntos suspensivos: la voz no tiene de dónde cambiar.')
    return A or ['Suena hablado: no encontré frases de texto escrito.']


def lee_audio(f):
    try:
        import av
    except ImportError:
        with wave.open(str(f)) as w:
            if w.getframerate() != SR or w.getsampwidth() != 2: raise SystemExit('Para abrir este audio instala av: pip install av')
            return np.frombuffer(w.readframes(w.getnframes()), '<i2').reshape(-1, w.getnchannels()).mean(1) / 32768
    c = av.open(str(f)); r = av.AudioResampler(format='flt', layout='mono', rate=SR)
    return np.concatenate([q.to_ndarray().ravel() for fr in c.decode(c.streams.audio[0]) for q in r.resample(fr)]).astype(np.float64)


def lee_srt(f):
    s = lambda t: (lambda h, m, x: int(h) * 3600 + int(m) * 60 + float(x.replace(',', '.')))(*t.strip().split(':')); T, W = [], []
    for b in re.split(r'\n\s*\n', Path(f).read_text('utf-8-sig').replace('\r', '')):
        L = b.strip().split('\n'); i = next((i for i, l in enumerate(L) if '-->' in l), None)
        if i is None: continue
        a, z = map(s, L[i].split('-->')); ws = [w for w in ' '.join(L[i + 1:]).split() if llano(w)]; c = np.cumsum([0] + [len(w) + 1 for w in ws])
        for w, p, q in zip(ws, c, c[1:]): T.append((a + (z - a) * p / c[-1], a + (z - a) * q / c[-1])); W.append(w)
    return T, W


def guarda(f, x):
    pico = float(np.abs(x).max()) or 1; x = x * min(1.0, 0.95 / pico)
    with wave.open(str(f), 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())


def escribe_srt(f, T, W):
    h = lambda s: f'{int(s // 3600):02d}:{int(s % 3600 // 60):02d}:{s % 60:06.3f}'.replace('.', ',')
    Path(f).write_text(''.join(f'{i + 1}\n{h(a)} --> {h(b)}\n{w}\n\n' for i, ((a, b), w) in enumerate(zip(T, W))), 'utf-8')


def main():
    A = argparse.ArgumentParser(description='Humaniza una voz de IA, la mide o revisa el texto.'); A.add_argument('orden', choices=['aplica', 'mide', 'texto']); A.add_argument('archivo'); A.add_argument('srt', nargs='?'); A.add_argument('salida', nargs='?')
    A.add_argument('--nivel', default='natural', choices=list(NIVELES)); A.add_argument('--semilla', type=int, default=1); A.add_argument('--sin-respiracion', action='store_true'); a = A.parse_args()
    if a.orden == 'texto':
        print('\n'.join(revisa_texto(json.loads(Path(a.archivo).read_text('utf-8-sig'))))); return
    x = lee_audio(a.archivo); T, W = lee_srt(a.srt) if a.srt else (None, None)
    if a.orden == 'mide':
        print(json.dumps(mide(x, T, W), ensure_ascii=False, indent=1)); return
    if not (T and a.salida): A.error('faltan los subtítulos (.srt) de ese audio y la carpeta de salida. Los saca voz.py, CapCut o Whisper.')
    op = opciones({'nivel': a.nivel, 'semilla': a.semilla, 'respira': not a.sin_respiracion}); P = [{'w': w, 'esc': 0, 'quien': None} for w in W]; O = dirige(P, op); F, _ = melodia(x)
    y, T2, n = acaba(x, T, P, O, op, agudo=bool((F > 0).any() and np.median(F[F > 0]) > 160)); s = Path(a.salida); s.mkdir(parents=True, exist_ok=True); guarda(s / 'voz.wav', y); escribe_srt(s / 'voz.srt', T2, W)
    print('antes:  ', mide(x, T, W)); print('después:', mide(y, T2, W)); print(f'{n} respiraciones · {s / "voz.wav"} · {s / "voz.srt"}')


if __name__ == '__main__':
    main()
