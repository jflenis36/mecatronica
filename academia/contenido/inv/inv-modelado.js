import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Un simulador nunca se equivoca. Siempre entrega un número, con seis decimales y colores bonitos, aunque le hayas dado la masa en gramos y la gravedad al revés.

"¿Es correcto tu modelo?" son en realidad **dos** preguntas: ¿resolví bien las ecuaciones?, y ¿son estas las ecuaciones? Confundirlas ha tirado puentes.`,
teoria: R`
## Verificar y validar
|**Verificación**|¿resuelvo bien las ecuaciones?|matemática y código|
|**Validación**|¿resuelvo las ecuaciones **correctas** para este uso?|comparar con la realidad|
Primero verificar. Validar un código con errores no significa nada.

## Construir el modelo
1. ¿Qué **pregunta** debe responder? Eso fija el detalle necesario.
2. Dibuja la frontera: qué entra, qué sale, qué se ignora.
3. Leyes de conservación y constitutivas.
4. Supuestos, escritos uno por uno.
5. Parámetros: medidos, de tabla o **identificados**.
6. Casos límite que conoces: ¿qué pasa si la masa es cero?
"Todos los modelos son falsos; algunos son útiles" (George Box). El más simple que conteste la pregunta es el mejor.

## Verificar, en serio
- **Solución exacta** de un caso sencillo (péndulo pequeño, viga de libro).
- **Balance:** ¿se conserva la energía?
- **Orden de convergencia:** achica paso o malla y mira si el error cae como debe:
$$ p=\frac{\ln\left(\dfrac{f_3-f_2}{f_2-f_1}\right)}{\ln r} $$ # f1 malla fina, f2 media, f3 gruesa; r razón de refinamiento. Si el método es de orden 2 y sale 1, hay un error en el código.
**Extrapolación de Richardson** para estimar el valor exacto y tu error numérico:
$$ f_{ex}\approx f_1+\frac{f_1-f_2}{r^p-1},\qquad GCI=1{,}25\,\frac{\lvert f_1-f_2\rvert}{\lvert f_1\rvert\,(r^p-1)} $$ # Índice de convergencia de malla: banda de error numérico que conviene informar.

## Calibrar no es validar
Ajustar parámetros con unos datos y mostrar que el modelo pasa por **esos** datos no prueba nada. Se valida con ensayos **que el modelo no ha visto**, y mejor en otra condición.
La prueba útil: predecir **antes**, con su banda de incertidumbre, y luego medir.
$$ E=S-D,\qquad u_{val}=\sqrt{u_{num}^2+u_{param}^2+u_D^2} $$ # Si |E| < u_val, la diferencia cabe en lo que no sabes. Si |E| ≫ u_val, al modelo le falta física.

## Sensibilidad
¿Qué parámetro importa? Varía cada uno ±10 % y anota la salida. O los índices de **Sobol**, que reparten la varianza, interacciones incluidas. Lo que no influye se fija; lo que domina, se mide mejor.

## Dominio de validez
Un modelo validado de 0 a 60° **no** está validado a 120°. Interpolar es prudente; extrapolar es una hipótesis nueva. Escríbelo en la primera página.

## Demasiado detalle
Más parámetros ajustan mejor lo visto y predicen peor lo nuevo. Si dos conjuntos distintos dan la misma curva, no son **identificables** con ese ensayo: diseña otro que los distinga.

## Gemelo digital
!abierto Un modelo que se actualiza con datos de **su** máquina real. Útil si alguien lo mantiene; con frecuencia, solo una palabra cara para una animación.`,
form: [[R`p=\frac{\ln[(f_3-f_2)/(f_2-f_1)]}{\ln r}`, 'Orden observado'], [R`f_{ex}\approx f_1+\frac{f_1-f_2}{r^p-1}`, 'Richardson'], [R`u_{val}=\sqrt{u_n^2+u_p^2+u_D^2}`, 'Incertidumbre de validación'], [R`S_i=\frac{\partial y}{\partial x_i}\frac{x_i}{y}`, 'Sensibilidad relativa']],
ejemplo: { t: 'Verificar y validar el modelo de un brazo', d: { f3: 4.312, f2: 4.478, f1: 4.521, r: 2, D: 4.86, uD: 0.06, up: 0.1, L: 200, uE: 4 }, c: ({ f3, f2, f1, r, D, uD, up }) => { const p = Math.log((f2 - f3) / (f1 - f2)) / Math.log(r), q = r ** p - 1, ex = f1 + (f1 - f2) / q, g = (125 * (f1 - f2)) / (f1 * q), un = (g / 100) * f1 / 2, uv = Math.hypot(un, up, uD), E = f1 - D, k = 0.018, fj = f1 + 0.31, E2 = fj - D; return { p, ex, g, un, uv, E, z: Math.abs(E) / uv, pe: (100 * Math.abs(E)) / D, fj, E2, z2: Math.abs(E2) / uv }; }, x: R`
**Modelo.** Brazo impreso de {{L}} mm con carga en la punta, por elementos finitos. Pregunta: ¿cuánto baja? (Para decidir si llega a la tolerancia de 5 mm.)
**Verificación: tres mallas**, cada una con elementos la mitad de grandes:
| Malla | Flecha |
|-|-|
| Gruesa | {{f3:3}} mm |
| Media | {{f2:3}} mm |
| Fina | {{f1:3}} mm |
$$ p=\frac{\ln(0{,}166/0{,}043)}{\ln2}={{p:2}} $$
El método es de orden 2. ✓ Extrapolando, el valor "exacto" del modelo sería {{ex:3}} mm; banda numérica (GCI): {{g:2}} %. El código está bien y la malla fina sobra.
**Validación.** Cinco brazos **que no se usaron para calibrar**: {{D}} ± {{uD}} mm. Módulo elástico con límites de ±{{uE}} %: aporta ±{{up:2}} mm (estándar).
$$ E=4{,}521-4{,}86={{E:2}}\ \text{mm},\qquad u_{val}=\sqrt{ {{un:3}}^2+0{,}10^2+0{,}06^2}={{uv:3}}\ \text{mm} $$
La diferencia es {{z:1}} veces la incertidumbre. **No es ruido, ni la malla, ni el material: falta física.**
Tentación: subir E hasta que cuadre. Funcionaría con **este** brazo, y fallaría con el siguiente.
**¿Qué falta?** El modelo supone empotramiento perfecto. En la foto se ve que el brazo gira en su atornillado. Medido aparte, ese giro da 0,31 mm en la punta: {{fj:2}} mm, y ahora $E={{E2:2}}$ mm, {{z2:1}} veces la incertidumbre. ✓
**Dominio de validez:** cargas hasta 20 N, 23 °C, una hora. La fluencia del plástico a un mes **no** está en el modelo.
**Interpretación.** El desacuerdo de 7 % fue lo más valioso del estudio: señaló un tornillo.` },
lab: ['validacion', { mod: 'lin', a0: 40, L: 1, b: 0.08, c: 0.05, uL: 3, sg: 1 }, ['Ajusta con el primer tramo y mira qué predice en el segundo.', 'Sube el ángulo a 60° o más: ¿qué modelo se rompe?', 'Lee la banda: ¿el fallo cabe en la incertidumbre?']],
ej: [
{ n: 1, g: (r) => { const e = r.e(500, 2000) / 100, c = r.e(20, 200) / 1000, p = r.de([1, 2, 2, 3]); return { a: +(e - c * 4 ** p).toFixed(4), b: +(e - c * 2 ** p).toFixed(4), c: +(e - c).toFixed(4) }; }, x: d => `Tres mallas (cada una con la mitad de tamaño de elemento) dan ${f(d.a, 4)}; ${f(d.b, 4)} y ${f(d.c, 4)}. ¿Qué orden de convergencia se observa? ¿A qué valor tiende?`, p: [['p', 'Orden', ''], ['x', 'Extrapolado', '', 0.002]], piso: { p: 0.05, x: 0.002 }, s: ({ a, b, c }) => { const p = Math.log2((b - a) / (c - b)); return { p, x: c + (c - b) / (2 ** p - 1) }; }, h: ['Razón de las diferencias, y logaritmo en base 2.'], y: R`p ≈ {{p:2}}; tiende a {{x:3}}.`, m: [[({ a, b, c }) => ({ p: Math.log2((c - a) / (c - b)) }), 'Usa diferencias **sucesivas**: gruesa–media y media–fina.']] },
{ n: 2, g: (r) => ({ S: r.e(100, 300), D: r.e(100, 300), n: r.e(1, 6), p: r.e(2, 15), d: r.e(1, 10) }), x: 'Simulación: {{S}} N. Ensayo: {{D}} N. Incertidumbres estándar: numérica {{n}}, por parámetros {{p}}, del ensayo {{d}} N. Calcula $\\lvert E\\rvert$, $u_{val}$ y decide: con el criterio $\\lvert E\\rvert\\le2u_{val}$, ¿son compatibles?', p: [['E', '$\\lvert E\\rvert$', 'N'], ['u', '$u_{val}$', 'N'], ['q', '¿Compatibles?', '', [['s', 'Sí'], ['n', 'No: falta física']]]], piso: { E: 0.5 }, s: ({ S, D, n, p, d }) => { const E = Math.abs(S - D), u = Math.hypot(n, p, d); return { E, u, q: E <= 2 * u ? 's' : 'n' }; }, h: ['Suma en cuadratura.'], y: R`{{E}} N contra $2u_{val}=2\times{{u:2}}$ N.`, m: [[({ n, p, d }) => ({ u: n + p + d }), 'Fuentes independientes: raíz de la suma de cuadrados.']] },
{ n: 3, g: (r) => ({ a: r.e(1, 4), b: r.e(1, 4), u: r.e(1, 10), v: r.e(1, 10), y0: r.e(20, 200) }), x: 'La salida va como $y\\propto x_1^{ {{a}} }\\,x_2^{-{{b}} }$ y vale {{y0}} en el punto nominal. $x_1$ tiene ±{{u}} % y $x_2$ ±{{v}} % (estándar). ¿Incertidumbre de y (en sus unidades)? ¿Qué porcentaje de la varianza aporta $x_1$? ¿Cuánto cambia y, aproximadamente en porcentaje, si $x_1$ sube 10 % (cálculo exacto)?', p: [['U', '$u_y$', ''], ['q', 'Por $x_1$', '%'], ['c', 'Cambio', '%']], piso: { U: 0.03, q: 0.6 }, s: ({ a, b, u, v, y0 }) => { const w = Math.hypot(a * u, b * v); return { U: (y0 * w) / 100, q: (100 * (a * u) ** 2) / (w * w), c: 100 * (1.1 ** a - 1) }; }, h: ['La sensibilidad relativa es el exponente.', '$1{,}1^a-1$.'], y: R`{{U:2}}; {{q:0}} %; {{c:1}} %.`, m: [[({ u, v, y0 }) => { const w = Math.hypot(u, v); return { U: (y0 * w) / 100, q: (100 * u * u) / (w * w) }; }, 'Cada incertidumbre se multiplica por su exponente antes de combinar.']] },
],
falla: { t: 'un modelo con ajuste perfecto', x: 'Un modelo de fricción con once parámetros reproduce el ensayo con error de 0,1 %. Con otro ensayo, a otra velocidad, falla 60 %.', q: '¿Qué pasó?', l: ['El segundo ensayo está mal', 'Se calibró y se «validó» con los mismos datos: once parámetros copiaron el ruido', 'Faltan parámetros', 'El simulador tiene un error'], ok: 1, si: 'Un modelo de Stribeck con cuatro parámetros ajustaría un poco peor lo visto y mucho mejor lo nuevo.', no: ['Culpar al dato es lo último.', '', 'Al contrario.', 'Reproduce bien lo que se le dio.'] },
preg: [
{ q: 'Comprobar que el error cae con el cuadrado del paso es…', o: ['validación', 'verificación', 'calibración', 'sensibilidad'], ok: 1, si: '¿Resuelvo bien las ecuaciones?', no: 'No se comparó con la realidad.' },
{ q: 'Si |E| es cinco veces u_val, lo correcto es…', o: ['ajustar un parámetro hasta cuadrar', 'buscar qué física falta', 'aumentar la malla', 'repetir hasta que salga'], ok: 1, si: 'La malla y los parámetros ya están contados en u_val.', no: '¿Qué incluye u_val?' },
{ q: 'Un modelo validado hasta 60° usado a 120° es…', o: ['válido', 'una hipótesis sin validar', 'imposible', 'más preciso'], ok: 1, si: 'Extrapolar exige un ensayo nuevo.', no: '¿Qué dice el dominio de validez?' },
],
explica: { q: 'Explica la diferencia entre hacer bien la cuenta y hacer la cuenta correcta.', claves: ['Se puede sumar perfecto con datos equivocados.', 'Primero comprobar la cuenta con un caso conocido.', 'Luego comparar con algo que no se usó para ajustar.', 'Si no coincide, preguntar qué se olvidó.'] },
uso: R`
- **Elementos finitos y dinámica** antes de fabricar.
- **Pasar de simulación a realidad.**
- **Certificar** aviones y prótesis.
- **Todo proyecto de esta academia.**`,
ref: [['oberkampf', 'Verificación, orden observado, incertidumbre y validación'], ['ljung', 'Identificación y validación cruzada'], ['logan', 'Convergencia de malla']],
};
