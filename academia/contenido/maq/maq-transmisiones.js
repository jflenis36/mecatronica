import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Una correa es solo una banda de goma, y mueve desde una máquina de coser hasta el motor de un auto. El truco está en que un lado tira más que el otro. Esa diferencia de tensión, multiplicada por el radio, **es** el par.

Cuando los ejes están lejos, los engranajes no llegan. Aquí entran correas, cadenas y cables.`,
teoria: R`
## Geometría
$$ i=\frac{d_2}{d_1},\qquad L\approx2C+\frac\pi2(d_1+d_2)+\frac{(d_2-d_1)^2}{4C} $$ # C es la distancia entre centros. En dentadas, d = z·p/π.
El **ángulo de abrazo** en la polea pequeña es el que limita:
$$ \beta_1=\pi-2\arcsin\frac{d_2-d_1}{2C} $$ # Si baja de 120°, aleja los ejes o agrega un tensor.

## La correa plana y Euler
Toma un trocito de correa sobre la polea. La fuerza normal es $T\,d\beta$ y la fricción permite que la tensión cambie $dT=\mu T\,d\beta$. Al integrar:
$$ \frac{T_1}{T_2}=e^{\mu\beta},\qquad M=(T_1-T_2)\frac{d_1}2 $$ # Ecuación del cabrestante. Un marinero con tres vueltas detiene un barco.
Con $\mu=0{,}3$ y media vuelta, $T_1/T_2=2{,}6$. En una **correa en V** la cuña multiplica la fricción: $\mu'=\mu/\sin(\theta/2)\approx3\mu$.
!ojo La tensión inicial no se elige "bien fuerte": carga los rodamientos y acorta la vida. Debe ser la justa para que $T_1/T_2$ no pase del límite.

## Correa dentada (síncrona)
No depende de la fricción: no resbala y mantiene la posición. Es la reina en impresoras y robots.
|GT2, paso 2 mm|hasta unos 25 N por cada 6 mm de ancho en uso continuo|
|HTD 5M|cientos de newtons, para brazos y ejes|
Hacen falta **6 dientes engranados** o más. Su límite de precisión es la elasticidad: la rigidez de un tramo es $k=EA/L$, así que un eje largo es más blando. El motor puede estar exacto y la carga, no.

!uso Para medir la tensión, pulsa el tramo libre como una cuerda y lee su nota con el teléfono: $T=4\mu L^2f^2$, con $\mu$ en kg/m y $L$ el largo del tramo.

## Cadena
$$ d=\frac{p}{\sin(180°/z)} $$ # La cadena forma un polígono, no un círculo.
Por eso su velocidad oscila: con 11 dientes, un 4 %; con 21, un 1,1 % (**efecto poligonal**). Soporta mucha carga y suciedad, pero hay que lubricarla y se alarga con el desgaste. Se cambia al 2–3 % de alargamiento.

## Cables y tendones
Un cable de acero sobre polea permite poner los motores lejos de la mano, como tus músculos en el antebrazo. Polea de al menos 20–40 diámetros de cable para que no se fatigue, y **siempre tira**: hacen falta dos tendones, o uno y un resorte.

## Cómo elegir
| Necesitas | Elige |
|-|-|
| Posición exacta, ligero | dentada |
| Que resbale si se traba | plana o en V |
| Mucha carga, ambiente sucio | cadena |
| Actuador lejos de la carga | cable |`,
form: [[R`T_1/T_2=e^{\mu\beta}`, 'Euler (cabrestante)'], [R`M=(T_1-T_2)d/2`, 'Par transmitido'], [R`L\approx2C+\frac\pi2(d_1+d_2)+\frac{(d_2-d_1)^2}{4C}`, 'Longitud'], [R`k=EA/L`, 'Rigidez de un tramo']],
ejemplo: { t: 'El eje X de una impresora rápida', d: { m: 0.45, a: 8, z: 20, p: 2, Ls: 350, T0: 25 }, c: ({ m, a, z, p, Ls, T0 }) => { const d = (z * p) / Math.PI, F = m * a + 2, EA = 9000, k = (2 * EA) / Ls; return { d, F, M: (F * d) / 2, mm: z * p, st: 3200 / (z * p), k, e: (F / k) * 1000, f: Math.sqrt((k * 1000) / m) / 6.283185, tm: F / 2 }; }, x: R`
**Datos.** Carro de {{m}} kg que acelera a {{a}} m/s², 2 N de fricción. Correa GT2 de 6 mm, polea de {{z}} dientes, tramos de {{Ls}} mm a cada lado, tensada a {{T0}} N. Rigidez medida de la correa: $EA\approx9000$ N.
**Incógnitas.** Par, resolución, error elástico y frecuencia propia.

**Polea.** $d=zp/\pi={{d:2}}$ mm; avanza {{mm}} mm por vuelta. Con 3200 micropasos: {{st:0}} por milímetro.
**Fuerza y par.** $F=ma+2={{F:1}}$ N; $M=Fd/2={{M:1}}$ N·mm.
**Tensado.** Un tramo gana $F/2$ y el otro lo pierde: con {{T0}} N ninguno se afloja (hacen falta más de {{tm:1}} N).
**Elasticidad.** Mientras los dos tramos están tensos, trabajan juntos: $k=2EA/L={{k:0}}$ N/mm. Error al acelerar: {{e:0}} µm.
**Frecuencia propia.** $\frac1{2\pi}\sqrt{k/m}={{f:0}}$ Hz.
**Interpretación.** El par es ridículo para el motor. Los límites reales son esos {{e:0}} µm y la oscilación a {{f:0}} Hz: son los "fantasmas" que se ven junto a cada esquina de la pieza impresa.` },
lab: ['correa', { t: 'pl', d1: 50, d2: 120, C: 220, mu: 0.3, T2: 40, M: 1.5, n: 900 }, ['Sube el par hasta que patine. ¿Qué cociente de tensiones había?', 'Acerca los ejes: mira el ángulo de abrazo de la polea pequeña.', 'Cambia de plana a en V con los mismos datos. ¿Cuánto par más admite?']],
ej: [
{ n: 1, g: (r) => ({ a: r.e(40, 100, 10), b: r.e(110, 250, 10), C: r.e(250, 600, 50) }), x: 'Dos poleas de {{a}} y {{b}} mm están a {{C}} mm. Halla el largo aproximado de la correa y el ángulo de abrazo de la pequeña.', p: [['L', '$L$', 'mm'], ['B', '$\\beta_1$', '°']], s: ({ a, b, C }) => ({ L: 2 * C + (Math.PI / 2) * (a + b) + (b - a) ** 2 / (4 * C), B: 180 - 2 * Math.asin((b - a) / (2 * C)) * 57.29578 }), h: ['Usa las dos fórmulas de geometría.'], y: R`$L={{L:0}}$ mm y $\beta_1={{B:1}}$°.`, m: [[(d, s) => ({ B: 360 - s.B }), 'Ese es el abrazo de la polea grande.']] },
{ n: 2, g: (r) => ({ mu: r.e(0.2, 0.5, 0.05), b: r.e(140, 200, 10), T: r.e(50, 300, 25), d: r.e(40, 160, 20) }), x: d => `Una correa plana con $\\mu=${f(d.mu)}$ abraza ${d.b}° una polea de ${d.d} mm. El lado flojo está a ${d.T} N. ¿Qué par máximo transmite sin patinar? ¿Qué carga recibe el eje si los tramos fueran paralelos?`, p: [['M', 'Par', 'N·m'], ['F', 'Carga en el eje', 'N']], s: ({ mu, b, T, d }) => { const k = Math.exp((mu * b) / 57.29578); return { M: (T * (k - 1) * d) / 2000, F: T * (k + 1), k }; }, h: ['$T_1=T_2e^{\\mu\\beta}$ con β en radianes.', 'El eje siente la suma, el par la diferencia.'], y: R`$T_1/T_2={{k:2}}$. $M=(T_1-T_2)\frac d2={{M:2}}$ N·m; eje: {{F:0}} N.`, m: [[(d, s) => ({ M: (d.T * s.k * d.d) / 2000 }), 'El par sale de la diferencia de tensiones.']] },
{ n: 3, g: (r) => ({ z: r.e(16, 40, 2), k: r.de([[2, 'GT2'], [3, 'HTD 3M'], [5, 'HTD 5M']]), m: r.e(0.5, 5, 0.5), a: r.e(2, 15), v: r.e(0.2, 2, 0.2) }), x: d => `Un eje lineal ${d.k[1]} (paso ${d.k[0]} mm) con polea de ${d.z} dientes mueve ${f(d.m)} kg con aceleración de ${d.a} m/s² hasta ${f(d.v)} m/s. Sin fricción, halla el par del motor y las rpm.`, p: [['T', 'Par', 'N·m'], ['n', 'Velocidad', 'rpm']], s: ({ z, k, m, a, v }) => ({ T: (m * a * z * k[0]) / 2000 / Math.PI, n: (v * 60000) / (z * k[0]) }), h: ['Una vuelta avanza $z\\,p$ milímetros.', '$T=F\\,zp/2\\pi$.'], y: R`$T=\frac{ma\,zp}{2\pi}={{T:3}}$ N·m. $n=\frac{v}{zp}={{n:0}}$ rpm.`, m: [[({ z, k, m, a }) => ({ T: (m * a * z * k[0]) / 1000 }), 'Falta dividir entre 2π: el radio es $zp/2\\pi$.']] },
],
falla: { t: 'una correa dentada que salta dientes', x: 'Un eje vertical con correa GT2 y polea de 16 dientes pierde posición solo al frenar bajando. Se aumentó la corriente del motor y ahora falla más. La correa se siente floja en un tramo al frenar.', q: '¿Qué está pasando?', l: ['El motor pierde pasos por falta de par', 'Falta tensión: el tramo flojo se destensa y la correa trepa sobre los dientes', 'La correa está demasiado tensa', 'El driver se calienta'], ok: 1, si: 'Más corriente permite frenar más fuerte y empeora el salto. La tensión debe superar la mitad de la fuerza máxima.', no: ['Al dar más corriente habría mejorado.', '', 'Entonces no se vería floja.', 'No explicaría el tramo destensado.'] },
preg: [
{ q: 'Un marinero da una vuelta más de cuerda al poste. ¿Qué pasa con la fuerza que puede sostener?', o: ['Crece un poco', 'Se multiplica por un factor fijo con cada vuelta', 'Se duplica exactamente', 'No cambia'], ok: 1, si: 'Es exponencial: con μ = 0,3, 6,6 veces por vuelta.', no: 'Mira la forma $e^{\\mu\\beta}$.' },
{ q: '¿Qué correa eliges para que un taladro no se destruya al trabarse?', o: ['Dentada', 'En V, que puede patinar', 'Cadena', 'Engranajes'], ok: 1, si: 'El patinaje actúa como fusible mecánico.', no: 'Se busca que algo ceda sin romperse.' },
{ q: '¿Por qué un eje de correa largo es menos preciso?', o: ['Pesa más', 'Su rigidez es inversamente proporcional al largo', 'Tiene más dientes', 'Gira más lento'], ok: 1, si: 'La correa es un resorte: $k=EA/L$.', no: 'Es la misma fórmula de una barra a tracción.' },
],
explica: { q: 'Explica por qué hay que tensar una correa y por qué tampoco conviene pasarse.', claves: ['El par sale de que un lado tira más que el otro.', 'La fricción limita cuánto puede diferir un lado del otro.', 'Sin tensión inicial, el lado flojo se suelta y la correa patina o salta.', 'Con demasiada, sufren los rodamientos y la correa se gasta.'] },
uso: R`
- **Impresoras y CNC ligeras:** correa dentada y rigidez del tramo.
- **Brazos:** motores en la base y correas hasta el codo.
- **Manos robóticas:** tendones.
- **Transportadores:** cadena o banda con tensor.`,
ref: [['shigley', 'Elementos mecánicos flexibles'], ['mtm', 'Poleas, correas y cadenas en proyectos']],
};
