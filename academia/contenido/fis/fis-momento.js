const R = String.raw;
export default {
idea: R`
¿Por qué un camión lento es más difícil de detener que una pelota rápida? Porque lo que se opone a detenerse no es solo la velocidad ni solo la masa, sino su producto. A eso se le llama **momento lineal**.

Y tiene una propiedad extraordinaria: cuando dos cuerpos chocan, aunque se doblen, suenen y se calienten, el momento total no cambia. Nunca.`,
teoria: R`
## Momento e impulso
$$ \mathbf p=m\mathbf v,\qquad\mathbf J=\int\mathbf F\,dt=\Delta\mathbf p $$ # La segunda ley en su forma original, F = dp/dt, integrada en el tiempo.
|$\mathbf p$|momento lineal|kg·m/s = N·s|
|$\mathbf J$|impulso: área de la curva fuerza–tiempo|N·s|
Para detener algo hay que darle un impulso fijo. Lo que puedes elegir es **cómo repartirlo**: mucho tiempo con poca fuerza (una espuma) o poco tiempo con mucha fuerza (una pared).
$$ F_{media}=\frac{m\,\Delta v}{\Delta t} $$ # El pico real suele ser entre 1,5 y 2 veces la media.

## Conservación
Si dos cuerpos solo se empujan entre sí, por la tercera ley sus impulsos son opuestos y se cancelan al sumar:
$$ m_1\mathbf v_1+m_2\mathbf v_2=m_1\mathbf v_1'+m_2\mathbf v_2' $$ # Vale en cada eje por separado, siempre que el impulso externo sea despreciable durante el choque.
!val El peso y la fricción son externas, pero un choque dura milisegundos: su impulso es mínimo frente al del contacto.

## Coeficiente de restitución
El momento no basta para hallar dos velocidades: falta decir cuánto rebota.
$$ e=\frac{v_2'-v_1'}{v_1-v_2} $$ # Velocidad de separación entre velocidad de acercamiento, en la dirección del contacto.
Con $e=1$ (elástico) se conserva también la energía cinética; con $e=0$ quedan pegados y se pierde lo máximo posible. Una bola de acero ronda 0,9 y una de plastilina, 0. Para dos masas:
$$ v_1'=\frac{m_1v_1+m_2v_2-m_2e(v_1-v_2)}{m_1+m_2} $$ # Se despeja del sistema de las dos ecuaciones.
Masas iguales y $e=1$: **intercambian velocidades**. Es el péndulo de Newton.

## ¿A dónde va la energía?
$$ \Delta K=-\tfrac12\frac{m_1m_2}{m_1+m_2}(1-e^2)(v_1-v_2)^2 $$ # Solo se pierde energía del movimiento relativo; la del centro de masa es intocable.
|$\mu=\frac{m_1m_2}{m_1+m_2}$|masa reducida|kg|

## Centro de masa
La velocidad del centro de masa $\mathbf v_{cm}=\sum m_i\mathbf v_i/\sum m_i$ no se altera por fuerzas internas. Un gato que cae puede girar su cuerpo, pero su centro de masa sigue una parábola perfecta.

## Masa que sale: propulsión
Un cohete o una hélice empuja echando masa hacia atrás: $F=\dot m\,v_{salida}$. En un dron, mover **mucho** aire despacio gasta menos energía que mover poco muy rápido. De ahí las hélices grandes y lentas.`,
form: [[R`\mathbf J=\int\mathbf F\,dt=\Delta(m\mathbf v)`, 'Impulso y momento'], [R`\sum m_i\mathbf v_i=\text{constante}`, 'Conservación'], [R`e=\frac{v_2'-v_1'}{v_1-v_2}`, 'Restitución'], [R`F=\dot m\,v_{salida}`, 'Empuje']],
ejemplo: { t: 'Fuerza de choque de un robot móvil contra una pared', d: { m: 25, v: 1.2, a: 4, b: 60 }, c: ({ m, v, a, b }) => { const p = m * v, K = (m * v * v) / 2; return { p, K, F1: K / (a / 1000), F2: K / (b / 1000), t1: ((2 * a) / 1000 / v) * 1000, t2: ((2 * b) / 1000 / v) * 1000, k: b / a }; }, x: R`
**Datos.** Robot de {{m}} kg a {{v}} m/s. El chasis se deforma {{a}} mm; con un parachoques de espuma, {{b}} mm.
**Incógnita.** La fuerza media en cada caso.

**Análisis.** Hay que eliminar $p={{p:1}}$ N·s y $K=\frac12mv^2={{K:1}}$ J. Si la fuerza es más o menos constante, $K=F\,d$.
**Sin espuma.** $F=\dfrac{ {{K:1}} }{0{,}00{{a}} }={{F1:0}}$ N durante {{t1:1}} ms.
**Con espuma.** $F={{F2:0}}$ N durante {{t2:0}} ms.
**Comprobación con el impulso.** Al frenar parejo la velocidad media es $v/2$, así que $\Delta t=2d/v$ y $F\Delta t={{p:1}}$ N·s en los dos casos.
**Interpretación.** El impulso es el mismo; la fuerza baja {{k:0}} veces porque el recorrido creció {{k:0}} veces. No se protege con dureza, sino con **distancia**.` },
lab: ['choque', { m1: 2, m2: 2, v1: 3, v2: 0, e: 1, b: 0 }, ['Masas iguales y choque elástico: el primero se detiene y el segundo se va. Se intercambian las velocidades.', 'Baja $e$ a 0. ¿Qué cantidad se conserva y cuál no?', 'Desalinea los centros con el desvío lateral. Ahora hay que conservar el momento en los dos ejes.']],
ej: [
{ n: 1, g: (r) => ({ m: r.e(0.1, 2, 0.1), v: r.e(1, 8, 0.5), t: r.e(2, 40, 2) }), x: 'Una pieza de {{m}} kg cae sobre un tope a {{v}} m/s y queda quieta en {{t}} ms. ¿Qué fuerza media soporta el tope (sin contar el peso)?', p: [['F', '$F$', 'N']], s: ({ m, v, t }) => ({ F: (m * v) / (t / 1000) }), h: ['$F\\Delta t=m\\Delta v$. Pasa los milisegundos a segundos.'], y: R`$F=\frac{ {{m}}\cdot{{v}} }{ {{t}}\times10^{-3} }={{F:1}}$ N.`, m: [[({ m, v, t }) => ({ F: (m * v) / t }), 'El tiempo está en milisegundos.']] },
{ n: 2, g: (r) => ({ a: r.e(1, 6), b: r.e(1, 6), v: r.e(1, 5, 0.5), e: r.e(0, 0.9, 0.1) }), x: 'Un carro de {{a}} kg a {{v}} m/s golpea a otro de {{b}} kg en reposo, con $e={{e}}$. Halla las dos velocidades finales.', p: [['x', "$v_1'$", 'm/s'], ['y', "$v_2'$", 'm/s']], piso: { x: 0.02 }, s: ({ a, b, v, e }) => ({ x: (v * (a - e * b)) / (a + b), y: (v * a * (1 + e)) / (a + b) }), h: ['Dos ecuaciones: momento total y restitución.', "$v_2'-v_1'=e\\,v_1$."], y: R`$v_1'=\frac{(m_1-em_2)v}{m_1+m_2}={{x:3}}$ y $v_2'=\frac{(1+e)m_1v}{m_1+m_2}={{y:3}}$ m/s. Un valor negativo significa que el primero rebota.`, m: [[({ a, b, v }) => ({ y: (a * v) / b }), 'Eso supone que el primero se detiene, y no siempre ocurre.']] },
{ n: 3, g: (r) => ({ m: r.e(0.8, 3, 0.1), D: r.e(150, 350, 10) }), x: 'Un dron de {{m}} kg flota con cuatro hélices de {{D}} mm. Según la teoría de disco actuador, cada una acelera el aire (1,2 kg/m³) y el empuje es $T=2\\rho A v_i^2$, con $v_i$ la velocidad del aire en el disco. Halla $v_i$ y la potencia ideal total.', p: [['v', '$v_i$', 'm/s'], ['P', 'Potencia', 'W']], s: ({ m, D }) => { const T = (m * 9.81) / 4, A = (Math.PI * (D / 1000) ** 2) / 4, v = Math.sqrt(T / (2 * 1.2 * A)); return { v, P: 4 * T * v, T, A: A * 1e4 }; }, h: ['Cada hélice sostiene un cuarto del peso.', 'La potencia ideal es $T\\,v_i$ por hélice.'], y: R`$T={{T:2}}$ N por hélice y $A={{A:1}}$ cm². $v_i=\sqrt{T/2\rho A}={{v:2}}$ m/s. $P=4Tv_i={{P:1}}$ W. El consumo real suele ser el doble, por pérdidas de hélice y motor.`, m: [[({ m, D }) => ({ v: Math.sqrt((m * 9.81) / (2 * 1.2 * ((Math.PI * (D / 1000) ** 2) / 4))) }), 'El peso se reparte entre cuatro hélices.']] },
],
falla: { t: 'un choque simulado que crea energía', x: 'En una simulación, dos piezas se golpean y después van más rápido que antes. El programador usó $e=1{,}3$ para que "se notara el rebote".', q: '¿Qué viola ese valor?', l: ['La conservación del momento', 'La conservación de la energía: la energía cinética crece sin una fuente', 'La tercera ley de Newton', 'Nada, es un material muy elástico'], ok: 1, si: 'El término $(1-e^2)$ se vuelve negativo: aparece energía de la nada. Un choque pasivo cumple $0\\le e\\le1$.', no: ['El momento se conserva con cualquier $e$.', '', 'Las fuerzas siguen siendo iguales y opuestas.', 'Ni el material más elástico devuelve más de lo que recibe.'] },
preg: [
{ q: 'Dos carros iguales chocan de frente a la misma velocidad y quedan pegados. ¿Qué pasa con el momento?', o: ['Se pierde todo en el choque', 'Era cero antes y es cero después', 'Se convierte en calor', 'Se duplica'], ok: 1, si: 'Eran iguales y opuestos: la suma ya era cero. La energía sí se convirtió en calor y deformación.', no: 'El momento es un vector. No confundas su conservación con la de la energía cinética.' },
{ q: '¿Por qué una bolsa de aire reduce el daño?', o: ['Porque reduce el cambio de momento', 'Porque alarga el tiempo en que ocurre el mismo cambio', 'Porque absorbe el momento y lo elimina', 'Porque disminuye la masa'], ok: 1, si: 'El impulso es el mismo; con más tiempo hace falta menos fuerza.', no: 'La persona pasa de la misma velocidad a cero con o sin bolsa.' },
{ q: 'Un robot sobre ruedas sin freno lanza una pelota hacia adelante. ¿Qué hace el robot?', o: ['Nada', 'Avanza con la pelota', 'Retrocede', 'Gira'], ok: 2, si: 'El momento total debe seguir en cero: si la pelota gana hacia adelante, el robot gana lo mismo hacia atrás.', no: 'Es la misma razón por la que retrocede un cañón.' },
],
explica: { q: 'Explica por qué una pared dura hace más daño que una espuma si el robot llega a la misma velocidad.', claves: ['Hay que quitarle al robot la misma cantidad de movimiento en los dos casos.', 'La espuma lo hace durante más tiempo y más distancia.', 'Más tiempo significa menos fuerza.', 'La energía también se reparte en más recorrido.'] },
uso: R`
- **Parachoques y topes:** se diseñan por recorrido disponible, no por dureza.
- **Robots colaborativos:** la norma limita fuerza y presión de contacto, que dependen de la masa reducida y de la velocidad.
- **Drones y submarinos:** el empuje es flujo de momento.
- **Martillos, troqueles y clavadoras:** usan impulsos cortos para lograr fuerzas enormes.`,
ref: [['serway', 'Cantidad de movimiento y colisiones'], ['hibbelerdin', 'Impulso, momento e impacto']],
};
