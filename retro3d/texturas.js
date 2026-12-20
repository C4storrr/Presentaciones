// Retro 3D · matrices, texturas de píxeles y mallas de pocos polígonos. Todo se dibuja con números: no hay imágenes ajenas.
// Mundo en metros, como en la Maqueta: x e y en el suelo, z hacia arriba. Una persona mide 1,75.
(function () {
  'use strict';
  const { sin, cos, PI, min, max, abs, floor, ceil, round, hypot, sqrt, atan2 } = Math, TAU = PI * 2, { azar, rgb, hex, mezcla, oscuro, claro, clamp, lerp } = window.MaquetaPiezas;

  // ── Matrices 4×4 por columnas (las de la Maqueta) ──
  const I4 = () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  const por = (a, b) => { const o = new Array(16); for (let c = 0; c < 16; c += 4) for (let r = 0; r < 4; r++) o[c + r] = a[r] * b[c] + a[4 + r] * b[c + 1] + a[8 + r] * b[c + 2] + a[12 + r] * b[c + 3]; return o; };
  const cadena = (...m) => m.reduce(por);
  const tras = (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1], esc = (x, y = x, z = x) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1];
  const rotZ = (a) => { const c = cos(a), s = sin(a); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; };
  const rotX = (a) => { const c = cos(a), s = sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; };
  const rotY = (a) => { const c = cos(a), s = sin(a); return [c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0, 0, 0, 0, 1]; };
  const aplica = (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]];
  const resta = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cruz3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], uno = (a) => { const l = hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

  // ── Texturas: 64 × 64, pocos colores, se repiten sin costura. Son claras y neutras: el color de la pieza las tiñe ──
  const L = 64, N = 128, h2 = (x, y, s) => { let n = Math.imul(x * 374761393 + y * 668265263 + s * 2147483647, 1) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const ruido = (x, y, p, s) => { const u = x / L * p, v = y / L * p, i = floor(u), j = floor(v), f = u - i, g = v - j, q = (a, b) => h2(((i + a) % p + p) % p, ((j + b) % p + p) % p, s), a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g); return lerp(lerp(q(0, 0), q(1, 0), a), lerp(q(0, 1), q(1, 1), a), b); };
  const nube = (x, y, s) => ruido(x, y, 4, s) * 0.5 + ruido(x, y, 8, s + 1) * 0.3 + ruido(x, y, 16, s + 2) * 0.2, g3 = (v) => [v, v, v];
  const junta = (x, y, w, h, corre = 0, g = 1) => { const f = floor(y / h), X = (x + (f % 2) * corre) % w; return [X < g || y % h < g, floor((x + (f % 2) * corre) / w) % floor(L / w), f, X, y % h]; };
  const T = {   // cada una: (x, y) → [r, g, b, a]; e = metros que cubre la textura
    liso: { e: 2, f: (x, y) => g3(0.9 + (h2(x, y, 1) - 0.5) * 0.06 + (nube(x, y, 3) - 0.5) * 0.1) },
    tela: { e: 0.5, f: (x, y) => g3(0.86 + ((x + y) % 2) * 0.07 + (h2(x, y, 2) - 0.5) * 0.06) },
    pasto: { e: 2.5, f: (x, y) => { const v = 0.62 + nube(x, y, 11) * 0.34 + (h2(x, y >> 1, 4) > 0.82 ? 0.2 : 0) - (h2(x, y >> 1, 5) > 0.85 ? 0.16 : 0); return [v * 0.97, v * 1.04, v * 0.8]; } },
    tierra: { e: 2.5, f: (x, y) => { const v = 0.68 + nube(x, y, 21) * 0.34 - (h2(x, y, 6) > 0.95 ? 0.22 : 0) + (h2(x, y, 8) > 0.96 ? 0.15 : 0); return [v, v * 0.96, v * 0.9]; } },
    arena: { e: 3, f: (x, y) => { const v = 0.86 + sin((y + sin(x / L * TAU) * 4) / L * TAU * 5) * 0.05 + (h2(x, y, 9) - 0.5) * 0.1; return [v, v * 0.98, v * 0.92]; } },
    nieve: { e: 3, f: (x, y) => { const v = 0.9 + nube(x, y, 25) * 0.12 + (h2(x, y, 7) > 0.97 ? 0.08 : 0); return [v * 0.95, v * 0.98, v]; } },
    asfalto: { e: 3, f: (x, y) => g3(0.72 + (h2(x, y, 10) - 0.5) * 0.3 + (nube(x, y, 31) - 0.5) * 0.24) },
    cemento: { e: 2, f: (x, y) => g3(0.82 + (nube(x, y, 41) - 0.5) * 0.28 + (h2(x, y, 12) - 0.5) * 0.08) },
    acera: { e: 2, f: (x, y) => { const j = junta(x, y, 32, 32); return g3(j[0] ? 0.55 : 0.8 + h2(j[1], j[2], 3) * 0.12 + (h2(x, y, 13) - 0.5) * 0.1); } },
    adoquin: { e: 2, f: (x, y) => { const j = junta(x, y, 16, 11, 8), b = h2(j[1], j[2], 14); return g3(j[0] || y > 54 && y % 11 > 9 ? 0.42 : 0.66 + b * 0.3 + (j[4] < 3 ? 0.08 : j[4] > 8 ? -0.1 : 0) + (h2(x, y, 15) - 0.5) * 0.1); } },
    baldosa: { e: 2, f: (x, y) => { const c = ((x >> 5) + (y >> 5)) % 2, j = x % 32 === 0 || y % 32 === 0; return g3(j ? 0.5 : (c ? 0.94 : 0.5) + (nube(x, y, 51) - 0.5) * 0.14); } },
    azulejo: { e: 1.2, f: (x, y) => { const j = junta(x, y, 16, 16); return g3(j[0] ? 0.6 : 0.88 + h2(j[1], j[2], 16) * 0.1 + (j[3] < 3 && j[4] < 3 ? 0.08 : 0)); } },
    ladrillo: { e: 1.6, f: (x, y) => { const j = junta(x, y, 16, 8, 8); return j[0] ? [0.72, 0.7, 0.67] : g3(0.72 + h2(j[1], j[2], 17) * 0.26 + (j[4] === 1 ? 0.08 : j[4] === 7 ? -0.14 : 0) + (h2(x, y, 18) - 0.5) * 0.1); } },
    piedra: { e: 2.4, f: (x, y) => { const j = junta(x, y, 32, 16, 16, 2), b = h2(j[1], j[2], 19); return g3(j[0] ? 0.32 : 0.62 + b * 0.22 + (j[4] < 4 ? 0.14 : j[4] > 13 ? -0.14 : 0) + (nube(x, y, 61) - 0.5) * 0.36); } },
    roca: { e: 3, f: (x, y) => { const v = nube(x, y, 71); return g3(0.5 + v * 0.55 - (abs(v - 0.5) < 0.025 ? 0.22 : 0)); } },
    madera: { e: 1.6, f: (x, y) => { const p = y >> 4, v = 0.8 + h2(p, 1, 20) * 0.16 + sin((x + p * 23) / L * TAU * 2 + sin(y * 0.9) * 1.2) * 0.07 + (h2(x >> 3, y, 22) - 0.5) * 0.16; return g3(y % 16 === 0 ? 0.42 : (x + p * 19) % 64 === 0 ? 0.5 : v); } },
    parquet: { e: 1.6, f: (x, y) => { const a = ((x >> 5) + (y >> 5)) % 2, u = a ? x : y, v = a ? y : x; return g3(u % 8 === 0 ? 0.52 : 0.78 + h2(u >> 3, (x >> 5) + (y >> 5) * 2, 23) * 0.2 + (h2(u, v >> 2, 24) - 0.5) * 0.12); } },
    corteza: { e: 1, f: (x, y) => g3(0.6 + ruido(x, y, 16, 81) * 0.26 + (h2(x >> 1, y >> 3, 25) > 0.7 ? -0.2 : 0.06)) },
    tejas: { e: 1.6, f: (x, y) => { const f = y >> 3, X = (x + (f % 2) * 4) % 8, k = y % 8; return g3(X === 0 ? 0.48 : 0.72 + h2((x + (f % 2) * 4) >> 3, f, 26) * 0.22 + (k > 5 ? 0.12 : k < 2 ? -0.2 : 0)); } },
    paja: { e: 1.4, f: (x, y) => g3(0.72 + (h2(x, y >> 3, 27) - 0.5) * 0.5 - (y % 16 < 2 ? 0.18 : 0)) },
    metal: { e: 2, f: (x, y) => { const X = x % 32, Y = y % 32, r = (X === 4 || X === 27) && (Y === 4 || Y === 27); return g3(X === 0 || Y === 0 ? 0.42 : X === 1 || Y === 1 ? 1 : r ? 1.05 : 0.76 + (h2(x >> 4, y, 28) - 0.5) * 0.12); } },
    oxido: { e: 2, f: (x, y) => { const v = nube(x, y, 91), q = v > 0.52; return q ? [0.78 + v * 0.1, 0.48 + v * 0.1, 0.34] : g3(0.66 + v * 0.3); } },
    chapa: { e: 1.6, f: (x, y) => g3(0.78 + sin(x / 8 * TAU) * 0.18 + (h2(x, y >> 2, 29) - 0.5) * 0.08) },
    panel: { e: 2, f: (x, y) => { const X = x % 32, Y = y % 16; return X === 0 || Y === 0 ? [0.3, 0.32, 0.36] : h2(x >> 5, y >> 4, 30) > 0.6 && Y > 5 && Y < 9 && X > 5 && X < 26 ? (X % 4 < 2 ? [0.4, 0.42, 0.46] : [0.95, 1, 1]) : g3(0.74 + h2(x >> 5, y >> 4, 32) * 0.2); } },
    circuito: { e: 2, f: (x, y) => { const j = x % 16 === 3 && h2(x >> 4, y >> 3, 33) > 0.4 || y % 16 === 9 && h2(x >> 3, y >> 4, 34) > 0.4; return j ? [0.35, 1, 0.9, 0.75] : g3(0.36 + h2(x >> 3, y >> 3, 35) * 0.14); } },
    tapiz: { e: 1.2, f: (x, y) => { const X = x % 16, Y = (y + (x >> 4) % 2 * 8) % 16, d = abs(X - 8) + abs(Y - 8); return g3(x % 16 === 0 ? 0.7 : d < 4 && d > 1 ? 0.68 : 0.9 + (h2(x, y, 36) - 0.5) * 0.06); } },
    rayas: { e: 1.2, f: (x) => g3(x % 16 < 8 ? 0.92 : 0.74) },
    alfombra: { e: 1.6, f: (x, y) => { const X = abs(x - 32), Y = abs(y - 32), d = X + Y; return g3((d > 24 && d < 29) || d < 9 ? 1.05 : d < 24 ? 0.72 : 0.84 + (h2(x, y, 37) - 0.5) * 0.12); } },
    agua: { e: 4, f: (x, y) => { const v = sin((x + sin(y / L * TAU * 2) * 5) / L * TAU * 3) * 0.5 + sin((y + sin(x / L * TAU * 2) * 6) / L * TAU * 4) * 0.5; return g3(v > 0.72 ? 1.25 : 0.72 + v * 0.16 + (h2(x, y, 38) - 0.5) * 0.04); } },
    lava: { e: 3, f: (x, y) => { const v = nube(x, y, 101), q = abs(v - 0.5) * 9; return q < 0.35 ? [1.1, 0.95, 0.45, 0.75] : q < 0.9 ? [1, 0.55, 0.15, 0.75] : [0.42 + h2(x, y, 39) * 0.1, 0.16, 0.12]; } },
    hielo: { e: 3, f: (x, y) => { const v = nube(x, y, 111); return abs(v - 0.48) < 0.02 ? [1, 1, 1] : [0.72 + v * 0.2, 0.85 + v * 0.14, 1]; } },
    hojas: { e: 2, f: (x, y) => { const v = h2(x >> 1, y >> 1, 40), q = nube(x, y, 121); return [0.5 + v * 0.45 + q * 0.2, 0.55 + v * 0.45 + q * 0.2, 0.42 + v * 0.3]; } },
    cuadros: { e: 4, f: (x, y) => g3(((x >> 4) + (y >> 4)) % 2 ? 1 : 0.55) },
    malla: { e: 1.2, f: (x, y) => ((x + y) % 8 === 0 || (x - y + 64) % 8 === 0 ? [0.85, 0.88, 0.9, 1] : [0, 0, 0, 0]) },
    reja: { e: 1, f: (x, y) => (x % 16 < 4 || y < 4 || (y > 30 && y < 34) ? g3(x % 16 === 0 ? 1 : 0.72) : [0, 0, 0, 0]) },
    rejilla: { e: 1, f: (x, y) => (x % 8 < 2 || y % 8 < 2 ? g3(0.85) : [0.06, 0.07, 0.08]) },
    peligro: { e: 1, f: (x, y) => ((x + y) % 32 < 16 ? [1, 0.82, 0.12] : [0.14, 0.13, 0.12]) },
    cuerda: { e: 0.5, f: (x, y) => g3(0.6 + ((x + y) % 16) / 16 * 0.4) },
    ventana: { e: 1, f: (x, y) => { const m = x < 5 || x > 58 || y < 5 || y > 58 || abs(x - 31.5) < 2 || abs(y - 31.5) < 2; return m ? g3(0.95) : [0.42 + (x + y) / 260, 0.6 + (x + y) / 300, 0.78, 0.75]; } },
    vidrio: { e: 2, f: (x, y) => ((x - y + 64) % 64 < 8 || (x - y + 64) % 64 === 12 ? [1.1, 1.15, 1.2] : [0.62, 0.8, 0.9]) },
    // fachadas: un piso por textura; las ventanas (alfa 0,75) se encienden de noche
    fachada: { e: 3, f: (x, y) => { const X = x % 32, l = h2(x >> 5, 3, 42); if (y > 60) return g3(0.62); if (X > 7 && X < 25 && y > 16 && y < 48) return X === 8 || X === 24 || y === 17 || y === 47 || X === 16 ? g3(0.5) : l > 0.4 ? [0.5, 0.62, 0.74, 0.75] : [0.34, 0.42, 0.52]; return y === 48 || y === 49 ? g3(1.02) : g3(0.82 + (nube(x, y, 131) - 0.5) * 0.2); } },
    oficinas: { e: 3, f: (x, y) => { const X = x % 16, l = h2(x >> 4, y >> 5, 43); if (X < 2 || y % 32 < 5) return g3(0.62 + (X === 0 ? 0.2 : 0)); return l > 0.45 ? [0.5, 0.66, 0.8, 0.75] : [0.3, 0.4, 0.52]; } },
  };
  // dibujos con transparencia (una vez, sin repetir)
  const D = (x, y, cx, cy, r) => hypot(x - cx, y - cy) / r, SP = {
    s_arbol: (x, y) => { if (y > 42 && abs(x - 32) < 3.2 + (y > 58 ? 2 : 0)) return [0.5, 0.36, 0.24, 1]; const k = min(D(x, y, 32, 22, 20), D(x, y, 19, 30, 13), D(x, y, 45, 30, 13), D(x, y, 32, 36, 15)) + (h2(x >> 1, y >> 1, 50) - 0.5) * 0.34; if (k > 1) return [0, 0, 0, 0]; const v = 0.5 + h2(x >> 1, y >> 1, 51) * 0.36 + (22 - y) * 0.006 + (x - 32) * 0.004; return [v * 0.62, v, v * 0.42, 1]; },
    s_pino: (x, y) => { if (y > 56) return abs(x - 32) < 3 ? [0.42, 0.3, 0.2, 1] : [0, 0, 0, 0]; const k = (y % 14) / 14, w = (y / 56) * 20 * (0.62 + k * 0.5) + 2 + (h2(x, y >> 1, 52) - 0.5) * 4; return abs(x - 32) > w ? [0, 0, 0, 0] : (() => { const v = 0.36 + h2(x >> 1, y >> 1, 53) * 0.26 + (1 - k) * 0.14; return [v * 0.6, v, v * 0.66, 1]; })(); },
    s_seco: (x, y) => { const t = abs(x - 32 - sin(y * 0.16) * 2) < 1 + y / 20, r = [[40, -1], [34, 1], [26, -0.8], [22, 0.9], [14, -0.6]].some(([b, s]) => { const d = (x - 32) * Math.sign(s); return d > 0 && d < 22 && abs(y - (b - d * abs(s))) < 1.6 - d / 22; }); return (t && y > 8) || r ? [0.42 + h2(x, y >> 2, 54) * 0.14, 0.36, 0.32, 1] : [0, 0, 0, 0]; },
    s_mata: (x, y) => { const k = min(D(x, y, 32, 46, 22), D(x, y, 16, 50, 14), D(x, y, 48, 50, 14)) + (h2(x >> 1, y >> 1, 55) - 0.5) * 0.4; if (k > 1) return [0, 0, 0, 0]; const v = 0.48 + h2(x >> 1, y >> 1, 56) * 0.4; return [v * 0.64, v, v * 0.44, 1]; },
    s_yerba: (x, y) => { const c = x >> 2, a = 18 + h2(c, 0, 57) * 34, i = (h2(c, 1, 58) - 0.5) * 8 * (1 - (y - (64 - a)) / a); return y > 64 - a && abs(x - (c * 4 + 2 + i)) < 1.4 ? [0.5 + y / 260, 0.8, 0.36, 1] : [0, 0, 0, 0]; },
    s_palma: (x, y) => { if (y > 20 && abs(x - 32 - (64 - y) * 0.06) < 2.6) return [0.6 - (y % 6 < 1 ? 0.16 : 0), 0.48, 0.32, 1]; for (let i = 0; i < 7; i++) { const s = i < 4 ? 1 : -1, b = [2, 9, 18, 28, 4, 14, 26][i], d = (x - 34) * s; if (d > 0 && d < 30 && abs(y - (18 - sin(d / 30 * PI) * (14 - b * 0.3) + d * b * 0.026)) < 3 - d / 14 + (d % 3 < 1 ? 1 : 0)) return [0.32, 0.62 + h2(x, y, 59) * 0.2, 0.28, 1]; } return [0, 0, 0, 0]; },
    s_flor: (x, y) => { if (abs(x - 32) < 1.4 && y > 24) return [0.35, 0.62, 0.3, 1]; if (D(x, y, 32, 20, 4) < 1) return [1, 0.86, 0.3, 1]; const a = atan2(y - 20, x - 32), d = hypot(x - 32, y - 20); return d < 10 + 4 * cos(a * 5) ? [1, 1, 1, 1] : D(x, y, 40, 46, 6) < 1 && y < 47 ? [0.4, 0.7, 0.34, 1] : [0, 0, 0, 0]; },
    s_halo: (x, y) => { const k = max(0, 1 - hypot(x - 31.5, y - 31.5) / 31); return [k * k, k * k, k * k, 1]; },
    s_llama: (x, y) => { const Y = y / 64, w = 20 * sin(min(1, Y * 1.05) * PI * 0.8) * (0.5 + Y * 0.5), d = abs(x - 32 - sin(y * 0.24) * 3 * (1 - Y)) / max(1, w); return d > 1 || y < 4 ? [0, 0, 0, 1] : d < 0.35 && Y > 0.45 ? [1, 0.95, 0.6, 1] : d < 0.7 ? [1, 0.62, 0.14, 1] : [0.75, 0.22, 0.06, 1]; },
    s_humo: (x, y) => { const k = min(D(x, y, 32, 32, 24), D(x, y, 20, 36, 16), D(x, y, 44, 28, 16)) + (nube(x, y, 141) - 0.5) * 0.7; return k > 1 ? [0, 0, 0, 0] : g3(0.72 + (1 - k) * 0.2 + (x - y) * 0.003); },
    s_estrella: (x, y) => { const a = abs(x - 31.5), b = abs(y - 31.5), v = max(0, 1 - (a * b * 0.12 + (a + b) * 0.03)); return [v, v, v, 1]; },
    s_chispa: (x, y) => { const k = max(0, 1 - hypot(x - 31.5, y - 31.5) / 12); return [k > 0 ? 1 : 0, k > 0.3 ? 1 : k > 0 ? 0.6 : 0, k > 0.6 ? 1 : 0, 1]; },
    s_corazon: (x, y) => { const X = (x - 32) / 24, Y = -(y - 34) / 24; return (X * X + Y * Y - 1 + 0.35) ** 3 - X * X * Y * Y * Y * 1.6 < 0 ? (X < -0.2 && Y > 0.2 && Y < 0.5 ? [1, 0.85, 0.9, 1] : [1, 0.28, 0.4, 1]) : [0, 0, 0, 0]; },
    s_copo: (x, y) => (D(x, y, 32, 32, 13) < 1 ? [1, 1, 1, 1] : [0, 0, 0, 0]), s_gota: (x, y) => (abs(x - 32) < 1.6 ? [0.75, 0.85, 1, 1] : [0, 0, 0, 0]),
    s_hoja: (x, y) => (D(x, y * 1.8 - 26, 32, 32, 22) + (h2(x, y, 60) - 0.5) * 0.2 < 1 ? [0.95, 0.7 + (x % 6 ? 0 : 0.15), 0.4, 1] : [0, 0, 0, 0]),
    s_aro: (x, y) => { const d = abs(hypot(x - 31.5, y - 31.5) - 26) / 4, v = max(0, 1 - d); return [v, v, v, 1]; },
    s_golpe: (x, y) => { const a = atan2(y - 32, x - 32), d = hypot(x - 32, y - 32), r = 15 + 14 * abs(((a / TAU * 9 + 9) % 1) * 2 - 1) ** 1.4; return d > r ? [0, 0, 0, 0] : d > r - 5 ? [1, 0.45, 0.1, 1] : d > r - 10 ? [1, 0.86, 0.2, 1] : [1, 1, 0.9, 1]; },
    s_rayo: (x, y) => { const c = 32 + [-6, 5, -4, 8, -2, 6][floor(y / 11)] * (1 - (y % 11) / 11) + [5, -4, 8, -2, 6, 0][floor(y / 11)] * ((y % 11) / 11), v = max(0, 1 - abs(x - c) / 7); return [v ** 0.5, v ** 0.6, min(1, v * 1.4), 1]; },
    s_nota: (x, y) => (D(x, y, 24, 48, 9) < 1 || D(x, y, 48, 42, 9) < 1 || (abs(x - 31) < 2 && y > 14 && y < 48) || (abs(x - 55) < 2 && y > 8 && y < 42) || (x > 29 && x < 57 && abs(y - 14 + (x - 30) * 0.22) < 4) ? [1, 1, 1, 1] : [0, 0, 0, 0]),
    s_bokeh: (x, y) => { const d = hypot(x - 31.5, y - 31.5) / 29, v = d > 1 ? 0 : d > 0.84 ? 0.95 : 0.62 + 0.14 * d; return [v, v, v, 1]; },
    s_borroso: (x, y) => { const q = (u) => clamp((31.5 - abs(u - 31.5)) / 13), v = q(x) * q(y); return [v * v, v * v, v * v, 1]; },
    s_reflejo: (x, y) => { const k = max(0, 1 - abs(x - 31.5) / 31), f = 0.35 + 0.65 * h2(1, y >> 1, 71), v = k * k * f * (h2(x >> 2, y, 72) > 0.35 ? 1 : 0.45) + (k > 0.5 && h2(x >> 1, y, 73) > 0.9 ? 0.45 : 0); return [v, v, v, 1]; },
    s_sombra: (x, y) => { const k = 1 - hypot(x - 31.5, y - 31.5) / 31; return [0, 0, 0, k > 0.28 ? 0.5 : k > 0 ? k / 0.28 * 0.5 : 0]; },
  };
  const CAPA = {}, nombres = [...Object.keys(T), ...Object.keys(SP)]; nombres.forEach((k, i) => { CAPA[k] = i; });
  const cuant = (v) => round(clamp(v / 1.25) * 31) / 31 * 255;   // 1,25 = lo más claro que puede dar una textura
  let fijas = null;
  function bases() {   // las capas que no cambian, una sola vez
    if (fijas) return fijas; fijas = nombres.map((k) => { const o = new Uint8Array(N * N * 4), sp = !T[k], f = sp ? SP[k] : T[k].f; for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) { const c = f(x, y), a = round((c[3] == null ? 1 : c[3]) * 255), C = [cuant(c[0]), cuant(c[1]), cuant(c[2]), a]; for (const [p, q] of sp ? [[x * 2, y * 2], [x * 2 + 1, y * 2], [x * 2, y * 2 + 1], [x * 2 + 1, y * 2 + 1]] : [[x, y], [x + L, y], [x, y + L], [x + L, y + L]]) o.set(C, (q * N + p) * 4); } return o; }); return fijas;
  }

  // ── Atlas: capas de 128 × 128 dibujadas para este video (caras, ropa, letreros) ──
  class Atlas {
    constructor() { this.capas = []; this.m = new Map(); this.c = document.createElement('canvas'); this.c.width = this.c.height = N; this.g = this.c.getContext('2d', { willReadFrequently: true }); this.lleno = false; this.tope = 180; }
    capa(clave, pinta) {   // devuelve el número de capa; pinta(g, 128) dibuja con rectángulos enteros
      if (this.m.has(clave)) return this.m.get(clave); if (this.capas.length >= this.tope) { this.lleno = true; return CAPA.liso; }
      const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, N, N); g.imageSmoothingEnabled = false; pinta(g, N); const d = g.getImageData(0, 0, N, N).data, o = new Uint8Array(d.length); for (let i = 0; i < d.length; i += 4) { for (let k = 0; k < 3; k++) o[i + k] = cuant(d[i + k] / 255); o[i + 3] = d[i + 3] > 250 ? 255 : d[i + 3] > 100 ? 191 : 0; }
      const n = nombres.length + this.capas.length; this.capas.push(o); this.m.set(clave, n); return n;
    }
    // letrero con letra de píxeles; lo usan también las piezas de la Maqueta (por eso devuelve [u0, v0, u1, v1] con la capa dentro de u)
    pide(txt, prop, fondo, color, forma) {
      const al = clamp(round(N / max(1, prop)), 16, N), an = prop < 1 ? max(16, round(N * prop)) : N, k = ['letrero', txt, al, an, fondo, color, forma].join('|');
      const c = this.capa(k, (g) => {
        g.fillStyle = fondo; g.fillRect(0, 0, N, N); if (forma === 'reloj') { const m = /^(\d+):(\d+)/.exec(txt) || [0, 7, 10], P = (a, r) => [64 + sin(a) * r, 64 - cos(a) * r]; g.fillStyle = color; for (let i = 0; i < 180; i++) { const [x, y] = P(i / 180 * TAU, 58); g.fillRect(round(x / 4) * 4 - 2, round(y / 4) * 4 - 2, 4, 4); } for (let i = 0; i < 12; i++) { const [x, y] = P(i / 12 * TAU, 46); g.fillRect(round(x / 4) * 4 - 2, round(y / 4) * 4 - 2, 4, i % 3 ? 4 : 8); } for (const [a, l] of [[((m[1] % 12) + m[2] / 60) / 12 * TAU, 26], [m[2] / 60 * TAU, 40]]) for (let r = 0; r < l; r += 2) { const [x, y] = P(a, r); g.fillRect(round(x / 4) * 4 - 2, round(y / 4) * 4 - 2, 4, 4); } return; }
        const F = window.RetroLetras, R = F.renglones(String(txt), 1, 1e9), mas = R.length > 1 ? R : String(txt).length > 13 && prop < 3.4 ? F.renglones(String(txt), 1, max(40, F.ancho(txt, 1) / 2 + 8)) : R, w = max(1, ...mas.map((l) => F.ancho(l, 1))), s = max(1, min(floor((an - 8) / w), floor((al - 4) / (mas.length * 9)))), e = w * s > an - 2 ? (an - 4) / (w * s) : 1; g.save(); g.scale(e, 1); mas.forEach((l, i) => F.texto(g, l, (an / e - F.ancho(l, s)) / 2, al / 2 + (i - mas.length / 2) * 9 * s + s, s, color)); g.restore();
      }); return [c * 2 + 0.004, 0.004, c * 2 + an / N - 0.004, al / N - 0.004];
    }
  }

  // ── Malla: pos3 normal3 color3 uv2 capa modo. Los cuadros grandes se parten, como se hacía para que la luz y la textura aguantaran ──
  const CAMPOS = 13, MODO = { normal: 0, luz: 1, cara: 2, corre: 3, dentro: 4 };   // luz: no recibe sombra. corre: agua. dentro: solo se ve por su lado bueno
  class Malla {
    constructor(atlas) { this.atlas = atlas; this.v = []; this.t = []; this.s = []; this.luces = []; this.M = null; this.alto = 0; this.focos = []; }   // v: opaco, t: translúcido, s: suma luz
    en(M, f) { const a = this.M; this.M = a ? por(a, M) : M; f(this); this.M = a; return this; }
    donde(o) { return o.capa === 'suma' ? this.s : o.capa === 'vidrio' ? this.t : this.v; }
    vert(D, p, n, c, u, v, capa, modo) { if (this.M) { const M = this.M; p = aplica(M, p); n = uno([M[0] * n[0] + M[4] * n[1] + M[8] * n[2], M[1] * n[0] + M[5] * n[1] + M[9] * n[2], M[2] * n[0] + M[6] * n[1] + M[10] * n[2]]); } if (p[2] > this.alto) this.alto = p[2]; D.push(p[0], p[1], p[2], n[0], n[1], n[2], c[0], c[1], c[2], u, v, capa, modo); }
    mat(o) { const t = o.t || 'liso', q = typeof t === 'number' ? { capa: t, e: 1, f: 1 } : { capa: CAPA[t] == null ? 0 : CAPA[t], e: o.e || (T[t] ? T[t].e : 1), f: T[t] ? 0.5 : 1 }; q.c = rgb(o.c || '#ffffff'); q.modo = MODO[o.modo] || 0; return q; }
    // p0 izquierda-abajo, p1 derecha-abajo, p2 derecha-arriba, p3 izquierda-arriba
    quad(P, o = {}) {
      const m = this.mat(o), D = this.donde(o), n = o.n || uno(cruz3(resta(P[3], P[0]), resta(P[1], P[0]))), w = o.w || hypot(...resta(P[1], P[0])), h = o.h || hypot(...resta(P[3], P[0])), div = o.div || 1.5, a = clamp(ceil(w / div - 0.01), 1, 60), b = clamp(ceil(h / div - 0.01), 1, 60), U = o.uv || (o.estira ? [0, 0, 1, 1] : [0, 0, w / m.e * m.f, h / m.e * m.f]), k2 = o.c2 ? rgb(o.c2) : m.c, du = (o.du || 0) / m.e * m.f, dv = (o.dv || 0) / m.e * m.f;
      const pt = (i, j) => { const x = i / a, y = j / b, p = [0, 1, 2].map((k) => lerp(lerp(P[0][k], P[1][k], x), lerp(P[3][k], P[2][k], x), y)), c = o.c2 ? m.c.map((q, k) => lerp(q, k2[k], y)) : m.c; return [p, c, lerp(U[0], U[2], x) + du, (o.estira || o.uv ? lerp(U[3], U[1], y) : lerp(U[1], U[3], y)) + dv]; };
      const G = []; for (let j = 0; j <= b; j++) for (let i = 0; i <= a; i++) G.push(pt(i, j)); for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) { const q = j * (a + 1) + i, A = G[q], B = G[q + 1], C = G[q + a + 2], E = G[q + a + 1]; for (const v of (i + j) % 2 ? [A, B, C, A, C, E] : [A, B, E, B, C, E]) this.vert(D, v[0], n, v[1], v[2], v[3], m.capa, m.modo); } return this;
    }
    tri(a, b, c, o = {}) { const m = this.mat(o), D = this.donde(o), n = o.n || uno(cruz3(resta(c, a), resta(b, a))), k = m.f / m.e, ax = abs(n[2]) > 0.6 ? [0, 1] : abs(n[0]) > abs(n[1]) ? [1, 2] : [0, 2]; [a, b, c].forEach((p, i) => { const u = o.uvs ? o.uvs[i] : [p[ax[0]] * k, p[ax[1]] * k]; this.vert(D, p, o.ns ? o.ns[i] : n, m.c, u[0], u[1], m.capa, m.modo); }); return this; }
    // caja con esquina en x, y, z. o.sin = letras de las caras que no van (x X y Y z Z)
    caja(x, y, z, w, d, h, o = {}) {
      if (!(w > 0 && d > 0 && h > 0)) return this; const X = x + w, Y = y + d, Z = z + h, no = o.sin || 'z', l = o.lado ? { ...o, ...o.lado } : o, te = o.techo ? { ...o, ...o.techo } : o, q = (k, P, s) => { if (!no.includes(k)) this.quad(P, s); };
      q('Y', [[x, Y, z], [X, Y, z], [X, Y, Z], [x, Y, Z]], { ...l, n: [0, 1, 0] }); q('X', [[X, Y, z], [X, y, z], [X, y, Z], [X, Y, Z]], { ...l, n: [1, 0, 0] }); q('y', [[X, y, z], [x, y, z], [x, y, Z], [X, y, Z]], { ...l, n: [0, -1, 0] }); q('x', [[x, y, z], [x, Y, z], [x, Y, Z], [x, y, Z]], { ...l, n: [-1, 0, 0] });
      q('Z', [[x, Y, Z], [X, Y, Z], [X, y, Z], [x, y, Z]], { ...te, n: [0, 0, 1] }); q('z', [[x, y, z], [X, y, z], [X, Y, z], [x, Y, z]], { ...te, n: [0, 0, -1] }); return this;
    }
    cubo(cx, cy, z, w, d, h, o) { return this.caja(cx - w / 2, cy - d / 2, z, w, d, h, o); }
    // anillos [[x, y, z]…] del mismo largo unidos en un tubo; la luz es suave alrededor
    tubo(R, o = {}) {
      const m = this.mat(o), D = this.donde(o), n = R[0].length, per = o.per || hypot(...resta(R[0][0], R[0][1])) * n, rep = o.vuelta ? 1 : max(1, round(per / m.e)) * m.f, c2 = o.c2 ? rgb(o.c2) : null; let alt = 0; const A = [0]; for (let j = 1; j < R.length; j++) A.push(alt += hypot(...resta(R[j][0], R[j - 1][0])));
      const cen = R.map((r) => r.reduce((s, p) => [s[0] + p[0] / n, s[1] + p[1] / n, s[2] + p[2] / n], [0, 0, 0])), nor = (j, i) => { const p = R[j][i], u = uno(resta(p, cen[j])); if (o.plano) return u; const a = R[min(R.length - 1, j + 1)][i], b = R[max(0, j - 1)][i], ea = hypot(...resta(a, cen[min(R.length - 1, j + 1)])), eb = hypot(...resta(b, cen[max(0, j - 1)])), dz = hypot(...resta(cen[min(R.length - 1, j + 1)], cen[max(0, j - 1)])) || 1e-3, ej = uno(resta(cen[min(R.length - 1, j + 1)], cen[max(0, j - 1)])), k = (eb - ea) / dz; return uno([u[0] + ej[0] * k, u[1] + ej[1] * k, u[2] + ej[2] * k]); };
      for (let j = 0; j + 1 < R.length; j++) for (let i = 0; i < n; i++) { if (o.solo && !o.solo(i, j)) continue; const i1 = (i + 1) % n, f = (J, I, i0) => { const u = o.uvf ? o.uvf(R[J][I], i0 / n, A[J] / (alt || 1), J) : [i0 / n * rep, A[J] / m.e * m.f], c = c2 ? m.c.map((q, k) => lerp(q, c2[k], A[J] / (alt || 1))) : m.c; return [R[J][I], nor(J, I), c, u]; }, a = f(j, i, i), b = f(j, i1, i + 1), c = f(j + 1, i1, i + 1), e = f(j + 1, i, i); for (const v of [a, b, c, a, c, e]) this.vert(D, v[0], v[1], v[2], v[3][0], v[3][1], m.capa, m.modo); }
      const tapa = (r, c, s, t) => { for (let i = 0; i < n; i++) this.tri(c, r[i], r[(i + 1) % n], { ...o, ...(t || {}), n: s, uvs: null }); }; if (o.tapa !== false) tapa(R[R.length - 1], cen[R.length - 1], uno(resta(cen[R.length - 1], cen[R.length - 2])), o.techo); if (o.base) tapa(R[0], cen[0], uno(resta(cen[0], cen[1])), o.techo); return this;
    }
    cil(x, y, z, r0, r1, h, n, o = {}) { const g = o.giro || 0, A = (r, Z) => Array.from({ length: n }, (_, i) => { const a = (i + g) / n * TAU; return [x + cos(a) * r, y + sin(a) * r, Z]; }), k = o.tramos || max(1, round(h / 2.5)); return this.tubo(Array.from({ length: k + 1 }, (_, i) => A(lerp(r0, max(0.001, r1), i / k), z + h * i / k)), o); }
    bola(x, y, z, r, rz, o = {}) { const n = o.lados || 8, k = o.pisos || 5, R = o.azar; return this.tubo(Array.from({ length: k + 1 }, (_, j) => { const b = (j / k - 0.5) * PI; return Array.from({ length: n }, (_, i) => { const a = (i + (o.giro || 0)) / n * TAU, q = R && j && j < k ? 1 + (R() - 0.5) * (o.rugo || 0.2) : 1; return [x + cos(a) * cos(b) * r * q, y + sin(a) * cos(b) * r * q, z + sin(b) * rz * q]; }); }), { ...o, tapa: false }); }
    // dos láminas cruzadas con un dibujo: así eran los árboles
    cruz(x, y, z, w, h, sp, o = {}) { const g = o.giro || 0; for (const a of [g, g + PI / 2]) { const dx = cos(a) * w / 2, dy = sin(a) * w / 2; this.quad([[x - dx, y - dy, z], [x + dx, y + dy, z], [x + dx, y + dy, z + h], [x - dx, y - dy, z + h]], { t: sp, c: o.c, estira: 1, n: [0.2, 0.2, 0.9], div: 4 }); } return this; }
    // techo a dos aguas sobre x…x+w, y…y+d; la cumbrera corre en «eje»
    techo(x, y, z, w, d, h, o = {}) {
      const v = o.vuelo == null ? 0.35 : o.vuelo, ej = o.eje === 'y'; const P = (a, b, c) => (ej ? [x + b, y + a, c] : [x + a, y + b, c]), La = ej ? d : w, An = ej ? w : d, dz = h / (An / 2) * v, ob = { t: 'tejas', ...o }, N = (b, q) => uno(ej ? [b, 0, q] : [0, b, q]), k = An / 2;
      this.quad([P(-v, -v, z - dz), P(La + v, -v, z - dz), P(La + v, k, z + h), P(-v, k, z + h)], { ...ob, n: N(-h, k) }); this.quad([P(La + v, An + v, z - dz), P(-v, An + v, z - dz), P(-v, k, z + h), P(La + v, k, z + h)], { ...ob, n: N(h, k) });
      const pa = o.pared || {}; for (const [a, s] of [[0, -1], [La, 1]]) this.tri(P(a, 0, z), P(a, An, z), P(a, k, z + h), { ...pa, n: ej ? [0, s, 0] : [s, 0, 0] }); return this;
    }
    cartel(P, txt, fondo, tinta, o = {}) { const w = hypot(...resta(P[1], P[0])), h = hypot(...resta(P[3], P[0])), r = this.atlas.pide(txt, w / h, fondo, tinta, o.forma), c = floor(r[0] / 2); return this.quad(P, { t: c, uv: [r[0] - c * 2, r[1], r[2] - c * 2, r[3]], modo: o.luz ? 'luz' : undefined, div: 9, n: o.n, capa: o.capa }); }
    luz(x, y, z, r, c = '#ffc878', f = 1, vibra = 0) { const p = this.M ? aplica(this.M, [x, y, z]) : [x, y, z]; this.luces.push({ p, r, c: rgb(c).map((v) => v * f), vibra }); return this; }
    suma(m, M) { for (const k of ['v', 't', 's']) { const a = m[k], D = this[k]; for (let i = 0; i < a.length; i += CAMPOS) { const p = aplica(M, [a[i], a[i + 1], a[i + 2]]), n = uno([M[0] * a[i + 3] + M[4] * a[i + 4] + M[8] * a[i + 5], M[1] * a[i + 3] + M[5] * a[i + 4] + M[9] * a[i + 5], M[2] * a[i + 3] + M[6] * a[i + 4] + M[10] * a[i + 5]]); D.push(p[0], p[1], p[2], n[0], n[1], n[2], a[i + 6], a[i + 7], a[i + 8], a[i + 9], a[i + 10], a[i + 11], a[i + 12]); } } for (const l of m.luces) this.luces.push({ ...l, p: aplica(M, l.p), r: l.r * hypot(M[0], M[1], M[2]) }); return this; }
    lista() { return { v: new Float32Array(this.v), t: new Float32Array(this.t), s: new Float32Array(this.s), luces: this.luces, alto: this.alto }; }
  }

  // ── Piezas de la Maqueta con texturas: mismo catálogo, en metros ──
  const VERDE = (c) => c[1] > c[0] * 1.12 && c[1] > c[2] * 1.05, CAFE = (c) => c[0] > c[2] * 1.45 && c[0] < 0.75 && c[1] < c[0] * 0.85, GRIS = (c) => max(...c) - min(...c) < 0.09;
  function deMaqueta(atlas, hace, o, R, k) {
    const M0 = new window.MaquetaPiezas.Malla(atlas), q = { ...o }; for (const c of ['w', 'd', 'h', 'alto', 'radio', 'z0', 'alza', 'cota']) if (typeof q[c] === 'number') q[c] /= k; if (Array.isArray(q.tramo)) q.tramo = q.tramo.map((v) => v / k); if (Array.isArray(q.puntos)) q.puntos = q.puntos.map((p) => p.map((v) => v / k)); hace(M0, q, R);
    const m = new Malla(atlas), a = M0.v, C = 14; for (let i = 0; i < a.length; i += C * 3) {
      const mat = a[i + 11], col = [a[i + 6], a[i + 7], a[i + 8]], n = [a[i + 3], a[i + 4], a[i + 5]], ax = abs(n[2]) > 0.6 ? [0, 1] : abs(n[0]) > abs(n[1]) ? [1, 2] : [0, 2], t = { 1: 'nieve', 2: 'asfalto', 5: 'agua', 7: 'pasto', 3: 'ventana' }[mat] || (VERDE(col) ? 'hojas' : CAFE(col) ? 'madera' : GRIS(col) ? 'cemento' : 'liso'), e = T[t].e;
      for (let j = 0; j < 3; j++) { const b = i + j * C, p = [a[b] * k, a[b + 1] * k, a[b + 2] * k]; let capa = CAPA[t], u, v, c = col, modo = 0; if (mat === 4) { capa = floor(a[b + 9] / 2); u = a[b + 9] - capa * 2; v = a[b + 10]; c = [1, 1, 1]; } else if (mat === 3) { u = a[b + 9] / (a[b + 12] || 1) * 0.5; v = a[b + 10] / (a[b + 13] || 1) * 0.5; c = [1, 1, 1]; } else { u = p[ax[0]] / e * 0.5; v = p[ax[1]] / e * 0.5; if (mat === 6) modo = 1; if (mat === 5) modo = 3; } m.vert(m.v, p, n, c, u, v, capa, modo); } }
    for (const l of M0.luces) m.luces.push({ p: l.p.map((v) => v * k), r: l.r * k, c: l.c, vibra: 0 }); return m;
  }
  window.Retro = { I4, por, cadena, tras, esc, rotX, rotY, rotZ, aplica, resta, uno, cruz3, clamp, lerp, azar, rgb, hex, mezcla, oscuro, claro, TAU, T, CAPA, N, CAMPOS, NFIJAS: nombres.length, bases, Atlas, Malla, deMaqueta, TEXTURAS: Object.keys(T) };
})();
