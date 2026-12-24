import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Un sensor susurra milivoltios en una habitación llena de motores gritando. Entre él y el computador hay una cadena de pequeños circuitos, cada uno con un oficio: uno escucha sin molestar, otro amplifica, otro quita lo que sobra, otro acomoda el nivel.

Diseñar electrónica analógica es repartir bien ese trabajo. El orden importa tanto como las piezas.`,
teoria: R`
## La cadena de señal
Sensor → protección → **amplificación temprana** → filtro → desplazamiento de nivel → ADC. Regla de oro: amplifica lo antes posible, porque el ruido que entra después ya no se multiplica.
$$ e_{total}^2=e_1^2+\frac{e_2^2}{G_1^2}+\frac{e_3^2}{(G_1G_2)^2}+\dots $$ # Friis, referido a la entrada: la primera etapa decide.

## Acoplar etapas
Cada etapa tiene impedancia de entrada y de salida, que forman un divisor. Se busca $Z_{in}\ge10\,Z_{out}$.
|Acople directo|pasa la continua; también los offsets|
|Acople por capacitor|bloquea la continua; corte $f=\dfrac1{2\pi R_{in}C}$|

## Filtros activos
Con operacionales se hacen filtros de segundo orden sin bobinas. La celda de **Sallen–Key** pasa-bajas, con dos R y dos C, tiene
$$ H(s)=\frac{K\,\omega_0^2}{s^2+\frac{\omega_0}Qs+\omega_0^2},\qquad\omega_0=\frac1{\sqrt{R_1R_2C_1C_2}} $$ # Con R y C iguales: Q = 1/(3−K), y K ≥ 3 oscila.
| Familia | Rasgo | $Q$ (2.º orden) |
|-|-|-|
| Butterworth | plano en la banda | 0,707 |
| Bessel | retardo constante, no deforma pulsos | 0,577 |
| Chebyshev | cae más rápido, con ondulación | ≈ 1 |
Para orden 4 se ponen dos celdas; Butterworth usa $Q=0{,}541$ y $1{,}307$, no dos iguales.
**¿Cuál elegir?** Para medir amplitud, Butterworth; para pulsos, encoders o control, Bessel; para rechazar una interferencia cercana, Chebyshev.

## Adaptar nivel y escala
Convertir un rango $[a,b]$ en $[c,d]$ es una recta: $V_o=G\,V_i+B$ con
$$ G=\frac{d-c}{b-a},\qquad B=c-G\,a $$ # Un operacional como restador, con una referencia para B.
Ejemplo clásico: ±10 V de un sensor industrial a 0–3,3 V: $G=0{,}165$, $B=1{,}65$ V.

## Lazo de 4–20 mA
En fábricas la señal viaja como **corriente**: la resistencia del cable no la altera, un cable cortado da 0 mA (que se distingue de la medida mínima, 4 mA) y alimenta al propio sensor. Con 250 Ω se lee como 1–5 V.

## Etapas de potencia
|Clase A|siempre conduce, ≤ 25–50 %|
|Clase B y AB|dos transistores se turnan, ≤ 78 %|
|Clase D|PWM y filtro LC, > 90 %|
Un amplificador clase D y el control de un motor por PWM son el mismo circuito.

## Realimentación y oscilación
Un oscilador es un amplificador cuya realimentación vuelve **en fase** con ganancia 1 (**Barkhausen**). Es lo mismo que evitas en un lazo de control: conviene saber provocarlo para saber impedirlo.`,
form: [[R`e^2=e_1^2+e_2^2/G_1^2`, 'Ruido referido a la entrada'], [R`Q=1/(3-K)`, 'Sallen–Key con R y C iguales'], [R`G=\frac{d-c}{b-a},\ B=c-Ga`, 'Escalar un rango'], [R`f_c=\frac1{2\pi RC}`, 'Corte']],
ejemplo: { t: 'La cadena completa para una celda de carga', d: { S: 2, V: 5, F: 20, G: 200, fc: 10, en: 1.2 }, c: ({ S, V, F, G, fc, en }) => { const fs = S * V, C = 1, R = 1e6 / (2 * Math.PI * fc * C) / 1000, K = 3 - 1 / 0.707; return { fs, o: (fs * G) / 1000, sg: (fs * 1000) / (F * 1000), R, Rr: 15.8, K, Kr: (K - 1) * 10, nq: (5e6 / 4096) / (G * K), gr: ((5e6 / 4096 / (G * K)) * F) / fs, gn: (en * 6.6 * F * 1000) / (fs * 1000), G2: G * K, om: ((fs * G * K) / 1000) }; }, x: R`
**Datos.** Celda de {{F}} kg con sensibilidad de {{S}} mV/V a {{V}} V. Amplificador de instrumentación con $G={{G}}$ y ruido de {{en}} µV eficaces. Señal útil hasta {{fc}} Hz.
**Incógnitas.** Niveles, filtro y resolución en gramos.

**Señal.** A plena carga, $S\cdot V={{fs}}$ mV: {{sg:2}} µV por gramo.
**Amplificada.** {{o:0}} V a plena carga.
**Filtro.** Sallen–Key Butterworth: $K=3-1/0{,}707={{K:2}}$, que multiplica también la señal: {{om:1}} V a plena carga, que caben con margen en un ADC de 5 V.
Con $C=1$ µF, $R=\dfrac1{2\pi f_cC}={{R:1}}$ kΩ (15,8 kΩ comercial). La ganancia $K$ sale de 10 kΩ y {{Kr:1}} kΩ.
**Resolución por ADC de 12 bits.** {{nq:1}} µV a la entrada: {{gr:0}} g por paso.
**Resolución por ruido.** Pico a pico ≈ 6,6 × eficaz: {{gn:0}} g.
**Interpretación.** Los dos límites son del mismo orden: ningún eslabón sobra. Para llegar a 1 g haría falta un convertidor de 24 bits como los de las balanzas, y promediar.` },
lab: ['opamp', { t: 'sk', R1: 10, R2: 10, C: 10, A: 0.5, f: 1000, Vs: 12, gbw: 1 }, ['Barre la frecuencia alrededor del corte y mide cuántos decibelios cae por década.', 'Compara la fase con la de un solo RC a la misma frecuencia.', 'Cambia C para llevar el corte a 200 Hz. ¿Lo calculaste antes?']],
ej: [
{ n: 1, g: (r) => ({ a: r.de([-10, -5, 0, 1]), b: r.de([5, 10]), d: r.de([3.3, 5]) }), x: d => `Una señal va de ${d.a} a ${d.b} V y se quiere llevar a 0–${f(d.d)} V. ¿Qué ganancia y qué desplazamiento hacen falta?`, p: [['G', '$G$', ''], ['B', '$B$', 'V']], piso: { B: 0.005 }, s: ({ a, b, d }) => ({ G: d / (b - a), B: (-d * a) / (b - a) }), h: ['Es la recta que une los dos pares de puntos.'], y: R`$G=\frac{ {{d}}-0}{ {{b}}-({{a}})}={{G:4}}$ y $B=-Ga={{B:3}}$ V.`, m: [[({ b, d }) => ({ G: d / b }), 'El rango de entrada es $b-a$, no solo $b$.']] },
{ n: 2, g: (r) => ({ f: r.de([10, 50, 100, 200, 500, 1000]), C: r.de([10, 47, 100]), Q: r.de([[0.707, 'Butterworth'], [0.577, 'Bessel'], [1, 'Chebyshev suave']]) }), x: d => `Diseña un Sallen–Key de ${d.f} Hz con R y C iguales, $C=${d.C}$ nF y $Q=${f(d.Q[0])}$ (${d.Q[1]}). ¿Qué R y qué ganancia K? (para Bessel el corte real se corre un poco; ignóralo)`, p: [['R', '$R$', 'kΩ'], ['K', '$K$', '']], s: ({ f, C, Q }) => ({ R: 1e6 / (2 * Math.PI * f * C), K: 3 - 1 / Q[0] }), h: ['$\\omega_0=1/RC$.', '$Q=1/(3-K)$.'], y: R`$R={{R:2}}$ kΩ, $K={{K:3}}$: un no inversor con $R_2/R_1=K-1$.`, m: [[({ Q }) => ({ K: 1 / (3 - Q[0]) }), 'Despeja: $K=3-1/Q$.']] },
{ n: 3, g: (r) => ({ a: r.e(1, 10), b: r.e(20, 100, 10), G: r.e(5, 100, 5), c: r.e(100, 500, 50), H: r.e(2, 10) }), x: 'La primera etapa tiene ruido de {{a}} µV y ganancia {{G}}; la segunda, {{b}} µV y ganancia {{H}}; el ADC aporta {{c}} µV. Halla el ruido total referido a la entrada en ese orden y también si las dos etapas se intercambian.', p: [['x', 'En orden', 'µV'], ['y', 'Intercambiadas', 'µV']], s: ({ a, b, G, c, H }) => ({ x: Math.hypot(a, b / G, c / (G * H)), y: Math.hypot(b, a / H, c / (G * H)) }), h: ['Se suman cuadrados.', 'Cada ruido se divide entre toda la ganancia que lo precede.'], y: R`{{x:2}} µV en orden, {{y:2}} µV al revés. La primera etapa manda.`, m: [[({ a, b, c }) => ({ x: Math.hypot(a, b, c) }), 'Falta dividir cada ruido entre la ganancia anterior.']] },
],
falla: { t: 'un amplificador que oscila al conectar el cable', x: 'Un seguidor funciona perfecto en la placa. Al conectar 3 m de cable blindado a su salida, aparece una oscilación de 400 kHz.', q: '¿Qué hacer?', l: ['Bajar la ganancia', 'Poner 50–100 Ω en serie entre la salida y el cable', 'Quitar el blindaje', 'Usar una fuente mayor'], ok: 1, si: 'El cable suma unos 300 pF, que con la impedancia de salida retrasan la realimentación. La resistencia aísla esa capacidad.', no: ['Un seguidor ya tiene ganancia 1, que es el caso menos estable.', '', 'Entraría ruido, y seguiría habiendo capacidad.', 'No cambia la fase.'] },
preg: [
{ q: 'Con una señal de 1 mV y un cable largo hasta el ADC, ¿dónde amplificas?', o: ['Junto al ADC', 'Junto al sensor', 'Da igual', 'En software'], ok: 1, si: 'El ruido del cable se suma a una señal ya grande.', no: 'Aplica la fórmula de Friis.' },
{ q: '¿Qué ventaja tiene 4–20 mA sobre 0–10 V en 200 m de cable?', o: ['Gasta menos', 'La resistencia del cable no la altera y un cable roto se detecta', 'Es más rápida', 'Es digital'], ok: 1, si: 'La corriente es la misma en todo el lazo.', no: 'Piensa en Kirchhoff y en qué valor daría un cable cortado.' },
{ q: 'Debes medir la forma de un pulso sin deformarla. ¿Qué filtro?', o: ['Chebyshev', 'Bessel', 'Butterworth de orden 8', 'Ninguno sirve'], ok: 1, si: 'Retrasa todas las frecuencias por igual.', no: 'Lo que deforma un pulso es que cada frecuencia se retrase distinto.' },
],
explica: { q: 'Explica por qué conviene amplificar una señal débil lo antes posible, con el ejemplo de alguien que susurra.', claves: ['El ruido se cuela en cada tramo del camino.', 'Si primero subes el volumen, el ruido que entra después es pequeño en comparación.', 'Si amplificas al final, amplificas también todo el ruido recogido.', 'Por eso la primera etapa es la que más se cuida.'] },
uso: R`
- **Celdas de carga, termopares y galgas.**
- **Sensores industriales** 4–20 mA y 0–10 V.
- **Medición de corriente** en motores.
- **Audio y ultrasonido:** emisión en clase D.`,
ref: [['horowitz', 'Filtros activos, precisión y bajo ruido'], ['sedra', 'Realimentación, etapas de salida y filtros'], ['fraden', 'Acondicionamiento de señal']],
};
