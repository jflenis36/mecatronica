import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Un motociclista viaja ligero; una caravana lleva cocina, cama y herramientas. Un micro con FreeRTOS es la moto. Un computador con Linux es la caravana: archivos, redes, cámaras, Python, actualizaciones… y también más peso, más tiempo para arrancar y más cosas que pueden fallar.

Muchos robots usan las dos. Hay que saber qué va en cada una.`,
teoria: R`
## Qué agrega un sistema operativo completo
|Procesos aislados|cada uno con su memoria; si uno se cae, los demás siguen|
|Memoria virtual|la **MMU** traduce direcciones y vigila permisos|
|Sistema de archivos|datos con nombre, que sobreviven al apagado|
|Controladores|la misma llamada para mil dispositivos distintos|
|Red, usuarios, permisos|seguridad por capas|
Los micros Cortex-M no tienen MMU (a lo sumo una MPU): por eso corren RTOS y no Linux normal.

## Proceso e hilo
Los **hilos** comparten memoria y son ligeros. Los **procesos** no comparten nada: se comunican por tuberías, sockets o memoria compartida. Un fallo de segmentación mata un proceso, no el sistema: excelente frontera para separar la cámara del control.

## Memoria virtual
Páginas de 4 KB. La tabla de páginas traduce y el **TLB** guarda las últimas:
$$ t=t_{mem}+p_{fallo}\,(n\,t_{mem}) $$ # n niveles de tabla. Un fallo de página que va al disco cuesta milisegundos: en tiempo real se bloquea la memoria con mlockall.

## Linux embebido, por piezas
Cargador de arranque → **núcleo** + *device tree* (describe el hardware) → sistema de archivos raíz → ¦systemd¦ → tu servicio. Se arma con una distribución lista, con **Buildroot** o con **Yocto**.
!uso Un servicio de systemd con ¦Restart=on-failure¦ y ¦WatchdogSec¦ hace por tu robot más que muchas noches de guardia.

## Hacerlo confiable
- Tarjeta SD: se corrompe si se corta la energía mientras escribe. Raíz de **solo lectura**, datos en otra partición con registro (journaling).
- Actualizar con dos particiones (A/B): se escribe la que no está en uso; si no arranca, vuelve a la anterior.
- Desgaste de la flash:
$$ \text{vida}=\frac{\text{capacidad}\times\text{ciclos}}{\text{escritura diaria}\times WAF} $$ # WAF, amplificación de escritura, entre 2 y 10.
- Registros con rotación, o llenarán el disco.

## ¿Es de tiempo real?
| Sistema | Peor latencia típica |
|-|-|
| Micro sin SO | < 1 µs |
| RTOS | 1–20 µs |
| Linux + PREEMPT_RT | 50–150 µs |
| Linux común | 1–50 ms |
!dato Son órdenes de magnitud. Hay que medir en **tu** equipo con ¦cyclictest¦ durante horas y bajo carga.

## Arquitectura de dos cerebros
**Linux:** visión, mapas, planificación, red. **Micro:** lazos de motor, encoders, seguridad. Entre ellos, un enlace con CRC y un acuerdo: si el micro no recibe órdenes en 100–200 ms, **frena solo**.`,
form: [[R`\text{vida}=\dfrac{C\,N}{E\cdot WAF}`, 'Vida de una memoria flash'], [R`t=t_m(1+p\,n)`, 'Acceso con traducción'], [R`d=v\,t_{wd}+v^2/2a`, 'Distancia recorrida sin órdenes']],
ejemplo: { t: '¿Cuánto dura la memoria de un robot que registra todo?', d: { C: 32, N: 1000, r: 0.5, h: 10, W: 5, v: 1.2, t: 0.2, a: 2 }, c: ({ C, N, r, h, W, v, t, a }) => { const e = (r * 3600 * h) / 1000; return { e, d: (C * N) / (e * W), y: (C * N) / (e * W) / 365, y2: ((C * N) / ((e / 50) * W)) / 365, y4: (4 * C * N) / (e * W) / 365, D: v * t + (v * v) / (2 * a), x: v * t }; }, x: R`
**Datos.** Memoria de {{C}} GB con {{N}} ciclos. El robot graba {{r}} MB/s durante {{h}} h diarias; amplificación de escritura {{W}}.
**Escritura.** {{e:0}} GB al día.
$$ \text{vida}=\frac{32\times1000}{ {{e:0}}\times5 }={{d:0}}\ \text{días}={{y:1}}\ \text{años} $$
**Mejoras.** Grabar solo eventos (50 veces menos): {{y2:0}} años. Memoria de 128 GB: {{y4:1}} años, porque reparte el desgaste.
**Corte de energía.** Raíz de solo lectura y supercapacitor que dé 2 s para cerrar archivos.
**Y si Linux se cuelga** mientras el robot avanza a {{v}} m/s: el micro espera {{t}} s sin órdenes y frena a {{a}} m/s²:
$$ d=vt+\frac{v^2}{2a}={{x:2}}+0{,}36={{D:2}}\ \text{m} $$
**Interpretación.** Ese número decide a qué distancia puede haber una persona. La seguridad se confía al sistema simple, no al que hace visión artificial.` },
lab: ['rtos', { e: 'ind', m: 'fija', h: false, C1: 1, T1: 5, C2: 6, T2: 30, C3: 15, T3: 100 }, ['La tarea 1 es el control; las otras, como procesos de Linux. ¿Qué pasa si suben su carga?', 'Con prioridad fija el control no se entera. Eso es lo que da PREEMPT_RT.', 'Encuentra cuándo la tarea 3 empieza a perder plazos.']],
ej: [
{ n: 1, g: (r) => ({ v: r.e(0.3, 2, 0.1), t: r.e(100, 500, 50), a: r.e(1, 4, 0.5) }), x: d => `Un robot va a ${f(d.v, 1)} m/s cuando su computador se cuelga. El micro frena tras ${d.t} ms sin órdenes, con ${f(d.a, 1)} m/s². ¿Cuánto avanza en total?`, p: [['d', 'Distancia', 'm']], s: ({ v, t, a }) => ({ d: (v * t) / 1000 + (v * v) / (2 * a), x: (v * t) / 1000 }), h: ['$vt+v^2/2a$.'], y: R`{{x:2}} m sin enterarse más la frenada: {{d:2}} m.`, m: [[({ v, a }) => ({ d: (v * v) / (2 * a) }), 'Suma lo recorrido durante la espera.']] },
{ n: 2, g: (r) => ({ C: r.de([8, 16, 32, 64]), N: r.de([1000, 3000]), r: r.e(5, 100, 5), W: r.e(2, 8) }), x: 'Una memoria eMMC de {{C}} GB y {{N}} ciclos recibe {{r}} GB al día con amplificación de escritura {{W}}. ¿Cuántos años dura? ¿Cuántos GB diarios se podrían escribir para llegar a 5 años?', p: [['y', 'Años', ''], ['g', 'Para 5 años', 'GB/día']], s: ({ C, N, r, W }) => ({ y: (C * N) / (r * W) / 365, g: (C * N) / (5 * 365 * W) }), h: ['Escritura total: $CN/WAF$.'], y: R`{{y:2}} años; {{g:1}} GB/día.`, m: [[({ C, N, r }) => ({ y: (C * N) / r / 365 }), 'Falta la amplificación de escritura.']] },
{ n: 3, g: (r) => ({ m: r.e(60, 120, 10), p: r.e(5, 50, 5) / 10, q: r.e(1, 10), D: r.de([100, 500, 5000]) }), x: d => `Un acceso a RAM tarda ${d.m} ns. El TLB falla el ${f(d.p, 1)} % de las veces y obliga a 4 accesos extra. ¿Cuál es el tiempo medio? Si además ${d.q} de cada millón de accesos va al disco (${d.D} µs), ¿cuál es?`, p: [['a', 'Con TLB', 'ns'], ['b', 'Con disco', 'ns']], s: ({ m, p, q, D }) => { const a = m * (1 + (4 * p) / 100); return { a, b: a + (q / 1e6) * D * 1000 }; }, h: ['$t_m(1+4p)$.', 'Suma $p_{disco}\\times t_{disco}$ en nanosegundos.'], y: R`{{a:1}} ns y {{b:1}} ns de promedio. Pero ese acceso aislado tardó {{D}} µs: para el tiempo real, el promedio no consuela.`, m: [[({ m, p }) => ({ a: m * (1 + p / 100) }), 'Cada fallo cuesta cuatro accesos.']] },
],
falla: { t: 'un robot que no arranca tras un corte', x: 'Un robot con Linux en tarjeta SD funciona meses. Un día alguien lo apaga con el interruptor mientras graba y ya no arranca: "kernel panic, no root filesystem".', q: '¿Cuál es la solución de diseño?', l: ['Pegar un letrero de "apagar bien"', 'Raíz de solo lectura, datos en otra partición y aviso de corte de energía', 'Usar una SD más grande', 'Quitar Linux'], ok: 1, si: 'Un equipo real debe sobrevivir a un apagado en cualquier instante. Pruébalo: corta la energía cien veces.', no: ['Las personas apagan como sea.', '', 'Se corromperá igual.', 'Lo necesita para la visión.'] },
preg: [
{ q: 'Un proceso accede a memoria ajena. En Linux…', o: ['corrompe todo', 'la MMU lo detiene y solo muere ese proceso', 'reinicia el equipo', 'nada'], ok: 1, si: 'En un micro sin MMU, el daño sería silencioso.', no: '¿Qué vigila los permisos de cada página?' },
{ q: '¿Dónde pondrías el paro de emergencia?', o: ['En un script de Python', 'En hardware y el micro', 'En la nube', 'En el núcleo de Linux'], ok: 1, si: 'Lo más simple, lo más confiable.', no: '¿Qué sistema tiene menos formas de fallar?' },
{ q: 'La actualización A/B sirve para…', o: ['ahorrar espacio', 'poder volver a la versión anterior si la nueva no arranca', 'ir más rápido', 'cifrar'], ok: 1, si: 'Nunca se escribe sobre lo que funciona.', no: '¿Y si se corta la luz a media actualización?' },
],
explica: { q: 'Explica por qué un robot suele llevar dos computadores y qué hace cada uno.', claves: ['El grande hace lo complejo: ver, planear, comunicarse.', 'El pequeño hace lo urgente: motores y seguridad.', 'El grande puede tardar o colgarse.', 'Si deja de hablar, el pequeño frena solo.'] },
uso: R`
- **Robots móviles:** Raspberry Pi o Jetson más un STM32.
- **Cajeros y pantallas industriales.**
- **Pasarelas** de sensores a la red.
- **Drones** con computador de misión.`,
ref: [['shotts', 'Línea de comandos y administración'], ['buttazzo', 'Sistemas operativos de tiempo real'], ['patterson', 'Memoria virtual']],
};
