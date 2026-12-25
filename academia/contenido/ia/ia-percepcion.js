import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Un bebé de un año sabe que la pelota que rodó tras el sofá **sigue existiendo**. Muchos robots no: si no la ven, no existe. Percibir no es sacar una foto y poner etiquetas. Es mantener una historia coherente de qué hay, dónde está, a dónde va y qué se puede hacer con ello.`,
teoria: R`
## La cadena
Sensar → detectar → **ubicar en 3D** → **seguir en el tiempo** → comprender → decidir. Cada eslabón entrega dato **e incertidumbre**.

## De la caja al mundo
Caja en imagen + profundidad → punto 3D → marco del robot:
$$ \mathbf p_{base}=T_{base}^{cam}\,Z\,K^{-1}[u,v,1]^T $$
Usa la **mediana** de la profundidad dentro de la máscara, no el centro de la caja: el centro de una taza con asa puede ser la mesa.

## Seguir varios objetos
1. **Predecir** cada pista con Kalman.
2. **Asociar** detecciones con pistas: costo = distancia de Mahalanobis o 1 − IoU; se resuelve con el algoritmo húngaro.
3. **Corregir** las asociadas.
4. **Nacer:** detección sin pista → provisional; se confirma tras 3 aciertos.
5. **Morir:** pista sin detección durante $N$ cuadros.
$$ d^2=\boldsymbol\nu^TS^{-1}\boldsymbol\nu<\chi^2 $$ # Compuerta: descarta asociaciones imposibles. Con 2 medidas, 9,2 al 99 %.
Entre nacer y morir está la **permanencia del objeto**.

## Mapas con significado
Rejilla de ocupación → mapa **semántico** (esto es puerta, esto es mesa) → **grafo de escena**: la taza está *sobre* la mesa, *en* la cocina. Permite órdenes como "trae la taza de la cocina".

## Vocabulario abierto
Modelos que relacionan imagen y texto detectan objetos por descripción, sin entrenar clases. Más flexibles, menos precisos, más lentos. Buen uso: encontrar; mal uso: medir.

## Affordances
No "¿qué es?" sino "¿qué puedo hacerle?": agarrable aquí, empujable así, abrible por este lado. Se acerca más a lo que el robot necesita.

## Saber que no sabes
Una red da un número, no una probabilidad. **Calibración:** entre las veces que dice 80 %, ¿acierta 80 %? Se corrige con escalado de temperatura. Conjuntos de redes: si discrepan, hay duda.
Regla: con duda alta, **mirar otra vez** desde otro lado. Eso se llama percepción activa y es la gran ventaja de tener un cuerpo.

## Presupuesto de tiempo
Captura 15 ms + transferencia 10 + red 40 + seguimiento 5 = 70 ms. A 1 m/s, 7 cm de atraso. Se compensa **prediciendo** al instante actual con la velocidad estimada.

## Probar percepción
Registra datos crudos, repite el mismo registro con cada versión, y separa el error por condiciones: luz, distancia, oclusión, tipo. Un promedio global esconde justo el caso peligroso.`,
form: [[R`p_{base}=T\,ZK^{-1}[u,v,1]^T`, 'De pixel a robot'], [R`d^2=\nu^TS^{-1}\nu`, 'Compuerta de asociación'], [R`\hat p(t+\tau)=p+v\tau`, 'Compensar el retardo']],
ejemplo: { t: 'Seguir a dos personas que se cruzan', d: { p1: 2.0, v1: 0.8, p2: 3.0, v2: -0.7, T: 0.1, s: 0.2, z1: 2.2, z2: 2.75, lat: 0.07, pd: 0.9 }, c: ({ p1, v1, p2, v2, T, s, z1, z2, lat, pd }) => { const a = p1 + v1 * T, b = p2 + v2 * T, S = s * s, d = (x, y) => ((x - y) ** 2) / S; return { a, b, c11: d(z1, a), c12: d(z2, a), c21: d(z1, b), c22: d(z2, b), A: d(z1, a) + d(z2, b), B: d(z2, a) + d(z1, b), e1: v1 * lat * 100, rel: (v1 - v2) * lat * 100, n3: pd ** 3, m5: (1 - pd) ** 5, tc: (p2 - p1) / (v1 - v2), oc: 100 * (1 - pd) }; }, x: R`
**Pistas.** Ana en {{p1:1}} m a {{v1}} m/s; Beto en {{p2:1}} m a {{v2}} m/s. Periodo {{T}} s, desviación de la innovación {{s}} m.
**Predicción:** {{a:2}} y {{b:2}} m.
**Llegan dos detecciones sin nombre:** {{z1}} y {{z2}} m.
**Costos** (distancia² / varianza):
| | z = {{z1}} | z = {{z2}} |
|-|-|-|
| Ana ({{a:2}}) | {{c11:2}} | {{c12:1}} |
| Beto ({{b:2}}) | {{c21:1}} | {{c22:2}} |
Asignación directa: {{A:2}}. Cruzada: {{B:1}}. Gana la directa, por mucho.
**Dentro de {{tc:2}} s se cruzan.** Ahí los costos se igualan: la posición sola no los distingue. Los distingue la **velocidad** (la pista sigue de largo) y la apariencia.
**Aparecer y desaparecer.** Con detector del 90 %: tres aciertos seguidos para confirmar, {{n3:2}} de probabilidad. Perder a alguien cinco cuadros seguidos por azar: {{m5:5}}. Por eso se borra tras cinco, no tras uno.
**Retardo.** 70 ms después, Ana ya avanzó {{e1:1}} cm.
**Interpretación.** Las detecciones son instantáneas y anónimas. La **identidad** la pone el modelo del mundo.` },
lab: ['kalman', { tr: 'man', sr: 0.3, R: 0.3, Q: 0.5, cada: 0.2, cie: false }, ['Es una pista: tapa la cámara (cie) y mira cómo se predice sola.', '¿Cuánto puede durar una oclusión antes de perder el objeto?', 'Con medidas cada 0,1 s, ¿cuánto más aguanta?']],
ej: [
{ n: 1, g: (r) => ({ a: r.e(5, 30), b: r.e(5, 30), c: r.e(10, 120, 5), v: r.e(3, 30) / 10 }), x: d => `Captura ${d.a} ms, transferencia ${d.b} ms, red ${d.c} ms. Un objeto se mueve a ${f(d.v, 1)} m/s. ¿Retardo total? ¿Cuántos cm atrasada está la medida? ¿Máximo de imágenes por segundo si todo va en serie?`, p: [['t', 'Retardo', 'ms'], ['x', 'Atraso', 'cm'], ['q', 'Cuadros', '1/s']], s: ({ a, b, c, v }) => { const t = a + b + c; return { t, x: (v * t) / 10, q: 1000 / t }; }, h: ['Suma y multiplica por la velocidad.'], y: R`{{t}} ms; {{x:1}} cm; {{q:1}} por segundo.`, m: [[({ c, v }) => ({ t: c, x: (v * c) / 10 }), 'La captura y la transferencia también cuentan.']] },
{ n: 2, g: (r) => ({ a: r.e(20, 60) / 10, d: r.e(3, 12) / 10, m: r.e(-3, 3) / 10, n: r.e(-3, 3) / 10, s: r.e(1, 4) / 10 }), x: d => `Dos pistas predicen ${f(d.a, 1)} y ${f(d.a + d.d, 1)} m. Llegan detecciones en ${f(d.a + d.m, 2)} y ${f(d.a + d.d + d.n, 2)} m. Con desviación ${f(d.s, 1)} m, ¿costo de la asignación directa y de la cruzada? ¿Cuál se elige?`, p: [['A', 'Directa', ''], ['B', 'Cruzada', ''], ['q', 'Elegida', '', [['d', 'Directa'], ['c', 'Cruzada']]]], piso: { A: 0.05, B: 0.05 }, s: ({ d, m, n, s }) => { const A = (m * m + n * n) / s / s, B = ((d + n) ** 2 + (m - d) ** 2) / s / s; return { A, B, q: A <= B ? 'd' : 'c' }; }, h: ['Costo = distancia al cuadrado entre varianza.', 'Suma las dos parejas.'], y: R`{{A:2}} contra {{B:2}}.`, m: [[({ d, m, n, s }) => ({ A: (Math.abs(m) + Math.abs(n)) / s, B: (Math.abs(d + n) + Math.abs(m - d)) / s }), 'Las distancias van al cuadrado.']] },
{ n: 3, g: (r) => ({ p: r.e(70, 98), k: r.e(2, 6), f: r.e(5, 30, 5), N: r.e(3, 5), q: r.e(2, 20) }), x: 'Un detector ve cada objeto el {{p}} % de los cuadros, a {{f}} cuadros por segundo. a) ¿Qué probabilidad hay de perder un objeto visible {{k}} cuadros seguidos? b) Un falso positivo aparece en un lugar dado el {{q}} % de los cuadros: ¿qué probabilidad tiene de confirmarse con {{N}} seguidos? c) ¿Cuánto retrasa la confirmación?', p: [['a', 'Perderlo', '%', 0.03], ['b', 'Falso confirmado', '%', 0.03], ['t', 'Retraso', 'ms']], s: ({ p, k, f, N, q }) => ({ a: 100 * (1 - p / 100) ** k, b: 100 * (q / 100) ** N, t: (1000 * N) / f }), h: ['Potencias de la probabilidad de un cuadro.'], y: R`{{a:4}} %; {{b:5}} %; {{t:0}} ms.`, m: [[({ p, k }) => ({ a: (100 - p) / k }), 'Son sucesos seguidos: se multiplican.']] },
],
falla: { t: 'un robot que frena ante personas que no existen', x: 'Un robot de hospital frena varias veces por minuto. El registro muestra "persona" con 0,55 de confianza en reflejos de vitrinas, durante un solo cuadro.', q: '¿Cuál es la mejor corrección?', l: ['Bajar el umbral', 'Exigir persistencia (varios cuadros) y coherencia con el LiDAR antes de confirmar', 'Quitar la cámara', 'Ir más lento'], ok: 1, si: 'Un reflejo no persiste ni devuelve distancia coherente. Conserva una reacción inmediata solo para lo muy cercano.', no: ['Habría aún más fantasmas.', '', 'Pierde a las personas reales.', 'No elimina las frenadas.'] },
preg: [
{ q: 'Si una persona pasa detrás de una columna, el sistema debe…', o: ['borrarla', 'mantener la pista y predecir, con incertidumbre creciente', 'detenerse para siempre', 'reiniciar'], ok: 1, si: 'Permanencia del objeto.', no: '¿Dejó de existir?' },
{ q: 'Una red dice "0,9" y acierta 60 % de esas veces. Está…', o: ['bien', 'mal calibrada', 'rota', 'subentrenada'], ok: 1, si: 'Su confianza no es una probabilidad.', no: '¿Qué debería significar 0,9?' },
{ q: 'La ventaja de percibir con un cuerpo es que puede…', o: ['procesar más rápido', 'moverse para resolver una duda', 'ver colores', 'ahorrar energía'], ok: 1, si: 'Percepción activa.', no: '¿Qué haces cuando no distingues algo de lejos?' },
],
explica: { q: 'Explica por qué ver no es lo mismo que percibir, usando la pelota tras el sofá.', claves: ['La foto solo muestra lo visible ahora.', 'Percibir guarda una historia: estaba, rodó, sigue ahí.', 'Predice dónde reaparecerá.', 'Sabe cuánta seguridad tiene en eso.'] },
uso: R`
- **Autos autónomos:** predecir peatones.
- **Robots de servicio.**
- **Deportes:** seguimiento de jugadores.
- **Robots colaborativos.**`,
ref: [['thrun', 'Percepción probabilística'], ['szeliski', 'Reconocimiento y seguimiento'], ['siciliano', 'Integración sensorial en robots']],
};
