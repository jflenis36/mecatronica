import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Un puente no se calcula para **el** camión de 20 toneladas: se calcula para cualquiera de hasta 40, con viento, y en acero que puede ser un poco peor de lo prometido. Un buen control tampoco se diseña para una planta, sino para **toda una familia** de plantas posibles.

La pregunta cambia: ya no es "¿qué tan bien funciona?", sino "¿qué tan mal puede salir?".`,
teoria: R`
## Describir lo que no sabes
| Incertidumbre | Ejemplo |
|-|-|
| Paramétrica | masa entre 2 y 5 kg |
| Dinámica no modelada | flexibilidad por encima de 30 Hz |
| No linealidad | fricción, juego |
Forma multiplicativa: la planta real es $G_p=G(1+W\Delta)$, con $|\Delta|\le1$. $|W(j\omega)|$ dice qué fracción puede equivocarse el modelo a cada frecuencia: chica a baja, mayor de 1 a alta.

## La condición clave
Teorema de la pequeña ganancia: el lazo es estable para **todas** las plantas de la familia si y solo si
$$ |T(j\omega)|<\frac1{|W(j\omega)|}\quad\text{para todo }\omega $$ # Donde el modelo es malo, T debe ser pequeña: no se puede ser rápido donde no se conoce la planta.
Y el desempeño pide $|S|<1/|W_p|$: S pequeña a baja frecuencia. Juntas:
$$ |W_pS|+|WT|<1 $$ # Desempeño robusto. La forma exacta del lazo que se busca al diseñar.

## Un solo número: $M_s$
$$ M_s=\max_\omega|S(j\omega)| $$ # Inverso de la distancia mínima de L al punto −1.
Garantiza $GM\ge\dfrac{M_s}{M_s-1}$ y $PM\ge2\arcsin\dfrac1{2M_s}$. Con $M_s=1{,}4$: ganancia ×3,5 y 42°. Es mejor que mirar los dos márgenes por separado, porque un lazo puede tener ambos buenos y aun así pasar rozando el −1.

## H infinito
Se declaran los pesos y un algoritmo busca el controlador que minimiza el **peor caso** sobre todas las frecuencias:
$$ \min_K\left\|\begin{matrix}W_pS\\W_uKS\\WT\end{matrix}\right\|_\infty $$ # Si el resultado es menor que 1, se cumple todo.
Produce controladores del orden de la planta más los pesos; luego se reducen.

## Observador de perturbaciones (DOB)
La versión de taller: compara lo que el modelo nominal dice que debió ocurrir con lo que ocurrió, y descuenta la diferencia filtrada con $Q(s)$. Hace que la planta real se comporte como la nominal hasta el ancho de $Q$.

## Saber cuándo parar
$$ \omega_c\lesssim\tfrac13\,\omega_{res},\qquad\omega_cL\lesssim0{,}8 $$ # Primera resonancia y retardo: los dos topes de casi todo servo.

## Validar
Monte Carlo: miles de simulaciones con parámetros al azar. Reporta el porcentaje que cumple, no la mejor curva. Con $n$ corridas sin fallos, la probabilidad de fallo es menor que $3/n$ con 95 % de confianza.
!val Los métodos robustos protegen contra la incertidumbre que **declaraste**. Un cable suelto no estaba en la familia.`,
form: [[R`|T|<1/|W|`, 'Estabilidad robusta'], [R`M_s=\max|S|`, 'Pico de sensibilidad'], [R`GM\ge\dfrac{M_s}{M_s-1}`, 'Ganancia garantizada'], [R`p<3/n`, 'Regla de tres (95 %)']],
ejemplo: { t: 'Un brazo que carga entre 0 y 5 kg', d: { J0: 0.4, m: 5, L: 0.6, wn: 12, z: 0.8 }, c: ({ J0, m, L, wn, z }) => { const J1 = J0 + m * L * L, kp = J0 * wn * wn, kd = 2 * z * J0 * wn, w1 = Math.sqrt(kp / J1), z1 = kd / (2 * Math.sqrt(kp * J1)), kp2 = J1 * wn * wn, kd2 = 2 * z * J1 * wn, w3 = Math.sqrt(kp2 / J0), z3 = kd2 / (2 * Math.sqrt(kp2 * J0)), M = (q) => 100 * Math.exp((-Math.PI * q) / Math.sqrt(1 - q * q)); return { J1, r: J1 / J0, kp, kd, w1, z1, M1: M(z1), kp2, kd2, w3, z3, fc: kd2 / J0 / 2 / Math.PI, n: 3000 }; }, x: R`
**Datos.** Inercia sin carga {{J0}} kg·m²; con {{m}} kg a {{L}} m sube a {{J1:1}}: {{r:1}} veces más.
**Diseño A: para el brazo vacío** (ωₙ = {{wn}}, ζ = {{z}}).
$K_p={{kp:1}}$, $K_d={{kd:2}}$. Con carga completa:
$$ \omega_n={{w1:1}},\qquad\zeta={{z1:2}} $$
{{M1:0}} % de sobrepaso: golpea la mesa.
**Diseño B: para la carga máxima.** $K_p={{kp2:0}}$, $K_d={{kd2:1}}$. Con el brazo **vacío**: $\omega_n={{w3:1}}$ rad/s y $\zeta={{z3:2}}$. Sin sobrepaso en papel… pero el cruce sube a unos {{fc:1}} Hz. Si la primera resonancia está a 15 Hz, queda demasiado cerca: vibrará.
**¿Entonces?** Ningún juego fijo sirve bien para {{r:1}}:1. Salidas:
- **Programar ganancias:** estimar el peso al levantarlo y cambiar.
- **Compensar:** par calculado con el peso medido más un DOB.
- **Aceptar** ser más lento: ωₙ = 6 en el peor caso.
**Interpretación.** El diseño robusto empieza por hacer estas dos cuentas: el **mejor** y el **peor** caso. Muchos lazos "misteriosos" se explican ahí.` },
lab: ['observador', { pc: 4, po: 10, ru: 0.5, d: 0, dm: 50, us: 'est', r: 0.4 }, ['Cambia la masa real de −50 a +100 %: ¿cuándo se degrada?', 'Haz el observador más rápido: ¿tolera mejor el error de masa?', 'Combina error de masa y perturbación: busca el peor caso.']],
ej: [
{ n: 1, g: (r) => ({ M: r.e(12, 30) / 10 }), x: d => `Un lazo tiene $M_s=${f(d.M, 1)}$. ¿Cuál es la menor distancia de $L$ al punto −1? ¿Qué margen de ganancia y de fase garantiza?`, p: [['d', 'Distancia', ''], ['g', 'Ganancia', '×'], ['p', 'Fase', '°']], s: ({ M }) => ({ d: 1 / M, g: M / (M - 1), p: (2 * Math.asin(1 / (2 * M)) * 180) / Math.PI }), h: ['$1/M_s$.', '$2\\arcsin(1/2M_s)$.'], y: R`{{d:3}}; ×{{g:2}}; {{p:1}}°.`, m: [[({ M }) => ({ g: M }), '$M_s/(M_s-1)$.']] },
{ n: 2, g: (r) => ({ a: r.e(1, 10) / 10, m: r.e(1, 6), L: r.e(30, 80, 10), z: r.de([0.7, 0.8, 1]) }), x: d => `Un brazo de inercia ${f(d.a, 1)} kg·m² se sintoniza vacío con ζ = ${f(d.z, 1)}. Se le añaden ${d.m} kg a ${d.L} cm sin cambiar las ganancias. ¿Cuántas veces crece la inercia? ¿Qué ζ queda?`, p: [['r', 'Relación', '×'], ['q', '$\\zeta$', '']], s: ({ a, m, L, z }) => { const r = 1 + (m * (L / 100) ** 2) / a; return { r, q: z / Math.sqrt(r) }; }, h: ['$J=J_0+mL^2$.', '$\\zeta=K_d/2\\sqrt{K_pJ}$: baja con la raíz.'], y: R`×{{r:2}}; ζ = {{q:3}}.`, m: [[({ a, m, L, z }) => ({ q: z / (1 + (m * (L / 100) ** 2) / a) }), 'Va con la raíz cuadrada.']] },
{ n: 3, g: (r) => ({ n: r.de([100, 300, 500, 1000, 5000]), f: r.e(5, 40), L: r.e(2, 20) }), x: 'a) En {{n}} simulaciones al azar no hubo fallos: ¿qué cota de probabilidad de fallo se puede afirmar con 95 % de confianza, en %? b) Un eje tiene la primera resonancia en {{f}} Hz y {{L}} ms de retardo total. ¿Qué ancho máximo permite cada límite, en rad/s, y cuál manda?', p: [['p', 'Cota', '%', 0.03], ['a', 'Resonancia', 'rad/s'], ['b', 'Retardo', 'rad/s'], ['q', 'Manda', '', [['r', 'La resonancia'], ['l', 'El retardo']]]], s: ({ n, f, L }) => { const a = (2 * Math.PI * f) / 3, b = 800 / L; return { p: 300 / n, a, b, q: a < b ? 'r' : 'l' }; }, h: ['$3/n$.', '$\\omega_{res}/3$ y $0{,}8/L$.'], y: R`{{p:3}} %; {{a:0}} y {{b:0}} rad/s.`, m: [[({ f }) => ({ a: f / 3 }), 'En rad/s: multiplica por 2π.']] },
],
falla: { t: 'un lote de drones, la mitad inestables', x: 'Un dron se sintoniza a la perfección. De 100 unidades del mismo modelo, 40 oscilan. Las hélices varían ±8 % en empuje y los motores ±10 % en KV.', q: '¿Cuál fue el error de método?', l: ['Comprar motores malos', 'Sintonizar al límite con un ejemplar en vez de diseñar para la dispersión', 'Volar de día', 'Usar PID'], ok: 1, si: 'Con margen de ganancia mayor de 1,5–2, un ±20 % no se nota. El mejor desempeño nominal suele ser el más frágil.', no: ['±10 % es normal.', '', 'Irrelevante.', 'Un PID con margen sirve.'] },
preg: [
{ q: 'Donde el modelo es muy incierto, conviene que |T| sea…', o: ['grande', 'pequeña', '1', 'infinita'], ok: 1, si: 'No confiar en la realimentación donde no se conoce la fase.', no: 'Mira la condición $|T|<1/|W|$.' },
{ q: 'Un lazo con GM = 6 dB y PM = 45° puede ser frágil porque…', o: ['son valores malos', 'una combinación pequeña de cambios de ganancia y fase puede tocar el −1', 'le falta integral', 'es digital'], ok: 1, si: 'Por eso se mira $M_s$.', no: 'Los márgenes miden cada cosa por separado.' },
{ q: 'Un control robusto suele ser…', o: ['más rápido que el nominal', 'más conservador', 'sin sensores', 'óptimo para un caso'], ok: 1, si: 'Paga con desempeño la tranquilidad.', no: '¿Qué se gana y qué se entrega?' },
],
explica: { q: 'Explica con el puente por qué diseñar para el caso típico es mala idea.', claves: ['La realidad varía: cargas, piezas, temperatura.', 'Se define qué tan distinta puede ser.', 'Se comprueba el peor caso, no el promedio.', 'Se cede algo de rendimiento a cambio de que siempre funcione.'] },
uso: R`
- **Brazos** con carga variable.
- **Producción en serie:** la dispersión manda.
- **Discos duros:** resonancias distintas en cada unidad.
- **Aeronaves:** toda la envolvente de vuelo.`,
ref: [['skogestad', 'Incertidumbre, sensibilidad y diseño H infinito'], ['astrom', 'Robustez y pico de sensibilidad']],
};
