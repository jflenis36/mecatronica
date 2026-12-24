import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
"Abre la puerta si hay alguien **y** es de día, **o** si presionan el botón, pero **no** si está la alarma." Una frase así ya es un circuito. George Boole descubrió en 1847 que el razonamiento se puede calcular como el álgebra; noventa años después, Claude Shannon vio que los relés ya lo hacían.

Con solo dos valores y tres operaciones se construye un computador entero.`,
teoria: R`
## Variables y operaciones
Todo vale 0 o 1. Las tres básicas:
|AND|$A\cdot B$|1 solo si las dos son 1|
|OR|$A+B$|1 si alguna es 1|
|NOT|$\overline A$|lo contrario|
Derivadas: NAND, NOR y **XOR** ($A\oplus B=A\overline B+\overline AB$: 1 si son distintas). Con puras NAND se construye cualquier circuito.

## Reglas que ahorran compuertas
$$ A+\overline AB=A+B,\qquad A+AB=A,\qquad\overline{A+B}=\overline A\cdot\overline B,\qquad\overline{AB}=\overline A+\overline B $$ # Absorción y leyes de De Morgan: "no (A o B)" es "ni A ni B".

## De la frase al circuito
1. **Tabla de verdad:** todas las combinaciones. Con $n$ entradas, $2^n$ filas.
2. **Suma de productos:** por cada fila con salida 1, un AND de las entradas; luego, OR de todos.
3. **Simplificar** con álgebra o con mapa de Karnaugh.

## Mapa de Karnaugh
Es la tabla dibujada de modo que las casillas vecinas difieren en **una** variable (orden 00, 01, 11, 10). Se agrupan unos en rectángulos de 1, 2, 4, 8…, lo más grandes posible y también dando la vuelta por los bordes. En cada grupo desaparece la variable que cambia.
!uso Las combinaciones que nunca ocurren se marcan con X y se usan como 1 o 0, lo que convenga.
Con más de cinco variables se usan programas (Quine–McCluskey, Espresso) y no papel.

## Números en binario
$1011_2=8+2+1=11$. Hexadecimal agrupa de a 4 bits: $1011\,0110_2=B6_{16}$.
**Complemento a dos** para negativos: invertir y sumar 1. Con $n$ bits, de $-2^{n-1}$ a $2^{n-1}-1$. Lo bueno es que la misma suma sirve para positivos y negativos.
|Sumador|$S=A\oplus B\oplus C_e$, $C_s=AB+C_e(A\oplus B)$|
|Multiplexor|elige una entrada; con uno de $2^n$ se hace cualquier función de $n$ variables|
|Decodificador|activa una salida según un número|

## Compuertas reales
Son transistores, con voltaje y tiempo. A 3,3 V CMOS: un 0 es menos de ~1 V y un 1, más de ~2,3 V. En medio, indefinido.
|Retardo|de décimas a decenas de nanosegundos por compuerta|
|Consumo|$P=\alpha CV^2f$: solo gastan al cambiar|
|Entradas sin conectar|flotan y captan ruido: siempre a un nivel fijo|
Por ese consumo los procesadores bajaron de 5 V a menos de 1 V.

## Azares (glitches)
Si dos caminos tardan distinto, la salida puede dar un pulso falso de nanosegundos. En lógica combinacional pura suele ser inofensivo; si va a un reloj o a una interrupción, es un desastre. De ahí la lógica **secuencial** con reloj.`,
form: [[R`\overline{A+B}=\overline A\,\overline B`, 'De Morgan'], [R`A+\overline AB=A+B`, 'Absorción'], [R`S=A\oplus B\oplus C_e`, 'Suma de un bit'], [R`P=\alpha CV^2f`, 'Consumo CMOS']],
ejemplo: { t: 'La lógica de seguridad de una prensa', d: { n: 4 }, c: ({ n }) => ({ F: 2 ** n }), x: R`
**Enunciado.** La prensa baja ($Y$) solo si el operario presiona **los dos** botones ($A$, $B$) y la guarda está cerrada ($G$). En modo de ajuste ($M$) baja con un solo botón cualquiera, siempre con la guarda cerrada.
**Tabla.** {{n}} entradas, {{F}} filas. Todas las filas con $G=0$ dan 0.
**Con $G=1$.** Si $M=0$: $Y=AB$. Si $M=1$: $Y=A+B$.
$$ Y=G\left[\overline M\,AB+M(A+B)\right] $$
**Simplificar.** Se desarrolla $M(A+B)=AM+BM$. En el mapa de Karnaugh de $A$, $B$ y $M$ los cuatro unos se cubren con tres grupos de dos:
$$ Y=G\,(AB+AM+BM) $$
**Comprobación.** $M=0$: queda $GAB$ ✓. $M=1$: $AB+A+B=A+B$ ✓.
**Interpretación.** Es la función **mayoría** de $A$, $B$ y $M$, y la misma del acarreo de un sumador. Bastan tres compuertas AND, una OR y otra AND para la guarda.
!ojo En una máquina real esta lógica no puede depender de un solo circuito: las normas exigen relés o PLC de seguridad con canales duplicados, y que los dos botones se presionen casi a la vez.` },
lab: ['logica', { m: 10412, A: false, B: true, C: false, D: true }, ['Cambia las entradas y sigue la señal por las compuertas.', 'Busca un número de función que dé 1 solo cuando A y B son distintas.', 'Agrupa los unos en el mapa y compara con la expresión simplificada.']],
ej: [
{ n: 1, g: (r) => ({ n: r.e(17, 250) }), x: d => `Convierte $${d.n}$: ¿cuántos bits en 1 tiene en binario? ¿Cuál es el valor decimal de su complemento a dos en 8 bits, leído sin signo?`, p: [['u', 'Unos', ''], ['c', 'Complemento', '', 0.001]], piso: { u: 0.1, c: 0.4 }, s: ({ n }) => ({ u: n.toString(2).split('1').length - 1, c: 256 - n, b: 0 }), h: ['Divide entre 2 y mira los restos.', 'Complemento a dos en 8 bits: $256-n$.'], y: R`Tiene {{u}} unos. Invertir y sumar 1 equivale a $256-{{n}}={{c}}$.`, m: [[({ n }) => ({ c: 255 - n }), 'Eso es solo invertir. Falta sumar 1.']] },
{ n: 2, g: (r) => ({ n: r.e(3, 8), C: r.e(5, 50, 5), V: r.de([1.2, 1.8, 3.3, 5]), f: r.e(10, 200, 10), t: r.e(5, 30, 5) }), x: d => `a) ¿Cuántas filas tiene la tabla de verdad de ${d.n} entradas? b) Un bus carga ${d.C} pF a ${f(d.V)} V y conmuta a ${d.f} MHz con actividad del ${d.t} %. ¿Qué potencia consume cada línea?`, p: [['a', 'Filas', ''], ['P', 'Potencia', 'mW']], s: ({ n, C, V, f, t }) => ({ a: 2 ** n, P: (t / 100) * C * 1e-12 * V * V * f * 1e6 * 1000 }), h: ['$P=\\alpha CV^2f$.'], y: R`$2^{ {{n}} }={{a}}$ filas. $P={{P:4}}$ mW.`, m: [[({ C, V, f, t }) => ({ P: (t / 100) * C * 1e-12 * V * f * 1e6 * 1000 }), 'El voltaje va al cuadrado.']] },
{ n: 3, g: (r) => ({ f: r.de([['$AB+A\\overline B$', 'a', 1], ['$\\overline{\\overline A+\\overline B}$', 'ab', 2], ['$A+\\overline AB$', 'o', 2], ['$(A+B)(A+\\overline B)$', 'a', 1], ['$\\overline{\\overline A\\,\\overline B}$', 'o', 2], ['$A(\\overline A+B)$', 'ab', 2]]) }), x: d => `Simplifica ${d.f[0]}. ¿A qué equivale y cuántas de las 4 combinaciones de $A$ y $B$ la hacen 1?`, p: [['e', 'Equivale a', '', [['a', 'A'], ['b', 'B'], ['ab', 'A·B'], ['o', 'A + B'], ['x', 'A ⊕ B']]], ['n', 'Combinaciones', '']], piso: { n: 0.1 }, s: ({ f }) => ({ e: f[1], n: { a: 2, ab: 1, o: 3 }[f[1]] }), h: ['Usa factor común, absorción o De Morgan.', 'Si dudas, llena la tabla de cuatro filas.'], y: R`La expresión se hace 1 en {{n}} de las 4 combinaciones. Comprueba con la tabla: es la forma infalible.`, m: [[() => ({ e: 'x' }), 'La XOR da 0 cuando las dos entradas son 1. Prueba esa fila.']] },
],
falla: { t: 'una entrada que cambia sola', x: 'Una compuerta tiene una entrada sin conectar "porque no se usa". El circuito funciona, pero al acercar la mano la salida cambia.', q: '¿Por qué?', l: ['La mano calienta el chip', 'Una entrada CMOS flotante tiene altísima impedancia y capta carga y ruido', 'La compuerta está dañada', 'Es normal en todas las compuertas'], ok: 1, si: 'Hay que conectarla a 0 o a 1. Además, a medio voltaje conduce por los dos transistores y calienta.', no: ['No llega a afectar.', '', 'Con la entrada fija funciona bien.', 'Solo en las que tienen entradas al aire.'] },
preg: [
{ q: '"No es cierto que haya luz o haya ruido" equivale a…', o: ['no hay luz o no hay ruido', 'no hay luz y no hay ruido', 'hay luz y ruido', 'hay ruido pero no luz'], ok: 1, si: 'De Morgan.', no: 'Al negar, el "o" se vuelve "y".' },
{ q: '¿Por qué los procesadores bajan su voltaje?', o: ['Para ser más rápidos', 'Porque el consumo va con $V^2$', 'Por seguridad', 'Porque hay menos transistores'], ok: 1, si: 'De 5 a 1 V, 25 veces menos por cada cambio.', no: 'Mira la fórmula del consumo.' },
{ q: 'En 8 bits con signo, ¿cuánto es 127 + 1?', o: ['128', '−128', '0', '−1'], ok: 1, si: 'Desborda. Ese error ha hecho caer sistemas reales.', no: 'El rango es de −128 a 127.' },
],
explica: { q: 'Explica cómo una frase con "y", "o" y "no" se convierte en un circuito.', claves: ['Cada condición es algo que es verdadero o falso.', '"Y" exige todas; "o", alguna; "no", lo contrario.', 'Se anotan todas las combinaciones posibles y qué debe pasar en cada una.', 'Cada palabra se reemplaza por una compuerta, y luego se quitan las repetidas.'] },
uso: R`
- **Enclavamientos de seguridad** y permisos de máquina.
- **Ladder y GRAFCET:** la misma lógica con otro dibujo.
- **Máscaras de bits** al programar registros.
- **FPGA:** tablas de verdad de 6 entradas por miles.`,
ref: [['mano', 'Álgebra booleana, simplificación y lógica combinacional'], ['patterson', 'Aritmética binaria']],
};
