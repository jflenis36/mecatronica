const R = String.raw;
export default {
idea: R`
Al ducharte ajustas la llave, esperas, sientes, corriges. Si el agua tarda en llegar y tú eres impaciente, acabas pasando de helado a hirviendo una y otra vez. La ducha no tiene la culpa: **demasiada corrección con demasiado retraso** hace oscilar cualquier cosa.

Ese es el tema de este capítulo: la realimentación es una herramienta maravillosa que puede volverse contra ti.`,
teoria: R`
## Qué compra la realimentación
Con lazo $L=CG$:
$$ T=\frac{L}{1+L},\qquad S=\frac1{1+L},\qquad S+T=1 $$ # T: seguimiento. S: sensibilidad; cuánto pasa de las perturbaciones.
Donde $|L|\gg1$: $T\approx1$, las perturbaciones se dividen entre $1+L$ y los errores del modelo casi no importan: $\dfrac{dT}{T}=S\dfrac{dG}{G}$.
**El precio:** el ruido del sensor entra con $-T$, y puede haber inestabilidad. Como $S+T=1$, no se puede rechazar perturbación e ignorar ruido **a la misma frecuencia**. Se reparte: $L$ grande a baja, pequeño a alta.

## Estabilidad
Estable ⟺ todos los polos del lazo cerrado (raíces de $1+L=0$) tienen parte real negativa.
**Routh–Hurwitz** lo dice sin calcularlos. Para tercer orden, $s^3+a_2s^2+a_1s+a_0$:
$$ a_2,a_1,a_0>0\ \ \text{y}\ \ a_2a_1>a_0 $$ # Para segundo orden, basta con que todos los coeficientes sean positivos.

## Lugar de las raíces
Dibuja los polos cerrados al subir $K$: salen de los polos de $L$ y van a sus ceros o al infinito. Con exceso de 3 polos o más, dos ramas siempre cruzan a la derecha: **toda ganancia tiene límite**.

## Bode y márgenes
Si a alguna frecuencia la señal regresa con igual tamaño y 180° de atraso, la corrección empuja en vez de frenar: oscila.
|**Margen de fase**|$PM=180^\circ+\angle L(j\omega_c)$ donde $\lvert L\rvert=1$. Pide 45–60°|
|**Margen de ganancia**|$1/\lvert L\rvert$ donde la fase es −180°. Pide ≥ 2 (6 dB)|
Reglas útiles: $\zeta\approx PM/100$ (hasta 60°) y $t_s$ parecido a $6$–$8/\omega_c$.
El retardo resta $\omega_cL$ radianes. Con 45° de presupuesto:
$$ \omega_cL\lesssim0{,}8 $$ # Límite duro: ningún controlador lo evita.

## Nyquist
Cuenta las vueltas de $L(j\omega)$ alrededor del punto −1. Vale con retardos y con plantas inestables. La distancia mínima al −1 es $1/M_s$, con $M_s=\max|S|$; se pide $M_s<1{,}6$–2.

## Compensar
Subir la ganancia acelera y desestabiliza a la vez. Los compensadores separan las dos cosas:
|Adelanto|$\dfrac{s+z}{s+p}$, $z<p$: suma fase cerca del cruce|
|Atraso|sube la ganancia a baja frecuencia sin tocar el cruce|

## Un límite que no se negocia
Integral de Bode: si $L$ cae con dos polos de exceso o más y es estable,
$$ \int_0^\infty\ln|S(j\omega)|\,d\omega=0 $$ # Efecto "colchón de agua": si aplastas el error en unas frecuencias, sube en otras.`,
form: [[R`T=\dfrac{L}{1+L},\ S=\dfrac{1}{1+L}`, 'Seguimiento y sensibilidad'], [R`PM=180^\circ+\angle L(j\omega_c)`, 'Margen de fase'], [R`a_2a_1>a_0`, 'Routh, tercer orden'], [R`\omega_cL\lesssim0{,}8`, 'Límite por retardo']],
ejemplo: { t: '¿Hasta dónde se puede subir la ganancia?', d: { a: 2, b: 10, L: 20, K2: 24 }, c: ({ a, b, L, K2 }) => { const D = 180 / Math.PI, Ku = (a + b) * a * b, K = Ku / 4, cruce = (k) => { let lo = 0.01, hi = 50; for (let i = 0; i < 80; i++) { const w = (lo + hi) / 2; if (k / (w * Math.hypot(w, a) * Math.hypot(w, b)) > 1) lo = w; else hi = w; } return lo; }, mf = (w) => 90 - (Math.atan(w / a) + Math.atan(w / b)) * D, mp = (z) => 100 * Math.exp((-Math.PI * z) / Math.sqrt(1 - z * z)), w = cruce(K), pm = mf(w), v = cruce(K2), pn = mf(v), d = ((v * L) / 1000) * D; return { s: a + b, p: a * b, Ku, wu: Math.sqrt(a * b), K, w, pm, z: pm / 100, M: mp(pm / 100), v, pn, zn: pn / 100, Mn: mp(pn / 100), mg2: Ku / K2, d, pr: pn - d, mg: 4 }; }, x: R`
**Datos.** Un eje con motor: $G=\dfrac{1}{s(s+{{a}})(s+{{b}})}$ y control proporcional $K$.
**Ecuación característica.** $s^3+{{s}}s^2+{{p}}s+K=0$.
**Routh.** $a_2a_1>a_0$: $ {{s}}\times{{p}}>K$. El límite es $K_u={{Ku}}$; ahí oscila a $\omega=\sqrt{a_1}={{wu:2}}$ rad/s.
**Primer intento.** Con margen de ganancia de {{mg}}: $K={{K:0}}$. Se cruza $|L|=1$ en $\omega_c={{w:2}}$ rad/s, y ahí
$$ PM=180-90-\arctan\frac{\omega_c}{2}-\arctan\frac{\omega_c}{10}={{pm:0}}^\circ $$
Poco: $\zeta\approx{{z:2}}$ y cerca de {{M:0}} % de sobrepaso. **Un buen margen de ganancia no garantiza el de fase.**
**Segundo intento.** $K={{K2}}$: cruce en {{v:2}} rad/s, $PM={{pn:0}}^\circ$, $\zeta\approx{{zn:2}}$, sobrepaso cercano a {{Mn:0}} %. Aceptable.
**Con un retardo de {{L}} ms** (muestreo y cálculo) se pierden {{d:1}}°. Quedan {{pr:0}}°: bien.
**Interpretación.** El valor de $K$ no se eligió probando, sino leyendo cuánta fase queda. El precio fue un eje más lento. Si hace falta uno rápido, subir $K$ no es el camino: hay que **añadir fase** con acción derivativa.` },
lab: ['lti', { g: 'p3', w: 2, z: 0.3, a: 0.5, K: 1, c: 'no', zc: 1.5, r: 'ce' }, ['Sube K hasta que oscile sin crecer: anota la ganancia y la frecuencia.', 'Bájala a la mitad: ¿qué margen de fase queda?', 'Agrega el compensador de adelanto y repite.']],
ej: [
{ n: 1, g: (r) => ({ a: r.e(2, 10), b: r.e(5, 30), c: r.e(5, 200, 5) }), x: 'El polinomio de un lazo cerrado es $s^3+{{a}}s^2+{{b}}s+{{c}}$. ¿Es estable? ¿Cuál es el mayor término independiente que lo mantiene estable?', p: [['s', '¿Estable?', '', [['s', 'Sí'], ['n', 'No']]], ['m', 'Límite', '', 0.001]], s: ({ a, b, c }) => ({ s: a * b > c ? 's' : 'n', m: a * b }), h: ['$a_2a_1>a_0$.'], y: R`Límite {{m}}: con {{c}}, la respuesta sale de comparar.`, m: [[({ a, b }) => ({ m: a + b }), 'Es el producto.']] },
{ n: 2, g: (r) => ({ w: r.e(2, 60), L: r.e(5, 100, 5), p: r.e(45, 80, 5) }), x: 'Un lazo cruza 0 dB en {{w}} rad/s con {{p}}° de margen de fase. Se añade un retardo de {{L}} ms. ¿Cuántos grados se pierden y cuántos quedan? ¿Qué retardo lo dejaría en el límite?', p: [['d', 'Pierde', '°'], ['q', 'Queda', '°', 0.03], ['m', 'Límite', 'ms']], piso: { q: 0.6 }, s: ({ w, L, p }) => { const d = ((w * L) / 1000) * (180 / Math.PI); return { d, q: p - d, m: ((p * Math.PI) / 180 / w) * 1000 }; }, h: ['$\\Delta\\varphi=\\omega_cL$ en radianes.', 'Límite: $L=PM/\\omega_c$.'], y: R`Pierde {{d:1}}°, quedan {{q:1}}°. Límite: {{m:0}} ms.`, m: [[({ w, L }) => ({ d: (w * L) / 1000 }), 'Eso son radianes.']] },
{ n: 3, g: (r) => ({ K: r.e(2, 40), a: r.e(1, 10), q: r.e(10, 50, 5) }), x: 'Con lazo $L=\\dfrac{ {{K}} }{s+{{a}} }$: a) ¿qué error permanente deja ante un escalón, en %? b) Una perturbación constante a la salida, ¿a qué porcentaje se reduce? c) Si la planta cambia {{q}} %, ¿cuánto cambia aproximadamente el valor final, en %?', p: [['e', 'Error', '%'], ['d', 'Perturbación', '%'], ['c', 'Cambio', '%']], s: ({ K, a, q }) => { const S = 1 / (1 + K / a); return { e: 100 * S, d: 100 * S, c: q * S }; }, h: ['Todo depende de $S(0)=1/(1+L(0))$.', '$dT/T=S\\,dG/G$.'], y: R`{{e:1}} %, {{d:1}} % y {{c:1}} %. La misma $S$ gobierna las tres cosas.`, m: [[({ K, a }) => ({ e: (100 * K) / (K + a) }), 'Ese es el seguimiento T; el error es S.']] },
],
falla: { t: 'un robot que tiembla con el sensor nuevo', x: 'Un seguidor de línea andaba perfecto. Le cambian el sensor por una cámara "más precisa" y con las mismas ganancias empieza a serpentear cada vez más fuerte.', q: '¿Cuál es la causa más probable?', l: ['La cámara es imprecisa', 'La cámara añade 60–100 ms de retardo y consume el margen de fase', 'La línea es más delgada', 'El motor se debilitó'], ok: 1, si: 'Menos ganancia (robot más lento), predicción del estado o una cámara más rápida.', no: ['Es más precisa: solo llega tarde.', '', 'Eso no produce oscilación creciente.', 'No cambió.'] },
preg: [
{ q: 'S + T = 1 significa que…', o: ['siempre es estable', 'no se puede rechazar perturbaciones e ignorar ruido a la misma frecuencia', 'el error es 1', 'hay que usar PID'], ok: 1, si: 'Se reparten las frecuencias.', no: 'Pon S = 0: ¿cuánto vale T?' },
{ q: 'Un margen de fase de 5°…', o: ['es muy bueno', 'da una respuesta muy oscilante y frágil', 'es inestable', 'es imposible'], ok: 1, si: 'ζ ≈ 0,05.', no: 'Está a un paso del límite.' },
{ q: 'La realimentación permite usar piezas baratas porque…', o: ['las endereza', 'divide su variación entre 1 + L', 'gasta menos', 'evita medir'], ok: 1, si: 'Siempre que el **sensor** sea bueno: su error pasa directo.', no: 'Mira $dT/T=S\\,dG/G$.' },
],
explica: { q: 'Explica con la ducha por qué corregir mucho y tarde es peor que corregir poco.', claves: ['El efecto de mover la llave tarda en llegar.', 'Si mientras tanto sigues girando, te pasas.', 'Luego corriges al revés y te vuelves a pasar.', 'Con más retraso hay que corregir más despacio, o anticiparse.'] },
uso: R`
- **Servos y drones:** elegir el ancho de banda.
- **Amplificadores:** la misma matemática.
- **Procesos:** retardos de minutos.
- **Teleoperación:** el retardo de red limita la rigidez.`,
ref: [['astrom', 'Funciones de sensibilidad y límites fundamentales'], ['ogata', 'Routh, lugar de las raíces, Bode y Nyquist'], ['skogestad', 'Limitaciones de desempeño']],
};
