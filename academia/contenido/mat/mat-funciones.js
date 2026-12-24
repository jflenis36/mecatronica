import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Una función es una regla que, para cada entrada, da **una sola** salida. Un termostato, un motor y un sensor son funciones: les das algo y responden siempre igual. Dibujar esa regla convierte un comportamiento en una forma, y las formas se leen de un vistazo.

La geometría analítica hace el camino contrario: toma una forma (una recta, un círculo, una elipse) y la convierte en una ecuación que una máquina puede calcular.`,
teoria: R`
## Dominio, rango y unidad
Una función $f$ asigna a cada $x$ de su **dominio** un único valor $f(x)$ de su **rango**. En ingeniería el dominio casi nunca es toda la recta: un sensor de distancia que trabaja de 2 a 400 cm no dice nada útil fuera de ahí, aunque la fórmula dé un número.
!val Antes de usar una fórmula experimental, escribe el intervalo en el que se midió. Fuera de él estás extrapolando.

## La recta: pendiente y corte
La función más útil es la que cambia siempre al mismo ritmo.
$$ y = m x + b,\qquad m=\frac{y_2-y_1}{x_2-x_1} $$ # La pendiente es el cambio de y por cada unidad de x. No depende de los dos puntos elegidos: eso define una recta.
|$m$|pendiente (sensibilidad, en un sensor)|unidad de y / unidad de x|
|$b$|corte con el eje (error de cero, en un sensor)|unidad de y|
Dos rectas son paralelas si $m_1=m_2$ y perpendiculares si $m_1m_2=-1$. Lo segundo sale de girar 90° un avance $(1, m)$: queda $(-m, 1)$, cuya pendiente es $-1/m$.

## Transformar una gráfica
Con cuatro perillas se obtiene una familia entera a partir de una sola curva:
$$ y = A\,f\!\left(\frac{x-h}{s}\right)+k $$ # A estira en vertical, s en horizontal, h desplaza a la derecha y k hacia arriba.
Restar $h$ mueve la curva hacia la **derecha** porque ahora hace falta una $x$ más grande para lograr el mismo argumento. Así se describe una señal retrasada: $f(t-t_0)$.

## Exponencial y logaritmo
Cuando algo cambia en proporción a lo que ya hay (la carga de un capacitor, el enfriamiento de un motor), aparece la exponencial $y=Ce^{x/\tau}$. El logaritmo la deshace:
$$ y=e^{x}\iff x=\ln y,\qquad \ln(ab)=\ln a+\ln b,\qquad \ln a^{n}=n\ln a $$ # El logaritmo convierte productos en sumas porque los exponentes se suman al multiplicar.
Por eso un papel semilogarítmico vuelve recta una exponencial y uno log-log vuelve recta una potencia $y=Cx^n$: $\log y=\log C+n\log x$. La pendiente **es** el exponente. Es la forma clásica de descubrir una ley a partir de datos.

## Función inversa y composición
La inversa responde la pregunta al revés: dado el voltaje, ¿qué distancia era? Existe solo si la función nunca repite un valor (es monótona). Un sensor cuya curva sube y luego baja da dos distancias posibles para la misma lectura. Componer funciones es encadenar bloques, como sensor, amplificador y conversor: $g(f(x))$.

## Curvas que son ecuaciones
La distancia entre dos puntos es el teorema de Pitágoras, y de ella salen las cónicas:
$$ (x-a)^2+(y-b)^2=r^2,\qquad \frac{x^2}{p^2}+\frac{y^2}{q^2}=1 $$ # Círculo: puntos a distancia r del centro. Elipse: un círculo estirado con factores p y q.
Una curva también puede darse con un parámetro, $x(t),y(t)$: así se le ordena una ruta a un robot, porque cada instante tiene su punto.`,
form: [[R`y=mx+b`, 'Recta'], [R`m=\dfrac{y_2-y_1}{x_2-x_1}`, 'Pendiente'], [R`(x-a)^2+(y-b)^2=r^2`, 'Círculo'], [R`\log y=\log C+n\log x`, 'Ley de potencia en escala log-log']],
ejemplo: { t: 'Calibrar un sensor con dos puntos', d: { d1: 10, v1: 0.62, d2: 50, v2: 2.94, v: 1.8 }, c: ({ d1, v1, d2, v2, v }) => { const m = (v2 - v1) / (d2 - d1), b = v1 - m * d1; return { m, b, dx: (v - b) / m, ls: 0.005 / m }; }, x: R`
**Datos.** A {{d1}} mm un sensor lineal da {{v1:2}} V; a {{d2}} mm da {{v2:2}} V. Ahora marca {{v:2}} V.
**Incógnita.** La distancia actual.

**Análisis.** Si es lineal, $V=m\,d+b$. Con dos puntos se hallan $m$ y $b$, y luego se usa la función **inversa**.
$$ m=\frac{ {{v2:2}}-{{v1:2}} }{ {{d2}}-{{d1}} }={{m:4}}\ \text{V/mm},\qquad b={{v1:2}}-{{m:4}}\times{{d1}}={{b:3}}\ \text{V} $$
**Cálculo.** $d=\dfrac{V-b}{m}=\dfrac{ {{v:2}}-{{b:3}} }{ {{m:4}} }={{dx:1}}$ mm.
**Interpretación.** El corte $b$ no es cero: el sensor da {{b:3}} V sin objeto. Ignorarlo sería un error fijo en todas las lecturas. Además, un conversor que distingue 5 mV separa distancias de {{ls:2}} mm.` },
lab: ['funcion', { f: 'exp', a: 1, h: 1 }, ['Elige la exponencial y mueve el punto: donde la curva es más alta, también es más empinada. Esa proporción es su firma.', 'Cambia a la cuadrática. ¿Tiene inversa en todo su dominio? Busca dos puntos distintos con la misma altura.', 'Con el valor absoluto, observa la esquina: la función existe ahí, pero su pendiente cambia de golpe.']],
ej: [
{ n: 1, g: (r) => ({ x1: r.e(5, 20, 5), y1: r.e(0.4, 1, 0.1), dx: r.e(20, 60, 10), dy: r.e(1, 3, 0.2) }), x: d => `Un sensor lineal da ${f(d.y1)} V a ${d.x1} mm y ${f(d.y1 + d.dy)} V a ${d.x1 + d.dx} mm. Halla su sensibilidad y su voltaje en cero.`, p: [['m', '$m$', 'V/mm'], ['b', '$b$', 'V', 0.03]], piso: { b: 0.01 }, s: ({ x1, y1, dx, dy }) => ({ m: dy / dx, b: y1 - (dy / dx) * x1 }), h: ['La sensibilidad es la pendiente entre los dos puntos.', 'Despeja $b=V_1-m\\,d_1$.'], y: 'La pendiente es ${{dy:2}}/{{dx}}={{m:4}}$ V/mm. El corte es ${{y1:2}}-{{m:4}}\\times{{x1}}={{b:3}}$ V.', m: [[({ dx, dy, x1, y1 }) => ({ m: dx / dy }), 'Invertiste la división: la sensibilidad es voltaje por milímetro.']] },
{ n: 2, g: (r) => ({ n: r.de([0.5, 1.5, 2, 3]), C: r.e(1.5, 6, 0.5), a: r.e(2, 5), k: r.e(2, 4) }), x: d => `En un ensayo, $y=${f(d.C * d.a ** d.n, 3)}$ cuando $x=${d.a}$, e $y=${f(d.C * (d.a * d.k) ** d.n, 3)}$ cuando $x=${d.a * d.k}$. Si la ley es $y=Cx^n$, halla $n$ y $C$.`, p: [['n', '$n$', '', 0.02], ['C', '$C$', '', 0.03]], s: ({ n, C }) => ({ n, C }), h: ['Divide las dos ecuaciones: $C$ se cancela.', '$n=\\ln(y_2/y_1)/\\ln(x_2/x_1)$.'], y: 'Al dividir, $y_2/y_1=(x_2/x_1)^n$. Tomando logaritmos, $n=\\dfrac{\\ln(y_2/y_1)}{\\ln {{k}} }={{n:2}}$. Luego $C=y_1/x_1^{n}={{C:2}}$.', m: [[(d) => ({ C: d.C * d.a ** d.n }), 'Ese es $y_1$. Todavía tienes que dividirlo entre $x_1^n$.']] },
{ n: 3, g: (r) => ({ a: r.e(100, 200, 10), b: r.e(-80, 80, 10), r: r.e(150, 220, 10), h: r.e(20, 100, 10) }), x: 'El brazo de un robot barre un círculo de radio {{r}} mm con centro en $({{a}};{{b}})$ mm. Una banda recta pasa por $y={{b}}+{{h}}$. ¿Qué longitud de banda queda dentro de su alcance?', p: [['L', '$L$', 'mm']], s: ({ r, h }) => ({ L: 2 * Math.sqrt(r * r - h * h) }), h: ['Sustituye la altura de la banda en la ecuación del círculo.', 'Quedan dos valores de $x$; su diferencia es la cuerda.'], y: 'Con $y-b={{h}}$, $(x-a)^2={{r}}^2-{{h}}^2$. Las dos soluciones distan\n$$ L=2\\sqrt{ {{r}}^2-{{h}}^2 }={{L:1}}\\ \\text{mm} $$', m: [[(d, s) => ({ L: s.L / 2 }), 'Esa es la mitad de la cuerda: la banda entra y sale del círculo.'], [({ r, h }) => ({ L: 2 * (r - h) }), 'No se restan las distancias: se restan sus cuadrados.']] },
],
falla: { t: 'un sensor que «ve» un objeto lejano cuando está muy cerca', x: 'Un sensor infrarrojo de triangulación da 0,4 V a 80 cm y va subiendo hasta 3 V a 10 cm. Al acercar el objeto a 4 cm el robot frena tarde: el programa calcula 18 cm.', q: '¿Cuál es la causa más probable?', l: ['La batería está baja y reduce la pendiente', 'La curva no es monótona: por debajo de 10 cm el voltaje vuelve a bajar y la inversa deja de ser única', 'El conversor analógico tiene pocos bits', 'El objeto es más oscuro de lo normal'], ok: 1, si: 'Por debajo del mínimo de su dominio, la curva se dobla. Un mismo voltaje corresponde a dos distancias y el programa elige la equivocada. Se evita colocando el sensor retrasado o sumando otro que cubra lo cercano.', no: ['Una pendiente reducida movería todas las lecturas, no solo las cercanas.', '', 'Pocos bits darían saltos pequeños, no un error de 14 cm.', 'El color afecta algo la lectura, pero no de forma sistemática solo debajo de 10 cm.'] },
preg: [
{ q: 'La gráfica de $f(x-3)$ comparada con la de $f(x)$ está…', o: ['3 unidades a la izquierda', '3 unidades a la derecha', '3 unidades abajo', 'comprimida tres veces'], ok: 1, si: 'Para que el argumento valga lo mismo que antes, $x$ tiene que ser 3 unidades mayor.', no: 'El cambio está dentro del argumento, así que actúa en horizontal. Prueba con $x=3$: da $f(0)$.' },
{ q: 'En papel log-log unos datos forman una recta de pendiente $-2$. ¿Qué ley siguen?', o: ['$y=C-2x$', '$y=Ce^{-2x}$', '$y=C/x^2$', '$y=C\\log(x)/2$'], ok: 2, si: '$\\log y=\\log C-2\\log x$ equivale a $y=Cx^{-2}$. Así cae la luz con la distancia.', no: 'Una recta en log-log siempre es una potencia, y la pendiente es el exponente. Una exponencial sale recta en semilog.' },
{ q: '¿Qué condición permite invertir la curva de un sensor en todo su rango?', o: ['Que sea una recta', 'Que pase por el origen', 'Que siempre suba o siempre baje', 'Que su pendiente sea mayor que uno'], ok: 2, si: 'Si es monótona, cada lectura corresponde a una sola entrada. No hace falta que sea recta: se usa una tabla o una fórmula.', no: 'Una curva puede ser invertible sin ser recta ni pasar por el origen. Lo que importa es que no repita valores.' },
],
explica: { q: 'Explica qué significa la pendiente y el corte de la recta de calibración de un sensor, y qué error aparece si ignoras cada uno.', claves: ['La pendiente dice cuánto cambia la salida por cada unidad de entrada: es la sensibilidad.', 'El corte es la lectura cuando la entrada vale cero.', 'Ignorar el corte suma el mismo error a todas las medidas.', 'Equivocar la pendiente da un error que crece con la medida.'] },
uso: R`
- **Calibración:** casi todo sensor se usa a través de la inversa de su curva, con dos o más puntos medidos.
- **Hojas de datos:** muchas gráficas están en escala logarítmica. Leer una pendiente ahí es leer un exponente.
- **Robots:** una ruta se escribe como curva paramétrica $x(t),y(t)$. El tiempo es el parámetro que ordena los puntos.
- **Diagnóstico:** si unos datos deberían ser una recta y salen curvos, falta un efecto en tu modelo.`,
ref: [['stewart', 'Funciones y modelos; repaso de geometría analítica'], ['fraden', 'Función de transferencia y calibración de un sensor']],
};
