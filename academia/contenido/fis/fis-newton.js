const R = String.raw;
export default {
idea: R`
Un disco de hockey sobre hielo sigue solo. Un carrito en alfombra se detiene. Durante siglos se creyó que lo natural era detenerse. Newton vio lo contrario: lo natural es **seguir igual**, y si algo cambia es porque algo lo empuja.

De esa idea sale todo: las fuerzas no causan movimiento, causan **cambios** de movimiento.`,
teoria: R`
## Las tres leyes
1. Si la fuerza neta es cero, la velocidad no cambia. "Quieto" es solo un caso.
2. La fuerza neta es el ritmo de cambio del momento lineal. Con masa constante:
$$ \sum\mathbf F=m\mathbf a $$ # Ley experimental, válida en un marco inercial (sin aceleración) y lejos de la velocidad de la luz.
3. Si A empuja a B, B empuja a A con la misma fuerza en sentido contrario. **Actúan sobre cuerpos distintos**, así que nunca se cancelan entre sí.
|$m$|masa: cuánto se resiste a cambiar de velocidad|kg|
|$W=mg$|peso: fuerza con que la Tierra lo atrae|N|

## El método: diagrama de cuerpo libre
1. Aísla **un** cuerpo. 2. Dibuja solo las fuerzas que otros hacen sobre él: peso, normal, tensión, fricción, motor. 3. Elige ejes cómodos (uno a lo largo del movimiento). 4. Escribe $\sum F=ma$ por eje. 5. Resuelve y comprueba el signo y el tamaño.
!ojo No dibujes "$ma$" como si fuera una fuerza. Es el **resultado** de las fuerzas, no una más.

## Normal y peso no son lo mismo
La [[normal]] es lo que haga falta para que dos superficies no se atraviesen. En un ascensor que sube acelerando vale $m(g+a)$; en una rampa, $mg\cos\theta$. No es "la reacción del peso": la reacción del peso está en la Tierra.

## Fricción
Las superficies se tocan en puntos diminutos que se sueldan y se rompen. Al apretar más, crece el área real de contacto, y por eso la fricción es proporcional a la normal y casi no depende del área visible:
$$ f_s\le\mu_sN,\qquad f_k=\mu_kN $$ # Modelo de Coulomb: una aproximación experimental, no una ley fundamental.
La estática es la que haga falta, **hasta** un máximo. Una rampa se vence cuando $\tan\theta=\mu_s$. Como $\mu_k<\mu_s$, arrancar cuesta más que mantener, y de ahí salen los movimientos a tirones.
!aprox $\mu$ depende de acabado, humedad y velocidad. Trátalo como un rango y no como una constante.

## Cuerpos unidos
Dos cuerpos atados por un cable inextensible comparten aceleración. Puedes tomar el conjunto (las tensiones internas se cancelan) para hallar $a$, y luego uno solo para hallar la tensión.
$$ a=\frac{(m_1-m_2)g}{m_1+m_2},\qquad T=\frac{2m_1m_2g}{m_1+m_2} $$ # Máquina de Atwood: dos masas en una polea ideal.

## Curvas
En una curva la fuerza neta hacia el centro debe ser $mv^2/r$. No es una fuerza nueva: la pone la fricción, una pared o un cable. Si no alcanza ($\mu g<v^2/r$), el robot se sale por la tangente.
Los capítulos 1, 2 y 5 del Módulo 1 del libro 3D muestran estas fuerzas en simulación.`,
form: [[R`\sum\mathbf F=m\mathbf a`, 'Segunda ley'], [R`f_s\le\mu_sN,\ f_k=\mu_kN`, 'Fricción de Coulomb'], [R`\tan\theta_{max}=\mu_s`, 'Ángulo de deslizamiento'], [R`F_c=mv^2/r`, 'Fuerza neta en una curva']],
ejemplo: { t: '¿Qué fuerza necesita un robot para subir una rampa acelerando?', d: { m: 8, q: 12, a: 0.6, c: 0.04, mu: 0.7 }, c: ({ m, q, a, c, mu }) => { const t = q / 57.29578, N = m * 9.81 * Math.cos(t), g = m * 9.81 * Math.sin(t), r = c * N; return { N, g, r, i: m * a, F: g + r + m * a, mx: mu * N, th: Math.atan(mu) * 57.29578, k: (mu * N) / (g + r + m * a) }; }, x: R`
**Datos.** Robot de {{m}} kg, rampa de {{q}}°, aceleración {{a}} m/s², resistencia a la rodadura $c={{c:2}}$, agarre de las ruedas $\mu_s={{mu}}$. Todas las ruedas son motrices.
**Incógnitas.** Fuerza de tracción y si las ruedas patinan.

**Análisis.** Ejes a lo largo de la rampa. Perpendicular: $N=mg\cos\theta={{N:1}}$ N. A lo largo:
$$ F-mg\sin\theta-cN=ma $$ # Tracción menos la componente del peso menos la rodadura.
**Sustitución.** $F={{g:1}}+{{r:1}}+{{i:1}}={{F:1}}$ N.
**¿Patina?** El piso puede dar como mucho $\mu_sN={{mx:1}}$ N. Alcanza, con un margen de {{k:1}} veces.
**Interpretación.** La fuerza que hace avanzar al robot es la **fricción estática** del piso sobre las ruedas. Un motor más potente no serviría si el límite fuera el agarre. La rampa máxima sin acelerar rondaría los {{th:0}}°, si el robot no se vuelca antes.` },
lab: ['plano', { a: 20, m: 2, us: 0.5, uk: 0.35, F: 0 }, ['Con 20° y μs = 0,5 el bloque no se mueve. Sube el ángulo hasta que arranque y compáralo con arctan(0,5).', 'Duplica la masa. ¿Cambia el ángulo en que desliza?', 'Una vez en movimiento, baja el ángulo: ¿se detiene en el mismo valor en que arrancó?']],
ej: [
{ n: 1, g: (r) => ({ m: r.e(2, 20), F: r.e(40, 160, 10), k: r.e(0.1, 0.3, 0.05) }), x: 'Empujas con {{F}} N horizontales una caja de {{m}} kg que ya desliza, con $\\mu_k={{k:2}}$. ¿Qué aceleración tiene?', p: [['a', '$a$', 'm/s²', 0.025]], piso: { a: 0.05 }, s: ({ m, F, k }) => ({ a: F / m - k * 9.81, f: k * m * 9.81 }), h: ['La normal es $mg$ porque el piso es horizontal.', 'Fuerza neta: empuje menos fricción.'], y: R`$f_k=\mu_kmg={{f:1}}$ N. $a=\frac{ {{F}}-{{f:1}} }{ {{m}} }={{a:2}}$ m/s². Si saliera negativa, la caja estaría frenando.`, m: [[({ m, F }) => ({ a: F / m }), 'Olvidaste la fricción.']] },
{ n: 2, g: (r) => ({ a: r.e(2, 9), b: r.e(1, 6), k: r.e(0.1, 0.4, 0.05) }), x: 'Una caja de {{a}} kg sobre una mesa ($\\mu_k={{k:2}}$) está unida por un cable y una polea ideal a una pesa colgante de {{b}} kg, que ya la arrastra. Halla la aceleración y la tensión.', p: [['x', '$a$', 'm/s²', 0.025], ['T', 'Tensión', 'N']], piso: { x: 0.05 }, s: ({ a, b, k }) => ({ x: (9.81 * (b - k * a)) / (a + b), T: (b * a * 9.81 * (1 + k)) / (a + b) }), h: ['Para el conjunto: solo empuja el peso colgante y frena la fricción.', 'La tensión se halla con la pesa: $m_bg-T=m_ba$.'], y: R`$a=\frac{(m_b-\mu_km_a)g}{m_a+m_b}={{x:2}}$ m/s². $T=m_b(g-a)={{T:1}}$ N, menor que el peso de la pesa mientras baja acelerando.`, m: [[({ b }) => ({ T: b * 9.81 }), 'Si la tensión igualara al peso, la pesa no aceleraría.']] },
{ n: 3, g: (r) => ({ v: r.e(0.5, 2, 0.1), R: r.e(0.3, 1, 0.1), h: r.e(60, 200, 10), b: r.e(150, 350, 10), mu: r.e(0.4, 0.9, 0.1) }), x: 'Un robot toma una curva de radio {{R}} m. Su centro de masa está a {{h}} mm de altura y sus ruedas separadas {{b}} mm. Con $\\mu={{mu}}$, halla la velocidad a la que patina, la velocidad a la que volcaría y qué ocurre primero.', p: [['p', 'Patina', 'm/s'], ['w', 'Vuelca', 'm/s'], ['q', 'Primero', '', [['pat', 'Patina'], ['vol', 'Vuelca']]]], s: ({ R, h, b, mu }) => { const p = Math.sqrt(mu * 9.81 * R), w = Math.sqrt((9.81 * R * b) / (2 * h)); return { p, w, q: p < w ? 'pat' : 'vol' }; }, h: ['Patina cuando $v^2/R=\\mu g$.', 'Vuelca cuando $\\frac{v^2}{R}h=g\\frac b2$: momentos respecto a la rueda exterior.'], y: R`Patina: $\sqrt{\mu gR}={{p:2}}$ m/s. Vuelca: $\sqrt{gR\frac{b}{2h}}={{w:2}}$ m/s. Ocurre lo de menor velocidad. Conviene que sea patinar, y para eso $\mu<b/2h$.`, m: [[({ R, h, b }) => ({ w: Math.sqrt((9.81 * R * b) / h) }), 'El brazo del peso es la mitad de la distancia entre ruedas.']] },
],
falla: { t: 'un robot con motor más grande que no sube mejor', x: 'Un robot de 5 kg patina en una rampa de 35°. Le ponen motores con el doble de par y sigue patinando igual.', q: '¿Qué hay que cambiar?', l: ['Poner motores todavía más grandes', 'Subir la velocidad para tomar impulso', 'Mejorar el agarre o cargar más peso sobre las ruedas motrices: el límite es $\\mu_sN$, no el motor', 'Bajar el voltaje'], ok: 2, si: 'La fuerza que lo sube la da el piso. Agregar peso al robot entero no ayuda, porque también pesa más hacia abajo; repartirlo hacia las ruedas motrices, sí.', no: ['Más par solo patina antes.', 'El impulso ayuda un instante y no resuelve el problema.', '', 'Con menos par patina menos, pero tampoco sube.'] },
preg: [
{ q: 'Un libro está quieto sobre la mesa. ¿Cuál es la reacción, según la tercera ley, a su peso?', o: ['La normal de la mesa', 'La fuerza con que el libro atrae a la Tierra', 'La fricción', 'No tiene, porque está quieto'], ok: 1, si: 'El par siempre es del mismo tipo y sobre el otro cuerpo. Que la normal valga lo mismo es equilibrio, no tercera ley.', no: 'La normal actúa sobre el mismo libro, así que no puede ser la pareja del peso.' },
{ q: 'Un paquete viaja a velocidad constante sobre una banda horizontal. ¿Cuánta fricción actúa sobre él?', o: ['$\\mu_sN$', '$\\mu_kN$', 'Cero', 'Depende de la velocidad'], ok: 2, si: 'Sin aceleración no hace falta fuerza neta. La fricción estática solo aparece si se la necesita.', no: '$\\mu_sN$ es el máximo disponible, no el valor que siempre actúa.' },
{ q: 'Pones una caja en una balanza dentro de un ascensor que baja acelerando a 2 m/s². ¿Qué marca?', o: ['Más que en reposo', 'Lo mismo', 'Menos que en reposo', 'Cero'], ok: 2, si: '$N=m(g-2)$. La balanza mide la normal, no el peso.', no: 'La masa y el peso no cambian; lo que cambia es la fuerza que el piso necesita hacer.' },
],
explica: { q: 'Explica por qué un robot no avanza gracias al motor sino gracias al piso, y qué limita esa fuerza.', claves: ['El motor hace girar la rueda, y la rueda empuja el piso hacia atrás.', 'Por la tercera ley, el piso empuja la rueda hacia adelante: esa es la fuerza que lo acelera.', 'El piso solo puede empujar hasta un límite que depende del agarre y del peso sobre la rueda.', 'Pasado ese límite la rueda patina, sin importar cuán fuerte sea el motor.'] },
uso: R`
- **Tracción:** $F=mg\sin\theta+cN+ma$ es la primera cuenta al elegir motores.
- **Pinzas:** sostienen por fricción; aprietan al menos $mg/2\mu$ por dedo, con margen.
- **Estabilidad:** un robot bajo y ancho patina antes de volcar.
- **Movimiento a tirones:** la diferencia entre $\mu_s$ y $\mu_k$ hace saltar guías mal lubricadas.`,
ref: [['serway', 'Leyes de Newton y sus aplicaciones'], ['beer', 'Fricción y diagramas de cuerpo libre']],
};
