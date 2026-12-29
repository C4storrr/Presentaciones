// Terror en primera persona · formas: cajas biseladas, torneados, tubos y cuerpos orgánicos.
// Lo orgánico (manos, caras, criaturas) se modela sumando volúmenes redondos y se convierte en malla con «redes de superficie».
(function () {
  'use strict';
  const GL = window.TerrorGL, { MATS, I4, por, tras, rotX, rotY, rotZ, esc, aplica } = GL, { sin, cos, PI, max, min, abs, hypot, floor, ceil, sqrt } = Math;
  const G = PI / 180, clamp = (v, a = 0, b = 1) => max(a, min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  function azar(s) { let x = (s * 2654435761) >>> 0 || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }
  // color escrito (#rrggbb) a luz lineal
  const memo = new Map(); function color(c) { if (Array.isArray(c)) return c; let v = memo.get(c); if (!v) { const n = parseInt(String(c).replace('#', '').replace(/^(.)(.)(.)$/, '$1$1$2$2$3$3'), 16) || 0; v = [n >> 16 & 255, n >> 8 & 255, n & 255].map((x) => Math.pow(x / 255, 2.2)); memo.set(c, v); } return v; }
  const matDe = (m) => (typeof m === 'number' ? m : (MATS[m] || MATS.liso)[0]);
  let serie = 1;

  class Forma {
    constructor() { this.a = []; this.k = []; this.n = 0; this.m = I4(); this.pila = []; }
    con(M, f) { const v = this.m; this.m = por(v, M); f(this); this.m = v; return this; }
    en(x, y, z, ry, f) { return this.con(por(tras(x, y, z), rotY((ry || 0) * G)), f); }
    vert(p, n, u, c, mat, emi) {
      const m = this.m, P = aplica(m, p), N = [m[0] * n[0] + m[4] * n[1] + m[8] * n[2], m[1] * n[0] + m[5] * n[1] + m[9] * n[2], m[2] * n[0] + m[6] * n[1] + m[10] * n[2]], l = hypot(...N) || 1;
      this.a.push(P[0], P[1], P[2], N[0] / l, N[1] / l, N[2] / l, u[0], u[1], c[0], c[1], c[2], mat, emi, 0, 0, 0); return this.n++;
    }
    cuad(p, n, u, o) { const c = color(o.c || '#ffffff'), m = matDe(o.mat || 'liso'), e = o.emi || 0, i = p.map((q, j) => this.vert(q, Array.isArray(n[0]) ? n[j] : n, u[j], c, m, e)); this.k.push(i[0], i[1], i[2]); if (i.length > 3) this.k.push(i[0], i[2], i[3]); return this; }
    // caja apoyada en y; x, z son el centro. r: bisel que atrapa la luz en los filos
    caja(x, y, z, w, h, d, o = {}) {
      const r = min(o.r == null ? 0.004 : o.r, w / 2.01, h / 2.01, d / 2.01), a = w / 2, b = h / 2, c = d / 2, cy = y + b, gira = o.gira ? 1 : 0;
      const V = (sx, sy, sz, e) => [x + sx * (e === 0 ? a : a - r), cy + sy * (e === 1 ? b : b - r), z + sz * (e === 2 ? c : c - r)], uv = (p, e) => { const q = e === 0 ? [p[2], p[1]] : e === 1 ? [p[0], p[2]] : [p[0], p[1]]; return gira ? [q[1], q[0]] : q; };
      const quita = o.sin || ''; for (const [e, s, nom] of [[0, 1, 'e'], [0, -1, 'o'], [1, 1, 't'], [1, -1, 'b'], [2, 1, 's'], [2, -1, 'n']]) {
        if (quita.includes(nom)) continue; const n = [0, 0, 0]; n[e] = s; const [f, g] = [0, 1, 2].filter((q) => q !== e), Q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => { const q = [0, 0, 0]; q[e] = s; q[f] = i; q[g] = j; return V(...q, e); }); this.cuad(Q, n, Q.map((p) => uv(p, e)), o); }
      if (r > 0.0005) for (const [e, f, g] of [[0, 1, 2], [1, 2, 0], [0, 2, 1]]) for (const s of [-1, 1]) for (const t of [-1, 1]) {   // aristas
        const q = (sg, cara) => { const v = [0, 0, 0]; v[e] = s; v[f] = t; v[g] = sg; return V(...v, cara); }, n = [0, 0, 0]; n[e] = s; n[f] = t; const P = [q(-1, e), q(1, e), q(1, f), q(-1, f)]; const ne = [0, 0, 0], nf = [0, 0, 0]; ne[e] = s; nf[f] = t; this.cuad(P, [ne, ne, nf, nf], P.map((p) => uv(p, e)), o); }
      return this;
    }
    // superficie de revolución: perfil [[radio, altura], …]
    torno(x, y, z, P, o = {}) {
      const n = o.n || 20, c = color(o.c || '#ffffff'), m = matDe(o.mat || 'liso'), e = o.emi || 0; let v = 0; const filas = [];
      for (let i = 0; i < P.length; i++) { const A = P[max(0, i - 1)], B = P[min(P.length - 1, i + 1)], dr = B[0] - A[0], dy = B[1] - A[1], l = hypot(dr, dy) || 1; if (i) v += hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); const f = []; for (let j = 0; j <= n; j++) { const a = j / n * 2 * PI; f.push(this.vert([x + cos(a) * P[i][0], y + P[i][1], z + sin(a) * P[i][0]], [cos(a) * dy / l, -dr / l, sin(a) * dy / l], [a * max(0.02, P[i][0]), v], c, m, e)); } filas.push(f); }
      for (let i = 1; i < filas.length; i++) for (let j = 0; j < n; j++) this.k.push(filas[i - 1][j], filas[i][j], filas[i][j + 1], filas[i - 1][j], filas[i][j + 1], filas[i - 1][j + 1]); return this;
    }
    cil(x, y, z, r, h, o = {}) { const b = min(0.004, r / 3, h / 3); return this.torno(x, y, z, [[0, 0], [r - b, 0], [r - b, 0], [r, b], [r, b], [r, h - b], [r, h - b], [r - b, h], [r - b, h], [0, h]], o); }
    bola(x, y, z, r, o = {}) { const P = [], n = o.m || 12; for (let i = 0; i <= n; i++) { const a = -PI / 2 + PI * i / n; P.push([max(1e-5, cos(a) * r), sin(a) * r * (o.alto || 1)]); } return this.torno(x, y, z, P, o); }
    // tubo que sigue unos puntos [x, y, z, radio]
    tubo(P, o = {}) {
      const n = o.n || 8, c = color(o.c || '#ffffff'), m = matDe(o.mat || 'liso'), e = o.emi || 0; let up = [0.3, 0.1, 0.95], v = 0; const filas = [];
      for (let i = 0; i < P.length; i++) { const A = P[max(0, i - 1)], B = P[min(P.length - 1, i + 1)], t = GL.norma([B[0] - A[0], B[1] - A[1], B[2] - A[2]]); let r = GL.cruz(t, up); if (hypot(...r) < 0.05) r = GL.cruz(t, [1, 0.2, 0]); r = GL.norma(r); const u = GL.cruz(r, t); up = u; if (i) v += hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], P[i][2] - P[i - 1][2]); const f = [], R = P[i][3] == null ? o.r || 0.02 : P[i][3]; for (let j = 0; j <= n; j++) { const a = j / n * 2 * PI, N = [0, 1, 2].map((k) => r[k] * cos(a) + u[k] * sin(a)); f.push(this.vert([0, 1, 2].map((k) => P[i][k] + N[k] * R), N, [j / n * 2 * PI * max(R, 0.02), v], c, m, e)); } filas.push(f); }
      for (let i = 1; i < filas.length; i++) for (let j = 0; j < n; j++) this.k.push(filas[i - 1][j], filas[i][j], filas[i][j + 1], filas[i - 1][j], filas[i][j + 1], filas[i - 1][j + 1]); return this;
    }
    // hoja plana: rectángulo en x, y mirando a +z (o la normal que diga la matriz). lam: usa la lámina entera
    hoja(x, y, z, w, h, o = {}) { const u = o.lam ? [[0, 0], [1, 0], [1, 1], [0, 1]] : [[0, 0], [w, 0], [w, h], [0, h]]; return this.cuad([[x, y, z], [x + w, y, z], [x + w, y + h, z], [x, y + h, z]], [0, 0, 1], u, o); }
    // tela: rejilla deformada. f(u, v) → [x, y, z]
    tela(nx, ny, f, o = {}) {
      const c = color(o.c || '#ffffff'), m = matDe(o.mat || 'tela'), I = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u = i / nx, v = j / ny, p = f(u, v), a = f(u + 0.01, v), b = f(u, v + 0.01), n = o.n || GL.cruz(GL.resta(a, p), GL.resta(b, p)); I.push(this.vert(p, GL.norma(n), [u * (o.w || 1), v * (o.h || 1)], c, m, o.emi || 0)); }
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; this.k.push(I[a], I[a + 1], I[a + nx + 2], I[a], I[a + nx + 2], I[a + nx + 1]); } return this;
    }
    suma(M, m = null) { const b = this.n, v = M.v, T = m ? por(this.m, m) : this.m; for (let i = 0; i < v.length; i += 16) { const P = aplica(T, [v[i], v[i + 1], v[i + 2]]), N = GL.norma([T[0] * v[i + 3] + T[4] * v[i + 4] + T[8] * v[i + 5], T[1] * v[i + 3] + T[5] * v[i + 4] + T[9] * v[i + 5], T[2] * v[i + 3] + T[6] * v[i + 4] + T[10] * v[i + 5]]); this.a.push(...P, ...N, v[i + 6], v[i + 7], v[i + 8], v[i + 9], v[i + 10], v[i + 11], v[i + 12], v[i + 13], v[i + 14], v[i + 15]); this.n++; } for (const k of M.i) this.k.push(b + k); return this; }
    malla() { return cierra(new Float32Array(this.a), new Uint32Array(this.k)); }
  }
  function cierra(v, i) { const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (let k = 0; k < v.length; k += 16) for (let e = 0; e < 3; e++) { a[e] = min(a[e], v[k + e]); b[e] = max(b[e], v[k + e]); } const vacia = !v.length; return { v, i, id: serie++, c: vacia ? [0, 0, 0] : a.map((q, e) => (q + b[e]) / 2), r: vacia ? 0 : hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2, min: a, max: b }; }

  // ── Cuerpos orgánicos ──
  // V: volúmenes { a, b, ra, rb, h: hueso, c: color, m: material, k: suavidad con que se une, resta }. a y b: extremos de una cápsula de radio variable
  // «ex» aplasta la cápsula: [sx, sy, sz] divide las distancias por eje
  function organico(V, paso, { ruido = null, suave = 0.02, mezcla = 0.0035 } = {}) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const q of V) { q.b = q.b || q.a; q.rb = q.rb == null ? q.ra : q.rb; q.ex = q.ex || [1, 1, 1]; q.col = color(q.c || '#ffffff'); q.mat = matDe(q.m || 'piel'); q.k = q.k == null ? suave : q.k; q.ab = [q.b[0] - q.a[0], q.b[1] - q.a[1], q.b[2] - q.a[2]]; q.L = (q.ab[0] / q.ex[0]) ** 2 + (q.ab[1] / q.ex[1]) ** 2 + (q.ab[2] / q.ex[2]) ** 2 || 1e-9; q.em = min(...q.ex); if (!q.resta) for (let e = 0; e < 3; e++) { const R = max(q.ra, q.rb) * q.ex[e] + q.k; lo[e] = min(lo[e], q.a[e] - R, q.b[e] - R); hi[e] = max(hi[e], q.a[e] + R, q.b[e] + R); } }
    for (let e = 0; e < 3; e++) { lo[e] -= paso * 2; hi[e] += paso * 2; } const n = lo.map((v, e) => ceil((hi[e] - v) / paso) + 1), S = new Float32Array(n[0] * n[1] * n[2]);
    const dist = (q, x, y, z) => { const px = (x - q.a[0]) / q.ex[0], py = (y - q.a[1]) / q.ex[1], pz = (z - q.a[2]) / q.ex[2], bx = q.ab[0] / q.ex[0], by = q.ab[1] / q.ex[1], bz = q.ab[2] / q.ex[2], t = clamp((px * bx + py * by + pz * bz) / q.L); return (hypot(px - bx * t, py - by * t, pz - bz * t) - (q.ra + (q.rb - q.ra) * t)) * q.em; };
    const campo = (x, y, z) => { let d = 9, dp = 9, dn = 9; for (const q of V) { let e = dist(q, x, y, z); if (!q.resta) { if (q.m === 'pelo') dp = min(dp, e); else dn = min(dn, e); } if (q.resta) { e = -e; const h = clamp(0.5 + 0.5 * (e - d) / q.k); d = lerp(d, e, h) + q.k * h * (1 - h); } else { if (e - d > q.k) continue; const h = clamp(0.5 + 0.5 * (d - e) / q.k); d = lerp(d, e, h) - q.k * h * (1 - h); } } return ruido ? d + ruido(x, y, z, d, clamp((dn - dp) / 0.008 + 0.5)) : d; };
    // por bloques: si el centro queda lejos de la superficie, todo el bloque está dentro o fuera y no se calcula punto por punto
    const B = max(4, Math.round(0.04 / paso)), lejos = B * paso * 0.87 + 0.035, Y0 = n[0], Z0 = n[0] * n[1];
    for (let kb = 0; kb < n[2]; kb += B) for (let jb = 0; jb < n[1]; jb += B) for (let ib = 0; ib < n[0]; ib += B) {
      const c = campo(lo[0] + (ib + (B - 1) / 2) * paso, lo[1] + (jb + (B - 1) / 2) * paso, lo[2] + (kb + (B - 1) / 2) * paso), salta = abs(c) > lejos;
      for (let k = kb; k < min(kb + B, n[2]); k++) for (let j = jb; j < min(jb + B, n[1]); j++) for (let i = ib; i < min(ib + B, n[0]); i++) S[i + j * Y0 + k * Z0] = salta ? c : campo(lo[0] + i * paso, lo[1] + j * paso, lo[2] + k * paso);
    }
    const a = [], F = [], I = new Int32Array(S.length).fill(-1), X = 1, Y = n[0], Z = n[0] * n[1], ES = [0, X, Y, X + Y, Z, X + Z, Y + Z, X + Y + Z], AR = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]]; let N = 0;
    for (let k = 0; k < n[2] - 1; k++) for (let j = 0; j < n[1] - 1; j++) for (let i = 0; i < n[0] - 1; i++) {
      const o = i + j * Y + k * Z; let m = 0; for (let c = 0; c < 8; c++) if (S[o + ES[c]] < 0) m |= 1 << c; if (!m || m === 255) continue; let x = 0, y = 0, z = 0, s = 0; for (const [p, q] of AR) if ((m >> p & 1) !== (m >> q & 1)) { const t = S[o + ES[p]] / (S[o + ES[p]] - S[o + ES[q]]); x += lerp(p & 1, q & 1, t); y += lerp(p >> 1 & 1, q >> 1 & 1, t); z += lerp(p >> 2, q >> 2, t); s++; }
      const P = [lo[0] + (i + x / s) * paso, lo[1] + (j + y / s) * paso, lo[2] + (k + z / s) * paso], e = paso * 0.45, g = GL.norma([campo(P[0] + e, P[1], P[2]) - campo(P[0] - e, P[1], P[2]), campo(P[0], P[1] + e, P[2]) - campo(P[0], P[1] - e, P[2]), campo(P[0], P[1], P[2] + e) - campo(P[0], P[1], P[2] - e)]);
      let d1 = 9, d2 = 9, q1 = null, h2 = -1; for (const q of V) if (!q.resta) { const d = dist(q, ...P); if (d < d1) { if (q1 && (q1.h || 0) !== (q.h || 0)) { d2 = d1; h2 = q1.h || 0; } d1 = d; q1 = q; } else if ((q.h || 0) !== (q1.h || 0) && d < d2) { d2 = d; h2 = q.h || 0; } }
      let col = [0, 0, 0], sw = 0; for (const q of V) if (!q.resta) { const d = dist(q, ...P) - d1; const mz = q.mat === q1.mat ? mezcla : 0.0007; if (d < mz * 5) { const w = Math.exp(-d / mz); sw += w; for (let e = 0; e < 3; e++) col[e] += q.col[e] * w; } } for (let e = 0; e < 3; e++) col[e] /= sw; for (const q of V) if (q.resta && q.c) { const R = q.cr || 0.005, w = clamp(1 - dist(q, ...P) / R); if (w > 0) for (let e = 0; e < 3; e++) col[e] = lerp(col[e], q.col[e], w * w * (3 - 2 * w)); } const w = h2 < 0 ? 0 : 0.5 * (1 - clamp((d2 - d1) / 0.055)), an = Math.atan2(P[2] - (q1.a[2] + q1.b[2]) / 2, P[0] - (q1.a[0] + q1.b[0]) / 2), rr = max(q1.ra, q1.rb, 0.03);
      a.push(...P, ...g, abs(g[1]) > 0.8 ? P[0] : an * rr, abs(g[1]) > 0.8 ? P[2] : P[1], ...col, q1.mat, 0, q1.h || 0, h2 < 0 ? 0 : h2, w); I[o] = N++;
    }
    for (let k = 1; k < n[2] - 1; k++) for (let j = 1; j < n[1] - 1; j++) for (let i = 1; i < n[0] - 1; i++) { const o = i + j * Y + k * Z, s = S[o] < 0; for (const [d, u, v] of [[X, Y, Z], [Y, Z, X], [Z, X, Y]]) if (s !== S[o + d] < 0) { const q = [I[o - u - v], I[o - v], I[o], I[o - u]]; if (q.some((w) => w < 0)) continue; if (s) F.push(q[0], q[1], q[2], q[0], q[2], q[3]); else F.push(q[0], q[2], q[1], q[0], q[3], q[2]); } }
    return cierra(new Float32Array(a), new Uint32Array(F));
  }
  window.TerrorFormas = { Forma, organico, cierra, color, azar, clamp, lerp, G };
})();
