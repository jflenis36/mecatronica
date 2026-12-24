const R = String.raw;
export default {
idea: R`
En 1920 una obra de teatro checa, *R.U.R.*, usó la palabra *robota* (trabajo forzado) para unos obreros artificiales. En 1961 una máquina de verdad, Unimate, empezó a sacar piezas calientes de una prensa en una fábrica de autos. En 2012 un robot del tamaño de un auto aterrizó en Marte.

¿Qué tienen en común? Que **perciben, deciden y actúan** en el mundo físico. Eso, y no la forma humana, es un robot.`,
teoria: R`
## Una definición que sirva para trabajar
Un robot es una máquina programable que **siente** su entorno, **decide** y **actúa** físicamente. Un lavaplatos cumple a medias; un brazo teledirigido no decide; un programa de ajedrez no actúa. La frontera es un grado, no una línea: se habla de **niveles de autonomía**.

## Hitos que cambiaron el rumbo
| Año | Qué | Por qué importa |
|-|-|-|
| 1954 | Patente de Devol | movimiento grabado y repetido |
| 1961 | Unimate en General Motors | primer robot industrial en producción |
| 1966–72 | Shakey (SRI) | primer móvil que razona; de ahí nace A* |
| 1969 | Brazo de Stanford | seis ejes, cinemática resoluble a mano |
| 1978 | PUMA | el brazo que se volvió estándar de laboratorio |
| 1981 | SCARA | ensamblaje rápido y rígido en vertical |
| 1986 | Arquitectura de subsunción (Brooks) | reaccionar sin un mapa completo |
| 1997 | Sojourner en Marte | autonomía bajo minutos de retardo |
| 2000 | ASIMO; da Vinci en quirófanos | humanoides y cirugía |
| 2005 | Stanley gana el DARPA Grand Challenge | 212 km sin conductor |
| 2007 | ROS | software compartido |
| 2008 | Brazos colaborativos comerciales | trabajar sin jaula |
| 2013–hoy | Patas eléctricas de alto par; aprendizaje profundo | percepción y locomoción aprendidas |

## Clasificar por estructura
|**Cartesiano**|tres ejes lineales: rígido y grande|
|**SCARA**|rápido en plano, rígido en vertical|
|**Articulado (6 ejes)**|versátil; menos rígido|
|**Paralelo (Delta, hexápodo)**|muy rápido o muy rígido; poco espacio|
|**Móvil**|ruedas, orugas, patas, aire, agua|
|**Blando**|se deforma: seguro y difícil de modelar|

## Clasificar por cómo decide
Teleoperado → programado (repite) → con sensores (corrige) → autónomo (planifica) → que aprende. Cada paso cambia **previsibilidad** por **flexibilidad**. En una fábrica de autos se quiere lo primero; en un hospital, las dos cosas.

## Las cifras de una ficha técnica
|**Repetibilidad**|dispersión al volver al mismo punto: ±0,02–0,1 mm|
|**Exactitud**|distancia al punto pedido por coordenadas: 0,3–2 mm|
|Carga útil|incluye la pinza, y con el centro de masa cerca|
|Alcance, velocidad|nunca los dos máximos a la vez|
$$ RP=\bar l+3\,s_l $$ # Repetibilidad según ISO 9283: distancia media al centro de la nube de puntos más tres desviaciones.
Un robot que se **enseña** a mano solo necesita repetibilidad; uno que recibe coordenadas de una cámara necesita exactitud, y para eso se [calibra](#/leccion/din-calibracion).

## Cuándo no usar un robot
Si una leva o un cilindro lo hacen, serán más baratos y rápidos. El robot gana cuando la tarea **cambia**.
!abierto La paradoja de Moravec (1988): lo difícil para nosotros (ajedrez) resultó fácil para la máquina, y lo que hace un niño de un año (tomar un juguete cualquiera) sigue siendo investigación.`,
form: [[R`RP=\bar l+3s_l`, 'Repetibilidad (ISO 9283)'], [R`t_{ret}=\dfrac{C}{A}`, 'Años de recuperación de la inversión'], [R`OEE=D\cdot R\cdot Q`, 'Disponibilidad × rendimiento × calidad']],
ejemplo: { t: '¿Robot, persona o máquina dedicada?', d: { c: 8, h: 4000, co: 12, inv: 60000, op: 9000, ded: 35000, cam: 12000 }, c: ({ c, h, co, inv, op, ded, cam }) => { const ah = h * co - op; return { p: (h * 3600) / c, ah, t: inv / ah, d3: ded + 3 * cam, r3: inv + 3 * 1500, n: (inv - ded) / (cam - 1500), oee: 100 * 0.92 * 0.95 * 0.99 }; }, x: R`
**Datos.** Una tarea de colocar piezas dura {{c}} s, {{h}} h al año. Mano de obra: {{co}} dólares/h. Celda robótica: {{inv}} dólares y {{op}} al año de operación.
**Volumen.** {{p:0}} piezas al año.
**Recuperación.** Ahorro anual: $4000\times12-9000={{ah:0}}$ dólares. Retorno en $60000/{{ah:0}}={{t:1}}$ años. Aceptable (se suele pedir menos de 2–3).
**Rendimiento real.** Disponibilidad 92 %, velocidad 95 %, calidad 99 %: OEE = {{oee:0}} %. ¿Alcanza para el volumen? Si no, el retorno se alarga.
**Máquina dedicada.** {{ded}} dólares: más barata y más veloz. Pero cada cambio de producto cuesta {{cam}}, contra 1500 de reprogramar el robot.
**Punto de equilibrio.** Con $n$ cambios: $35000+12000n=60000+1500n$ ⇒ $n={{n:1}}$.
**Interpretación.** Con dos cambios de producto o menos en la vida del equipo, gana la máquina dedicada; con tres o más, el robot. La decisión no la tomó la tecnología, sino **cuánto cambia la tarea**.` },
lab: ['manipulador', { m: 'dir', q1: 20, q2: 70, q3: -50, q4: 10, q5: 50, q6: 0 }, ['Mueve solo tres ejes: ya tienes un robot de posición. ¿Qué agregan los otros tres?', 'Imita un SCARA: deja la herramienta siempre vertical.', 'Busca una posición que un robot cartesiano no podría alcanzar.']],
ej: [
{ n: 1, g: (r) => ({ I: r.e(20, 150, 5), h: r.e(2000, 6000, 500), c: r.e(5, 25), o: r.e(3, 15) }), x: 'Una celda cuesta {{I}} mil dólares y {{o}} mil al año de operación. Reemplaza {{h}} h anuales de {{c}} dólares. ¿Cuánto ahorra al año y en cuántos años se recupera?', p: [['a', 'Ahorro', 'miles'], ['t', 'Recuperación', 'años']], s: ({ I, h, c, o }) => ({ a: (h * c) / 1000 - o, t: I / ((h * c) / 1000 - o) }), h: ['Ahorro = mano de obra − operación.'], y: R`{{a:1}} mil dólares; {{t:2}} años. Si sale negativo, el robot pierde dinero cada año.`, m: [[({ I, h, c }) => ({ t: I / ((h * c) / 1000) }), 'Resta el costo de operación.']] },
{ n: 2, g: (r) => ({ a: r.e(1, 9), b: r.e(1, 9), c: r.e(1, 9), d: r.e(1, 9), e: r.e(1, 9) }), x: 'Un brazo vuelve cinco veces al mismo punto. Las distancias al centro de la nube son {{a}}, {{b}}, {{c}}, {{d}} y {{e}} centésimas de mm. ¿Cuál es la media, la desviación (n − 1) y la repetibilidad $\\bar l+3s$?', p: [['m', 'Media', '0,01 mm'], ['s2', 'Desviación', '0,01 mm'], ['R', 'Repetibilidad', '0,01 mm']], piso: { s2: 0.03, R: 0.1 }, s: ({ a, b, c, d, e }) => { const x = [a, b, c, d, e], m = x.reduce((p, q) => p + q) / 5, s2 = Math.sqrt(x.reduce((p, q) => p + (q - m) ** 2, 0) / 4); return { m, s2, R: m + 3 * s2 }; }, h: ['Divide entre 4 en la desviación.'], y: R`{{m:2}}, {{s2:2}} y {{R:1}} centésimas.`, m: [[(d, s) => ({ R: s.m + s.s2 }), 'La norma usa tres desviaciones.']] },
{ n: 3, g: (r) => ({ d: r.e(80, 98), v: r.e(80, 98), q: r.e(90, 100), c: r.e(5, 30), n: r.e(500, 3000, 100) }), x: 'Una celda tiene disponibilidad de {{d}} %, rendimiento de {{v}} % y calidad de {{q}} %, con ciclo de {{c}} s. ¿Cuál es su OEE? ¿Cuántas horas programadas necesita para entregar {{n}} piezas buenas?', p: [['o', 'OEE', '%'], ['h', 'Horas', 'h']], s: ({ d, v, q, c, n }) => { const o = (d * v * q) / 1e4; return { o, h: (n * c) / 3600 / (o / 100) }; }, h: ['Multiplica las tres fracciones.', 'Horas ideales entre OEE.'], y: R`{{o:1}} %; {{h:1}} h.`, m: [[({ d, v, q }) => ({ o: (d + v + q) / 3 }), 'Se multiplican: cada pérdida actúa sobre lo que dejó la anterior.']] },
],
falla: { t: 'un robot exactísimo que falla por 2 mm', x: 'Un brazo de repetibilidad ±0,03 mm toma piezas enseñadas a mano sin error. Ahora una cámara le da las coordenadas y falla por 1–2 mm, siempre distinto según la zona de la mesa.', q: '¿Qué se confundió?', l: ['La cámara es mala', 'Repetibilidad con exactitud: el modelo geométrico del brazo no coincide con el brazo real', 'Falta velocidad', 'El tornillo flojo'], ok: 1, si: 'Al enseñar, los errores del modelo se cancelan solos. Con coordenadas, aparecen. Solución: calibrar robot y cámara juntos.', no: ['Daría errores al azar, no por zonas.', '', 'No influye.', 'Fallaría también lo enseñado.'] },
preg: [
{ q: '¿Cuál NO es un robot según la definición de trabajo?', o: ['Una aspiradora autónoma', 'Un auto a control remoto', 'Un brazo soldador con sensor', 'Un dron que vuelve solo'], ok: 1, si: 'No decide nada: decide quien lo maneja.', no: 'Sentir, decidir y actuar: ¿qué falta?' },
{ q: 'Para ensamblar placas a gran velocidad en un plano horizontal eliges…', o: ['un articulado de 6 ejes', 'un SCARA', 'un humanoide', 'un hexápodo'], ok: 1, si: 'Rápido en X-Y y rígido en Z.', no: '¿Qué movimiento domina?' },
{ q: 'La paradoja de Moravec dice que…', o: ['los robots son lentos', 'lo que a los humanos les parece fácil suele ser lo más difícil de automatizar', 'el ajedrez es imposible', 'hacen falta más datos'], ok: 1, si: 'Percibir y manipular llevan millones de años de evolución.', no: 'Compara jugar ajedrez con doblar una camisa.' },
],
explica: { q: 'Explica a alguien sin formación técnica qué distingue a un robot de un electrodoméstico.', claves: ['Percibe lo que hay a su alrededor.', 'Decide según lo que percibe.', 'Actúa físicamente, y si algo cambia, actúa distinto.', 'La forma humana no tiene nada que ver.'] },
uso: R`
- **Elegir** la arquitectura correcta antes de diseñar.
- **Leer fichas técnicas** sin confundirse.
- **Justificar** una inversión.
- **Conocer** ideas viejas que vuelven con mejor hardware.`,
ref: [['handbook', 'Historia y estructuras de robots'], ['craig', 'Introducción a la robótica'], ['siciliano', 'Panorama de la robótica']],
};
