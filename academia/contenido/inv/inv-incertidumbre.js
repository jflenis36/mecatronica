import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
"El brazo mide 312,4 mm." No, no lo mide. **Alguien** lo midió, con una cinta, a cierta temperatura, mirando de lado. El número sin su duda es media información.

Dudar con números no es debilidad. Es lo que te permite decir, con toda firmeza: *el error no viene del brazo, viene del encoder, y puedo demostrarlo.*`,
teoria: R`
## El vocabulario exacto
|Error|diferencia con el valor verdadero; casi nunca se conoce|
|**Incertidumbre**|cuánto dudas; **siempre** se puede estimar|
|Precisión|repetibilidad: qué tan juntos caen|
|Exactitud|cercanía a la verdad|
Mil repeticiones mejoran la precisión y no tocan un sesgo.

## Dos fuentes, una sola cuenta (GUM)
**Tipo A:** por estadística de repeticiones: $u=s/\sqrt n$.
**Tipo B:** por otra información: hoja de datos, resolución, certificado.
|Límites ±a, sin más datos (rectangular)|$u=a/\sqrt3$|
|Más probable al centro (triangular)|$u=a/\sqrt6$|
|Resolución $r$ de un display|$u=r/\sqrt{12}$|
|Certificado con U y k = 2|$u=U/2$|
Todas acaban como desviaciones estándar, y así se pueden combinar.

## Propagar
$$ u_c^2=\sum_i\left(\frac{\partial f}{\partial x_i}\right)^2u_i^2+2\sum_{i<j}\frac{\partial f}{\partial x_i}\frac{\partial f}{\partial x_j}u_iu_j\rho_{ij} $$ # Taylor de primer orden. Las derivadas son coeficientes de sensibilidad.
Para productos y potencias, $y=x_1^ax_2^b$, se usan las relativas:
$$ \left(\frac{u_y}{y}\right)^2=a^2\left(\frac{u_1}{x_1}\right)^2+b^2\left(\frac{u_2}{x_2}\right)^2 $$ # El exponente multiplica la incertidumbre: un diámetro al cubo pesa el triple.
En vectores: $\Sigma_y=J\,\Sigma_x\,J^T$. La misma ecuación del filtro de Kalman.

## Correlación: la que se olvida
Dos lecturas del **mismo** instrumento comparten su sesgo. Al restarlas, el sesgo se cancela; al sumarlas, crece en línea recta, no en raíz. Diez bloques medidos con el mismo calibre: el error del calibre se multiplica por diez.

## El presupuesto
Una tabla: fuente, valor, distribución, u, sensibilidad, contribución. Se suman los **cuadrados**: por eso una fuente dominante lo decide todo. Reducir a la mitad la segunda más grande casi no se nota. **Ataca la primera.**

## Expandida
$$ U=k\,u_c,\qquad k=2\Rightarrow\approx95\ \% $$ # Si pocas repeticiones dominan, k crece: se usa la t con los grados efectivos.
Se informa: $L=(312{,}4\pm0{,}3)$ mm, k = 2. Una o dos cifras en la incertidumbre, y el valor con los mismos decimales.

## Cuando la línea recta no alcanza
Si la función se curva mucho dentro de $\pm u$, o una fuente es enorme y no normal: **Monte Carlo**. Sortea las entradas, calcula mil o un millón de veces, y mira los percentiles 2,5 y 97,5.

## Decidir con duda
Una pieza en 10,02 con U = 0,03 y límite de 10,00 a 10,05: ¿pasa? Se acuerda **antes** una zona de guarda: aceptar solo si queda dentro del límite menos U.`,
form: [[R`u_c^2=\sum(\partial_i f)^2u_i^2`, 'Entradas independientes'], [R`u=a/\sqrt3`, 'Rectangular'], [R`u=r/\sqrt{12}`, 'Resolución'], [R`U=k\,u_c`, 'Expandida'], [R`\Sigma_y=J\Sigma_xJ^T`, 'En vectores']],
ejemplo: { t: '¿De dónde sale el error de este módulo elástico?', d: { F: 50, L: 200, b: 15, h: 4, y: 8.2, uF: 0.5, uL: 0.5, ub: 0.05, uh: 0.05, uy: 0.08 }, c: ({ F, L, b, h, y, uF, uL, ub, uh, uy }) => { const E = (F * L ** 3) / (4 * b * h ** 3 * y), r = [uF / F, 3 * uL / L, ub / b, 3 * uh / h, uy / y].map((v) => 100 * v), t = Math.hypot(...r), t2 = Math.hypot(r[0], r[1], r[2], r[3] / 5, r[4]), t3 = Math.hypot(r[0] / 5, r[1], r[2], r[3], r[4]); return { E, a: r[0], c: r[1], d: r[2], e: r[3], f: r[4], t, u: (E * t) / 100, U: (2 * E * t) / 100, p: (100 * r[3] ** 2) / (t * t), t2, t3, s: 3 * uh, q: (100 * r[2] ** 2) / (t * t) }; }, x: R`
**Ensayo.** Flexión en tres puntos de una barra impresa: $E=\dfrac{FL^3}{4bh^3y}$, con F = {{F}} N, L = {{L}}, b = {{b}}, h = {{h}} y flecha y = {{y}} mm.
$$ E=\frac{50\cdot200^3}{4\cdot15\cdot4^3\cdot8{,}2}={{E:0}}\ \text{MPa} $$
**Presupuesto** (todo en relativo; el exponente multiplica):
| Fuente | u | Exponente | Aporta |
|-|-|-|-|
| Fuerza | {{uF}} N | 1 | {{a:2}} % |
| Luz L | {{uL}} mm | 3 | {{c:2}} % |
| Ancho b | {{ub}} mm | 1 | {{d:2}} % |
| **Espesor h** | {{uh}} mm | **3** | **{{e:2}} %** |
| Flecha y | {{uy}} mm | 1 | {{f:2}} % |
$$ \frac{u_E}{E}=\sqrt{\sum c_i^2}={{t:2}}\ \% $$
**Resultado:** $E=(12{,}7\pm1{,}0)\cdot10^3$ MPa... ¡Alto! ¿12,7 GPa para un plástico? Un PLA anda por 3 GPa. La aritmética es correcta; **el dato** no lo es. Al revisar el registro: cuando se anotó la flecha, la celda marcaba 12,4 N, no 50. Con eso, $E\approx3{,}15$ GPa.
**Ninguna** cuenta de incertidumbre detecta un error grosero: para eso está saber de antemano cuánto debería dar.
**¿Qué mejorar?** El espesor aporta el {{p:0}} % de la varianza.
- Medir h con micrómetro (cinco veces mejor): el total baja de {{t:2}} a **{{t2:2}} %**.
- Comprar una celda de carga cinco veces mejor: baja a {{t3:2}} %. Dinero tirado.
**Interpretación.** El presupuesto dice en qué gastar. Y el sentido común, si el número tiene sentido.` },
lab: ['azar', { f: 'res', ua: 2, ub: 5, n: 4000, sem: 7 }, ['Compara el histograma con la propagación lineal.', 'Reduce a la mitad la fuente pequeña: ¿cambia el total?', 'Busca un caso donde la línea recta falle.']],
ej: [
{ n: 1, g: (r) => ({ a: r.e(100, 500, 5), b: r.e(20, 95, 5), u: r.e(1, 9) / 10, v: r.e(1, 9) / 10, q: r.de([0.1, 0.05, 0.02, 0.01, 0.5, 1]) }), x: d => `a) $L=A-B$ con A = ${d.a} ± ${f(d.u, 1)} mm y B = ${d.b} ± ${f(d.v, 1)} mm (desviaciones estándar, independientes). ¿u de L? b) Un display con resolución de ${f(d.q, 2)} mm: ¿qué incertidumbre estándar aporta?`, p: [['u1', '$u_L$', 'mm'], ['r1', 'Por resolución', 'mm']], piso: { r1: 0.0001, u1: 0.005 }, s: ({ u, v, q }) => ({ u1: Math.hypot(u, v), r1: q / Math.sqrt(12) }), h: ['Al restar también se **suman** los cuadrados.', '$r/\\sqrt{12}$.'], y: R`{{u1:3}} mm; {{r1:4}} mm.`, m: [[({ u, v }) => ({ u1: Math.abs(u - v) }), 'Las dudas no se cancelan al restar: se suman en cuadratura.'], [({ u, v }) => ({ u1: u + v }), 'Eso es el peor caso. Independientes: raíz de la suma de cuadrados.']] },
{ n: 2, g: (r) => ({ d: r.e(50, 200, 5) / 10, u: r.e(1, 10) / 100, T: r.e(5, 50), v: r.e(1, 5) / 10 }), x: d => `Esfuerzo de torsión $\\tau=\\dfrac{16T}{\\pi d^3}$ con T = ${d.T} ± ${f(d.v, 1)} N·m y d = ${f(d.d, 1)} ± ${f(d.u, 2)} mm. ¿Esfuerzo, incertidumbre relativa y qué porcentaje de la varianza viene del diámetro?`, p: [['t', 'Esfuerzo', 'MPa'], ['w', 'Relativa', '%'], ['q', 'Por el diámetro', '%']], piso: { w: 0.02, q: 0.6 }, s: ({ d, u, T, v }) => { const a = v / T, b = (3 * u) / d, w = Math.hypot(a, b); return { t: (16 * T * 1000) / (Math.PI * d ** 3), w: 100 * w, q: (100 * b * b) / (w * w) }; }, h: ['El diámetro está al cubo: su relativa se multiplica por 3.'], y: R`{{t:1}} MPa; {{w:2}} %; {{q:0}} % viene de d.`, m: [[({ d, u, T, v }) => { const a = v / T, b = u / d, w = Math.hypot(a, b); return { w: 100 * w, q: (100 * b * b) / (w * w) }; }, 'Falta multiplicar por el exponente 3.']] },
{ n: 3, g: (r) => ({ n: r.e(4, 20), s: r.e(5, 40) / 100, g: r.e(1, 10) / 100, c: r.e(2, 20) / 100, N: r.e(3, 10) }), x: d => `Una longitud: ${d.n} lecturas con desviación ${f(d.s, 2)} mm; calibre con límites ±${f(d.g, 2)} mm (rectangular); certificado con U = ${f(d.c, 2)} mm (k = 2). ¿Incertidumbre combinada y expandida (k = 2)? Si se suman ${d.N} longitudes medidas con ese calibre, ¿cuánto aporta el **certificado** (mismo sesgo en todas)?`, p: [['u', 'Combinada', 'mm'], ['U', 'Expandida', 'mm'], ['w', 'Certificado', 'mm']], piso: { u: 0.0006, U: 0.0012, w: 0.001 }, s: ({ n, s, g, c, N }) => { const u = Math.hypot(s / Math.sqrt(n), g / Math.sqrt(3), c / 2); return { u, U: 2 * u, w: (N * c) / 2 }; }, h: ['$s/\\sqrt n$, $a/\\sqrt3$, $U/2$.', 'Un sesgo común crece en línea recta con N.'], y: R`u = {{u:4}}; U = {{U:3}}; {{w:3}} mm.`, m: [[({ c, N }) => ({ w: (Math.sqrt(N) * c) / 2 }), 'La raíz vale para errores **independientes**. Aquí es el mismo error, N veces.'], [({ s, g, c }) => { const u = Math.hypot(s, g / Math.sqrt(3), c / 2); return { u, U: 2 * u }; }, 'De las lecturas interesa la duda de su media: divide entre $\\sqrt n$.']] },
],
falla: { t: 'mil medidas perfectas y todas mal', x: 'Un equipo mide mil veces la posición de un robot con una cámara y anuncia «±0,003 mm». Un láser independiente dice que están 0,8 mm fuera.', q: '¿Qué confundieron?', l: ['La cámara con el láser', 'Repetibilidad con exactitud: promediar no quita el sesgo de la calibración', 'Milímetros con micras', 'Nada, el láser falla'], ok: 1, si: 's/√1000 solo reduce lo aleatorio. La calibración de la cámara era una fuente tipo B, y no estaba en el presupuesto.', no: ['No.', '', 'No.', 'Un segundo método independiente es justo lo que hacía falta.'] },
preg: [
{ q: 'La fuente A aporta 3 y la B aporta 1 (mismas unidades). Reducir B a cero baja el total…', o: ['25 %', 'un 5 %', '50 %', '33 %'], ok: 1, si: 'De √10 = 3,16 a 3.', no: 'Se suman cuadrados.' },
{ q: 'Un límite ±a sin más información se trata como…', o: ['normal con σ = a', 'rectangular, u = a/√3', 'cero', 'u = a'], ok: 1, si: 'Todos los valores igual de probables.', no: '¿Cuál es la desviación de una distribución uniforme?' },
{ q: 'Informar «12,3847 ± 0,2» está mal porque…', o: ['falta k', 'el valor tiene más decimales que la duda', 'es mucho', 'es poco'], ok: 1, si: '12,4 ± 0,2 (y además decir k).', no: '¿Qué significan esos últimos dígitos?' },
],
explica: { q: 'Explica por qué, para medir mejor, hay que arreglar primero lo peor y no lo que más ganas te dé.', claves: ['Cada paso agrega su duda.', 'La mayor casi decide el total.', 'Mejorar las pequeñas no se nota.', 'Repetir mil veces no arregla una regla torcida.'] },
uso: R`
- **Calibrar robots y sensores.**
- **Informar cualquier medida.**
- **Decidir qué instrumento comprar.**
- **Kalman:** Q y R salen de aquí.`,
ref: [['gum', 'Evaluación tipo A y B, propagación, incertidumbre expandida'], ['taylor', 'Propagación paso a paso'], ['montgomery', 'Propagación del error']],
};
