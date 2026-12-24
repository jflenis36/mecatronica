import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Un torniquete de estadio deja pasar en un sentido y traba en el otro. El diodo es eso para la corriente. Con una diferencia: cobra peaje. Cada vez que pasa corriente, se queda con unos 0,7 V.

Con esa pieza se convierte alterna en continua, se protegen circuitos y se fabrica luz. Y entenderla por dentro abre la puerta a los transistores.`,
teoria: R`
## Por dentro: la unión PN
El silicio puro casi no conduce. Con una pizca de fósforo sobran electrones (tipo **N**); con boro, faltan, y cada falta se comporta como una carga positiva móvil, un **hueco** (tipo **P**). Al juntarlos, electrones y huecos vecinos se anulan y queda una zona vacía de portadores con un campo que frena a los demás.
- **Directa** (+ en P): el campo externo vence esa barrera y circula corriente.
- **Inversa:** la zona vacía se ensancha. Solo pasan nanoamperios… hasta la **ruptura**.
$$ I=I_s\left(e^{V/nV_T}-1\right),\qquad V_T=\frac{kT}q\approx25{,}9\ \text{mV} $$ # Shockley. Cada 60 mV más multiplica la corriente por 10 (con n = 1).
Por eso "0,7 V" es una buena aproximación: entre 1 mA y 1 A apenas cambia. Y baja unos **2 mV por grado**: un diodo es también un termómetro.

## Tres modelos
|Ideal|0 V en directa|para entender|
|Caída constante|0,7 V (0,3 Schottky)|para diseñar|
|Exponencial|Shockley|para simular|
**Método:** supón cada diodo encendido o apagado, resuelve, y verifica: si estaba encendido, su corriente debe ser positiva; si estaba apagado, su voltaje menor que 0,7 V. Si no, cambia la suposición.

## Tipos
| Tipo | Rasgo | Uso |
|-|-|-|
| Rectificador (1N4007) | 1 A, 1000 V, lento | red de 50/60 Hz |
| Rápido (UF4007) | se apaga en 75 ns | conmutación |
| Schottky | 0,2–0,5 V, sin recuperación | convertidores, baja tensión |
| Zener | ruptura controlada | referencia, protección |
| TVS | absorbe picos enormes | ESD y transitorios |
| LED | $E_{gap}$ da el color | 1,8 V rojo, 3 V azul y blanco |
| Fotodiodo | la luz crea corriente | sensores |

## Rectificación
Puente de cuatro diodos y un capacitor. El capacitor se carga al pico y alimenta la carga entre picos:
$$ V_{dc}\approx V_p-2V_D-\tfrac12\Delta V,\qquad\Delta V\approx\frac{I}{2fC} $$ # Onda completa: el capacitor se recarga dos veces por ciclo.
!ojo La corriente en los diodos llega en pulsos breves, 5–10 veces la media. Elige diodos y transformador con eso en mente.

## Protección con diodos
- **Volante** en paralelo con una bobina.
- **Sujeción** de una entrada a la alimentación, con resistencia en serie.
- **Polaridad inversa:** en serie es simple pero pierde $V_D\cdot I$; un MOSFET P pierde casi nada.
- **Recuperación inversa:** al invertir de golpe, el diodo conduce al revés unos nanosegundos. En un puente H rápido es una fuente de ruido y calor.`,
form: [[R`I=I_s(e^{V/nV_T}-1)`, 'Ecuación de Shockley'], [R`\Delta V\approx I/(2fC)`, 'Rizado, onda completa'], [R`P=V_DI`, 'Calor en el diodo']],
ejemplo: { t: 'Una fuente sencilla con puente y capacitor', d: { V: 12, f: 60, I: 0.8, C: 2200 }, c: ({ V, f, I, C }) => { const Vp = V * Math.SQRT2, pk = Vp - 1.8, dv = (I / (2 * f * C * 1e-6)); return { Vp, pk, dv, min: pk - dv, dc: pk - dv / 2, Cx: (I / (2 * f * (pk - 10))) * 1e6, Pd: 2 * 0.9 * I, Pr: (pk - dv / 2 - 5) * I, vac: V * 1.15 * 1.1 * Math.SQRT2 }; }, x: R`
**Datos.** Transformador de {{V}} V eficaces, {{f}} Hz, carga de {{I}} A, capacitor de {{C}} µF. Diodos con 0,9 V a esa corriente.
**Incógnitas.** El voltaje continuo, el rizado y qué capacitor comprar.

**Pico.** $V_p={{V}}\sqrt2={{Vp:1}}$ V; tras dos diodos, {{pk:1}} V.
**Rizado.** $\Delta V=\dfrac{I}{2fC}={{dv:2}}$ V. Es mucho, y la aproximación lineal exagera un poco.
**Salida.** Entre {{min:1}} y {{pk:1}} V; media {{dc:1}} V.
**¿Sirve para un regulador que necesita al menos 7 V?** Sí. Para uno que exija 10 V de mínimo también, y bastarían {{Cx:0}} µF.
**Voltaje del capacitor.** En vacío, con la red 10 % alta y el transformador 15 % por encima de su nominal, sube a {{vac:0}} V: se elige de **35 V**, no de 16.
**Interpretación.** Un regulador lineal a 5 V tiraría {{Pr:1}} W en calor, más del doble de los 4 W útiles. Hoy se rectifica igual, pero detrás va un convertidor conmutado.` },
lab: ['diodo', { t: 'com', V: 12, f: '60', C: 470, R: 100, Rs: 100, Vz: 5.1 }, ['Quita el capacitor (0 µF) y mira la onda rectificada.', 'Duplica la capacidad: ¿qué hace el rizado?', 'Cambia al Zener y encuentra la carga mínima con la que aún regula.']],
ej: [
{ n: 1, g: (r) => ({ V: r.de([6, 9, 12, 15, 24]), I: r.e(100, 2000, 100), C: r.de([1000, 2200, 3300, 4700]), f: r.de([50, 60]) }), x: 'Un puente con transformador de {{V}} V eficaces a {{f}} Hz alimenta {{I}} mA con {{C}} µF. Con 0,7 V por diodo, halla el pico de salida y el rizado.', p: [['p', 'Pico', 'V'], ['r', 'Rizado', 'V']], s: ({ V, I, C, f }) => ({ p: V * Math.SQRT2 - 1.4, r: (I * 1000) / (2 * f * C) }), h: ['Conducen dos diodos a la vez.', '$\\Delta V=I/2fC$.'], y: R`Pico {{p:2}} V. Rizado {{r:2}} V.`, m: [[({ I, C, f }) => ({ r: (I * 1000) / (f * C) }), 'En onda completa se recarga dos veces por ciclo.'], [({ V }) => ({ p: V * Math.SQRT2 - 0.7 }), 'En un puente la corriente cruza dos diodos.']] },
{ n: 2, g: (r) => ({ V: r.de([9, 12, 15]), z: r.de([3.3, 5.1, 6.2]), I: r.e(5, 30, 5), m: r.e(5, 10, 5) }), x: d => `Un Zener de ${f(d.z)} V debe alimentar ${d.I} mA desde ${d.V} V, con al menos ${d.m} mA siempre en el Zener. ¿Qué resistencia en serie usas y qué potencia llega a disipar el Zener si se desconecta la carga?`, p: [['R', '$R_s$', 'Ω'], ['P', 'Potencia', 'mW']], s: ({ V, z, I, m }) => ({ R: ((V - z) / (I + m)) * 1000, P: z * (I + m) }), h: ['Por $R_s$ pasa la suma.', 'Sin carga, todo va al Zener.'], y: R`$R_s=\frac{V-V_z}{I_L+I_z}={{R:0}}$ Ω. Sin carga el Zener disipa $V_z(I_L+I_z)={{P:0}}$ mW.`, m: [[({ V, z, I }) => ({ R: ((V - z) / I) * 1000 }), 'Falta la corriente del propio Zener.']] },
{ n: 3, g: (r) => ({ a: r.e(0.55, 0.65, 0.01), k: r.de([10, 20, 50, 100]), T: r.e(10, 60, 10) }), x: d => `Un diodo con $n=1$ marca ${f(d.a)} V a 1 mA y 25 °C ($V_T=25{,}7$ mV). ¿Qué voltaje tendrá a ${d.k} mA? ¿Y a 1 mA si se calienta ${d.T} °C (−2 mV/°C)?`, p: [['v', 'A más corriente', 'V', 0.005], ['t', 'Más caliente', 'V', 0.005]], s: ({ a, k, T }) => ({ v: a + 0.0257 * Math.log(k), t: a - 0.002 * T }), h: ['$\\Delta V=V_T\\ln(I_2/I_1)$.'], y: R`$V=V_1+V_T\ln({{k}})={{v:3}}$ V. Caliente: {{t:3}} V. Multiplicar la corriente cuesta decenas de milivoltios.`, m: [[({ a, k }) => ({ v: a + 0.0257 * Math.log10(k) }), 'Es logaritmo natural.']] },
],
falla: { t: 'dos LED en paralelo que no brillan igual', x: 'Dos LED blancos del mismo modelo se conectan en paralelo con una sola resistencia. Uno brilla mucho más. A la semana ese se quema, y al día siguiente el otro.', q: '¿Por qué?', l: ['La resistencia era muy alta', 'Sus voltajes directos difieren un poco y la curva exponencial da casi toda la corriente a uno', 'Están al revés', 'La batería se descargó'], ok: 1, si: 'Además, al calentarse baja su voltaje y toma todavía más. Una resistencia por LED, o todos en serie.', no: ['Brillarían poco los dos y no se quemarían.', '', 'No encenderían.', 'Brillarían menos.'] },
preg: [
{ q: '¿Qué ventaja tiene un Schottky en un convertidor de 3,3 V?', o: ['Soporta más voltaje', 'Pierde menos: 0,3 V de 3,3 es 9 %, contra 21 % con 0,7', 'Es más barato', 'Emite luz'], ok: 1, si: 'Y se apaga casi al instante.', no: 'Compara la caída con el voltaje de salida.' },
{ q: 'Un LED azul necesita más voltaje que uno rojo porque…', o: ['es más grande', 'sus fotones llevan más energía', 'tiene más resistencia', 'está al revés'], ok: 1, si: '$E=1240/\\lambda$: 2,7 eV a 460 nm.', no: 'Relaciona color, energía del fotón y energía por carga.' },
{ q: 'Supones un diodo encendido y al resolver su corriente da −2 mA. Entonces…', o: ['conduce al revés', 'la suposición era falsa: está apagado', 'hay 2 mA de fuga', 'se quemó'], ok: 1, si: 'Se repite con el diodo abierto.', no: 'Un diodo normal no conduce en inversa.' },
],
explica: { q: 'Explica qué hace un diodo y cómo se convierte la corriente del enchufe en una corriente continua.', claves: ['Deja pasar la corriente en un solo sentido.', 'La del enchufe va y viene; cuatro diodos la enderezan.', 'Un capacitor guarda energía en los picos y la entrega en los huecos.', 'Queda una pequeña ondulación, menor con más capacidad.'] },
uso: R`
- **Diodo volante** en cada relé, solenoide y motor.
- **TVS** en conectores que salen de la caja.
- **Schottky** en convertidores y para unir dos fuentes.
- **Sensores:** fotodiodos y termómetros de silicio.`,
ref: [['sedra', 'Diodos y circuitos rectificadores'], ['scherz', 'Semiconductores: diodos'], ['horowitz', 'Diodos y rectificación']],
};
