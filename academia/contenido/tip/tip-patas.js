import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Una mesa de cuatro patas no se cae aunque la dejes sola. Un caballo al galope tiene instantes con **ninguna** pata en el suelo y tampoco se cae. Son dos formas de estar en equilibrio: **quieto** o **en movimiento**.

Los robots con patas empezaron imitando a la mesa. Hoy imitan al caballo.`,
teoria: R`
## Por qué patas
Las ruedas necesitan camino. Las patas eligen **puntos** de apoyo: escalones, rocas, escombros. Pagan con energía y complejidad.
**Costo de transporte**, para comparar cualquier cosa que se mueva:
$$ CoT=\frac{P}{m\,g\,v} $$ # Adimensional. Bicicleta 0,05; persona 0,2; auto 0,3; cuadrúpedo actual 0,5–1,5; humanoides antiguos > 3.

## Equilibrio estático
La proyección del centro de masa debe caer dentro del **polígono de apoyo**. El margen es la distancia al borde más cercano. Con cuatro patas hay que levantar **una** a la vez: gateo, con apoyo $\beta\ge0{,}75$.

## Andares
|**Factor de apoyo** $\beta$|fracción del ciclo en que la pata toca el suelo|
|**Desfase** $\phi_i$|en qué momento del ciclo arranca cada pata|
| Andar | β | Desfases (DI, DD, TI, TD) | Equilibrio |
|-|-|-|-|
| Gateo | ≥ 0,75 | 0; 0,5; 0,75; 0,25 | estático |
| Trote | 0,5 | 0; 0,5; 0,5; 0 (diagonales juntas) | dinámico |
| Galope | < 0,5 | pares delantero y trasero | dinámico, con vuelo |
$$ v=\frac{\text{paso}}{\beta T} $$ # El cuerpo avanza un "paso" mientras la pata está en el suelo.
**Número de Froude** $Fr=v^2/(gL)$: los animales pasan de caminar a trotar cerca de 0,5, y a galopar cerca de 2–3. Sirve para comparar tamaños distintos.

## Equilibrio dinámico: el ZMP
El **punto de momento cero** es donde actúa la resultante del suelo. En terreno plano, con altura $h$ constante:
$$ x_{ZMP}=x_{cm}-\frac{h}{g}\,\ddot x_{cm} $$ # Mientras esté dentro del apoyo, el pie no vuelca. Acelerar hacia adelante lo empuja hacia atrás.

## Dónde poner el pie
Regla de Raibert (1986), asombrosamente simple:
$$ x_{pie}=\frac{v\,T_{apoyo}}2+k_v\,(v-v_{deseada}) $$ # Pisa en el punto neutro para mantener la velocidad. Pisa más adelante para frenar, más atrás para acelerar.

## La pata
Tres motores: abducción, cadera, rodilla. Inversa de dos eslabones más un giro lateral. Trayectoria del pie: recta hacia atrás en apoyo, arco (cicloide o Bézier) en vuelo, con velocidad casi cero al tocar.
**Fuerza del suelo → pares:** $\boldsymbol\tau=-J^T\mathbf F_{suelo}$. La fuerza debe quedar dentro del cono de fricción o la pata resbala.

## El motor importa
Un reductor 100:1 convierte cada pisada en un golpe. Los cuadrúpedos actuales usan motores planos de mucho par con **reducción baja** (6–10:1): se dejan empujar y miden la fuerza por la corriente (*quasi-direct drive*).

## Control moderno
1. **Predictivo** (MPC) sobre un cuerpo rígido: decide las fuerzas de los pies a 30–50 Hz.
2. **Cuerpo completo** a 500–1000 Hz: las convierte en pares.
3. Alternativa: una política entrenada con **aprendizaje por refuerzo** en simulación, con parámetros aleatorios para que sobreviva en la realidad.`,
form: [[R`v=\text{paso}/(\beta T)`, 'Velocidad de marcha'], [R`x_{ZMP}=x-\frac hg\ddot x`, 'Punto de momento cero'], [R`CoT=P/(mgv)`, 'Costo de transporte'], [R`Fr=v^2/(gL)`, 'Número de Froude']],
ejemplo: { t: 'Un cuadrúpedo de 12 kg', d: { m: 12, L: 0.3, p: 0.14, bg: 0.8, Tg: 1.2, bt: 0.5, Tt: 0.4, Pg: 60, Pt: 220, h: 0.3, ax: 3, l: 0.18, w: 0.12 }, c: ({ m, L, p, bg, Tg, bt, Tt, Pg, Pt, h, ax, l, w }) => { const g = 9.81, vg = p / bg / Tg, vt = p / bt / Tt; return { vg, vt, fg: vg ** 2 / g / L, ft: vt ** 2 / g / L, cg: Pg / m / g / vg, ct: Pt / m / g / vt, vu: ((1 - bg) * Tg) * 1000, vut: ((1 - bt) * Tt) * 1000, z: (h / g) * ax * 100, F2: (m * g) / 2, F3: (m * g) / 3, t: ((m * g) / 2) * 0.09, km: ((400 * 3600) / 1000 / (Pt)) * vt, rp: (vt * bt * Tt) / 2 * 100 }; }, x: R`
**Datos.** {{m}} kg, pata de {{L}} m, paso de {{p}} m.
**Gateo** (β = {{bg}}, T = {{Tg}} s): $v={{p}}/(0{,}8\times1{,}2)={{vg:2}}$ m/s. Cada pata vuela {{vu:0}} ms. $Fr={{fg:3}}$: puede detenerse en cualquier instante.
**Trote** (β = {{bt}}, T = {{Tt}} s): $v={{vt:2}}$ m/s; vuelo de {{vut:0}} ms: la pata va y vuelve en eso. $Fr={{ft:2}}$.
**Costo de transporte.** Gateo con {{Pg}} W: {{cg:1}}. Trote con {{Pt}} W: {{ct:1}}. **Más rápido es más eficiente**, porque sostener el peso cuesta aunque no se avance.
**Fuerzas.** En trote, dos patas sostienen todo: {{F2:0}} N cada una. Con la rodilla a 9 cm de la línea de fuerza: {{t:1}} N·m, y en cada pisada, el doble o el triple.
**¿Dónde pisar?** Punto neutro: $vT_{apoyo}/2={{rp:0}}$ cm por delante de la cadera.
**Al acelerar a {{ax}} m/s²** el ZMP retrocede {{z:0}} cm: en el trote no hay polígono, solo una **línea** entre dos pies; se corrige en el paso siguiente.
**Interpretación.** El gateo se diseña con geometría. El trote, con dinámica: cada paso es una caída que el siguiente corrige.` },
lab: ['cuadrupedo', { g: 'gateo', T: 1.2, du: 0.8, pa: 0.12, al: 0.05, H: 0.32, dx: 0, dy: 0.03 }, ['En gateo baja el factor de apoyo a 0,7: ¿qué pasa con el margen?', 'Desplaza el cuerpo hacia el lado contrario a la pata en vuelo.', 'Cambia a trote: ¿qué queda del polígono?']],
ej: [
{ n: 1, g: (r) => ({ p: r.e(8, 40, 2), b: r.e(50, 85, 5), T: r.e(3, 15), L: r.e(20, 80, 5) }), x: d => `Un robot da pasos de ${d.p} cm con factor de apoyo ${f(d.b / 100, 2)} y ciclo de ${f(d.T / 10, 1)} s. Las patas miden ${d.L} cm. ¿Velocidad?, ¿tiempo de vuelo?, ¿número de Froude?`, p: [['v', 'Velocidad', 'm/s'], ['t', 'Vuelo', 'ms'], ['F', 'Froude', '', 0.04]], s: ({ p, b, T, L }) => { const v = p / 100 / ((b / 100) * (T / 10)); return { v, t: (1 - b / 100) * T * 100, F: (v * v) / 9.81 / (L / 100) }; }, h: ['$v=p/(\\beta T)$.', '$Fr=v^2/gL$.'], y: R`{{v:2}} m/s; {{t:0}} ms; {{F:3}}.`, m: [[({ p, T }) => ({ v: p / 100 / (T / 10) }), 'El cuerpo avanza el paso durante el apoyo, no en todo el ciclo.']] },
{ n: 2, g: (r) => ({ m: r.e(5, 60, 5), h: r.e(2, 9) / 10, a: r.e(-6, 6), x: r.e(-5, 5), e: r.e(4, 15) }), x: d => `El centro de masa está ${d.x} cm por delante del centro del pie, a ${f(d.h, 1)} m de altura, y acelera a ${d.a} m/s². ¿Dónde cae el ZMP? El pie se extiende ±${d.e} cm: ¿vuelca?`, p: [['z', 'ZMP', 'cm'], ['q', '¿Vuelca?', '', [['s', 'Sí'], ['n', 'No']]]], piso: { z: 0.2 }, s: ({ h, a, x, e }) => { const z = x - (h / 9.81) * a * 100; return { z, q: Math.abs(z) > e ? 's' : 'n' }; }, h: ['$x_{ZMP}=x-\\tfrac hg\\ddot x$.'], y: R`{{z:1}} cm.`, m: [[({ h, a, x }) => ({ z: x + (h / 9.81) * a * 100 }), 'Acelerar hacia adelante lleva el ZMP hacia **atrás**.']] },
{ n: 3, g: (r) => ({ m: r.e(5, 50, 5), v: r.e(3, 30) / 10, P: r.e(50, 600, 25), T: r.e(10, 40, 5) / 100, k: r.e(2, 10) / 100, d: r.e(-5, 5) / 10, E: r.e(100, 800, 50) }), x: d => `Un robot de ${d.m} kg va a ${f(d.v, 1)} m/s y consume ${d.P} W. a) ¿Costo de transporte? b) Con ${d.E} Wh, ¿cuántos km recorre? c) Con apoyo de ${f(d.T, 2)} s, $k_v=${f(d.k)}$ s y un exceso de velocidad de ${f(d.d, 1)} m/s, ¿dónde debe pisar?`, p: [['c', 'CoT', ''], ['D', 'Alcance', 'km'], ['x', 'Pisada', 'cm']], piso: { x: 0.2 }, s: ({ m, v, P, T, k, d, E }) => ({ c: P / (m * 9.81 * v), D: ((E / P) * v * 3.6), x: 100 * ((v * T) / 2 + k * d) }), h: ['$P/(mgv)$.', 'Tiempo por velocidad.', 'Raibert.'], y: R`{{c:2}}; {{D:1}} km; {{x:1}} cm.`, m: [[({ v, T }) => ({ x: (v * T * 100) / 2 }), 'Ese es el punto neutro; falta corregir la velocidad.']] },
],
falla: { t: 'un cuadrúpedo que cae al levantar una pata trasera', x: 'Gatea bien al levantar las delanteras, pero se vuelca hacia atrás cada vez que levanta una trasera. La batería va montada atrás.', q: '¿Cuál es la corrección?', l: ['Más par en las rodillas', 'Adelantar el centro de masa: mover la batería o desplazar el cuerpo antes de levantar la pata', 'Patas más largas', 'Ir más lento'], ok: 1, si: 'La proyección del centro cae fuera del triángulo de las otras tres. Es geometría.', no: ['No cambia la proyección.', '', 'Empeora la estabilidad.', 'La inestabilidad es estática: se caería hasta quieto.'] },
preg: [
{ q: 'El gateo estático exige un factor de apoyo de al menos…', o: ['0,25', '0,5', '0,75', '1'], ok: 2, si: 'Tres de cuatro patas siempre en el suelo.', no: '¿Cuántas patas deben tocar en cada instante?' },
{ q: 'Una reducción alta en las patas es mala porque…', o: ['da poco par', 'cada pisada golpea la inercia reflejada y no se puede medir la fuerza', 'pesa poco', 'es lenta de fabricar'], ok: 1, si: 'La inercia crece con i².', no: '¿Se deja empujar un reductor de 160:1?' },
{ q: 'Para frenar, el pie se coloca…', o: ['más atrás', 'más adelante del punto neutro', 'igual', 'a un lado'], ok: 1, si: 'Es lo que haces al detenerte tras correr.', no: '¿Dónde pones el pie cuando frenas?' },
],
explica: { q: 'Explica la diferencia entre el equilibrio de una mesa y el de un caballo al galope.', claves: ['La mesa siempre tiene el peso sobre sus patas.', 'El caballo se está cayendo todo el tiempo.', 'Cada pisada corrige la caída anterior.', 'Si lo congelas a mitad de paso, se cae; la mesa, no.'] },
uso: R`
- **Inspección industrial** con escaleras.
- **Búsqueda y rescate.**
- **Exploración planetaria.**
- **Prótesis y exoesqueletos.**`,
ref: [['kajita', 'Locomoción y ZMP'], ['tedrake', 'Robots que caminan y corren'], ['siciliano', 'Locomoción']],
};
