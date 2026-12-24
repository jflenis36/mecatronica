import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Camina con los ojos cerrados contando pasos: diez al frente, media vuelta, diez de regreso. ¿Quedaste en el mismo sitio? Casi. Hazlo cien veces y podrías estar en la calle.

La odometría es eso: sumar pasitos. Cada uno es muy bueno; el total se desvía sin remedio. Y el culpable principal no es la distancia: es el **giro**.`,
teoria: R`
## Integrar movimiento
Con avances de rueda por encoder:
$$ \Delta s=\frac{\Delta s_d+\Delta s_i}{2},\quad\Delta\theta=\frac{\Delta s_d-\Delta s_i}{b},\quad\Delta s_{d,i}=\frac{2\pi r}{N}\,n_{d,i} $$
$$ x\mathrel{+}=\Delta s\cos\left(\theta+\tfrac{\Delta\theta}2\right),\quad y\mathrel{+}=\Delta s\operatorname{sen}\left(\theta+\tfrac{\Delta\theta}2\right),\quad\theta\mathrel{+}=\Delta\theta $$ # Punto medio: orden 2. Con Euler simple, un círculo se vuelve espiral.

## Dos clases de error
|**Sistemático**|ruedas de diámetro distinto, $b$ mal medida. Se repite: **se calibra**|
|**Aleatorio**|deslizamiento, baches, resolución. Crece con la raíz de la distancia: solo se **acota** con otro sensor|
Un error de rumbo constante $\delta\theta$ produce un desvío lateral $D\operatorname{sen}\delta\theta$: con 1° son 17 cm cada 10 m. Si el rumbo **deriva**, el desvío crece con el cuadrado:
$$ e_{lat}\approx\tfrac12\kappa_eD^2 $$ # κ_e: curvatura falsa. Ruedas con 0,5 % de diferencia y b = 0,3 m: κ_e = 0,017 1/m; a 10 m, 83 cm.

## Cómo crece la incertidumbre
La covarianza se propaga con jacobianos:
$$ P^+=F\,P\,F^T+V\,Q\,V^T,\qquad F=\begin{bmatrix}1&0&-\Delta s\operatorname{sen}\bar\theta\\0&1&\Delta s\cos\bar\theta\\0&0&1\end{bmatrix} $$ # Los términos con Δs son el rumbo convirtiéndose en posición.
La elipse se vuelve una **banana** alargada de través: se sabe cuánto se avanzó, no hacia dónde.

## Calibrar: la prueba del cuadrado (UMBmark)
Recorre un cuadrado de 4 m, cinco veces en cada sentido. Con las dos nubes de puntos finales se separan:
- error de **base** $b$: desvía igual en los dos sentidos (gira de más o de menos en las esquinas);
- error de **diámetros**: curva los lados.
Más simple y casi igual de bueno: 10 m rectos (diámetro) y 10 vueltas sobre sí mismo (base):
$$ b_{real}=b_{usada}\,\frac{\theta_{calculado}}{\theta_{real}} $$

## Mejorar el rumbo
Un giroscopio de pocos dólares da mejor $\Delta\theta$ que las ruedas. Combinación típica: **avance de los encoders, giro del giroscopio.** Mejora diez veces la odometría.

## Otras odometrías
Visual (cámara), láser (emparejar barridos), inercial. Todas integran: todas derivan. Se comparan en **% de la distancia**: ruedas 1–5 %, visual 0,5–2 %, láser 0,2–1 %.

## Detalles de código
Lee los encoders **a la vez**, usa ¦int32_t¦ y resta (el desbordamiento se arregla solo), y envuelve θ.`,
form: [[R`\Delta\theta=(\Delta s_d-\Delta s_i)/b`, 'Giro'], [R`x\mathrel{+}=\Delta s\cos(\theta+\Delta\theta/2)`, 'Punto medio'], [R`e_{lat}\approx\frac12\kappa_eD^2`, 'Desvío por curvatura falsa'], [R`P^+=FPF^T+VQV^T`, 'Propagación de la incertidumbre']],
ejemplo: { t: 'Calibrar un robot con dos pruebas', d: { r: 32.5, N: 1320, b: 150, nd: 65200, ni: 64850, real: 10.12, th: 3528, D: 10 }, c: ({ r, N, b, nd, ni, real, th, D }) => { const k = (2 * Math.PI * r) / N, sd = (nd * k) / 1000, si = (ni * k) / 1000, s = (sd + si) / 2, kr = real / s, dth = (sd - si) / (b / 1000), br = (b * th) / 3600; return { k, sd, si, s, kr, r2: r * kr, dth: (dth * 180) / Math.PI, y: 0.5 * dth * D, br, bp: 100 * (br / b - 1), kap: dth / D, d2: 100 * (sd / si - 1), gy: (0.5 * ((0.5 * Math.PI) / 180) * D) * 100 }; }, x: R`
**Datos.** Rueda nominal {{r}} mm, {{N}} pulsos por vuelta, base nominal {{b}} mm.
**Resolución:** $2\pi r/N={{k:4}}$ mm por pulso.
**Prueba 1: 10 m "rectos".** Encoders: {{nd}} y {{ni}} pulsos → {{sd:3}} y {{si:3}} m. Promedio {{s:3}} m; la cinta métrica dice {{real}} m.
$$ r_{corr}={{r}}\times\frac{ {{real}} }{ {{s:3}} }={{r2:2}}\ \text{mm} $$
**Diferencia entre ruedas:** {{d2:2}} %. Parece nada, pero la odometría cree que giró {{dth:0}}° y se desvió {{y:2}} m. Si el robot realmente fue derecho, esa diferencia es **de diámetros**, y se corrige con un factor por rueda.
**Prueba 2: 10 vueltas** (3600° reales). La odometría cuenta {{th}}°.
$$ b_{corr}={{b}}\times\frac{ {{th}} }{3600}={{br:1}}\ \text{mm} $$
{{bp:1}} %: el contacto real de una rueda ancha no está en su centro.
**Con giroscopio.** Una deriva de 0,5° en esos 10 m daría {{gy:0}} cm de desvío.
**Interpretación.** Una hora de calibración mejora más que cambiar de sensores. Lo que queda después es azar, y para eso hay que **mirar afuera**.` },
lab: ['odometria', { L: 2, sen: 'ant', Ed: 1, Eb: 0, sl: 2, cd: 0, cb: 0 }, ['Con error de diámetro, ¿el cuadrado se curva o no cierra?', 'Repite con error de base y cambia el sentido de giro.', 'Corrige con cd y cb hasta cerrar el cuadrado: lo que queda es azar.']],
ej: [
{ n: 1, g: (r) => ({ r: r.e(25, 80, 5), N: r.de([400, 720, 1320, 2048]), n: r.e(1, 40) * 100, b: r.e(150, 400, 10), k: r.e(-20, 20) }), x: d => `Ruedas de ${d.r} mm de radio, ${d.N} pulsos por vuelta, base de ${d.b} mm. En un tramo se cuentan ${d.n + d.k} pulsos en la derecha y ${d.n} en la izquierda. ¿Cuánto avanzó y giró el robot?`, p: [['s', 'Avance', 'mm'], ['t', 'Giro', '°']], piso: { t: 0.03 }, s: ({ r, N, n, b, k }) => { const q = (2 * Math.PI * r) / N; return { s: q * (n + k / 2), t: (((q * k) / b) * 180) / Math.PI }; }, h: ['Pulsos → mm con $2\\pi r/N$.'], y: R`{{s:1}} mm y {{t:2}}°.`, m: [[({ r, N, n, k }) => ({ s: (r / N) * (n + k / 2) }), 'Falta el $2\\pi$.']] },
{ n: 2, g: (r) => ({ D: r.e(5, 50, 5), t: r.e(5, 40, 5) / 10, e: r.e(2, 20) / 10, b: r.e(15, 50, 5) }), x: d => `Un robot avanza ${d.D} m. a) Con un error de rumbo constante de ${f(d.t, 1)}°, ¿qué desvío lateral acumula? b) Con ruedas que difieren ${f(d.e, 1)} % en diámetro (base ${d.b} cm), ¿qué desvío produce la curvatura falsa?`, p: [['a', 'Rumbo', 'm'], ['c', 'Diámetro', 'm']], s: ({ D, t, e, b }) => ({ a: D * Math.sin((t * Math.PI) / 180), c: ((0.5 * e) / b) * D * D, }), h: ['$D\\operatorname{sen}\\delta\\theta$.', '$\\kappa_e=\\epsilon/b$ y $\\tfrac12\\kappa_eD^2$.'], y: R`{{a:3}} m contra {{c:2}} m (aproximación de ángulo pequeño).`, m: [[({ D, e, b }) => ({ c: (e / b) * D }), 'Ese es el rumbo final, en radianes. El desvío integra: $\\tfrac12\\kappa_eD^2$.']] },
{ n: 3, g: (r) => ({ b: r.e(150, 400, 10), v: r.e(5, 20), e: r.e(-8, 8), R: r.e(980, 1020, 4) / 100, s: r.e(985, 1015, 5) / 100, q: r.e(1, 9) }), x: d => `Un robot con base nominal ${d.b} mm gira ${d.v} vueltas exactas; su odometría suma ${d.v * 360 + d.e * d.v * 3}°. a) ¿Base corregida? b) En una recta la odometría dice ${f(d.s, 2)} m y la cinta ${f(d.R, 2)} m: ¿por qué factor se multiplica el radio? c) Si la varianza del rumbo es (${d.q}°)², ¿qué desviación lateral hay tras 8 m con ese rumbo?`, p: [['B', 'Base', 'mm', 0.003], ['k', 'Factor', '', 0.002], ['y', 'Lateral', 'cm']], s: ({ b, v, e, R, s, q }) => ({ B: b * (1 + (3 * e) / 360), k: R / s, y: (800 * q * Math.PI) / 180 }), h: ['$b\\,\\theta_{calc}/\\theta_{real}$.', 'Real entre calculado.', '$D\\,\\sigma_\\theta$.'], y: R`{{B:1}} mm; {{k:4}}; {{y:1}} cm.`, m: [[({ b, e }) => ({ B: b / (1 + (3 * e) / 360) }), 'Al revés: si la odometría cuenta de más, la base debe **crecer**.']] },
],
falla: { t: 'un robot que cierra el cuadrado en un sentido y en el otro no', x: 'Al recorrer un cuadrado hacia la izquierda, el robot termina donde empezó. Hacia la derecha, termina a 60 cm. Se había calibrado solo hacia la izquierda.', q: '¿Qué ocurrió?', l: ['Un encoder está roto', 'Dos errores (base y diámetros) se compensaban en un sentido y se suman en el otro', 'El suelo tiene pendiente', 'Fricción'], ok: 1, si: 'Por eso UMBmark exige los dos sentidos. Calibrar con una sola prueba ajusta la combinación, no las causas.', no: ['Fallaría también a la izquierda.', '', 'Afectaría a los dos.', 'Daría dispersión, no un error fijo.'] },
preg: [
{ q: 'El error que más daño hace a la larga es el de…', o: ['distancia', 'rumbo', 'tiempo', 'voltaje'], ok: 1, si: 'Se multiplica por todo lo que avances después.', no: '¿Cuál crece con la distancia futura?' },
{ q: 'La incertidumbre de una odometría pura…', o: ['se estabiliza', 'crece sin límite', 'baja con el tiempo', 'es cero al volver'], ok: 1, si: 'Solo una medida externa la reduce.', no: '¿Hay algo que corrija los pasos anteriores?' },
{ q: 'La combinación barata más eficaz es…', o: ['dos encoders por rueda', 'avance de ruedas y giro de giroscopio', 'solo acelerómetro', 'solo magnetómetro'], ok: 1, si: 'Cada sensor hace lo que mejor sabe.', no: '¿Qué mide mal cada uno?' },
],
explica: { q: 'Explica con la caminata a ciegas por qué girar un poco mal es peor que medir mal un paso.', claves: ['Un paso mal medido es un error de centímetros, una vez.', 'Un giro mal medido desvía todos los pasos que siguen.', 'Cuanto más caminas, más lejos quedas.', 'Abrir los ojos un instante lo corrige.'] },
uso: R`
- **Base de toda navegación móvil.**
- **Aspiradoras y cortadoras de césped.**
- **Exploradores marcianos:** ruedas más visión.
- **Autos:** en túneles, cuando no hay GPS.`,
ref: [['siegwart', 'Odometría y propagación del error'], ['thrun', 'Modelos de movimiento'], ['siciliano', 'Localización odométrica']],
};
