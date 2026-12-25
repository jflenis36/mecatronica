import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
En un sistema lineal, el doble de empuje da el doble de efecto. En la realidad: el péndulo que da la vuelta, el tornillo que se traba, el motor que satura, la rueda que patina. El mundo es **no lineal**, y a veces eso es un estorbo y a veces una oportunidad.

Aquí aprendes a mirar el sistema entero de un vistazo, y a demostrar que se calmará **sin resolver ninguna ecuación**.`,
teoria: R`
## Qué hay de nuevo
Varios equilibrios, **ciclos límite** (oscilaciones que se sostienen solas), respuestas que dependen del tamaño, y caos. Nada de eso existe en lo lineal.

## El plano de fase
Para dos estados, dibuja velocidad contra posición: cada punto tiene una flecha y las trayectorias nunca se cruzan. De un vistazo ves equilibrios, cuencas de atracción y separatrices.
Cerca de un equilibrio decide el **jacobiano**:
$$ A=\left.\frac{\partial\mathbf f}{\partial\mathbf x}\right|_{\mathbf x_0} $$ # Si ningún valor propio tiene parte real cero, el no lineal se comporta igual cerca del punto (Hartman–Grobman).

## Lyapunov: la energía como argumento
Si encuentras $V(\mathbf x)$, positiva fuera del equilibrio y cero en él, tal que
$$ \dot V=\nabla V\cdot\mathbf f(\mathbf x)<0 $$ # …entonces el sistema se acerca. No hace falta la solución.
Si solo $\dot V\le0$, **LaSalle**: converge al mayor conjunto donde puede quedarse con $\dot V=0$.
**Péndulo con fricción:** $V=\tfrac12mL^2\dot\theta^2+mgL(1-\cos\theta)$ da $\dot V=-b\dot\theta^2\le0$. Se frena, y el único lugar donde puede quedarse quieto es un equilibrio.

## Linealización por realimentación
Si el modelo es bueno, cancela lo no lineal:
$$ m L^2\ddot\theta+b\dot\theta+mgL\sin\theta=\tau,\qquad\tau=mL^2v+b\dot\theta+mgL\sin\theta\ \Rightarrow\ \ddot\theta=v $$ # Luego v es un PD. En robots se llama par calculado.
!ojo Cancelar algo que **ayuda** (fricción, gravedad cuando baja) gasta energía y es frágil. No canceles por deporte.

## Modo deslizante
Elige una superficie donde el comportamiento sea bueno, $s=\dot e+\lambda e=0$, y empuja hacia ella con todo:
$$ u=u_{eq}-K\operatorname{signo}(s),\qquad K>|d|_{max} $$ # Sobre la superficie, e decae como e^{−λt} **sin importar** la perturbación.
Su defecto es el **castañeteo**: conmuta a gran velocidad. Se suaviza con una capa límite, $\operatorname{sat}(s/\Phi)$, a cambio de un error acotado de orden $\Phi/\lambda$.

## Energía para balancear
Para levantar un péndulo sin fuerza suficiente se le inyecta energía:
$$ u=k\,(E_d-E)\operatorname{signo}(\dot\theta\cos\theta) $$ # Y cerca de arriba se pasa a un LQR.

## Función descriptiva
Un relé con histéresis o el juego de un engranaje dentro de un lazo producen un ciclo límite. Se predice reemplazándolo por su ganancia equivalente: para un relé de amplitud $M$, $N(A)=\dfrac{4M}{\pi A}$. Así funciona la autosintonía: del ciclo se obtiene $K_u=\dfrac{4M}{\pi A}$.
!abierto Garantías formales para robots con contactos, impactos y fricción: campo activo (funciones de barrera, contracción, suma de cuadrados).`,
form: [[R`\dot V=\nabla V\cdot f<0`, 'Lyapunov'], [R`s=\dot e+\lambda e`, 'Superficie deslizante'], [R`K_u=4M/\pi A`, 'Ensayo de relé'], [R`\ddot\theta=v`, 'Tras linealizar por realimentación']],
ejemplo: { t: 'Autosintonizar un horno con un relé', d: { M: 30, A: 4, T: 90 }, c: ({ M, A, T }) => { const K = (4 * M) / (Math.PI * A); return { K, kp: 0.45 * K, Ti: T / 1.2, kz: 0.6 * K, tz: T / 2, td: T / 8, kc: K / 3.2, tc: 2.2 * T, w: (2 * Math.PI) / T }; }, x: R`
**Procedimiento.** Se reemplaza el PID por un relé: 80 W si falta temperatura, 20 W si sobra; es decir, $\pm M$ con $M={{M}}$ W alrededor de 50. El horno entra **solo** en un ciclo límite.
**Medición.** Amplitud $A={{A}}$ °C (de centro a pico), periodo $T_u={{T}}$ s.
**Ganancia última.** La función descriptiva del relé da
$$ K_u=\frac{4M}{\pi A}={{K:2}}\ \text{W/°C} $$
**¿Por qué?** El ciclo se sostiene cuando la señal vuelve igual y con 180° de atraso: justo la condición del margen de ganancia. El relé la encuentra **sin poner en riesgo** el equipo, porque la amplitud está limitada.
**Sintonía viva (Ziegler–Nichols, PI).** $K_p=0{,}45K_u={{kp:2}}$, $T_i=T_u/1{,}2={{Ti:0}}$ s.
**Sintonía tranquila (Tyreus–Luyben, PI).** $K_p=K_u/3{,}2={{kc:2}}$, $T_i=2{,}2T_u={{tc:0}}$ s. Para un horno, mejor esta.
**Interpretación.** Una no linealidad añadida a propósito midió el sistema. Es el botón "Auto" de los controladores comerciales: ahora sabes qué hace por dentro.` },
lab: ['nolineal', { s: 'pen', b: 0.4, c: 'no', k: 8, la: 1.5, d: 0, cap: 0, x0: 2.4, y0: 0 }, ['Suelta el péndulo desde varios puntos: ¿a qué equilibrio llega?', 'Elige modo deslizante y aplica una perturbación. Compara con el PD.', 'En Van der Pol, arranca dentro y fuera del ciclo: ¿adónde van?']],
ej: [
{ n: 1, g: (r) => ({ M: r.e(5, 100, 5), A: r.e(1, 20) / 2, T: r.e(10, 200, 10) }), x: d => `Un ensayo de relé con amplitud ±${d.M} produce una oscilación de ${f(d.A, 1)} de amplitud y periodo de ${d.T} s. ¿Cuánto vale $K_u$? Con Ziegler–Nichols PI (0,45 K_u; T_u/1,2), ¿qué $K_p$ y $T_i$?`, p: [['K', '$K_u$', ''], ['p', '$K_p$', ''], ['t', '$T_i$', 's']], s: ({ M, A, T }) => { const K = (4 * M) / (Math.PI * A); return { K, p: 0.45 * K, t: T / 1.2 }; }, h: ['$K_u=4M/\\pi A$.'], y: R`$K_u={{K:2}}$; $K_p={{p:2}}$; $T_i={{t:0}}$ s.`, m: [[({ M, A }) => ({ K: M / A }), 'Falta el factor 4/π de la componente fundamental.']] },
{ n: 2, g: (r) => ({ m: r.e(1, 5), L: r.e(20, 80, 10), t: r.e(-150, 150, 15) || 30, k: r.e(20, 100, 10), w: r.e(-3, 3) }), x: d => `Péndulo de ${d.m} kg y ${d.L} cm sin fricción, en θ = ${d.t}° (desde abajo) girando a ${d.w} rad/s. Se quiere llevar a 0° con $\\ddot\\theta=v=-${d.k}\\,\\theta-${f(2 * Math.sqrt(d.k), 2)}\\,\\dot\\theta$. ¿Cuánto vale $v$ y qué par hay que aplicar (con la compensación de gravedad)?`, p: [['v', '$v$', 'rad/s²'], ['T', 'Par', 'N·m']], piso: { v: 0.5, T: 0.1 }, s: ({ m, L, t, k, w }) => { const q = (t * Math.PI) / 180, v = -k * q - 2 * Math.sqrt(k) * w, l = L / 100; return { v, T: m * l * l * v + m * 9.81 * l * Math.sin(q) }; }, h: ['θ en radianes.', '$\\tau=mL^2v+mgL\\sin\\theta$.'], y: R`$v={{v:2}}$; {{T:2}} N·m.`, m: [[(d, s) => ({ T: d.m * (d.L / 100) ** 2 * s.v }), 'Falta compensar la gravedad.']] },
{ n: 3, g: (r) => ({ l: r.e(2, 15), e: r.e(-20, 20) / 100, v: r.e(-10, 10) / 10, D: r.e(1, 10), p: r.e(1, 10) / 10 }), x: d => `Modo deslizante con $s=\\dot e+${d.l}e$. Ahora $e=${f(d.e)}$ y $\\dot e=${f(d.v, 1)}$. ¿Cuánto vale $s$? ¿Hacia dónde empuja el control? Si llega a la superficie con $e=0{,}1$, ¿en cuánto tiempo baja a 0,005? Con capa límite Φ = ${f(d.p, 1)}, ¿qué error puede quedar?`, p: [['s', '$s$', ''], ['q', 'Empuja', '', [['n', 'Negativo'], ['p', 'Positivo'], ['c', 'Nada']]], ['t', 'Tiempo', 's'], ['x', 'Error máximo', '']], piso: { s: 0.01 }, s: ({ l, e, v, p }) => { const s = v + l * e; return { s, q: s > 1e-9 ? 'n' : s < -1e-9 ? 'p' : 'c', t: Math.log(20) / l, x: p / l }; }, h: ['Empuja contra el signo de $s$.', '$e=e_0e^{-\\lambda t}$.', '$\\Phi/\\lambda$.'], y: R`$s={{s:3}}$; {{t:3}} s; {{x:3}}.`, m: [[({ l, e, v }) => ({ s: e + l * v }), 'λ multiplica al error, no a su derivada.']] },
],
falla: { t: 'un par calculado que tiembla con carga', x: 'Un brazo con par calculado sigue trayectorias perfectas en vacío. Al sujetar una herramienta de 2 kg que nadie declaró, se hunde y luego oscila.', q: '¿Qué característica del método explica esto?', l: ['Es lento', 'Cancela con el modelo: si el modelo está mal, la cancelación queda incompleta y lo que sobra perturba', 'No usa velocidad', 'La fricción'], ok: 1, si: 'Declara la herramienta, añade integral o DOB, o usa adaptación o modo deslizante para la parte desconocida.', no: ['En vacío era rápido.', '', 'La usa.', 'Sería igual en vacío.'] },
preg: [
{ q: 'Encontrar una función de Lyapunov demuestra estabilidad. No encontrarla demuestra…', o: ['inestabilidad', 'nada', 'un ciclo límite', 'caos'], ok: 1, si: 'Quizá no la buscaste bien.', no: 'Ausencia de prueba no es prueba de ausencia.' },
{ q: 'Un ciclo límite se distingue de la oscilación de un resorte ideal porque…', o: ['es más rápido', 'su amplitud no depende de cómo empezó', 'es senoidal', 'se apaga'], ok: 1, si: 'Los estados cercanos caen en él.', no: '¿Qué pasa si das más impulso a cada uno?' },
{ q: 'El castañeteo del modo deslizante se reduce…', o: ['aumentando K', 'con una capa límite', 'quitando el sensor', 'subiendo la masa'], ok: 1, si: 'Se cambia exactitud por suavidad.', no: '¿Qué lo causa: el tamaño o el salto del signo?' },
],
explica: { q: 'Explica por qué basta saber que la energía siempre baja para afirmar que un péndulo se detendrá, sin resolver su movimiento.', claves: ['La energía no puede ser menor que la del fondo.', 'La fricción solo la quita mientras se mueve.', 'No puede bajar para siempre: tiene que parar.', 'El único lugar donde puede quedarse quieto es un equilibrio.'] },
uso: R`
- **Robots:** par calculado y control adaptativo.
- **Hidráulica y neumática:** ganancias muy variables.
- **Convertidores de potencia:** modo deslizante natural.
- **Autosintonía** en controladores comerciales.`,
ref: [['khalil', 'Estabilidad de Lyapunov y linealización por realimentación'], ['slotine', 'Modo deslizante y función descriptiva'], ['astrompid', 'Autosintonía por relé']],
};
