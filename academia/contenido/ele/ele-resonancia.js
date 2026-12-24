import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Una radio recibe cientos de emisoras a la vez por la misma antena y solo escuchas una. No hay un programa que elija: hay una bobina y un capacitor que "prefieren" una frecuencia. Todo lo demás pasa de largo.

Elegir frecuencias es filtrar. Y filtrar es lo que separa la señal útil del ruido en cualquier robot.`,
teoria: R`
## Cuando las reactancias se cancelan
$X_L=\omega L$ crece con la frecuencia y $X_C=1/\omega C$ baja. En una frecuencia se igualan:
$$ f_0=\frac1{2\pi\sqrt{LC}} $$ # La bobina y el capacitor intercambian energía entre ellos y no piden nada a la fuente.
| | Serie | Paralelo |
|-|-|-|
| $\lvert Z\rvert$ en $f_0$ | mínima, solo $R$ | máxima |
| Uso | dejar pasar | bloquear |

## Factor de calidad
$$ Q=\frac{\omega_0L}R=\frac1R\sqrt{\frac LC}=\frac1{2\zeta},\qquad BW=\frac{f_0}Q $$ # Energía guardada entre energía perdida por ciclo, por 2π. Válido para el RLC serie.
Un $Q$ alto selecciona fino, pero tarda en responder: cerca de $Q$ ciclos en llegar a su amplitud final.
!ojo En resonancia serie, el voltaje sobre L y sobre C es **Q veces** el de la fuente. Con $Q=50$ y 10 V aparecen 500 V. Hay capacitores que mueren así.

## Función de transferencia y Bode
El cociente salida/entrada depende de la frecuencia: $H(j\omega)$. Se dibuja el módulo en decibelios, $20\log|H|$, contra la frecuencia en escala logarítmica.
|Pasa-bajas RC|$H=\dfrac1{1+j\omega RC}$, $f_c=\dfrac1{2\pi RC}$|
|Pasa-altas RC|$H=\dfrac{j\omega RC}{1+j\omega RC}$|
En $f_c$ la salida es $0{,}707$ de la entrada (−3 dB) y el desfase, 45°. Más allá cae **20 dB por década** (a la décima parte cada vez que la frecuencia se multiplica por 10). Un LC de segundo orden cae 40 dB/década.

## Encadenar filtros
Dos RC seguidos no son simplemente el producto: el segundo carga al primero. Se puede separar con un seguidor, o hacer el segundo con una impedancia 10 veces mayor.
**Orden $n$:** $20n$ dB/década. Más orden, más pendiente y más retardo: siempre se paga en **fase**.

## Elegir la frecuencia de corte
Pasa la señal, bloquea el ruido, y pregunta cuánto retardo toleras:
- El retardo de un RC es cercano a $\tau$.
- En un lazo de control, un filtro en $f_c$ quita 45° de fase en $f_c$ y 5,7° en $f_c/10$.
Regla: el corte, al menos 10 veces por encima de lo que controlas.

## Resonancias no deseadas
El filtro LC a la salida de una fuente, el cable largo de un motor, un cristal de cuarzo ($Q>10\,000$). Un LC sin amortiguar amplifica en $f_0$ justo lo que querías quitar: se le agrega un ramal $R$–$C$ en paralelo, con $R\approx\sqrt{L/C}$.`,
form: [[R`f_0=\frac1{2\pi\sqrt{LC}}`, 'Resonancia'], [R`Q=\frac1R\sqrt{L/C}`, 'Calidad (serie)'], [R`f_c=\frac1{2\pi RC}`, 'Corte RC'], [R`|H|=\frac1{\sqrt{1+(f/f_c)^2}}`, 'Pasa-bajas']],
ejemplo: { t: 'Limpiar la lectura de un sensor que comparte cable con un motor', d: { fs: 10, fn: 20000, An: 200, R: 4.7, C: 0.22 }, c: ({ fs, fn, An, R, C }) => { const fc = 1e6 / (2 * Math.PI * R * 1000 * C), H = (f) => 1 / Math.sqrt(1 + (f / fc) ** 2); return { fc, s: 100 * H(fs), ph: Math.atan(fs / fc) * 57.29578, n: An * H(fn), dB: 20 * Math.log10(H(fn)), tau: R * C, q: 5000 / 4096, n2: An * H(fn) ** 2, tk: R * C * Math.log(4096 * 2) }; }, x: R`
**Datos.** Un sensor varía hasta {{fs}} Hz. Le llega ruido del PWM de un motor: {{An}} mV a {{fn}} Hz. Se propone un RC de {{R}} kΩ y {{C}} µF antes de un ADC de 12 bits a 5 V.
**Incógnita.** ¿Queda limpio?

**Corte.** $f_c=\dfrac1{2\pi RC}={{fc:0}}$ Hz.
**Señal.** A {{fs}} Hz pasa el {{s:2}} % con {{ph:1}}° de atraso.
**Ruido.** $|H|\approx f_c/f$: {{dB:1}} dB. Quedan {{n:2}} mV.
**Comparación.** Un paso del ADC son {{q:2}} mV: el ruido queda del orden de un paso.
**Interpretación.** Es suficiente para muchas aplicaciones. Con una segunda etapa igual, separada por un seguidor, bajaría a {{n2:3}} mV. El costo: si el multiplexor cambia de canal, el RC necesita $\tau\ln(2^{13})={{tk:0}}$ ms para asentarse a medio paso. Y antes que filtrar, conviene separar el cable del sensor del cable del motor: es gratis.` },
lab: ['rlc', { t: 'rlc', o: 'sen', V: 5, R: 20, L: 10, C: 1, f: 1590 }, ['Estás cerca de la resonancia. Afina la frecuencia hasta el máximo.', 'Baja R y mira cómo sube el voltaje en el capacitor por encima del de la fuente.', 'Mide las dos frecuencias donde la corriente cae a 0,707 y calcula Q.']],
ej: [
{ n: 1, g: (r) => ({ R: r.de([1, 2.2, 4.7, 10, 22, 47]), C: r.de([1, 4.7, 10, 22, 47, 100]), k: r.de([2, 3, 5, 10]) }), x: d => `Un pasa-bajas tiene ${f(d.R)} kΩ y ${f(d.C)} nF. ¿Cuál es su frecuencia de corte? ¿Qué porcentaje deja pasar a ${d.k} veces esa frecuencia?`, p: [['f', '$f_c$', 'Hz'], ['p', 'Pasa', '%']], s: ({ R, C, k }) => ({ f: 1e6 / (2 * Math.PI * R * C), p: 100 / Math.sqrt(1 + k * k) }), h: ['kΩ·nF = µs.', '$|H|=1/\\sqrt{1+k^2}$.'], y: R`$f_c={{f:1}}$ Hz. Pasa el {{p:1}} %.`, m: [[({ k }) => ({ p: 100 / (1 + k) }), 'Es la raíz de la suma de cuadrados: parte real e imaginaria.']] },
{ n: 2, g: (r) => ({ L: r.e(1, 47), C: r.de([1, 2.2, 4.7, 10, 22, 47]), R: r.e(5, 60, 5), V: r.e(1, 10) }), x: d => `Un RLC serie tiene ${d.L} mH, ${f(d.C)} nF y ${d.R} Ω, con ${d.V} V. Halla la frecuencia de resonancia, Q y el voltaje sobre el capacitor en resonancia.`, p: [['f', '$f_0$', 'kHz'], ['Q', '$Q$', ''], ['v', '$V_C$', 'V']], s: ({ L, C, R, V }) => { const Q = Math.sqrt((L * 1e6) / C) / R; return { f: 1000 / (2 * Math.PI * Math.sqrt(L * C)), Q, v: Q * V }; }, h: ['$\\sqrt{LC}$ con L en H y C en F.', '$V_C=QV$.'], y: R`$f_0={{f:2}}$ kHz, $Q={{Q:1}}$, $V_C={{v:0}}$ V: elige bien el capacitor.`, m: [[({ V }) => ({ v: V }), 'En resonancia la fuente cae toda en R, pero L y C tienen Q veces más, con signos opuestos.']] },
{ n: 3, g: (r) => ({ s: r.e(1, 20), n: r.e(1, 20), a: r.e(20, 50, 10) }), x: 'Una señal llega hasta {{s}} Hz y el ruido está en {{n}} kHz. Se quiere atenuar el ruido al menos {{a}} dB con un solo RC. ¿Cuál es la frecuencia de corte máxima? ¿Cuántos grados se atrasa la señal en {{s}} Hz con ese corte?', p: [['c', '$f_c$', 'Hz'], ['p', 'Atraso', '°', 0.03]], s: ({ s, n, a }) => { const c = (n * 1000) / Math.sqrt(10 ** (a / 10) - 1); return { c, p: Math.atan(s / c) * 57.29578 }; }, h: ['$|H|^2=\\frac1{1+(f/f_c)^2}=10^{-a/10}$.', 'Atraso $=\\arctan(f/f_c)$.'], y: R`$f_c=\frac{f_n}{\sqrt{10^{a/10}-1}}={{c:2}}$ Hz. Atraso: {{p:1}}°. Si es demasiado para tu lazo de control, usa dos etapas con corte más alto.`, m: [[({ n, a }) => ({ c: (n * 1000) / 10 ** (a / 10) }), 'Son 20 dB por década en amplitud: el factor es $10^{a/20}$.']] },
],
falla: { t: 'un filtro que empeoró la fuente', x: 'A la salida de una fuente conmutada se agrega un filtro de 10 µH y 100 µF cerámicos para bajar el rizado. El rizado baja, pero al cambiar la carga el voltaje oscila a 5 kHz durante milisegundos.', q: '¿Qué ocurre?', l: ['La bobina está saturada', 'El LC casi no tiene pérdidas y resuena en 5 kHz con cada golpe de carga', 'El capacitor es muy chico', 'La fuente está dañada'], ok: 1, si: '$f_0=1/2\\pi\\sqrt{LC}=5$ kHz. Un electrolítico en paralelo, cuya ESR amortigua, lo resuelve.', no: ['Subiría el rizado.', '', 'Más capacidad solo mueve la resonancia.', 'Sin el filtro funciona bien.'] },
preg: [
{ q: 'En resonancia, un RLC serie visto desde la fuente parece…', o: ['un capacitor', 'una bobina', 'una resistencia pura', 'un circuito abierto'], ok: 2, si: 'Las reactancias se anulan y la corriente está en fase.', no: 'Suma $j\\omega L+1/j\\omega C$ en $\\omega_0$.' },
{ q: 'Un filtro con mucha pendiente, usado en un lazo de control…', o: ['siempre mejora el control', 'agrega retardo y puede desestabilizarlo', 'no tiene efecto', 'elimina el error'], ok: 1, si: 'Más orden significa más fase perdida.', no: 'Quitar ruido tiene un precio en tiempo.' },
{ q: '−40 dB en amplitud equivale a quedarse con…', o: ['40 %', '4 %', '1 %', '0,01 %'], ok: 2, si: '$10^{-40/20}=0{,}01$.', no: 'Divide los dB entre 20.' },
],
explica: { q: 'Explica cómo un circuito puede escoger una sola emisora entre muchas.', claves: ['La bobina se opone a lo rápido y el capacitor a lo lento.', 'Hay una sola frecuencia donde las dos oposiciones se cancelan.', 'En esa frecuencia la señal crece y las demás casi no pasan.', 'Al girar la perilla se cambia el capacitor y con él la frecuencia elegida.'] },
uso: R`
- **Antialias** antes de cualquier ADC.
- **Alimentación:** filtros LC amortiguados.
- **Sensores inductivos:** la resonancia cambia al acercar metal.
- **Carga inalámbrica:** dos bobinas resonantes sintonizadas.`,
ref: [['sadiku', 'Respuesta en frecuencia y resonancia'], ['horowitz', 'Filtros RC y LC'], ['ott', 'Filtros de alimentación']],
};
