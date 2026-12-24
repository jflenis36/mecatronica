const R = String.raw;
export default {
idea: R`
Un grifo abierto a medias llena una cubeta. Si el caudal fuera constante, bastaría multiplicar caudal por tiempo. Pero alguien mueve la llave todo el rato. ¿Cuánta agua hay al final?

Parte el tiempo en trocitos donde el caudal casi no cambia, multiplica en cada uno y suma. Esa suma, con trozos cada vez más finos, es la integral: **acumular algo que cambia**.`,
teoria: R`
## La suma que se vuelve exacta
$$ \int_a^b f(x)\,dx=\lim_{n\to\infty}\sum_{i=1}^n f(x_i)\,\Delta x $$ # Suma de áreas de rectángulos de ancho Δx. El símbolo ∫ es una S alargada: suma.
Las unidades son las de $f$ por las de $x$. La integral de una fuerza (N) sobre una distancia (m) es un trabajo (J); la de una corriente (A) sobre el tiempo (s), una carga (C). El área bajo el eje cuenta como negativa.

## El teorema fundamental
Sea $A(x)$ el área acumulada hasta $x$. Si avanzas $dx$, agregas una tira de altura $f(x)$: $dA=f(x)\,dx$. O sea, **la derivada de lo acumulado es el ritmo de llegada**. Por eso, si $F'=f$:
$$ \int_a^b f(x)\,dx=F(b)-F(a) $$ # Integrar y derivar son operaciones contrarias.
Si solo conoces el ritmo, falta un dato para saber cuánto hay: la constante de integración. En un robot, integrar la velocidad da el desplazamiento, pero la posición exige saber de dónde partió.

## Técnicas
- **Potencias:** $\int x^n dx=\frac{x^{n+1}}{n+1}+C$ si $n\neq-1$; $\int\frac{dx}{x}=\ln|x|+C$.
- **Sustitución** (cadena al revés): con $u=g(x)$, $\int f(g(x))g'(x)\,dx=\int f(u)\,du$.
- **Por partes** (producto al revés): $\int u\,dv=uv-\int v\,du$.
!ojo Muchas funciones útiles, como $e^{-x^2}$, no tienen primitiva escrita con funciones conocidas. No es un fracaso: se integra con números.

## Promedio y valor eficaz
$$ \bar f=\frac1T\int_0^T f\,dt,\qquad f_{rms}=\sqrt{\frac1T\int_0^T f^2\,dt} $$ # El promedio reparte el área en un rectángulo. El eficaz hace lo mismo con el cuadrado, porque la potencia va con V².
Para una senoide el promedio es cero y el eficaz es $A/\sqrt2$. Un motor alimentado con pulsos calienta según el valor eficaz de la corriente, no según su promedio.

## Áreas, centroides e inercias
Cortando una sección en tiras $dA$ se obtienen las propiedades que usa la resistencia de materiales:
$$ A=\int dA,\qquad \bar y=\frac1A\int y\,dA,\qquad I=\int y^2dA $$ # Para un rectángulo b×h respecto a su centro: ∫ y² b dy de −h/2 a h/2 = bh³/12.
El cuadrado en $I$ explica las vigas en I: el material alejado del centro vale mucho más.

## Integrar con números
La regla del trapecio une los puntos con rectas; la de Simpson, con parábolas. Al reducir el paso a la mitad, el error del trapecio baja 4 veces y el de Simpson, 16.
$$ \int_a^b f\,dx\approx h\left(\tfrac{f_0}{2}+f_1+\dots+f_{n-1}+\tfrac{f_n}{2}\right) $$ # Trapecio compuesto, con paso h.
Un error constante en lo que integras crece sin parar: un giroscopio con 0,1°/s de sesgo se equivoca 6° en un minuto.`,
form: [[R`\int_a^b f\,dx=F(b)-F(a)`, 'Teorema fundamental'], [R`f_{rms}=\sqrt{\frac1T\int_0^T f^2dt}`, 'Valor eficaz'], [R`\int u\,dv=uv-\int v\,du`, 'Integración por partes'], [R`I=\int y^2dA`, 'Segundo momento de área']],
ejemplo: { t: 'Energía para comprimir un resorte que se endurece', d: { a: 2, b: 0.05, x: 20 }, c: ({ a, b, x }) => { const W = (a * x * x) / 2 + (b * x ** 3) / 3, F = a * x + b * x * x; return { W, J: W / 1000, F, l: (F * x) / 2, dif: ((F * x) / 2 / W - 1) * 100 }; }, x: R`
**Datos.** La fuerza de un resorte progresivo es $F=ax+bx^2$ con $a={{a}}$ N/mm y $b={{b:2}}$ N/mm². Se comprime {{x}} mm.
**Incógnita.** La energía almacenada.

**Análisis.** La fuerza cambia durante el recorrido: hay que sumar $F\,dx$.
$$ W=\int_0^{x}(ax+bx^2)\,dx=\frac{a x^2}{2}+\frac{b x^3}{3} $$ # Regla de la potencia en cada término; en x = 0 vale cero.
**Sustitución.** $W=\dfrac{ {{a}}\cdot{{x}}^2 }{2}+\dfrac{ {{b:2}}\cdot{{x}}^3 }{3}={{W:1}}$ N·mm.
**Resultado.** $W={{J:3}}$ J, porque 1000 N·mm = 1 J.
**Interpretación.** La fuerza final es {{F:0}} N. Si hubieras usado $\frac12Fx$, la fórmula del resorte lineal, darían {{l:0}} N·mm, un {{dif:1}} % de más: la curva real va por debajo de la recta.` },
lab: ['funcion', { ver: 'int', f: 'gau', n: 6 }, ['Aumenta el número de tiras. Observa cómo la suma se acerca al valor exacto aunque la campana no tenga primitiva sencilla.', 'Pon la función seno y mueve el límite: la integral sube mientras la curva es positiva y baja cuando es negativa.', 'Duplica $n$ y anota el error. ¿Por cuánto se divide?']],
ej: [
{ n: 1, g: (r) => ({ a: r.e(1, 6), b: r.e(1, 5), T: r.e(2, 6) }), x: 'La velocidad de un robot es $v={{a}}t+{{b}}$ (cm/s). ¿Cuánto avanza entre $t=0$ y $t={{T}}$ s, y cuál es su velocidad promedio?', p: [['x', 'Avance', 'cm'], ['v', 'Promedio', 'cm/s']], s: ({ a, b, T }) => ({ x: (a * T * T) / 2 + b * T, v: (a * T) / 2 + b }), h: ['El avance es la integral de la velocidad.', 'El promedio es el avance entre el tiempo.'], y: R`$\int_0^{ {{T}} }({{a}}t+{{b}})dt=\frac{ {{a}}\cdot{{T}}^2 }{2}+{{b}}\cdot{{T}}={{x}}$ cm. Entre {{T}} s da {{v}} cm/s.`, m: [[({ a, b, T }) => ({ x: (a * T + b) * T }), 'Usaste la velocidad final durante todo el tiempo.']] },
{ n: 2, g: (r) => ({ I: r.e(2, 12), D: r.e(10, 80, 10), R: r.e(0.2, 1.5, 0.1) }), x: 'Por una bobina de {{R}} Ω pasa una corriente pulsada: {{I}} A durante el {{D}} % del tiempo y cero el resto. Halla el promedio, el valor eficaz y la potencia que se vuelve calor.', p: [['m', 'Promedio', 'A'], ['e', 'Eficaz', 'A'], ['P', 'Calor', 'W']], s: ({ I, D, R }) => ({ m: (I * D) / 100, e: I * Math.sqrt(D / 100), P: (R * I * I * D) / 100 }), h: ['Integra la corriente y su cuadrado sobre un periodo.', 'El calor usa el valor eficaz: $P=RI_{rms}^2$.'], y: R`Promedio: $I D={{m:2}}$ A. Eficaz: $\sqrt{I^2D}=I\sqrt D={{e:2}}$ A. Calor: $R I_{rms}^2={{P:2}}$ W.`, m: [[({ I, D, R }) => ({ P: R * ((I * D) / 100) ** 2 }), 'Usaste el promedio. El cuadrado del promedio no es el promedio del cuadrado.']] },
{ n: 3, g: (r) => ({ b: r.e(20, 60, 5), h: r.e(30, 90, 5) }), x: 'Una sección triangular tiene base {{b}} mm abajo y altura {{h}} mm. Halla con integrales la altura de su centroide y su segundo momento respecto al eje horizontal que pasa por ese centroide.', p: [['y', '$\\bar y$', 'mm'], ['I', '$I_c$', 'mm⁴']], s: ({ b, h }) => ({ y: h / 3, I: (b * h ** 3) / 36 }), h: ['A la altura $y$, el ancho es $b(1-y/h)$.', 'Calcula primero $I$ respecto a la base: $\\int y^2b(1-y/h)dy=bh^3/12$.', 'Pasa al centroide restando $A\\bar y^2$ (teorema de ejes paralelos).'], y: R`$\bar y=\frac{\int y\,b(1-y/h)dy}{bh/2}=h/3={{y:2}}$ mm. Respecto a la base, $bh^3/12$. Al centroide: $bh^3/12-\frac{bh}{2}\frac{h^2}{9}=bh^3/36={{I:0}}$ mm⁴.`, m: [[({ b, h }) => ({ I: (b * h ** 3) / 12 }), 'Ese valor es respecto a la base, no al centroide.']] },
],
falla: { t: 'un robot quieto que cree estar girando', x: 'Un robot calcula su rumbo integrando el giroscopio. Lo dejan quieto sobre la mesa y, a los diez minutos, el programa dice que giró 90°.', q: '¿Qué está pasando?', l: ['La integral numérica tiene un paso demasiado grande', 'El sensor entrega un pequeño valor constante aun quieto, y la integral lo acumula', 'El ruido aleatorio siempre suma en la misma dirección', 'La gravedad hace girar el sensor'], ok: 1, si: 'Un sesgo de 0,15°/s por 600 s son 90°. Se mide con el robot quieto al arrancar y se resta, y a largo plazo se corrige con otra referencia.', no: ['Con el robot quieto la señal casi no cambia: el paso importa poco.', '', 'El ruido aleatorio crece con la raíz del tiempo y cambia de signo; no da una deriva tan regular.', 'La gravedad afecta al acelerómetro, no a un giroscopio quieto.'] },
preg: [
{ q: 'La integral de una corriente en el tiempo es cero en un ciclo. ¿Qué significa?', o: ['Que no pasó corriente', 'Que no hubo calor en la resistencia', 'Que la carga que entró es igual a la que salió', 'Que el voltaje también fue cero'], ok: 2, si: 'Hubo áreas positivas y negativas iguales. Es el caso de un capacitor en alterna: al final queda como empezó.', no: 'Puede haber mucha corriente en ambos sentidos. El calor depende del cuadrado, que nunca se cancela.' },
{ q: 'Con el trapecio y 10 tiras el error es 0,08. ¿Qué error esperas con 40 tiras?', o: ['0,02', '0,005', '0,04', '0,0003'], ok: 1, si: 'El paso se dividió entre 4 y el error va con el cuadrado: $0{,}08/16$.', no: 'El trapecio es de orden dos. Reducir el paso 4 veces reduce el error 16 veces.' },
{ q: '¿Por qué la constante de integración importa en un robot?', o: ['Porque la velocidad no dice de dónde partió', 'Porque cambia las unidades', 'Porque hace la integral más precisa', 'No importa: siempre se cancela'], ok: 0, si: 'Muchos recorridos tienen la misma velocidad y distinto punto de partida. La posición inicial es un dato extra.', no: 'Se cancela en una resta entre dos instantes, pero la posición absoluta sí la necesita.' },
],
explica: { q: 'Explica qué es una integral con el ejemplo del grifo, y por qué derivar e integrar son operaciones contrarias.', claves: ['Se parte el proceso en trozos tan cortos que en cada uno el ritmo casi no cambia.', 'Se multiplica ritmo por tiempo y se suma todo.', 'El ritmo con que crece lo acumulado es justo lo que está entrando en ese instante: eso es derivar.', 'Para saber cuánta agua hay en total falta saber cuánta había al empezar.'] },
uso: R`
- **Baterías:** los mAh consumidos son la integral de la corriente.
- **Navegación:** odometría e IMU integran velocidades, y acumulan sus errores.
- **Vigas:** cortante, momento, giro y flecha son integrales sucesivas de la carga.
- **Control:** la acción integral suma el error hasta que desaparece.`,
ref: [['stewart', 'Integrales, teorema fundamental y aplicaciones'], ['chapra', 'Reglas del trapecio y de Simpson'], ['hibbeler', 'Centroides y momentos de inercia de área']],
};
