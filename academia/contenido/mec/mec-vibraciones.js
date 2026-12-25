const R = String.raw;
export default {
idea: R`
Una lavadora camina por el piso solo durante unos segundos del centrifugado: al acelerar pasa por una velocidad en la que todo salta, y luego se calma aunque gire más rápido. Atravesó su resonancia.

En física viste el oscilador ideal. Aquí lo convertimos en oficio: medir, diagnosticar y corregir vibraciones de máquinas reales.`,
teoria: R`
## De la máquina al modelo
Casi todo empieza con un grado de libertad: $m\ddot x+c\dot x+kx=F(t)$. Lo difícil es hallar $m$ y $k$ equivalentes:
- Resortes en paralelo se suman; en serie se suman sus inversos.
- Una viga en voladizo con masa en la punta: $k=3EI/L^3$, y se agrega un 24 % de la masa propia de la viga.
- Iguala energías: $\frac12m_{eq}\dot x^2$ = suma de las cinéticas.

## Fuentes típicas y su firma
| Frecuencia medida | Sospechoso |
|-|-|
| $1\times$ rpm, radial | desbalance |
| $2\times$ rpm, axial | desalineación |
| $z\times$ rpm | engrane de $z$ dientes, o aspas |
| no múltiplo de rpm | rodamiento dañado |
| fija, no cambia con rpm | resonancia de la estructura |
Subir y bajar la velocidad mientras se mide separa las dos últimas de las demás.

## Desbalance
Una masa $m_e$ a radio $e$ produce $F=m_ee\,\omega^2$. La respuesta es
$$ \frac{MX}{m_ee}=\frac{r^2}{\sqrt{(1-r^2)^2+(2\zeta r)^2}} $$ # Lejos por encima de la resonancia, X → m_e·e/M: ya no depende de la velocidad.
Con dos medidas y una masa de prueba se calcula la corrección: la vibración es un vector, con amplitud y ángulo.

## Cuando se mueve la base
Un sensor montado en un vehículo, un equipo sobre una mesa que tiembla: la excitación es $y(t)$. La transmisibilidad vale lo mismo que para fuerzas:
$$ \frac XY=\sqrt{\frac{1+(2\zeta r)^2}{(1-r^2)^2+(2\zeta r)^2}} $$ # Aísla solo si r > √2.

## Absorbedor sintonizado
Se cuelga una masa pequeña con un resorte tal que $\sqrt{k_a/m_a}$ sea igual a la frecuencia que molesta. El absorbedor vibra y **la máquina se queda quieta**. El precio son dos resonancias nuevas, a los lados. Se usa en rascacielos, cables y ejes de motor.

## Medir bien
Un acelerómetro entrega $\ddot x$. En una vibración senoidal, $\ddot X=\omega^2X$: la aceleración resalta lo agudo y el desplazamiento, lo grave. Las normas de máquinas usan **velocidad eficaz** en mm/s porque se relaciona con la energía.
!uso Pega bien el sensor: con cinta doble cara se pierde todo lo que pase de 1–2 kHz.

## Vibración autoexcitada
Hay vibraciones que nacen sin fuerza periódica: el chillido de un freno, el tableteo de una fresa, el aleteo de un ala. Un sistema toma energía de una fuente constante y se la inyecta en cada ciclo: equivale a **amortiguamiento negativo**. Se corrigen cambiando la condición que las alimenta, no alejando la frecuencia.`,
form: [[R`F=m_ee\omega^2`, 'Fuerza de desbalance'], [R`k=3EI/L^3`, 'Rigidez de voladizo'], [R`X/Y=\sqrt{\frac{1+(2\zeta r)^2}{(1-r^2)^2+(2\zeta r)^2}}`, 'Transmisibilidad'], [R`\ddot X=\omega^2X`, 'De desplazamiento a aceleración']],
ejemplo: { t: 'Diagnóstico de un husillo que vibra', d: { n: 6000, a: 1.8, M: 3, R: 20 }, c: ({ n, a, M, R }) => { const w = (n * Math.PI) / 30, X = (a * 9.81) / w / w; return { f: n / 60, X: X * 1e6, v: ((a * 9.81) / w / Math.SQRT2) * 1000, F: M * a * 9.81, me: ((M * a * 9.81) / w / w) * 1e6, g: ((M * a * 9.81) / w / w / (R / 1000)) * 1000, X2: X * 1e6 }; }, x: R`
**Datos.** Husillo de {{M}} kg colgado de una suspensión blanda para la prueba, a {{n}} rpm. El acelerómetro marca {{a}} g de pico, casi todo a 1× la velocidad de giro.
**Incógnitas.** La causa y la corrección.

**Frecuencia.** $\frac{ {{n}} }{60}={{f:0}}$ Hz. Al estar a 1× y en dirección radial, el sospechoso es el **desbalance**.
**Desplazamiento.** $X=\ddot X/\omega^2={{X:1}}$ µm. Velocidad eficaz: {{v:1}} mm/s.
**Desbalance.** Con suspensión blanda ($r\gg1$) la masa se mueve libre: $M\ddot X=m_ee\,\omega^2$, de donde
$$ m_ee=\frac{M\ddot X}{\omega^2}={{me:0}}\ \text{g·mm} $$
**Corrección.** Quitar {{g:1}} g a {{R}} mm de radio, en el lado pesado.
**Interpretación.** Una fuerza giratoria de {{F:0}} N está golpeando los rodamientos cien veces por segundo por menos de {{g:0}} gramos de exceso. El ángulo se halla con una marca óptica en el eje, y se comprueba repitiendo la medida.` },
lab: ['oscilador', { m: 4, k: 1500, c: 6, F: 20, f: 3, x0: 0 }, ['La frecuencia natural está cerca de los 3 Hz. Barre la frecuencia y dibuja mentalmente la curva de amplitud.', 'A partir de qué frecuencia el equipo empieza a moverse menos que con la fuerza quieta.', 'Sube el amortiguamiento: baja el pico, pero ¿qué pasa en las frecuencias altas?']],
ej: [
{ n: 1, g: (r) => ({ n: r.e(600, 6000, 200), a: r.e(0.5, 5, 0.5) }), x: 'Una bomba a {{n}} rpm vibra con {{a}} g de pico a 1×. ¿Cuánto se desplaza (pico) y cuál es su velocidad eficaz?', p: [['X', '$X$', 'µm'], ['v', '$v_{ef}$', 'mm/s']], s: ({ n, a }) => { const w = (n * Math.PI) / 30; return { X: ((a * 9.81) / w / w) * 1e6, v: ((a * 9.81) / w / Math.SQRT2) * 1000, w }; }, h: ['$X=a/\\omega^2$ y $V=a/\\omega$.', 'Eficaz = pico/√2.'], y: R`$\omega={{w:0}}$ rad/s. $X={{X:1}}$ µm y $v_{ef}={{v:1}}$ mm/s.`, m: [[(d, s) => ({ v: s.v * Math.SQRT2 }), 'Ese es el valor pico: falta dividir por √2.']] },
{ n: 2, g: (r) => ({ L: r.e(150, 400, 50), D: r.e(10, 25, 5), m: r.e(0.5, 3, 0.5) }), x: 'Un motor de {{m}} kg está en la punta de una barra maciza de acero ($E=205$ GPa) de {{D}} mm de diámetro y {{L}} mm en voladizo. Desprecia la masa de la barra. ¿Cuál es su frecuencia natural y qué velocidad en rpm debe evitar?', p: [['f', '$f_n$', 'Hz'], ['n', 'Velocidad crítica', 'rpm']], s: ({ L, D, m }) => { const k = (3 * 205000 * ((Math.PI * D ** 4) / 64)) / L ** 3, f = Math.sqrt((k * 1000) / m) / (2 * Math.PI); return { f, n: f * 60, k }; }, h: ['$k=3EI/L^3$ en N/mm; pásalo a N/m.', '1 Hz = 60 rpm.'], y: R`$k={{k:1}}$ N/mm. $f_n=\frac1{2\pi}\sqrt{k/m}={{f:1}}$ Hz: evitar {{n:0}} rpm ± 20 %.`, m: [[(d, s) => ({ f: Math.sqrt(s.k / d.m) / (2 * Math.PI) }), 'La rigidez está en N/mm: multiplícala por 1000.']] },
{ n: 3, g: (r) => ({ M: r.e(20, 100, 10), n: r.e(900, 3000, 100), p: r.e(3, 10) }), x: 'Una máquina de {{M}} kg tiene una vibración molesta a {{n}} rpm. Se le agrega un absorbedor de {{p}} % de su masa. ¿Qué rigidez debe tener su resorte? Si la máquina recibe 100 N de amplitud a esa frecuencia, ¿cuánto se mueve el absorbedor (sin amortiguar)?', p: [['k', '$k_a$', 'kN/m'], ['x', 'Amplitud', 'mm']], s: ({ M, n, p }) => { const w = (n * Math.PI) / 30, m = (M * p) / 100, k = m * w * w; return { k: k / 1000, x: (100 / k) * 1000, m }; }, h: ['$k_a=m_a\\omega^2$.', 'La máquina queda quieta: el resorte del absorbedor equilibra toda la fuerza.'], y: R`$m_a={{m:2}}$ kg, $k_a={{k:1}}$ kN/m. $X_a=F/k_a={{x:3}}$ mm. Un absorbedor más pequeño se mueve más.`, m: [[(d, s) => ({ x: 100 / (s.k * 1000) / 1000 * 1e3 * 1000 * d.M / (d.M * 10) }), 'Usa la rigidez del absorbedor en N/m.']] },
],
falla: { t: 'un sensor en un dron que marca basura', x: 'El acelerómetro de un dron se montó sobre un soporte de goma "para aislarlo". Las hélices giran entre 80 y 200 Hz. Con el soporte, el ruido a 120 Hz es peor que atornillado directo.', q: '¿Qué ocurre?', l: ['La goma absorbe agua', 'El soporte y el sensor tienen su frecuencia natural cerca de 120 Hz: amplifican', 'El sensor se dañó', 'La goma transmite electricidad'], ok: 1, si: 'Un sensor muy liviano sobre goma tiene una frecuencia natural alta. Hay que agregarle masa o usar goma más blanda hasta bajar de unos 40 Hz.', no: ['No daría un pico a una frecuencia concreta.', '', 'Atornillado funciona bien.', 'Es aislante.'] },
preg: [
{ q: 'Una vibración está siempre a 47 Hz, gire la máquina a 1000 o a 3000 rpm. ¿Qué es?', o: ['Desbalance', 'Una resonancia de la estructura', 'Un engrane', 'Desalineación'], ok: 1, si: 'No sigue a las rpm: es propia de la estructura.', no: 'Las otras tres cambian en proporción a la velocidad.' },
{ q: 'Un rotor pasa por su velocidad crítica y sigue acelerando. ¿Cómo gira a muy alta velocidad?', o: ['Cada vez vibra más', 'Alrededor de su centro de masa, con amplitud constante', 'Se detiene', 'Vibra al doble'], ok: 1, si: 'Por eso las centrífugas y turbinas trabajan por encima de la crítica.', no: 'Mira el límite de la fórmula del desbalance cuando $r\\to\\infty$.' },
{ q: 'Una fresa empieza a chillar y deja marcas onduladas. ¿Qué tipo de vibración es?', o: ['Forzada por el motor', 'Autoexcitada: cada pasada corta sobre las ondas de la anterior', 'Desbalance de la fresa', 'Resonancia de la mesa por el piso'], ok: 1, si: 'Es el *chatter*. Se corrige cambiando la velocidad, la profundidad o la rigidez de la herramienta.', no: 'La energía viene del corte mismo, no de una fuerza periódica externa.' },
],
explica: { q: 'Explica por qué la lavadora salta solo en un momento del centrifugado y luego se calma.', claves: ['La ropa mal repartida empuja una vez por vuelta.', 'La lavadora sobre sus resortes tiene un ritmo propio.', 'Cuando la velocidad de giro coincide con ese ritmo, los empujones se acumulan.', 'Más rápido, los empujones ya no dan tiempo a que se mueva.'] },
uso: R`
- **Mantenimiento predictivo:** el espectro dice qué pieza falla antes de que falle.
- **Drones y cámaras:** aislar la IMU y la imagen de las hélices.
- **Robots:** la primera frecuencia del brazo limita qué tan rápido se puede controlar.
- **Máquinas CNC:** elegir velocidades que no exciten la estructura.`,
ref: [['rao', 'Vibración forzada, desbalance, aislamiento y absorbedores'], ['shigley', 'Velocidades críticas de ejes']],
};
