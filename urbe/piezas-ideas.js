// Urbe · piezas para explicar ideas: palabras en bloques, un libro, la planta que cambia, la idea que guarda adentro su contrario,
// el objeto que se vacía, lo que aparece y desaparece, y la torre que conserva sus capas. Todo en metros y como función del tiempo.
(function () {
  'use strict';
  const B = window.MaquetaPiezas, U = window.UrbePiezas, { caras, oscuro, claro, clamp } = B, { sin, cos, PI, round, max, min, hypot } = Math, { K, porFases, esfera, partes, plan, matriz: M } = U;
  const NADA = M(0, 0, 0, 1, 0.0001), suave = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, va = (p, t) => suave((t - p.de) / p.dur), salta = (u) => { u = clamp(u); return 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2; };
  // gira: primero se inclina `incl` hacia +x, luego gira `a` alrededor del eje vertical y al final se traslada
  const gira = (a, incl, x, y, z, s = 1, sz = 1) => { const ca = cos(a), sa = sin(a), ci = cos(incl), si = sin(incl), k = s * sz; return [ca * ci * s, sa * ci * s, -si * s, 0, -sa * s, ca * s, 0, 0, ca * si * k, sa * si * k, ci * k, 0, x * K, y * K, z * K, 1]; };
  // cuerpo de revolución a partir de un perfil [radio, altura]
  function vuelta(m, P, col, n = 28, x = 0, y = 0) { for (let i = 1; i < P.length; i++) { const [r0, z0] = P[i - 1], [r1, z1] = P[i], l = hypot(r1 - r0, z1 - z0) || 1, nr = (z1 - z0) / l, nz = -(r1 - r0) / l, c = typeof col === 'function' ? col(i / P.length) : col; for (let j = 0; j < n; j++) { const a = j / n * 2 * PI, b = (j + 1) / n * 2 * PI, q = (a + b) / 2; m.cara([[x + cos(a) * r0, y + sin(a) * r0, z0], [x + cos(b) * r0, y + sin(b) * r0, z0], [x + cos(b) * r1, y + sin(b) * r1, z1], [x + cos(a) * r1, y + sin(a) * r1, z1]], [cos(q) * nr, sin(q) * nr, nz], c); } } }
  // hoja o pétalo: nace en el origen, sube por z y se curva hacia +x en la punta; `copa` lo ahueca
  function petalo(m, largo, ancho, copa, curva, col, punta) { const n = 9, k = 6, P = (i, j) => { const u = i / n, v = j / k * 2 - 1, w = ancho / 2 * sin(PI * min(1, 0.06 + u * 0.94)) ** 0.7 * (0.55 + 0.45 * u); return [curva * u * u - copa * v * v * w * 0.9 + 0.02 * sin(u * 9), v * w, largo * u]; }; for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a = P(i, j), b = P(i, j + 1), c = P(i + 1, j + 1), d = P(i + 1, j), p = c.map((q, e) => q - a[e]), q = d.map((g, e) => g - b[e]), N = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], l = hypot(...N) || 1, s = N[0] > 0 ? -1 / l : 1 / l; m.cara([a, b, c, d], [N[0] * s, N[1] * s, N[2] * s + 0.35], i > n * 0.62 && punta ? punta : i < 2 ? oscuro(col, 0.08) : col); } }
  // perfil suavizado: cinco puntos entre cada par (Catmull-Rom)
  const fina = (P) => { const S = [P[0]], q = (i) => P[max(0, min(P.length - 1, i))]; for (let i = 1; i < P.length; i++) for (let k = 1; k <= 5; k++) { const t = k / 5, [a, b, c, d] = [q(i - 2), q(i - 1), q(i), q(i + 1)]; S.push([0, 1].map((e) => max(e ? -9 : 0.001, 0.5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t * t + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t ** 3)))); } return S; };
  const PERFIL = fina([[0.02, 0.16], [0.35, 0.02], [0.7, 0.12], [0.98, 0.5], [1.12, 0.95], [1.1, 1.35], [0.9, 1.72], [0.55, 1.88], [0.25, 1.82], [0.02, 1.66]]);
  const fruta = (m, r, col) => vuelta(m, PERFIL.map(([a, b]) => [a * r, b * r]), col, 44);
  function rabo(m, r) { vuelta(m, [[0.07 * r, 1.66 * r], [0.05 * r, 2.35 * r], [0.01, 2.36 * r]], '#6b4a2c', 10); { const y = 0; const P = []; for (let i = 0; i <= 10; i++) { const u = i / 10; P.push([u * 1.05 * r, y + (0.09 * (1 - u) + sin(u * PI) * 0.22) * r, 2.1 * r + sin(u * PI * 0.8) * 0.25 * r]); } for (let i = 0; i < 10; i++) { const a = P[i], b = P[i + 1]; m.cara([a, b, [b[0], -b[1], b[2]], [a[0], -a[1], a[2]]], [0, 0, 1], '#5f9a45'); } } }
  function peana(m, r, h) { vuelta(m, [[r * 1.12, 0], [r * 1.12, h * 0.18], [r, h * 0.2], [r, h * 0.86], [r * 1.08, h * 0.88], [r * 1.08, h], [0.01, h]], '#e9e4d8', 40); }

  // ── Palabras en bloques ── una torre de palabras; `cae` la desarma
  porFases('palabras apiladas', { w: 8, d: 3.4, alto: 2.7 }, (o, R, nueva) => {
    const [L, f] = partes(nueva), W = (Array.isArray(o.palabras) ? o.palabras : ['TESIS']).slice(0, 6), C = o.colores || ['#2b6fb4', '#d3582f', '#1f7a4d'], c = plan(o.cae), s = plan(o.llegan), h = o.alto; let k = 0;
    W.forEach((w, i) => { const col = C[i % C.length], lado = i % 2 ? -1 : 1, t0 = c.de + (W.length - 1 - i) * 0.12, e0 = o.llegan ? s.de + i * s.cada : -9, z = i * (h + 0.04) + h / 2, m = f('palabra' + ++k, (t) => { const u = max(0, t - t0), e = clamp((t - e0) / 0.35), x = lado * (1 - Math.exp(-2.2 * u)) * (i ? 4.6 : 0.8), giro = lado * min(i ? PI / 2 : PI, u * (i ? 3.2 : 4.2)), piso = Math.abs(sin(giro)) * o.w / 2 + Math.abs(cos(giro)) * h / 2, Z = z + (t < e0 ? 400 : 22 * (1 - e * e)); const zz = u ? Z + 5 * u - 15 * u * u : Z; return gira(0, giro, x, (1 - Math.exp(-2 * u)) * (i === 0 ? 4.5 : i === 1 ? -1.5 : -0.5), u ? max(piso, zz) : zz); }); m.caja(-o.w / 2, -o.d / 2, -h / 2, o.w, o.d, h, col); const F = caras(-o.w / 2, -o.d / 2, o.w / 2, o.d / 2); m.letrero(F.y, 0.35, -h * 0.34, o.w - 0.7, h * 0.68, 0.05, String(w), col, '#ffffff'); });
    return L;
  }, { claves: ['palabras', 'colores', 'cae', 'llegan', 'alto'], tope: 20, tiempos: [['cae', 'desde'], ['llegan', 'desde']] });

  // ── Libro cerrado, de pie ──
  porFases('libro de pie', { w: 7, d: 2, h: 10 }, (o, R, nueva) => { const [L, f] = partes(nueva), m = f('libro'), x = -o.w / 2, y = -o.d / 2, c = o.color || '#7a2f2a'; m.caja(x + 0.1, y + 0.2, 0.2, o.w - 0.35, o.d - 0.4, o.h - 0.4, '#efe6d2'); m.caja(x, y, 0, o.w, 0.2, o.h, c); m.caja(x, y + o.d - 0.2, 0, o.w, 0.2, o.h, c); m.caja(x, y, 0, 0.22, o.d, o.h, oscuro(c, 0.12)); const F = caras(x, y, x + o.w, y + o.d); for (const [u, z, w, h] of [[0.5, 0.5, o.w - 1, 0.1], [0.5, o.h - 0.6, o.w - 1, 0.1], [0.5, 0.5, 0.1, o.h - 1], [o.w - 0.6, 0.5, 0.1, o.h - 1]]) m.cara([F.y.P(u, 0.03, z), F.y.P(u + w, 0.03, z), F.y.P(u + w, 0.03, z + h), F.y.P(u, 0.03, z + h)], F.y.n, '#d9b25a'); (Array.isArray(o.titulo) ? o.titulo : [o.titulo || 'LIBRO']).slice(0, 4).forEach((t, i) => m.letrero(F.y, 0.9, o.h * 0.68 - i * 1.25, o.w - 1.8, 1.1, 0.03, String(t), c, '#f0d48a')); if (o.autor) m.letrero(F.y, 1.6, 1.3, o.w - 3.2, 0.8, 0.03, String(o.autor), c, '#f0d48a'); return L; }, { claves: ['h', 'titulo', 'autor'], tope: 10 });

  // ── La planta que cambia ── capullo → `flor` → `fruto`
  porFases('planta que cambia', { w: 6, d: 6, h: 9, petalos: 7 }, (o, R, nueva) => {
    const [L, f] = partes(nueva), a = plan(o.flor), b = plan(o.fruto), n = round(o.petalos), h = o.h, m = f('maceta'); vuelta(m, [[1.5, 0], [2.0, 2.0], [2.25, 2.0], [2.3, 2.6], [2.0, 2.6], [1.95, 2.35], [0.01, 2.4]], (u) => (u > 0.8 ? '#5b4030' : u > 0.35 ? '#c8693f' : '#b85c36'), 32);
    const eje = (u) => [0.35 * sin(u * PI), 0.2 * sin(u * PI * 1.3)], T = 14; for (let i = 0; i < T; i++) { const u = i / T, v = (i + 1) / T, [ax, ay] = eje(u), [bx, by] = eje(v), za = 2.3 + (h - 2.3) * u, zb = 2.3 + (h - 2.3) * v; for (let j = 0; j < 10; j++) { const p = j / 10 * 2 * PI, q = (j + 1) / 10 * 2 * PI, g = (p + q) / 2, r = 0.2, s = 0.2; m.cara([[ax + cos(p) * r, ay + sin(p) * r, za], [ax + cos(q) * r, ay + sin(q) * r, za], [bx + cos(q) * s, by + sin(q) * s, zb], [bx + cos(p) * s, by + sin(p) * s, zb]], [cos(g), sin(g), 0], '#4f8a3c'); } }
    [[0.28, 0.5, 3.0], [0.42, 3.5, 2.8], [0.56, 1.9, 2.3], [0.7, 5.2, 1.9]].forEach(([u, g, l], i) => { const [x, y] = eje(u); petalo(f('hoja' + i, (t) => gira(g, 0.95 + 0.05 * sin(t * 1.3 + i * 2), x, y, 2.3 + (h - 2.3) * u)), l, l * 0.5, 0.35, 0.7, '#5f9f48', '#74b358'); });
    const [cx, cy] = eje(1), abre = (t) => va(a, t), seca = (t) => clamp((t - b.de) / (b.dur * 0.55));
    for (let i = 0; i < 5; i++) petalo(f('sepalo' + i, (t) => gira((i + 0.5) / 5 * 2 * PI, 0.16 + abre(t) * 1.75, cx, cy, h - 0.1, 1)), 1.5, 0.95, 0.5, 0.25, '#4f8a3c', '#67a34e');
    for (const [c, k, l, w, col, pu, lim] of [[0, n, 3.4, 2.3, '#f08fb0', '#f9c3d4', 1.28], [1, n - 2, 2.6, 1.8, '#e8688f', '#f29bb6', 0.82]]) for (let i = 0; i < k; i++) { const g = (i + c * 0.5) / k * 2 * PI, d = R() * 0.35; petalo(f('petalo' + c + '-' + i, (t) => { const u = abre(t), s = clamp((t - b.de - d * b.dur * 0.6) / (b.dur * 0.55)); if (s >= 1) return NADA; const out = s * 1.6; return gira(g + s * 0.8, 0.1 + u * lim + 0.03 * sin(t * 1.5 + i) * u + s * 1.1, cx + cos(g) * out, cy + sin(g) * out, h - 7 * s * s, (0.62 + 0.38 * u) * (1 - 0.35 * s), 1); }), l, w, 0.5, 0.35 + c * 0.2, col, pu); }
    const e = f('centro', (t) => { const u = abre(t) * (1 - seca(t)); return u < 0.02 ? NADA : M(cx, cy, h + 0.25, 1, u); }); esfera(e, [0, 0, 0.15], 0.55, '#f2c230', 16); for (let i = 0; i < 16; i++) { const g = i / 16 * 2 * PI; esfera(e, [cos(g) * 0.75, sin(g) * 0.75, 0.55], 0.12, '#e8a51e', 8); }
    fruta(f('fruto', (t) => { const u = clamp((t - b.de - b.dur * 0.25) / (b.dur * 0.75)); return u <= 0 ? NADA : M(cx, cy, h - 0.05, 1, 0.1 + 0.9 * salta(u)); }), 1.75, (u) => (u > 0.82 ? '#b3261c' : '#d3392b')); return L;
  }, { claves: ['h', 'petalos', 'flor', 'fruto'], tope: 60, tiempos: [['flor', 'desde'], ['fruto', 'desde']] });

  // ── La idea y su contrario ── un cubo entero; `abre` lo parte desde adentro y sale la esfera; `une` arma algo más grande con los dos
  porFases('idea y contrario', { w: 7, d: 7 }, (o, R, nueva) => {
    const [L, f] = partes(nueva), a = plan(o.abre), b = plan(o.une), l = o.w, q = l / 2, col = o.color || '#2b6fb4', otro = o.contrario || '#ee7a2c', zc = 2 + l / 2; peana(f('peana'), l * 0.62, 1.6);
    for (let i = 0; i < 8; i++) { const s = [i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1], g = (R() - 0.5) * 2.4, y = (R() - 0.5) * 1.6; const m = f('parte' + i, (t) => { const pre = clamp((t - a.de + 0.9) / 0.9), v = t < a.de ? 0 : 1 - (1 - clamp((t - a.de) / a.dur)) ** 3, w = va(b, t), tem = pre * (v < 0.01 ? 0.06 : 0) * sin(t * 60 + i), k = q / 2 + pre * 0.07 + tem + (q * 1.05 + 0) * v * (1 - w) + 1.35 * w, lado = 1 + 0.35 * v * (1 - w); return gira(g * v * (1 - w), y * v * (1 - w) * 0.6, s[0] * k * lado, s[1] * k * lado, zc - 0.4 + 1.35 * w + s[2] * k * (v ? 1 + 0.15 * v * (1 - w) : 1) + (v * (1 - w)) * 0.5); });
      const e = q / 2; for (let ax = 0; ax < 3; ax++) for (const sg of [-1, 1]) { const n = [0, 0, 0]; n[ax] = sg; const u = (ax + 1) % 3, w = (ax + 2) % 3, P = (A, D) => { const p = [0, 0, 0]; p[ax] = sg * e; p[u] = A * e; p[w] = D * e; return p; }; m.cara([P(-1, -1), P(1, -1), P(1, 1), P(-1, 1)], n, sg === s[ax] ? col : oscuro(col, 0.3)); } }
    const m = f('contrario', (t) => { const v = clamp((t - a.de) / (a.dur * 0.8)), w = va(b, t); return M(0, 0, zc - 0.4 + 1.35 * w, 1, t < a.de - 0.9 ? 0.0001 : 0.5 + 0.5 * salta(v) - 0.1 * w + 0.015 * sin(t * 3)); }); esfera(m, [0, 0, 0], l * 0.36, otro, 34); return L;
  }, { claves: ['abre', 'une', 'contrario'], tope: 20, tiempos: [['abre', 'desde'], ['une', 'desde']] });

  // ── Lo que queda al quitarle todo ── fruta roja → `color` → `forma` → `nada`: solo queda la peana
  porFases('objeto que se vacia', { w: 6, d: 6 }, (o, R, nueva) => {
    const [L, f] = partes(nueva), c = plan(o.colorfuera), b = plan(o.formafuera), n = plan(o.nada), z = 3.2, r = 3; peana(f('peana'), 3.3, z); const pop = (t, d) => 1 + 0.09 * Math.exp(-6 * max(0, t - d)) * sin(max(0, t - d) * 22);
    const A = f('entera', (t) => (t < c.de ? M(0, 0, z) : NADA)); fruta(A, r, (u) => (u > 0.82 ? '#b3261c' : '#d3392b')); rabo(A, r); const Bq = f('blanca', (t) => (t >= c.de && t < b.de ? M(0, 0, z, 1, pop(t, c.de)) : NADA)); fruta(Bq, r, '#f3f1ec'); vuelta(Bq, [[0.07 * r, 1.66 * r], [0.05 * r, 2.35 * r], [0.01, 2.36 * r]], '#e6e3dc', 10);
    esfera(f('bola', (t) => { if (t < b.de) return NADA; const u = clamp((t - n.de) / n.dur), s = (1 - suave(u)) * pop(t, b.de); return s < 0.01 ? NADA : M(0, 0, z + 2.9 + u * 0.4, 1, s); }), [0, 0, 0], 2.9, '#f7f5f0', 36); return L;
  }, { claves: ['colorfuera', 'formafuera', 'nada'], tope: 12, tiempos: [['colorfuera', 'desde'], ['formafuera', 'desde'], ['nada', 'desde']] });

  // ── Devenir ── una cuadrícula donde cada bloque aparece y desaparece sin parar
  porFases('devenir', { w: 26, d: 26, n: 11, alto: 7 }, (o, R, nueva) => {
    const [L, f] = partes(nueva), n = max(3, min(14, round(o.n))), l = o.w / n, m = f('base'); m.caja(-o.w / 2 - 0.6, -o.d / 2 - 0.6, 0, o.w + 1.2, o.d + 1.2, 0.7, '#e9e4d8'); const C = ['#2b6fb4', '#3f8fd0', '#ee7a2c', '#f2a24e', '#2f9a6a'];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = -o.w / 2 + (i + 0.5) * l, y = -o.d / 2 + (j + 0.5) * l, d = hypot(x * 0.8 + 3, y - 2), q = f('bloque' + i + '-' + j, (t) => { const s = 0.5 + 0.5 * sin(t * 2.6 - d * 0.42), e = clamp((t - 0.02 - d * 0.02) / 0.5), h = s * s * e; return h < 0.012 ? NADA : M(x, y, 0.7, h, 1); }), a = l * 0.42; q.caja(-a, -a, 0, 2 * a, 2 * a, o.alto, C[Math.floor(R() * C.length)]); }
    return L;
  }, { claves: ['n', 'alto'], tope: 220 });

  // ── Cancelar y conservar ── cada idea cae, se aplasta y se vuelve el piso de la siguiente
  porFases('capas que quedan', { w: 7, d: 7, n: 3, capa: 1.5 }, (o, R, nueva) => {
    const [L, f] = partes(nueva), p = plan(o.pon), n = max(1, min(12, round(o.n))), C = o.colores || ['#2b6fb4', '#ee7a2c', '#2f9a6a', '#c8344a', '#f2a81e', '#7a55a8'], a = o.w / 2, H = 5, z0 = 1.2; peana(f('peana'), o.w * 0.78, z0);
    for (let i = 0; i < n; i++) { const t0 = p.de + i * p.cada, t1 = i < n - 1 ? t0 + p.cada : 1e9, m = f('capa' + i, (t) => { const e = clamp((t - t0) / 0.38), golpe = clamp((t - t1 - 0.36) / 0.22), k = 1 - (1 - o.capa / H) * (1 - (1 - golpe) ** 2), g = t > t0 + 0.38 && t < t1 ? 1 - 0.09 * Math.exp(-7 * (t - t0 - 0.38)) * cos((t - t0 - 0.38) * 20) : 1; return t < t0 ? M(0, 0, 400) : M(0, 0, z0 + i * o.capa + 30 * (1 - e * e), k * g); }); m.caja(-a, -a, 0, 2 * a, 2 * a, H, C[i % C.length]); }
    return L;
  }, { claves: ['n', 'capa', 'pon', 'colores'], tope: 16, tiempos: [['pon', 'desde']] });
})();
