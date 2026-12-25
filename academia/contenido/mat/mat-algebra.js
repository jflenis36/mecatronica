export default {
  idea: String.raw`
Una fórmula es una máquina de responder preguntas. La ley $V = I R$ no sirve solo para hallar el voltaje: también responde cuánta corriente pasa o qué resistencia necesitas. El álgebra es el conjunto de movimientos permitidos para darle la vuelta a esa máquina **sin romperla**.

Piensa en una balanza de dos platos. Puedes hacer lo que quieras mientras le hagas lo mismo a los dos lados. Todo lo demás (despejar, factorizar, resolver sistemas) sale de esa única regla.`,
  teoria: String.raw`
## Qué se puede hacer con una igualdad
Una ecuación dice que dos expresiones valen lo mismo. Si a dos cosas iguales les aplicas la misma operación, siguen siendo iguales. Eso permite sumar, restar o multiplicar ambos lados, y dividirlos **siempre que el divisor no sea cero**.
$$ a = b \;\Rightarrow\; a + c = b + c,\qquad ac = bc,\qquad \frac{a}{c}=\frac{b}{c}\ (c\neq 0) $$ # Las tres operaciones reversibles. La tercera deja de valer si c puede ser cero.
Elevar al cuadrado es distinto: $x=3$ implica $x^2=9$, pero $x^2=9$ también admite $x=-3$. Es una operación que **no se puede deshacer sin perder información**, y por eso hay que comprobar las soluciones al final.

## Potencias y prefijos
Una potencia entera es una multiplicación repetida. Contando factores se deducen todas las reglas:
$$ a^m a^n = a^{m+n},\qquad (a^m)^n = a^{mn},\qquad a^{-n}=\frac{1}{a^n},\qquad a^{1/n}=\sqrt[n]{a} $$ # Las dos últimas no son convenciones arbitrarias: son las únicas que mantienen viva la primera regla.
Los prefijos de ingeniería son potencias de diez con nombre. Trabaja con ellas por separado: multiplica las cifras y suma los exponentes.
| Prefijo | Símbolo | Factor | Ejemplo |
|-|-|-|-|
| mega | M | $10^{6}$ | 200 MPa |
| kilo | k | $10^{3}$ | 4,7 kΩ |
| mili | m | $10^{-3}$ | 20 mA |
| micro | µ | $10^{-6}$ | 100 µF |
| nano | n | $10^{-9}$ | 15 ns |

## Despejar una variable
Despejar es quitarle capas a la incógnita, de afuera hacia adentro, con la operación contraria a cada capa. Por ejemplo, la flecha de una ménsula con carga en la punta es $\delta = \dfrac{F L^3}{3EI}$. Si buscas la longitud máxima para una flecha permitida:
$$ L = \sqrt[3]{\frac{3EI\,\delta}{F}} $$ # Se multiplicó por 3EI, se dividió por F y se sacó raíz cúbica, en ese orden.
|$\delta$|flecha en la punta|m|
|$F$|carga|N|
|$L$|longitud|m|
|$E$|módulo de elasticidad|Pa|
|$I$|segundo momento de área|m⁴|
Lee lo que quedó: para duplicar la longitud con la misma flecha tendrías que dividir la carga entre ocho. El álgebra acaba de darte una **regla de diseño**.

## La ecuación cuadrática, demostrada
Partimos de $ax^2+bx+c=0$ con $a\neq0$. Dividimos entre $a$ y completamos el cuadrado: sumamos $\left(\frac{b}{2a}\right)^2$ a ambos lados para que la izquierda sea un binomio al cuadrado.
$$ \left(x+\frac{b}{2a}\right)^2=\frac{b^2-4ac}{4a^2} \;\Rightarrow\; x=\frac{-b\pm\sqrt{b^2-4ac}}{2a} $$ # El signo ± aparece porque dos números distintos tienen el mismo cuadrado.
El discriminante $\Delta=b^2-4ac$ decide cuántas soluciones reales hay: dos si $\Delta>0$, una doble si $\Delta=0$ y ninguna si $\Delta<0$. Más adelante ese mismo número dirá si un sistema de control **oscila** o no.
!ojo Si $b^2 \gg 4ac$, restar dos números casi iguales en la computadora destruye cifras. Se calcula la raíz grande con la fórmula y la otra con $x_1x_2=c/a$.

## Sistemas de ecuaciones lineales
Dos ecuaciones con dos incógnitas son dos rectas: la solución es el punto donde se cruzan. Para $a_1x+b_1y=c_1$ y $a_2x+b_2y=c_2$, multiplica la primera por $b_2$, la segunda por $b_1$ y resta. La $y$ desaparece:
$$ x=\frac{c_1b_2-c_2b_1}{a_1b_2-a_2b_1},\qquad y=\frac{a_1c_2-a_2c_1}{a_1b_2-a_2b_1} $$ # Regla de Cramer para dos incógnitas, obtenida por eliminación.
Si el denominador es cero, las rectas son paralelas: o no se cruzan nunca o son la misma. Ese denominador se llama [[determinante]] y volverá en [Matrices y determinantes](#/leccion/mat-matrices).

## Proporcionalidad, porcentajes y órdenes de magnitud
Decir $P\propto V^2$ significa que existe una constante $k$ con $P=kV^2$. La constante se cancela al comparar dos situaciones:
$$ \frac{P_2}{P_1}=\left(\frac{V_2}{V_1}\right)^2 $$ # Método de las razones: no hace falta conocer k.
Un aumento de 10 % en el voltaje da $1{,}1^2=1{,}21$, es decir, 21 % más de potencia, no 20 %. Los cambios porcentuales **se multiplican**, no se suman.
!uso Antes de calcular, estima con potencias de diez. Si la cuenta exacta y la estimación difieren por más de un factor tres, busca el error.
!val Estas reglas valen para números reales y complejos. No todas valen para matrices, donde $AB\neq BA$.`,
  form: [['x=\\dfrac{-b\\pm\\sqrt{b^2-4ac}}{2a}', 'Ecuación cuadrática'], ['x=\\dfrac{c_1b_2-c_2b_1}{a_1b_2-a_2b_1}', 'Sistema 2×2 por eliminación'], ['a^ma^n=a^{m+n}', 'Producto de potencias']],
  ejemplo: { t: 'Dos resistencias a partir de dos medidas', d: { RT: 90, RS: 400 }, c: ({ RT, RS }) => { const P = RT * RS, D = RS * RS - 4 * P; return { P, D, q: Math.sqrt(D), a: (RS + Math.sqrt(D)) / 2, b: (RS - Math.sqrt(D)) / 2 }; }, x: String.raw`
**Datos.** Dos resistencias desconocidas dan {{RS}} Ω en serie y {{RT}} Ω en paralelo.
**Incógnitas.** $R_1$ y $R_2$.

**Análisis.** En serie se suman: $R_1+R_2=S$. En paralelo, $\dfrac{R_1R_2}{R_1+R_2}=T$. La segunda ecuación da el producto: $R_1R_2 = TS$. Conocer la suma y el producto de dos números equivale a una cuadrática.
$$ R^2 - S\,R + T S = 0 $$ # Porque (R − R₁)(R − R₂) = R² − (R₁+R₂)R + R₁R₂.
**Sustitución.** $TS = {{RT}}\times{{RS}} = {{P}}\ \Omega^2$, y $\Delta = {{RS}}^2-4\times{{P}} = {{D}}\ \Omega^2$.
**Cálculo.** $\sqrt{\Delta}={{q}}\ \Omega$, así que $R = \dfrac{{{RS}}\pm{{q}}}{2}$.
**Resultado.** $R_1 = {{a}}\ \Omega$ y $R_2={{b}}\ \Omega$.
**Interpretación.** La comprobación es rápida: {{a}} + {{b}} = {{RS}} Ω. Además el paralelo ({{RT}} Ω) es menor que la menor de las dos, como debe ser siempre. Si el discriminante hubiera salido negativo, alguna medida estaría mal: el paralelo de dos resistencias nunca supera la cuarta parte de su suma.` },
  lab: ['funcion', { f: 'cuad', a: 1.4, h: 0.5 }, ['La curva es $x^2/2-1$. Sus dos ceros son las soluciones de la cuadrática $x^2-2=0$. Llévale el punto $a$ hasta cada cero y léelo.', 'Observa que la curva es simétrica: los dos ceros están a la misma distancia del vértice, $\\pm\\sqrt{\\Delta}/2a$.', 'Cambia a la cúbica y cuenta cuántos cortes con el eje tiene. El grado marca el máximo posible.']],
  ej: [
    { n: 1, g: (r) => ({ F: r.e(20, 80, 5), d: r.e(1, 5, 0.5), E: 70, I: r.e(200, 900, 50) }), x: 'Una ménsula de aluminio ($E={{E}}$ GPa, $I={{I}}$ mm⁴) soporta {{F}} N en la punta. ¿Cuál es la longitud máxima si la flecha permitida es {{d:1}} mm? Usa $\\delta=FL^3/3EI$.', p: [['L', '$L$', 'mm', 0.015]], s: ({ F, d, E, I }) => ({ L: Math.cbrt((3 * E * 1e3 * I * d) / F) }), h: ['Despeja $L$ antes de poner números.', 'Con newtons y milímetros, $E$ va en MPa: 1 GPa = 1000 N/mm².'], y: '$$ L=\\sqrt[3]{\\frac{3EI\\delta}{F}}=\\sqrt[3]{\\frac{3\\times {{E}}000\\times{{I}}\\times{{d:1}}}{ {{F}} }}={{L:1}}\\ \\text{mm} $$\nTodo quedó en newtons y milímetros, así que la raíz cúbica de mm³ da milímetros.', m: [[({ F, d, E, I }) => ({ L: Math.cbrt((3 * E * I * d) / F) }), 'Dejaste $E$ en GPa. En N/mm² es mil veces mayor.'], [({ F, d, E, I }) => ({ L: Math.sqrt((3 * E * 1e3 * I * d) / F) }), 'La incógnita está al cubo: la operación contraria es la raíz cúbica.']] },
    { n: 2, g: (r) => { const a = r.e(20, 90, 5) * 10, b = r.e(10, 60, 5) * 10; const x = a === b ? a + 100 : a; return { S: x + b, T: Number(((x * b) / (x + b)).toFixed(3)), x, b }; }, x: 'Dos resistencias dan {{S}} Ω en serie y {{T}} Ω en paralelo. Halla las dos.', p: [['mayor', 'La mayor', 'Ω'], ['menor', 'La menor', 'Ω']], s: ({ x, b }) => ({ mayor: Math.max(x, b), menor: Math.min(x, b) }), h: ['El producto de las dos es la serie por el paralelo.', 'Plantea $R^2-SR+TS=0$ y usa la fórmula cuadrática.'], y: 'El producto es $TS={{T}}\\times{{S}}$. Las raíces de $R^2-{{S}}R+TS=0$ son {{mayor:0}} Ω y {{menor:0}} Ω. Su suma devuelve {{S}} Ω.', m: [[(d, s) => ({ mayor: s.menor, menor: s.mayor }), 'Son los valores correctos, pero en orden contrario.']] },
    { n: 3, g: (r) => ({ n1: r.e(4, 9), m1: r.e(2, 6), x: r.e(3, 12, 0.5), y: r.e(8, 30, 1), n2: r.e(2, 5), m2: r.e(5, 9) }), x: d => `Dos robots pesan distinto según su carga. Con ${d.n1} tornillos y ${d.m1} placas la bandeja marca ${fmtg(d.n1 * d.x + d.m1 * d.y)} g. Con ${d.n2} tornillos y ${d.m2} placas marca ${fmtg(d.n2 * d.x + d.m2 * d.y)} g. ¿Cuánto pesa cada pieza?`, p: [['x', 'Un tornillo', 'g', 0.01], ['y', 'Una placa', 'g', 0.01]], s: ({ x, y }) => ({ x, y }), h: ['Escribe dos ecuaciones lineales con dos incógnitas.', 'Multiplica cada una para igualar el coeficiente de las placas y resta.', 'El determinante es ${{n1}}\\times{{m2}}-{{n2}}\\times{{m1}}$.'], y: 'El sistema es ${{n1}}x+{{m1}}y=c_1$, ${{n2}}x+{{m2}}y=c_2$. Con la regla de Cramer, $x={{x}}$ g y $y={{y}}$ g. Sustituye ambos en la segunda ecuación para comprobar.', m: [[({ x, y }) => ({ x: y, y: x }), 'Intercambiaste las incógnitas. Revisa qué coeficiente acompaña a cada pieza.']] },
  ],
  falla: { t: 'un despeje que dio el doble de corriente', x: 'Un estudiante quiere la corriente que produce 18 W en una resistencia de 2 Ω, con $P=I^2R$. Escribió esto:', q: '¿En qué línea se rompe el razonamiento?', cod: true, l: ['P = I² · R', 'I² = P / R = 18 / 2 = 9', 'I = 9 / 2 = 4,5 A', 'Comprobación: 4,5 A pasan por la resistencia'], ok: 2, si: 'La operación contraria a elevar al cuadrado es la raíz, no dividir entre dos: $I=\\sqrt 9=3$ A. Una comprobación de verdad habría sustituido: $4{,}5^2\\times2=40{,}5$ W, que no son 18.', no: ['Esa es la ley correcta para una resistencia.', 'Dividir ambos lados entre $R$ es válido porque $R\\neq 0$.', '', 'Esa línea arrastra el error, pero nació antes. Además no comprueba nada.'] },
  preg: [
    { q: '¿Por qué hay que comprobar las soluciones después de elevar al cuadrado ambos lados?', o: ['Porque el cuadrado redondea los decimales', 'Porque dos números opuestos tienen el mismo cuadrado y pueden aparecer soluciones falsas', 'Porque el cuadrado cambia las unidades y ya no se puede comparar', 'Porque solo es válido si ambos lados son enteros'], ok: 1, si: 'Al elevar se borra el signo. La ecuación nueva puede tener soluciones que la original no tenía.', no: 'Las unidades cambian igual en los dos lados y no hay redondeo. Lo que se pierde es el signo.' },
    { q: 'La potencia disipada es $P=V^2/R$. Si el voltaje baja 10 %, ¿qué le pasa a la potencia?', o: ['Baja 10 %', 'Baja 20 %', 'Baja 19 %', 'Baja 81 %'], ok: 2, si: '$0{,}9^2=0{,}81$: queda el 81 %, así que se perdió el 19 %.', no: ['La potencia va con el cuadrado, no con el voltaje.', 'Duplicar el porcentaje es una aproximación para cambios muy pequeños. El valor exacto sale de multiplicar.', '', '81 % es lo que queda, no lo que se pierde.'] },
    { q: 'Un sistema de dos ecuaciones lineales tiene determinante cero. ¿Qué significa?', o: ['La solución es $x=0$, $y=0$', 'Hay exactamente dos soluciones', 'Hay que cambiar de unidades', 'Las rectas son paralelas: no hay solución o hay infinitas'], ok: 3, si: 'Las dos ecuaciones dan la misma dirección. O se contradicen o repiten la misma información.', no: 'El determinante no da el valor de la solución. Dice si las dos ecuaciones aportan información independiente.' },
  ],
  explica: { q: 'Explica cómo se despeja una variable en una fórmula y por qué dividir entre cero está prohibido. Usa la imagen de la balanza.', claves: ['Una igualdad es una balanza: a los dos lados se les hace lo mismo.', 'Para despejar se deshacen las operaciones en orden contrario, con la operación inversa de cada una.', 'Dividir entre cero no tiene inversa: cualquier número por cero da cero, así que se pierde la información.', 'Al final se sustituye el resultado en la fórmula original para comprobarlo.'] },
  uso: String.raw`
Cada vez que eliges un componente estás despejando. La resistencia de un LED sale de $R=(V-V_f)/I$. El diámetro de un eje sale de una raíz cúbica. La relación de una caja reductora sale de comparar dos potencias.
- **Robots:** la cinemática inversa de un brazo de dos eslabones es un sistema de dos ecuaciones que termina en un discriminante. Si es negativo, el punto está fuera de alcance.
- **Taller:** con el método de las razones escalas una prueba. Si una pieza de 3 mm aguanta 50 N a flexión, una de 6 mm aguanta cuatro veces más.
- **Código:** comprueba siempre el denominador antes de dividir. Un cero en un microcontrolador puede bloquear el control de un motor.`,
  ref: [['stewart', 'Capítulos de repaso y apéndices de álgebra'], ['chapra', 'Error de redondeo al resolver la ecuación cuadrática']],
};
function fmtg(v) { return String(Number(v.toFixed(2))).replace('.', ','); }
