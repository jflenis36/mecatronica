const R = String.raw;
export default {
idea: R`
Antes de preguntar por qué se mueve algo, hay que saber decir **cómo** se mueve. La cinemática es esa descripción: dónde está, qué tan rápido va y qué tan rápido cambia su rapidez, sin mencionar ni una fuerza.

Es como leer la caja negra de un viaje. Con una sola de las tres curvas y un punto de partida se reconstruyen las otras dos.`,
teoria: R`
## Posición, velocidad y aceleración
$$ \mathbf v=\frac{d\mathbf r}{dt},\qquad\mathbf a=\frac{d\mathbf v}{dt},\qquad\mathbf r(t)=\mathbf r_0+\int_0^t\mathbf v\,dt $$ # Derivar baja un escalón; integrar lo sube y pide un dato inicial.
La velocidad siempre es tangente a la trayectoria. La aceleración **no** tiene por qué serlo.
!ojo Desplazamiento y distancia recorrida no son lo mismo. Un carro que va y vuelve tiene desplazamiento cero y batería gastada.

## Aceleración constante
Integrando dos veces una $a$ fija:
$$ v=v_0+at,\qquad x=x_0+v_0t+\tfrac12at^2,\qquad v^2=v_0^2+2a\,\Delta x $$ # La tercera sale de eliminar t entre las dos primeras.
Se lee mejor en el gráfico $v$–$t$: la pendiente es la aceleración y el área es la distancia. La mayoría de los movimientos de máquina son un **trapecio** en ese gráfico: acelerar, mantener, frenar.
!val Solo con aceleración constante. Con aire, o con un motor cuyo par cae con la velocidad, hay que integrar.

## Proyectiles: dos movimientos a la vez
Horizontal y vertical son independientes. En $x$ no hay aceleración; en $y$ está la gravedad:
$$ x=v_0\cos\theta\,t,\qquad y=y_0+v_0\sin\theta\,t-\tfrac12gt^2 $$ # Al eliminar t queda una parábola.
En terreno plano, $R=\frac{v_0^2\sin2\theta}{g}$: máximo a 45°, y dos ángulos complementarios dan el mismo alcance.

## Movimiento circular
Con $\mathbf r=r(\cos\omega t,\sin\omega t)$, al derivar dos veces:
$$ v=\omega r,\qquad a_n=\omega^2r=\frac{v^2}{r} $$ # La segunda derivada da −ω²r: apunta al centro.
Aunque la rapidez sea constante **hay aceleración**, porque la dirección cambia. Si además cambia la rapidez, se agrega $a_t=\alpha r$, perpendicular a la anterior: $a=\sqrt{a_n^2+a_t^2}$.

## Movimiento relativo
$$ \mathbf v_{A}=\mathbf v_{B}+\mathbf v_{A/B} $$ # Derivada de r_A = r_B + r_{A/B}, si el marco no gira.
Un objeto en una banda, visto por un robot que se mueve, tiene la velocidad de la banda menos la del robot. Si el marco **gira** a $\boldsymbol\omega$ aparecen dos términos más: $\boldsymbol\omega\times\mathbf r$ en la velocidad, y en la aceleración el de Coriolis, $2\boldsymbol\omega\times\mathbf v_{rel}$. Un brazo que gira mientras se extiende siente este último de verdad.

## Sacudida
La derivada de la aceleración, $j=da/dt$, mide los tirones. Un arranque con aceleración instantánea tiene sacudida infinita y hace vibrar la estructura. Por eso los perfiles finos redondean las esquinas.`,
form: [[R`x=x_0+v_0t+\frac12at^2`, 'Aceleración constante'], [R`v^2=v_0^2+2a\Delta x`, 'Sin el tiempo'], [R`a_n=v^2/r=\omega^2r`, 'Aceleración centrípeta'], [R`\mathbf v_A=\mathbf v_B+\mathbf v_{A/B}`, 'Velocidad relativa']],
ejemplo: { t: 'Un robot que debe recorrer 2 m lo antes posible', d: { D: 2, v: 0.8, a: 1.5 }, c: ({ D, v, a }) => { const ta = v / a, da = (v * v) / (2 * a), tc = (D - 2 * da) / v; return { ta, da, dc: D - 2 * da, tc, T: 2 * ta + tc, vm: D / (2 * ta + tc), Dm: (v * v) / a }; }, x: R`
**Datos.** Distancia {{D}} m, velocidad máxima {{v}} m/s, aceleración y frenado de {{a}} m/s².
**Incógnita.** El tiempo total.

**Análisis.** Perfil trapezoidal: acelera, mantiene y frena. Los dos extremos son iguales.
**Rampas.** $t_a=v/a={{ta:3}}$ s y $d_a=\dfrac{v^2}{2a}={{da:3}}$ m cada una.
**Tramo constante.** Quedan {{dc:3}} m a {{v}} m/s: {{tc:3}} s.
**Resultado.** $T=2t_a+t_c={{T:3}}$ s.
**Interpretación.** La velocidad media es {{vm:2}} m/s, bastante menor que la máxima. Y si la distancia fuera menor que $v^2/a={{Dm:2}}$ m, nunca alcanzaría la velocidad máxima: el perfil sería un triángulo.` },
lab: ['proyectil', { v: 14, a: 35, y0: 0, b: 0 }, ['Anota el alcance con 35° y prueba con 55°. ¿Por qué coinciden?', 'Sube la altura de salida a 4 m. El ángulo de máximo alcance ya no es 45°: búscalo.', 'Activa la resistencia del aire: la trayectoria deja de ser simétrica. ¿Qué lado cae más empinado?']],
ej: [
{ n: 1, g: (r) => ({ v: r.e(0.4, 2, 0.1), d: r.e(0.1, 0.8, 0.05) }), x: 'Un robot va a {{v}} m/s y debe detenerse en {{d:2}} m. ¿Qué desaceleración constante necesita y cuánto tarda?', p: [['a', 'Desaceleración', 'm/s²'], ['t', 'Tiempo', 's']], s: ({ v, d }) => ({ a: (v * v) / (2 * d), t: (2 * d) / v }), h: ['Usa la ecuación sin tiempo con velocidad final cero.'], y: R`$a=\frac{v^2}{2d}={{a:3}}$ m/s² y $t=v/a={{t:3}}$ s.`, m: [[({ v, d }) => ({ t: d / v }), 'Eso sería sin frenar. La velocidad media durante el frenado es la mitad.']] },
{ n: 2, g: (r) => ({ L: r.e(300, 800, 50), n: r.e(10, 60, 5), al: r.e(2, 15) }), x: 'La punta de un brazo de {{L}} mm gira a {{n}} rpm y en ese instante acelera a {{al}} rad/s². Halla la magnitud de su aceleración.', p: [['a', '$a$', 'm/s²']], s: ({ L, n, al }) => { const r = L / 1000, w = (n * Math.PI) / 30; return { a: Math.hypot(w * w * r, al * r), an: w * w * r, at: al * r }; }, h: ['Hay dos componentes perpendiculares: $\\omega^2r$ y $\\alpha r$.'], y: R`$a_n=\omega^2r={{an:3}}$ y $a_t=\alpha r={{at:3}}$ m/s². En total $\sqrt{a_n^2+a_t^2}={{a:3}}$ m/s².`, m: [[({ L, al }) => ({ a: (al * L) / 1000 }), 'Falta la aceleración centrípeta: existe aunque la velocidad angular no cambie.'], [(d, s) => ({ a: s.an + s.at }), 'Son perpendiculares: se combinan con Pitágoras.']] },
{ n: 3, g: (r) => ({ b: r.e(0.1, 0.5, 0.05), d: r.e(0.3, 1.2, 0.1), y: r.e(0.2, 0.6, 0.05), v: r.e(0.6, 1.5, 0.1) }), x: 'Una pieza viaja por una banda a {{b:2}} m/s. En $t=0$ está a {{d}} m de distancia a lo largo de la banda, **delante** de un robot y alejándose. La pinza parte del borde, a {{y:2}} m en dirección perpendicular a la banda, y se mueve en línea recta a {{v}} m/s. ¿Cuándo la alcanza?', p: [['t', 'Tiempo', 's']], s: ({ b, d, y, v }) => { const A = v * v - b * b, B = -2 * d * b, C = -(d * d + y * y); return { t: (-B + Math.sqrt(B * B - 4 * A * C)) / (2 * A), A, B: -B, C: -C }; }, h: ['En el encuentro, la distancia recorrida por la pinza es la hipotenusa: $(vt)^2=(d+bt)^2+y^2$.', 'Resulta una cuadrática en $t$. Elige la raíz positiva.'], y: R`$(v^2-b^2)t^2-2db\,t-(d^2+y^2)=0$, es decir $ {{A:4}}t^2-{{B:4}}t-{{C:4}}=0$. La raíz positiva es {{t:3}} s.`.replace('es decir $', 'es decir $\\,'), m: [[({ d, y, v }) => ({ t: Math.hypot(d, y) / v }), 'Apuntaste a donde estaba la pieza. Mientras vas, ella sigue avanzando.']] },
],
falla: { t: 'una aceleración que marca el sensor «sin moverse más rápido»', x: 'Un robot da vueltas a velocidad constante en un círculo. El acelerómetro marca 2,5 m/s² de lado. El programador cree que el sensor está mal, porque la velocidad no cambia.', q: '¿Quién tiene razón?', l: ['El programador: sin cambio de rapidez no hay aceleración', 'El sensor: la dirección de la velocidad cambia, y eso también es aceleración', 'Ninguno: es la gravedad', 'El sensor mide la velocidad y no la aceleración'], ok: 1, si: 'La velocidad es un vector. A 1 m/s en un círculo de 0,4 m la aceleración hacia el centro es $v^2/r=2{,}5$ m/s².', no: ['La velocidad cambia de dirección aunque no de tamaño.', '', 'La gravedad apunta hacia abajo, no de lado.', 'Un acelerómetro no puede medir velocidad.'] },
preg: [
{ q: 'En un gráfico velocidad–tiempo, ¿qué representa el área bajo la curva?', o: ['La aceleración', 'El desplazamiento', 'La fuerza', 'El tiempo total'], ok: 1, si: 'Metros por segundo por segundos dan metros.', no: 'La aceleración es la pendiente de esa curva, no su área.' },
{ q: 'Dos proyectiles salen con la misma rapidez a 30° y a 60° en terreno plano sin aire. ¿Qué tienen en común?', o: ['La altura máxima', 'El tiempo de vuelo', 'El alcance', 'La velocidad horizontal'], ok: 2, si: '$\\sin60^\\circ=\\sin120^\\circ$. El de 60° sube más y tarda más, pero cae en el mismo sitio.', no: 'El de 60° sube más alto y vuela más tiempo; solo el alcance coincide.' },
{ q: 'Duplicas la velocidad de un robot sin cambiar su frenado. ¿Qué pasa con la distancia de parada?', o: ['Se duplica', 'Se multiplica por cuatro', 'No cambia', 'Aumenta en la raíz de dos'], ok: 1, si: '$d=v^2/2a$. Es la razón por la que la velocidad cerca de personas se limita tanto.', no: 'Va el doble de rápido y además frena durante el doble de tiempo.' },
],
explica: { q: 'Explica por qué algo que gira a velocidad constante está acelerando, y qué pasaría si esa aceleración desapareciera.', claves: ['La velocidad incluye la dirección, y la dirección cambia todo el tiempo.', 'La aceleración apunta hacia el centro del círculo.', 'Crece con el cuadrado de la rapidez y baja si el círculo es más grande.', 'Si desapareciera, el objeto seguiría en línea recta, tangente al círculo.'] },
uso: R`
- **Máquinas CNC e impresoras:** cada movimiento es un trapecio o una curva suave en $v$–$t$.
- **Seguimiento de bandas:** se apunta a donde estará la pieza, no a donde está.
- **Drones y autos:** la aceleración lateral $v^2/r$ limita qué tan cerrada puede ser una curva.`,
ref: [['serway', 'Movimiento en una y dos dimensiones'], ['hibbelerdin', 'Cinemática de partículas y movimiento relativo']],
};
