import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Hay tres formas de pedir algo. **"¿Qué hora es?"**: preguntas, respondes, listo. **"El noticiero de las ocho"**: alguien habla y quien quiera escucha. **"Llévame al aeropuerto"**: toma tiempo, quieres saber por dónde vamos, y quizá cambies de idea a mitad de camino.

Servicio, tópico y acción. Elegir mal entre ellos es de los errores que más se pagan.`,
teoria: R`
## Tabla de decisión
| | Tópico | Servicio | Acción |
|-|-|-|-|
| Forma | flujo continuo | pregunta y respuesta | meta, avance, resultado |
| Duración | permanente | breve (< 1 s) | larga |
| ¿Se cancela? | no aplica | no | **sí** |
| ¿Avisa el avance? | no aplica | no | **sí** |
| Ejemplo | ¦/scan¦ | cambiar de modo, tomar foto | navegar, mover el brazo |

## Servicio
Se define con petición y respuesta separadas por tres guiones:
:::text
# srv/Calibra.srv
float32 referencia
---
bool ok
float32 desvio
string mensaje
:::
:::python
self.create_service(Calibra, "calibra", self.atiende)

def atiende(self, pet, res):
    res.desvio = self.media - pet.referencia
    res.ok = abs(res.desvio) < 0.5
    res.mensaje = "listo" if res.ok else "fuera de rango"
    return res
:::

## El abrazo mortal
Llamar a un servicio **desde una retrollamada** y esperar ahí mismo la respuesta bloquea el único hilo, que es justo el que debía recibirla. El nodo se congela para siempre.
:::python
fut = self.cli.call_async(pet)          # no esperar aquí
fut.add_done_callback(self.al_responder)
:::

## Acción
Tres partes: meta, resultado, avance.
:::text
# action/Avanza.action
float32 metros
---
bool completado
float32 recorrido
---
float32 falta
:::
:::python
def ejecuta(self, mano):
    aviso = Avanza.Feedback()
    while self.hecho < mano.request.metros:
        if mano.is_cancel_requested:
            self.frena()
            mano.canceled()
            return Avanza.Result(completado=False, recorrido=self.hecho)
        aviso.falta = mano.request.metros - self.hecho
        mano.publish_feedback(aviso)
        self.ritmo.sleep()
    mano.succeed()
    return Avanza.Result(completado=True, recorrido=self.hecho)
:::
Estados: aceptada → ejecutando → (cancelando) → lograda, abortada o cancelada. Por debajo son tres servicios y dos tópicos.

## Pensar en los fallos
- **Plazo** en toda espera. Sin plazo, un fallo ajeno se vuelve tuyo.
- **Idempotencia:** si repites la petición porque no llegó la respuesta, ¿pasa algo malo? "Poner la luz en encendida" se puede repetir; "alternar la luz" no.
- **Cancelar debe dejar el robot en un estado seguro**, no solo salir de la función.
- **Una meta nueva mientras otra corre:** ¿se rechaza, se encola, o reemplaza? Decídelo tú.

## Nodos con ciclo de vida
Sin configurar → inactivo → activo → finalizado. Permite arrancar en orden: primero todos los sensores listos, después los motores.`,
form: [[R`P_{ok}=1-(1-p)^n`, 'Éxito tras n intentos'], [R`T_{esp}=1/p`, 'Intentos esperados'], [R`t_{peor}=n\,(t_{plazo}+t_{pausa})`, 'Peor caso con reintentos']],
ejemplo: { t: 'Reintentar bien una petición', d: { p: 0.92, pl: 200, n: 3, b: 100, v: 0.5, fc: 20, dt: 30, a: 1 }, c: ({ p, pl, n, b, v, fc, dt, a }) => { const q = 1 - p, exp = [0, b, 2 * b]; return { p1: 100 * p, pn: 100 * (1 - q ** n), t1: pl, tp: n * pl + b + 2 * b, tl: n * pl, E: (1 - q ** n) / p, d: (v * (n * pl + 3 * b)) / 1000, ca: 1000 / fc, tc: 1000 / fc + dt, dc: v * (1000 / fc + dt) + (1000 * v * v) / 2 / a, dcv: (v * (1000 / fc + dt)) }; }, x: R`
**Situación.** Un robot a {{v}} m/s pide a un servicio "¿está abierta la puerta?". La red responde bien el {{p1:0}} % de las veces; plazo de {{pl}} ms.
**Un intento:** falla 8 de cada 100 puertas. Inaceptable.
**{{n}} intentos con espera creciente** ({{b}} y 200 ms): $1-0{,}08^3={{pn:2}}$ %. En promedio, {{E:2}} intentos.
**El peor caso:** {{tp:0}} ms. A {{v}} m/s, el robot avanzó {{d:2}} m sin saber la respuesta. Por eso la pregunta se hace **antes**, y si no hay respuesta, se frena.
**¿Es seguro repetir?** "¿Está abierta?" sí. "Abre un poco más" no: tres peticiones, tres veces más abierta. Se rediseña: "abre hasta 0,8 m".
**Cancelar una acción.** El bucle revisa la cancelación a {{fc}} Hz: hasta {{ca:0}} ms de espera, más {{dt}} ms de red. En ese tiempo recorre {{dcv:0}} mm, y para frenar a {{a}} m/s² otros 125: {{dc:0}} mm en total.
**Interpretación.** Una llamada remota no es una función: puede tardar, perderse o repetirse. Diseña para los tres casos.` },
lab: ['rosgrafo', { fc: 30, tp: 45, fl: 10, tn: 15, q: 5, rel: 'rel', per: 20, jit: 15, plazo: 150 }, ['Con reliable y pérdidas, ¿qué se paga por no perder ninguno?', 'Fija el plazo en 100 ms y cuenta cuántos lo incumplen.', 'Decide: ¿qué parte de esta cadena sería mejor una acción?']],
ej: [
{ n: 1, g: (r) => ({ p: r.e(60, 98), n: r.e(2, 5) }), x: 'Una petición tiene éxito el {{p}} % de las veces. ¿Qué probabilidad de éxito dan {{n}} intentos independientes? ¿Cuántos intentos harían falta en promedio si se repitiera hasta lograrlo?', p: [['q', 'Éxito', '%', 0.0005], ['e', 'Promedio', '']], piso: { q: 0.01 }, s: ({ p, n }) => ({ q: 100 * (1 - (1 - p / 100) ** n), e: 100 / p }), h: ['$1-(1-p)^n$; $1/p$.'], y: R`{{q:3}} %; {{e:2}}.`, m: [[({ p, n }) => ({ q: 100 * (p / 100) ** n }), 'Esa es la probabilidad de que **todos** salgan bien.']] },
{ n: 2, g: (r) => ({ a: r.e(1, 4), b: r.e(1, 4), c: r.e(1, 4), k: r.de(['foto', 'nav', 'odo', 'modo', 'brazo', 'bat']) }), x: d => ({ foto: 'Tomar **una** foto y guardarla (80 ms).', nav: 'Llevar el robot a la cocina, mostrando cuánto falta.', odo: 'Informar la posición 50 veces por segundo.', modo: 'Pasar de manual a automático y confirmar.', brazo: 'Mover el brazo 4 s, con posibilidad de detenerlo a medias.', bat: 'Comunicar el nivel de batería cada segundo a quien le interese.' })[d.k] + ' ¿Tópico, servicio o acción?', p: [['q', 'Mecanismo', '', [['t', 'Tópico'], ['s', 'Servicio'], ['a', 'Acción']]]], s: ({ k }) => ({ q: { foto: 's', nav: 'a', odo: 't', modo: 's', brazo: 'a', bat: 't' }[k] }), h: ['¿Es un flujo continuo? ¿Es breve? ¿Puede cancelarse?'], y: R`Flujo → tópico. Breve con respuesta → servicio. Largo y cancelable → acción.`, m: [[({ k }) => ({ q: { foto: 'a', nav: 's', odo: 's', modo: 't', brazo: 's', bat: 's' }[k] }), 'Pregúntate cuánto dura y si alguien querría cancelarlo.']] },
{ n: 3, g: (r) => ({ n: r.e(2, 5), p: r.e(100, 500, 50), b: r.e(50, 200, 50), v: r.e(2, 15) / 10, f: r.de([5, 10, 20, 50]), t: r.e(10, 60, 10), a: r.e(5, 30, 5) / 10 }), x: d => `a) ${d.n} intentos con plazo de ${d.p} ms y pausas que se duplican desde ${d.b} ms entre ellos: ¿cuánto dura el peor caso? b) Un robot a ${f(d.v, 1)} m/s recibe una cancelación con ${d.t} ms de red y revisa a ${d.f} Hz; frena a ${f(d.a, 1)} m/s². ¿Cuántos cm recorre en el peor caso?`, p: [['T', 'Peor caso', 'ms'], ['x', 'Distancia', 'cm']], s: ({ n, p, b, v, f, t, a }) => ({ T: n * p + b * (2 ** (n - 1) - 1), x: 100 * ((v * (t + 1000 / f)) / 1000 + (v * v) / 2 / a) }), h: ['Pausas: $b+2b+4b+\\dots$ ($n-1$ términos).', 'Reacción más frenado.'], y: R`{{T}} ms; {{x:1}} cm.`, m: [[({ n, p }) => ({ T: n * p }), 'Faltan las pausas entre intentos.']] },
],
falla: { t: 'un nodo que se congela al pedir un servicio', x: 'Dentro de la retrollamada de un tópico, un nodo de un hilo hace ¦future = cli.call_async(p)¦ y luego ¦rclpy.spin_until_future_complete(self, future)¦. El nodo se cuelga siempre.', q: '¿Por qué?', l: ['El servidor es lento', 'El hilo que debía recibir la respuesta está ocupado esperándola', 'Falta memoria', 'El tipo es incorrecto'], ok: 1, si: 'Se arregla con una retrollamada al futuro, o con dos hilos y grupos separados.', no: ['Se colgaría aun con uno instantáneo.', '', 'No.', 'Daría error, no silencio.'] },
preg: [
{ q: 'Navegar hasta un punto debe ser…', o: ['un tópico', 'un servicio', 'una acción', 'un parámetro'], ok: 2, si: 'Dura, informa y se cancela.', no: '¿Querrías poder detenerlo?' },
{ q: 'Una operación idempotente es la que…', o: ['es rápida', 'puede repetirse sin cambiar el resultado', 'no falla', 'usa un hilo'], ok: 1, si: 'La condición para reintentar sin miedo.', no: '¿Qué pasa si se ejecuta dos veces?' },
{ q: 'Una espera sin plazo…', o: ['es más segura', 'convierte el fallo de otro en tuyo', 'es más rápida', 'no importa'], ok: 1, si: 'Siempre un límite, y un plan para cuando se cumple.', no: '¿Qué ocurre si el otro nodo murió?' },
],
explica: { q: 'Explica con la hora, el noticiero y el taxi las tres formas de comunicación.', claves: ['La hora: pregunta corta con respuesta.', 'El noticiero: habla siempre y escucha quien quiera.', 'El taxi: toma tiempo, avisa por dónde va.', 'Y al taxi le puedes decir que pare.'] },
uso: R`
- **Nav2 y MoveIt 2** exponen acciones.
- **Cambiar parámetros y modos:** servicios.
- **Arranque ordenado:** ciclo de vida.
- **Cualquier sistema distribuido:** plazos e idempotencia.`,
ref: [['ros2', 'Servicios, acciones y ciclo de vida'], ['nav2', 'Navegación como acción']],
};
