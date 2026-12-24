import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
A 120 km/h un auto recorre 33 metros cada segundo. Parpadeas, y avanzaste diez metros a ciegas.

El 99 % de conducir es fácil. Un estudiante de posgrado puede hacer que un auto siga una carretera despejada en un fin de semana. El otro 1 % (la bolsa que parece piedra, el niño detrás del camión, el policía que contradice el semáforo) lleva décadas y miles de millones, y **aún no termina**.`,
teoria: R`
## Agarre: todo pasa por cuatro parches
Cada llanta toca el piso en un área como tu mano. Lo que puede hacer está limitado por el **círculo de fricción**:
$$ \sqrt{a_x^2+a_y^2}\le\mu g $$ # Seco ≈ 0,9; mojado ≈ 0,5; hielo ≈ 0,1. Si frenas al máximo, no queda nada para girar.
$$ v_{max}=\sqrt{\mu gR},\qquad d_{parar}=v\,t_r+\frac{v^2}{2\mu g} $$

## Modelo de bicicleta dinámico
A baja velocidad basta el cinemático. A partir de unos 40 km/h la llanta **desliza un poco**: ángulo de deriva α, fuerza $F_y\approx C_\alpha\,\alpha$.
$$ m(\dot v_y+v_xr)=F_f+F_r,\qquad I_z\dot r=aF_f-bF_r $$
$$ \delta=\frac LR+K_{us}\,\frac{v^2}{R},\qquad K_{us}=\frac mL\left(\frac b{C_f}-\frac a{C_r}\right) $$ # K > 0: subvirador (pide más volante al acelerar, estable). K < 0: sobrevirador, inestable por encima de una velocidad crítica.

## Seguir el camino
|**Persecución pura**|apunta a un punto adelante; simple, recorta curvas|
|**Stanley**|error lateral + rumbo en el eje delantero|
|**LQR / MPC**|modelo dinámico, límites y anticipación de la curvatura|
La anticipación (prealimentar $\kappa$) quita la mayor parte del error; el retardo total debe compensarse prediciendo.

## Planear entre otros
En coordenadas de **Frenet** (avance $s$, desvío $d$), con polinomios de quinto grado que se evalúan por comodidad, distancia y reglas. O un MPC que ve a los demás como restricciones que se mueven.
**Predecir** a otros es lo difícil: no hay una trayectoria futura, hay varias, con probabilidad, y dependen de **lo que tú hagas**.

## Cuánto espacio dejar
$$ d_{min}=v_rt_r+\frac{v_r^2}{2a_{min}}-\frac{v_f^2}{2a_{max}} $$ # Distancia segura al de adelante si frena a fondo (caso longitudinal del modelo RSS, simplificado: sin acelerar durante la reacción).

## Sensores que se cubren
Cámara (significado, sin distancia directa), radar (velocidad y lluvia), lidar (geometría), IMU + GNSS RTK, mapa. Fallan en condiciones **distintas**: de eso se trata.

## Niveles SAE
|0–2|la persona conduce, siempre atenta|
|3|el sistema conduce en ciertas condiciones; la persona debe retomar|
|4|sin persona, **dentro de su dominio** (zona, clima, velocidad)|
|5|en todas partes. No existe|
!ojo El nivel 3 tiene una trampa humana: nadie vigila bien algo que casi nunca falla.

## Demostrar que es seguro
Para mostrar con 95 % de confianza una tasa menor que un accidente mortal cada $10^8$ km harían falta $3\cdot10^8$ km **sin ninguno**. Imposible solo rodando: por eso simulación, escenarios, y un **argumento de seguridad** (ISO 26262 para fallos; ISO 21448, SOTIF, para cuando nada falla y aun así se equivoca).
!abierto Casos raros, negociación con humanos, y verificar componentes aprendidos.

## Ruta para seguir
Robot móvil a escala 1:10 → persecución pura → MPC → SLAM → CARLA o Gazebo → percepción aprendida.`,
form: [[R`d=v\,t_r+\frac{v^2}{2\mu g}`, 'Distancia de parada'], [R`v=\sqrt{\mu gR}`, 'Velocidad límite en curva'], [R`\delta=\frac LR+K_{us}\frac{v^2}{R}`, 'Volante en régimen'], [R`K_{us}=\frac mL\left(\frac b{C_f}-\frac a{C_r}\right)`, 'Gradiente de subviraje']],
ejemplo: { t: '¿Puede ver lo bastante lejos?', d: { v: 100, tr: 0.5, ms: 0.9, mw: 0.45, Rl: 120, m: 1500, a: 1.2, b: 1.5, Cf: 80, Cr: 85, R: 250, h: 8 }, c: ({ v, tr, ms, mw, Rl, m, a, b, Cf, Cr, R }) => { const u = v / 3.6, g = 9.81, d = (q) => u * tr + (u * u) / (2 * q * g), L = a + b, K = (m / L) * (b / (Cf * 1000) - a / (Cr * 1000)), de = L / R + (K * u * u) / R, vw = (() => { const A = 1 / (2 * mw * g), B = tr; return (-B + Math.sqrt(B * B + 4 * A * Rl)) / (2 * A); })(); return { u, d1: d(ms), d2: d(mw), pr: u * tr, vw: vw * 3.6, L, K: 1000 * K, d0: ((L / R) * 180) / Math.PI, de: (de * 180) / Math.PI, ay: (u * u) / R, nu: (u * u) / R / g, vm: 3.6 * Math.sqrt(mw * g * R), rem: Math.sqrt(Math.max(0, (mw * g) ** 2 - ((u * u) / R) ** 2)), lat: u * 0.1, x: Rl - d(ms), h2: 0.5 * 0.1 * 0.1 }; }, x: R`
**Escena.** Autopista a {{v}} km/h ({{u:1}} m/s). El lidar ve bien objetos oscuros hasta {{Rl}} m. Percibir, decidir y actuar toma {{tr}} s: {{pr:0}} m.
**Piso seco** (μ = {{ms}}): para en {{d1:0}} m. Sobran {{x:0}}. ✓
**Mojado** (μ = {{mw}}): **{{d2:0}} m**. Todavía cabe, pero justo: máximo {{vw:0}} km/h con ese alcance. Un sistema honesto **baja la velocidad cuando llueve**; no por el agua en el sensor, sino por la fricción.
**Curva de {{R}} m** a esa velocidad: $a_y={{ay:2}}$ m/s² ({{nu:2}} g). En mojado, el límite son {{vm:0}} km/h. Va dentro. ¿Y si hay que frenar **en** la curva?
$$ a_{x,max}=\sqrt{(0{,}45\,g)^2-{{ay:2}}^2}={{rem:2}}\ \text{m/s}^2 $$
Siete décimas partes del frenado recto. El planificador debe saberlo **antes** de entrar.
**¿Cuánto volante?** $L/R$ da {{d0:2}}°. Con $K_{us}={{K:2}}\cdot10^{-3}$ rad·s²/m:
$$ \delta=\frac{2{,}7}{250}+K_{us}\frac{v^2}{R}={{de:2}}° $$
Un control que use solo la geometría se queda corto y se abre en la curva. Con prealimentación dinámica, el error lateral casi desaparece.
**Latencia de 100 ms** sin compensar: {{lat:1}} m de atraso. Se predice el estado hasta el instante en que la orden **llega** a la rueda.
**Interpretación.** Velocidad, clima y alcance del sensor son una sola ecuación. Quien los decide por separado choca.` },
lab: ['vehiculo', { e: 'dob', c: 'pre', v: 60, mu: 0.9, k: 1.5, Ld: 10, re: 80, d: 55 }, ['Compara persecución pura, Stanley y con anticipación.', 'Baja el agarre a 0,4: ¿a qué velocidad se pierde?', 'Sube el retardo a 250 ms y mira la oscilación.']],
ej: [
{ n: 1, g: (r) => ({ v: r.e(30, 130, 5), t: r.e(2, 15) / 10, m: r.de([0.15, 0.35, 0.5, 0.7, 0.9]) }), x: d => `Un vehículo a ${d.v} km/h reacciona en ${f(d.t, 1)} s con agarre μ = ${f(d.m, 2)}. ¿Distancia de parada? ¿Qué parte se recorre antes de frenar?`, p: [['d', 'Parada', 'm'], ['r1', 'Antes de frenar', 'm']], s: ({ v, t, m }) => { const u = v / 3.6; return { d: u * t + (u * u) / (19.62 * m), r1: u * t }; }, h: ['Pasa a m/s.'], y: R`{{d:1}} m, de ellos {{r1:1}} sin frenar.`, m: [[({ v, t, m }) => ({ d: v * t + (v * v) / (19.62 * m), r1: v * t }), 'Divide los km/h entre 3,6.']] },
{ n: 2, g: (r) => ({ R: r.e(20, 400, 10), m: r.de([0.2, 0.4, 0.6, 0.9]), k: r.e(40, 95, 5) }), x: d => `Curva de ${d.R} m, μ = ${f(d.m, 1)}. ¿Velocidad límite en km/h? Si va al ${d.k} % de esa velocidad, ¿qué aceleración de frenado queda disponible (círculo de fricción)?`, p: [['v', 'Límite', 'km/h'], ['a', 'Frenado', 'm/s²']], s: ({ R, m, k }) => { const g = 9.81, u = Math.sqrt(m * g * R), ay = (u * k / 100) ** 2 / R; return { v: 3.6 * u, a: Math.sqrt((m * g) ** 2 - ay * ay) }; }, h: ['$a_y=v^2/R$.', '$a_x=\\sqrt{(\\mu g)^2-a_y^2}$.'], y: R`{{v:1}} km/h; quedan {{a:2}} m/s².`, m: [[({ R, m, k }) => ({ v: Math.sqrt(m * 9.81 * R), a: m * 9.81 * (1 - (k / 100) ** 2) }), 'Es un **círculo**: se combinan con Pitágoras. Y la velocidad, en km/h.']] },
{ n: 3, g: (r) => ({ m: r.e(1000, 2200, 100), a: r.e(10, 15) / 10, b: r.e(12, 18) / 10, f1: r.e(55, 110, 5), r1: r.e(60, 120, 5), R: r.e(50, 400, 25), v: r.e(40, 120, 10) }), x: d => `Auto de ${d.m} kg, a = ${f(d.a, 1)} m, b = ${f(d.b, 1)} m, C_f = ${d.f1} kN/rad y C_r = ${d.r1} kN/rad. ¿Gradiente de subviraje, en 10⁻³ rad·s²/m? ¿Ángulo de rueda en una curva de ${d.R} m a ${d.v} km/h? ¿Subvira o sobrevira?`, p: [['K', '$K_{us}$', '10⁻³'], ['d', 'Ángulo', '°'], ['q', 'Tendencia', '', [['s', 'Subvirador'], ['o', 'Sobrevirador']]]], piso: { K: 0.02, d: 0.03 }, s: ({ m, a, b, f1, r1, R, v }) => { const L = a + b, K = (m / L) * (b / f1 - a / r1), u = v / 3.6; return { K, d: ((L / R + (K / 1000) * u * u / R) * 180) / Math.PI, q: K >= 0 ? 's' : 'o' }; }, h: ['Con C en kN/rad, K sale directamente en 10⁻³.'], y: R`K = {{K:2}}·10⁻³; δ = {{d:2}}°.`, m: [[({ m, a, b, f1, r1 }) => ({ K: (m / (a + b)) * (a / f1 - b / r1) }), 'Adelante carga la distancia **b** al eje trasero, y viceversa.']] },
],
falla: { t: 'un auto autónomo que frena de golpe ante un puente', x: 'El radar detecta un objeto fijo a 90 m en la vía: es la estructura del puente. Para evitar esos frenazos, el equipo filtra **todos** los objetos inmóviles del radar.', q: '¿Qué riesgo acaban de crear?', l: ['Ninguno', 'Ahora ignorará un vehículo detenido de verdad: hay que resolverlo fusionando con cámara o lidar', 'Gastará más batería', 'Frenará más'], ok: 1, si: 'Arreglar un falso positivo borrando la clase entera crea el falso negativo peligroso.', no: ['¿Qué otra cosa está inmóvil en una vía?', '', 'No.', 'Al contrario.'] },
preg: [
{ q: 'Al doblar la velocidad, la distancia de **frenado** (sin reacción)…', o: ['se duplica', 'se cuadruplica', 'no cambia', 'crece 50 %'], ok: 1, si: 'v².', no: 'Mira la energía cinética.' },
{ q: 'Nivel 4 significa…', o: ['autonomía en todas partes', 'sin conductor, dentro de un dominio definido', 'asistencia al conductor', 'control de crucero'], ok: 1, si: 'La palabra clave es dominio.', no: '¿Qué lo distingue del 5?' },
{ q: 'Un vehículo sobrevirador por encima de su velocidad crítica es…', o: ['más cómodo', 'inestable: gira cada vez más solo', 'más lento', 'más seguro'], ok: 1, si: 'Por eso los autos de calle se diseñan subviradores.', no: '¿Qué hace δ cuando v crece con K negativo?' },
],
explica: { q: 'Explica por qué un auto autónomo debe ir más despacio cuando llueve, aunque vea perfectamente.', claves: ['Para en mucho más espacio.', 'Debe poder detenerse dentro de lo que ve.', 'El agarre se reparte entre frenar y girar.', 'También hay un tiempo para pensar.'] },
uso: R`
- **Robotaxis, camiones, tractores.**
- **Minas y puertos:** dominio cerrado, ya funciona.
- **Asistencias** (frenado de emergencia).
- **Competencias a escala.**`,
ref: [['lavalle', 'Planificación con restricciones diferenciales'], ['rawlings', 'Control predictivo'], ['thrun', 'Localización y percepción probabilística']],
};
