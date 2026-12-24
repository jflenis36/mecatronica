import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Un traductor de idiomas te permite pensar en el idioma más cómodo y luego volver al original. La transformada de Laplace hace eso con las ecuaciones diferenciales: las traduce a un idioma donde **derivar es multiplicar**. Allí se resuelven con álgebra, y al final se traducen de vuelta.`,
teoria: R`
## La definición y por qué funciona
$$ F(s)=\mathcal L\{f\}=\int_0^\infty f(t)\,e^{-st}\,dt $$ # Pregunta cuánto se parece f a cada exponencial, creciente, decreciente o giratoria.
|$s$|frecuencia compleja σ + jω|1/s|
La exponencial $e^{-st}$ asegura que la integral converja para las señales usuales. Calcula una: $\int_0^\infty e^{-at}e^{-st}dt=\dfrac{1}{s+a}$.

## La propiedad que lo cambia todo
Integrando por partes, $\int_0^\infty\dot f e^{-st}dt=\left[fe^{-st}\right]_0^\infty+s\int_0^\infty fe^{-st}dt$, es decir:
$$ \mathcal L\{\dot f\}=sF(s)-f(0),\qquad \mathcal L\{\ddot f\}=s^2F(s)-sf(0)-\dot f(0) $$ # Derivar se volvió multiplicar por s, y las condiciones iniciales entran solas.

## La tabla mínima
| $f(t)$ para $t\ge0$ | $F(s)$ |
|-|-|
| escalón 1 | $\dfrac1s$ |
| rampa $t$ | $\dfrac{1}{s^2}$ |
| $e^{-at}$ | $\dfrac{1}{s+a}$ |
| $\sin\omega t$ | $\dfrac{\omega}{s^2+\omega^2}$ |
| $\cos\omega t$ | $\dfrac{s}{s^2+\omega^2}$ |
| $e^{-at}f(t)$ | $F(s+a)$ |
| $f(t-T)$ con retraso $T$ | $e^{-sT}F(s)$ |

## Volver al tiempo: fracciones parciales
Un cociente de polinomios se parte en trozos de la tabla. Para raíces simples, cada coeficiente se obtiene tapando su factor y evaluando en la raíz:
$$ \frac{N(s)}{(s-p_1)(s-p_2)}=\frac{K_1}{s-p_1}+\frac{K_2}{s-p_2},\qquad K_1=\frac{N(p_1)}{p_1-p_2} $$ # Multiplica todo por (s − p₁) y haz s = p₁.
Cada **polo** $p_i$ aporta una exponencial $e^{p_it}$. Sin hacer la inversa ya sabes la forma de la respuesta: polos a la izquierda se apagan, a la derecha crecen, complejos oscilan.

## Función de transferencia
Con condiciones iniciales nulas, la salida entre la entrada es un cociente que solo depende del sistema:
$$ G(s)=\frac{Y(s)}{U(s)} $$ # De mẍ + cẋ + kx = F sale G = 1/(ms² + cs + k).
Bloques en serie se multiplican. Una convolución en el tiempo, que es una integral incómoda, aquí es un producto.

## Valor final
$$ \lim_{t\to\infty}f(t)=\lim_{s\to0}sF(s) $$ # Sale de L{f'} al hacer s → 0.
!ojo Solo vale si el sistema se estabiliza (todos los polos de $sF$ a la izquierda). Aplicarlo a un sistema inestable da un número tranquilo y falso.
!val Laplace exige un sistema **lineal e invariante en el tiempo**. Con saturación o fricción seca solo sirve por tramos o cerca de un punto.`,
form: [[R`\mathcal L\{\dot f\}=sF(s)-f(0)`, 'Transformada de la derivada'], [R`\mathcal L\{e^{-at}\}=\frac{1}{s+a}`, 'Exponencial'], [R`f(\infty)=\lim_{s\to0}sF(s)`, 'Valor final'], [R`G(s)=Y(s)/U(s)`, 'Función de transferencia']],
ejemplo: { t: 'Respuesta de dos etapas en serie', d: { K: 6, a: 2, b: 5 }, c: ({ K, a, b }) => ({ yf: K / (a * b), k1: K / (a * (a - b)), k2: K / (b * (b - a)), y1: K / (a * b) + (K / (a * (a - b))) * Math.exp(-a) + (K / (b * (b - a))) * Math.exp(-b) }), x: R`
**Datos.** Un sensor lento después de un actuador da $G(s)=\dfrac{ {{K}} }{(s+{{a}})(s+{{b}})}$. Se aplica un escalón de 1.
**Incógnita.** $y(t)$.

**Análisis.** $Y(s)=G(s)\cdot\dfrac1s$ tiene tres polos: $0$, $-{{a}}$ y $-{{b}}$.
$$ Y(s)=\frac{K_0}{s}+\frac{K_1}{s+{{a}} }+\frac{K_2}{s+{{b}} } $$
**Coeficientes, tapando cada factor.** $K_0=\frac{ {{K}} }{ {{a}}\cdot{{b}} }={{yf:3}}$; $K_1=\frac{ {{K}} }{(-{{a}})({{b}}-{{a}})}={{k1:3}}$; $K_2=\frac{ {{K}} }{(-{{b}})({{a}}-{{b}})}={{k2:3}}$.
$$ y(t)={{yf:3}}{{k1:3}}\,e^{-{{a}}t}+{{k2:3}}\,e^{-{{b}}t} $$
**Comprobaciones.** En $t=0$ los tres suman cero. Por el valor final, $\lim sY=G(0)={{yf:3}}$. Coinciden.
**Interpretación.** En 1 s vale {{y1:3}}. El polo rápido (−{{b}}) desaparece pronto y manda el lento: es el **polo dominante**.` },
lab: ['lti', { g: 'p2', w: 3, z: 0.4, K: 1, r: 'ab' }, ['Mira dónde están los dos polos y cómo es la respuesta. Baja $\\zeta$ y observa que suben por un círculo.', 'Lleva $\\zeta$ por encima de 1: los polos se separan sobre el eje real y la oscilación desaparece.', 'Elige el doble integrador. Sus polos están en el origen: ¿qué hace la salida con un escalón?']],
ej: [
{ n: 1, g: (r) => ({ K: r.e(2, 20), a: r.e(1, 9), b: r.e(1, 9) }), x: 'Un sistema estable tiene $G(s)=\\dfrac{ {{K}} }{s^2+{{b}}s+{{a}} }$. ¿A qué valor llega ante un escalón de 3 unidades?', p: [['y', '$y(\\infty)$', '']], s: ({ K, a }) => ({ y: (3 * K) / a }), h: ['La transformada del escalón es $3/s$.', 'Aplica el valor final: queda $3G(0)$.'], y: R`$\lim_{s\to0}s\cdot\frac3sG(s)=3G(0)=\frac{3\cdot{{K}} }{ {{a}} }={{y:3}}$.`, m: [[({ K, a }) => ({ y: K / a }), 'Olvidaste la amplitud del escalón.']] },
{ n: 2, g: (r) => { const p = r.e(1, 4); return { p, q: p + r.e(1, 5), K: r.e(2, 12) }; }, x: d => `Descompón $\\dfrac{${d.K}}{(s+${d.p})(s+${d.q})}$ y evalúa la función del tiempo en $t=0{,}5$ s.`, p: [['k', 'Coeficiente del primer polo', ''], ['y', '$f(0{,}5)$', '']], s: ({ p, q, K }) => ({ k: K / (q - p), y: (K / (q - p)) * (Math.exp(-p / 2) - Math.exp(-q / 2)) }), h: ['Tapa el factor y evalúa en su raíz.', 'El otro coeficiente es el opuesto.'], y: R`$K_1=\frac{ {{K}} }{ {{q}}-{{p}} }={{k:3}}$ y $K_2=-K_1$. Entonces $f(t)={{k:3}}(e^{-{{p}}t}-e^{-{{q}}t})$ y $f(0{,}5)={{y:4}}$.`, m: [[({ p, q, K }) => ({ k: K / (p - q) }), 'Evalúa el factor que queda en $s=-p$: da $q-p$, positivo.']] },
{ n: 3, g: (r) => ({ m: r.e(1, 4), c: r.e(1, 6), z: r.e(0.2, 0.8, 0.1), F: r.e(5, 40, 5), wn: r.e(3, 9) }), x: d => `Una masa de ${d.m} kg con resorte de ${f(d.m * d.wn ** 2)} N/m y amortiguador de ${f(2 * d.z * d.wn * d.m, 2)} N·s/m recibe de golpe ${d.F} N. Halla su desplazamiento final y el instante de su primer pico, $t_p=\\pi/\\omega_d$.`, p: [['x', 'Final', 'mm'], ['t', '$t_p$', 's']], s: ({ m, wn, z, F }) => ({ x: (1000 * F) / (m * wn * wn), t: Math.PI / (wn * Math.sqrt(1 - z * z)) }), h: ['Escribe $G(s)=\\frac{1}{ms^2+cs+k}$ y lee $\\omega_n$ y $\\zeta$.', 'El valor final es $F\\,G(0)=F/k$.'], y: R`$F/k={{x:2}}$ mm. $\omega_n=\sqrt{k/m}={{wn}}$ rad/s y $\zeta=\frac{c}{2m\omega_n}={{z}}$, de modo que $t_p={{t:3}}$ s.`, m: [[({ wn }) => ({ t: Math.PI / wn }), 'Usaste $\\omega_n$. El pico lo marca la frecuencia amortiguada.']] },
],
falla: { t: 'un valor final correcto… para un sistema que explota', x: 'Para $G(s)=\\dfrac{2}{s-1}$ con escalón unitario, un informe afirma que la salida se estabiliza en −2 porque $\\lim_{s\\to0}sY(s)=-2$. En el ensayo la salida crece sin parar.', q: '¿Dónde está el error?', l: ['El límite está mal calculado', 'La transformada del escalón no es $1/s$', 'El teorema del valor final no se puede usar: hay un polo en $s=+1$', 'Faltan las condiciones iniciales'], ok: 2, si: 'El polo positivo aporta $e^{t}$. El teorema supone que existe un valor final, y aquí no existe. Primero se revisa la estabilidad y después se aplica.', no: ['La cuenta algebraica es correcta.', 'Sí lo es para $t\\ge0$.', '', 'Con condiciones iniciales nulas también explota.'] },
preg: [
{ q: '¿Por qué derivar en el tiempo equivale a multiplicar por $s$?', o: ['Es una definición arbitraria', 'Porque al integrar por partes la derivada pasa a la exponencial, y esta devuelve un factor $s$', 'Porque $s$ es el tiempo', 'Solo es cierto para senoides'], ok: 1, si: 'Ese es todo el truco, y de paso aparece $-f(0)$, la condición inicial.', no: 'Vale para cualquier función con transformada, y sale de una integral por partes.' },
{ q: 'Un sistema tiene polos en −1 y −20. ¿Cómo se ve su respuesta al escalón?', o: ['Oscila a 20 rad/s', 'Casi igual que la de un primer orden con τ = 1 s', 'Casi igual que la de un primer orden con τ = 0,05 s', 'Crece sin límite'], ok: 1, si: 'La exponencial de −20 desaparece en 0,2 s. Manda la más lenta.', no: 'El polo dominante es el más cercano al eje imaginario, porque su exponencial dura más.' },
{ q: '¿A cuál de estos sistemas puedes aplicarle una función de transferencia sin más?', o: ['Un motor con límite de corriente alcanzado', 'Un cohete que pierde masa', 'Un termostato encendido-apagado', 'Un filtro RC con señal pequeña'], ok: 3, si: 'Es lineal y sus componentes no cambian con el tiempo.', no: 'Saturación e interruptores no son lineales, y una masa que cambia hace al sistema variable en el tiempo.' },
],
explica: { q: 'Explica para qué sirve la transformada de Laplace con la imagen del traductor, y qué te dicen los polos sin volver al tiempo.', claves: ['Convierte ecuaciones con derivadas en ecuaciones de álgebra.', 'Se resuelve ahí y luego se traduce el resultado de vuelta.', 'Cada polo es una exponencial en la respuesta.', 'Si está a la izquierda se apaga, a la derecha crece, y si es complejo, oscila.'] },
uso: R`
- **Control:** todo diagrama de bloques se escribe con funciones de transferencia.
- **Circuitos:** un capacitor es $1/(sC)$ y una bobina $sL$; las leyes de las resistencias siguen valiendo.
- **Ensayos:** al golpear una estructura y medir, los polos se leen en la oscilación y en qué tan rápido se apaga.`,
ref: [['boyce', 'Transformada de Laplace'], ['ogata', 'Funciones de transferencia y teorema del valor final']],
};
