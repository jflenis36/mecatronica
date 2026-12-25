import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Un piloto pasa cientos de horas en el simulador antes de llevar pasajeros. Allí puede apagar un motor en plena tormenta y repetirlo diez veces. Ningún instructor haría eso en el aire.

Para un robot es igual: en simulación puedes romper lo que quieras. Pero ojo: un simulador no es la realidad con peor gráfica. Es **otro mundo**, con otras leyes, parecido al tuyo donde alguien se molestó en que lo fuera.`,
teoria: R`
## Dos herramientas que se confunden
|**RViz**|muestra lo que el robot **cree**: TF, barridos, mapa, planes. No simula nada|
|**Gazebo**|simula lo que **ocurre**: física, contactos, sensores|
Cuando los dos difieren, has encontrado un error de percepción.
Parejas recomendadas: Jazzy con Gazebo Harmonic, Lyrical con Gazebo Jetty. (El "Gazebo clásico" terminó su soporte en enero de 2025.)

## El ciclo de un simulador
Leer fuerzas → detectar contactos → resolver restricciones → integrar → generar sensores → repetir.
$$ RTF=\frac{\text{tiempo simulado}}{\text{tiempo real}} $$ # 1: en vivo. 0,3: tres veces más lento. Paso típico: 1 ms.
Con ¦use_sim_time:=true¦ **todos** los nodos usan el reloj ¦/clock¦. Uno solo con el reloj real, y TF2 se llena de errores.

## Contactos
Lo más difícil de simular. Un contacto real es rígido e instantáneo; el simulador lo aproxima con restricciones o resortes:
$$ \Delta t\lesssim\frac{2}{\omega},\qquad\omega=\sqrt{k/m} $$ # Cuanto más rígido el contacto, más pequeño el paso. Si no, energía de la nada.
Fricción de Coulomb con pirámide en vez de cono. Agarrar con dos dedos es de lo menos fiel que hay.

## Sensores
Un sensor perfecto en simulación crea programas que fallan afuera. Agrega: ruido gaussiano, sesgo, retardo, pérdida de datos, y las fallas propias (vidrio, sol).

## Conectar con ROS 2
Un **puente** traduce mensajes de Gazebo a ROS 2:
:::yaml
- ros_topic_name: "scan"
  gz_topic_name: "/lidar"
  ros_type_name: "sensor_msgs/msg/LaserScan"
  gz_type_name: "gz.msgs.LaserScan"
  direction: GZ_TO_ROS
:::
Con **ros2_control**, el controlador es el mismo en simulación y en el robot: solo cambia la interfaz de hardware. Ese es el objetivo de toda la arquitectura.

## Cerrar la brecha
1. **Medir** masa, fricción, retardo y curva de los motores en el robot real.
2. Hacer la **misma prueba** en los dos (un escalón, una caída, un frenado) y comparar curvas.
3. Ajustar, y volver a comparar en una prueba **distinta**.
4. Aleatorizar lo que no se pudo medir.

## Simular para probar
Una prueba automática por cada fallo que ocurrió alguna vez. Sin pantalla (¦-s¦), con semilla fija, en cada cambio de código.
!ojo Que funcione en simulación no demuestra que funcione. Que **falle** en simulación sí demuestra que hay que arreglar algo.`,
form: [[R`RTF=t_{sim}/t_{real}`, 'Factor de tiempo real'], [R`\Delta t\lesssim2/\omega`, 'Paso estable'], [R`v=\mu gt,\ d=\dfrac{v^2}{2\mu g}`, 'Prueba de frenado']],
ejemplo: { t: 'Ajustar un simulador con dos pruebas', d: { m: 6, v: 1, dr: 0.24, ds: 0.1, tr: 0.35, k: 100000, T: 0.001, dv: 0.6 }, c: ({ m, v, dr, ds, tr, k, T, dv }) => { const mr = (v * v) / 2 / 9.81 / dr, ms = (v * v) / 2 / 9.81 / ds, w = Math.sqrt(k / m); return { mr, ms, tau: tr / 3, w, tm: (1000 * 2) / w, tm2: (1000 * 2) / Math.sqrt(1e8 / m), hund: (1000 * m * 9.81) / k, dvs: (100 * dv * dv) / 2 / 9.81 / mr, rtf: 0.4, h: 100 / 0.4 }; }, x: R`
**Prueba 1: frenado con ruedas bloqueadas** desde {{v}} m/s. El robot real recorre {{dr}} m; el simulado, {{ds}} m.
$$ \mu=\frac{v^2}{2gd}:\qquad\text{real }{{mr:2}},\quad\text{simulado }{{ms:2}} $$
El simulador agarra más del doble. **Se corrige** μ a {{mr:2}}.
**Prueba 2: escalón de velocidad.** El robot real tarda {{tr}} s en llegar al 95 %; el simulado, casi nada: su motor era ideal. Se agrega un primer orden con $\tau\approx t_{95}/3={{tau:3}}$ s.
**Validación, con otra prueba.** Frenar desde {{dv}} m/s debería dar $\dfrac{0{,}36}{2g\mu}={{dvs:1}}$ cm. Se mide en el real: si da entre 8 y 9, el ajuste es bueno. **No vale** repetir la de 1 m/s: esa ya se usó.
**Paso de integración.** Contacto de $k=10^5$ N/m y {{m}} kg: ω = {{w:0}} rad/s; hace falta $\Delta t<{{tm:1}}$ ms. Con 1 ms sobra. Con un contacto mil veces más rígido, el límite baja a {{tm2:2}} ms: **explotaría**.
**¿Contacto demasiado blando?** El robot se hunde $mg/k={{hund:1}}$ mm. Aceptable.
**Tiempo.** Con RTF de {{rtf}}, cien horas de pruebas cuestan {{h:0}} h de computador, y ninguna rueda gastada.
**Interpretación.** Dos pruebas de diez minutos valen más que una semana adivinando parámetros.` },
lab: ['validacion', { mod: 'nol', a0: 40, L: 1, b: 0.08, c: 0.05, uL: 3, sg: 1 }, ['Ajusta el modelo a los datos de una prueba.', 'Cambia las condiciones: ¿sigue prediciendo?', 'Ese es el mismo trabajo que hacer creíble un simulador.']],
ej: [
{ n: 1, g: (r) => ({ v: r.e(5, 30) / 10, d: r.e(5, 100, 5), R: r.e(2, 30) / 10, h: r.e(5, 100, 5) }), x: d => `Un robot frena con ruedas bloqueadas desde ${f(d.v, 1)} m/s en ${d.d} cm. ¿Qué coeficiente de fricción pongo en el simulador? Con un factor de tiempo real de ${f(d.R, 1)}, ¿cuánto tardan ${d.h} h simuladas?`, p: [['m', 'μ', ''], ['t', 'Tiempo', 'h']], s: ({ v, d, R, h }) => ({ m: (v * v) / 2 / 9.81 / (d / 100), t: h / R }), h: ['$\\mu=v^2/2gd$.', '$t=t_{sim}/RTF$.'], y: R`μ = {{m:3}}; {{t:1}} h.`, m: [[({ R, h }) => ({ t: h * R }), 'Con RTF menor que 1, tarda **más**: divide.']] },
{ n: 2, g: (r) => ({ m: r.e(1, 50), k: r.e(3, 7), z: r.e(1, 9) }), x: 'Un contacto simulado tiene rigidez {{z}}·10^{{k}} N/m y carga {{m}} kg. ¿Cuál es el mayor paso estable aproximado ($2/\\omega$)? ¿Cuánto se hunde en reposo?', p: [['t', 'Paso', 'ms'], ['x', 'Hundimiento', 'mm', 0.03]], piso: { x: 0.00001 }, s: ({ m, k, z }) => { const K = z * 10 ** k; return { t: 2000 / Math.sqrt(K / m), x: (m * 9810) / K }; }, h: ['$\\omega=\\sqrt{k/m}$; $mg/k$.'], y: R`{{t:3}} ms; {{x:4}} mm.`, m: [[({ m, k, z }) => ({ t: 2000 / Math.sqrt(m / (z * 10 ** k)) }), 'Es $k/m$, no $m/k$.']] },
{ n: 3, g: (r) => ({ t: r.e(10, 80, 5) / 100, a: r.e(1, 10), n: r.e(2, 30), s: r.e(1, 20) / 10, D: r.e(5, 60, 5), v: r.e(2, 15) / 10 }), x: d => `a) El motor real llega al 95 % en ${f(d.t, 2)} s: ¿qué τ de primer orden le pones? b) El sensor real tiene ${d.D} ms de retardo y la simulación, 0: a ${f(d.v, 1)} m/s, ¿cuántos cm de error ignora? c) Comparas ${d.n} repeticiones: el real da ${d.a} cm más que el simulado, con desviación ${f(d.s, 1)} cm entre repeticiones. ¿Cuántos errores típicos de la media son?`, p: [['u', 'τ', 's'], ['e', 'Error', 'cm'], ['k', 'Errores típicos', '']], s: ({ t, a, n, s, D, v }) => ({ u: t / 3, e: (v * D) / 10, k: a / (s / Math.sqrt(n)) }), h: ['$t_{95}\\approx3\\tau$.', '$s/\\sqrt n$.'], y: R`{{u:3}} s; {{e:2}} cm; {{k:1}}.`, m: [[({ a, s }) => ({ k: a / s }), 'La media de $n$ pruebas es $\\sqrt n$ veces más segura.']] },
],
falla: { t: 'errores de TF por todas partes al simular', x: 'Al lanzar la simulación, la mitad de los nodos avisa "extrapolation into the future" con diferencias de… 56 años.', q: '¿Qué ocurre?', l: ['El computador es lento', 'Unos nodos usan el reloj simulado (empieza en 0) y otros el real: falta use_sim_time', 'La malla está mal', 'Hay dos robots'], ok: 1, si: 'El reloj real cuenta desde 1970. Un parámetro para **todos**, desde el archivo de lanzamiento.', no: ['Daría milisegundos, no décadas.', '', 'No afecta al tiempo.', 'No.'] },
preg: [
{ q: 'El robot atraviesa una pared en Gazebo pero en RViz la pared no aparece. Falla…', o: ['la física', 'la percepción', 'RViz', 'el teclado'], ok: 1, si: 'RViz muestra lo que el robot cree.', no: '¿Qué muestra cada uno?' },
{ q: 'Validar un simulador exige…', o: ['que se vea real', 'predecir una prueba que no se usó para ajustar', 'muchos polígonos', 'RTF = 1'], ok: 1, si: 'Lo mismo que con cualquier modelo.', no: '¿De qué sirve acertar lo que ya copiaste?' },
{ q: 'Contactos muy rígidos con paso grande producen…', o: ['más realismo', 'inestabilidad', 'lentitud', 'nada'], ok: 1, si: 'Por eso se ablandan o se usan métodos implícitos.', no: 'Compara Δt con 2/ω.' },
],
explica: { q: 'Explica con el simulador de vuelo qué puede y qué no puede enseñarte una simulación.', claves: ['Permite repetir y fallar sin costo.', 'Solo contiene lo que alguien incluyó.', 'Si falla ahí, hay que arreglarlo.', 'Si funciona ahí, todavía hay que probar en la realidad.'] },
uso: R`
- **Desarrollar sin robot** (o sin romperlo).
- **Pruebas automáticas** en cada cambio.
- **Entrenar políticas** de aprendizaje.
- **Tus seis proyectos:** todos tienen versión simulada.`,
ref: [['gazebo', 'Simulación, sensores y puente con ROS 2'], ['ros2', 'RViz y tiempo simulado'], ['oberkampf', 'Verificación y validación']],
};
