// Urbe · el suelo que se hunde: arcilla con agua que se drena y se aplasta, la entrada de un edificio que queda arriba
// mientras el andén baja, y un tubo que se parte. Todo en metros y como función del tiempo. Son esquemas: exageran para que se vea.
(function () {
  'use strict';
  const B = window.MaquetaPiezas, U = window.UrbePiezas, { MAT, CATALOGO: C, caras, oscuro, claro, clamp } = B, { PI, sin, cos, round, max, min } = Math, { K, porFases, tubo, ladrillo } = U, { esfera } = U;
  const CAMPOS = 14, AGUA = '#3f9fd8', ROJO = '#d3261f', CONC = '#b9b6ae', TIERRA = '#8a6a4b';
  const suave = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
  const plan = (v, m = 0) => { const q = v && typeof v === 'object' ? v : {}; return { de: q.desde == null ? 1e9 : +q.desde, dur: max(0.05, +q.dur || 2), m: q.m == null ? m : +q.m, ya: +q.ya || 0, cada: +q.cada || 0.4, n: +q.n || 0 }; };
  const va = (p, t) => suave((t - p.de) / p.dur), cuanto = (p, t) => p.ya + (p.m - p.ya) * va(p, t);   // ya: lo que había bajado antes de la escena
  // matriz por columnas: escala en z y traslado, en metros
  const M = (x, y, z, sz = 1, s = 1) => [s, 0, 0, 0, 0, s, 0, 0, 0, 0, s * sz, 0, x * K, y * K, z * K, 1];
  const lista = (nueva) => { const L = []; return [L, (nombre, mueve) => { const malla = nueva(); L.push({ nombre, modo: 'crece', piv: [0, 0, 0], malla, ...(mueve ? { mueve } : {}) }); return malla; }]; };
  // mete otra pieza del catálogo dentro de una malla, en su sitio
  function mete(m, nueva, q) {
    const c = Object.hasOwn(C, q.pieza) && C[q.pieza]; if (!c || c.fases || c.vehiculo) return; const t = nueva(), g = (q.giro || 0) * PI / 180, a = cos(g), b = sin(g); c.hace(t, { ...c.def, semilla: 1, ...q });
    for (let i = 0; i < t.v.length; i += CAMPOS) { const v = t.v.slice(i, i + CAMPOS), x = v[0] / K, y = v[1] / K, nx = v[3], ny = v[4]; v[0] = x * a - y * b + (q.x || 0); v[1] = x * b + y * a + (q.y || 0); v[2] = v[2] / K + (q.z || 0); v[3] = nx * a - ny * b; v[4] = nx * b + ny * a; if (v[11] !== MAT.texto) for (const j of [9, 10, 12, 13]) v[j] /= K; for (const n of v) m.v.push(n); }
    m.alto = max(m.alto, t.alto / K);
  }
  // mancha sin filo: `hoja` dibuja un borde claro, que en piezas pequeñas se ve como un recuadro
  const plana = (m, F, u, z, w, h, o, col) => m.cara([F.P(u, o, z), F.P(u + w, o, z), F.P(u + w, o, z + h), F.P(u, o, z + h)], F.n, col);
  // cara cortada de una capa: el color y unas vetas
  function capa(m, R, o, z, h, col, grano) { const x0 = -o.w / 2, y0 = -o.d / 2; m.caja(x0, y0, z, o.w, o.d, h, col, { lado: col }); const F = caras(x0, y0, x0 + o.w, y0 + o.d); for (const [f, L] of [[F.y, o.w], [F.x, o.d]]) for (let i = 0, n = round(L * h / (grano ? 2.4 : 4)); i < n; i++) { const w = grano ? 0.16 + R() * 0.2 : 0.5 + R() * 1.6; plana(m, f, R() * (L - w), z + 0.1 + R() * max(0.05, h - 0.35), w, grano ? w * 0.8 : 0.08, 0.01 + i * 1e-5, R() < 0.5 ? oscuro(col, 0.13) : claro(col, 0.13)); } }

  // ── Corte del suelo ── arena abajo, arcilla con agua, y la ciudad encima. `baja` aplasta la arcilla; `agua` la saca por el pozo.
  porFases('suelo blando', { w: 34, d: 16, arena: 4, arcilla: 14, relleno: 1.2, gotas: 64 }, (o, R, nueva) => {
    const [L, f] = lista(nueva), b = plan(o.baja), g = plan(o.agua), cae = plan(o.cae), za = o.arena, H = za + o.arcilla, top = H + o.relleno, x0 = -o.w / 2, yf = o.d / 2, B0 = (t) => cuanto(b, t), pz = typeof o.pozo === 'number' ? o.pozo : null, quieto = (t) => M(0, 0, -B0(t));
    capa(f('arena'), R, o, 0, za, '#c9a86a', true);
    { const m = f('arcilla', (t) => { const k = 1 - B0(t) / o.arcilla; return M(0, 0, za * (1 - k), k); }); capa(m, R, o, za, o.arcilla, o.color || '#75806f'); }
    { const m = f('superficie', quieto); capa(m, R, { ...o, w: o.w + 0.06, d: o.d + 0.06 }, H, o.relleno * 0.75, TIERRA); m.caja(x0 - 0.05, -yf - 0.05, H + o.relleno * 0.75, o.w + 0.1, o.d + 0.1, o.relleno * 0.25, o.pasto ? '#7fa35c' : '#b4b1a8'); let k = 0; for (const q of Array.isArray(o.encima) ? o.encima : []) { if (q.cae) { const i = k++, t0 = cae.de + i * cae.cada; mete(f('encima' + i, (t) => { const u = clamp((t - t0) / 0.45); return M(0, 0, t < t0 ? 400 : 60 * (1 - u * u) - B0(t)); }), nueva, { ...q, z: top }); } else mete(m, nueva, { ...q, z: top }); } }
    // lo que está sobre pilotes no baja: los pilotes llegan a la arena
    for (const q of Array.isArray(o.firme) ? o.firme : []) { const m = f('firme'), w = q.w || 10, d = q.d || 8, x = q.x || 0, y = q.y || 0; mete(m, nueva, { ...q, z: top }); m.caja(x - w / 2 - 0.3, y - d / 2 - 0.3, H - 0.6, w + 0.6, d + 0.6, o.relleno + 0.6, CONC); const n = q.pilotes || 4; for (let i = 0; i < n; i++) tubo(m, x - w / 2 + 0.7 + i * (w - 1.4) / max(1, n - 1), yf + 0.12, 1.2, H - 0.4, 0.42, 0.42, '#dcd8cf', 16); m.caja(x - w / 2 - 0.3, y + d / 2, H - 0.6, w + 0.6, max(0.1, yf + 0.5 - y - d / 2), 1.1, CONC); }
    if (pz != null) { const m = f('pozo'), y = yf + 0.3; tubo(m, pz, y, za * 0.35, top + 1.3, 0.3, 0.3, '#5b666c', 14); for (let z = za * 0.4; z < za * 0.95; z += 0.35) m.caja(pz - 0.34, y - 0.34, z, 0.68, 0.68, 0.1, '#2f383c'); const q = f('bomba', quieto); q.caja(pz - 1.1, yf - 1.5, top, 2.2, 1.7, 0.25, '#8f9698'); q.caja(pz - 0.75, yf - 1.2, top + 0.25, 1.5, 1.1, 1.2, '#2b6fb4'); tubo(q, pz + 1.2, yf - 0.7, top + 0.2, top + 1.0, 0.22, 0.22, '#5b666c', 12); q.caja(pz, yf - 0.9, top + 0.75, 4.2, 0.36, 0.36, '#5b666c'); }
    // cada gota: quieta en la arcilla; después baja a la arena, va al pozo y sube por el tubo
    const N = round(o.gotas); for (let i = 0; i < N; i++) {
      const gx = x0 + 1 + (i + R()) / N * (o.w - 2), u0 = R(), gz = 0.6 + R() * (o.arcilla - 1.2), r = 0.2 + R() * 0.16, t0 = g.de + ((i * 0.381966) % 1) * g.dur, px = pz == null ? gx : pz, y = yf + 0.12;
      esfera(f('gota' + i, (t) => { const k = 1 - B0(t) / o.arcilla, z = za + gz * k; let v = t - t0; if (g.ya) return M(0, 0, 0, 1, 0.0001); if (v <= 0) return M(gx, y, z + 0.05 * sin(t * 2 + i)); const a = 0.35 + gz * 0.03; if (v < a) return M(gx, y, z + (za * 0.6 - z) * (v / a) ** 2, 1.25); v -= a; const d2 = pz == null ? 0.01 : 0.15 + Math.abs(px - gx) * 0.03; if (v < d2) return M(gx + (px - gx) * suave(v / d2), y + 0.55 * suave(v / d2), za * 0.6); v = (v - d2) / 0.7; return v < 1 && pz != null ? M(px, yf + 0.68, za * 0.6 + (top + 0.8 - za * 0.6) * v) : M(0, 0, 0, 1, 0.0001); }), [0, 0, 0], r * (0.9 + u0 * 0.2), AGUA, 10);
    }
    if (o.nivel) { const m = f('nivel'), z = top + 0.05, X = typeof o.nivel === 'number' ? o.nivel : o.w / 2 + 1; for (const s of [-1, 1]) { const x = s * X; m.caja(x - 0.16, yf + 0.2, 0, 0.32, 0.32, top + 1.6, '#f1efe8'); for (let q = 0.6; q < top + 1.4; q += 1.2) m.caja(x - 0.18, yf + 0.18, q, 0.36, 0.36, 0.6, ROJO); } m.caja(-o.w / 2 - 1, yf + 0.06, z - 0.07, o.w + 2, 0.14, 0.14, ROJO); }
    return L;
  }, { claves: ['arena', 'arcilla', 'relleno', 'gotas', 'baja', 'agua', 'cae', 'encima', 'firme', 'pozo', 'nivel', 'pasto'], tope: 400, tiempos: [['baja', 'desde'], ['agua', 'desde'], ['cae', 'desde']] });

  // ── La entrada de un edificio ── la fachada se queda; el andén baja y deja ver el cimiento. La fachada mira a +y.
  porFases('entrada', { w: 9, d: 5, alto: 6 }, (o, R, nueva) => {
    const [L, f] = lista(nueva), b = plan(o.baja, 0.35), e = plan(o.escalones), w = o.w, W = 1.3, x0 = -w / 2, m = f('fachada'), F = caras(x0, -0.4, x0 + w, 0), c = o.color || '#a4563c', H = 2.35;
    const muro = (x, z, a, h) => m.caja(x, -0.4, z, a, 0.4, h, c, { mat: MAT.ladrillo || 0 }); muro(x0, 0, w / 2 - W / 2, o.alto); muro(W / 2, 0, w / 2 - W / 2, o.alto); muro(-W / 2, H, W, o.alto - H); for (const [a, z, l, h] of [[0, 0, w / 2 - W / 2 - 0.05, o.alto], [w / 2 + W / 2 + 0.05, 0, w / 2 - W / 2 - 0.05, o.alto], [0, H, w, o.alto - H]]) plana(m, F.y, a, z, l, h, 0.002, c);
    for (let z = 0.09, i = 0; z < o.alto; z += 0.09, i++) for (const [a, l] of z < H ? [[0, w / 2 - W / 2], [w / 2 + W / 2, w / 2 - W / 2]] : [[0, w]]) plana(m, F.y, a, z, l, 0.012, 0.004, oscuro(c, 0.2));
    m.caja(-W / 2, -0.32, 0, W, 0.06, H, '#2f4a44'); m.caja(-0.02, -0.25, 0.05, 0.04, 0.02, H - 0.1, '#1d2f2b'); for (const s of [-1, 1]) { m.caja(s * 0.33 - 0.22, -0.25, 1.0, 0.44, 0.015, 1.15, '#a9c6cc', { mat: MAT.ventana }); m.caja(s * 0.1 - 0.02, -0.25, 0.95, 0.04, 0.06, 0.3, '#d9b44a'); m.caja(s * W / 2 - 0.06, -0.05, 0, 0.12, 0.1, H + 0.1, '#e9e4d8'); }
    m.caja(-W / 2 - 0.06, -0.05, H, W + 0.12, 0.12, 0.14, '#e9e4d8'); m.caja(-W / 2 - 0.1, -0.05, -0.12, W + 0.2, 0.3, 0.12, '#d8d3c6');
    for (const s of [-1, 1]) { const x = s * 2.75; m.caja(x - 0.85, -0.02, 1.0, 1.7, 0.05, 1.5, '#e9e4d8'); m.caja(x - 0.75, 0.0, 1.1, 1.5, 0.05, 1.3, '#7f9aa3', { mat: MAT.ventana }); for (let q = -0.6; q <= 0.61; q += 0.3) m.caja(x + q - 0.015, 0.08, 1.05, 0.03, 0.03, 1.4, '#33393d'); }
    m.caja(-0.32, 0.0, H + 0.25, 0.64, 0.03, 0.3, '#1f3d6b'); m.caja(x0, -0.4, -2, w, 0.4, 2, CONC); for (let i = 0; i < 26; i++) { const a = 0.05 + R() * 0.3; plana(m, F.y, R() * (w - a), -0.05 - R() * 0.7, a, 0.02 + R() * 0.05, 0.004 + i * 1e-5, R() < 0.5 ? oscuro(CONC, 0.12) : claro(CONC, 0.1)); }
    if (o.nivel !== false) { m.caja(x0, 0.0, -0.012, w / 2 - W / 2 - 0.12, 0.02, 0.024, ROJO); m.caja(W / 2 + 0.12, 0.0, -0.012, w / 2 - W / 2 - 0.12, 0.02, 0.024, ROJO); }
    const s = f('anden', (t) => M(0, 0, -cuanto(b, t))), n = round(w / 0.6), l = w / n, v = round((o.d - 1.6) / 0.6); s.caja(x0, 0.003, -0.3, w, o.d - 1.6, 0.27, '#8e8b83'); for (let i = 0; i < n; i++) for (let j = 0; j < v; j++) s.caja(x0 + i * l + 0.01, 0.003 + j * 0.6 + 0.01, -0.03, l - 0.02, 0.58, 0.03, claro('#b3aea2', R() * 0.12)); s.caja(x0, o.d - 1.6, -0.3, w, 0.18, 0.3, '#d2cfc6'); s.caja(-30, o.d - 1.42, -0.4, 60, 40, 0.24, '#4a4d50');
    if (o.regla) { const q = f('regla'), x = typeof o.regla === 'number' ? o.regla : 1.25; q.caja(x, 0.004, -0.3, 0.07, 0.03, 0.3, '#f2c230'); for (let i = 0; i <= 30; i++) q.caja(x, 0.03, -i * 0.01 - 0.001, i % 5 ? 0.02 : 0.042, 0.008, 0.002, '#2b2b2b'); }
    for (let i = 0; i < e.n; i++) { const p = b.m / (e.n + 1), t0 = e.de + i * e.cada, z = -b.m; const q = f('escalon' + i, (t) => { const u = suave((t - t0) / 0.28); return u <= 0 ? M(0, 0, -50) : M(0, 0, 0.9 * (1 - u)); }), fondo = (e.n - i) * 0.32; q.caja(-W / 2 - 0.25, 0.01, z + i * p, W + 0.5, fondo, p, i % 2 ? '#d9d4c8' : '#cfcabd'); q.caja(-W / 2 - 0.25, fondo - 0.03, z + (i + 1) * p - 0.02, W + 0.5, 0.05, 0.022, '#f2c230'); }
    return L;
  }, { claves: ['baja', 'escalones', 'regla', 'nivel'], tope: 40, tiempos: [['baja', 'desde'], ['escalones', 'desde']] });

  // ── El tubo que se parte ── a la izquierda, el edificio firme; a la derecha, la calle que baja.
  porFases('tubo roto', { w: 9, d: 3, alto: 2.6 }, (o, R, nueva) => {
    const [L, f] = lista(nueva), b = plan(o.baja, 0.45), h = o.alto, w = o.w / 2, y = o.d / 2, zt = h * 0.48, roto = b.de + b.dur * 0.45, q1 = f('firme'), q2 = f('calle', (t) => M(0, 0, -cuanto(b, t)));
    const lado = (m, x, col) => { m.caja(x, -y, -1.5, w, o.d, h + 1.5, col, { lado: col }); for (let i = 0; i < 70; i++) { const a = 0.05 + R() * 0.22, u = 0.05 + R() * (w - 0.4), z = R() * (h - 0.2); plana(m, caras(x, -y, x + w, y).y, u, z, a, a * 0.3, 0.004 + i * 1e-5, R() < 0.5 ? oscuro(col, 0.16) : claro(col, 0.14)); } };
    lado(q1, -w, '#7a6048'); lado(q2, 0, '#80664d'); q1.caja(-w, -y, h, w, o.d, 0.35, CONC); q1.caja(-w, -y, h + 0.35, w - 0.15, o.d - 1.3, 5, '#a4563c', { mat: MAT.ladrillo || 0 }); for (let z = 0.12; z < 5; z += 0.12) plana(q1, caras(-w, -y, -0.15, y - 1.3).y, 0, h + 0.35 + z, w - 0.15, 0.014, 0.006, '#7d3f29');
    q2.caja(0, -y, h, w, o.d, 0.12, '#6b6862'); q2.caja(0, -y, h + 0.12, w, o.d, 0.2, '#45484b');
    const cano = (m, x, a) => { const n = 18, r = 0.3; for (let i = 0; i < n; i++) { const p = i / n * 2 * PI, q = (i + 1) / n * 2 * PI, k = (p + q) / 2, Y = y + 0.18, P = (ang, X) => [X, Y + cos(ang) * r, zt + sin(ang) * r]; m.cara([P(p, x), P(p, x + a), P(q, x + a), P(q, x)], [0, cos(k), sin(k)], '#5d8fa8'); m.tri([x < 0 ? x + a : x, Y, zt], P(p, x < 0 ? x + a : x), P(q, x < 0 ? x + a : x), [x < 0 ? 1 : -1, 0, 0], '#22343d'); } for (let X = x + 0.8; X < x + a - 0.3; X += 1.5) m.caja(X, y - 0.16, zt - 0.36, 0.16, 0.7, 0.72, '#41687c'); }; cano(q1, -w, w - 0.02); cano(q2, 0.02, w - 0.02);
    for (let i = 0; i < 90; i++) { const s0 = R(), vx = (R() - 0.5) * 2.4, vy = 0.9 + R() * 1.3, vz = 0.8 + R() * 2.6, r = 0.03 + R() * 0.05; esfera(f('chorro' + i, (t) => { const v = t - roto - s0 * 0.7; if (v < 0) return M(0, 0, 0, 1, 0.0001); const u = v % 0.8; return M(u * vx, y + 0.25 + u * vy, zt - 0.1 - cuanto(b, t) / 2 + u * vz - 5 * u * u); }), [0, 0, 0], r, AGUA, 8); }
    return L;
  }, { claves: ['baja'], tope: 40, tiempos: [['baja', 'desde']] });

  // ── La grieta ── una pared con ventana; la grieta baja de la esquina, en escalera por las juntas
  porFases('muro agrietado', { w: 7, d: 0.4, alto: 4.6 }, (o, R, nueva) => {
    const [L, f] = lista(nueva), g = plan(o.grieta), m = f('muro'), x0 = -o.w / 2, y = o.d / 2, c = o.color || '#d9c9a4', F = caras(x0, -y, -x0, y); m.caja(x0, -y, 0, o.w, o.d, o.alto, c); m.caja(x0, y, 0, o.w, 0.05, 0.5, '#7a5a48'); m.caja(-2.5, y - 0.02, 1.7, 1.9, 0.09, 1.7, '#f1ece0'); m.caja(-2.38, y + 0.03, 1.82, 1.66, 0.06, 1.46, '#6f8f9c', { mat: MAT.ventana }); m.caja(-1.58, y + 0.05, 1.82, 0.06, 0.06, 1.46, '#f1ece0'); m.caja(-2.6, y, 1.6, 2.1, 0.22, 0.1, '#cfc7b6');
    for (let i = 0; i < 40; i++) { const a = 0.1 + R() * 0.5; plana(m, F.y, R() * (o.w - a), 0.6 + R() * (o.alto - 0.8), a, 0.02 + R() * 0.1, 0.002 + i * 1e-5, R() < 0.5 ? oscuro(c, 0.04) : claro(c, 0.06)); }
    // grieta: una línea quebrada que se afina; cada tramo aparece cuando la punta llega
    const raja = (n, P, a0, de, dur) => { const N = P.length - 1, ancho = P.map((_, i) => a0 * (1 - i / N) ** 0.7 * (0.75 + R() * 0.5) + 0.004); for (let i = 0; i < N; i++) { const t0 = de + i / N * dur, [ax, az] = P[i], [bx, bz] = P[i + 1], l = Math.hypot(bx - ax, bz - az) || 1, ux = -(bz - az) / l, uz = (bx - ax) / l, w0 = ancho[i] / 2, w1 = ancho[i + 1] / 2, Y = y + 0.006; f(n + i, (t) => (t < t0 ? M(0, 0, -50) : M(0, 0, 0))).cara([[ax - ux * w0, Y, az - uz * w0], [bx - ux * w1, Y, bz - uz * w1], [bx + ux * w1, Y, bz + uz * w1], [ax + ux * w0, Y, az + uz * w0]], [0, 1, 0], '#2b2019'); } };
    const camino = (x, z, dx, dz, n) => { const P = [[x, z]]; for (let i = 0; i < n; i++) { x += dx * (0.5 + R()) + (R() - 0.5) * 0.12; z += dz * (0.5 + R()) + (R() - 0.5) * 0.12; P.push([x, z]); } return P; };
    const A = camino(-0.62, 1.62, 0.1, -0.075, 22), Q = camino(-0.6, 3.4, 0.07, 0.075, 15); raja('grieta', A, 0.085, g.de, g.dur); raja('rama', camino(...A[8], 0.1, 0.03, 9), 0.04, g.de + g.dur * 0.4, g.dur * 0.5); raja('grieta b', Q, 0.06, g.de + g.dur * 0.2, g.dur * 0.8); raja('rama b', camino(...Q[6], 0.09, -0.02, 7), 0.03, g.de + g.dur * 0.6, g.dur * 0.4);
    return L;
  }, { claves: ['grieta'], tope: 40, tiempos: [['grieta', 'desde']] });
  Object.assign(U, { partes: lista, plan, cuanto, matriz: M, mete, plana, capa });   // las usa piezas-agua.js
})();
