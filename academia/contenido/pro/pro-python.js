import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Si C es el taller de precisión, Python es la mesa de dibujo: ahí se piensa, se prueba y se grafica en minutos. Un ingeniero analiza el experimento de la mañana antes del almuerzo.

El secreto es que, por debajo, los cálculos pesados los hace C o Fortran. Python dirige; no carga ladrillos.`,
teoria: R`
## NumPy: pensar en arreglos
Un ¦ndarray¦ es un bloque continuo de números del mismo tipo. Las operaciones se aplican completas:
:::python
import numpy as np
t = np.arange(0, 2, 0.001)
v = 3*np.sin(2*np.pi*5*t) + 0.2*np.random.randn(t.size)
rms = np.sqrt(np.mean(v**2))
picos = t[v > 2.9]              # máscara booleana
:::
**Vectorizar** (operar sobre todo el arreglo) suele ser 20 a 100 veces más rápido que un ¦for¦.
Memoria: $n\times$ bytes por dato; ¦float64¦ son 8. Una nube de un millón de puntos 3D ocupa 24 MB.

## Forma, ejes y difusión
¦A.shape¦ es lo primero que se imprime al depurar. ¦axis=0¦ recorre filas (resultado por columna). **Broadcasting:** se alinean las formas por la derecha y las dimensiones de tamaño 1 se estiran:
|(1000, 3) − (3,)|resta la media de cada columna ✓|
|(1000, 3) − (1000,)|error: 3 ≠ 1000|
|(1000, 3) − (1000, 1)|resta un número por fila ✓|
!ojo ¦A * B¦ es elemento a elemento; el producto de matrices es ¦A @ B¦. Y una rebanada ¦A[:10]¦ es una **vista**: modificarla cambia el original.

## SciPy, el resto de la caja
| Para | Función |
|-|-|
| resolver $Ax=b$ | ¦np.linalg.solve¦ (nunca ¦inv(A) @ b¦) |
| ajustar una recta o modelo | ¦np.linalg.lstsq¦, ¦scipy.optimize.curve_fit¦ |
| ecuaciones diferenciales | ¦scipy.integrate.solve_ivp¦ |
| filtros | ¦scipy.signal.butter¦ + ¦sosfiltfilt¦ |
| optimizar | ¦scipy.optimize.minimize¦ |
¦filtfilt¦ pasa el filtro en los dos sentidos: sin retardo, pero solo sirve **después** de medir, no en tiempo real.

## Simular un sistema
:::python
from scipy.integrate import solve_ivp
def f(t, x, m=1.0, c=0.4, k=25.0):
    return [x[1], (-c*x[1] - k*x[0]) / m]
s = solve_ivp(f, (0, 5), [0.1, 0.0], max_step=0.01)
:::
Comprueba siempre con un caso de solución conocida, y reduciendo el paso.

## Graficar para entender
Ejes con nombre y **unidades**, un mensaje por figura, datos como puntos y modelo como línea. Grafica también los **residuos**: si tienen forma, falta física en el modelo.

## Reproducibilidad
- Fija la semilla: ¦rng = np.random.default_rng(42)¦.
- Registra versiones en un archivo de entorno.
- Datos crudos intocables; el procesamiento, en un script.
- Los cuadernos ejecutados en desorden mienten: reinicia y corre todo antes de creer.

## Errores de punto flotante
¦0.1 + 0.2 == 0.3¦ es falso. Compara con ¦np.isclose¦. Restar números casi iguales destruye cifras.
$$ \varepsilon_{64}\approx2{,}2\times10^{-16},\qquad\text{error en }x\approx\kappa(A)\,\varepsilon $$ # κ es el número de condición: con κ = 10¹⁰ quedan unas 6 cifras buenas.

## ¿Y si es lento?
Mide primero (¦%timeit¦, ¦cProfile¦). Después: vectoriza, cambia de algoritmo, usa Numba, y solo al final escribe C++ y enlázalo.`,
form: [[R`M=n\cdot\text{bytes}`, 'Memoria de un arreglo'], [R`\text{cifras}\approx16-\log_{10}\kappa`, 'Precisión que queda'], [R`x=(A^TA)^{-1}A^Tb`, 'Mínimos cuadrados (usa lstsq)']],
ejemplo: { t: 'Hallar la constante y la fricción de un motor a partir de datos', d: { n: 5, i0: 0.3, k: 0.05 }, c: () => { const I = [0.5, 1, 1.5, 2, 2.5], T = [0.0106, 0.0349, 0.0601, 0.0852, 0.1097], n = 5, sx = I.reduce((a, b) => a + b), sy = T.reduce((a, b) => a + b), sxx = I.reduce((a, b) => a + b * b, 0), sxy = I.reduce((a, b, j) => a + b * T[j], 0), m = (n * sxy - sx * sy) / (n * sxx - sx * sx), b = (sy - m * sx) / n, r = T.map((y, j) => y - m * I[j] - b), s = Math.sqrt(r.reduce((a, q) => a + q * q, 0) / 3), sm = s / Math.sqrt(sxx - (sx * sx) / n); return { m, b: b * 1000, i0: -b / m, s: s * 1e6, sm: sm * 1000, rm: Math.max(...r.map(Math.abs)) * 1e6 }; }, x: R`
**Datos.** Corriente y par medidos en un freno:
:::python
I = np.array([0.5, 1.0, 1.5, 2.0, 2.5])                 # A
T = np.array([0.0106, 0.0349, 0.0601, 0.0852, 0.1097])  # N·m
:::
**Modelo.** $T=K_tI-T_f$: una recta. En forma matricial, $A=[I\ \ 1]$:
:::python
A = np.column_stack([I, np.ones_like(I)])
(Kt, b), *_ = np.linalg.lstsq(A, T, rcond=None)
res = T - A @ [Kt, b]
s = np.sqrt(res @ res / (len(I) - 2))
:::
**Resultado.** $K_t={{m:4}}$ N·m/A y ordenada de {{b:2}} mN·m: la fricción. El motor empieza a girar con {{i0:2}} A.
**Calidad.** Desviación de los residuos: {{s:0}} µN·m; el mayor, {{rm:0}}. Incertidumbre de $K_t$: ±{{sm:2}} mN·m/A (1σ).
**Comprobación física.** En SI, $K_t=K_e$: mide el voltaje al girarlo como generador; debe coincidir.
**Interpretación.** El código son cinco líneas. Lo que vale es saber que se restan **2** grados de libertad, mirar los residuos y contrastar con otra medida.` },
lab: ['matriz', { a: 1.5, b: 0.5, c: 0.5, d: 1, k: 100, x: 35 }, ['Escribe esta matriz en NumPy y calcula sus valores propios: deben coincidir con los de la figura.', 'Haz que el determinante sea cero: ¿qué haría `solve`?', 'Acércate a singular sin llegar: ahí crece el número de condición.']],
ej: [
{ n: 1, g: (r) => ({ n: r.e(100, 2000, 100), c: r.de([3, 4, 6]), b: r.de([4, 8]) }), x: d => `Un arreglo tiene ${d.n} mil filas y ${d.c} columnas en \`float${d.b * 8}\`. ¿Cuántos MB ocupa (1 MB = 10⁶ bytes)? ¿Cuántos elementos tiene \`A.mean(axis=0)\`?`, p: [['m', 'Memoria', 'MB'], ['e', 'Elementos', '', 0.001]], s: ({ n, c, b }) => ({ m: (n * 1000 * c * b) / 1e6, e: c }), h: ['Filas × columnas × bytes.', 'axis=0 colapsa las filas.'], y: R`{{m:1}} MB; queda un valor por columna: {{e}}.`, m: [[({ n }) => ({ e: n * 1000 }), 'Eso sería axis=1.']] },
{ n: 2, g: (r) => ({ k: r.e(3, 14) }), x: 'Una matriz tiene número de condición $10^{ {{k}} }$. ¿Cuántas cifras confiables quedan en la solución con `float64` (16 cifras)? ¿Y con `float32` (7 cifras; si no queda ninguna, responde 0)?', p: [['d', 'float64', '', 0.001], ['s', 'float32', '', 0.001]], piso: { s: 0.1 }, s: ({ k }) => ({ d: 16 - k, s: Math.max(0, 7 - k) }), h: ['Se pierden $\\log_{10}\\kappa$ cifras.'], y: R`{{d}} y {{s}}. Por eso los filtros de Kalman en micros de 32 bits usan formas especiales.`, m: [[({ k }) => ({ d: k }), 'Esas son las que se pierden.']] },
{ n: 3, g: (r) => ({ a: r.e(1, 5), b: r.e(-3, 3), e1: r.e(-3, 3) / 10, e2: r.e(-3, 3) / 10, e3: r.e(-3, 3) / 10, e4: r.e(-3, 3) / 10 }), x: d => `Ajusta una recta $y=mx+b$ por mínimos cuadrados a los puntos (0; ${f(d.b + d.e1, 1)}), (1; ${f(d.a + d.b + d.e2, 1)}), (2; ${f(2 * d.a + d.b + d.e3, 1)}), (3; ${f(3 * d.a + d.b + d.e4, 1)}).`, p: [['m', '$m$', ''], ['c', '$b$', '']], piso: { m: 0.02, c: 0.03 }, s: ({ a, b, e1, e2, e3, e4 }) => { const Y = [b + e1, a + b + e2, 2 * a + b + e3, 3 * a + b + e4], sy = Y[0] + Y[1] + Y[2] + Y[3], sxy = Y[1] + 2 * Y[2] + 3 * Y[3], m = (4 * sxy - 6 * sy) / 20; return { m, c: (sy - 6 * m) / 4 }; }, h: ['$\\sum x=6$, $\\sum x^2=14$, $n=4$.', '$m=\\dfrac{n\\sum xy-\\sum x\\sum y}{n\\sum x^2-(\\sum x)^2}$.'], y: R`$m={{m:3}}$, $b={{c:3}}$.`, m: [[({ a, b, e1, e4 }) => ({ m: a + (e4 - e1) / 3, c: b + e1 }), 'Unir el primero con el último no es ajustar: usa todos los puntos.']] },
],
falla: { t: 'datos que cambian solos', x: 'Un análisis toma los primeros 100 puntos, les resta su media para graficarlos y después calcula el promedio de **toda** la señal. El promedio sale distinto al de ayer.', cod: 'ini = v[:100]\nini -= ini.mean()\nplt.plot(ini)\nprint(v.mean())   # ¿?', q: '¿Por qué?', l: ['Error de redondeo', 'ini es una vista: `-=` modificó v', 'mean() es aleatorio', 'plot cambia los datos'], ok: 1, si: 'Usa `ini = v[:100].copy()` o `ini = v[:100] - v[:100].mean()`. Los datos crudos se protegen con `v.flags.writeable = False`.', no: ['Sería del orden de 10⁻¹⁶.', '', 'Es determinista.', 'Solo dibuja.'] },
preg: [
{ q: '¿Por qué vectorizar acelera?', o: ['Usa más memoria', 'El lazo corre en C sobre datos continuos', 'Evita decimales', 'Usa la GPU'], ok: 1, si: 'Se paga una sola vez el costo del intérprete.', no: '¿Quién recorre el arreglo?' },
{ q: 'Para resolver Ax = b conviene…', o: ['np.linalg.inv(A) @ b', 'np.linalg.solve(A, b)', 'dividir b/A', 'probar valores'], ok: 1, si: 'Más rápido y con menos error.', no: 'Invertir es trabajo de más.' },
{ q: 'Los residuos de un ajuste lineal forman una U. Significa que…', o: ['el ajuste es perfecto', 'falta un término en el modelo', 'hay mucho ruido', 'sobran datos'], ok: 1, si: 'El ruido no dibuja figuras.', no: '¿Qué esperarías si el modelo fuera correcto?' },
],
explica: { q: 'Explica por qué mirar los residuos dice más que un coeficiente de ajuste de 0,99.', claves: ['Los residuos son lo que el modelo no explicó.', 'Si parecen ruido sin forma, el modelo capturó lo importante.', 'Si tienen forma, falta algo de física.', 'Un número solo no muestra esa forma.'] },
uso: R`
- **Identificación** de motores y sensores.
- **Prototipos** de control antes de pasarlos a C++.
- **Visión** y aprendizaje automático.
- **Informes** que se regeneran con un comando.`,
ref: [['numpy', 'Array programming with NumPy'], ['chapra', 'Ajuste de curvas y ecuaciones diferenciales']],
};
