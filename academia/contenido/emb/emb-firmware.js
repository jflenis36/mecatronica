const R = String.raw;
export default {
idea: R`
Un avión no es seguro porque sus piezas nunca fallen, sino porque alguien se preguntó, pieza por pieza: **¿y si esta falla?** El firmware confiable se diseña igual. No busca ser perfecto: busca que, cuando algo salga mal, el resultado sea un robot quieto y no uno desbocado.

En el libro escribiste un lazo con ¦millis()¦. Esto es lo que lo convierte en un producto.`,
teoria: R`
## Capas
| Capa | Conoce | Ejemplo |
|-|-|-|
| Aplicación | el problema | "seguir la línea" |
| Servicios | el dominio | control de velocidad |
| Controladores | el dispositivo | IMU, puente |
| HAL | el chip | SPI, temporizadores |
Cada una habla solo con la de abajo. Prueba de fuego: ¿la lógica de aplicación compila y se prueba en tu computador?

## La máquina de estados manda
Un robot siempre está en **un** modo: ARRANQUE → REPOSO ⇄ ACTIVO → FALLA. Los motores solo se habilitan en ACTIVO.
:::c
switch (estado) {
  case REPOSO:  if (orden_inicio && autotest_ok()) estado = ACTIVO; break;
  case ACTIVO:  if (hay_falla()) entra_falla(); else controla();     break;
  case FALLA:   motores_off(); if (rearme()) estado = REPOSO;        break;
  default:      entra_falla();      // memoria corrupta
}
:::
De FALLA se sale con una acción **deliberada** de una persona, nunca sola.

## Programación defensiva
- Todo sensor se valida: **rango**, **velocidad de cambio** y **antigüedad**. Un dato viejo es peor que ninguno.
- Toda espera tiene límite de tiempo.
- Cada función que puede fallar lo informa, y quien la llama lo revisa.
- Sin memoria dinámica después de arrancar; sin recursión; lazos con tope.

## Watchdog bien usado
No lo alimentes desde una interrupción de temporizador: seguiría vivo aunque el programa muriera. Cada tarea marca su presencia y **solo si todas marcaron** se alimenta. Plazo: 2 a 5 veces el ciclo más largo.

## Cuantificar la confiabilidad
$$ R(t)=e^{-\lambda t},\qquad MTBF=\frac1\lambda $$ # Con tasa de fallo constante.
|En serie (todo debe funcionar)|$R=\prod R_i$|
|En paralelo (basta uno)|$R=1-\prod(1-R_i)$|
Dos canales con **la misma causa de fallo** (mismo código, misma fuente) no son redundancia.

## FMEA: imaginar los fallos
Lista cada componente, cómo puede fallar, qué efecto tiene y cómo se detecta. Se prioriza con gravedad × ocurrencia × detección (1 a 10). La pregunta esencial: **¿cuál es el estado seguro?** En un brazo, frenar; en un dron, no: aterrizar.

## Pruebas
|Unitarias en PC|miles por minuto, en cada cambio|
|Con hardware en el lazo|el micro real, una planta simulada|
|Inyección de fallos|desconecta el sensor **a propósito**|
|Larga duración|48 h seguidas, vigilando memoria y plazos|

## Lo que un producto necesita
Versión visible, configuración con CRC y valores por defecto, registro de fallos que sobreviva al reinicio, actualización con vuelta atrás y firma, y secretos fuera del código fuente.`,
form: [[R`R=e^{-t/MTBF}`, 'Confiabilidad'], [R`R_s=\prod R_i`, 'Serie'], [R`R_p=1-\prod(1-R_i)`, 'Paralelo'], [R`NPR=G\cdot O\cdot D`, 'Prioridad en FMEA']],
ejemplo: { t: '¿Cuánta confianza da duplicar el sensor de paro?', d: { M: 50000, h: 2000, b: 5 }, c: ({ M, h, b }) => { const r = Math.exp(-h / M), q = 1 - r; return { r: 100 * r, q: 100 * q, p: 100 * q * q, k: 1 / q, c: 100 * ((b / 100) * q + ((1 - b / 100) * q) ** 2), kc: q / ((b / 100) * q + ((1 - b / 100) * q) ** 2), t: 100 * 1 / 2000 * 1 }; }, x: R`
**Datos.** Un interruptor de paro tiene MTBF de {{M}} h. La máquina trabaja {{h}} h al año.
**Uno solo.** $R=e^{-2000/50000}={{r:2}}$ %: {{q:2}} % de probabilidad de que falle en el año.
**Dos independientes.** Fallan los dos: $0{,}0392^2={{p:3}}$ %. Parece {{k:0}} veces mejor.
**Pero hay causa común:** el {{b}} % de los fallos (agua, un golpe, el mismo cable) afecta a los dos a la vez:
$$ Q=\beta q+\left[(1-\beta)q\right]^2={{c:3}}\ \% $$
La mejora real es de {{kc:0}} veces, no de {{k:0}}.
**Aún mejor.** Hacer que el fallo **se note**: contactos normalmente cerrados y comparar los dos canales en cada uso. Una discrepancia bloquea el arranque. Así un fallo se descubre en horas, no al necesitarlo.
**Interpretación.** Redundancia sin diagnóstico ni diversidad da una falsa tranquilidad. Estas ideas son la base de ISO 13849, que verás en [Seguridad de máquinas](#/leccion/ind-seguridad).` },
lab: ['memoria', { ram: '2', est: 600, loc: 40, prof: 8, blo: 32, din: true, fuga: true }, ['Mira cómo una fuga de 32 bytes acaba con el equipo a las horas.', 'Apaga la memoria dinámica: el uso queda fijo y se puede demostrar.', 'Calcula cuánto margen de pila dejarías.']],
ej: [
{ n: 1, g: (r) => ({ M: r.e(10, 200, 10), t: r.e(500, 8000, 500), n: r.e(2, 6) }), x: 'Un módulo tiene MTBF de {{M}} mil horas. ¿Qué probabilidad tiene de funcionar {{t}} h sin fallar? ¿Y un equipo con {{n}} de esos módulos, si todos son necesarios?', p: [['a', 'Uno', '%'], ['b', 'Equipo', '%']], s: ({ M, t, n }) => ({ a: 100 * Math.exp(-t / (M * 1000)), b: 100 * Math.exp((-n * t) / (M * 1000)) }), h: ['$R=e^{-t/MTBF}$.', 'En serie se multiplican.'], y: R`{{a:2}} % y {{b:2}} %.`, m: [[({ M, t, n }) => ({ b: 100 * Math.exp(-t / (M * 1000 * n)) }), 'Con más módulos necesarios la confiabilidad baja, no sube.']] },
{ n: 2, g: (r) => ({ a: r.e(3, 9), b: r.e(1, 8), c: r.e(2, 9), d: r.e(3, 9), e: r.e(1, 8), f: r.e(2, 9) }), x: 'En un FMEA, el modo A tiene gravedad {{a}}, ocurrencia {{b}} y detección {{c}}; el B, {{d}}, {{e}} y {{f}} (10 = muy difícil de detectar). ¿Qué prioridad (NPR) tiene cada uno?', p: [['x', 'NPR de A', '', 0.001], ['y', 'NPR de B', '', 0.001]], s: ({ a, b, c, d, e, f }) => ({ x: a * b * c, y: d * e * f }), h: ['$G\\cdot O\\cdot D$.'], y: R`A: {{x}}; B: {{y}}. Ojo: un modo con gravedad 9 o 10 se atiende **siempre**, aunque su NPR sea bajo.`, m: [[({ a, b, c }) => ({ x: a + b + c }), 'Se multiplican.']] },
{ n: 3, g: (r) => ({ q: r.e(1, 10), b: r.e(2, 10) }), x: 'Un canal de seguridad falla con probabilidad {{q}} % al año. Se duplica, pero {{b}} % de los fallos son de causa común. ¿Con qué probabilidad fallan los dos (en %)? ¿Cuántas veces mejora respecto a uno solo?', p: [['Q', 'Ambos', '%'], ['k', 'Mejora', '×']], s: ({ q, b }) => { const x = q / 100, B = b / 100, Q = B * x + ((1 - B) * x) ** 2; return { Q: 100 * Q, k: x / Q }; }, h: ['$Q=\\beta q+[(1-\\beta)q]^2$.'], y: R`{{Q:4}} % y {{k:0}} veces. La causa común pone un techo de $1/\beta$.`, m: [[({ q }) => ({ Q: (q * q) / 100 }), 'Eso supone independencia total.']] },
],
falla: { t: 'un watchdog que no salvó a nadie', x: 'Un robot atropella una mesa. El registro muestra que la tarea de control llevaba 40 s bloqueada esperando un I2C colgado. El watchdog nunca actuó: se alimentaba desde una interrupción de 1 ms.', q: '¿Qué dos cosas fallaron en el diseño?', l: ['El I2C y la mesa', 'Una espera sin límite, y un watchdog que no comprueba que las tareas avanzan', 'La velocidad y el color', 'El micro y la batería'], ok: 1, si: 'La interrupción siguió viva mientras el control estaba muerto. Además, los motores debieron tener su propio tiempo límite de orden.', no: ['El I2C se cuelga a veces: hay que preverlo.', '', 'No son causas.', 'Funcionaban.'] },
preg: [
{ q: 'Un sensor de distancia entrega 1,000 m exactos durante 30 s mientras el robot se mueve. Deberías…', o: ['confiar', 'tratarlo como congelado y pasar a modo seguro', 'promediar', 'reiniciar el robot'], ok: 1, si: 'Los sensores reales siempre tiemblan.', no: '¿Puede no cambiar si el robot avanza?' },
{ q: 'El estado seguro de un dron en vuelo es…', o: ['cortar motores', 'mantenerse y aterrizar controladamente', 'subir', 'ignorar la falla'], ok: 1, si: 'El estado seguro depende de la máquina.', no: '¿Qué hace un dron sin motores?' },
{ q: 'Dos canales con el mismo código y el mismo error…', o: ['son redundantes', 'fallan juntos: no protegen de ese error', 'se corrigen entre sí', 'son más rápidos'], ok: 1, si: 'Hace falta diversidad.', no: 'Si los dos piensan igual, ¿quién nota el error?' },
],
explica: { q: 'Explica por qué un buen diseño no pregunta si algo fallará, sino qué ocurrirá cuando falle.', claves: ['Todo falla alguna vez.', 'Hay que decidir de antemano cuál es la situación segura.', 'La máquina debe detectar el fallo y llegar a ella sola.', 'Y no debe volver a moverse hasta que alguien lo decida.'] },
uso: R`
- **Robots colaborativos y AGV.**
- **Bombas de infusión y ventiladores.**
- **Autos:** ISO 26262.
- **Tu próximo proyecto:** una página de FMEA antes de soldar.`,
ref: [['koopman', 'Watchdog, máquinas de estado y prácticas de calidad'], ['misra', 'Subconjunto seguro de C'], ['iso13849', 'Partes de seguridad de sistemas de mando']],
};
