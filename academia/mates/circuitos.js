// Simulador de circuitos por análisis nodal modificado (MNA). Nodo 0 = tierra.
// Elementos: { t, k (nombre), n: [nodos], … }
//  R {r} · C {c, v0} · L {l, i0} · V {v | f(t), ac} · I {i | f(t)} · D {is, n, vz} · Q {tipo, bf} · M {tipo, vt, k} · O ideal con saturación [+, −, salida] {a, max, min} · S interruptor {ron, f(t) → bool}
import { resuelve } from './algebra.js';
import { cx, cmas, cmul, cdiv } from './complejo.js';
const VT = 0.02585, { exp, abs, max, min, log, SQRT2 } = Math;
const lim = (v, a, nv, is) => { const vc = nv * log(nv / (SQRT2 * is)); if (v > vc && abs(v - a) > 2 * nv) return a > 0 ? a + nv * (v > a ? log(1 + (v - a) / nv) : -log(1 + (a - v) / nv)) : nv * log(max(v, 1e-9) / nv); return v; };
export class Circuito {
  constructor(el) { this.el = el; this.N = max(0, ...el.flatMap((e) => e.n)); let m = this.N; for (const e of el) if ('VLO'.includes(e.t)) e.j = m++; this.m = m; this.x = Array(m).fill(0); this.t = 0; this.reinicia(); }
  reinicia() { this.t = 0; this.x = Array(this.m).fill(0); for (const e of this.el) { e.q = e.t === 'C' ? e.v0 ?? 0 : e.t === 'L' ? e.i0 ?? 0 : 0; e.va = 0; e.vb = 0; e.ip = 0; } }
  v(n, x = this.x) { return n ? x[n - 1] : 0; }
  // Corriente del elemento, positiva de n[0] hacia n[1].
  i(k) { const e = typeof k === 'string' ? this.el.find((q) => q.k === k) : k; return e.i_ ?? 0; }
  arma(x, t, h) {
    const m = this.m, A = Array.from({ length: m }, () => Array(m).fill(0)), b = Array(m).fill(0), V = (n) => (n ? x[n - 1] : 0);
    const G = (a, c, g) => { if (a) A[a - 1][a - 1] += g; if (c) A[c - 1][c - 1] += g; if (a && c) { A[a - 1][c - 1] -= g; A[c - 1][a - 1] -= g; } }, J = (a, c, i) => { if (a) b[a - 1] -= i; if (c) b[c - 1] += i; }, T = (f, c, g) => { if (f && c) A[f - 1][c - 1] += g; };
    for (const e of this.el) {
      const [a, c, d] = e.n;
      if (e.t === 'R') G(a, c, 1 / e.r);
      else if (e.t === 'S') G(a, c, 1 / (e.f(t, V) ? e.ron ?? 0.01 : e.roff ?? 1e7));
      else if (e.t === 'I') J(a, c, e.f ? e.f(t) : e.i);
      else if (e.t === 'C') { if (h) { const g = e.c / h; G(a, c, g); J(a, c, -g * e.q); } else G(a, c, 1e-12); }
      else if (e.t === 'V' || e.t === 'L') { const j = e.j; if (a) { A[a - 1][j] += 1; A[j][a - 1] += 1; } if (c) { A[c - 1][j] -= 1; A[j][c - 1] -= 1; } if (e.t === 'V') b[j] = e.f ? e.f(t) : e.v; else if (h) { A[j][j] -= e.l / h; b[j] = (-e.l / h) * e.q; } else A[j][j] -= 1e-9; }
      else if (e.t === 'O') { const j = e.j, vd = V(a) - V(c), K = e.a ?? 1e5, hi = e.max ?? 12, lo = e.min ?? -12, u = K * vd; A[d - 1][j] += 1; A[j][d - 1] += 1; const sat = e.sat = u > hi ? 1 : u < lo ? -1 : 0; if (sat) b[j] = sat > 0 ? hi : lo; else { if (a) A[j][a - 1] -= K; if (c) A[j][c - 1] += K; } }
      else if (e.t === 'D') { const is = e.is ?? 1e-12, nv = (e.nn ?? 1.6) * VT; let v = lim(V(a) - V(c), e.va, nv, is); if (e.vz && v < -e.vz + 0.05) { const w = lim(-(v + e.vz), e.vb, nv, is); e.vb = w; v = -e.vz - w; const g = (is * exp(min(80, w / nv))) / nv + 1e-9, i = -is * (exp(min(80, w / nv)) - 1); G(a, c, g); J(a, c, i - g * v); } else { const g = (is * exp(min(80, v / nv))) / nv + 1e-9, i = is * (exp(min(80, v / nv)) - 1) + 1e-9 * v; G(a, c, g); J(a, c, i - g * v); } e.va = v; }
      else if (e.t === 'Q') { // Ebers-Moll simplificado. Nodos [colector, base, emisor].
        const s = e.tipo === 'pnp' ? -1 : 1, is = e.is ?? 1e-14, bf = e.bf ?? 150, br = e.br ?? 2; const vbe = lim(s * (V(c) - V(d)), e.va, VT, is), vbc = lim(s * (V(c) - V(a)), e.vb, VT, is); e.va = vbe; e.vb = vbc; const ef = exp(min(80, vbe / VT)), er = exp(min(80, vbc / VT)), gf = (is * ef) / VT + 1e-12, gr = (is * er) / VT + 1e-12, iF = is * (ef - 1), iR = is * (er - 1);
        const ic = iF - iR * (1 + 1 / br), ib = iF / bf + iR / br, Ic = s * (ic - gf * vbe + gr * (1 + 1 / br) * vbc), Ib = s * (ib - (gf / bf) * vbe - (gr / br) * vbc);
        T(a, c, gf - gr * (1 + 1 / br)); T(a, d, -gf); T(a, a, gr * (1 + 1 / br)); T(c, c, gf / bf + gr / br); T(c, d, -gf / bf); T(c, a, -gr / br); T(d, c, -(gf - gr * (1 + 1 / br)) - gf / bf - gr / br); T(d, d, gf + gf / bf); T(d, a, -gr * (1 + 1 / br) + gr / br);
        if (a) b[a - 1] -= Ic; if (c) b[c - 1] -= Ib; if (d) b[d - 1] += Ic + Ib;
      } else if (e.t === 'M') { // MOSFET de nivel 1. Nodos [drenador, compuerta, surtidor]; con diodo de cuerpo implícito en el puente.
        const s = e.tipo === 'p' ? -1 : 1, vt = e.vt ?? 2, K = e.kn ?? 0.5, la = e.la ?? 0.002; let D = a, S = d; if (s * (V(D) - V(S)) < 0) [D, S] = [S, D]; const vgs = min(s * (V(c) - V(S)), e.va + 3), vds = s * (V(D) - V(S)); e.va = vgs; const vo = vgs - vt; let i = 0, gm = 0, gd = 1e-9; if (vo > 0) { if (vds < vo) { i = K * (vo * vds - vds * vds / 2) * (1 + la * vds); gm = K * vds; gd = K * (vo - vds) + 1e-9 + la * i; } else { i = (K / 2) * vo * vo * (1 + la * vds); gm = K * vo; gd = (K / 2) * vo * vo * la + 1e-9; } }
        const I = s * (i - gm * vgs - gd * vds); G(D, S, gd); T(D, c, gm); T(D, S, -gm); T(S, c, -gm); T(S, S, gm); J(D, S, I); }
    }
    return [A, b];
  }
  // Resuelve el circuito no lineal en el instante t. h = 0 da el punto de operación en continua.
  resuelve(t = 0, h = 0) { let x = this.x.slice(); const nl = this.el.some((e) => 'DQMO'.includes(e.t)); let err = 0; for (let k = 0; k < (nl ? 200 : 1); k++) { const [A, b] = this.arma(x, t, h); for (let i = 0; i < this.N; i++) A[i][i] += 1e-12; const y = resuelve(A, b); if (!y) return false; err = 0; for (let i = 0; i < this.N; i++) err = max(err, abs(y[i] - x[i])); const f = nl && err > 5 && k < 150 ? 5 / err : 1; x = x.map((v, i) => v + f * (y[i] - v)); if (nl && err < 1e-7 * max(1, ...x.slice(0, this.N).map(abs))) break; } this.x = x; this.err = err; this.corrientes(t, h); return true; }
  corrientes(t, h) { const V = (n) => this.v(n); for (const e of this.el) { const [a, c, d] = e.n, v = V(a) - V(c); if (e.t === 'R') e.i_ = v / e.r; else if (e.t === 'S') e.i_ = v / (e.f(t, V) ? e.ron ?? 0.01 : e.roff ?? 1e7); else if (e.t === 'I') e.i_ = e.f ? e.f(t) : e.i; else if (e.t === 'C') e.i_ = h ? (e.c * (v - e.q)) / h : 0; else if ('VLO'.includes(e.t)) e.i_ = this.x[e.j]; else if (e.t === 'D') { const nv = (e.nn ?? 1.6) * VT, is = e.is ?? 1e-12; e.i_ = e.vz && v < -e.vz + 0.05 ? -is * (exp(min(80, -(v + e.vz) / nv)) - 1) : is * (exp(min(80, v / nv)) - 1); } else if (e.t === 'Q') { const s = e.tipo === 'pnp' ? -1 : 1, is = e.is ?? 1e-14, bf = e.bf ?? 150, br = e.br ?? 2, f = is * (exp(min(80, (s * (V(c) - V(d))) / VT)) - 1), r = is * (exp(min(80, (s * (V(c) - V(a))) / VT)) - 1); e.i_ = s * (f - r * (1 + 1 / br)); e.ib = s * (f / bf + r / br); } else if (e.t === 'M') { const s = e.tipo === 'p' ? -1 : 1, K = e.kn ?? 0.5, la = e.la ?? 0.002; let D = V(a), S = V(d), g = 1; if (s * (D - S) < 0) { [D, S] = [S, D]; g = -1; } const vo = s * (V(c) - S) - (e.vt ?? 2), ds = s * (D - S); e.i_ = vo <= 0 ? 0 : s * g * (ds < vo ? K * (vo * ds - ds * ds / 2) : (K / 2) * vo * vo) * (1 + la * ds); } } }
  dc() { this.resuelve(0, 0); for (const e of this.el) { if (e.t === 'C') e.q = this.v(e.n[0]) - this.v(e.n[1]); if (e.t === 'L') e.q = e.i_; } return this; }
  // Avanza un paso h con Euler implícito: estable aun con interruptores.
  paso(h) { this.t += h; const ok = this.resuelve(this.t, h); for (const e of this.el) { if (e.t === 'C') e.q = this.v(e.n[0]) - this.v(e.n[1]); if (e.t === 'L') e.q = e.i_; } return ok; }
  // Análisis en alterna de pequeña señal para circuitos lineales: fasores de nodo a la pulsación w.
  ac(w) { const m = this.m, A = Array.from({ length: m }, () => Array.from({ length: m }, () => [0, 0])), b = Array.from({ length: m }, () => [0, 0]), G = (a, c, y) => { if (a) A[a - 1][a - 1] = cmas(A[a - 1][a - 1], y); if (c) A[c - 1][c - 1] = cmas(A[c - 1][c - 1], y); if (a && c) { A[a - 1][c - 1] = cmas(A[a - 1][c - 1], [-y[0], -y[1]]); A[c - 1][a - 1] = cmas(A[c - 1][a - 1], [-y[0], -y[1]]); } };
    for (const e of this.el) { const [a, c, d] = e.n; if (e.t === 'R') G(a, c, [1 / e.r, 0]); else if (e.t === 'C') G(a, c, [0, w * e.c]); else if (e.t === 'V' || e.t === 'L') { const j = e.j; if (a) { A[a - 1][j] = cmas(A[a - 1][j], cx(1)); A[j][a - 1] = cmas(A[j][a - 1], cx(1)); } if (c) { A[c - 1][j] = cmas(A[c - 1][j], cx(-1)); A[j][c - 1] = cmas(A[j][c - 1], cx(-1)); } if (e.t === 'V') b[j] = cx(e.ac ?? 0); else A[j][j] = [0, -w * e.l]; } else if (e.t === 'O') { const j = e.j, wt = e.gbw ? (2 * Math.PI * e.gbw) / (e.a ?? 1e5) : 0, K = cdiv(cx(e.a ?? 1e5), [1, wt ? w / wt : 0]); A[d - 1][j] = cx(1); A[j][d - 1] = cx(1); if (a) A[j][a - 1] = cmas(A[j][a - 1], [-K[0], -K[1]]); if (c) A[j][c - 1] = cmas(A[j][c - 1], K); } }
    return resuelveC(A, b).slice(0, this.N); }
}
export function resuelveC(A, b) { const n = b.length; A = A.map((f) => f.map((x) => x.slice())); b = b.map((x) => x.slice()); for (let k = 0; k < n; k++) { let q = k; for (let i = k + 1; i < n; i++) if (Math.hypot(...A[i][k]) > Math.hypot(...A[q][k])) q = i; [A[k], A[q]] = [A[q], A[k]]; [b[k], b[q]] = [b[q], b[k]]; for (let i = k + 1; i < n; i++) { const f = cdiv(A[i][k], A[k][k]); if (!f[0] && !f[1]) continue; for (let j = k; j < n; j++) { const s = cmul(f, A[k][j]); A[i][j] = [A[i][j][0] - s[0], A[i][j][1] - s[1]]; } const s = cmul(f, b[k]); b[i] = [b[i][0] - s[0], b[i][1] - s[1]]; } } const x = Array(n); for (let i = n - 1; i >= 0; i--) { let s = b[i]; for (let j = i + 1; j < n; j++) { const q = cmul(A[i][j], x[j]); s = [s[0] - q[0], s[1] - q[1]]; } x[i] = cdiv(s, A[i][i]); } return x; }
