import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Una fresa gira y avanza. Suena sencillo, hasta que eliges mal dos números y se rompe en un segundo, funde el plástico o deja la pieza llena de olas. Mecanizar es arrancar virutas **del tamaño correcto**: ni polvo, que quema el filo, ni astillas, que lo parten.

El CAM convierte tu modelo en miles de movimientos. Tú decides los números que importan.`,
teoria: R`
## Los tres números del corte
$$ v_c=\frac{\pi D\,n}{1000}\ \text{m/min},\qquad v_f=f_z\,z\,n $$ # D en mm, n en rpm, f_z en mm por diente, z dientes.
**Velocidad de corte** $v_c$: la fija el material y la herramienta. Demasiada, y el filo se ablanda. **Avance por diente** $f_z$: el espesor de la viruta.
| Material (fresa de metal duro) | $v_c$ (m/min) | $f_z$ para ⌀6 (mm) |
|-|-|-|
| Aluminio | 150–400 | 0,03–0,08 |
| Acero suave | 80–150 | 0,02–0,05 |
| Inoxidable | 50–90 | 0,02–0,04 |
| Plásticos, madera | 200–500 | 0,05–0,2 |
!ojo Con poca profundidad radial ($a_e<D/2$) la viruta sale más fina que $f_z$: $h=f_z\cdot2\sqrt{\frac{a_e}D(1-\frac{a_e}D)}$. Hay que avanzar más rápido para compensarlo.

## Potencia y fuerza
$$ MRR=a_p\,a_e\,v_f,\qquad P=\frac{k_c\cdot MRR}{60\times10^6}\ \text{kW} $$ # k_c es la energía por volumen: 700 N/mm² aluminio, 2000 acero, 2500 inox. MRR en mm³/min.
La herramienta es un voladizo: su flecha crece con $L^3/D^4$. **Saca la fresa lo menos posible.** Pasar de 25 a 40 mm la hace 4 veces más blanda.

## Vida del filo (Taylor)
$$ v_c\,T^{\,n}=C $$ # n ≈ 0,125 en acero rápido y 0,25 en metal duro.
Con metal duro, subir un 20 % la velocidad reduce la vida a la mitad. Hay una velocidad más económica, que equilibra tiempo de máquina y cambio de herramienta.

## Estrategia
1. **Desbaste** rápido dejando 0,2–0,5 mm. El adaptativo mantiene constante el ángulo de contacto.
2. **Semiacabado** en esquinas, con fresa menor.
3. **Acabado** con pasada ligera y constante.
En **concordancia** el diente entra grueso y sale fino: mejor acabado, pero exige husillo sin juego. En **oposición** roza al entrar.
El acabado con punta esférica deja crestas de altura $h\approx\dfrac{s^2}{8R}$ al separar pasadas $s$.

## Del modelo a la máquina
G-code: ¦G0¦ rápido, ¦G1¦ lineal con avance, ¦G2/G3¦ arcos, ¦G54¦ origen de pieza, ¦M3 S¦ husillo, ¦F¦ avance.
:::gcode
G21 G90 G17
G54 G0 X0 Y-5 Z5
M3 S12000
G1 Z-2 F150
G1 Y60 F1080
G2 X10 Y70 I10 J0
:::
Un **postprocesador** adapta el recorrido a cada control. Antes de cortar: simula, verifica el origen y haz una pasada en el aire.

## Sujetar bien
Casi todos los accidentes en CNC son de sujeción. Localiza con la regla **3-2-1**: tres puntos en la cara mayor, dos en un lado y uno en el otro. Seis contactos, seis grados de libertad.`,
form: [[R`n=\frac{1000v_c}{\pi D}`, 'Revoluciones'], [R`v_f=f_z\,z\,n`, 'Avance'], [R`P=k_ca_pa_ev_f/(60\cdot10^6)`, 'Potencia (kW)'], [R`h=s^2/8R`, 'Cresta con punta esférica']],
ejemplo: { t: 'Parámetros para una placa de aluminio en una CNC pequeña', d: { D: 6, z: 2, v: 180, fz: 0.04, ap: 3, ae: 40, nm: 12000, L: 25 }, c: ({ D, z, v, fz, ap, ae, nm, L }) => { const n0 = (1000 * v) / (Math.PI * D), n = Math.min(nm, Math.round(n0 / 500) * 500), e = (ae / 100) * D, vf = fz * z * n, M = ap * e * vf, P = (700 * M) / 60e6 * 1000, F = (P * 60) / ((Math.PI * D * n) / 1000), I = 0.7 * (Math.PI * D ** 4) / 64, del = (F * L ** 3) / (3 * 600000 * I); return { n0, n, e, vf, M: M / 1000, P, F, del: del * 1000, d2: del * 1000 * (40 / 25) ** 3, V: 80 * 60 * 6, t: (80 * 60 * 6) / M, vc: (Math.PI * D * n) / 1000 }; }, x: R`
**Datos.** Fresa de metal duro de {{D}} mm y {{z}} filos, saliente de {{L}} mm. Aluminio: $v_c={{v}}$ m/min, $f_z={{fz}}$ mm. Husillo hasta {{nm}} rpm y 300 W.
**Incógnitas.** $n$, avance, potencia y flecha con $a_p={{ap}}$ mm y $a_e={{ae}}$ % del diámetro.

**Revoluciones.** $n=\dfrac{1000v_c}{\pi D}={{n0:0}}$ rpm → {{n:0}} rpm.
**Avance.** $v_f=f_z\,z\,n={{vf:0}}$ mm/min.
**Material arrancado.** $a_p\cdot a_e\cdot v_f={{ap}}\times{{e:1}}\times{{vf:0}}={{M:2}}$ cm³/min.
**Potencia.** $k_c\cdot MRR={{P:0}}$ W: sobra.
**Fuerza.** $F=P/v_c\approx{{F:0}}$ N y la punta se flexiona unos {{del:0}} µm.
**Tiempo.** Vaciar 80 × 60 × 6 mm: {{t:0}} minutos, sin contar entradas y salidas.
**Interpretación.** El límite no es la potencia sino la rigidez, sobre todo la de la máquina. Con 40 mm de saliente la flecha sería de {{d2:0}} µm y empezaría a chillar. Si pasa, baja $a_p$, no $f_z$: la viruta fina roza y es peor.` },
lab: ['corte', { m: 'alu', D: 6, z: 2, n: 10000, F: 800, ap: 3, ae: 40, L: 25, P: 500 }, ['Mira el espesor de viruta. ¿Está en el rango sano?', 'Alarga la herramienta poco a poco hasta que la flecha arruine la tolerancia.', 'Cambia a inoxidable sin tocar nada más. ¿Qué avisos aparecen?']],
ej: [
{ n: 1, g: (r) => ({ D: r.e(2, 16, 2), v: r.e(60, 300, 20), z: r.e(2, 4), f: r.e(0.02, 0.1, 0.01) }), x: d => `Una fresa de ${d.D} mm y ${d.z} filos trabaja a $v_c=${d.v}$ m/min y $f_z=${f(d.f)}$ mm. ¿Qué rpm y qué avance programas?`, p: [['n', '$n$', 'rpm'], ['F', '$v_f$', 'mm/min']], s: ({ D, v, z, f: q }) => { const n = (1000 * v) / (Math.PI * D); return { n, F: q * z * n }; }, h: ['$n=1000v_c/\\pi D$.'], y: R`$n={{n:0}}$ rpm y $v_f=f_zzn={{F:0}}$ mm/min.`, m: [[(d, s) => ({ F: d.f * s.n }), 'Falta multiplicar por el número de filos.']] },
{ n: 2, g: (r) => ({ R: r.e(1, 6), h: r.e(2, 20, 2), L: r.e(50, 150, 10), W: r.e(30, 80, 10), F: r.e(600, 2000, 200) }), x: 'Acabas una superficie de {{L}} × {{W}} mm con una fresa esférica de radio {{R}} mm. La cresta no debe pasar de {{h}} µm. ¿Qué separación entre pasadas usas y cuánto tarda a {{F}} mm/min (pasadas a lo largo de {{L}} mm)?', p: [['s', 'Separación', 'mm'], ['t', 'Tiempo', 'min']], s: ({ R, h, L, W, F }) => { const s = Math.sqrt((8 * R * h) / 1000); return { s, t: ((W / s) * L) / F }; }, h: ['$h=s^2/8R$.', 'Número de pasadas: $W/s$.'], y: R`$s=\sqrt{8Rh}={{s:3}}$ mm. {{t:1}} min. Una fresa de mayor radio permite pasadas más separadas.`, m: [[({ R, h }) => ({ s: (8 * R * h) / 1000 }), 'Falta la raíz cuadrada.']] },
{ n: 3, g: (r) => ({ v: r.e(80, 200, 10), T: r.e(20, 60, 10), k: r.e(10, 50, 10), n: r.de([0.125, 0.2, 0.25]) }), x: d => `Una herramienta dura ${d.T} min a ${d.v} m/min. Con $n=${f(d.n)}$ en la ley de Taylor, ¿cuánto dura si subes la velocidad un ${d.k} %? ¿Cuánto metal arranca en toda su vida, comparado con antes (mismo avance por diente)?`, p: [['T', 'Vida', 'min'], ['m', 'Volumen relativo', '%']], s: ({ T, k, n }) => { const q = (1 + k / 100) ** (-1 / n); return { T: T * q, m: 100 * q * (1 + k / 100) }; }, h: ['$T_2=T_1(v_1/v_2)^{1/n}$.', 'Volumen ∝ velocidad × tiempo.'], y: R`$T_2={{T:1}}$ min y arranca el {{m:0}} % que antes. Más rápido, pero la herramienta rinde menos.`, m: [[({ T, k }) => ({ T: T / (1 + k / 100) }), 'La vida cae con la potencia 1/n, no en proporción.']] },
],
falla: { t: 'una fresa que se empasta de aluminio', x: 'Cortando aluminio con una fresa de 4 filos, a 18 000 rpm y 300 mm/min, el metal se funde sobre los filos y la fresa se rompe. El operario baja el avance a 150 y dura todavía menos.', q: '¿Qué está mal?', l: ['El avance es demasiado alto', 'El avance por diente es de 4 µm: roza y calienta en vez de cortar', 'La fresa es muy corta', 'El aluminio es muy duro'], ok: 1, si: '$300/(4\\times18000)=0{,}004$ mm. Se usan 1–2 filos, más avance y aire para sacar la viruta. Bajar el avance lo empeoró.', no: ['Al bajarlo falló antes.', '', 'Corta es mejor.', 'Es de los metales más fáciles de cortar.'] },
preg: [
{ q: '¿Cuántos puntos hacen falta para localizar una pieza en una prensa o plantilla?', o: ['4', '6', '8', '12'], ok: 1, si: '3-2-1: uno por grado de libertad.', no: 'Cuenta los movimientos de un cuerpo rígido.' },
{ q: 'Saliente de la fresa de 20 a 40 mm. ¿Cuánto más se flexiona?', o: ['2 veces', '4 veces', '8 veces', '16 veces'], ok: 2, si: 'Va con $L^3$.', no: 'Es un voladizo.' },
{ q: 'Una esquina interior del modelo tiene radio cero. ¿Qué ocurre en la fresadora?', o: ['Queda perfecta', 'Queda con el radio de la fresa: hay que rediseñarla', 'Se rompe la pieza', 'La máquina la omite'], ok: 1, si: 'Se diseña con radio un poco mayor que el de la fresa, para que no se detenga en la esquina.', no: 'Una herramienta redonda no puede hacer una esquina interior viva.' },
],
explica: { q: 'Explica por qué cortar "despacito y suave" puede dañar más la herramienta que cortar decidido.', claves: ['Cada diente debe arrancar una viruta con cierto espesor.', 'Si avanza muy poco, el filo roza en lugar de cortar.', 'El roce calienta, y sin viruta no hay quién se lleve el calor.', 'Demasiado avance, en cambio, lo parte.'] },
uso: R`
- **Placas de robots** en aluminio con CNC de escritorio: pasadas poco profundas y rápidas.
- **PCB por fresado:** puntas de 0,2 mm, rpm altas y avance por diente de micras.
- **Costo:** se paga tiempo de máquina y número de sujeciones.
- **Diseño:** agujeros y radios estándar ahorran cambios de herramienta.`,
ref: [['groover', 'Teoría del maquinado, vida de herramienta y CNC']],
};
