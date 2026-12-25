import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
El cliente dice: "Quiero un robot que haga esto". Compras un robot magnífico. Y descubres que el robot era el 30 % del problema: faltan la garra, el alimentador, la mesa, las vallas, el tablero, y alguien que lo arranque un lunes a las seis.

Nadie compra un robot. Compra **piezas buenas por hora**, y las quiere durante diez años.`,
teoria: R`
## Empezar por el proceso
1. ¿Qué pieza, cuántas variantes, cuántas por año?
2. **Tiempo de compás** (*takt*): el ritmo que exige el cliente.
$$ T_{takt}=\frac{\text{tiempo disponible}}{\text{demanda}} $$ # Si el ciclo es mayor que el takt, la celda no sirve, por perfecta que sea.
3. ¿Qué se tolera, y **de dónde viene** la variación de la pieza?
Muchas veces la mejor celda empieza por quitar un paso, o por cambiar el diseño de la pieza.

## Elegir robot
| Dato | Con qué se compara |
|-|-|
| **Carga** | pieza + garra, **y** su momento en la muñeca |
| **Alcance** | todas las posiciones, con la muñeca orientada |
| **Repetibilidad** | ±0,02–0,05 mm (ISO 9283) |
| **Exactitud** | 0,3–1 mm sin calibrar: manda si programas fuera de línea |
$$ M_{muñeca}=m\,g\,d,\qquad I=m\,d^2+I_{cm} $$ # Una garra larga puede agotar la muñeca con la mitad de la carga nominal.

## Estimar el ciclo
Movimiento con perfil trapezoidal o triangular:
$$ t=\frac{d}{v}+\frac{v}{a}\ \ \left(d>\frac{v^2}{a}\right),\qquad t=2\sqrt{\frac{d}{a}}\ \ \text{si no} $$
Sumar esperas de garra (0,2–0,5 s), visión, señales. Recortar: zonas de paso sin parar, garra doble, y hacer cosas **mientras** el robot viaja.

## Eficiencia real
$$ OEE=\text{Disponibilidad}\times\text{Rendimiento}\times\text{Calidad} $$ # 90 % × 95 % × 98 % = 84 %. Clase mundial: ~85 %. Una celda nueva suele empezar en 50–60 %.
**Las estaciones en serie se multiplican:** cinco al 97 % son 86 %. Los **almacenes intermedios** desacoplan paradas cortas.

## Tolerancias en cadena
Robot + garra + dispositivo + pieza. Si no alcanza: dispositivo que centre, **cumplimiento** (RCC), visión, o control de fuerza. En ese orden de precio.

## La economía
$$ \text{retorno}=\frac{\text{inversión}}{\text{ahorro anual}-\text{costo anual}} $$ # El robot suele ser 25–40 % del total. El resto: garra, periféricos, seguridad, ingeniería, puesta en marcha.

## Llevarla a la vida
Simulación fuera de línea (alcance, colisión, ciclo) → pruebas en fábrica (FAT) → montaje → pruebas en sitio (SAT) → **rampa**. Escribe antes los criterios de aceptación: tantas piezas, tantas horas, tal OEE.
Y planea el fallo: ¿cómo se recupera tras una parada a mitad de ciclo? Ese programa suele ser más largo que el del ciclo.

## Seguridad
Desde el primer dibujo: celda conforme a ISO 10218, acceso, distancia y modo manual a 250 mm/s como máximo.

## Ruta para seguir
Normas ISO 10218 y 13849 → un entorno del fabricante o RoboDK → visión para guiado → PLC con SFC → una celda completa en simulación.`,
form: [[R`T_{takt}=\frac{t_{disp}}{D}`, 'Ritmo exigido'], [R`OEE=A\cdot P\cdot Q`, 'Eficiencia global'], [R`t=\frac dv+\frac va`, 'Movimiento trapezoidal'], [R`M=mgd`, 'Momento en la muñeca'], [R`A_{línea}=\prod A_i`, 'Estaciones en serie']],
ejemplo: { t: 'Una celda para cargar una máquina', d: { D: 225000, tu: 2, h: 7.5, di: 230, oee: 0.78, tm: 38, m1: 2.4, mg: 3.1, d1: 180, d: 1.1, v: 1.5, a: 6, n: 6, tg: 0.35, inv: 95000, sal: 21000, op: 9000 }, c: ({ D, tu, h, di, oee, tm, m1, mg, d1, d, v, a, n, tg, inv, sal, op }) => { const T = (tu * h * di * 3600) / D, Te = T * oee, t = d > (v * v) / a ? d / v + v / a : 2 * Math.sqrt(d / a), R = n * t + 4 * tg, R2 = 2 * t + 2 * tg + 1.2, m = m1 + mg, m2 = 2 * m1 + mg * 1.6, C = tm + R; return { T, Te, t, R, C, C2: tm + R2, R2, m, M: (m * 9.81 * d1) / 1000, m2, M2: (m2 * 9.81 * d1) / 1000, nq: C / Te, nq2: (tm + R2) / Te, ah: tu * sal - op, r: inv / (tu * sal - op), u: 100 * (tm + R2) / (2 * Te), pz: (tu * h * di * 3600 * oee) / (tm + R2) }; }, x: R`
**Encargo.** {{D}} piezas al año; {{tu}} turnos de {{h}} h, {{di}} días.
$$ T_{takt}=\frac{2\cdot7{,}5\cdot230\cdot3600}{225000}={{T:0}}\ \text{s} $$
Con OEE del 78 %, el ciclo **real** debe ser ≤ {{Te:1}} s.
**El torno** tarda {{tm}} s por pieza. Más la carga del robot.
**Un movimiento** de {{d}} m a {{v}} m/s y {{a}} m/s²: {{t:2}} s. **Garra simple:** sacar, dejar, tomar, cargar: {{n}} movimientos y 4 maniobras de {{tg}} s → {{R:1}} s con el torno parado.
Ciclo: {{C:1}} s. **No alcanza**: harían falta {{nq:2}} tornos, es decir, comprar dos.
**Garra doble:** entra con la pieza cruda, saca la terminada, gira y carga, sin salir. Torno parado solo {{R2:1}} s. Ciclo {{C2:1}} s: {{nq2:2}} tornos. **Alcanza con uno.**
Capacidad: {{pz:0}} piezas al año. Margen: menos de 3 %. Es justo; si la demanda va a crecer, hay que decirlo **ahora**.
**La muñeca.** Garra simple: {{m:1}} kg, {{M:1}} N·m a {{d1}} mm. Doble con dos piezas: {{m2:1}} kg y **{{M2:1}} N·m**. Un robot de "10 kg" con muñeca de 15 N·m la carga en peso… pero no en momento. Hay que ir al siguiente modelo o acortar la garra.
**La cuenta.** Inversión total: {{inv}}. Ahorro: {{tu}} puestos de {{sal}}, menos {{op}} al año de operación: {{ah:0}} al año. **Retorno: {{r:1}} años.** (Cifras de ejemplo: usa las tuyas.)
**Interpretación.** La decisión importante no fue qué robot, sino cuántas manos lleva la garra: ahorró un torno entero.` },
lab: ['trayectoria', {}, ['Compara el perfil trapezoidal con el triangular en un tramo corto.', 'Sube la aceleración: ¿cuánto tiempo ganas de verdad?', 'Suma seis movimientos y estima el ciclo.']],
ej: [
{ n: 1, g: (r) => ({ D: r.e(50, 500, 10) * 1000, t: r.e(1, 3), h: r.de([7, 7.5, 8]), d: r.e(220, 300, 10), o: r.e(60, 90, 5) }), x: d => `Demanda: ${d.D} piezas al año; ${d.t} turno(s) de ${f(d.h, 1)} h, ${d.d} días. ¿Tiempo de compás? Con OEE del ${d.o} %, ¿qué ciclo máximo debe tener la celda?`, p: [['T', 'Takt', 's'], ['C', 'Ciclo máximo', 's']], s: ({ D, t, h, d, o }) => { const T = (t * h * d * 3600) / D; return { T, C: (T * o) / 100 }; }, h: ['Segundos disponibles entre piezas.'], y: R`{{T:2}} s; ciclo ≤ {{C:2}} s.`, m: [[({ D, t, h, d, o }) => ({ C: ((t * h * d * 3600) / D) / (o / 100) }), 'Con pérdidas hay que ir **más rápido** que el takt, no más lento.']] },
{ n: 2, g: (r) => ({ d: r.e(1, 20) / 10, v: r.e(5, 20) / 10, a: r.e(2, 12), n: r.e(3, 8), g: r.e(2, 6) / 10 }), x: d => `Cada movimiento recorre ${f(d.d, 1)} m, con velocidad máxima ${f(d.v, 1)} m/s y aceleración ${d.a} m/s². ¿Alcanza la velocidad máxima? ¿Cuánto tarda? El ciclo tiene ${d.n} movimientos y ${d.n} esperas de ${f(d.g, 1)} s: ¿cuánto dura?`, p: [['q', '¿La alcanza?', '', [['s', 'Sí (trapecio)'], ['n', 'No (triángulo)']]], ['t', 'Movimiento', 's'], ['C', 'Ciclo', 's']], s: ({ d, v, a, n, g }) => { const s = d >= (v * v) / a, t = s ? d / v + v / a : 2 * Math.sqrt(d / a); return { q: s ? 's' : 'n', t, C: n * (t + g) }; }, h: ['Compara $d$ con $v^2/a$.'], y: R`{{t:3}} s por movimiento; ciclo {{C:2}} s.`, m: [[({ d, v, n, g }) => ({ t: d / v, C: n * (d / v + g) }), 'Falta acelerar y frenar: suma $v/a$.']] },
{ n: 3, g: (r) => ({ m: r.e(10, 80) / 10, g: r.e(10, 50) / 10, d: r.e(80, 300, 10), N: r.e(2, 6), A: r.e(92, 99), i: r.e(40, 200, 5), s: r.e(20, 80, 5), c: r.e(3, 15) }), x: d => `a) Pieza de ${f(d.m, 1)} kg y garra de ${f(d.g, 1)} kg con el centro de masa a ${d.d} mm de la brida. ¿Momento en la muñeca? b) ${d.N} estaciones en serie, cada una disponible el ${d.A} %: ¿disponibilidad de la línea? c) Inversión ${d.i} mil; ahorro ${d.s} mil al año; operación ${d.c} mil. ¿Años de retorno?`, p: [['M', 'Momento', 'N·m'], ['L', 'Línea', '%', 0.004], ['r1', 'Retorno', 'años']], s: ({ m, g, d, N, A, i, s, c }) => ({ M: ((m + g) * 9.81 * d) / 1000, L: 100 * (A / 100) ** N, r1: i / (s - c) }), h: ['$M=(m+m_g)gd$.', 'Se multiplican.'], y: R`{{M:2}} N·m; {{L:1}} %; {{r1:2}} años.`, m: [[({ m, d, N, A, i, s }) => ({ M: (m * 9.81 * d) / 1000, L: 100 - (100 - A) , r1: i / s }), 'La garra también pesa, las estaciones en serie se multiplican y la operación cuesta.']] },
],
falla: { t: 'una celda perfecta que produce la mitad', x: 'En simulación el ciclo es de 20 s. En producción se logra uno cada 38. El robot espera la mayor parte del tiempo.', q: '¿Dónde buscas?', l: ['En la velocidad del robot', 'En las esperas: alimentación, señales, microparadas y recuperación tras cada atasco', 'En la garra', 'En la potencia del motor'], ok: 1, si: 'Se cronometra cada espera y se ordenan las causas. Un robot más rápido solo esperaría más.', no: ['Ya está esperando.', '', 'Quizás, pero hay que medir antes.', 'No.'] },
preg: [
{ q: 'La garra es larga y el robot da alarma de sobrecarga con la mitad del peso nominal. La causa es…', o: ['el controlador', 'el momento en la muñeca', 'la velocidad', 'la repetibilidad'], ok: 1, si: 'Carga × distancia.', no: '¿Qué crece con la longitud?' },
{ q: 'OEE = 60 % con disponibilidad 95 % y calidad 99 %. El problema está en…', o: ['las averías', 'el rendimiento: va lento o tiene microparadas', 'los rechazos', 'la demanda'], ok: 1, si: '0,60/(0,95·0,99) = 64 %.', no: 'Despeja el factor que falta.' },
{ q: 'Repetibilidad excelente y exactitud mala importan cuando…', o: ['se enseña a mano', 'se programa fuera de línea', 'se paletiza', 'nunca'], ok: 1, si: 'A mano, el robot vuelve a donde lo llevaste.', no: '¿Quién fijó la posición, tú o el ordenador?' },
],
explica: { q: 'Explica a un dueño de taller por qué el robot es solo una parte de lo que tiene que comprar.', claves: ['Alguien debe darle las piezas ordenadas.', 'Necesita una mano hecha para esa pieza.', 'Hace falta proteger a la gente.', 'Y alguien que lo mantenga y lo recupere cuando se atasque.'] },
uso: R`
- **Carga de máquinas, soldadura, paletizado.**
- **Pintura, dosificado, ensamblaje.**
- **Consultoría:** decir "aquí no conviene un robot".`,
ref: [['iso10218', 'Celdas y aplicaciones'], ['handbook', 'Robótica industrial'], ['craig', 'Selección y especificaciones de manipuladores']],
};
