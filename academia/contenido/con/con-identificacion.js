import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Golpeas una sandía y por el sonido sabes si está madura. No la abriste: la **excitaste** y escuchaste la respuesta. Identificar un sistema es eso con método: darle un empujón bien elegido, grabar y encontrar la ecuación que lo explica.

Si el empujón es malo, por mucho que calcules no habrá información que sacar.`,
teoria: R`
## El ciclo
Diseñar el experimento → medir → elegir estructura → estimar → **validar con otros datos** → usar, o volver a empezar.

## Elegir la entrada
|Escalón|simple; da ganancia, τ y retardo|
|Rampa o senoides|una frecuencia a la vez; muy limpio, lento|
|**PRBS** (saltos seudoaleatorios)|muchas frecuencias a la vez; el estándar|
|Barrido (chirp)|excelente para resonancias|
Debe ser grande frente al ruido, pequeña para no salir de la zona lineal, y **persistente**: para hallar $n$ parámetros hacen falta al menos $n$ direcciones de información.
Muestreo: 10 a 20 veces por constante de tiempo. Más rápido no ayuda: las muestras vecinas se vuelven casi iguales y el problema se degrada.

## Del escalón, a mano
Con dos tiempos, al 28,3 % y al 63,2 % del cambio:
$$ \tau=1{,}5\,(t_{63}-t_{28}),\qquad L=t_{63}-\tau,\qquad K=\frac{\Delta y}{\Delta u} $$ # Primer orden con retardo. Más robusto que trazar la tangente.

## Mínimos cuadrados
Modelo discreto de primer orden: $y_{k+1}=a\,y_k+b\,u_k$. Se apilan todas las muestras:
$$ \underbrace{\begin{bmatrix}y_1\\\vdots\\y_N\end{bmatrix}}_{\mathbf Y}=\underbrace{\begin{bmatrix}y_0&u_0\\\vdots&\vdots\end{bmatrix}}_{\Phi}\begin{bmatrix}a\\b\end{bmatrix}\ \Rightarrow\ \hat\theta=(\Phi^T\Phi)^{-1}\Phi^T\mathbf Y $$
Se vuelve a continuo con
$$ \tau=\frac{-T}{\ln a},\qquad K=\frac{b}{1-a} $$
!ojo Si $y$ tiene ruido de medida, aparece también en Φ y el resultado sale **sesgado** (a menor que la real). Remedios: filtrar entrada y salida por igual, variables instrumentales, o ajustar la simulación completa (error de salida).

## Incertidumbre
$$ \operatorname{cov}(\hat\theta)\approx\sigma^2(\Phi^T\Phi)^{-1} $$ # Mejora con más datos, más excitación y menos ruido.

## Elegir el orden
Más parámetros siempre ajustan mejor los datos usados. Lo que cuenta es el error en datos **nuevos**. Criterio de Akaike: $AIC=N\ln(\text{ECM})+2p$: gana el menor.

## Validar
|Simular con datos frescos|¿se superponen?|
|Residuos|deben ser ruido sin forma ni relación con la entrada|
|Física|¿la τ y la ganancia tienen sentido?|

## En lazo cerrado
Si el sistema es inestable hay que identificarlo mientras se controla. Agrega una excitación externa a la consigna: sin ella, podrías estar identificando **el controlador**.`,
form: [[R`\hat\theta=(\Phi^T\Phi)^{-1}\Phi^TY`, 'Mínimos cuadrados'], [R`\tau=-T/\ln a,\ K=b/(1-a)`, 'De discreto a continuo'], [R`\tau=1{,}5(t_{63}-t_{28})`, 'Dos puntos del escalón'], [R`AIC=N\ln(ECM)+2p`, 'Selección de orden']],
ejemplo: { t: 'Identificar un motor con cuatro muestras', d: { T: 10, u: 6 }, c: ({ T, u }) => { const y = [0, 30, 54, 73.2, 88.56], Y = y.slice(1), X = y.slice(0, 4), sxx = X.reduce((a, b) => a + b * b, 0), sx = X.reduce((a, b) => a + b, 0), sxy = X.reduce((a, b, i) => a + b * Y[i], 0), sy = Y.reduce((a, b) => a + b, 0), D = sxx * 4 * u * u - (sx * u) ** 2, a = (sxy * 4 * u * u - sx * u * sy * u) / D, b = (sxx * sy * u - sx * u * sxy) / D; return { a, b, tau: -T / Math.log(a), K: b / (1 - a), yf: (b * u) / (1 - a), sxx, sxu: sx * u, suu: 4 * u * u, sxy, suy: sy * u, y5: a * 88.56 + b * u, Kt: 0.04 }; }, x: R`
**Datos.** Escalón de {{u}} V; velocidad cada {{T}} ms, en rad/s:
| k | 0 | 1 | 2 | 3 | 4 |
|-|-|-|-|-|-|
| y | 0 | 30 | 54 | 73,2 | 88,56 |
**Modelo.** $y_{k+1}=a\,y_k+b\,u_k$.
**Ecuaciones normales.**
$$ \begin{bmatrix}{{sxx:0}}&{{sxu:1}}\\{{sxu:1}}&{{suu:0}}\end{bmatrix}\begin{bmatrix}a\\b\end{bmatrix}=\begin{bmatrix}{{sxy:0}}\\{{suy:1}}\end{bmatrix} $$
**Solución.** $a={{a:3}}$, $b={{b:3}}$.
**En continuo.** $\tau=\dfrac{-10}{\ln{{a:1}}}={{tau:1}}$ ms; $K=\dfrac{5}{1-0{,}8}={{K:0}}$ (rad/s)/V; velocidad final {{yf:0}} rad/s.
**Predicción.** $y_5={{y5:1}}$: se compara con la siguiente medida.
**Lectura física.** $K=1/K_e$: la constante del motor es {{Kt:2}} V·s/rad. ¿Coincide con la placa?
**Interpretación.** Con datos limpios bastan dos muestras. En la práctica hay ruido: se usan cientos y una entrada que suba y baje, porque un escalón deja de informar en cuanto la velocidad se estabiliza.` },
lab: ['identifica', { u: 'esc', K: 2, tau: 1.2, sg: 5, N: 150, h: 0.1, or: '1', s: 1 }, ['Compara escalón y PRBS con el mismo ruido: ¿cuál da mejores parámetros?', 'Sube el orden a 5: ajusta mejor los datos… ¿y predice mejor?', 'Muestrea 60 veces por constante de tiempo: ¿qué ocurre con el error?']],
ej: [
{ n: 1, g: (r) => ({ a: r.e(5, 30), t: r.e(5, 60, 5), K: r.e(2, 10), u: r.e(1, 10) }), x: d => `Ante un escalón de ${d.u}, un proceso cambia ${d.K * d.u} unidades. Alcanza el 28,3 % a los ${f(d.a + d.t / 3, 1)} s y el 63,2 % a los ${d.a + d.t} s. ¿K, τ y retardo?`, p: [['K2', '$K$', ''], ['T', '$\\tau$', 's'], ['L', '$L$', 's']], s: ({ a, t, K }) => ({ K2: K, T: t, L: a }), h: ['$\\tau=1{,}5(t_{63}-t_{28})$.', '$L=t_{63}-\\tau$.'], y: R`$K={{K2}}$, τ = {{T:1}} s, L = {{L:1}} s.`, m: [[({ a, t }) => ({ T: (2 * t) / 3 }), 'Falta el factor 1,5.']] },
{ n: 2, g: (r) => ({ a: r.e(60, 97), b: r.e(1, 40), T: r.de([1, 5, 10, 50, 100]) }), x: d => `Una identificación da $y_{k+1}=${f(d.a / 100)}\\,y_k+${f(d.b / 10, 1)}\\,u_k$ con muestreo de ${d.T} ms. ¿Cuáles son la constante de tiempo y la ganancia estática?`, p: [['t', '$\\tau$', 'ms'], ['K', '$K$', '']], s: ({ a, b, T }) => ({ t: -T / Math.log(a / 100), K: b / 10 / (1 - a / 100) }), h: ['$\\tau=-T/\\ln a$.', '$K=b/(1-a)$.'], y: R`{{t:1}} ms y {{K:2}}.`, m: [[({ b }) => ({ K: b / 10 }), 'En régimen $y=ay+bu$: despeja.']] },
{ n: 3, g: (r) => ({ N: r.de([100, 200, 500]), a: r.e(40, 90, 5) / 10, q: r.e(1, 20) / 100, s: r.e(1, 8) / 100 }), x: d => `Con ${d.N} datos, un modelo de 2 parámetros deja error cuadrático medio de ${f(d.a, 1)}; uno de 4 parámetros, ${f(d.a * (1 - d.q), 3)}; uno de 10, ${f(d.a * (1 - d.q) * (1 - d.s), 3)}. ¿Cuánto baja el AIC al pasar de 2 a 4? ¿Y de 4 a 10? ¿Cuál eliges?`, p: [['x', 'De 2 a 4', '', 0.05], ['y2', 'De 4 a 10', '', 0.05], ['e', 'Modelo', '', [['2', '2 parámetros'], ['4', '4 parámetros'], ['10', '10 parámetros']]]], piso: { x: 0.4, y2: 0.4 }, s: ({ N, q, s }) => { const x = -N * Math.log(1 - q) - 4, y2 = -N * Math.log(1 - s) - 12, A = [0, -x, -x - y2], i = A.indexOf(Math.min(...A)); return { x, y2, e: ['2', '4', '10'][i] }; }, h: ['$AIC=N\\ln(ECM)+2p$.', 'Baja si la mejora supera a la penalización de 2 por parámetro.'], y: R`Baja {{x:1}} y luego {{y2:1}} (negativo = empeora). Gana el de {{e}} parámetros.`, m: [[({ N, q }) => ({ x: -N * Math.log(1 - q) }), 'Falta la penalización: 2 × (parámetros añadidos).']] },
],
falla: { t: 'un modelo con 99 % de ajuste que no sirve', x: 'Un equipo ajusta un modelo de orden 12 a los datos de un horno: 99,2 % de coincidencia. Con los datos del día siguiente, el modelo diverge.', q: '¿Cuál es el diagnóstico?', l: ['El horno se dañó', 'Sobreajuste: el modelo aprendió el ruido de ese día', 'Faltaron parámetros', 'El muestreo es corto'], ok: 1, si: 'Separa datos para validar y penaliza la complejidad. Un horno rara vez necesita más de 2 polos y un retardo.', no: ['Tendría otra manifestación.', '', 'Al contrario: sobran.', 'No lo explica.'] },
preg: [
{ q: 'Una entrada constante de 5 V aplicada durante una hora permite hallar…', o: ['todos los parámetros', 'solo la ganancia estática', 'la τ', 'el retardo'], ok: 1, si: 'Sin cambios no hay información dinámica.', no: '¿Qué revela una máquina que ya no cambia?' },
{ q: 'Los residuos muestran una onda lenta. Entonces…', o: ['el modelo es bueno', 'queda dinámica sin modelar', 'sobran parámetros', 'el sensor es perfecto'], ok: 1, si: 'Lo que falta se ve en lo que sobra.', no: '¿Cómo deberían verse?' },
{ q: 'Muestrear 1000 veces más rápido que τ…', o: ['mejora siempre', 'hace que a ≈ 1 y el cálculo sea muy sensible al ruido', 'es obligatorio', 'reduce el sesgo'], ok: 1, si: 'Con a = 0,999, un error de 0,0005 cambia τ a la mitad o al doble.', no: 'Mira $\\tau=-T/\\ln a$ cerca de 1.' },
],
explica: { q: 'Explica con la sandía por qué el tipo de empujón importa tanto como la medida.', claves: ['Se conoce por cómo responde, así que hay que hacerla responder.', 'Un toque muy suave se pierde en el ruido.', 'Uno siempre igual enseña una sola cosa.', 'Hay que comprobar la conclusión con otra sandía.'] },
uso: R`
- **Sintonizar** sin hoja de datos.
- **Resonancias** de un brazo con un barrido.
- **Mantenimiento:** la τ cambia antes de la avería.
- **Simuladores** que se parecen a la máquina real.`,
ref: [['ljung', 'Experimentos, estimación por mínimos cuadrados y validación'], ['astrompid', 'Modelos de procesos a partir del escalón']],
};
