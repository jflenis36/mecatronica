import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Un dron de cuatro hélices tiene **cuatro** motores y vive en un mundo de **seis** libertades. Le faltan dos. Para ir hacia adelante no tiene con qué empujar: tiene que **inclinarse**, y con eso pierde altura.

Es un objeto que se cae todo el tiempo y se corrige cuatrocientas veces por segundo.`,
teoria: R`
## Empuje y potencia
Una hélice mueve aire hacia abajo. Por cantidad de movimiento (disco actuador):
$$ T=2\rho A v_i^2,\qquad P_{ideal}=T v_i=\frac{T^{3/2}}{\sqrt{2\rho A}} $$ # vᵢ: velocidad inducida. Doblar el área baja 30 % la potencia para el mismo peso.
La potencia real se divide entre la **figura de mérito** (0,5–0,75). Por eso las hélices grandes y lentas vuelan más tiempo.
$$ T=k_F\omega^2,\qquad\tau=k_M\omega^2 $$

## Mezclar cuatro motores
En X, con brazo efectivo $d=L/\sqrt2$:
$$ \begin{bmatrix}T\\\tau_x\\\tau_y\\\tau_z\end{bmatrix}=\begin{bmatrix}1&1&1&1\\-d&d&d&-d\\-d&d&-d&d\\-c&-c&c&c\end{bmatrix}\begin{bmatrix}f_1\\f_2\\f_3\\f_4\end{bmatrix} $$ # c = kM/kF: dos giran a un lado y dos al otro. (Los signos dependen de la numeración.)
La **guiñada** es débil: solo tiene el arrastre de las hélices.

## Dinámica
$$ m\ddot p=-mg\,e_3+T\,R\,e_3,\qquad J\dot\omega+\omega\times J\omega=\tau $$
Lo que quiera la posición, lo pide como **vector** de fuerza; su dirección define la actitud deseada, y su tamaño, el empuje.
**Planitud diferencial:** posición y guiñada determinan **todo** lo demás. Una trayectoria suave hasta la cuarta derivada (*snap*) es una trayectoria que los motores pueden seguir. Por eso se planean polinomios de mínimo snap.

## Cascada
| Lazo | Frecuencia | Sensor |
|-|-|-|
| Velocidad angular | 1–8 kHz | giróscopo |
| Actitud | 250–1000 Hz | IMU fusionada |
| Velocidad | 50–100 Hz | GPS, flujo óptico |
| Posición | 20–50 Hz | GPS, visión |
Cada uno, varias veces más rápido que el de afuera. El de adentro lo limita el **motor**: 20–60 ms de constante de tiempo.

## Reserva
Empuje máximo / peso ≥ 2. A inclinación θ, el empuje para no caer es $mg/\cos\theta$. Cerca del suelo el aire empuja de más (**efecto suelo**, por debajo de un diámetro). Bajar recto y rápido mete al dron en su propio remolino (*vortex ring*): se sale avanzando.

## Autonomía
$$ t=\frac{E_{bat}\,\eta}{P}\ \propto\ \frac{m_b}{(m_0+m_b)^{3/2}} $$ # Más batería ayuda hasta m_b = 2m₀; el óptimo es plano, y antes manda la maniobra.

## Otras formas
Ala fija: diez veces más alcance, no puede quedarse quieta. VTOL híbridos. Hexarrotor: puede sobrevivir a un motor perdido.

## Reglas y personas
Registro, altura máxima, línea de vista, distancia a gente y aeropuertos: **consulta la autoridad de tu país antes de volar**. Hélices fuera al probar en la mesa. Siempre.

## Ruta para seguir
Beard y McLain → simulación (Gazebo con PX4 o ArduPilot) → leer el código de un controlador de vuelo abierto → dron pequeño con protectores → vuelo con visión.`,
form: [[R`P=\frac{T^{3/2}}{\sqrt{2\rho A}\,FM}`, 'Potencia en vuelo estacionario'], [R`T=\frac{mg}{\cos\theta}`, 'Empuje inclinado'], [R`a=g\tan\theta`, 'Aceleración horizontal'], [R`t=E\eta/P`, 'Autonomía']],
ejemplo: { t: 'Un cuadricóptero de 1,2 kg', d: { m: 1.2, D: 0.254, FM: 0.6, et: 0.75, Wh: 74, use: 0.8, Tm: 8.5, th: 30, tm: 40, rho: 1.2 }, c: ({ m, D, FM, et, Wh, use, Tm, th, tm, rho }) => { const A = (Math.PI * D * D) / 4, T = (m * 9.81) / 4, vi = Math.sqrt(T / (2 * rho * A)), Pi = 4 * T * vi, P = Pi / (FM * et), t = (Wh * use * 60) / P, D2 = 0.33, A2 = (Math.PI * D2 * D2) / 4, P2 = (4 * T * Math.sqrt(T / (2 * rho * A2))) / (FM * et), c = Math.cos((th * Math.PI) / 180); return { A: 1e4 * A, T, vi, Pi, P, t, I: P / 14.8, P2, t2: (Wh * use * 60) / P2, r: Tm / T, mx: (Math.acos((m * 9.81) / (4 * Tm)) * 180) / Math.PI, a: 9.81 * Math.tan((th * Math.PI) / 180), k: 1 / c, dz: 0.5 * 9.81 * (1 - c) * 0.25, f: 1000 / (2 * Math.PI * tm), g: P / (m * 1000) }; }, x: R`
**Datos.** Cuatro hélices de 10″ ({{D}} m), batería 4S de {{Wh}} Wh, figura de mérito {{FM}}, motor y ESC al {{et}}.
**Por hélice:** $T=mg/4={{T:2}}$ N; área {{A:0}} cm²; velocidad inducida {{vi:1}} m/s.
$$ P=\frac{4\,T\,v_i}{FM\cdot\eta}=\frac{ {{Pi:0}} }{0{,}6\times0{,}75}={{P:0}}\ \text{W}\quad({{I:1}}\ \text{A}) $$
**Autonomía** usando el 80 %: $74\times0{,}8\times60/{{P:0}}={{t:0}}$ min (en el aire quieto; volando, menos).
**¿Hélices de 13″?** {{P2:0}} W: {{t2:0}} min. **Un {{D}} → 0,33 m da 30 % más de vuelo**, si caben y el motor tiene menos KV.
**Reserva.** Cada motor da {{Tm}} N: relación {{r:1}}. Inclinación máxima sin caer: {{mx:0}}°.
**Una inclinación de {{th}}°:** aceleración {{a:1}} m/s². Exige {{k:3}} veces el empuje. Si el control **no** lo compensa, en medio segundo cae {{dz:2}} m.
**El límite del lazo.** Motor con {{tm}} ms: polo en {{f:1}} Hz. El lazo de velocidad angular no puede ir mucho más allá de 2–3 veces eso; la actitud, 3–4 veces menos; la posición, alrededor de 0,5–1 Hz. **Toda la agilidad del dron se decide en la masa del rotor.**
**Interpretación.** Hélice grande para durar, hélice ligera para maniobrar. No se puede tener todo.` },
lab: ['dron', { r: 'esc', wr: 0.8, m: 1.2, L: 0.18, f: 8.5, tm: 40, kp: 1.6, kv: 4.5, kr: 16, vi: 0, fa: 0 }, ['Mira la inclinación mientras acelera: ¿pierde altura?', 'Sube la constante de tiempo del motor hasta que oscile.', 'Pon viento lateral: ¿qué error queda sin término integral?']],
ej: [
{ n: 1, g: (r) => ({ m: r.e(3, 40) / 10, t: r.e(5, 45, 5), F: r.e(15, 40) / 10 }), x: d => `Un cuadricóptero de ${f(d.m, 1)} kg se inclina ${d.t}° manteniendo altura. ¿Empuje total? ¿Aceleración horizontal? Si su empuje máximo es ${f(d.F, 1)} veces el peso, ¿a qué inclinación máxima mantiene altura?`, p: [['T', 'Empuje', 'N'], ['a', 'Aceleración', 'm/s²'], ['x', 'Máxima', '°']], s: ({ m, t, F }) => { const c = (t * Math.PI) / 180; return { T: (m * 9.81) / Math.cos(c), a: 9.81 * Math.tan(c), x: (Math.acos(1 / F) * 180) / Math.PI }; }, h: ['La componente vertical debe seguir valiendo $mg$.'], y: R`{{T:1}} N; {{a:2}} m/s²; {{x:1}}°.`, m: [[({ m, t }) => ({ T: m * 9.81 * Math.cos((t * Math.PI) / 180), a: 9.81 * Math.sin((t * Math.PI) / 180) }), 'Al inclinarse hace falta **más** empuje: se divide entre cos θ.']] },
{ n: 2, g: (r) => ({ m: r.e(5, 50) / 10, D: r.de([0.127, 0.152, 0.203, 0.254, 0.33, 0.381]), E: r.e(20, 200, 10), e: r.e(35, 55, 5) }), x: d => `Cuadricóptero de ${f(d.m, 1)} kg con hélices de ${f(d.D, 3)} m, batería de ${d.E} Wh (usa 80 %), eficiencia total (figura de mérito × eléctrica) de ${d.e} %. ρ = 1,2 kg/m³. ¿Velocidad inducida? ¿Potencia? ¿Minutos en estacionario?`, p: [['v', '$v_i$', 'm/s'], ['P', 'Potencia', 'W'], ['t', 'Tiempo', 'min']], s: ({ m, D, E, e }) => { const T = (m * 9.81) / 4, A = (Math.PI * D * D) / 4, v = Math.sqrt(T / (2.4 * A)), P = (4 * T * v) / (e / 100); return { v, P, t: (E * 48) / P }; }, h: ['Empuje por hélice: $mg/4$.', '$v_i=\\sqrt{T/(2\\rho A)}$.'], y: R`{{v:2}} m/s; {{P:0}} W; {{t:1}} min.`, m: [[({ m, D, E, e }) => { const T = m * 9.81, A = (Math.PI * D * D) / 4, v = Math.sqrt(T / (2.4 * A)), P = (T * v) / (e / 100); return { v, P, t: (E * 48) / P }; }, 'El peso se reparte entre **cuatro** discos.']] },
{ n: 3, g: (r) => ({ T: r.e(8, 40), x: r.e(-5, 5) / 20, y: r.e(1, 8) / 20, z: r.e(-4, 4) / 50, L: r.e(10, 30) / 100, c: r.de([0.01, 0.015, 0.02]) }), x: d => `En X con brazo L = ${f(d.L, 2)} m ($d=L/\\sqrt2$) y c = ${f(d.c, 3)} m, usa la matriz de la teoría. Se pide T = ${d.T} N, τx = ${f(d.x, 2)}, τy = ${f(d.y, 2)}, τz = ${f(d.z, 2)} N·m. Calcula $f_1$ y $f_2$.`, p: [['a', '$f_1$', 'N'], ['b', '$f_2$', 'N']], piso: { a: 0.02, b: 0.02 }, s: ({ T, x, y, z, L, c }) => { const d = L / Math.SQRT2; return { a: (T - x / d - y / d - z / c) / 4, b: (T + x / d + y / d - z / c) / 4 }; }, h: ['Las columnas de la matriz son ortogonales: la inversa es la traspuesta escalada.', '$f_i=\\frac14\\left(T\\pm\\frac{\\tau_x}{d}\\pm\\frac{\\tau_y}{d}\\pm\\frac{\\tau_z}{c}\\right)$.'], y: R`{{a:2}} N y {{b:2}} N. (Si alguno sale negativo, el pedido es imposible: el control debe recortar, primero la guiñada.)`, m: [[({ T, x, y, z, L, c }) => ({ a: (T - x / L - y / L - z / c) / 4, b: (T + x / L + y / L - z / c) / 4 }), 'En configuración X el brazo efectivo es $L/\\sqrt2$.']] },
],
falla: { t: 'un dron que se voltea al despegar', x: 'Primer vuelo tras cambiar una hélice. Al acelerar, da una voltereta instantánea hacia un lado.', q: '¿Causa más probable?', l: ['Viento', 'Una hélice del sentido contrario o un motor girando al revés', 'Batería baja', 'GPS sin señal'], ok: 1, si: 'Ese motor empuja hacia abajo o casi nada: el control pide más, y empeora. Sin hélices, comprueba sentido y numeración de cada motor.', no: ['No voltea en décimas de segundo.', '', 'No tendría fuerza para voltear.', 'No interviene al despegar en actitud.'] },
preg: [
{ q: 'Para avanzar, un cuadricóptero debe…', o: ['acelerar los motores traseros para siempre', 'inclinarse, y aumentar el empuje para no caer', 'girar en guiñada', 'mover las hélices'], ok: 1, si: 'Está subactuado: cuatro mandos, seis libertades.', no: '¿Hacia dónde empuja siempre?' },
{ q: 'Duplicar el área de las hélices, con el mismo peso, cambia la potencia ideal a…', o: ['la mitad', '71 %', 'el doble', 'igual'], ok: 1, si: '1/√2.', no: 'P ∝ A^(−1/2).' },
{ q: 'La guiñada responde lento porque…', o: ['no hay sensor', 'solo cuenta con el par de arrastre de las hélices', 'pesa más', 'el control es malo'], ok: 1, si: 'c es de 1–2 cm; el brazo, de 15.', no: 'Compara c con d en la matriz.' },
],
explica: { q: 'Explica cómo se mueve hacia adelante un aparato que solo sabe empujar hacia arriba.', claves: ['Se inclina, y parte del empuje va hacia adelante.', 'Como pierde empuje hacia arriba, acelera los motores.', 'Para frenar, se inclina al revés.', 'Se corrige cientos de veces por segundo.'] },
uso: R`
- **Inspección, mapas, agricultura.**
- **Búsqueda y rescate.**
- **Entrega ligera.**
- **Investigación** en control: es el banco de pruebas favorito.`,
ref: [['beard', 'Modelado, control y estimación de aeronaves pequeñas'], ['handbook', 'Robótica aérea'], ['lynch', 'Orientación en SO(3)']],
};
