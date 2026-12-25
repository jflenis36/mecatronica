import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Antes, cada sensor tenía su propio par de cables hasta el gabinete: mazos del grosor de un brazo. Hoy un solo cable recorre la máquina y todos hablan por él, por turnos.

Pero una fábrica no es una oficina. Que un correo llegue medio segundo tarde no importa. Que veinte ejes de una imprenta reciban su orden con medio **milisegundo** de diferencia rompe el papel.`,
teoria: R`
## La pirámide
| Nivel | Qué viaja | Ritmo |
|-|-|-|
| Empresa (ERP) | pedidos | horas |
| Planta (MES, SCADA) | recetas, historial | segundos |
| Control | PLC con PLC | 10–100 ms |
| Campo | entradas, salidas, ejes | 0,1–10 ms |
Hacia abajo: menos datos, más prisa. Hoy se aplana: OPC UA y MQTT llevan datos del campo a la nube.

## Los protocolos
| | Medio | Ciclo típico | Para |
|-|-|-|-|
| **IO-Link** | 3 hilos, punto a punto | 2–10 ms | sensores inteligentes |
| **Modbus RTU** | RS-485 | 10–100 ms | medidores, variadores, sencillo |
| **Modbus TCP** | Ethernet | 5–100 ms | lo mismo, en red |
| **CANopen** | CAN | 1–10 ms | máquinas móviles |
| **PROFINET, EtherNet/IP** | Ethernet | 1–10 ms (IRT: < 1) | PLC y periferia |
| **EtherCAT** | Ethernet | 0,05–1 ms | control de movimiento |
Quien fija la elección suele ser el PLC que ya hay en planta.

## Modbus en cinco minutos
Un maestro pregunta, un esclavo responde. Registros de 16 bits. Trama RTU: dirección, función, datos, CRC.
|01 / 05|leer / escribir bits|
|03 / 06 / 16|leer / escribir registros|
$$ t_{consulta}=\frac{(n_{pet}+n_{resp}+7)\times11}{\text{baudios}}+t_{resp} $$ # 11 bits por byte; 7 bytes son los dos silencios de 3,5 caracteres.
Trampas: direcciones desde 0 o desde 1, y números de 32 bits con las palabras **invertidas**. Si lees 1,2·10⁻³⁸ donde esperabas 25, es eso.

## El truco de EtherCAT
Una sola trama recorre todos los esclavos en anillo; cada uno lee y escribe **al vuelo** sus bytes mientras pasa, con menos de 1 µs de retardo. Cien ejes en 100 µs. **Relojes distribuidos** sincronizan a todos por debajo del microsegundo.

## RS-485, bien hecho
Par trenzado, en **línea** (nunca en estrella), resistencia de 120 Ω en los **dos** extremos, polarización, y referencia de tierra común. Hasta 1200 m a baja velocidad.

## Determinismo
No es ser rápido: es tener un **peor caso conocido**. Ethernet normal no lo tiene; los protocolos industriales lo agregan con turnos o prioridades. TSN lo lleva al estándar Ethernet.

## Seguridad informática
Casi ningún protocolo de campo autentica: quien entra a la red, manda. Separar la red de máquinas de la de oficina (IEC 62443), accesos remotos con control, y copias de los programas **fuera** de la planta.`,
form: [[R`t=\frac{(n_p+n_r+7)\,11}{Bd}+t_r`, 'Consulta Modbus RTU'], [R`T_{ciclo}=\sum_i t_i`, 'Sondeo de todos los esclavos'], [R`\delta=v\,\Delta t`, 'Error por desincronía'], [R`U=\frac{t_{ocupado}}{T}`, 'Ocupación del bus']],
ejemplo: { t: '¿Alcanza Modbus o hace falta otra cosa?', d: { n: 12, r: 10, bd: 19200, tr: 5, v: 6, e: 0.1, b: 115200, by: 16, ej: 20 }, c: ({ n, r, bd, tr, v, e, b, by, ej }) => { const q = 8, a = 5 + 2 * r, t = (((q + a + 7) * 11) / bd) * 1000 + tr, t2 = (((q + a + 7) * 11) / b) * 1000 + tr; return { q, a, t, T: n * t, t2, T2: n * t2, r2: (100 * n * tr) / (n * t2), dt: (e / 1000 / v) * 1e6, d1: v * 1000 * 0.001, ec: (((ej * by + 60) * 8) / 100) + ej * 0.6 , u: ((((q + a + 7) * 11) / bd) * 1000 / t) * 100 }; }, x: R`
**Parte 1: medir energía.** {{n}} medidores en RS-485 a {{bd}} baudios; {{r}} registros cada uno; responden en {{tr}} ms.
- Petición: {{q}} bytes. Respuesta: $5+2(10)={{a}}$ bytes.
- Una consulta: $\dfrac{(8+25+7)\,11}{19200}+5={{t:1}}$ ms.
- Los {{n}}: **{{T:0}} ms**. Para energía, de sobra.
**¿Y a {{b}} baudios?** {{T2:0}} ms, y el {{r2:0}} % del tiempo es esperar que respondan. Seis veces más velocidad de línea dio poco más de tres: manda el esclavo.
**Parte 2: una imprenta** de {{ej}} ejes a {{v}} m/s. Los colores deben coincidir a ±{{e}} mm.
$$ \Delta t=\frac{0{,}1\ \text{mm}}{6\ \text{m/s}}={{dt:0}}\ \text{µs} $$
Esa es la diferencia máxima entre dos ejes. Con 1 ms de desfase, {{d1:0}} mm: papel arruinado.
Modbus, imposible. **EtherCAT:** una trama con {{by}} bytes por eje a 100 Mb/s recorre los {{ej}} en unos {{ec:0}} µs, con relojes sincronizados por debajo de 1 µs.
**Interpretación.** No existe "la mejor red". La primera pregunta es cuánto tiempo **y cuánta variación** tolera el proceso. En la parte 1 sobraba con la más barata.` },
lab: ['buses', { b: 'uart', d: 77, dir: 60, v: '115200', par: false, modo: '0', ack: true, C: 100, Rp: 4.7 }, ['RS-485 usa las mismas tramas UART: cuenta los bits por byte.', 'Baja a 9600 baudios y calcula cuánto tarda una consulta.', 'Pasa a CAN: ¿cómo se decide quién habla primero?']],
ej: [
{ n: 1, g: (r) => ({ a: r.e(1, 3), n: r.e(1, 40), b: r.de([9600, 19200, 38400, 115200]), t: r.e(2, 20) }), x: 'Se leen {{n}} registros por Modbus RTU a {{b}} baudios (petición de 8 bytes, respuesta de 5 + 2n, más 7 de silencios, 11 bits por byte). El esclavo responde en {{t}} ms. ¿Cuánto tarda la consulta? ¿Cuántas por segundo?', p: [['T', 'Consulta', 'ms'], ['f1', 'Por segundo', '']], s: ({ n, b, t }) => { const T = ((8 + 5 + 2 * n + 7) * 11000) / b + t; return { T, f1: 1000 / T }; }, h: ['Bytes totales × 11 / baudios + respuesta.'], y: R`{{T:2}} ms; {{f1:1}} por segundo.`, m: [[({ n, b, t }) => ({ T: ((8 + 5 + 2 * n + 7) * 8000) / b + t }), 'Cada byte viaja con bits de inicio, paridad y parada: son 11.']] },
{ n: 2, g: (r) => ({ v: r.e(5, 100, 5) / 10, e: r.e(2, 50, 2) / 100, d: r.de([1, 10, 100, 500, 1000]) }), x: d => `Dos ejes mueven un material a ${f(d.v, 1)} m/s y deben coincidir a ±${f(d.e, 2)} mm. ¿Qué diferencia de tiempo se tolera? Si la red los desincroniza ${d.d} µs, ¿qué error aparece? ¿Sirve?`, p: [['t', 'Tolerado', 'µs'], ['x', 'Error', 'mm'], ['q', '¿Sirve?', '', [['s', 'Sí'], ['n', 'No']]]], s: ({ v, e, d }) => ({ t: (e / v) * 1000, x: (v * d) / 1000, q: (v * d) / 1000 <= e ? 's' : 'n' }), h: ['$\\Delta t=e/v$.'], y: R`{{t:1}} µs; {{x:4}} mm.`, m: [[({ v, e }) => ({ t: e / v }), 'mm entre m/s da **milisegundos**.']] },
{ n: 3, g: (r) => ({ h: r.e(1, 14), l: r.e(1, 14), s: r.e(10, 60), q: r.e(8, 40, 4), c: r.de([0.5, 1, 2, 4]) }), x: d => `a) Un entero de 32 bits sin signo llega en dos registros: ${d.h} (palabra alta) y ${d.l} (baja). ¿Qué número es? ¿Y si se leen al revés? b) Un bus a 100 Mb/s atiende ${d.s} esclavos con ${d.q} bytes cada uno, más 60 de cabeceras, en un ciclo de ${f(d.c, 1)} ms. ¿Qué porcentaje del ciclo ocupa la trama?`, p: [['a', 'Correcto', '', 0.000001], ['b', 'Invertido', '', 0.000001], ['u', 'Ocupación', '%']], piso: { a: 0.6, b: 0.6 }, s: ({ h, l, s, q, c }) => ({ a: h * 65536 + l, b: l * 65536 + h, u: ((s * q + 60) * 8) / 100 / (c * 10) }), h: ['Alta × 65 536 + baja.', 'Bits entre 100 da microsegundos.'], y: R`{{a}} y {{b}}; {{u:2}} %.`, m: [[({ h, l }) => ({ a: h + l, b: h + l }), 'La palabra alta pesa $2^{16}$.']] },
],
falla: { t: 'un RS-485 que falla solo con la máquina encendida', x: 'Una red de 200 m con 15 equipos, cableada en estrella, sin resistencias de terminación. En la mesa iba perfecta. En planta hay errores de CRC cada vez que arranca un variador.', q: '¿Qué se corrige?', l: ['El programa del PLC', 'La topología en línea, 120 Ω en los dos extremos, malla y separación de los cables de potencia', 'Más velocidad', 'Otro medidor'], ok: 1, si: 'La estrella y la falta de terminación crean ecos; el variador pone el ruido. Las dos cosas juntas rompen tramas.', no: ['Las tramas llegan dañadas.', '', 'Lo empeora.', 'Fallan todos.'] },
preg: [
{ q: 'Determinista significa…', o: ['muy rápido', 'con un peor caso conocido y acotado', 'sin errores', 'inalámbrico'], ok: 1, si: 'Un bus lento puede ser determinista.', no: '¿Qué necesita saber un control de movimiento?' },
{ q: 'Leer un valor absurdo como 1,2·10⁻³⁸ por Modbus suele indicar…', o: ['sensor roto', 'palabras en orden invertido', 'cable largo', 'baja batería'], ok: 1, si: 'Cambia el orden de los dos registros.', no: '¿Cómo se parte un número de 32 bits?' },
{ q: 'EtherCAT es tan rápido porque…', o: ['usa fibra', 'una sola trama se lee y escribe al vuelo en cada esclavo', 'no revisa errores', 'tiene más voltios'], ok: 1, si: 'No hay una trama por esclavo.', no: '¿Cuántas tramas necesita para 100 ejes?' },
],
explica: { q: 'Explica por qué una fábrica no usa simplemente el WiFi de la oficina para mover sus máquinas.', claves: ['No basta con llegar: debe llegar a tiempo, siempre.', 'Los ejes deben recibir su orden a la vez.', 'El ruido eléctrico es fuerte.', 'Y cualquiera conectado podría mandar.'] },
uso: R`
- **Periferia distribuida:** menos cable, más diagnóstico.
- **Servoejes sincronizados.**
- **Medición de energía.**
- **Robots industriales** enlazados con el PLC.`,
ref: [['modbus', 'Tramas, funciones y tiempos'], ['petruzella', 'Comunicaciones de PLC'], ['can', 'Arbitraje y tramas']],
};
