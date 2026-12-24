import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Una excavadora levanta un auto con cilindros del grosor de tu brazo. Usa la misma idea que la neumática, con dos diferencias enormes: el aceite casi no se comprime y trabaja a 200 bar en vez de 6. El resultado es fuerza brutal y precisa… y un riesgo que merece respeto.`,
teoria: R`
## Dos ideas que lo explican todo
$$ F=p\,A\quad\text{(la presión la pone la carga)},\qquad v=\frac QA\quad\text{(la velocidad la pone el caudal)} $$ # La bomba no "da presión": da caudal. La presión aparece cuando algo se opone.
$$ P=p\,Q=\frac{p_{bar}\,Q_{L/min}}{600}\ \text{kW} $$ # Potencia hidráulica.
Sin carga, una bomba enorme trabaja casi a presión cero. Con la salida tapada, la presión sube hasta que algo se rompe. De ahí la **válvula de alivio**, obligatoria.

## Componentes
|Bomba de engranes|barata, caudal fijo, hasta 250 bar|
|Bomba de pistones|caudal variable, 350 bar, rinde más del 90 %|
|Acumulador|guarda aceite contra gas: atiende picos y absorbe golpes|
|Válvula 4/3|avance, paro, retroceso; el centro define qué pasa en reposo|
|Antirretorno pilotado|sostiene la carga aunque se rompa la manguera|
|Contrabalance|baja cargas sin que se desboquen|

## Cilindro diferencial
Al avanzar entra $Q$ por el lado grande; al retroceder, por el anular. Vuelve más rápido y con menos fuerza, en la relación $\varphi=\dfrac{D^2}{D^2-d^2}$.
**Regeneración:** al avanzar en vacío, el aceite del lado anular se manda también al lado grande. El cilindro avanza como si solo tuviera el área del vástago: $v=\dfrac{Q}{\pi d^2/4}$.

## Pérdidas y calor
La caída en una restricción, sea válvula u orificio, es:
$$ Q=C_dA_o\sqrt{\frac{2\Delta p}\rho} $$ # C_d ≈ 0,62. Bernoulli más un coeficiente experimental.
Toda caída de presión que no mueve la carga se vuelve calor: $P_{cal}=\Delta p\,Q$. A 100 bar y 30 L/min por la válvula de alivio son 5 kW calentando aceite. Por eso las máquinas modernas ajustan el caudal de la bomba en lugar de estrangular.
El aceite trabaja bien a 40–60 °C. Muy caliente pierde viscosidad, fuga y se oxida.

## Rigidez
El aceite sí se comprime un poco: módulo volumétrico $\beta\approx1{,}4$ GPa (0,7 % a 100 bar), que con aire disuelto cae mucho. En medio recorrido $k\approx\dfrac{4\beta A}{S}$: miles de veces la del aire. Un eje servohidráulico posiciona toneladas con micras.

## Cavitación
Si la succión es larga o el aceite está frío y espeso, la presión baja tanto que aparecen burbujas de vapor. Al llegar a la zona de presión, implosionan y arrancan metal. Suena como grava dentro de la bomba.

## Seguridad
!ojo Un chorro por un agujero invisible a 200 bar atraviesa la piel: es una **urgencia quirúrgica** aunque la herida parezca un pinchazo. Nunca busques fugas con la mano, usa un cartón. Baja las cargas al piso y descarga la presión, incluida la del acumulador, antes de aflojar algo.`,
form: [[R`P=\frac{p\,Q}{600}`, 'Potencia en kW (bar, L/min)'], [R`v=Q/A`, 'Velocidad'], [R`Q=C_dA_o\sqrt{2\Delta p/\rho}`, 'Orificio'], [R`k\approx4\beta A/S`, 'Rigidez del aceite']],
ejemplo: { t: 'Una prensa de taller de 10 toneladas', d: { F: 98.1, D: 80, d: 45, S: 200, t: 8, eta: 85 }, c: ({ F, D, d, S, t, eta }) => { const A = (Math.PI * D * D) / 4, Aa = (Math.PI * (D * D - d * d)) / 4, p = (F * 1000) / A * 10, v = S / t, Q = (A * v * 60) / 1e6, P = (p * Q) / 600; return { A, p, v, Q, P, Pm: P / (eta / 100), vr: (Q * 1e6) / 60 / Aa, tr: S / ((Q * 1e6) / 60 / Aa), pa: p * 1.1, vg: (Q * 1e6) / 60 / ((Math.PI * d * d) / 4), dp: Math.sqrt((4 * Q * 1e6 / 60) / (Math.PI * 4000)), x: (p / 14000) * 100 }; }, x: R`
**Datos.** {{F}} kN, cilindro ⌀{{D}}/{{d}} mm, carrera de {{S}} mm en {{t}} s. Eficiencia total de la bomba {{eta}} %.
**Incógnitas.** Presión, caudal y motor.

**Presión.** $p=F/A={{F}}\,000/{{A:0}}={{p:0}}$ bar. Alivio al 110 %: {{pa:0}} bar.
**Velocidad y caudal.** $v={{v:0}}$ mm/s; $Q=Av={{Q:1}}$ L/min.
**Potencia.** $\dfrac{pQ}{600}={{P:2}}$ kW; motor de {{Pm:2}} kW o más.
**Retorno.** Con el mismo caudal, {{vr:0}} mm/s: tarda {{tr:1}} s.
**Tubería.** Para no pasar de 4 m/s en presión: diámetro interior ≥ {{dp:1}} mm.
**Interpretación.** Diez toneladas con un motor de licuadora grande, porque se mueve despacio. Si se quisiera acercar rápido en vacío, la regeneración daría {{vg:0}} mm/s sin cambiar la bomba. A {{p:0}} bar el aceite se comprime un {{x:1}} %: al romper la pieza esa energía se libera de golpe, y por eso las prensas llevan guarda.` },
lab: ['cilindro', { f: 'ace', P: 160, D: 50, d: 30, F: 20000, m: 200, Q: 20, sal: false }, ['Sube la carga: la presión la sigue, pero la velocidad casi no cambia.', 'Sube el caudal: ahora cambia la velocidad.', 'Compara la oscilación al detenerse con la del aire.']],
ej: [
{ n: 1, g: (r) => ({ F: r.e(10, 200, 10), D: r.de([40, 50, 63, 80, 100, 125]), Q: r.e(5, 60, 5) }), x: 'Un cilindro de {{D}} mm empuja {{F}} kN con {{Q}} L/min. ¿Qué presión aparece, a qué velocidad avanza y qué potencia hidráulica usa?', p: [['p', '$p$', 'bar'], ['v', '$v$', 'mm/s'], ['P', '$P$', 'kW']], s: ({ F, D, Q }) => { const A = (Math.PI * D * D) / 4; return { p: (F * 10000) / A, v: (Q * 1e6) / 60 / A, P: (F * ((Q * 1e6) / 60 / A)) / 1000 }; }, h: ['1 N/mm² = 10 bar.', '1 L/min = 16 667 mm³/s.'], y: R`$p={{p:1}}$ bar, $v={{v:1}}$ mm/s, $P=pQ/600=Fv={{P:3}}$ kW.`, m: [[(d, s) => ({ p: s.p / 10 }), 'Eso está en MPa: 1 MPa = 10 bar.']] },
{ n: 2, g: (r) => ({ d: r.e(1, 4, 0.5), p: r.e(20, 200, 20) }), x: d => `Por un orificio de ${f(d.d)} mm caen ${d.p} bar ($C_d=0{,}62$, $\\rho=870$ kg/m³). ¿Qué caudal pasa y cuánto calor se genera?`, p: [['Q', '$Q$', 'L/min'], ['H', 'Calor', 'W']], s: ({ d, p }) => { const v = Math.sqrt((2 * p * 1e5) / 870), Q = 0.62 * ((Math.PI * d * d) / 4) * 1e-6 * v; return { Q: Q * 60000, H: Q * p * 1e5, v }; }, h: ['$Q=C_dA\\sqrt{2\\Delta p/\\rho}$ en SI.', 'Calor $=\\Delta p\\,Q$.'], y: R`El chorro va a {{v:0}} m/s. $Q={{Q:2}}$ L/min y se pierden {{H:0}} W en calor.`, m: [[(d, s) => ({ Q: s.Q / 0.62 }), 'Falta el coeficiente de descarga.']] },
{ n: 3, g: (r) => ({ D: r.de([[50, 30], [63, 40], [80, 50], [100, 60]]), S: r.e(200, 800, 100), m: r.e(200, 2000, 200) }), x: d => `Un cilindro ⌀${d.D[0]} mm de ${d.S} mm de carrera mueve ${d.m} kg. Con $\\beta=1{,}4$ GPa y suponiendo dos áreas iguales, estima la rigidez del aceite en medio recorrido y la frecuencia natural.`, p: [['k', '$k$', 'N/µm'], ['f', '$f_n$', 'Hz']], s: ({ D, S, m }) => { const A = (Math.PI * D[0] ** 2) / 4, k = (4 * 1400 * A) / S; return { k: k / 1000, f: Math.sqrt((k * 1000) / m) / (2 * Math.PI) }; }, h: ['$k=4\\beta A/S$ con β = 1400 N/mm².', 'Pasa k a N/m para la frecuencia.'], y: R`$k={{k:1}}$ N/µm y $f_n={{f:1}}$ Hz. El control de posición debe quedarse a un tercio de eso.`, m: [[(d, s) => ({ k: s.k / 4 }), 'Son dos cámaras de medio volumen cada una: $2\\cdot\\beta A/(S/2)$.']] },
],
falla: { t: 'una grúa que baja sola', x: 'Una pluma hidráulica con válvula 4/3 de centro cerrado sostiene la carga, pero baja 5 cm por hora. No hay fugas a la vista.', q: '¿Cuál es la causa habitual y su solución?', l: ['La bomba es débil; cambiarla', 'La válvula de corredera fuga internamente; poner un antirretorno pilotado junto al cilindro', 'El aceite se encoge al enfriarse', 'La carga aumenta sola'], ok: 1, si: 'Toda corredera tiene holgura de micras. El antirretorno de asiento cierra hermético y además protege si revienta la manguera.', no: ['Con la válvula en el centro, la bomba no participa.', '', 'Puede contribuir al principio, pero no de forma continua.', 'No tiene cómo.'] },
preg: [
{ q: '¿Quién decide la presión de un circuito hidráulico?', o: ['La bomba', 'La carga, hasta el límite de la válvula de alivio', 'El tanque', 'La temperatura'], ok: 1, si: 'La bomba entrega caudal.', no: 'Piensa en una bomba que descarga libremente a un tanque: ¿qué presión marca?' },
{ q: 'Un cilindro se mueve muy lento. ¿Qué falta?', o: ['Presión', 'Caudal', 'Aceite más espeso', 'Un cilindro más grande'], ok: 1, si: '$v=Q/A$.', no: 'Un cilindro mayor lo haría aún más lento.' },
{ q: 'Una bomba suena como si tuviera grava. Es…', o: ['desgaste normal', 'cavitación en la succión', 'exceso de presión', 'falta de carga'], ok: 1, si: 'Revisa filtro de succión tapado, nivel y aceite frío.', no: 'Las burbujas que implosionan hacen ese ruido y arrancan metal.' },
],
explica: { q: 'Explica cómo una bomba pequeña puede levantar diez toneladas y qué pierde a cambio.', claves: ['La misma presión actúa sobre un área mucho mayor.', 'La fuerza se multiplica por esa relación de áreas.', 'Hay que llenar el cilindro grande, y eso toma tiempo.', 'La potencia es la misma: más fuerza, menos velocidad.'] },
uso: R`
- **Maquinaria pesada** y prensas.
- **Robots de alta potencia:** actuadores servohidráulicos.
- **Frenos** de vehículos: la misma prensa de Pascal.
- **Mantenimiento:** la limpieza del aceite decide la vida del equipo.`,
ref: [['esposito', 'Hidráulica: bombas, válvulas y circuitos'], ['white', 'Pérdidas y medición de caudal']],
};
