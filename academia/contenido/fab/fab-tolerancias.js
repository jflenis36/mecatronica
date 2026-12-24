import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Ninguna pieza mide lo que dice el plano. Si pides 20 mm, recibes 19,98 o 20,03. La pregunta útil no es "¿cómo la hago exacta?", sino **"¿cuánto puede equivocarse sin que deje de funcionar?"**. La respuesta es la tolerancia, y cuesta dinero: cada cifra decimal más puede duplicar el precio.`,
teoria: R`
## Ajustes: agujero y eje
La norma ISO 286 usa una letra (posición) y un número (calidad). En el sistema de agujero base, el agujero es siempre **H**: su mínimo es la medida nominal.
| Ajuste | Tipo | Ejemplo |
|-|-|-|
| H7/g6 | deslizante, guiado | pasador que se mueve |
| H7/h6 | casi sin holgura | centrado desmontable |
| H7/k6 | transición | engrane con chaveta |
| H7/p6 | interferencia | casquillo a presión |
Para 18–30 mm: H7 = $+21/0$, g6 = $-7/-20$, h6 = $0/-13$, k6 = $+15/+2$, p6 = $+35/+22$ µm.
$$ J_{max}=D_{max}-d_{min},\qquad J_{min}=D_{min}-d_{max} $$ # Holgura si es positiva; interferencia si es negativa.

## Cadenas de tolerancias
Cuando varias piezas se apilan, los errores se acumulan. La cota que importa es $G=\sum a_ix_i$, con $a_i=\pm1$.
$$ T_{peor}=\sum|a_i|\,T_i,\qquad T_{est}=\sqrt{\sum a_i^2T_i^2} $$ # Peor caso: todas mal a la vez. Estadística: los errores independientes se compensan.
Con 5 piezas de ±0,1, el peor caso es ±0,5 y el estadístico ±0,22. El segundo es más realista si los procesos están centrados y las piezas son muchas. Para una sola máquina o para la seguridad, usa el peor caso.

## Capacidad de proceso
$$ C_p=\frac{LSE-LIE}{6\sigma},\qquad C_{pk}=\frac{\min(LSE-\mu,\ \mu-LIE)}{3\sigma} $$ # Cp mide si cabe; Cpk, si además está centrado.
$C_{pk}=1$ da 0,27 % de piezas malas; 1,33 es el mínimo habitual y da unas 60 por millón.

## Qué logra cada proceso
|Impresión FDM|±0,2–0,3 mm|
|Corte láser|±0,1–0,2 mm|
|Fresado CNC|±0,02–0,05 mm|
|Escariado|H7, unos 0,02 mm|
|Rectificado|±0,005 mm|

## GD&T: controlar la forma, no solo el tamaño
Una cota ± no dice si el agujero está torcido. El control geométrico sí:
|Posición|el eje debe caer dentro de un cilindro de diámetro $t$|
|Planitud, cilindricidad|la superficie cabe entre dos perfectas separadas $t$|
|Perpendicularidad|respecto a una **referencia** (datum)|
|Alabeo (runout)|lo que se mueve un comparador al girar la pieza|
Una zona cuadrada ±0,1 permite errores de 0,141 en diagonal. La zona circular de $\varnothing0{,}28$ es igual de segura y acepta un **57 % más** de área.
**Condición de máximo material (Ⓜ):** si el agujero salió más grande, se le permite estar más descentrado. Es tolerancia gratis.

## Temperatura
Un aluminio de 200 mm crece 4,6 µm por grado. La medida de un plano vale a 20 °C.`,
form: [[R`T_{peor}=\sum|a_i|T_i`, 'Peor caso'], [R`T_{est}=\sqrt{\sum a_i^2T_i^2}`, 'Estadística'], [R`C_{pk}=\frac{\min(LSE-\mu,\mu-LIE)}{3\sigma}`, 'Capacidad'], [R`J_{max}=D_{max}-d_{min}`, 'Holgura máxima']],
ejemplo: { t: '¿Cabrá el eje con sus rodamientos en la carcasa?', d: { C: 60, tc: 0.1, r: 10, tr: 0.06, s: 39.7, ts: 0.05 }, c: ({ C, tc, r, tr, s, ts }) => { const g = C - 2 * r - s, p = tc + 2 * tr + ts, e = Math.sqrt(tc * tc + 2 * tr * tr + ts * ts), sg = e / 3; return { g, p, e, a: g - p, b: g + p, a2: g - e, b2: g + e, pc: (100 * tc * tc) / (e * e), z: (g - 0.1) / sg }; }, x: R`
**Datos.** Carcasa de {{C}} ± {{tc}} mm entre topes. Dentro van dos rodamientos de {{r}} mm de ancho (±{{tr}}) y un separador de {{s}} ± {{ts}} mm. El juego axial debe quedar entre 0,1 y 0,5 mm.
**Incógnita.** ¿Se cumplirá siempre?

**Juego nominal.** $G=C-2r-s={{g:2}}$ mm.
**Peor caso.** $T={{tc}}+2\cdot{{tr}}+{{ts}}={{p:2}}$: entre {{a:2}} y {{b:2}} mm. Se sale de los dos lados.
**Estadístico.** $T=\sqrt{ {{tc}}^2+2\cdot{{tr}}^2+{{ts}}^2}={{e:3}}$: entre {{a2:2}} y {{b2:2}} mm. Cumple.
**Interpretación.** El límite inferior queda a {{z:1}} desviaciones de la media: fallan menos de uno de cada diez mil conjuntos. Para fabricar cientos, vale el criterio estadístico. Para una sola unidad en un satélite, no: o se aprieta la carcasa, que aporta el {{pc:0}} % de la variación, o se usa una **laina** de ajuste, que es barata y resuelve cualquier caso.` },
lab: ['tolerancia', { m: 'aj', D: 20, es: -7, ei: 0, te: 13, ta: 21, g: 200, tc: 50 }, ['Este es un H7/g6: mira la holgura mínima y máxima.', 'Mueve la zona del eje hacia arriba hasta que aparezcan interferencias en algunos pares.', 'Cambia a la cadena de cotas y compara peor caso con estadístico.']],
ej: [
{ n: 1, g: (r) => ({ D: r.de([20, 22, 24, 25, 28, 30]), a: r.de([['g6', -7, -20], ['h6', 0, -13], ['k6', 15, 2], ['p6', 35, 22]]) }), x: d => `Un ajuste ⌀${d.D} H7/${d.a[0]} tiene agujero +21/0 µm y eje ${d.a[1] > 0 ? '+' : ''}${d.a[1]}/${d.a[2] > 0 ? '+' : ''}${d.a[2]} µm. Halla la holgura máxima y la mínima (negativa si hay interferencia) y el tipo de ajuste.`, p: [['x', 'Máxima', 'µm'], ['n', 'Mínima', 'µm'], ['t', 'Tipo', '', [['h', 'Holgura'], ['t', 'Transición'], ['i', 'Interferencia']]]], piso: { n: 0.5 }, s: ({ a }) => { const x = 21 - a[2], n = -a[1]; return { x, n, t: n >= 0 ? 'h' : x <= 0 ? 'i' : 't' }; }, h: ['Máxima: agujero más grande con eje más chico.'], y: R`$J_{max}=21-ei={{x}}$ y $J_{min}=0-es={{n}}$ µm.`, m: [[({ a }) => ({ x: 21 - a[1] }), 'Ese es el agujero grande con el eje grande. Usa el eje más chico.']] },
{ n: 2, g: (r) => ({ n: r.e(3, 9), t: r.e(0.05, 0.3, 0.05), s: r.e(0.02, 0.06, 0.01), c: r.e(0, 0.06, 0.02) }), x: d => `a) Se apilan ${d.n} placas de ±${f(d.t)} mm. ¿Cuánto varía la altura total en el peor caso y en el estadístico? b) Un proceso con límites ±${f(d.t)} mm tiene $\\sigma=${f(d.s)}$ mm y su media está corrida ${f(d.c)} mm. ¿Cuánto vale $C_{pk}$?`, p: [['a', 'Peor caso', '± mm'], ['b', 'Estadístico', '± mm'], ['c', '$C_{pk}$', '']], piso: { c: 0.02 }, s: ({ n, t, s, c }) => ({ a: n * t, b: Math.sqrt(n) * t, c: (t - c) / (3 * s) }), h: ['$\\sqrt{nT^2}=T\\sqrt n$.', 'El límite más cercano decide el Cpk.'], y: R`±{{a:2}} y ±{{b:3}} mm. $C_{pk}={{c:2}}$; se busca al menos 1,33.`, m: [[({ t, s }) => ({ c: t / (3 * s) }), 'Ese es $C_p$: falta descontar el corrimiento de la media.']] },
{ n: 3, g: (r) => ({ d: r.de([[3, 3.4], [4, 4.5], [5, 5.5], [6, 6.6], [8, 9]]), k: r.e(2, 6) }), x: d => `Dos placas se unen con ${d.k} tornillos M${d.d[0]} por agujeros pasantes de ⌀${f(d.d[1])} mm en ambas. Con la regla del **sujetador flotante**, ¿qué tolerancia de posición ⌀ se puede dar a cada agujero? Si se expresara como ± en x e y, ¿cuánto sería?`, p: [['T', 'Posición ⌀', 'mm'], ['c', 'Equivalente ±', 'mm']], s: ({ d }) => ({ T: d[1] - d[0], c: (d[1] - d[0]) / 2 / Math.SQRT2 }), h: ['Flotante: $T=H-F$, agujero menos tornillo.', 'El cuadrado debe caber dentro del círculo.'], y: R`$T=H-F={{T:2}}$ mm para cada placa. En cuadrado: $\pm\frac{T}{2\sqrt2}={{c:3}}$ mm. No depende de cuántos tornillos sean.`, m: [[(d, s) => ({ c: s.T / 2 }), 'Ese cuadrado se sale del círculo por las esquinas: divide además entre √2.']] },
],
falla: { t: 'todo está dentro de tolerancia y no arma', x: 'Una placa tiene 6 agujeros acotados en cadena, cada uno a 40 ± 0,1 mm del anterior. La tapa se hizo igual. Todas las cotas miden bien, pero el último tornillo no entra.', q: '¿Qué salió mal?', l: ['El tornillo es muy grueso', 'La acotación en cadena acumula el error: el sexto agujero puede estar ±0,5 mm fuera', 'Falta apretar', 'La temperatura'], ok: 1, si: 'Hay que acotar todos desde una misma referencia, o mejor, con tolerancia de posición.', no: ['Los demás entran.', '', 'No entra, así que no se puede apretar.', 'Haría falta un cambio de 100 °C.'] },
preg: [
{ q: '¿Qué dice la H de un H7?', o: ['El material', 'Que el límite inferior del agujero es la medida nominal', 'La dureza', 'El acabado'], ok: 1, si: 'Y el 7 dice qué tan ancha es la zona.', no: 'Letra: posición de la zona. Número: ancho.' },
{ q: 'Un proceso tiene $C_p=2$ y $C_{pk}=0{,}8$. ¿Qué haces?', o: ['Compro una máquina mejor', 'Centro el proceso: es preciso, pero está corrido', 'Amplío la tolerancia', 'Nada'], ok: 1, si: 'Corregir un corrimiento suele ser un ajuste de cero.', no: 'Cp alto significa poca variación. El problema es dónde está la media.' },
{ q: '¿Por qué no poner ±0,01 en todas las cotas?', o: ['Es ilegal', 'Encarece todo y esconde cuáles importan de verdad', 'El CAD no lo permite', 'Las piezas pesan más'], ok: 1, si: 'Tolerancia apretada solo donde hay una función que la pida.', no: 'Piensa en procesos: 0,01 mm puede exigir rectificado.' },
],
explica: { q: 'Explica por qué diez piezas "casi exactas" pueden formar un conjunto que no encaja, y por qué normalmente sí encaja.', claves: ['Cada pieza tiene un pequeño error.', 'Al apilarlas, los errores se suman.', 'Si todos van hacia el mismo lado, el total es grande.', 'Casi siempre unos compensan a otros, y el total crece más despacio.'] },
uso: R`
- **Impresión 3D:** 0,2 mm de holgura para deslizar, 0,1 para ajustar; imprime una galga de prueba.
- **Rodamientos:** agujero H7 y eje k6 si gira el eje.
- **Pasadores de posición** y tornillos solo para apretar.
- **Metrología:** el instrumento debe ser unas 10 veces mejor que la tolerancia.`,
ref: [['shigley', 'Límites, ajustes y GD&T'], ['groover', 'Dimensiones, tolerancias y control estadístico'], ['montgomery', 'Estimación de la variación']],
};
