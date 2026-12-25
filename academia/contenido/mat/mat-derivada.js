const R = String.raw;
export default {
idea: R`
El velocímetro de un auto no espera a que termines el viaje para decirte la velocidad: te la da en ese instante. ¿Cómo puede medir un cambio en un momento que no dura nada?

El truco es mirar un intervalo cada vez más corto. La distancia se hace pequeña, el tiempo también, pero **su división se acerca a un número fijo**. Ese número es la derivada: el ritmo de cambio de este instante.`,
teoria: R`
## El límite que define la derivada
$$ f'(x)=\lim_{h\to0}\frac{f(x+h)-f(x)}{h} $$ # Pendiente de la recta que pasa por dos puntos de la curva, cuando el segundo se acerca al primero.
Geométricamente es la pendiente de la recta tangente. Sus unidades son las de $f$ entre las de $x$: la derivada de una posición (m) respecto al tiempo (s) está en m/s.
!val Exige que la curva sea continua y sin esquinas en ese punto. Un interruptor ideal no tiene derivada en el instante en que conmuta.

## De la definición a las reglas
Con $f=x^2$: $\frac{(x+h)^2-x^2}{h}=2x+h\to2x$. El mismo desarrollo del binomio da la regla de la potencia:
$$ \frac{d}{dx}x^n=nx^{n-1} $$ # Solo sobrevive el término con una h; los demás tienen h² o más y desaparecen.
Para el seno se usa la fórmula de la suma y $\sin h/h\to1$ (en radianes), y queda $\frac{d}{dx}\sin x=\cos x$. La exponencial es la función que coincide con su propio ritmo de cambio: $\frac{d}{dx}e^{x}=e^{x}$.

## Producto, cociente y cadena
$$ (uv)'=u'v+uv',\qquad \left(\frac uv\right)'=\frac{u'v-uv'}{v^2},\qquad \frac{dy}{dx}=\frac{dy}{du}\frac{du}{dx} $$ # La primera: cómo crece el área de un rectángulo cuando crecen sus dos lados. La última: ritmos encadenados, como un tren de engranajes.
La regla de la cadena es la más importante en robótica: la velocidad de la punta es la derivada respecto a los ángulos por la velocidad de los motores.

## Aproximación lineal
Cerca de un punto, toda curva suave se confunde con su tangente:
$$ f(x+\Delta x)\approx f(x)+f'(x)\,\Delta x $$ # Es la definición de derivada sin tomar el límite. El error es del orden de Δx².
Con esta idea se linealiza un péndulo, se propaga la incertidumbre de una medida y se resuelven ecuaciones con el método de Newton. El siguiente término, $\frac12f''\Delta x^2$, mide cuánto se equivoca.

## Máximos y mínimos
En un máximo o un mínimo interior la tangente es horizontal: $f'(x)=0$. La segunda derivada decide cuál es: $f''<0$ es una cima y $f''>0$ un valle.
!ojo Compara siempre con los extremos del intervalo. El óptimo de un diseño suele estar en un límite (el espesor mínimo que puede imprimir la máquina), donde la derivada no es cero.

## Derivar datos medidos
En un microcontrolador se usa la diferencia $\frac{x_k-x_{k-1}}{T}$. Si la medida trae un ruido $\pm e$, la velocidad trae hasta $\pm2e/T$: **muestrear más rápido aumenta el ruido de la derivada**. Por eso la acción derivativa de un controlador siempre lleva filtro.`,
form: [[R`f'(x)=\lim_{h\to0}\dfrac{f(x+h)-f(x)}{h}`, 'Definición'], [R`\dfrac{dy}{dx}=\dfrac{dy}{du}\dfrac{du}{dx}`, 'Regla de la cadena'], [R`f(x+\Delta x)\approx f(x)+f'(x)\Delta x`, 'Aproximación lineal'], [R`(uv)'=u'v+uv'`, 'Producto']],
ejemplo: { t: 'La velocidad a la que un motor entrega más potencia', d: { V: 12, k: 0.04, R: 1.2 }, c: ({ V, k, R }) => { const w0 = V / k, Ts = (k * V) / R; return { w0, Ts, w: w0 / 2, P: (Ts * w0) / 4, n: (w0 / 2) * 9.5493, ef: 50 }; }, x: R`
**Datos.** Un motor DC con $V={{V}}$ V, constante $k={{k}}$ V·s/rad y resistencia $R={{R}}$ Ω. Su par cae con la velocidad: $T=\dfrac{k}{R}(V-k\omega)$.
**Incógnita.** La velocidad de máxima potencia mecánica.

**Análisis.** La potencia es $P=T\omega=\dfrac kR(V\omega-k\omega^2)$. En los extremos vale cero (parado no hay velocidad; en vacío no hay par), así que el máximo está en medio, donde $P'=0$.
$$ \frac{dP}{d\omega}=\frac kR(V-2k\omega)=0\;\Rightarrow\;\omega^*=\frac{V}{2k} $$ # P'' = −2k²/R es negativa: es un máximo.
**Sustitución.** $\omega^*={{V}}/(2\times{{k}})={{w:0}}$ rad/s = {{n:0}} rpm, la mitad de la velocidad en vacío ({{w0:0}} rad/s).
**Resultado.** $P_{max}=\dfrac{V^2}{4R}={{P:1}}$ W.
**Interpretación.** En ese punto la mitad de la energía se vuelve calor: la eficiencia es de {{ef}} %. La máxima potencia no es el punto donde conviene trabajar todo el día.` },
lab: ['funcion', { f: 'cub', a: 1.5, h: 1.5 }, ['Reduce $h$ poco a poco. La recta secante gira y se acerca a la tangente. Anota la pendiente con $h=1$, $0{,}1$ y $0{,}01$.', 'Busca los dos puntos donde la tangente es horizontal. ¿Cuál es cima y cuál es valle?', 'Elige el valor absoluto y pon el punto en cero. Acércate por los dos lados: ¿a qué pendiente tiende?']],
ej: [
{ n: 1, g: (r) => ({ a: r.e(1, 5), b: r.e(2, 9), c: r.e(1, 9), t: r.e(1, 4, 0.5) }), x: 'La posición de un carro es $x={{a}}t^3-{{b}}t^2+{{c}}$ (metros, segundos). ¿Qué velocidad y aceleración tiene en $t={{t}}$ s?', p: [['v', '$v$', 'm/s'], ['ac', '$a$', 'm/s²']], piso: { v: 0.02, ac: 0.02 }, s: ({ a, b, t }) => ({ v: 3 * a * t * t - 2 * b * t, ac: 6 * a * t - 2 * b }), h: ['La velocidad es la primera derivada y la aceleración la segunda.', 'La constante no cambia, así que su derivada es cero.'], y: R`$v=3\cdot{{a}}\,t^2-2\cdot{{b}}\,t={{v:2}}$ m/s. $a=6\cdot{{a}}\,t-2\cdot{{b}}={{ac:2}}$ m/s².`, m: [[({ a, b, c, t }) => ({ v: 3 * a * t * t - 2 * b * t + c }), 'La constante desaparece al derivar: no afecta la velocidad.']] },
{ n: 2, g: (r) => ({ L: r.e(200, 500, 10), q: r.e(20, 70, 5), n: r.e(5, 40, 5) }), x: 'Un brazo de {{L}} mm gira a {{n}} rpm. Su altura es $y=L\\sin\\theta$. ¿A qué velocidad sube la punta cuando $\\theta={{q}}^\\circ$?', p: [['v', '$\\dot y$', 'mm/s']], s: ({ L, q, n }) => ({ v: L * Math.cos(q / 57.29578) * ((n * Math.PI) / 30) }), h: ['Regla de la cadena: $\\dot y=\\frac{dy}{d\\theta}\\dot\\theta$.', 'La velocidad angular debe ir en rad/s.'], y: R`$\dot y=L\cos\theta\,\dot\theta$, con $\dot\theta={{n}}\pi/30$ rad/s. Resulta {{v:1}} mm/s. Arriba del todo ($90^\circ$) sería cero.`, m: [[({ L, q, n }) => ({ v: L * Math.sin(q / 57.29578) * ((n * Math.PI) / 30) }), 'La derivada del seno es el coseno.'], [({ L, q, n }) => ({ v: L * Math.cos(q / 57.29578) * n }), 'La velocidad angular está en rpm: pásala a rad/s.']] },
{ n: 3, g: (r) => ({ V: r.e(200, 1000, 50) }), x: 'Vas a hacer un depósito cilíndrico **sin tapa** de {{V}} cm³. ¿Qué radio usa menos material?', p: [['r', '$r$', 'cm'], ['h', '$h$', 'cm']], s: ({ V }) => ({ r: Math.cbrt(V / Math.PI), h: Math.cbrt(V / Math.PI) }), h: ['Área: base más pared, $A=\\pi r^2+2\\pi rh$. Elimina $h$ con el volumen.', 'Deriva $A(r)=\\pi r^2+2V/r$ e iguala a cero.'], y: R`$A'=2\pi r-2V/r^2=0$ da $r=\sqrt[3]{V/\pi}={{r:2}}$ cm. Sustituyendo, $h=V/(\pi r^2)={{h:2}}$ cm: el óptimo tiene altura igual al radio.`, m: [[({ V }) => ({ r: Math.cbrt(V / (2 * Math.PI)) }), 'Ese es el óptimo con tapa y fondo. Aquí solo hay una base.']] },
],
falla: { t: 'una velocidad que tiembla más cuanto mejor es el procesador', x: 'Un robot mide su posición con un sensor que tiene ruido de ±0,5 mm. Con lectura cada 50 ms la velocidad calculada era aceptable. Alguien subió la frecuencia a una lectura cada 1 ms y ahora la velocidad salta ±1000 mm/s.', q: '¿Cuál es la explicación?', l: ['El procesador nuevo tiene un error de cálculo', 'El ruido del sensor aumentó con la temperatura', 'La diferencia de ruido se divide entre un tiempo 50 veces menor', 'El robot vibra de verdad a esa velocidad'], ok: 2, si: 'El ruido de la resta es de hasta 1 mm. Entre 50 ms son 20 mm/s; entre 1 ms son 1000 mm/s. Se arregla filtrando o derivando sobre una ventana más larga.', no: ['La cuenta es exacta; lo malo es lo que se divide.', 'El ruido de posición sigue siendo de ±0,5 mm.', '', 'Una velocidad real de 1 m/s se notaría a simple vista.'] },
preg: [
{ q: 'La derivada de la posición respecto al tiempo vale cero en un instante. ¿Qué es seguro?', o: ['El objeto está en el origen', 'La aceleración también vale cero', 'El objeto no volverá a moverse', 'En ese instante la velocidad es nula, aunque puede estar acelerando'], ok: 3, si: 'Una pelota en el punto más alto tiene velocidad cero y aceleración de 9,8 m/s² hacia abajo.', no: 'La derivada habla del cambio en ese instante. No dice dónde está el objeto ni qué hará después.' },
{ q: '¿Qué dice la regla de la cadena en un tren de engranajes?', o: ['Que las velocidades se suman', 'Que la relación total es el producto de las relaciones', 'Que solo cuenta el último engranaje', 'Que la relación total es el promedio'], ok: 1, si: 'Si B gira 3 veces por cada vuelta de A, y C 2 veces por cada vuelta de B, C gira 6 por cada vuelta de A.', no: 'Los ritmos encadenados se multiplican: $\\frac{dC}{dA}=\\frac{dC}{dB}\\frac{dB}{dA}$.' },
{ q: 'Para un ángulo de 5°, usar $\\sin\\theta\\approx\\theta$ da un error de 0,13 %. ¿Qué error esperas a 10°?', o: ['Alrededor de 0,26 %', 'Alrededor de 0,5 %', 'Alrededor de 0,13 %', 'Alrededor de 1,3 %'], ok: 1, si: 'El error relativo va con $\\theta^2/6$: al duplicar el ángulo se multiplica por cuatro.', no: 'El primer término que se desprecia es $\\theta^3/6$. Comparado con θ, crece con el cuadrado.' },
],
explica: { q: 'Explica qué mide una derivada con el ejemplo del velocímetro, y por qué no basta con dividir la distancia total entre el tiempo total.', claves: ['La división total da un promedio y esconde lo que pasó en cada momento.', 'Se mira un intervalo cada vez más corto y el cociente se acerca a un valor fijo.', 'Ese valor es el ritmo de cambio en el instante, la pendiente de la curva.', 'Si es cero, en ese instante no cambia, aunque pueda estar en un máximo o un mínimo.'] },
uso: R`
- **Movimiento:** posición, velocidad, aceleración y sacudida son derivadas sucesivas.
- **Control PID:** el término D es una derivada, y por eso lleva filtro.
- **Diseño:** casi todo óptimo (sección, relación de reducción, punto de trabajo) sale de igualar una derivada a cero y revisar los límites.
- **Electrónica:** $i=C\,dv/dt$ y $v=L\,di/dt$: un cambio brusco de corriente en una bobina genera un pico de voltaje.`,
ref: [['stewart', 'Límites, derivadas, regla de la cadena y optimización'], ['chapra', 'Diferenciación numérica y ruido']],
};
