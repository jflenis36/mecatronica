import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Un tanque, una silla de ruedas, un robot aspiradora: dos ruedas con motor independiente. Las dos iguales, va derecho. Una más rápida, dobla. Opuestas, gira en su sitio. Con **dos** números controla **tres** cosas (dónde está y hacia dónde mira)... pero no puede ir de lado.

Es el robot móvil más usado del mundo por una razón: máxima utilidad con mínimo mecanismo.`,
teoria: R`
## De las ruedas al cuerpo
Radio $r$, separación $b$ entre ruedas:
$$ v=\frac{r(\omega_d+\omega_i)}2,\qquad\omega=\frac{r(\omega_d-\omega_i)}b $$ # d: derecha. i: izquierda. ω positiva gira a la izquierda.
$$ \omega_{d,i}=\frac{v\pm\omega b/2}{r} $$ # Inversa: lo que el programa manda a los motores.
Radio de giro: $R=v/\omega$. Las dos ruedas giran alrededor de un mismo centro instantáneo, siempre sobre la línea de los ejes.

## Del cuerpo al mundo
$$ \dot x=v\cos\theta,\quad\dot y=v\sin\theta,\quad\dot\theta=\omega $$
Restricción de no deslizar: $\dot x\sin\theta-\dot y\cos\theta=0$. Es **no holónoma**: limita velocidades, no posiciones. Puedes llegar a cualquier postura, maniobrando.

## Integrar la posición
Con avances de rueda $\Delta s_d,\Delta s_i$:
$$ \Delta s=\frac{\Delta s_d+\Delta s_i}2,\ \ \Delta\theta=\frac{\Delta s_d-\Delta s_i}b,\ \ x\mathrel{+}=\Delta s\cos(\theta+\tfrac{\Delta\theta}2) $$ # El medio paso reduce muchísimo el error de integración.

## Ir a un punto
$$ \rho=\sqrt{\Delta x^2+\Delta y^2},\quad\alpha=\operatorname{atan2}(\Delta y,\Delta x)-\theta $$
$$ v=k_\rho\,\rho\cos\alpha,\qquad\omega=k_\alpha\,\alpha $$ # Envuelve α en (−180°, 180°]. Al llegar (ρ pequeño), apaga: α se vuelve loco cerca de cero.
**No existe** un control suave y fijo $u(\mathbf x)$ que estabilice posición **y** orientación a la vez (teorema de Brockett, 1983). Por eso los estacionamientos son por etapas.

## Seguir un camino: persecución pura
Mira un punto del camino a distancia $L_d$, en ángulo $\alpha$:
$$ \kappa=\frac{2\sin\alpha}{L_d},\qquad\omega=v\,\kappa $$ # L_d corto: preciso y nervioso. Largo: suave y corta curvas. Se escala con v.

## Saturación
Si una rueda pide más de lo que el motor da, **escala las dos** por el mismo factor. Recortar solo una cambia la curva.

## Diseño
- Rueda loca: evita que se eleve en baches; tres apoyos siempre tocan el piso.
- Centro de masa bajo y entre las ruedas y la loca.
- $b$ grande: gira con más estabilidad y mejor odometría; peor en pasillos.
- Orugas y cuatro ruedas fijas también giran así, **deslizando**: la $b$ efectiva es 1,3–2 veces la geométrica.

## Parientes
**Ackermann** (auto): $\tan\delta=L/R$, con radio mínimo. **Triciclo.** **Equilibrista** (dos ruedas): diferencial más péndulo invertido.`,
form: [[R`v=\tfrac r2(\omega_d+\omega_i)`, 'Avance'], [R`\omega=\tfrac rb(\omega_d-\omega_i)`, 'Giro'], [R`\kappa=2\sin\alpha/L_d`, 'Persecución pura'], [R`R=v/\omega`, 'Radio de giro']],
ejemplo: { t: 'Un robot de 65 mm de rueda toma una curva', d: { r: 32.5, b: 150, v: 0.4, R: 0.5, wm: 15, N: 1320, T: 0.05 }, c: ({ r, b, v, R, wm, N, T }) => { const w = v / R, wd = (v + (w * b) / 2000) / (r / 1000), wi = (v - (w * b) / 2000) / (r / 1000), vt = v * 1.3, wdt = (vt + ((vt / R) * b) / 2000) / (r / 1000), k = wm / wdt, nd = (wd * T * N) / 2 / Math.PI, ni = (wi * T * N) / 2 / Math.PI, sd = (Math.round(nd) / N) * 2 * Math.PI * r, si = (Math.round(ni) / N) * 2 * Math.PI * r; return { w, wd, wi, wdt, wit: (vt - ((vt / R) * b) / 2000) / (r / 1000), k, vk: vt * k, vr: vt, nd: Math.round(nd), ni: Math.round(ni), sd, si, s: (sd + si) / 2, th: ((sd - si) / b) * 180 / Math.PI, gd: (w * T * 180) / Math.PI, rpm: (wd * 30) / Math.PI }; }, x: R`
**Datos.** $r={{r}}$ mm, $b={{b}}$ mm. Se pide {{v}} m/s en una curva de {{R}} m a la izquierda. Motores: máximo {{wm}} rad/s. Encoder: {{N}} pulsos por vuelta.
**Giro.** $\omega=v/R={{w:2}}$ rad/s.
**Ruedas.** $\omega_d=\dfrac{0{,}4+0{,}8\times0{,}075}{0{,}0325}={{wd:2}}$ rad/s ({{rpm:0}} rpm); $\omega_i={{wi:2}}$ rad/s.
**¿30 % más rápido?** La derecha pediría {{wdt:1}} rad/s: no puede. Se escalan **las dos** por {{k:3}}: la curva queda idéntica, a {{vk:2}} m/s en vez de {{vr:2}}. Si solo se recortara la derecha, el robot abriría la curva.
**Odometría.** En {{T}} s llegan {{nd}} y {{ni}} pulsos: {{sd:2}} y {{si:2}} mm.
$$ \Delta s={{s:2}}\ \text{mm},\qquad\Delta\theta={{th:2}}^\circ $$
El valor ideal era {{gd:2}}°: la diferencia es la **resolución** del encoder. En cada paso es pequeña; en cien metros, no.
**Interpretación.** Cuatro fórmulas mueven, miden y corrigen el robot. El resto de la robótica móvil consiste en vivir con sus errores.` },
lab: ['movil', { t: 'dif', m: 'man', v: 0.5, w: 1, vy: 0, ld: 0.4, wm: 20, de: 30 }, ['Con v = 0 y w = 2, ¿dónde está el centro de giro?', 'Pasa a seguir camino y prueba ld = 0,1 y 1,2: compara el error.', 'Baja el límite de las ruedas y observa si la curva cambia.']],
ej: [
{ n: 1, g: (r) => ({ r: r.e(20, 100, 5), b: r.e(100, 500, 25), d: r.e(-15, 15), i: r.e(-15, 15) }), x: 'Ruedas de {{r}} mm de radio separadas {{b}} mm, a {{d}} (derecha) e {{i}} (izquierda) rad/s. ¿Con qué velocidad avanza y gira el robot?', p: [['v', '$v$', 'm/s'], ['w', '$\\omega$', 'rad/s']], piso: { v: 0.003, w: 0.01 }, s: ({ r, b, d, i }) => ({ v: (r * (d + i)) / 2000, w: (r * (d - i)) / b }), h: ['Suma entre 2; diferencia entre $b$.'], y: R`{{v:3}} m/s y {{w:3}} rad/s.`, m: [[({ r, b, d, i }) => ({ w: (r * (d - i)) / 2 / b }), 'El giro se divide entre $b$, no entre $2b$.']] },
{ n: 2, g: (r) => ({ r: r.e(20, 100, 5), b: r.e(100, 500, 25), v: r.e(2, 20) / 10, w: r.e(-30, 30, 2) / 10, m: r.e(10, 40) }), x: d => `Se pide v = ${f(d.v, 1)} m/s y ω = ${f(d.w, 1)} rad/s a un robot con r = ${d.r} mm y b = ${d.b} mm. ¿Qué velocidad lleva cada rueda? Con un máximo de ${d.m} rad/s, ¿por qué factor hay que escalar (1 si no hace falta)?`, p: [['d', 'Derecha', 'rad/s'], ['i', 'Izquierda', 'rad/s'], ['k', 'Factor', '']], piso: { i: 0.05, d: 0.05 }, s: ({ r, b, v, w, m }) => { const d = (v + (w * b) / 2000) / (r / 1000), i = (v - (w * b) / 2000) / (r / 1000); return { d, i, k: Math.min(1, m / Math.max(Math.abs(d), Math.abs(i))) }; }, h: ['$(v\\pm\\omega b/2)/r$.'], y: R`{{d:2}} y {{i:2}} rad/s; factor {{k:3}}.`, m: [[({ r, b, v, w }) => ({ d: (v - (w * b) / 2000) / (r / 1000), i: (v + (w * b) / 2000) / (r / 1000) }), 'Con ω positiva (izquierda), la rueda derecha va más rápido.']] },
{ n: 3, g: (r) => ({ x: r.e(-3, 3), y: r.e(-3, 3), a: r.e(1, 6), c: r.e(1, 5), t: r.e(-90, 90, 15), v: r.e(2, 10) / 10 }), x: d => `Un robot en (${d.x}, ${d.y}) m apunta a ${d.t}°. El punto que persigue está en (${d.x + d.a}, ${d.y + d.c}) m. ¿Qué distancia y ángulo α hay? Con persecución pura a ${f(d.v, 1)} m/s, ¿qué ω manda?`, p: [['L', 'Distancia', 'm'], ['al', '$\\alpha$', '°'], ['w', '$\\omega$', 'rad/s']], piso: { al: 0.3, w: 0.005 }, s: ({ a, c, t, v }) => { const L = Math.hypot(a, c), al = Math.atan2(c, a) - (t * Math.PI) / 180; return { L, al: (al * 180) / Math.PI, w: (2 * v * Math.sin(al)) / L }; }, h: ['$\\alpha=\\operatorname{atan2}(\\Delta y,\\Delta x)-\\theta$.', '$\\omega=2v\\sin\\alpha/L_d$.'], y: R`{{L:2}} m, {{al:1}}°, {{w:3}} rad/s.`, m: [[({ a, c, v }) => ({ al: (Math.atan2(c, a) * 180) / Math.PI, w: (2 * v * Math.sin(Math.atan2(c, a))) / Math.hypot(a, c) }), 'Resta la orientación del robot.']] },
],
falla: { t: 'un robot que gira 340° cuando faltaban 20°', x: 'Un robot apunta a 170° y debe mirar a −170°. En vez de girar 20° a la izquierda da casi una vuelta entera a la derecha.', q: '¿Qué falta?', l: ['Más ganancia', 'Envolver el error de ángulo en (−180°, 180°]', 'Un giroscopio', 'Ruedas nuevas'], ok: 1, si: '−170 − 170 = −340°, equivalente a +20°. ¦atan2(sin e, cos e)¦ lo resuelve.', no: ['Haría lo mismo, más rápido.', '', 'La medida era correcta.', 'No es mecánico.'] },
preg: [
{ q: 'Con las ruedas a la misma velocidad y sentidos opuestos, el robot…', o: ['avanza', 'gira en su lugar', 'va de lado', 'no se mueve'], ok: 1, si: 'v = 0, ω ≠ 0.', no: 'Pon los valores en las dos fórmulas.' },
{ q: 'La restricción no holónoma significa que…', o: ['no puede llegar a ciertos puntos', 'no puede moverse de lado, pero sí llegar a cualquier postura', 'no puede girar', 'tiene tres motores'], ok: 1, si: 'Limita velocidades, no posiciones.', no: '¿Puedes estacionar un auto en paralelo?' },
{ q: 'Una distancia de mirada muy corta en persecución pura produce…', o: ['curvas cortadas', 'oscilación alrededor del camino', 'nada', 'que se detenga'], ok: 1, si: 'Corrige de más con cada error pequeño.', no: '¿Cómo caminas si solo te miras los pies?' },
],
explica: { q: 'Explica cómo con solo dos ruedas motrices un robot puede llegar a cualquier lugar mirando hacia donde quiera.', claves: ['Iguales: avanza. Distintas: curva. Opuestas: gira.', 'No puede ir de lado directamente.', 'Combina avances y giros para lograrlo.', 'Es como estacionar un auto.'] },
uso: R`
- **Aspiradoras y robots de almacén.**
- **Sillas de ruedas eléctricas.**
- **Tractores y tanques.**
- **Tu proyecto de robot móvil.**`,
ref: [['siegwart', 'Cinemática de robots móviles'], ['lynch', 'Robots móviles con ruedas'], ['siciliano', 'Control de robots móviles']],
};
