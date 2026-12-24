import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Un piloto automático de avión tiene más de un siglo. Un auto que cruce cualquier ciudad sin ayuda sigue siendo dificilísimo. ¿Por qué? No por el volante: por **lo inesperado**. Un colchón en la vía. Un niño disfrazado de caja.

La autonomía no se mide por lo que el sistema hace cuando todo va bien, sino por lo que hace cuando algo que nadie previó ocurre a las tres de la mañana.`,
teoria: R`
## Niveles
Para vehículos (SAE J3016), útil para cualquier robot:
|0–2|la persona vigila siempre|
|3|el sistema conduce; la persona debe retomar **si se le pide**|
|4|no necesita persona, dentro de su dominio|
|5|cualquier lugar, cualquier condición|
**Dominio operacional (ODD):** dónde, cuándo y con qué clima está permitido operar. Definirlo bien es media ingeniería. El nivel 3 es el más traicionero: las personas son malísimas vigilando algo que casi nunca falla.

## Arquitectura en capas
| Capa | Pregunta | Ritmo |
|-|-|-|
| Misión | ¿qué tarea? | minutos |
| Comportamiento | ¿qué hago ahora? | 1–10 Hz |
| Movimiento | ¿por dónde? | 10–50 Hz |
| Control | ¿cuánto par? | 100–1000 Hz |
| **Seguridad** | ¿es permisible? | independiente |

## Decidir comportamientos
**Máquinas de estados:** claras hasta 10 estados; después, telaraña.
**Árboles de comportamiento:** nodos que devuelven éxito, fallo o corriendo.
|**Secuencia** →|hace los hijos en orden; falla si uno falla|
|**Alternativa** ?|prueba hasta que uno funcione|
Reactivos, modulares, legibles. Estándar en videojuegos y en Nav2.

## Fallar con gracia
Lista de fallos por componente: ¿cómo se detecta? ¿qué se hace? Tres respuestas: **continuar degradado** (más lento sin LiDAR trasero), **condición de riesgo mínimo** (detenerse a un lado), **parar ya**.
**Vigilantes:** perro guardián, edad de los datos, coherencia entre sensores.

## Fiabilidad
$$ R(t)=e^{-\lambda t},\qquad R_{serie}=\prod R_i,\qquad R_{par}=1-\prod(1-R_i) $$ # Serie: falla si falla uno. Paralelo: falla si fallan todos… y son de verdad independientes.
$$ \text{disponibilidad}=\frac{MTBF}{MTBF+MTTR} $$
**Causa común:** dos sensores iguales con la misma alimentación no son redundancia.

## Demostrar seguridad
**Sin fallos en $n$ pruebas**, con 95 % de confianza la tasa es menor que
$$ \lambda<\frac{3}{n} $$ # Regla del tres. Para demostrar menos de un fallo en 10⁸ km hay que recorrer 3·10⁸ sin ninguno: solo con carretera, imposible.
Por eso se combina: simulación, pruebas de escenarios difíciles, registro de casi accidentes, análisis (STPA, HAZOP) y un **caso de seguridad**: el argumento escrito, con evidencia, de por qué es aceptable.

## Personas
El robot debe mostrar qué va a hacer, ser interrumpible, y dejar registro. ¿Quién responde si falla? Se decide **antes** de encenderlo.
!abierto Verificar redes neuronales, manejar la "cola larga" de casos raros y acordar cuánta seguridad es suficiente siguen abiertos.`,
form: [[R`R_{serie}=\prod R_i`, 'Todos necesarios'], [R`R_{par}=1-\prod(1-R_i)`, 'Redundancia'], [R`\lambda<3/n`, 'Regla del tres'], [R`A=\frac{MTBF}{MTBF+MTTR}`, 'Disponibilidad']],
ejemplo: { t: '¿Qué tan confiable es mi robot de reparto?', d: { rl: 0.995, rc: 0.98, rm: 0.99, rp: 0.97, mt: 120, rr: 3, n: 600 }, c: ({ rl, rc, rm, rp, mt, rr, n }) => { const s = rl * rc * rm * rp, p2 = 1 - (1 - rp) ** 2, s2 = rl * rc * rm * p2, b = 0.1, pc = 1 - ((1 - rp) ** 2 * (1 - b) + (1 - rp) * b); return { s, f: 100 * (1 - s), p2, s2, f2: 100 * (1 - s2), pc, s3: rl * rc * rm * pc, f3: 100 * (1 - rl * rc * rm * pc), A: (100 * mt) / (mt + rr), A2: (100 * mt) / (mt + 0.5), l: 300 / n, n1: 3 / 0.001, d: (3 / 0.001) / 20 }; }, x: R`
**Componentes** (probabilidad de completar una entrega sin fallo): LiDAR {{rl}}, cómputo {{rc}}, motores {{rm}}, detección de personas {{rp}}. Todos son necesarios.
$$ R=0{,}995\times0{,}98\times0{,}99\times0{,}97={{s:3}} $$
Falla {{f:1}} de cada 100 entregas, con piezas que por separado parecían excelentes.
**Redundancia** en el eslabón más débil, dos detectores independientes: $1-0{,}03^2={{p2:4}}$. El sistema sube a {{s2:3}}: {{f2:1}} fallos por cada 100.
**¿Y si el 10 % de los fallos son de causa común** (la misma luz ciega a los dos)? El par baja a {{pc:4}} y el sistema falla {{f3:1}} por cada 100. La redundancia real exige **principios distintos**.
**Disponibilidad.** Falla cada {{mt}} h y tarda {{rr}} h en repararse: {{A:1}} %. Con módulos que se cambian en media hora, {{A2:1}} %.
**¿Qué demuestran {{n}} entregas sin incidentes?** Solo que la tasa es menor que $3/600={{l:1}}$ %, con 95 % de confianza. Para asegurar menos de 1 en 1000 harían falta {{n1:0}} entregas perfectas: {{d:0}} días a 20 diarias.
**Interpretación.** "Nunca ha fallado" casi siempre significa "todavía no lo hemos probado bastante".` },
lab: ['seguridad', { vh: 1.6, vr: 1.2, a: 3, Tr: 0.2, S: 2, C: 0.2, can: '1', mt: 30, dc: 90 }, ['Baja la distancia hasta que la separación deje de ser segura.', 'Cambia a doble canal: ¿qué nivel alcanza?', 'Baja la cobertura de diagnóstico y mira el resultado.']],
ej: [
{ n: 1, g: (r) => ({ a: r.e(900, 999), b: r.e(900, 999), c: r.e(900, 999) }), x: d => `Un robot necesita tres subsistemas con fiabilidad ${f(d.a / 1000, 3)}; ${f(d.b / 1000, 3)} y ${f(d.c / 1000, 3)}. ¿Fiabilidad total? ¿Y si se duplica el primero (independiente)?`, p: [['R', 'En serie', '', 0.002], ['Q', 'Con redundancia', '', 0.002]], s: ({ a, b, c }) => { const A = a / 1000, B = b / 1000, C = c / 1000; return { R: A * B * C, Q: (1 - (1 - A) ** 2) * B * C }; }, h: ['Serie: producto. Paralelo: $1-(1-R)^2$.'], y: R`{{R:4}} y {{Q:4}}.`, m: [[({ a, b, c }) => ({ R: Math.min(a, b, c) / 1000 }), 'No basta el peor: todos los fallos se acumulan.']] },
{ n: 2, g: (r) => ({ m: r.e(50, 1000, 50), t: r.e(1, 24), h: r.e(8, 200, 8) }), x: 'Un robot falla en promedio cada {{m}} h y tarda {{t}} h en repararse. ¿Disponibilidad? ¿Qué probabilidad tiene de trabajar {{h}} h seguidas sin fallar (tasa constante)?', p: [['A', 'Disponibilidad', '%', 0.005], ['R', 'Sin fallar', '%']], s: ({ m, t, h }) => ({ A: (100 * m) / (m + t), R: 100 * Math.exp(-h / m) }), h: ['$R=e^{-t/MTBF}$.'], y: R`{{A:2}} %; {{R:1}} %.`, m: [[({ m, h }) => ({ R: 100 * (1 - h / m) }), 'Es exponencial, no una recta.']] },
{ n: 3, g: (r) => ({ p: r.de([1, 2, 5, 10]), n: r.e(20, 200, 10), q: r.e(90, 99), b: r.e(5, 30, 5) }), x: d => `a) ¿Cuántas pruebas sin ningún fallo hacen falta para afirmar, con 95 % de confianza, que la tasa es menor que ${d.p} en 1000? b) Si ya van ${d.n} sin fallos, ¿qué tasa máxima puedes afirmar? c) Dos sensores de fiabilidad ${f(d.q / 100)} comparten el ${d.b} % de sus fallos: ¿fiabilidad del par?`, p: [['N', 'Pruebas', ''], ['l', 'Tasa', '%'], ['R', 'El par', '', 0.001]], piso: { R: 0.0004 }, s: ({ p, n, q, b }) => { const F = 1 - q / 100, B = b / 100; return { N: 3000 / p, l: 300 / n, R: 1 - (B * F + (1 - B) * F * F) }; }, h: ['$3/n$.', 'Fallo del par: $\\beta F+(1-\\beta)F^2$.'], y: R`{{N:0}} pruebas; {{l:2}} %; {{R:5}}.`, m: [[({ p }) => ({ N: 1000 / p }), 'Con esa cantidad la confianza es solo 63 %: hacen falta tres veces más.']] },
],
falla: { t: 'dos sensores redundantes que fallan a la vez', x: 'Un robot tiene dos cámaras idénticas "por redundancia". Al salir al sol del atardecer, las dos se saturan en el mismo segundo y no ve a una persona.', q: '¿Qué principio se violó?', l: ['Faltaba una tercera cámara', 'Independencia: mismo principio físico, misma causa de fallo', 'El ODD era muy grande', 'Poca memoria'], ok: 1, si: 'Cámara más LiDAR o radar. Y el atardecer debía estar en el dominio operacional… o fuera de él, explícitamente.', no: ['Se cegaría también.', '', 'Tiene parte de razón, pero la redundancia era falsa de todos modos.', 'No.'] },
preg: [
{ q: 'El nivel 3 es delicado porque…', o: ['es caro', 'la persona debe retomar de pronto algo que no estaba vigilando', 'no tiene mapa', 'va lento'], ok: 1, si: 'Retomar toma segundos que no hay.', no: '¿Qué hace una persona tras una hora sin intervenir?' },
{ q: 'En un árbol de comportamiento, el nodo "alternativa"…', o: ['ejecuta todos', 'prueba hijos hasta que uno funciona', 'repite siempre', 'apaga el robot'], ok: 1, si: 'Es la forma natural de escribir planes B.', no: '¿Qué haces si la puerta está cerrada?' },
{ q: 'Que un sistema no haya fallado en 100 pruebas demuestra una tasa menor que…', o: ['0', '3 %', '1 %', '0,1 %'], ok: 1, si: '3/100.', no: 'Regla del tres.' },
],
explica: { q: 'Explica por qué lo difícil de un robot autónomo no es que funcione, sino saber qué hará cuando algo salga mal.', claves: ['Lo normal se prueba fácil.', 'Lo raro es muy variado y aparece tarde.', 'Hace falta un plan para cada tipo de fallo, aunque sea detenerse.', 'Y evidencia, no solo confianza.'] },
uso: R`
- **Robots móviles en fábricas y hospitales.**
- **Vehículos autónomos.**
- **Drones:** regreso automático al perder señal.
- **Tu proyecto de robot autónomo.**`,
ref: [['siegwart', 'Arquitecturas de navegación'], ['russell', 'Robótica y decisión'], ['iso13849', 'Partes del mando relativas a la seguridad']],
};
