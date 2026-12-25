import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Pon arena sobre una placa metálica y pásale un arco de violín por el borde. La arena baila y de pronto dibuja una figura perfecta: se quedó en las líneas que no se mueven. Cambias la nota y aparece otra figura.

Cada figura es un **modo**: una forma en que la estructura vibra completa, a su propio ritmo. Cualquier vibración, por caótica que parezca, es una mezcla de ellos.`,
teoria: R`
## Varios grados de libertad
Con $n$ masas unidas por resortes, las ecuaciones se juntan en matrices:
$$ \mathbf M\ddot{\mathbf x}+\mathbf C\dot{\mathbf x}+\mathbf K\mathbf x=\mathbf F(t) $$ # M y K simétricas. K se arma sumando la contribución de cada resorte.

## El problema de valores propios
Busca un movimiento en que todo oscile a la vez, $\mathbf x=\boldsymbol\phi\cos\omega t$:
$$ (\mathbf K-\omega^2\mathbf M)\,\boldsymbol\phi=\mathbf0\;\Rightarrow\;\det(\mathbf K-\omega^2\mathbf M)=0 $$ # n frecuencias naturales y n formas modales.
$\boldsymbol\phi$ solo da **proporciones**: quién se mueve más y en qué sentido. Un modo con $\omega=0$ es movimiento de cuerpo rígido, y aparece si la estructura está suelta.

## Ortogonalidad: la llave
$$ \boldsymbol\phi_i^T\mathbf M\boldsymbol\phi_j=0,\qquad\boldsymbol\phi_i^T\mathbf K\boldsymbol\phi_j=0\quad(i\ne j) $$ # Consecuencia de que M y K son simétricas.
Escribe $\mathbf x=\sum\boldsymbol\phi_iq_i(t)$ y el sistema se separa en $n$ osciladores independientes:
$$ \ddot q_i+2\zeta_i\omega_i\dot q_i+\omega_i^2q_i=\frac{\boldsymbol\phi_i^T\mathbf F}{m_i},\qquad m_i=\boldsymbol\phi_i^T\mathbf M\boldsymbol\phi_i $$ # Un problema difícil se vuelve n problemas fáciles.
Mira $\boldsymbol\phi_i^T\mathbf F$: si empujas en un **nodo** del modo, vale cero y ese modo no se entera. También funciona al revés: un sensor en un nodo no ve ese modo.

## Cuántos modos hacen falta
La energía se concentra en los primeros. Suele bastar con los que estén por debajo de 1,5–2 veces la frecuencia más alta de la excitación, o los que sumen el 90 % de la **masa efectiva**.

## Vigas
Una viga continua tiene infinitos modos:
$$ f_n=\frac{\beta_n^2}{2\pi L^2}\sqrt{\frac{EI}{\rho A}} $$ # Voladizo: β = 1,875; 4,694; 7,855. Biapoyada: β = nπ.
El segundo modo de un voladizo está a 6,27 veces el primero. $f\propto1/L^2$: acortar un 10 % sube la frecuencia un 23 %.

## Cota rápida de Rayleigh
$$ \omega_1^2\le\frac{\boldsymbol\psi^T\mathbf K\boldsymbol\psi}{\boldsymbol\psi^T\mathbf M\boldsymbol\psi} $$ # Con cualquier forma supuesta ψ razonable. Nunca da menos que la real.
Usando la deformada por peso propio, el error suele ser menor al 2 %.

## Análisis modal experimental
Se golpea con un martillo instrumentado y se mide la respuesta en varios puntos. La **función de respuesta en frecuencia** $H=X/F$ muestra picos en cada $f_n$, el ancho del pico da $\zeta$, y su altura en cada punto dibuja la forma modal:
$$ \zeta\approx\frac{f_2-f_1}{2f_n} $$ # f₁ y f₂ donde la amplitud cae a 0,707 del pico.
Con eso se corrige el modelo de elementos finitos, cuya parte menos confiable son las uniones y el amortiguamiento.`,
form: [[R`(\mathbf K-\omega^2\mathbf M)\boldsymbol\phi=0`, 'Modos y frecuencias'], [R`\mathbf x=\sum\boldsymbol\phi_iq_i`, 'Superposición modal'], [R`f_n=\frac{\beta_n^2}{2\pi L^2}\sqrt{EI/\rho A}`, 'Viga continua'], [R`\zeta\approx\Delta f/2f_n`, 'Ancho de banda']],
ejemplo: { t: 'Un brazo ligero visto como dos masas', d: { m1: 2, m2: 0.5, k1: 40, k2: 25 }, c: ({ m1, m2, k1, k2 }) => { const K1 = k1 * 1000, K2 = k2 * 1000, a = m1 * m2, b = -(m1 * K2 + m2 * (K1 + K2)), c = K1 * K2, D = Math.sqrt(b * b - 4 * a * c), l1 = (-b - D) / 2 / a, l2 = (-b + D) / 2 / a, p = (l) => (K1 + K2 - l * m1) / K2, p1 = p(l1), p2 = p(l2); return { l1, l2, f1: Math.sqrt(l1) / 6.283185, f2: Math.sqrt(l2) / 6.283185, p1, p2, o: m1 + m2 * p1 * p2, fr: Math.sqrt(K1 / (m1 + m2)) / 6.283185, a1: a, b1: -b / 1e4, c1: c / 1e8 }; }, x: R`
**Datos.** Codo de {{m1}} kg unido a la base con {{k1}} kN/m y punta de {{m2}} kg unida al codo con {{k2}} kN/m.
**Incógnitas.** Frecuencias naturales y formas modales.

**Matrices.**
$$ \mathbf M=\begin{bmatrix}{{m1}}&0\\0&{{m2}}\end{bmatrix},\qquad\mathbf K=\begin{bmatrix}65&-25\\-25&25\end{bmatrix}\ \text{kN/m} $$
**Determinante.** Con $\lambda=\omega^2$: $\lambda^2-\left(\frac{k_1+k_2}{m_1}+\frac{k_2}{m_2}\right)\lambda+\frac{k_1k_2}{m_1m_2}=0$.
**Frecuencias.** $f_1={{f1:1}}$ Hz y $f_2={{f2:1}}$ Hz.
**Formas** (codo = 1): $\boldsymbol\phi_1=(1;\ {{p1:2}})$, se mueven juntos y la punta más. $\boldsymbol\phi_2=(1;\ {{p2:2}})$, en sentidos opuestos, con un nodo entre los dos.
**Comprobación.** $\boldsymbol\phi_1^T\mathbf M\boldsymbol\phi_2={{m1}}+{{m2}}\cdot({{p1:2}})({{p2:2}})\approx{{o:2}}$: ortogonales.
**Interpretación.** El control de este brazo no debería exigir respuesta por encima de unos {{f1:0}}/3 Hz. Si el sensor está en el motor y la punta oscila en el modo 2, el motor casi no se entera.` },
lab: ['modos', { ver: 'modo', n: '0', m: 2, k: 4, b: 0, f: 5, z: 0.02 }, ['Recorre los tres modos y cuenta los nodos de cada uno: siempre uno más.', 'Cambia a excitación, barre la frecuencia y encuentra los tres picos.', 'Rigidiza un resorte: ¿qué frecuencia cambia más?']],
ej: [
{ n: 1, g: (r) => ({ L: r.e(100, 400, 20), h: r.e(3, 12), m: r.de([['acero', 205, 7850], ['aluminio', 69, 2700]]) }), x: d => `Una lámina de ${d.m[0]} ($E=${d.m[1]}$ GPa, $\\rho=${d.m[2]}$ kg/m³) en voladizo mide ${d.L} mm y tiene ${d.h} mm de espesor. ¿A qué frecuencia vibran su primer y su segundo modo?`, p: [['a', '$f_1$', 'Hz'], ['b', '$f_2$', 'Hz']], s: ({ L, h, m }) => { const c = Math.sqrt((m[1] * 1e9 * (h / 1000) ** 2) / 12 / m[2]) / (2 * Math.PI * (L / 1000) ** 2); return { a: 1.8751 ** 2 * c, b: 4.6941 ** 2 * c }; }, h: ['Para un rectángulo, $I/A=h^2/12$: el ancho no importa.', '$\\beta_1=1{,}875$ y $\\beta_2=4{,}694$.'], y: R`$f_1={{a:1}}$ Hz y $f_2={{b:1}}$ Hz, 6,27 veces más.`, m: [[(d, s) => ({ b: 2 * s.a }), 'Los modos de una viga no son múltiplos enteros: van con $\\beta_n^2$.']] },
{ n: 2, g: (r) => ({ m: r.e(1, 5), k: r.e(5, 50, 5) }), x: 'Dos masas iguales de {{m}} kg están unidas por tres resortes iguales de {{k}} kN/m: pared – masa – masa – pared. Halla las dos frecuencias naturales.', p: [['a', '$f_1$', 'Hz'], ['b', '$f_2$', 'Hz']], s: ({ m, k }) => ({ a: Math.sqrt((k * 1000) / m) / (2 * Math.PI), b: Math.sqrt((3 * k * 1000) / m) / (2 * Math.PI) }), h: ['En el modo 1 se mueven igual y el resorte central no trabaja.', 'En el modo 2 se mueven opuestas: el central se estira el doble.'], y: R`$\omega_1=\sqrt{k/m}$: {{a:2}} Hz. $\omega_2=\sqrt{3k/m}$: {{b:2}} Hz.`, m: [[({ m, k }) => ({ b: Math.sqrt((2 * k * 1000) / m) / (2 * Math.PI) }), 'El resorte central se estira el doble y cuenta como 2k: total 3k.']] },
{ n: 3, g: (r) => ({ f: r.e(20, 80, 5), a: r.e(0.5, 3, 0.25), m: r.e(1, 6), F: r.e(1, 10) }), x: d => `En un ensayo de martillo, una estructura tiene un pico en ${d.f} Hz. La amplitud cae a 0,707 del pico a ±${f(d.a / 2, 3)} Hz. La masa modal es de ${d.m} kg. Halla $\\zeta$ y la amplitud de desplazamiento si una fuerza de ${d.F} N la excita justo en ese pico.`, p: [['z', '$\\zeta$', ''], ['X', '$X$', 'mm']], s: ({ f, a, m, F }) => { const z = a / (2 * f), w = 2 * Math.PI * f; return { z, X: (F / (2 * z * m * w * w)) * 1000 }; }, h: ['$\\zeta=(f_2-f_1)/2f_n$.', 'En resonancia $X=F/(2\\zeta m\\omega_n^2)$.'], y: R`$\zeta={{z:4}}$. $X=\frac{F}{2\zeta m\omega_n^2}={{X:3}}$ mm.`, m: [[(d, s) => ({ z: s.z / 2 }), 'Toma el ancho completo del pico: de $-\\Delta$ a $+\\Delta$.']] },
],
falla: { t: 'un modo que el sensor no ve', x: 'Un brazo flexible vibra a 34 Hz y arruina el trabajo. El acelerómetro, montado a tres cuartos del largo, no muestra nada a 34 Hz, y el equipo concluye que la vibración viene de la mesa.', q: '¿Qué conviene comprobar primero?', l: ['La calibración del sensor', 'Si el sensor está en un nodo de ese modo: moverlo a otro punto', 'La temperatura del brazo', 'El voltaje de la fuente'], ok: 1, si: 'El segundo modo de un voladizo tiene un nodo a 0,78 del largo. En la punta se ve siempre.', no: ['Ve otras frecuencias sin problema.', '', 'Cambia un poco las frecuencias, no las esconde.', 'No afecta a una sola frecuencia.'] },
preg: [
{ q: 'Una estructura suelta en el espacio tiene seis frecuencias iguales a cero. ¿Por qué?', o: ['El programa falló', 'Son los seis movimientos de cuerpo rígido, que no deforman nada', 'No tiene masa', 'Está rota'], ok: 1, si: 'Tres traslaciones y tres rotaciones. Si aparecen en un modelo que debía estar fijo, falta un apoyo.', no: 'Si nada se deforma, no hay fuerza que regrese: $\\omega=0$.' },
{ q: '¿Dónde hay que poner un actuador para amortiguar el segundo modo?', o: ['En su nodo', 'Donde ese modo se mueve más', 'En la base', 'En cualquier parte'], ok: 1, si: 'La influencia es $\\phi_i$ en el punto donde actúas.', no: 'En el nodo su efecto sobre ese modo es nulo.' },
{ q: 'La forma modal (1; 2) y la (3; 6), ¿son distintas?', o: ['Sí, la segunda vibra el triple', 'No: representan el mismo modo', 'Sí, tienen distinta frecuencia', 'Depende de la masa'], ok: 1, si: 'Un modo define proporciones, no amplitud.', no: 'Multiplica la ecuación $(\\mathbf K-\\omega^2\\mathbf M)\\boldsymbol\\phi=0$ por 3.' },
],
explica: { q: 'Explica qué es un modo de vibración con el ejemplo de la arena en la placa.', claves: ['Es una manera en que toda la estructura vibra al mismo ritmo.', 'Cada modo tiene su frecuencia y su forma.', 'La arena se queda donde la placa no se mueve: las líneas nodales.', 'Una vibración cualquiera es una suma de esos modos.'] },
uso: R`
- **Control de robots:** el ancho de banda se elige por debajo de la primera frecuencia estructural.
- **Input shaping** en impresoras y grúas: se cancela el primer modo.
- **Ubicación de sensores y actuadores** según las formas modales.
- **Validar un FEM:** comparar frecuencias medidas y calculadas.`,
ref: [['rao', 'Sistemas de varios grados de libertad y continuos'], ['bathe', 'Análisis de modos y superposición modal']],
};
