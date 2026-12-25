import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Imagina una rueda que gira con un punto pintado en el borde. Míralo de frente: sube y baja. Míralo desde arriba: va y viene. Esas dos sombras son el **seno** y el **coseno**.

La trigonometría traduce entre ángulos y distancias. Un motor entiende ángulos; el mundo está en milímetros. Todo brazo robótico, toda rueda y toda señal alterna viven de esa traducción.`,
teoria: R`
## Radianes: el ángulo como longitud
Un ángulo en radianes es la longitud del arco dividida entre el radio. No tiene unidad, y por eso las fórmulas quedan limpias.
$$ s = r\theta,\qquad v = r\omega,\qquad 180^\circ=\pi\ \text{rad} $$ # Por definición de radián. En grados aparecería un factor π/180 en cada fórmula.
!ojo Las funciones ¦sin()¦ y ¦cos()¦ de casi todo lenguaje esperan radianes. Pasarles grados es uno de los errores más frecuentes.

## Seno, coseno y tangente
En un círculo de radio 1, el punto que está a un ángulo $\theta$ tiene coordenadas $(\cos\theta,\sin\theta)$. Con un radio $r$ cualquiera, todo se multiplica por $r$:
$$ x=r\cos\theta,\qquad y=r\sin\theta,\qquad \tan\theta=\frac yx $$ # Triángulos semejantes: la razón entre lados no depende del tamaño.
Como el punto está sobre el círculo, Pitágoras da la identidad más útil: $\sin^2\theta+\cos^2\theta=1$.

## El ángulo a partir del punto: atan2
La operación inversa tiene una trampa. $\arctan(y/x)$ no distingue $(1,1)$ de $(-1,-1)$, porque los signos se cancelan en la división. La función ¦atan2(y, x)¦ mira los signos por separado y devuelve el ángulo correcto en todo el giro.
$$ \theta=\operatorname{atan2}(y, x)\in(-180^\circ,\,180^\circ] $$ # Además funciona cuando x = 0, donde la división no existe.

## Sumar ángulos
Girar $\alpha$ y luego $\beta$ es girar $\alpha+\beta$. Escribiendo cada giro con coordenadas se obtiene:
$$ \cos(\alpha+\beta)=\cos\alpha\cos\beta-\sin\alpha\sin\beta $$ # Coordenada x del punto a α, girada otro ángulo β.
$$ \sin(\alpha+\beta)=\sin\alpha\cos\beta+\cos\alpha\sin\beta $$ # Coordenada y de la misma operación.
De aquí salen casi todas las demás. Con $\alpha=\beta$ aparece $\sin2\alpha=2\sin\alpha\cos\alpha$, que explica por qué un proyectil llega más lejos a 45°.

## Triángulos que no son rectángulos
Baja una altura y aplica Pitágoras a los dos triángulos que quedan. Resulta la ley de cosenos, que generaliza a Pitágoras:
$$ c^2=a^2+b^2-2ab\cos C,\qquad \frac{a}{\sin A}=\frac{b}{\sin B}=\frac{c}{\sin C} $$ # Con C = 90° el coseno se anula y vuelve Pitágoras.
Es la herramienta de la cinemática inversa: conocidos los tres lados (dos eslabones y la distancia al objetivo), da el ángulo del codo.

## Senoides y ángulos pequeños
Una señal alterna es la sombra de un giro constante: $y=A\sin(2\pi f t+\phi)$, con amplitud $A$, frecuencia $f$ y fase $\phi$.
!aprox Para $\theta$ pequeño y en radianes, $\sin\theta\approx\theta$ y $\cos\theta\approx1-\theta^2/2$. A 10° el error del seno es de 0,5 %; a 30°, de 4,7 %.`,
form: [[R`s=r\theta`, 'Arco (θ en radianes)'], [R`c^2=a^2+b^2-2ab\cos C`, 'Ley de cosenos'], [R`\sin^2\theta+\cos^2\theta=1`, 'Identidad pitagórica'], [R`\cos(\alpha+\beta)=\cos\alpha\cos\beta-\sin\alpha\sin\beta`, 'Suma de ángulos']],
ejemplo: { t: 'El codo de un brazo de dos eslabones', d: { a: 300, b: 250, x: 380, y: 180 }, c: ({ a, b, x, y }) => { const d = Math.hypot(x, y), k = (a * a + b * b - d * d) / (2 * a * b); return { d, k, C: Math.acos(k) * 57.29578, q: 180 - Math.acos(k) * 57.29578, f: Math.atan2(y, x) * 57.29578 }; }, x: R`
**Datos.** Eslabones de {{a}} y {{b}} mm. La punta debe llegar a $({{x}};{{y}})$ mm medida desde el hombro.
**Incógnita.** El ángulo interior del codo y cuánto debe girar el motor del codo.

**Análisis.** Hombro, codo y punta forman un triángulo con los tres lados conocidos: se usa la ley de cosenos.
$$ d=\sqrt{ {{x}}^2+{{y}}^2 }={{d:1}}\ \text{mm} $$
$$ \cos C=\frac{ {{a}}^2+{{b}}^2-{{d:1}}^2 }{2\times{{a}}\times{{b}}}={{k:4}} $$
**Resultado.** $C={{C:1}}^\circ$. El motor del codo mide el giro desde el brazo estirado: $180^\circ-C={{q:1}}^\circ$.
**Interpretación.** La dirección al objetivo es atan2 = {{f:1}}°. Si $\cos C$ hubiera salido fuera de $[-1,1]$, el punto estaría fuera de alcance: no existe un triángulo con esos lados.` },
lab: ['vectores', { ver: 'suma', a: 30, u: 0, b: 120, v: 0 }, ['Deja las elevaciones en 0 para trabajar en un plano. Gira el vector A y observa que sus componentes son $A\\cos\\theta$ y $A\\sin\\theta$.', 'Lleva el ángulo a 150°. ¿Qué signo tiene cada componente? Comprueba que arctan(y/x) daría el cuadrante equivocado.', 'Pon A y B a 90° entre sí y verifica Pitágoras con la suma.']],
ej: [
{ n: 1, g: (r) => ({ D: r.e(50, 120, 5), n: r.e(60, 400, 20) }), x: 'Una rueda de {{D}} mm de diámetro gira a {{n}} rpm sin deslizar. ¿A qué velocidad avanza el robot?', p: [['v', '$v$', 'm/s']], s: ({ D, n }) => ({ v: (D / 2000) * ((n * 2 * Math.PI) / 60) }), h: ['Convierte rpm a rad/s: multiplica por $2\\pi/60$.', '$v=r\\omega$ con el radio en metros.'], y: '$\\omega={{n}}\\times2\\pi/60$ y $r={{D}}/2$ mm. El producto da $v={{v:3}}$ m/s.', m: [[(d, s) => ({ v: 2 * s.v }), 'Usaste el diámetro como radio.'], [({ D, n }) => ({ v: (D / 2000) * n }), 'Falta convertir las rpm a radianes por segundo.']] },
{ n: 2, g: (r) => ({ x: -r.e(50, 200, 10), y: r.e(40, 200, 10) * r.de([1, -1]) }), x: 'El objetivo está en $({{x}};{{y}})$ mm respecto a la base. ¿Qué ángulo debe tomar la base, entre −180° y 180°?', p: [['q', '$\\theta$', '°', 0.01]], s: ({ x, y }) => ({ q: (Math.atan2(y, x) * 180) / Math.PI }), h: ['Dibuja el punto: ¿en qué cuadrante está?', 'La calculadora con arctan(y/x) da un ángulo a la derecha. Súmale o réstale 180°.'], y: 'El punto está a la izquierda. $\\arctan(y/x)$ da el ángulo de la recta, pero no su sentido. Con atan2 resulta $\\theta={{q:1}}^\\circ$.', m: [[({ x, y }) => ({ q: (Math.atan(y / x) * 180) / Math.PI }), 'Ese ángulo apunta en sentido opuesto: la división borró los signos.']] },
{ n: 3, g: (r) => ({ a: r.e(200, 350, 10), b: r.e(150, 300, 10), k: r.e(0.55, 0.92, 0.01) }), x: d => `Un brazo tiene eslabones de ${d.a} y ${d.b} mm. El objetivo está a ${f((d.a + d.b) * d.k, 1)} mm del hombro. ¿Cuánto se dobla el codo desde la posición estirada, y qué ángulo forma el primer eslabón con la línea al objetivo?`, p: [['q', 'Codo', '°', 0.015], ['al', 'Desvío del hombro', '°', 0.02]], s: ({ a, b, k }) => { const d = (a + b) * k; return { q: 180 - (Math.acos((a * a + b * b - d * d) / (2 * a * b)) * 180) / Math.PI, al: (Math.acos((a * a + d * d - b * b) / (2 * a * d)) * 180) / Math.PI }; }, h: ['Aplica la ley de cosenos dos veces, una por cada ángulo buscado.', 'El lado opuesto al ángulo del hombro es el segundo eslabón.'], y: 'Ley de cosenos en el codo: el ángulo interior es $180^\\circ-{{q:1}}^\\circ$, así que el motor gira {{q:1}}°. En el hombro, el lado opuesto es {{b}} mm y resulta {{al:1}}°.', m: [[(d, s) => ({ q: 180 - s.q }), 'Ese es el ángulo interior. El motor mide desde el brazo estirado.']] },
],
falla: { t: 'un robot que gira para el lado contrario', x: 'Un robot debe mirar hacia un punto. Funciona si el punto está adelante, pero si está atrás apunta exactamente al lado opuesto. El código es:', q: '¿Qué línea tiene la falla?', cod: true, l: ['dx = xm - x;  dy = ym - y;', 'ang = atan(dy / dx);', 'giro = ang - rumbo;', 'gira(giro);'], ok: 1, si: 'La división $dy/dx$ pierde los signos, así que atrás y adelante dan el mismo ángulo. Con ¦atan2(dy, dx)¦ se arregla, y también se evita dividir entre cero.', no: ['El vector hacia el objetivo está bien calculado.', '', 'La resta es correcta, aunque después conviene envolver el resultado entre −180° y 180°.', 'Si fallara el motor, fallaría en todas las direcciones.'] },
preg: [
{ q: '¿Por qué $\\sin\\theta\\approx\\theta$ exige que θ esté en radianes?', o: ['Porque el seno solo existe en radianes', 'Porque en radianes el arco y la altura del punto casi coinciden cuando el ángulo es pequeño', 'Porque los grados no son una unidad del SI', 'Porque así el resultado sale en metros'], ok: 1, si: 'En un círculo de radio 1, θ es la longitud del arco y $\\sin\\theta$ la altura. Si el arco es corto, casi son la misma línea.', no: 'El seno acepta cualquier unidad de ángulo si se convierte. Lo especial del radián es que mide el arco.' },
{ q: 'En la ley de cosenos, ¿qué indica que $\\cos C$ salga 1,08 al calcular un brazo?', o: ['Que hay que cambiar a radianes', 'Que el codo está totalmente doblado', 'Que el objetivo está demasiado cerca y los eslabones no pueden formar ese triángulo', 'Que falta el signo del ángulo'], ok: 2, si: '$a^2+b^2-d^2>2ab$ equivale a $d<|a-b|$: el punto está dentro del hueco que el brazo no alcanza.', no: 'Un coseno mayor que 1 no corresponde a ningún ángulo real. Es información geométrica: el triángulo no existe.' },
{ q: 'Dos señales $\\sin(\\omega t)$ y $\\sin(\\omega t+180^\\circ)$ se suman. ¿Qué queda?', o: ['Una señal del doble de amplitud', 'Una señal del doble de frecuencia', 'Una constante distinta de cero', 'Cero en todo instante'], ok: 3, si: 'Una es siempre el opuesto de la otra. Así funcionan los audífonos que cancelan ruido.', no: 'Sustituye en la fórmula de suma: $\\cos180^\\circ=-1$ y $\\sin180^\\circ=0$.' },
],
explica: { q: 'Explica a alguien sin formación técnica qué son el seno y el coseno usando la rueda con un punto pintado, y para qué los necesita un robot.', claves: ['Son las sombras vertical y horizontal de un punto que gira.', 'Permiten pasar de un ángulo (lo que mueve el motor) a una posición en milímetros.', 'Para volver del punto al ángulo hay que mirar los signos de las dos coordenadas, no solo su división.', 'El tamaño de la rueda solo multiplica: las proporciones no cambian.'] },
uso: R`
- **Brazos:** la ley de cosenos resuelve el codo; atan2, la base.
- **Ruedas y encoders:** $s=r\theta$ convierte pulsos en distancia.
- **Fuerzas:** descomponer un cable inclinado es multiplicar por seno y coseno.
- **Señales:** fase y amplitud describen corriente alterna, vibraciones y sonido con el mismo lenguaje.`,
ref: [['stewart', 'Funciones trigonométricas y sus identidades'], ['craig', 'Solución geométrica de la cinemática inversa de dos eslabones']],
};
