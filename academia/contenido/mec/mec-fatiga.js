import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Dobla un clip una vez y no pasa nada. Dóblalo veinte veces en el mismo sitio y se parte, aunque nunca lo cargaste más que la primera vez. Cada ciclo abrió un poco una grieta que no se ve.

Cerca de nueve de cada diez roturas de piezas de máquinas ocurren así: con cargas que un cálculo estático habría aprobado.`,
teoria: R`
## Tres etapas
1. **Nace** una grieta en la superficie, donde hay una esquina, una marca de herramienta o un poro.
2. **Crece** un poco en cada ciclo y deja marcas de playa, como anillos.
3. **Rompe de golpe** cuando lo que queda de sección no alcanza.
Por eso importan tanto el acabado y los detalles, que en el cálculo estático casi no cuentan.

## La curva S–N
Se ensayan probetas a distintas amplitudes hasta romper. En escala logarítmica sale una recta (Basquin):
$$ \sigma_a=\sigma_f'\,(2N)^b,\qquad b\approx-0{,}05\ \text{a}\ -0{,}12 $$ # Un 10 % menos de esfuerzo puede multiplicar la vida por 3.
En aceros hay un piso, el **límite de resistencia a la fatiga** $S_e$, por debajo del cual la vida es prácticamente infinita. El aluminio no lo tiene: siempre hay un número de ciclos que lo rompe.

## Del laboratorio a tu pieza
Para acero, $S_e'\approx0{,}5S_{ut}$ (máximo 700 MPa). La pieza real resiste menos:
$$ S_e=k_ak_bk_ck_dk_e\,S_e' $$ # Marin: superficie, tamaño, tipo de carga, temperatura y confiabilidad.
|$k_a=aS_{ut}^{\,b}$|mecanizado: $4{,}51\,S_{ut}^{-0{,}265}$; laminado: $57{,}7\,S_{ut}^{-0{,}718}$|
|$k_b$|$1{,}24\,d^{-0{,}107}$ para 3–51 mm en flexión|
|$k_e$|0,90 / 0,87 / 0,81 para 90 / 95 / 99 % de confiabilidad|
!ojo Un acero más resistente es más sensible al acabado. En bruto, uno de 1200 MPa puede durar lo mismo que uno de 600.

## Concentradores
En fatiga el pico local **sí** cuenta: $K_f=1+q(K_t-1)$, con sensibilidad $q$ entre 0,6 y 0,95. Un radio generoso en un cambio de diámetro es la mejora más barata que existe.

## Esfuerzo medio
Los ciclos reales no son simétricos: $\sigma_a=\frac{\sigma_{max}-\sigma_{min}}2$, $\sigma_m=\frac{\sigma_{max}+\sigma_{min}}2$. Una tracción media abre la grieta; una compresión la cierra (por eso se granalla).
$$ \frac{\sigma_a}{S_e}+\frac{\sigma_m}{S_{ut}}=\frac1n $$ # Goodman. Recta segura entre "solo alterno" y "solo estático".

## Cargas variadas
$$ \sum\frac{n_i}{N_i}=D,\qquad\text{falla cerca de }D=1 $$ # Miner: cada ciclo gasta 1/N de la vida.
!aprox No tiene en cuenta el orden de las cargas; en ensayos la falla aparece con $D$ entre 0,5 y 2.

## Mecánica de fractura
Si ya hay una grieta de largo $a$, lo que manda es la **intensidad de esfuerzos**:
$$ K=Y\sigma\sqrt{\pi a}\ge K_{Ic}\Rightarrow\text{rotura},\qquad\frac{da}{dN}=C(\Delta K)^m $$ # Irwin y Paris. m ≈ 3 en metales. K_Ic: 50–100 MPa√m en aceros, 25–35 en aluminios.
Con eso se decide **cada cuánto inspeccionar**: el tiempo que tarda una grieta detectable en volverse crítica, dividido entre 2 o 3.`,
form: [[R`S_e=k_ak_bk_ck_dk_e\,S_e'`, 'Límite corregido'], [R`\frac{\sigma_a}{S_e}+\frac{\sigma_m}{S_{ut}}=\frac1n`, 'Goodman'], [R`\sum n_i/N_i=1`, 'Miner'], [R`K=Y\sigma\sqrt{\pi a}`, 'Intensidad de esfuerzos']],
ejemplo: { t: 'Un eje con cambio de diámetro que gira cargado', d: { d: 20, Su: 690, M: 60, Kt: 2.1, q: 0.8, T: 80 }, c: ({ d, Su, M, Kt, q, T }) => { const ka = 4.51 * Su ** -0.265, kb = 1.24 * d ** -0.107, Se = ka * kb * 0.81 * 0.5 * Su, Kf = 1 + q * (Kt - 1), s0 = (32000 * M) / (Math.PI * d ** 3), sa = Kf * s0, tm = (16000 * T) / (Math.PI * d ** 3), sm = Math.sqrt(3) * tm, n = 1 / (sa / Se + sm / Su), K2 = 1 + q * 0.4; return { ka, kb, Se, Kf, s0, sa, tm, sm, n, n2: 1 / ((K2 * s0) / Se + sm / Su), h: 1e6 / 1500 / 60 }; }, x: R`
**Datos.** Eje mecanizado de {{d}} mm, acero de $S_{ut}={{Su}}$ MPa. Flexión $M={{M}}$ N·m constante mientras gira, par $T={{T}}$ N·m constante. En el hombro, $K_t={{Kt}}$ y $q={{q}}$. Confiabilidad 99 %.
**Incógnita.** ¿Tendrá vida infinita?

**Clave.** El eje gira: cada fibra pasa de tracción a compresión en cada vuelta. La flexión es **alternante** aunque la carga sea fija; el par es medio.
**Límite de fatiga.** $k_a={{ka:2}}$, $k_b={{kb:2}}$, $k_e=0{,}81$: $S_e={{Se:0}}$ MPa.
**Esfuerzos.** $\sigma_a=K_f\dfrac{32M}{\pi d^3}={{Kf:2}}\times{{s0:0}}={{sa:0}}$ MPa. $\tau_m={{tm:0}}$ MPa, equivalente $\sqrt3\tau_m={{sm:0}}$ MPa.
**Goodman.** $n={{n:2}}$.
**Interpretación.** Con $n<1$ no tiene vida infinita, aunque $\sigma_a$ es apenas la cuarta parte de $S_{ut}$. A 1500 rpm un millón de ciclos son {{h:0}} horas. Ampliando el radio del hombro hasta $K_t=1{,}4$, $n$ sube a {{n2:2}} sin cambiar de acero ni de diámetro.` },
lab: ['fatiga', { Su: 600, sup: 'mec', d: 20, sa: 150, sm: 0, kf: 1.5, n: 600 }, ['Cambia el acabado de mecanizado a pulido y mira el límite de fatiga.', 'Ahora sube la resistencia del acero con acabado laminado. ¿Ganas lo que esperabas?', 'Agrega esfuerzo medio y sigue el punto en el diagrama de Goodman.']],
ej: [
{ n: 1, g: (r) => ({ a: r.e(80, 250, 10), b: r.e(-60, 60, 10) }), x: 'Una pieza oscila entre {{b}} y {{a}} MPa. Halla la amplitud y el esfuerzo medio.', p: [['x', '$\\sigma_a$', 'MPa'], ['y', '$\\sigma_m$', 'MPa']], s: ({ a, b }) => ({ x: (a - b) / 2, y: (a + b) / 2 }), h: ['Amplitud: la mitad del recorrido.'], y: R`$\sigma_a={{x}}$ y $\sigma_m={{y}}$ MPa.`, m: [[({ a, b }) => ({ x: a - b }), 'Ese es el rango completo. La amplitud es la mitad.']] },
{ n: 2, g: (r) => ({ a: r.e(40, 120, 10), m: r.e(20, 200, 20), Se: r.e(180, 300, 20), Su: r.e(500, 900, 50), Kf: r.e(1.2, 2, 0.1) }), x: d => `Con $S_e=${d.Se}$ y $S_{ut}=${d.Su}$ MPa, una pieza ve $\\sigma_a=${d.a}$ y $\\sigma_m=${d.m}$ MPa nominales, y $K_f=${f(d.Kf)}$ aplicado solo a la parte alterna. Halla $n$ por Goodman y di si tendrá vida infinita.`, p: [['n', '$n$', ''], ['v', '¿Vida infinita?', '', [['s', 'Sí'], ['x', 'No']]]], s: ({ a, m, Se, Su, Kf }) => { const n = 1 / ((Kf * a) / Se + m / Su); return { n, v: n >= 1 ? 's' : 'x' }; }, h: ['$1/n=K_f\\sigma_a/S_e+\\sigma_m/S_{ut}$.'], y: R`$n={{n:2}}$. Con $n\ge1$ el punto cae por debajo de la recta de Goodman.`, m: [[({ a, m, Se, Su }) => ({ n: 1 / (a / Se + m / Su) }), 'Falta multiplicar la amplitud por $K_f$.']] },
{ n: 3, g: (r) => ({ s: r.e(80, 200, 10), a: r.e(1, 3, 0.5), K: r.e(26, 60, 2) }), x: d => `Una placa a tracción de ${d.s} MPa tiene una grieta de borde ($Y=1{,}12$) de ${f(d.a)} mm, y $K_{Ic}=${d.K}$ MPa√m. ¿Cuánto vale $K$ ahora y con qué largo de grieta se romperá?`, p: [['k', '$K$', 'MPa√m'], ['c', '$a_c$', 'mm']], s: ({ s, a, K }) => ({ k: 1.12 * s * Math.sqrt(Math.PI * a * 1e-3), c: ((K / (1.12 * s)) ** 2 / Math.PI) * 1000 }), h: ['$K=Y\\sigma\\sqrt{\\pi a}$ con $a$ en metros.', 'Despeja $a$ con $K=K_{Ic}$.'], y: R`$K={{k:2}}$ MPa√m. $a_c=\frac1\pi\left(\frac{K_{Ic}}{Y\sigma}\right)^2={{c:1}}$ mm.`, m: [[({ s, K }) => ({ c: (K / (1.12 * s) / Math.PI) * 1000 }), 'Hay que elevar al cuadrado al despejar de la raíz.']] },
],
falla: { t: 'un tornillo que se rompe siempre en el mismo hilo', x: 'Un tornillo M8 une la biela de un mecanismo alternativo. Se rompe cada dos semanas en el primer hilo dentro de la tuerca. La fractura muestra marcas de playa. Se montó "bien apretado a mano" porque la carga es pequeña.', q: '¿Cuál es la causa más probable y su solución?', l: ['Falta de lubricación; engrasar', 'Precarga insuficiente: toda la carga alterna pasa por el tornillo; hay que apretar con torquímetro', 'Tornillo demasiado grueso; usar M5', 'Carga estática excesiva; usar dos tuercas'], ok: 1, si: 'Con precarga alta, el tornillo solo ve una fracción pequeña de la carga variable, porque la comparte con las piezas apretadas.', no: ['No cambia la carga alterna.', '', 'Uno más delgado tendría más esfuerzo.', 'Las marcas de playa indican fatiga, no sobrecarga.'] },
preg: [
{ q: 'Un eje gira con una carga vertical constante. El esfuerzo de flexión en un punto de su superficie es…', o: ['constante', 'alternante, un ciclo por vuelta', 'cero', 'solo cortante'], ok: 1, si: 'El punto pasa arriba (compresión) y abajo (tracción).', no: 'La carga está quieta, pero el material da la vuelta.' },
{ q: '¿Por qué los aviones de aluminio tienen vida limitada en ciclos?', o: ['Porque el aluminio se oxida', 'Porque el aluminio no tiene límite de fatiga', 'Por la pintura', 'Porque pesan mucho'], ok: 1, si: 'Siempre hay un N que rompe. Se vuela con inspecciones y retiro programado.', no: 'Recuerda la forma de la curva S–N del aluminio.' },
{ q: 'Se cambia un acero de 500 a 1000 MPa con acabado laminado en bruto. La resistencia a fatiga…', o: ['se duplica', 'mejora poco', 'baja a la mitad', 'se cuadruplica'], ok: 1, si: '$k_a$ cae casi tanto como sube $S_{ut}$. Vale más pulir.', no: 'Calcula $k_aS_{ut}$ con $k_a=57{,}7S_{ut}^{-0{,}718}$.' },
],
explica: { q: 'Explica por qué una pieza que soporta bien una carga puede romperse con esa misma carga después de un mes.', claves: ['Cada ciclo abre un poco una grieta muy pequeña.', 'Empieza en la superficie, en una esquina o una marca.', 'Cuando lo que queda ya no alcanza, se rompe de golpe.', 'Se evita con esquinas redondeadas, buen acabado y menos carga repetida.'] },
uso: R`
- **Ejes, resortes y tornillos** se dimensionan por fatiga, no por resistencia.
- **Cables de robots:** su vida se da en millones de flexiones a un radio mínimo.
- **Impresión 3D:** las capas son miles de microgrietas; mantén los esfuerzos muy por debajo del límite.
- **Mantenimiento:** el intervalo de inspección sale de la ley de Paris.`,
ref: [['shigley', 'Falla por fatiga resultante de carga variable'], ['norton', 'Fatiga y concentradores'], ['callister', 'Fractura y fatiga']],
};
