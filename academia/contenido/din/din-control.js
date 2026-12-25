import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Dos maneras de escribir en una pizarra. Puedes pensar en cada articulación ("codo 3° más") o puedes pensar en la **tiza** ("un poco a la derecha"). Con la primera es fácil mover el brazo y difícil hacer una recta; con la segunda, al revés.

El control articular y el cartesiano son esas dos formas. Cada una tiene su sitio.`,
teoria: R`
## Cuatro niveles, de simple a completo
**1. PD independiente por eje.**
$$ \boldsymbol\tau=K_p(\mathbf q_d-\mathbf q)-K_d\dot{\mathbf q} $$ # Trata los acoplamientos como perturbación. Vale con reducciones grandes y poca velocidad.
Deja error por gravedad: $e=g(\mathbf q)/K_p$.
**2. PD + gravedad.** Añade $\mathbf g(\mathbf q)$. Se **demuestra** estable en cualquier punto fijo, sin conocer $M$ ni $C$ (Takegaki y Arimoto, 1981). Para posicionar, suele bastar.
**3. PD + anticipación.** Suma lo que la trayectoria pedirá, calculado con las consignas: $M(\mathbf q_d)\ddot{\mathbf q}_d+C\dot{\mathbf q}_d+\mathbf g(\mathbf q_d)$.
**4. Par calculado.** Cancela la dinámica medida e impone la que tú quieras:
$$ \boldsymbol\tau=M(\mathbf q)\left[\ddot{\mathbf q}_d+K_d\dot{\mathbf e}+K_p\mathbf e\right]+C\dot{\mathbf q}+\mathbf g\ \Rightarrow\ \ddot{\mathbf e}+K_d\dot{\mathbf e}+K_p\mathbf e=0 $$ # Con el modelo exacto, cada eje queda como un segundo orden independiente: K_p = ωₙ², K_d = 2ζωₙ.
Con un modelo aproximado queda un error de orden $(\hat M^{-1}M-I)$: sigue funcionando, con menos lucimiento.

## Control cartesiano
Se define el error en la mano y se lleva a pares con el jacobiano:
$$ \boldsymbol\tau=J^T\left(K_p\mathbf e_x+K_d\dot{\mathbf e}_x\right)+\mathbf g(\mathbf q) $$ # Jacobiano traspuesto: resortes virtuales atados a la mano. No invierte nada y no explota en singularidades.
**Espacio operacional** (Khatib, 1987): usa la masa aparente en la mano,
$$ \Lambda=(JM^{-1}J^T)^{-1} $$ # Lo que "pesa" la mano en cada dirección. Permite dinámica desacoplada en x, y, z.

## El error de orientación
No restes ángulos de Euler. Con cuaterniones, $q_e=q_dq^{-1}$ y el error es $2\,\mathbf v_e\operatorname{signo}(w_e)$: un vector eje–ángulo.

## ¿Cuál usar?
| | Articular | Cartesiano |
|-|-|-|
| Rapidez y sencillez | ✓ | |
| Recta exacta de la mano | | ✓ |
| Singularidades | no le importan | cuidado |
| Contacto con el entorno | mal | ✓ |
| Límites articulares | naturales | hay que añadirlos |
Lo más común en la industria: planificar en cartesiano, invertir fuera de línea y controlar en articular.

## Lo que limita de verdad
Flexibilidad de los reductores (5–20 Hz), juego, fricción y retardo. Con uniones elásticas, medir solo el motor engaña: encoder en los dos lados.

## Prioridades
Con redundancia se ordenan tareas: primero no caerse, luego la mano, luego la postura. Cada una actúa en el espacio nulo de las anteriores. Hoy se resuelve como una optimización cuadrática a 1 kHz.`,
form: [[R`e=g(q)/K_p`, 'Error de un PD sin compensar'], [R`\tau=M(\ddot q_d+K_d\dot e+K_pe)+C\dot q+g`, 'Par calculado'], [R`\tau=J^TF`, 'Jacobiano traspuesto'], [R`\Lambda=(JM^{-1}J^T)^{-1}`, 'Masa aparente en la mano']],
ejemplo: { t: 'Cuatro controladores para la misma articulación', d: { I: 0.8, mgl: 20, kp: 200, w: 15, z: 1, a: 6, em: 20 }, c: ({ I, mgl, kp, w, z, a, em }) => { const e = mgl / kp, Kp = w * w; return { e: (e * 180) / Math.PI, mm: e * 600, kpn: mgl / (0.1 * Math.PI / 180), ta: I * a, ea: ((I * a) / kp * 180) / Math.PI, Kp, Kd: 2 * z * w, k2: I * w * w, eg: ((em / 100 * mgl) / (I * (1 - em / 100) * Kp) * 180) / Math.PI, eg2: ((em / 100 * mgl) / (I * (1 - em / 100) * Kp)) * 600, wm: Math.sqrt(mgl / (0.1 * Math.PI / 180) / I) / 2 / Math.PI }; }, x: R`
**Datos.** Inercia {{I}} kg·m², gravedad máxima {{mgl}} N·m, mano a 0,6 m del eje.
**1. PD solo** con $K_p={{kp}}$ N·m/rad. En reposo: $e=20/200$ rad = {{e:1}}°. La mano cuelga {{mm:0}} mm.
¿Subir $K_p$ hasta 0,1°? Harían falta {{kpn:0}} N·m/rad: ωₙ de {{wm:0}} Hz, en plena zona de resonancia de un reductor (5–20 Hz). **No se puede.**
**2. PD + gravedad.** El error en reposo desaparece. Al acelerar a {{a}} rad/s² aún faltan {{ta:1}} N·m: {{ea:1}}° de atraso.
**3. Con anticipación de aceleración.** También desaparece, en teoría.
**4. Par calculado** con ωₙ = {{w}} rad/s y ζ = {{z}}: $K_p=\omega_n^2={{Kp}}$ s⁻², $K_d={{Kd}}$ s⁻¹. Comportamiento idéntico en toda postura.
**Con 20 % de error en el modelo:** la gravedad mal cancelada deja {{eg:1}}°, {{eg2:0}} mm. Mejor que el PD solo, lejos de cero: se agrega una integral lenta.
**Interpretación.** El salto grande es del 1 al 2, y cuesta una línea de código. El 4 se justifica con velocidad alta o accionamiento directo.` },
lab: ['dinamica', { ct: 'pdg', f: 0.5, kp: 100, kd: 16, mc: 1, em: 0, g: '9.81', tm: 100 }, ['Recorre los cuatro controladores con la misma referencia.', 'Sube la frecuencia a 1,2 Hz: ¿cuál aguanta?', 'Pon −30 % de error de masa: ¿cuál se degrada más?']],
ej: [
{ n: 1, g: (r) => ({ g: r.e(5, 60, 5), k: r.e(100, 1000, 50), L: r.e(30, 100, 10) }), x: 'Un eje con PD soporta {{g}} N·m de gravedad con $K_p={{k}}$ N·m/rad. ¿Cuántos grados se hunde? ¿Cuántos mm baja la mano a {{L}} cm?', p: [['e', 'Error', '°'], ['m', 'Mano', 'mm']], s: ({ g, k, L }) => ({ e: ((g / k) * 180) / Math.PI, m: (g / k) * L * 10 }), h: ['$e=g/K_p$ en radianes.'], y: R`{{e:2}}° y {{m:1}} mm.`, m: [[({ g, k }) => ({ e: g / k }), 'Está en radianes.']] },
{ n: 2, g: (r) => ({ w: r.e(5, 30), z: r.de([0.7, 1]), M: r.e(2, 30), e: r.e(1, 10), v: r.e(-30, 30, 5), G: r.e(0, 20) }), x: d => `Par calculado en un eje: $M=${f(d.M / 10, 1)}$ kg·m², gravedad ${d.G} N·m, ωₙ = ${d.w} rad/s y ζ = ${f(d.z, 1)}. En este instante $e=${d.e}°$ y $\\dot e=${d.v}$ °/s, sin aceleración deseada. ¿Kp, Kd y par?`, p: [['p', '$K_p$', '1/s²'], ['d2', '$K_d$', '1/s'], ['T', 'Par', 'N·m']], piso: { T: 0.15 }, s: ({ w, z, M, e, v, G }) => { const D = Math.PI / 180, p = w * w, d2 = 2 * z * w; return { p, d2, T: (M / 10) * (p * e * D + d2 * v * D) + G }; }, h: ['$K_p=\\omega_n^2$, $K_d=2\\zeta\\omega_n$.', '$\\tau=M(K_pe+K_d\\dot e)+g$, en radianes.'], y: R`{{p}}, {{d2:1}} y {{T:2}} N·m.`, m: [[({ w, z, M, e, v }) => { const D = Math.PI / 180; return { T: (M / 10) * (w * w * e * D + 2 * z * w * v * D) }; }, 'Falta sumar la gravedad.']] },
{ n: 3, g: (r) => ({ a: r.e(2, 6), b: r.e(2, 5), q: r.e(0, 60, 10), s: r.e(30, 120, 10), k: r.e(200, 2000, 100), x: r.e(-20, 20, 2), y: r.e(-20, 20, 2) }), x: d => `Un brazo plano (${f(d.a / 10, 1)} y ${f(d.b / 10, 1)} m) en θ = (${d.q}°, ${d.s}°) usa jacobiano traspuesto con $K_p=${d.k}$ N/m. El error de la mano es (${d.x}, ${d.y}) mm. ¿Qué fuerza virtual y qué pares manda, sin gravedad ni amortiguamiento?`, p: [['fx', '$F_x$', 'N'], ['fy', '$F_y$', 'N'], ['t1', '$\\tau_1$', 'N·m'], ['t2', '$\\tau_2$', 'N·m']], piso: { fx: 0.01, fy: 0.01, t1: 0.05, t2: 0.05 }, s: ({ a, b, q, s, k, x, y }) => { const D = Math.PI / 180, X = (k * x) / 1000, Y = (k * y) / 1000, A = a / 10, B = b / 10, u = q * D, w = (q + s) * D; return { fx: X, fy: Y, t1: (-A * Math.sin(u) - B * Math.sin(w)) * X + (A * Math.cos(u) + B * Math.cos(w)) * Y, t2: -B * Math.sin(w) * X + B * Math.cos(w) * Y }; }, h: ['$\\mathbf F=K_p\\mathbf e$.', '$\\boldsymbol\\tau=J^T\\mathbf F$: columnas de J por F.'], y: R`F = ({{fx:2}}, {{fy:2}}) N; τ = ({{t1:3}}, {{t2:3}}) N·m.`, m: [[({ k, x, y }) => ({ fx: k * x, fy: k * y }), 'Pasa los milímetros a metros.']] },
],
falla: { t: 'una recta que sale curva', x: 'Un brazo debe trazar una línea de 40 cm. Se interpolan los ángulos entre el inicio y el final; cada articulación sigue su consigna perfectamente. La línea sale con 3 cm de panza.', q: '¿Dónde está el fallo?', l: ['El control articular es malo', 'Interpolar en ángulos no da una recta en el espacio', 'Falta par', 'La mesa está inclinada'], ok: 1, si: 'Interpola la **posición** de la mano, haz la inversa en muchos puntos y sigue esas consignas.', no: ['Siguió lo que le pidieron.', '', 'No hubo atraso.', 'La panza está en el plano.'] },
preg: [
{ q: 'Un PD más compensación de gravedad, para llegar a un punto fijo…', o: ['necesita M exacta', 'es estable sin conocer M ni C', 'siempre oscila', 'deja error'], ok: 1, si: 'Se demuestra con la energía como función de Lyapunov.', no: '¿Aparecen M o C en la ley de control?' },
{ q: 'El jacobiano traspuesto no falla en una singularidad porque…', o: ['la evita', 'no invierte ninguna matriz', 'es exacto', 'usa cuaterniones'], ok: 1, si: 'Solo que en la dirección perdida no produce movimiento.', no: '¿Qué operación explota ahí?' },
{ q: 'Subir mucho Kp para eliminar el error por gravedad…', o: ['es la solución ideal', 'choca con las resonancias del reductor', 'no cambia el error', 'reduce el ruido'], ok: 1, si: 'Mejor compensar lo que se conoce.', no: '¿Qué pasa con ωₙ?' },
],
explica: { q: 'Explica la diferencia entre controlar las articulaciones y controlar la mano, con la pizarra.', claves: ['Pensar en cada articulación es simple, pero la tiza no va recta.', 'Pensar en la tiza da la línea, pero alguien debe traducir a articulaciones.', 'La traducción cambia con la postura.', 'Para tocar cosas conviene pensar en la mano.'] },
uso: R`
- **Industria:** PD o cascada más anticipación.
- **Investigación:** par calculado y espacio operacional.
- **Humanoides:** control de cuerpo completo por prioridades.
- **Cirugía:** cartesiano escalado.`,
ref: [['spong', 'Control de manipuladores'], ['siciliano', 'Control de movimiento'], ['slotine', 'Control por par calculado']],
};
