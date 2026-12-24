import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Un limpiaparabrisas convierte un motor que gira siempre igual en un vaivén perfecto. No hay programa ni sensor: la "inteligencia" está en el largo de cuatro barras. Un buen mecanismo es un cálculo hecho de metal.

En el libro armaste el cuatro barras y viste la leva. Aquí aprendes a **resolverlos**: dónde está cada punto, a qué velocidad y con qué fuerza.`,
teoria: R`
## Contar movimientos
$$ M=3(n-1)-2j_1-j_2 $$ # Grübler en el plano: n eslabones (con el fijo), j₁ juntas de un grado, j₂ de dos.
$M=1$ es un mecanismo con un motor; $M=0$, una estructura; $M<0$, una estructura con tensiones internas. En el espacio, $M=6(n-1)-\sum(6-f_i)$.
!ojo La fórmula no ve la geometría. Un paralelogramo con tres barras paralelas iguales da $M=0$ y, sin embargo, se mueve: tiene una barra de más.

## Grashof
Con eslabones ordenados, si $s+l\le p+q$ (corto más largo ≤ los otros dos), al menos uno da vueltas completas. Si el corto es la manivela junto a la base: **manivela–balancín**. Si el corto es la base: **doble manivela**.

## Posición: cerrar el lazo
Con números complejos, los vectores forman un polígono cerrado:
$$ a\,e^{j\theta_2}+b\,e^{j\theta_3}-c\,e^{j\theta_4}-d=0 $$ # Dos ecuaciones reales, dos incógnitas: θ₃ y θ₄.
En la práctica: la diagonal $f^2=a^2+d^2-2ad\cos\theta_2$ parte el cuadrilátero en dos triángulos y el resto es ley de cosenos. Hay **dos soluciones** (abierta y cruzada); el mecanismo se queda en la que se armó.

## Velocidad
Deriva el lazo. Queda un sistema **lineal**:
$$ \omega_4=\frac{a\,\omega_2\sin(\theta_2-\theta_3)}{c\,\sin(\theta_4-\theta_3)},\qquad\omega_3=\frac{a\,\omega_2\sin(\theta_4-\theta_2)}{b\sin(\theta_3-\theta_4)} $$ # Si θ₃ = θ₄ el denominador es cero: posición muerta.
**Fuerza gratis:** sin fricción, $T_2\omega_2=T_4\omega_4$. Conocida la velocidad, se conoce la ventaja mecánica.

## Ángulo de transmisión
$\mu$ es el ángulo entre el acoplador y el eslabón de salida. A 90° toda la fuerza empuja; cerca de 0° solo aprieta los pasadores. Regla: $40°\le\mu\le140°$ en toda la carrera.

## Biela–manivela
Con $\lambda=r/l$:
$$ x\approx r\Big[\cos\theta+\tfrac\lambda4\cos2\theta\Big]+\text{cte},\qquad\ddot x\approx-r\omega^2(\cos\theta+\lambda\cos2\theta) $$ # El segundo armónico es la razón de que vibren los motores de cuatro cilindros.

## Levas
La leva impone cualquier movimiento $s(\theta)$, pero la **sobreaceleración** (derivada de $a$) debe ser finita o el seguidor golpea.
| Ley | Aceleración | Uso |
|-|-|-|
| Uniforme | infinita en los extremos | nunca sola |
| Armónica | salta en los extremos | baja velocidad |
| Cicloidal | continua, $a_{max}=6{,}28\,h/\beta^2$ | alta velocidad |
| Polinomio 3-4-5 | continua, $5{,}77\,h/\beta^2$ | alta velocidad |
La geometría se comprueba con el **ángulo de presión**, menor que 30°, y se corrige con un círculo base mayor.

## Síntesis: el camino inverso
Diseñar es partir del movimiento deseado y hallar las barras. Con dos posiciones basta una construcción con mediatrices; con tres, un círculo por tres puntos; con más, se optimiza en computadora.`,
form: [[R`M=3(n-1)-2j_1-j_2`, 'Grübler'], [R`s+l\le p+q`, 'Grashof'], [R`\omega_4=\frac{a\omega_2\sin(\theta_2-\theta_3)}{c\sin(\theta_4-\theta_3)}`, 'Velocidad de salida'], [R`T_2\omega_2=T_4\omega_4`, 'Potencia conservada']],
ejemplo: { t: 'La pinza con mecanismo de palanca acodada', d: { a: 40, b: 40, F: 30, t1: 30, t2: 10, t3: 3 }, c: ({ a, b, F, t1, t2, t3 }) => { const q = (t) => F / (2 * Math.tan(t / 57.29578)), x = (t) => 2 * a * Math.cos(t / 57.29578); return { f1: q(t1), f2: q(t2), f3: q(t3), x1: x(t1), x2: x(t2), x3: x(t3), g1: q(t1) / F, g3: q(t3) / F, d: x(t3) - x(t2), mx: 2 * a }; }, x: R`
**Datos.** Dos barras de {{a}} mm forman un codo. Un cilindro empuja el codo con {{F}} N perpendicular a la línea que une los extremos, para enderezarlo. Un extremo está fijo y el otro aprieta la pieza.
**Incógnita.** La fuerza de apriete cuando cada barra forma {{t1}}°, {{t2}}° y {{t3}}° con la línea recta.

**Trabajo virtual.** Con $\theta$ el ángulo de cada barra: el codo está a $y=a\sin\theta$ y el extremo a $x=2a\cos\theta$. Entonces $\delta y=a\cos\theta\,\delta\theta$, $\delta x=-2a\sin\theta\,\delta\theta$.
$$ F\,\delta y+Q\,\delta x=0\;\Rightarrow\;Q=\frac{F}{2\tan\theta} $$
**Resultados.** A {{t1}}°: {{f1:0}} N. A {{t2}}°: {{f2:0}} N. A {{t3}}°: **{{f3:0}} N**, casi {{g3:0}} veces la entrada.
**A cambio.** Entre {{t2}}° y {{t3}}° la mordaza avanza solo {{d:2}} mm.
**Interpretación.** Cerca del punto muerto la fuerza crece sin límite… en el papel. En la realidad la fija la elasticidad de las piezas y el juego de los pasadores. Si se pasa un poco del punto muerto, la pinza queda **trabada** sin gastar energía, como una mordaza rápida de taller.` },
lab: ['cuatrobarras', { t: 'cb', a: 30, b: 90, c: 70, d: 100, q: 50, y: 40, w: 30 }, ['Mueve el punto del acoplador y mira las curvas que dibuja. Hay casi rectas escondidas.', 'Alarga la manivela hasta que deje de cumplir Grashof. ¿Qué hace el mecanismo?', 'Vigila el ángulo de transmisión en toda la vuelta.']],
ej: [
{ n: 1, g: (r) => ({ L: r.de([[30, 90, 70, 100], [40, 60, 80, 90], [50, 60, 40, 100], [20, 80, 60, 70], [60, 70, 50, 90], [30, 50, 40, 90]]) }), x: d => `Un cuatro barras tiene manivela ${d.L[0]}, acoplador ${d.L[1]}, salida ${d.L[2]} y base ${d.L[3]} mm. ¿Cuánto valen $s+l$ y $p+q$? ¿Puede la manivela dar la vuelta completa?`, p: [['a', '$s+l$', 'mm'], ['b', '$p+q$', 'mm'], ['g', '¿Vuelta completa?', '', [['s', 'Sí'], ['n', 'No']]]], s: ({ L }) => { const q = [...L].sort((x, y) => x - y), a = q[0] + q[3], b = q[1] + q[2]; return { a, b, g: a <= b && (L[0] === q[0] || L[3] === q[0]) ? 's' : 'n' }; }, h: ['Ordena los cuatro largos.', 'Además de cumplir Grashof, el corto debe ser la manivela o la base.'], y: R`$s+l={{a}}$, $p+q={{b}}$.`, m: [[({ L }) => ({ a: L[0] + L[1] }), 'Son el más corto y el más largo, no los dos primeros.']] },
{ n: 2, g: (r) => ({ r: r.e(20, 60, 5), k: r.e(3, 5, 0.5), n: r.e(200, 3000, 100), m: r.e(0.2, 2, 0.2) }), x: d => `Una biela–manivela tiene manivela de ${d.r} mm y biela de ${f(d.r * d.k)} mm. Gira a ${d.n} rpm y el pistón pesa ${f(d.m)} kg. Halla la carrera y la fuerza de inercia en el punto muerto superior.`, p: [['h', 'Carrera', 'mm'], ['F', 'Fuerza', 'N']], s: ({ r, k, n, m }) => { const w = (n * Math.PI) / 30, a = (r / 1000) * w * w * (1 + 1 / k); return { h: 2 * r, F: m * a, a }; }, h: ['$\\ddot x=r\\omega^2(1+\\lambda)$ en $\\theta=0$.'], y: R`Carrera $2r={{h}}$ mm. $a={{a:1}}$ m/s² y $F={{F:1}}$ N. Crece con el cuadrado de la velocidad.`, m: [[({ r, n, m }) => ({ F: m * (r / 1000) * ((n * Math.PI) / 30) ** 2 }), 'Falta el efecto de la biela: multiplica por $1+r/l$.']] },
{ n: 3, g: (r) => ({ h: r.e(10, 40, 5), b: r.e(60, 150, 10), n: r.e(60, 600, 60), l: r.de([['cicloidal', 2, 2 * Math.PI], ['polinomio 3-4-5', 1.875, 5.7735]]) }), x: d => `Una leva con ley ${d.l[0]} sube ${d.h} mm en ${d.b}° girando a ${d.n} rpm. Halla la velocidad y la aceleración máximas del seguidor. ($v_{max}=${f(d.l[1])}\\,h/T$ y $a_{max}=${f(d.l[2], 3)}\\,h/T^2$, con $T$ el tiempo de subida)`, p: [['v', '$v_{max}$', 'm/s'], ['a', '$a_{max}$', 'm/s²']], s: ({ h, b, n, l }) => { const T = b / (6 * n); return { v: (l[1] * h) / 1000 / T, a: (l[2] * h) / 1000 / T / T, T: T * 1000 }; }, h: ['A $n$ rpm la leva gira $6n$ grados por segundo.'], y: R`$T={{T:1}}$ ms. $v={{v:3}}$ m/s y $a={{a:1}}$ m/s². El resorte debe vencer $m\,a$ para que el seguidor no salte.`, m: [[({ h, n, l }) => ({ v: ((l[1] * h) / 1000 / 60) * n }), 'El tiempo no es el de una vuelta entera: es el del tramo de subida.']] },
],
falla: { t: 'una pinza que se traba a mitad de camino', x: 'Una pinza de cuatro barras cierra bien en vacío, pero con pieza se detiene cuando le faltan 5 mm, y el servo zumba. En ese punto el acoplador y la salida están casi en línea: μ = 12°.', q: '¿Cuál es el problema?', l: ['El servo tiene poco voltaje', 'El ángulo de transmisión es tan bajo que la fuerza aprieta los pasadores en vez de mover la salida', 'La pieza es muy dura', 'Hay demasiados grados de libertad'], ok: 1, si: 'Solo $\\sin12°=21\\,\\%$ de la fuerza produce par. Hay que cambiar los largos para que μ esté entre 40° y 140° donde se necesita fuerza.', no: ['En vacío llega bien.', '', 'Se detiene antes de tocarla por completo.', 'Tiene uno, y funciona sin carga.'] },
preg: [
{ q: 'Un mecanismo plano tiene 6 eslabones y 7 juntas de giro. ¿Cuántos motores necesita?', o: ['0', '1', '2', '3'], ok: 1, si: '$3(5)-2(7)=1$.', no: 'Aplica Grübler, contando la base como eslabón.' },
{ q: 'Cerca de la posición muerta, la ventaja mecánica…', o: ['tiende a cero', 'crece muchísimo, a cambio de casi no moverse', 'es 1', 'cambia de signo sin más'], ok: 1, si: 'Fuerza por velocidad se conserva.', no: 'Usa la conservación de potencia: la velocidad de salida tiende a cero.' },
{ q: '¿Por qué no se usa una ley de velocidad constante en una leva rápida?', o: ['Es difícil de fabricar', 'Al empezar y terminar exige aceleración infinita y golpea', 'Gasta más aceite', 'Hace la leva más grande'], ok: 1, si: 'La velocidad salta de cero a un valor en un instante.', no: 'Deriva la velocidad en el instante del arranque.' },
],
explica: { q: 'Explica cómo unas barras unidas pueden multiplicar la fuerza y qué se entrega a cambio.', claves: ['La energía que entra es la que sale.', 'Si la salida se mueve muy poco, su fuerza es muy grande.', 'Eso ocurre cuando las barras están casi en línea recta.', 'Justo en línea el mecanismo puede trabarse, para bien o para mal.'] },
uso: R`
- **Pinzas:** palanca acodada para apretar con poco motor.
- **Patas de robot:** cuatro barras que alejan el motor de la rodilla.
- **Máquinas de empaque:** levas a alta velocidad.
- **Robots paralelos:** varios lazos cerrados a la vez.
Compara las leyes de subida en [Leva y seguidor](#/lab/leva).`,
ref: [['norton', 'Mecanismos: Grashof, levas y ventaja mecánica'], ['shigley', 'Máquinas y mecanismos: consulta'], ['mtm', 'Mecanismos para proyectos']],
};
