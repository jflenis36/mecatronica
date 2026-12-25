import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Una fuente es una promesa: "te doy 5 V, pidas lo que pidas". Cumplirla exige medir la salida todo el tiempo y corregirla, igual que tú ajustas la llave de la ducha cuando alguien abre otra canilla.

La mitad de los problemas "raros" de un robot (reinicios, sensores que bailan, fallas de comunicación) son una fuente que no cumplió su promesa durante unos microsegundos.`,
teoria: R`
## Qué se le pide a una fuente
|Voltaje y tolerancia|3,3 V ± 5 %|
|Corriente continua y **de pico**|un wifi: 80 mA de media, 400 mA en ráfagas|
|Regulación de línea y de carga|cuánto cambia al variar la entrada o el consumo|
|Rizado y ruido|milivoltios pico a pico|
|Respuesta transitoria|cuánto cae y cuánto tarda en volver|
|Protecciones|corto, sobretemperatura, inversión|

## Regulador lineal
Un transistor en serie hace de resistencia variable y quema la diferencia:
$$ P=(V_i-V_o)\,I_o+V_iI_q,\qquad\eta\approx\frac{V_o}{V_i} $$ # La corriente de entrada es igual a la de salida.
Necesita un margen mínimo entre entrada y salida (**dropout**): 2 V en un 7805, 0,1–0,3 V en un **LDO**.
A favor: simple, barato y muy silencioso. En contra: calor. Úsalo cuando $(V_i-V_o)I_o<1$ W o para la parte analógica.
!ojo Muchos LDO exigen un capacitor de salida con ESR en cierto rango. Con el equivocado, oscilan.

## Regulador conmutado
Guarda energía en una bobina y la entrega a pedazos: 80–95 % de eficiencia, a cambio de ruido y más piezas. Lo estudiarás en la lección siguiente.
**La combinación habitual:** batería → conmutado a 5 V → LDO a 3,3 V para lo sensible.

## Cómo regula: el lazo
Compara una fracción de la salida con una referencia interna:
$$ V_o=V_{ref}\left(1+\frac{R_1}{R_2}\right) $$ # Referencias típicas: 0,6; 0,8; 1,25 V.
Es un lazo de control con su ancho de banda. Entre que la carga salta y el lazo reacciona pasan microsegundos: ese hueco lo cubren los **capacitores**.
$$ \Delta V\approx\Delta I\left(ESR+\frac{\Delta t}{C}\right) $$ # Caída ante un salto de carga ΔI que dura Δt hasta que el lazo responde.

## Baterías
| Química | V nominal (lleno–vacío) | Rasgo |
|-|-|-|
| Li-ion / LiPo | 3,7 (4,2–3,0) | densa; exige protección |
| LiFePO₄ | 3,2 (3,65–2,5) | segura, 2000+ ciclos |
| NiMH | 1,2 | robusta |
| Plomo | 2,0 | pesada, barata |
$$ t\approx\frac{C_{Ah}\cdot0{,}8}{I_{medio}},\qquad I_{max}=C_{Ah}\times\text{tasa C} $$ # Se cuenta con un 80 % de la capacidad. 2,2 Ah a 30C: 66 A.
Se hace el **presupuesto en vatios**, no en amperios, porque hay varios voltajes.
!ojo Una celda de litio por debajo de 2,5 V o por encima de 4,25 V puede incendiarse. BMS siempre; carga a 0,5–1C con cargador específico.

## Árbol de alimentación
Dibuja qué alimenta a qué, con corriente media y pico en cada rama, fusible cerca de la batería, y las ramas de motores separadas de la lógica desde el origen.`,
form: [[R`P=(V_i-V_o)I_o`, 'Calor de un lineal'], [R`V_o=V_{ref}(1+R_1/R_2)`, 'Ajuste de salida'], [R`\Delta V=\Delta I(ESR+\Delta t/C)`, 'Salto de carga'], [R`t=0{,}8C_{Ah}/I`, 'Autonomía']],
ejemplo: { t: 'El árbol de alimentación de un robot pequeño', d: { Vb: 11.1, Pm: 24, Pc: 6, Ps: 0.8, C: 2.2, Rj: 50 }, c: ({ Vb, Pm, Pc, Ps, C, Rj }) => { const e = 0.9, I5 = (Pc + (Ps * 5) / 3.3) / 5, Pl = (Ps / 3.3) * 1.7, P = Pm + (Pc + (Ps * 5) / 3.3) / e, I = P / Vb; return { I33: (Ps / 3.3) * 1000, Pl, Tl: Pl * Rj, P5: Pc + (Ps * 5) / 3.3, I5, Pb: (Pc + (Ps * 5) / 3.3) / e, P, I, t: ((C * 0.8) / I) * 60, dl: (Vb - 5) * I5, Wh: Vb * C, f: Math.ceil((I * 3) / 5) * 5 }; }, x: R`
**Datos.** Batería 3S de {{Vb}} V y {{C}} Ah. Motores: {{Pm}} W de media. Computador a 5 V: {{Pc}} W. Micro y sensores a 3,3 V: {{Ps}} W.
**Incógnitas.** Reguladores y autonomía.

**Rama de 3,3 V.** {{I33:0}} mA desde los 5 V con un LDO: disipa {{Pl:2}} W, sube {{Tl:0}} °C con {{Rj}} °C/W. Aceptable.
**Rama de 5 V.** Computador más lo que toma el LDO: {{P5:2}} W, {{I5:2}} A. Con un regulador lineal desde la batería se quemarían {{dl:1}} W: **imposible**. Conmutado al 90 %: toma {{Pb:2}} W.
**Total.** {{P:1}} W, {{I:2}} A de media.
**Autonomía.** $\dfrac{0{,}8\times{{C}} }{ {{I:2}} }={{t:0}}$ minutos.
**Fusible.** Los motores al arrancar piden varias veces la media: uno de {{f:0}} A lento, junto a la batería.
**Interpretación.** El 70 % del consumo son motores: ahí se gana autonomía. Con 5 V de regulador de 3 A sobra para el computador, pero cuida el **pico**: si pide 2,5 A en 10 µs, un capacitor de 220 µF de baja ESR evita que se reinicie.` },
lab: ['termico', { P: 6, jc: 3, cs: 0.5, sa: 15, Cs: 30, Ta: 30, max: 125 }, ['Este es un regulador lineal que tira 6 W. ¿Llega al límite?', 'Reduce la potencia como si bajaras el voltaje de entrada con un conmutado previo.', 'Mejora el disipador y compara con reducir la potencia: ¿qué es más eficaz?']],
ej: [
{ n: 1, g: (r) => ({ i: r.de([7.4, 9, 12, 24]), o: r.de([3.3, 5]), I: r.e(50, 1000, 50), R: r.e(30, 65, 5) }), x: d => `Un regulador lineal pasa de ${f(d.i)} a ${f(d.o)} V con ${d.I} mA. ¿Qué potencia disipa, con qué eficiencia trabaja y cuánto se calienta con ${d.R} °C/W?`, p: [['P', '$P$', 'W'], ['e', 'Eficiencia', '%'], ['T', 'Subida', '°C']], s: ({ i, o, I, R }) => ({ P: ((i - o) * I) / 1000, e: (100 * o) / i, T: (((i - o) * I) / 1000) * R }), h: ['La corriente es la misma a la entrada y a la salida.'], y: R`{{P:3}} W, {{e:1}} % y {{T:1}} °C sobre el ambiente.`, m: [[({ o, I }) => ({ P: (o * I) / 1000 }), 'Esa es la potencia útil, no la perdida.']] },
{ n: 2, g: (r) => ({ v: r.de([0.6, 0.8, 1.25]), o: r.de([1.8, 3.3, 5, 9, 12]), b: r.de([10, 22, 33]) }), x: d => `Un regulador ajustable tiene referencia de ${f(d.v)} V. Con $R_2=${d.b}$ kΩ a tierra, ¿qué $R_1$ da ${f(d.o)} V? Si las dos resistencias son del 1 %, ¿cuál es, en el peor caso, el error aproximado de salida?`, p: [['R', '$R_1$', 'kΩ'], ['e', 'Error', '%', 0.06]], s: ({ v, o, b }) => ({ R: b * (o / v - 1), e: 2 * (1 - v / o) }), h: ['$V_o=V_{ref}(1+R_1/R_2)$.', 'Solo el término $R_1/R_2$ tiene error, hasta 2 %.'], y: R`$R_1=R_2(V_o/V_{ref}-1)={{R:2}}$ kΩ. Error ≈ $2\%\,(1-V_{ref}/V_o)={{e:2}}$ %, más el de la referencia.`, m: [[({ v, o, b }) => ({ R: (b * o) / v }), 'Falta restar 1.']] },
{ n: 3, g: (r) => ({ I: r.e(0.5, 5, 0.5), t: r.e(5, 50, 5), E: r.e(5, 60, 5), v: r.e(100, 250, 50) }), x: d => `Una carga salta ${f(d.I)} A y el regulador tarda ${d.t} µs en responder. La salida no debe caer más de ${d.v + Math.ceil(d.I * d.E)} mV. Con capacitores de ESR total ${d.E} mΩ, ¿cuántos mV se gastan en la ESR y qué capacitancia hace falta?`, p: [['e', 'Por ESR', 'mV'], ['C', '$C$', 'µF']], s: ({ I, t, E, v }) => ({ e: I * E, C: (I * t * 1000) / (v + Math.ceil(I * E) - I * E) }), h: ['$\\Delta V=\\Delta I(ESR+\\Delta t/C)$.'], y: R`ESR: {{e:1}} mV. Con lo que queda, $C=\frac{I\Delta t}{\Delta V'}={{C:0}}$ µF.`, m: [[({ I, t, E, v }) => ({ C: (I * t * 1000) / (v + Math.ceil(I * E)) }), 'Descuenta primero la caída en la ESR.']] },
],
falla: { t: 'un wifi que se reinicia a media batería', x: 'Un módulo ESP32 se alimenta de una celda LiPo a través de un regulador AMS1117-3.3 (dropout de 1,1 V). Con la batería llena funciona. A 3,9 V empieza a reiniciarse cada vez que transmite.', q: '¿Cuál es la causa?', l: ['La batería está dañada', 'El regulador necesita al menos 4,4 V de entrada: por debajo no puede sostener 3,3 V', 'El wifi está mal configurado', 'Falta antena'], ok: 1, si: 'Con un LDO de 0,2 V de dropout se aprovecha hasta 3,5 V; con un elevador–reductor, toda la batería.', no: ['3,9 V es una carga de casi el 70 %: perfectamente sana.', '', 'No dependería de la batería.', 'Daría poco alcance, no reinicios.'] },
preg: [
{ q: '¿Cuándo eliges un regulador lineal aunque desperdicie energía?', o: ['Nunca', 'Con poca corriente o donde el ruido importa', 'Para motores', 'De 24 a 5 V con 3 A'], ok: 1, si: 'Referencias, sensores y radio agradecen su silencio.', no: 'Calcula la potencia que tiraría en cada caso.' },
{ q: 'Una LiPo de 5 Ah dice 20C. ¿Qué corriente continua admite?', o: ['20 A', '4 A', '100 A', '25 A'], ok: 2, si: 'Los fabricantes suelen exagerar: toma la mitad.', no: 'La tasa C multiplica a la capacidad.' },
{ q: '¿Por qué separar desde la batería la alimentación de motores y de lógica?', o: ['Por estética', 'Para que la caída en los cables de potencia no llegue a la lógica', 'Para usar cables iguales', 'Para gastar menos'], ok: 1, si: 'Es una conexión en estrella.', no: 'Piensa en $\\Delta V=IR$ del cable compartido.' },
],
explica: { q: 'Explica cómo una fuente mantiene su voltaje aunque la carga cambie, usando el ejemplo de la ducha.', claves: ['Mide la salida continuamente.', 'La compara con lo que debería ser.', 'Si baja, deja pasar más; si sube, menos.', 'Tarda un poco en reaccionar, y en ese rato los capacitores sostienen.'] },
uso: R`
- **Robots:** presupuesto de potencia antes de comprar la batería.
- **Lógica:** conmutado más LDO.
- **Banco de pruebas:** fuente con límite de corriente ajustado antes de encender.
- **Seguridad:** fusible, BMS y conector que no se pueda invertir.`,
ref: [['horowitz', 'Reguladores lineales y referencias'], ['scherz', 'Reguladores y fuentes'], ['ott', 'Distribución de alimentación']],
};
