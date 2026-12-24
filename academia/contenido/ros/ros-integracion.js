import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Cada pieza funciona en la mesa. Las juntas, y el conjunto no funciona. Pasa siempre, en todos los proyectos, a todos los equipos. No es mala suerte: los errores viven en las **uniones**, justo donde nadie miró porque "eso es cosa del otro".

Integrar es la ingeniería de las uniones. Empieza el primer día, no el último.`,
teoria: R`
## Empezar por el esqueleto
El primer entregable es un robot **inútil pero completo**: sensor falso → decisión tonta → motor real, de punta a punta. Después se reemplaza cada pieza por una mejor, y siempre hay algo que funciona.

## Contratos entre piezas
Para cada conexión, una hoja:
| Se define | Ejemplo |
|-|-|
| Datos y **unidades** | velocidad en m/s, +x adelante |
| Marco y sello de tiempo | ¦base_link¦, instante de medida |
| Frecuencia y plazo | 50 Hz; si pasan 200 ms, frenar |
| Rangos válidos | −1 a 1 m/s |
| Qué pasa si falla | nodo muerto, valor absurdo |
| Conector y pines | JST-XH 4, rojo = 5 V |
La sonda Mars Climate Orbiter se perdió en 1999 porque un programa entregaba libras-fuerza·segundo y otro esperaba newton·segundo.

## Capas
Hardware → controladores → **interfaz de hardware** → control → percepción y estado → planificación → aplicación.
Regla: cada capa conoce solo a la de abajo, y por una **interfaz**, no por un modelo concreto. Cambiar de motor no debe tocar al planificador.

## Presupuestos
Reparte desde el inicio lo que se comparte, con margen:
- **Latencia:** suma en cadena.
- **Error:** raíz de la suma de cuadrados si son independientes.
- **Corriente, masa, cómputo, dinero.**
$$ \sigma_{tot}=\sqrt{\sum\sigma_i^2},\qquad t_{tot}=\sum t_i $$
Reserva 20–30 % sin asignar. La vas a usar.

## La pirámide de pruebas
|**Unidad**|una función: miles, en segundos|
|**Componente**|un nodo con datos grabados|
|**Hardware en el lazo**|electrónica real, mundo simulado|
|**Sistema**|robot completo: pocas, caras|
Un error hallado en la mesa cuesta minutos; en la feria, el proyecto.
**Integración continua:** cada cambio compila y prueba solo.

## Encontrar un fallo
1. Reproducirlo. 2. Grabar. 3. **Partir en dos**: ¿el dato es correcto en la mitad de la cadena? 4. Repetir. En $\log_2n$ pasos se halla la unión culpable. 5. Escribir una prueba que lo atrape la próxima vez.

## Interfaces y complejidad
$n$ piezas que hablan todas con todas: $n(n-1)/2$ conexiones. Con un canal central: $n$.

## Arranque y diagnóstico
Orden de encendido, comprobación automática, un tópico ¦/diagnostics¦, luces que un humano entienda, y versiones de **todo** (firmware incluido) registradas en cada prueba.`,
form: [[R`\sigma_{tot}=\sqrt{\sum\sigma_i^2}`, 'Presupuesto de error'], [R`t_{tot}=\sum t_i`, 'Presupuesto de latencia'], [R`\frac{n(n-1)}2`, 'Conexiones todos con todos'], [R`\log_2n`, 'Pasos al partir en dos']],
ejemplo: { t: 'Presupuestos de un robot que recoge vasos', d: { ec: 2.0, em: 1.5, er: 1.0, ep: 0.8, tol: 4, tc: 35, tn: 60, tf: 15, tp: 40, tm: 20, lim: 200, n: 9 }, c: ({ ec, em, er, ep, tol, tc, tn, tf, tp, tm, lim, n }) => { const s = Math.hypot(ec, em, er, ep), L = ec + em + er + ep, t = tc + tn + tf + tp + tm; return { s, L, s2: 2 * s, m: tol - 2 * s, sc: Math.hypot(1, em, er, ep), sp: Math.hypot(ec, em, er, 0.2), t, mt: 100 * (1 - t / lim), v: (4 * 1000) / t / 10 * 0.5, k: (n * (n - 1)) / 2, b: Math.ceil(Math.log2(n)), pc: (100 * ec * ec) / (s * s), pp: (100 * ep * ep) / (s * s) }; }, x: R`
**Objetivo.** Tomar un vaso: la pinza admite ±{{tol}} mm. ¿Alcanza?
**Presupuesto de error** (desviación, mm): cámara {{ec}}; calibración mano–ojo {{em}}; robot {{er}}; pieza {{ep}}.
$$ \sigma=\sqrt{2^2+1{,}5^2+1^2+0{,}8^2}={{s:2}}\ \text{mm} $$
Al 95 %, ±{{s2:1}} mm. **No cabe** en ±{{tol}}. Sumarlos en línea recta daría {{L:1}}: demasiado pesimista.
**¿Qué mejorar?** La cámara aporta el {{pc:0}} % de la varianza; la pieza, el {{pp:0}} %.
- Mejor cámara (1 mm): σ = {{sc:2}}. Al 95 %, 4,4: **todavía no**. Falta también la calibración, o una pinza con más apertura.
- Pieza perfecta: σ = {{sp:2}}. Casi nada.
**Presupuesto de tiempo** (ms): captura {{tc}}, red {{tn}}, filtro {{tf}}, plan {{tp}}, motor {{tm}} → {{t}} de {{lim}}. Margen: {{mt:0}} %. Cumple, pero por debajo del 20–30 % recomendado: hay que vigilarlo.
**Conexiones.** {{n}} módulos hablando todos con todos: {{k}} uniones que probar. Con un bus común: {{n}}.
**Buscar un fallo** partiendo en dos la cadena de {{n}}: {{b}} mediciones, no nueve.
**Interpretación.** El presupuesto dice **dónde** gastar el esfuerzo antes de gastarlo. Pulir lo que aporta 8 % es trabajo perdido.` },
lab: ['rosgrafo', { fc: 30, tp: 60, fl: 10, tn: 15, q: 2, rel: 'bes', per: 5, jit: 10, plazo: 200 }, ['Usa la cadena para armar un presupuesto de latencia.', '¿Qué etapa reducirías primero para ganar 50 ms?', 'Agrega 30 % de margen: ¿sigue cumpliendo?']],
ej: [
{ n: 1, g: (r) => ({ a: r.e(1, 30) / 10, b: r.e(1, 30) / 10, c: r.e(1, 30) / 10, n: r.e(4, 15) }), x: d => `Errores independientes de ${f(d.a, 1)}; ${f(d.b, 1)} y ${f(d.c, 1)} mm. ¿Error total? Un sistema tiene ${d.n} módulos: ¿cuántas conexiones hay si todos hablan con todos?`, p: [['s', 'Total', 'mm'], ['k', 'Conexiones', '', 0.001]], s: ({ a, b, c, n }) => ({ s: Math.hypot(a, b, c), k: (n * (n - 1)) / 2 }), h: ['Raíz de la suma de cuadrados.'], y: R`{{s:2}} mm; {{k}} conexiones.`, m: [[({ a, b, c }) => ({ s: a + b + c }), 'Eso es el peor caso absoluto; independientes, se suman en cuadratura.']] },
{ n: 2, g: (r) => ({ t: r.e(20, 60) / 10, a: r.e(5, 20) / 10, b: r.e(5, 15) / 10, c: r.e(2, 10) / 10 }), x: d => `Una tarea admite ±${f(d.t, 1)} mm al 95 % (2σ). Ya hay errores de ${f(d.a, 1)}, ${f(d.b, 1)} y ${f(d.c, 1)} mm (1σ). ¿Qué σ total se permite? ¿Cuánto queda para un cuarto componente (0 si no queda nada)?`, p: [['p', 'Permitido', 'mm'], ['q', 'Disponible', 'mm']], piso: { q: 0.02 }, s: ({ t, a, b, c }) => { const p = t / 2; return { p, q: Math.sqrt(Math.max(0, p * p - a * a - b * b - c * c)) }; }, h: ['Resta varianzas, no desviaciones.'], y: R`{{p:2}} mm; quedan {{q:2}} mm.`, m: [[({ t, a, b, c }) => ({ q: Math.max(0, t / 2 - a - b - c) }), 'Se restan los cuadrados.']] },
{ n: 3, g: (r) => ({ a: r.e(10, 60, 5), b: r.e(10, 80, 5), c: r.e(5, 40, 5), L: r.e(150, 300, 10), m: r.e(20, 30, 5), n: r.e(5, 60) }), x: 'Cadena con {{a}}, {{b}} y {{c}} ms. El límite es {{L}} ms y se reserva {{m}} % de margen. ¿Cuánto queda para el planificador (0 si nada)? Una cadena de {{n}} bloques tiene un fallo: ¿cuántas mediciones, partiendo en dos, bastan en el peor caso?', p: [['t', 'Para el plan', 'ms'], ['k', 'Mediciones', '', 0.001]], piso: { t: 0.5 }, s: ({ a, b, c, L, m, n }) => ({ t: Math.max(0, L * (1 - m / 100) - a - b - c), k: Math.ceil(Math.log2(n) - 1e-9) }), h: ['$L(1-m)$ menos lo usado.', '$\\lceil\\log_2n\\rceil$.'], y: R`{{t:0}} ms; {{k}} mediciones.`, m: [[({ a, b, c, L }) => ({ t: Math.max(0, L - a - b - c) }), 'Falta apartar el margen.']] },
],
falla: { t: 'todo pasa las pruebas y el robot no se mueve', x: 'El planificador publica velocidad en m/s. El controlador de motores espera mm/s. Las pruebas de cada módulo pasan al 100 %. El robot avanza 0,3 mm por segundo.', q: '¿Qué tipo de prueba habría encontrado esto?', l: ['Más pruebas de unidad', 'Una prueba de la unión: orden conocida → distancia medida', 'Un motor mejor', 'Revisar la batería'], ok: 1, si: 'Cada pieza cumplía **su** idea del contrato. Unidades en el nombre (¦v_mps¦) y mensajes estándar evitan la mitad de estos casos.', no: ['Todas pasaban ya.', '', 'Obedece la orden que recibe.', 'No.'] },
preg: [
{ q: 'La integración debería empezar…', o: ['cuando todo esté terminado', 'el primer día, con un esqueleto completo', 'una semana antes', 'cuando haya fallos'], ok: 1, si: 'Así cada pieza nueva se prueba en su sitio.', no: '¿Cuándo son más baratos los errores?' },
{ q: 'Si un componente aporta 5 % de la varianza, mejorarlo…', o: ['es prioritario', 'casi no cambia el total', 'duplica la precisión', 'lo empeora'], ok: 1, si: 'Ataca primero al que domina.', no: 'Calcula la raíz con y sin él.' },
{ q: 'Una buena interfaz permite…', o: ['ver el código interno', 'cambiar lo que hay detrás sin tocar lo de adelante', 'ir más rápido', 'evitar documentar'], ok: 1, si: 'Como un enchufe normalizado.', no: '¿Qué pasa si cambias de proveedor de motor?' },
],
explica: { q: 'Explica por qué un robot hecho de piezas que funcionan puede no funcionar.', claves: ['Los fallos están en las uniones.', 'Cada quien supuso algo distinto: unidades, tiempos, signos.', 'Los pequeños errores se acumulan.', 'Por eso se unen pronto y se escribe el contrato.'] },
uso: R`
- **Todo proyecto con más de una persona.**
- **Los seis proyectos integradores** de esta academia.
- **Industria:** pruebas de aceptación.
- **Investigación:** resultados que otros puedan repetir.`,
ref: [['siciliano', 'Arquitecturas y programación'], ['ros2', 'Diagnóstico y lanzamiento'], ['taylor', 'Suma de errores independientes']],
};
