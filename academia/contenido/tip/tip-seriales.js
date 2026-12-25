import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Tu brazo es un robot serial: hombro, codo, muñeca, uno detrás de otro. Llega a muchos lugares, pero paga un precio: el hombro **carga con todo lo que viene después**, y cada pequeño error del hombro se amplifica hasta la mano.

Elegir un robot serial es decidir cuánto alcance quieres y cuánto estás dispuesto a pagar por él.`,
teoria: R`
## Las cuatro familias
| Tipo | Primeros ejes | Volumen | Fuerte en |
|-|-|-|-|
| **Cartesiano** | P P P | caja | tamaño y exactitud, CNC, pórticos |
| **SCARA** | R R P | cilindro hueco | ensamblaje vertical, muy rápido |
| **Articulado** | R R R + muñeca | casi esfera | versatilidad; soldar, pintar |
| **Cilíndrico / polar** | R P P / R R P | anillo | histórico, carga de máquinas |
El SCARA es blando de lado y rígido en vertical: justo lo que pide **meter una pieza desde arriba**.

## La cadena de pesos
Con el brazo horizontal, cada motor sostiene lo de afuera:
$$ \tau_i=g\sum_{j\ge i}m_j\,(x_j-x_i)+g\,m_{carga}(x_{mano}-x_i) $$ # Incluye el peso de los motores siguientes. Por eso los de la muñeca van pequeños o cerca del codo.
Regla dura: alargar un brazo un 20 % sube el par del hombro alrededor de 40 % (la masa también crece).
**Relación carga/peso:** industrial típico 1:10 a 1:20; colaborativos 1:3 a 1:7; tu brazo, cerca de 1:1.

## Errores y rigidez en serie
$$ \delta_{mano}\approx\sqrt{\sum(r_i\,\delta\theta_i)^2},\qquad\frac{1}{k_{mano}}=\sum\frac{r_i^2}{k_i} $$ # r_i: distancia de cada eje a la mano. El hombro domina en las dos.

## Muñeca y singularidades
Muñeca **esférica**: tres ejes que se cruzan, inversa cerrada. Las tres singularidades de siempre: hombro (muñeca sobre el eje 1), codo (estirado) y muñeca (ejes 4 y 6 alineados).

## Lo que dice una hoja de datos
|**Repetibilidad**|±0,02–0,05 mm: lo que se dispersa al volver|
|**Exactitud**|0,2–1 mm: rara vez la anuncian|
|**Carga nominal**|con el centro a cierta distancia de la brida: mira el diagrama|
|**Momento e inercia de muñeca**|se exceden antes que la carga, con herramientas largas|
|**Ciclo 25-300-25**|subir 25, ir 300, bajar 25 mm y volver, con 1 kg|
!ojo "Carga 5 kg" con una pinza de 1,5 kg deja 3,5 kg para la pieza.

## Colaborativos
Pares limitados, bordes redondeados, sensores de par o corriente. **El robot no es seguro por sí solo**: la aplicación lo es o no. Un colaborativo con un cuchillo no colabora.

## Diseñar uno propio
1. Tarea: carga, alcance, ciclo, error admisible.
2. Largo de eslabones parecido ($L_1\approx L_2$).
3. Desde la mano hacia la base: masa, par, motor, y otra vez.
4. Contrapeso o resorte en el hombro: descuenta la gravedad.
5. Transmisión por correa para dejar motores atrás.`,
form: [[R`\tau_i=g\sum m_j(x_j-x_i)`, 'Par de sostén'], [R`1/k=\sum r_i^2/k_i`, 'Flexibilidad en serie'], [R`\delta=\sqrt{\sum(r_i\delta\theta_i)^2}`, 'Error aleatorio en la mano']],
ejemplo: { t: 'Dimensionar un brazo de escritorio de 3 ejes', d: { L1: 0.25, L2: 0.25, P: 0.5, mp: 0.2, m2: 0.25, mc: 0.35, m1: 0.3, dt: 0.15 }, c: ({ L1, L2, P, mp, m2, mc, m1, dt }) => { const g = 9.81, t2 = g * ((P + mp) * L2 + m2 * L2 / 2), w = P + mp + m2 + mc, t1 = g * ((P + mp) * (L1 + L2) + m2 * (L1 + L2 / 2) + mc * L1 + m1 * L1 / 2), t1b = g * ((P + mp) * (L1 + L2) + m2 * (L1 + L2 / 2) + m1 * L1 / 2), D = Math.PI / 180, e1 = 500 * dt * D, e2 = 250 * dt * D; return { t2, t1, t1b, ah: 100 * (1 - t1b / t1), d1: 2 * t1, d2: 2 * t2, kg1: 2 * t1 / 0.0980665, e1, e2, e: Math.hypot(e1, e2), pl: 100 * g * P * (L1 + L2) / t1, w: m1 + mc + m2 + mp }; }, x: R`
**Datos.** Dos eslabones de {{L1:2}} m; pieza de {{P}} kg; pinza {{mp}} kg; antebrazo {{m2}} kg; motor del codo {{mc}} kg en el codo; brazo {{m1}} kg.
**Codo** (horizontal, estirado): $\tau_2=9{,}81\,[(0{,}5+0{,}2)0{,}25+0{,}25(0{,}125)]={{t2:2}}$ N·m.
**Hombro:** suma el motor del codo y los dos eslabones: $\tau_1={{t1:2}}$ N·m.
**La pieza es solo el {{pl:0}} % de ese par.** El resto es el propio robot.
**Con margen 2** para acelerar: {{d2:1}} y {{d1:1}} N·m. En servos se anuncia en kg·cm: el hombro pide {{kg1:0}} kg·cm.
**Mover el motor del codo al hombro** (correa): $\tau_1$ baja a {{t1b:2}} N·m, {{ah:0}} % menos.
**Exactitud.** Con ±{{dt}}° por eje: hombro {{e1:2}} mm, codo {{e2:2}} mm, juntos ±{{e:1}} mm.
**Interpretación.** Primero se quita peso lejos de la base; después se compra motor. En el orden contrario, cada motor más grande obliga a otro más grande.` },
lab: ['manipulador', { m: 'dir', q1: 20, q2: 70, q3: -50, q4: 10, q5: 50, q6: 0, x: 0.5, y: 0.15, z: 0.35, pit: 180, ma: true }, ['Estira el codo: ¿qué singularidad aparece?', 'Con q5 = 0, mueve q4 y q6 en sentidos contrarios: ¿qué pasa con la mano?', 'En modo inverso, busca el borde del alcance con la pinza hacia abajo.']],
ej: [
{ n: 1, g: (r) => ({ P: r.e(1, 10), t: r.e(3, 20) / 10, L: r.e(4, 12) / 10, k: r.e(2, 9) }), x: d => `Un robot dice "carga ${d.P + d.k} kg". La pinza pesa ${f(d.t, 1)} kg. a) ¿Cuánto queda para la pieza? b) ¿Qué par hace la carga nominal completa en el hombro con ${f(d.L, 1)} m de alcance?`, p: [['m', 'Pieza', 'kg'], ['T', 'Par', 'N·m']], s: ({ P, t, L, k }) => ({ m: P + k - t, T: (P + k) * 9.81 * L }), h: ['Resta la herramienta.', '$mgL$.'], y: R`{{m:1}} kg y {{T:1}} N·m.`, m: [[({ P, k, L }) => ({ T: (P + k) * L }), 'Falta multiplicar por g.']] },
{ n: 2, g: (r) => ({ a: r.e(20, 50, 5), b: r.e(20, 50, 5), p: r.e(5, 40, 5) / 10, u: r.e(2, 15) / 10, v: r.e(2, 15) / 10, c: r.e(2, 12) / 10 }), x: d => `Brazo horizontal de ${d.a} y ${d.b} cm. Eslabones uniformes de ${f(d.u, 1)} y ${f(d.v, 1)} kg, motor del codo de ${f(d.c, 1)} kg y ${f(d.p, 1)} kg en la mano. ¿Par en codo y hombro?`, p: [['t2', 'Codo', 'N·m'], ['t1', 'Hombro', 'N·m']], s: ({ a, b, p, u, v, c }) => { const g = 0.0981; return { t2: g * (p * b + (v * b) / 2), t1: g * (p * (a + b) + v * (a + b / 2) + c * a + (u * a) / 2) }; }, h: ['Cada masa por su distancia horizontal al eje.'], y: R`{{t2:2}} y {{t1:2}} N·m.`, m: [[({ a, b, p, u, v }) => ({ t1: 0.0981 * (p * (a + b) + v * (a + b / 2) + (u * a) / 2) }), 'Olvidaste el motor del codo: también lo carga el hombro.']] },
{ n: 3, g: (r) => ({ L: r.e(3, 9) / 10, a: r.e(3, 9) / 10, k: r.e(5, 60, 5), q: r.e(5, 60, 5), F: r.e(10, 100, 10) }), x: d => `Los ejes de hombro y codo quedan a ${f(d.L + d.a, 1)} m y ${f(d.L, 1)} m de la mano, con rigideces de ${d.k} y ${d.q} kN·m/rad. ¿Qué rigidez tiene la mano (N/mm) y cuánto cede con ${d.F} N?`, p: [['K', 'Rigidez', 'N/mm'], ['d2', 'Flecha', 'mm']], s: ({ L, a, k, q, F }) => { const c = ((L + a) ** 2 / k + L ** 2 / q) / 1000; return { K: 1 / c / 1000, d2: F * c * 1000 }; }, h: ['$1/k=\\sum r_i^2/k_i$ (en N·m/rad).'], y: R`{{K:1}} N/mm; cede {{d2:3}} mm.`, m: [[({ L, a, k, q }) => ({ K: (k / (L + a) ** 2 + q / L ** 2) }), 'Están en serie: se suman las flexibilidades, no las rigideces.']] },
],
falla: { t: 'un robot dentro de su carga que se detiene por sobrepar', x: 'Un robot de 10 kg de carga mueve una pieza de 7 kg con una pinza larga: el centro de masa está a 35 cm de la brida. Se detiene con alarma en el eje 5.', q: '¿Qué dato no se revisó?', l: ['La repetibilidad', 'El momento admisible de la muñeca: el diagrama de carga según la distancia', 'El voltaje', 'El color del cable'], ok: 1, si: '7×9,81×0,35 ≈ 24 N·m más la pinza. La carga nominal vale solo cerca de la brida.', no: ['No genera alarma de par.', '', 'Fallarían todos los ejes.', 'No.'] },
preg: [
{ q: 'Para insertar circuitos integrados desde arriba a gran velocidad conviene un…', o: ['articulado de 6 ejes', 'SCARA', 'cartesiano de 3 m', 'humanoide'], ok: 1, si: 'Rígido en vertical, cede de lado, muy rápido.', no: '¿Cuántos grados de libertad pide la tarea?' },
{ q: 'El error angular más dañino es el de…', o: ['la muñeca', 'el hombro o la base', 'la pinza', 'todos por igual'], ok: 1, si: 'Está más lejos de la mano.', no: '¿Cuánto mide su brazo de palanca?' },
{ q: 'Un robot colaborativo con una herramienta cortante…', o: ['es seguro por ser colaborativo', 'necesita evaluación de riesgos y protecciones', 'no puede existir', 'no necesita norma'], ok: 1, si: 'Lo que se certifica es la aplicación completa.', no: '¿Qué dice ISO 10218 sobre la herramienta?' },
],
explica: { q: 'Explica por qué un brazo robótico gasta casi toda su fuerza en cargarse a sí mismo.', claves: ['Cada motor carga lo que viene después.', 'Los motores también pesan.', 'La distancia multiplica el efecto.', 'Por eso se ponen los pesos cerca del hombro.'] },
uso: R`
- **Soldadura, pintura, paletizado:** articulados.
- **Electrónica:** SCARA.
- **Impresoras 3D y CNC:** cartesianos.
- **Tu proyecto de brazo:** este es el procedimiento de dimensionado.`,
ref: [['siciliano', 'Estructuras de manipuladores'], ['craig', 'Diseño del mecanismo manipulador'], ['iso10218', 'Seguridad en robots industriales']],
};
