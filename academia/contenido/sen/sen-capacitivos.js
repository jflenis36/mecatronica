import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
La pantalla de tu teléfono no siente presión: siente que tu dedo, lleno de agua salada, **le roba campo eléctrico**. Un detector de metales no toca la moneda: siente que la moneda, atravesada por un campo que cambia, le contesta con otro campo.

Son sensores sin contacto: nada se desgasta, y se pueden sellar tras un vidrio o un plástico.`,
teoria: R`
## Capacitivos
$$ C=\varepsilon_0\varepsilon_r\frac{A}{d} $$ # ε₀ = 8,854 pF/m. Se puede sentir un cambio de distancia, de área o de material.
|Varía $d$|muy sensible, no lineal: micrómetros, micrófonos, MEMS|
|Varía $A$|lineal, largo recorrido: calibradores digitales|
|Varía $\varepsilon_r$|nivel de líquidos (agua ≈ 80, aire = 1), humedad|
$$ \frac{dC}{dd}=-\frac Cd $$ # A la mitad de distancia, el doble de C y el doble de sensibilidad relativa.
**Diferencial:** una placa móvil entre dos fijas. $\dfrac{C_1-C_2}{C_1+C_2}=\dfrac xd$, exactamente lineal. Es el corazón de todos los acelerómetros MEMS.

## Táctil
|Propia|el dedo suma 1–5 pF a tierra; botones, un dedo|
|Mutua|el dedo **resta** campo entre filas y columnas; varios dedos|
El problema es la **capacidad parásita**, a menudo 10–100 veces mayor. Se combate con una línea base que se adapta despacio, un **blindaje activo** (un conductor al mismo voltaje que el sensor: sin diferencia, sin carga) y placas de tierra lejos.
!ojo Una gota de agua se parece a un dedo. Por eso se usan umbrales, histéresis y varios canales.

## Inductivos: corrientes parásitas
Una bobina con corriente alterna induce en el metal cercano corrientes que se oponen: baja su $L$ y sube su $R$. Penetración:
$$ \delta=\sqrt{\frac{\rho}{\pi f\mu}} $$ # A 1 MHz en cobre, 66 µm: ve solo la superficie.
Los detectores industriales oscilan a cientos de kHz: el metal **amortigua** la oscilación y conmuta. Alcance nominal ($S_n$, típico 2–15 mm) para acero; con otros metales se multiplica por un factor:
|Acero|1|Inoxidable ≈ 0,7|Latón ≈ 0,5|Aluminio ≈ 0,4|Cobre ≈ 0,3|

## LVDT
Un primario y dos secundarios en oposición; un núcleo móvil reparte el flujo. Salida proporcional a la posición y **sin roce**: resolución submicrométrica y vida casi infinita. Necesita demodulación síncrona para saber el signo.

## Hall y magnetorresistencia
$$ V_H=\frac{IB}{n\,e\,t} $$ # Milivoltios por mT; integrado con su amplificador.
Un imán en el eje y un chip con cuatro celdas miden el **ángulo** con $\operatorname{atan2}(B_y,B_x)$: los encoders magnéticos de 12–14 bits de casi todos los servos de robot modernos.
Errores: imán descentrado (0,3 mm ≈ 1°), campos externos, temperatura. Usar el cociente de las dos componentes los atenúa.

## Elegir
| | Capacitivo | Inductivo | Hall |
|-|-|-|-|
| Detecta | casi todo | metales | imanes |
| Suciedad, agua | mal | muy bien | muy bien |
| Precisión | nanómetros | micrómetros | décimas de grado |`,
form: [[R`C=\varepsilon_0\varepsilon_rA/d`, 'Placas paralelas'], [R`\dfrac{C_1-C_2}{C_1+C_2}=\dfrac xd`, 'Diferencial'], [R`\delta=\sqrt{\rho/\pi f\mu}`, 'Profundidad de piel'], [R`\theta=\operatorname{atan2}(B_y,B_x)`, 'Encoder magnético']],
ejemplo: { t: 'Medir el nivel de un tanque desde afuera', d: { L: 300, w: 20, d: 3, ep: 3, h: 120, Cp: 30 }, c: ({ L, w, d, ep, h, Cp }) => { const e = 8.854, c = (H, k) => (e * k * (w / 1000) * (H / 1000)) / (d / 1000) , v = c(L, 1), a = c(L, ep), x = v + c(h, 1) * (ep - 1); return { v, a, x, s: (a - v) / L * 1000 / 1000, dt: a - v, t: x + Cp, k: (100 * (a - v)) / (v + Cp), r: 0.01 / ((a - v) / L), T: ((a - v) / L) }; }, x: R`
**Datos.** Dos electrodos de {{L}}×{{w}} mm separados {{d}} mm, sumergidos (con funda) en aceite de $\varepsilon_r={{ep}}$. Parásita del cable: {{Cp}} pF.
**Vacío.** $C_v=\varepsilon_0\dfrac{A}{d}={{v:1}}$ pF.
**Lleno.** {{a:1}} pF.
**Sensibilidad.** Varía {{dt:1}} pF en {{L}} mm: {{T:3}} pF por milímetro, **lineal**, porque cambia el área cubierta y no la distancia.
**A {{h}} mm de nivel.** $C=C_v\left[1+(\varepsilon_r-1)\dfrac hL\right]={{x:1}}$ pF; con la parásita, {{t:1}} pF.
**Resolución.** Un chip que distingue 0,01 pF ve {{r:2}} mm.
**El enemigo.** La parásita pesa más que el sensor vacío. Si alguien mueve el cable y cambia 1 pF, el nivel parece saltar 5 mm. Se resuelve con el chip junto al sensor y blindaje activo.
**¿Y si cambia el aceite?** Cambia $\varepsilon_r$. Un segundo par de electrodos, siempre sumergido, lo mide y corrige.
**Interpretación.** La medida buena no nace de un sensor sensible, sino de haber pensado qué **más** podría cambiarlo.` },
lab: ['rlc', { t: 'rlc', o: 'sen', V: 5, R: 40, L: 10, C: 1, f: 1500 }, ['Busca la frecuencia donde el capacitor y la bobina se cancelan: así trabaja un detector inductivo.', 'Cambia un poco la capacitancia, como haría un dedo: ¿cuánto se mueve la resonancia?', 'Aumenta la resistencia (el metal cercano hace eso) y mira caer el pico.']],
ej: [
{ n: 1, g: (r) => ({ a: r.e(5, 30), b: r.e(5, 30), d: r.e(1, 20) / 10, e: r.de([1, 2.5, 3.5, 7]) }), x: d => `Un sensor tiene placas de ${d.a}×${d.b} mm separadas ${f(d.d, 1)} mm con un material de $\\varepsilon_r=${f(d.e, 1)}$. ¿Qué capacitancia tiene? ¿Y si la separación baja a la mitad?`, p: [['c', '$C$', 'pF'], ['k', 'Mitad', 'pF']], s: ({ a, b, d, e }) => { const c = (8.854e-3 * e * a * b) / d; return { c, k: 2 * c }; }, h: ['$\\varepsilon_0=8{,}854\\times10^{-3}$ pF/mm.'], y: R`{{c:3}} pF y {{k:3}} pF.`, m: [[({ a, b, d, e }) => ({ c: 8.854e-3 * e * a * b * d }), 'La distancia divide.']] },
{ n: 2, g: (r) => ({ s: r.de([2, 4, 5, 8, 10, 15]), m: r.de([['inoxidable', 0.7], ['latón', 0.5], ['aluminio', 0.4], ['cobre', 0.3]]), v: r.e(10, 60, 5) }), x: d => `Un detector inductivo tiene alcance nominal de ${d.s} mm para acero. ¿A qué distancia detecta ${d.m[0]} (factor ${f(d.m[1], 1)})? Se recomienda montar al 80 % del alcance real: ¿a cuántos mm?`, p: [['a', 'Alcance', 'mm'], ['b', 'Montaje', 'mm']], s: ({ s, m }) => ({ a: s * m[1], b: 0.8 * s * m[1] }), h: ['Multiplica por el factor.'], y: R`{{a:2}} mm; móntalo a {{b:2}} mm.`, m: [[({ s }) => ({ a: s }), 'El nominal es solo para acero.']] },
{ n: 3, g: (r) => ({ x: r.e(-90, 90, 5) / 10, d: r.e(10, 30, 5), t: r.e(0, 359), o: r.e(2, 10) }), x: d => `a) En un sensor diferencial de separación ${d.d} µm, la placa se movió ${f(d.x / 10 * 1, 2)} µm. ¿Cuánto vale $(C_1-C_2)/(C_1+C_2)$, en %? b) Un encoder magnético lee $B_x=${f(30 * Math.cos(d.t * Math.PI / 180), 2)}$ y $B_y=${f(30 * Math.sin(d.t * Math.PI / 180), 2)}$ mT. ¿Qué ángulo, entre 0 y 360°?`, p: [['q', 'Cociente', '%'], ['a', 'Ángulo', '°', 0.005]], piso: { a: 0.3, q: 0.02 }, s: ({ x, d, t }) => ({ q: (10 * x) / d, a: t }), h: ['$x/d$.', '`atan2(By, Bx)`; si es negativo, suma 360.'], y: R`{{q:2}} % y {{a:1}}°.`, m: [[({ t }) => ({ a: (Math.atan(Math.tan((t * Math.PI) / 180)) * 180) / Math.PI }), 'atan(By/Bx) no distingue cuadrantes: usa atan2.']] },
],
falla: { t: 'un tornillo que nadie ve', x: 'En una línea, un detector inductivo cuenta tornillos de acero sin fallar. Cambian a tornillos de latón y cuenta uno de cada tres. El sensor está a 4 mm y su alcance nominal es 5 mm.', q: '¿Qué ocurre?', l: ['El sensor se dañó', 'Para latón el alcance real es ~2,5 mm: 4 mm queda fuera', 'Los tornillos van rápido', 'El PLC cuenta mal'], ok: 1, si: 'Acércalo, usa uno de factor 1 (mismo alcance con todos los metales) o uno óptico.', no: ['Con acero sigue bien.', '', 'La velocidad no cambió.', 'Contaba bien.'] },
preg: [
{ q: 'Para detectar una botella de plástico vacía sirve…', o: ['un inductivo', 'un capacitivo o un óptico', 'un Hall', 'un LVDT'], ok: 1, si: 'No es metal ni imán.', no: '¿Qué necesita cada tecnología del objeto?' },
{ q: 'El blindaje activo consiste en…', o: ['conectarlo a tierra', 'llevarlo al mismo voltaje que el electrodo', 'usar más metal', 'subir la frecuencia'], ok: 1, si: 'Sin diferencia de voltaje no hay carga hacia el blindaje.', no: '$Q=C\\,\\Delta V$: ¿cómo hacer Q = 0?' },
{ q: 'La medida diferencial de un MEMS es preferible porque…', o: ['es más barata', 'es lineal y cancela lo que afecta a los dos lados', 'gasta menos', 'es más grande'], ok: 1, si: 'Temperatura y humedad se van.', no: 'Calcula C₁ − C₂ y C₁ + C₂.' },
],
explica: { q: 'Explica cómo sabe una pantalla dónde está tu dedo sin que hagas fuerza.', claves: ['Bajo el vidrio hay una rejilla con un campo eléctrico.', 'El dedo conduce y se lleva parte de ese campo.', 'La pantalla mide qué cruces perdieron campo.', 'Con guantes no funciona porque el dedo queda lejos.'] },
uso: R`
- **Encoders magnéticos** en brazos y ruedas.
- **Finales de carrera** en máquinas sucias.
- **Pantallas y botones** sellados.
- **MEMS:** acelerómetros y micrófonos.`,
ref: [['fraden', 'Sensores capacitivos, inductivos y magnéticos']],
};
