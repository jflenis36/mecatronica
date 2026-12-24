import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Pesar una carta en una báscula de camiones no funciona, aunque la báscula sea excelente. Medir bien no es tener el aparato más caro: es que el **conjunto** (sensor, cable, circuito, cálculo) esté pensado para lo que quieres saber.

En el libro usaste el multímetro. Aquí construyes tu propia cadena de medida y aprendes a decir cuánto confías en ella.`,
teoria: R`
## El vocabulario exacto
|Exactitud|qué tan cerca del valor verdadero|
|Precisión|qué tan parecidas son las repeticiones|
|Resolución|el cambio más pequeño que se distingue|
|Sensibilidad|salida por unidad de entrada|
|Histéresis|diferencia al llegar subiendo o bajando|
|Deriva|cambio lento con el tiempo o la temperatura|
Una balanza puede tener resolución de 0,01 g y exactitud de 5 g.

## Medir afecta lo medido
Un voltímetro de 10 MΩ en un punto de 1 MΩ lee 9 % de menos. Un amperímetro mete resistencia. Una sonda de osciloscopio en ×1 carga con 100 pF; en ×10, con unos 12 pF: úsala siempre en ×10 y compénsala.
**Cuatro hilos (Kelvin):** dos llevan la corriente y dos miden el voltaje. Como por estos casi no pasa corriente, los cables no cuentan. Imprescindible por debajo de 1 Ω.

## Modo diferencial y modo común
Dos cables captan casi el mismo ruido. Si mides su **diferencia**, desaparece:
$$ V_o=G\left(V_d+\frac{V_{cm}}{CMRR}\right),\qquad CMRR_{dB}=20\log_{10}\frac{G_d}{G_{cm}} $$ # 100 dB: 1 V de ruido común aparece como 10 µV.
Un restador con un solo operacional y resistencias del 1 % da apenas unos 34–40 dB: el equilibrio de las resistencias lo es todo. Por eso existen los amplificadores de **instrumentación** integrados.

## El puente y su lectura
Galgas, celdas de carga y sensores de presión son puentes. Para que no importe la fuente, se usa la misma referencia para el puente y el ADC.
Para compensar temperatura se coloca una galga igual, sin deformar, en la rama vecina: el efecto térmico es común y se cancela.

## Osciloscopio
|Ancho de banda|5 veces la frecuencia que quieres ver bien|
|Tiempo de subida propio|$t_r\approx0{,}35/BW$; se suma en cuadratura|
|Muestreo|≥ 4–5 veces el ancho de banda|
$$ t_{visto}=\sqrt{t_{real}^2+t_{osc}^2} $$ # Un equipo de 100 MHz tiene 3,5 ns propios.
!ojo La pinza de tierra del osciloscopio está conectada a la **tierra de la red**. Ponerla en un punto que no lo es hace un cortocircuito. Usa dos canales y réstalos, o una sonda diferencial.

## Calibrar
Dos puntos corrigen offset y ganancia; más puntos, curvatura. El patrón debe ser al menos 4 veces mejor que tu objetivo. Anota fecha y temperatura, y verifica con puntos que **no** usaste para calibrar.

## Informar el resultado
$x=\bar x\pm U$ con sus unidades, el factor de cobertura ($k=2$ para ~95 %) y las cifras que la incertidumbre permite. 12,3847 ± 0,2 está mal escrito; 12,4 ± 0,2 está bien.`,
form: [[R`V_o=G(V_d+V_{cm}/CMRR)`, 'Amplificador diferencial'], [R`t_r\approx0{,}35/BW`, 'Tiempo de subida propio'], [R`t_{visto}=\sqrt{t_r^2+t_{osc}^2}`, 'Flanco observado']],
ejemplo: { t: 'Medir la corriente de un motor en el lado positivo', d: { I: 15, R: 2, Vb: 24, G: 50, C: 100, os: 0.15 }, c: ({ I, R, Vb, G, C, os }) => { const Vd = I * R, e = Vb * 1000 / 10 ** (C / 20), e2 = Vb * 1000 / 10 ** (60 / 20); return { Vd, Vo: (Vd * G) / 1000, e, eI: (e / R) * 1000, e2, eI2: e2 / R, oI: (os / R) * 1000, P: (I * I * R) / 1000, r: (3300 / 4096 / G / R) * 1000, k: 10 }; }, x: R`
**Datos.** {{I}} A máximos por una resistencia de {{R}} mΩ puesta entre la batería de {{Vb}} V y el motor. Amplificador de $G={{G}}$, CMRR de {{C}} dB y offset de {{os}} mV.
**Incógnitas.** Señal y errores.

**Señal.** $V_d=IR={{Vd:0}}$ mV; a la salida, {{Vo:1}} V. La resistencia disipa {{P:2}} W.
**Modo común.** Los dos extremos están a {{Vb}} V: 800 veces la señal. Con {{C}} dB, ese voltaje se cuela como $ {{Vb}}/10^{5}={{e:2}}$ mV, equivalente a {{eI:0}} mA. Es constante si la batería no varía, y se quita calibrando.
**Con un restador casero de 60 dB:** {{e2:0}} mV, o sea {{eI2:0}} A de error. Inservible.
**Offset.** {{os}} mV son {{oI:0}} mA.
**Resolución.** Con ADC de 12 bits a 3,3 V: {{r:1}} mA.
**Conexión.** Cuatro hilos: las pistas de medida salen de los **bordes interiores** de la resistencia, porque 1 mm de pista de potencia puede sumar 0,2 mΩ, un {{k}} % de error.
**Interpretación.** Medir en el lado de tierra evita el modo común, pero no detecta un corto del motor a chasis. Por eso los equipos serios miden arriba.` },
lab: ['ruido', { S: 2, f: 50, Vcm: 1, cm: 40, R: 10, en: 20, B: 10000, n: 1, G: 100 }, ['Sube el CMRR de 40 a 100 dB y mira la interferencia desaparecer.', 'Ahora reduce el ancho de banda: ¿qué parte del ruido baja?', 'Promedia más muestras: ¿sirve también contra la interferencia de red?']],
ej: [
{ n: 1, g: (r) => ({ V: r.e(1, 10), R: r.de([10, 47, 100, 470, 1000]), M: r.de([1, 10]) }), x: d => `Un punto con ${d.V} V y resistencia de Thévenin de ${d.R} kΩ se mide con un voltímetro de ${d.M} MΩ. ¿Qué lee y qué error porcentual comete?`, p: [['v', 'Lectura', 'V'], ['e', 'Error', '%', 0.03]], s: ({ V, R, M }) => { const k = (M * 1000) / (M * 1000 + R); return { v: V * k, e: 100 * (1 - k) }; }, h: ['Es un divisor entre $R_{th}$ y el voltímetro.'], y: R`Lee {{v:3}} V, un {{e:2}} % de menos.`, m: [[({ R, M }) => ({ e: (100 * R) / (M * 1000) }), 'El error se refiere al total: divide entre $R_{th}+R_V$.']] },
{ n: 2, g: (r) => ({ d: r.e(1, 20), c: r.e(0.5, 5, 0.5), G: r.de([50, 100, 200, 500]), k: r.de([60, 80, 100]) }), x: d => `Una señal de ${d.d} mV viaja con ${f(d.c)} V de modo común. El amplificador tiene $G=${d.G}$ y CMRR de ${d.k} dB. ¿Cuánto mide a la salida la señal y cuánto el residuo de modo común? ¿Qué porcentaje de error produce?`, p: [['s', 'Señal', 'V'], ['r', 'Residuo', 'mV'], ['e', 'Error', '%']], s: ({ d, c, G, k }) => { const q = (c * 1000) / 10 ** (k / 20); return { s: (d * G) / 1000, r: q * G, e: (100 * q) / d }; }, h: ['El modo común a la entrada equivale a $V_{cm}/10^{CMRR/20}$.'], y: R`Señal {{s:2}} V, residuo {{r:3}} mV, {{e:3}} %.`, m: [[({ d, c, k }) => ({ e: (100 * c * 1000) / 10 ** (k / 10) / d }), 'Para voltajes se divide entre 20, no entre 10.']] },
{ n: 3, g: (r) => ({ B: r.de([50, 100, 200, 350]), v: r.e(5, 20) }), x: 'Un osciloscopio de {{B}} MHz muestra un flanco de {{v}} ns. ¿Cuánto dura el flanco propio del equipo y cuánto dura en realidad la señal?', p: [['o', 'Propio', 'ns'], ['r', 'Real', 'ns']], piso: { r: 0.05 }, s: ({ B, v }) => { const o = 350 / B; return { o, r: Math.sqrt(Math.max(0, v * v - o * o)) }; }, h: ['$t_{osc}=0{,}35/BW$.', '$t_{real}=\\sqrt{t_{visto}^2-t_{osc}^2}$.'], y: R`Propio: {{o:2}} ns. Real: {{r:2}} ns. Si los dos se parecen, el equipo no sirve para esa medida.`, m: [[({ B, v }) => ({ r: v - 350 / B }), 'Se restan los cuadrados.']] },
],
falla: { t: 'un disparo del diferencial al medir', x: 'Un técnico pone la pinza de tierra de su osciloscopio en la fuente del MOSFET **superior** de un puente conectado a la red rectificada. Salta una chispa y se va la luz.', q: '¿Qué ocurrió?', l: ['El osciloscopio estaba dañado', 'La pinza está unida a la tierra del edificio y cerró un corto a través del equipo', 'El MOSFET estaba en corto', 'La punta era de baja calidad'], ok: 1, si: 'Hace falta una sonda diferencial. Nunca se corta la patilla de tierra del osciloscopio: dejaría su carcasa a voltaje de red.', no: ['Se comportó como fue construido.', '', 'Habría saltado antes.', 'Cualquier punta con tierra haría lo mismo.'] },
preg: [
{ q: 'Un sensor repite 25,31; 25,32; 25,31 °C, y la temperatura real es 23 °C. Es…', o: ['exacto y preciso', 'preciso pero inexacto', 'exacto pero impreciso', 'ni lo uno ni lo otro'], ok: 1, si: 'Buen candidato a calibrar: el error es constante.', no: 'Repetir bien no es acertar.' },
{ q: '¿Por qué se mide una resistencia de 1 mΩ con cuatro hilos?', o: ['Para más corriente', 'Porque los cables y contactos tienen más resistencia que ella', 'Por seguridad', 'Porque es costumbre'], ok: 1, si: 'Los hilos de medida no llevan corriente y no caen.', no: 'Un contacto común tiene varios miliohmios.' },
{ q: 'La incertidumbre es ±0,3 V. ¿Cómo informas 11,8472 V?', o: ['11,8472 ± 0,3', '11,8 ± 0,3', '12', '11,85 ± 0,30000'], ok: 1, si: 'Las cifras del valor llegan hasta donde llega la duda.', no: 'Más cifras aparentan un conocimiento que no tienes.' },
],
explica: { q: 'Explica la diferencia entre un instrumento exacto y uno preciso con el ejemplo de tirar dardos.', claves: ['Preciso: todos los dardos caen juntos.', 'Exacto: caen alrededor del centro.', 'Se puede ser una cosa sin la otra.', 'Si caen juntos pero lejos, basta corregir la puntería; si están dispersos, hay que cambiar la mano.'] },
uso: R`
- **Corriente en drivers:** resistencia Kelvin y amplificador dedicado.
- **Celdas de carga y presión:** puente ratiométrico.
- **Diagnóstico:** elegir sonda y ancho de banda.
- **Informes:** valor, incertidumbre y condiciones.`,
ref: [['fraden', 'Características de los sensores y circuitos de interfaz'], ['horowitz', 'Amplificadores de instrumentación y medidas de precisión'], ['taylor', 'Presentación de incertidumbres']],
};
