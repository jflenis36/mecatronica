import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Un baterista marca el compás y toda la banda se apoya en él. Nadie cuenta segundos en su cabeza. Un temporizador es el baterista del micro: un contador de hardware que nunca se distrae, y del que cuelgan el PWM, las medidas de tiempo y los lazos de control.

En el libro usaste el PWM como una perilla. Aquí lo construyes desde el contador.`,
teoria: R`
## La cadena
Reloj → **preescalador** (divide) → **contador** (0 a ARR) → **comparador** (CCR) → pata.
$$ f=\frac{f_{clk}}{(PSC+1)(ARR+1)},\qquad D=\frac{CCR}{ARR+1} $$ # El +1 aparece porque se cuenta desde cero.
La **resolución** del ciclo de trabajo es $1/(ARR+1)$: con el reloj fijo, más frecuencia es menos resolución.
$$ \text{bits}=\log_2(ARR+1)=\log_2\frac{f_{clk}}{(PSC+1)\,f} $$ # A 80 MHz y 20 kHz: 4000 pasos, casi 12 bits.
Regla: **preescalador mínimo** que haga caber ARR en el registro (16 o 32 bits).

## Modos
|Subida (flanco)|diente de sierra; simple; todos los canales conmutan a la vez|
|Centrado|triángulo; simétrico: menos armónicos. La frecuencia es la mitad con el mismo ARR|
|Una vez|un solo pulso exacto|
|Captura|guarda el valor del contador cuando llega un flanco: mide tiempos|
|Encoder|sube o baja según A y B, sin CPU|
|Con complementarias y tiempo muerto|para medios puentes|

## Qué frecuencia de PWM
| Carga | Frecuencia | Por qué |
|-|-|-|
| LED | 200 Hz – 2 kHz | el ojo no la ve |
| Motor DC | 16 – 25 kHz | fuera del oído, poco rizado |
| BLDC pequeño | 24 – 96 kHz | baja inductancia |
| Servo de hobby | 50 Hz, 1–2 ms | protocolo |
| Calefactor | 0,1 – 1 Hz | es lento; relé de estado sólido |
Límite inferior: el rizado. $\Delta I=\dfrac{V D(1-D)}{Lf}$. Límite superior: pérdidas de conmutación.

## Filtrar el PWM
Con un RC se obtiene un voltaje continuo. Rizado con $RC\gg T$:
$$ \Delta v\approx\frac{V D(1-D)T}{RC} $$ # Más RC: menos rizado, pero respuesta más lenta.

## Medir con captura
Guardando dos flancos: $T=(c_2-c_1)/f_t$. Error de ±1 cuenta: mide **periodo** a baja velocidad y **frecuencia** (pulsos por ventana) a alta velocidad.

## Sincronizar el ADC
En un puente, la corriente tiene rizado. Si el temporizador dispara el ADC en el **centro** del periodo, se lee justo el valor medio, lejos del ruido de los flancos. Todo control de motores serio lo hace.

## Un lazo de control bien marcado
Interrupción del temporizador → leer sensor → calcular → escribir CCR. El periodo es exacto aunque el cálculo varíe, y el CCR se aplica en el siguiente ciclo (registro con **precarga**), sin pulsos cortados.
!ojo ¦delay(10)¦ en un lazo no da 100 Hz: da 10 ms **más** lo que tarde el resto.`,
form: [[R`f=\dfrac{f_{clk}}{(PSC+1)(ARR+1)}`, 'Frecuencia del temporizador'], [R`D=CCR/(ARR+1)`, 'Ciclo de trabajo'], [R`\Delta v\approx VD(1-D)T/RC`, 'Rizado filtrado']],
ejemplo: { t: 'PWM de 20 kHz y servo con el mismo micro', d: { f: 80, p: 20, D: 35, s: 50, w: 1.5 }, c: ({ f, p, D, s, w }) => { const N = (f * 1000) / p, psc = Math.ceil((f * 1e6) / s / 65536), n2 = (f * 1e6) / s / 80; return { N, A: N - 1, C: (N * D) / 100, b: Math.log2(N), r: 100 / N, tot: (f * 1e6) / s, psc, A2: n2 - 1, C2: w * 1000, g: 180 / 1000, tc: 80 }; }, x: R`
**Datos.** Reloj de {{f}} MHz, registros de 16 bits. Un motor necesita {{p}} kHz al {{D}} %; un servo, {{s}} Hz con pulso de {{w}} ms.
**Motor.** Con PSC = 0: $ARR+1=80\,000/20={{N:0}}$. ARR = {{A:0}}, CCR = {{C:0}}.
Resolución: {{r:3}} % ({{b:1}} bits). Suficiente.
**Servo.** Hacen falta {{tot:0}} cuentas por periodo: no caben en 16 bits (65 536). El preescalador debe dividir al menos entre {{psc:0}}. Elegimos dividir entre **{{tc}}**: PSC = 79, y cada cuenta vale 1 µs exacto.
ARR = {{A2:0}}, CCR = {{C2:0}}.
**Resolución del servo.** 1 µs de 1000 útiles: {{g:2}}° sobre 180°. Mejor que la mecánica.
**Interpretación.** Frecuencias tan distintas exigen **dos temporizadores**: comparten preescalador y ARR todos los canales de uno mismo. Se reparten los pines pensando en eso, antes de dibujar la tarjeta.` },
lab: ['pwm', { fclk: '16', psc: 7, arr: 1999, ccr: 500, V: 12, tau: 5 }, ['Calcula la frecuencia y el ciclo de trabajo antes de mirar.', 'Sube la frecuencia reduciendo ARR: ¿qué pierdes?', 'Ajusta la constante de tiempo hasta que la carga vea casi un voltaje continuo.']],
ej: [
{ n: 1, g: (r) => ({ f: r.de([16, 72, 80, 168]), p: r.de([1, 7, 15, 79]), a: r.de([255, 999, 1999, 3999]), c: r.e(10, 90, 5) }), x: d => `Reloj de ${d.f} MHz, PSC = ${d.p}, ARR = ${d.a}, CCR = ${Math.round((d.a + 1) * d.c / 100)}. ¿Frecuencia y ciclo de trabajo?`, p: [['F', '$f$', 'Hz'], ['D', '$D$', '%']], s: ({ f, p, a, c }) => ({ F: (f * 1e6) / (p + 1) / (a + 1), D: (100 * Math.round(((a + 1) * c) / 100)) / (a + 1) }), h: ['Suma 1 a PSC y a ARR.'], y: R`{{F:1}} Hz y {{D:1}} %.`, m: [[({ f, p, a }) => ({ F: (f * 1e6) / p / (a + 1) }), 'PSC divide entre PSC + 1.']] },
{ n: 2, g: (r) => ({ f: r.de([72, 80, 168, 240]), k: r.de([5, 10, 20, 25, 40, 100]) }), x: 'Un temporizador a {{f}} MHz (PSC = 0) genera PWM de {{k}} kHz. ¿Qué ARR se programa? ¿Cuántos bits de resolución da? ¿Y en modo centrado, cuántos?', p: [['a', 'ARR', '', 0.002], ['b', 'Bits', '', 0.01], ['c', 'Centrado', 'bits', 0.01]], s: ({ f, k }) => { const N = (f * 1000) / k; return { a: N - 1, b: Math.log2(N), c: Math.log2(N / 2) }; }, h: ['$ARR+1=f_{clk}/f$.', 'Centrado cuenta de ida y vuelta: la mitad.'], y: R`ARR = {{a:0}}; {{b:1}} bits; centrado, {{c:1}}: exactamente un bit menos.`, m: [[({ f, k }) => ({ b: (f * 1000) / k / 256 }), 'Es el logaritmo en base 2.']] },
{ n: 3, g: (r) => ({ V: r.de([3.3, 5]), D: r.e(20, 80, 10), k: r.e(5, 50, 5), r: r.e(5, 50, 5) }), x: d => `Un PWM de ${f(d.V, 1)} V, ${d.k} kHz y D = ${d.D} % se filtra con RC para obtener un voltaje analógico con rizado pico a pico máximo de ${d.r} mV. ¿Qué constante de tiempo hace falta? ¿Cuánto tardará en asentarse (5τ)?`, p: [['t', '$\\tau$', 'ms'], ['a', 'Asentamiento', 'ms']], s: ({ V, D, k, r }) => { const t = (V * (D / 100) * (1 - D / 100)) / (k * r / 1000); return { t, a: 5 * t }; }, h: ['$\\tau=VD(1-D)T/\\Delta v$.'], y: R`τ = {{t:2}} ms y {{a:1}} ms de asentamiento. Subir la frecuencia mejora los dos.`, m: [[({ V, D, k, r }) => ({ t: (V * (D / 100)) / ((k * r) / 1000) }), 'Falta el factor (1 − D).']] },
],
falla: { t: 'una velocidad con ruido periódico', x: 'Un lazo de velocidad se ejecuta "cada 10 ms" con delay(10). La velocidad calculada como Δcuentas/0,010 oscila 8 % aunque el motor gira parejo.', cod: 'void loop() {\n  int c = lee();\n  v = (c - ant) / 0.010; ant = c;\n  if (i++ % 5 == 0) Serial.println(v);\n  controla(v);\n  delay(10);\n}', q: '¿De dónde viene?', l: ['El encoder tiene mala resolución', 'El periodo real no es 10 ms: varía cuando imprime', 'El PID oscila', 'Ruido eléctrico'], ok: 1, si: 'Se repite cada 5 vueltas, como la impresión. Usa un temporizador, o mide el Δt real y divide entre él.', no: ['Daría un error parejo, no periódico cada 5.', '', 'El motor gira parejo.', 'No tendría ese patrón.'] },
preg: [
{ q: 'Para tener más resolución de PWM a la misma frecuencia necesitas…', o: ['un preescalador mayor', 'un reloj más rápido', 'más corriente', 'otro pin'], ok: 1, si: 'Más cuentas en el mismo tiempo.', no: 'Cuenta cuántos pasos caben en un periodo.' },
{ q: '¿Por qué disparar el ADC en el centro del PWM?', o: ['Es más rápido', 'Ahí la corriente vale su promedio y no hay flancos cerca', 'Ahorra energía', 'Por costumbre'], ok: 1, si: 'Dos ventajas a la vez.', no: 'Dibuja el rizado triangular de la corriente.' },
{ q: 'El registro de precarga evita…', o: ['gastar CPU', 'pulsos deformados al cambiar CCR a mitad de ciclo', 'el rebote', 'el sobrecalentamiento'], ok: 1, si: 'El cambio espera al siguiente periodo.', no: '¿Qué pasa si bajas CCR cuando el contador ya lo pasó?' },
],
explica: { q: 'Explica cómo un contador que solo sabe contar puede regular el brillo de una lámpara.', claves: ['Cuenta de cero a un máximo y vuelve a empezar.', 'La salida está encendida mientras la cuenta sea menor que un límite.', 'Mover el límite cambia la fracción de tiempo encendida.', 'Es tan rápido que solo se percibe el promedio.'] },
uso: R`
- **Motores:** PWM centrado con tiempo muerto.
- **Ultrasonido y servos:** pulsos exactos.
- **Encoders y tacómetros:** captura.
- **Lazo de control:** interrupción periódica sin jitter.`,
ref: [['yiu', 'Temporizadores del sistema'], ['mohan', 'Modulación por ancho de pulso'], ['espidf', 'Periféricos LEDC y MCPWM']],
};
