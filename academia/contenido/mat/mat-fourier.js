const R = String.raw;
export default {
idea: R`
Escuchas un acorde de guitarra y un oído entrenado te dice qué notas lo forman. El sonido que llega es una sola onda complicada, pero dentro hay varias ondas simples sumadas.

Fourier demostró algo atrevido: **cualquier señal que se repite** es una suma de senoides. Encontrar cuáles y cuánto de cada una es el análisis de Fourier. Es el oído entrenado de la ingeniería.`,
teoria: R`
## La serie
Una señal de periodo $T$ y frecuencia fundamental $f_0=1/T$ se escribe como un promedio más armónicos, que son múltiplos de $f_0$:
$$ x(t)=\frac{a_0}{2}+\sum_{n=1}^{\infty}\left(a_n\cos n\omega_0t+b_n\sin n\omega_0t\right),\qquad\omega_0=\frac{2\pi}{T} $$ # Solo caben ondas que completen un número entero de ciclos en T.

## Cómo se separan: ortogonalidad
Dos senoides de armónicos distintos, multiplicadas e integradas en un periodo, dan **cero**. Es el equivalente de dos vectores perpendiculares. Así que multiplicar la señal por una onda e integrar "proyecta" y extrae solo su coeficiente:
$$ a_n=\frac2T\int_0^Tx(t)\cos n\omega_0t\,dt,\qquad b_n=\frac2T\int_0^Tx(t)\sin n\omega_0t\,dt $$ # Es el producto escalar de la señal con cada onda; 2/T normaliza su longitud.

## Un ejemplo que hay que saberse: la onda cuadrada
Para una cuadrada entre $+A$ y $-A$, los cosenos se anulan por simetría y queda:
$$ x(t)=\frac{4A}{\pi}\left(\sin\omega_0t+\tfrac13\sin3\omega_0t+\tfrac15\sin5\omega_0t+\dots\right) $$ # Solo impares. Las amplitudes bajan como 1/n.
Una triangular también tiene solo impares, pero bajan como $1/n^2$. La regla general: **cuantos más saltos bruscos, más despacio bajan los armónicos**. Un flanco vertical necesita frecuencias altísimas, y por eso un PWM con flancos rápidos molesta a los circuitos vecinos.

## Gibbs: el rebote que no se va
Junto a un salto, la suma parcial se pasa cerca de 9 % de la altura del salto. Con más términos el pico se hace más angosto, pero **no más bajo**. Es el precio de construir una esquina con curvas suaves.

## Energía repartida: Parseval
$$ \frac1T\int_0^Tx^2dt=\frac{a_0^2}{4}+\frac12\sum_n(a_n^2+b_n^2) $$ # Pitágoras con infinitos ejes: los términos cruzados son cero por ortogonalidad.
La potencia total es la suma de la de cada armónico. De aquí sale la distorsión armónica total: $THD=\dfrac{\sqrt{A_2^2+A_3^2+\dots}}{A_1}$.

## Forma compleja y transformada
Con Euler, todo cabe en $x(t)=\sum c_ne^{jn\omega_0t}$. Si el periodo crece hasta infinito, los armónicos se juntan y la suma se vuelve la **transformada de Fourier**, que sirve para señales que no se repiten:
$$ X(f)=\int_{-\infty}^{\infty}x(t)\,e^{-j2\pi ft}dt $$ # Es Laplace con s = j2πf.
Un pulso de duración $\tau$ ocupa un ancho de banda del orden de $1/\tau$. **Corto en el tiempo es ancho en frecuencia**: no se puede tener las dos cosas.`,
form: [[R`a_n=\frac2T\int_0^Tx\cos n\omega_0t\,dt`, 'Coeficiente de coseno'], [R`x_{cuad}=\frac{4A}{\pi}\sum_{n\,impar}\frac{\sin n\omega_0t}{n}`, 'Onda cuadrada'], [R`THD=\frac{\sqrt{A_2^2+A_3^2+\dots}}{A_1}`, 'Distorsión armónica'], [R`\overline{x^2}=\frac{a_0^2}{4}+\frac12\sum(a_n^2+b_n^2)`, 'Parseval']],
ejemplo: { t: '¿Qué queda de un PWM después de un filtro?', d: { V: 12, D: 0.5, f: 20, fc: 1 }, c: ({ V, D, f, fc }) => { const A1 = ((2 * V) / Math.PI) * Math.sin(Math.PI * D), g = 1 / Math.hypot(1, f / fc), A3 = A1 / 3, g3 = 1 / Math.hypot(1, (3 * f) / fc); return { m: V * D, A1, A3, g, g3, r1: A1 * g, r3: A3 * g3, pp: 2 * A1 * g, por: (100 * 2 * A1 * g) / (V * D) }; }, x: R`
**Datos.** Un PWM de 0 a {{V}} V, ciclo {{D:1}}, a {{f}} kHz, pasa por un filtro RC con corte en {{fc}} kHz.
**Incógnita.** El rizado que queda a la salida.

**Análisis.** La señal es un promedio $VD$ más armónicos de amplitud $A_n=\dfrac{2V}{n\pi}\left|\sin n\pi D\right|$. El filtro es lineal: actúa sobre cada armónico por separado, con ganancia $1/\sqrt{1+(f/f_c)^2}$.
**Cálculo.** Promedio: {{m:1}} V. Primer armónico: $A_1={{A1:2}}$ V, con ganancia {{g:4}}, queda en {{r1:3}} V. Tercero: {{A3:2}} V a {{g3:4}}, queda en {{r3:3}} V.
**Resultado.** El rizado es casi todo del primer armónico: unos {{pp:2}} V de pico a pico, el {{por:1}} % del promedio.
**Interpretación.** El tercero ya aporta nueve veces menos que el primero: baja a un tercio por la serie y otra vez a un tercio por el filtro. Subir la frecuencia del PWM al doble corta el rizado a la mitad.` },
lab: ['fourier', { f: 'cuad', n: 3 }, ['Con 3 términos ya se adivina la onda cuadrada. Sube a 15 y observa el pico junto al salto: se estrecha, pero no baja.', 'Compara con la triangular usando los mismos términos. ¿Cuál se arma antes y por qué?', 'Elige el PWM y pon el ciclo en 50 %. ¿Qué armónicos desaparecen? Prueba también con 33 %.']],
ej: [
{ n: 1, g: (r) => ({ A: r.e(1, 12), f: r.e(20, 200, 10), n: r.de([3, 5, 7]) }), x: 'Una onda cuadrada entre +{{A}} V y −{{A}} V tiene frecuencia de {{f}} Hz. ¿Qué frecuencia y amplitud tiene su armónico {{n}}?', p: [['fr', 'Frecuencia', 'Hz'], ['a', 'Amplitud', 'V']], s: ({ A, f, n }) => ({ fr: n * f, a: (4 * A) / (n * Math.PI) }), h: ['La amplitud es $4A/(n\\pi)$.'], y: R`$f_n={{n}}\times{{f}}={{fr}}$ Hz y $A_n=\frac{4\cdot{{A}} }{ {{n}}\pi}={{a:3}}$ V.`, m: [[({ A }) => ({ a: (4 * A) / Math.PI }), 'Esa es la amplitud del fundamental; divide entre el número de armónico.']] },
{ n: 2, g: (r) => ({ a: r.e(8, 20), b: r.e(1, 4, 0.5), c: r.e(0.5, 2, 0.5) }), x: 'La corriente de un variador tiene armónicos de amplitud 1.º: {{a}} A, 5.º: {{b}} A y 7.º: {{c}} A. Halla su distorsión armónica total y su valor eficaz.', p: [['t', 'THD', '%'], ['e', 'Eficaz', 'A']], s: ({ a, b, c }) => ({ t: (100 * Math.hypot(b, c)) / a, e: Math.hypot(a, b, c) / Math.SQRT2 }), h: ['Los armónicos se combinan con raíz de suma de cuadrados.', 'Cada senoide aporta $A^2/2$ al cuadrado del valor eficaz.'], y: R`$THD=\sqrt{ {{b}}^2+{{c}}^2 }/{{a}}={{t:2}}$ %. El eficaz es $\sqrt{({{a}}^2+{{b}}^2+{{c}}^2)/2}={{e:3}}$ A.`, m: [[({ a, b, c }) => ({ t: (100 * (b + c)) / a }), 'Las amplitudes no se suman directo: son ondas perpendiculares entre sí.'], [({ a, b, c }) => ({ e: Math.hypot(a, b, c) }), 'Falta dividir entre $\\sqrt2$ para pasar de amplitud a valor eficaz.']] },
{ n: 3, g: (r) => ({ V: r.e(5, 48), D: r.e(10, 45, 5) }), x: 'Un pulso va de 0 a {{V}} V con ciclo de {{D}} %. Halla con la integral la amplitud del primer armónico, y qué porcentaje de la potencia de la señal (en una resistencia) está fuera del promedio y del primer armónico.', p: [['a', '$A_1$', 'V'], ['p', 'Resto', '%', 0.03]], s: ({ V, D }) => { const d = D / 100, a = ((2 * V) / Math.PI) * Math.sin(Math.PI * d), t = V * V * d; return { a, p: (100 * (t - (V * d) ** 2 - (a * a) / 2)) / t, q: t }; }, h: ['Centra el pulso en $t=0$: solo quedan cosenos, y $a_1=\\frac2T\\int_{-DT/2}^{DT/2}V\\cos\\omega_0t\\,dt$.', 'Por Parseval, la potencia total es $V^2D$, la del promedio $(VD)^2$ y la del primer armónico $A_1^2/2$.'], y: R`$A_1=\frac{2V}{\pi}\sin\pi D={{a:3}}$ V. El cuadrado medio total es $V^2D={{q:2}}$ V². Restando promedio y primer armónico queda el {{p:1}} %.`, m: [[({ V, D }) => ({ a: (4 * V) / Math.PI }), 'Esa fórmula es para la cuadrada simétrica entre $+A$ y $-A$ con ciclo de 50 %.']] },
],
falla: { t: 'un filtro que quita el ruido… y redondea los pulsos', x: 'Una señal digital de 100 kHz pasa por un filtro de corte 100 kHz para limpiar el ruido. Los bits llegan sin ruido, pero con flancos tan lentos que el receptor falla.', q: '¿Por qué?', l: ['El filtro añadió un retraso fijo', 'Los flancos rectos viven en los armónicos altos, y el filtro los eliminó', 'La señal digital no tiene frecuencia', 'El corte debía ser menor'], ok: 1, si: 'Con solo el fundamental, una cuadrada se vuelve una senoide. Para conservar flancos razonables hay que dejar pasar al menos hasta el quinto armónico, 500 kHz.', no: ['Un retraso fijo desplazaría los bits sin deformarlos.', '', 'La tiene: es la que se repite, más todos sus armónicos.', 'Un corte menor la deformaría aún más.'] },
preg: [
{ q: '¿Qué permite extraer un solo armónico de una señal complicada?', o: ['Que los demás son muy pequeños', 'Que el producto de dos armónicos distintos tiene promedio cero', 'Que la señal es digital', 'Que se conoce su fase de antemano'], ok: 1, si: 'Es la ortogonalidad: cada onda es un eje perpendicular a las otras.', no: 'Los demás pueden ser grandes; se anulan al promediar, no porque sean pequeños.' },
{ q: '¿Cuál de estas señales tiene los armónicos que bajan más rápido?', o: ['Un pulso con flancos verticales', 'Una diente de sierra', 'Una cuadrada', 'Una triangular'], ok: 3, si: 'No tiene saltos, solo esquinas: baja como $1/n^2$.', no: 'Las otras tres tienen saltos de valor y sus armónicos bajan como $1/n$.' },
{ q: 'Acortas un pulso de ultrasonido a la mitad. ¿Qué pasa con su espectro?', o: ['Se ensancha al doble', 'Se hace la mitad de ancho', 'No cambia', 'Se desplaza al doble de frecuencia'], ok: 0, si: 'Duración y ancho de banda son inversos. Un pulso corto mide mejor la distancia, pero exige un transductor de banda más ancha.', no: 'El ancho del espectro es del orden de uno sobre la duración.' },
],
explica: { q: 'Explica qué es el espectro de una señal con el ejemplo del acorde, y por qué un cambio brusco contiene frecuencias altas.', claves: ['Toda señal que se repite se puede armar sumando ondas simples.', 'El espectro dice cuáles ondas hay y cuánta de cada una.', 'Una onda lenta no puede subir de golpe; para formar una esquina hacen falta ondas muy rápidas.', 'Por eso suavizar una señal es quitarle las rápidas.'] },
uso: R`
- **Mantenimiento:** cada rodamiento dañado deja un pico propio en el espectro de vibración.
- **Potencia:** los armónicos de un variador calientan motores y transformadores.
- **Filtros:** se diseñan decidiendo qué parte del espectro pasa.
- **Audio, radar e imágenes:** comprimir es guardar solo los coeficientes que importan.`,
ref: [['kreyszig', 'Series, integrales y transformada de Fourier'], ['oppenheim', 'Representación de señales en series de Fourier']],
};
