import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Una sola neurona artificial traza una línea recta. Aburrido. Pero dobla una hoja de papel con muchas líneas rectas y obtienes una grulla de origami.

Una red neuronal es eso: miles de dobleces simples, uno sobre otro, hasta que la hoja adopta la forma de los datos. Aprender es encontrar **dónde doblar**.`,
teoria: R`
## La neurona y la capa
$$ \mathbf a=\sigma(W\mathbf x+\mathbf b) $$ # W: pesos. σ: función no lineal. Sin σ, mil capas equivalen a una sola matriz.
| Activación | Fórmula | Uso |
|-|-|-|
| ReLU | $\max(0,z)$ | capas ocultas, casi siempre |
| tanh | $(-1,1)$ | control, redes pequeñas |
| Sigmoide | $(0,1)$ | salida de probabilidad |
| Softmax | $e^{z_i}/\sum e^{z_j}$ | varias clases |
**Aproximación universal:** una capa oculta suficientemente ancha aproxima cualquier función continua. No dice cuán ancha, ni que puedas entrenarla.

## Entrenar: retropropagación
Regla de la cadena, de atrás hacia adelante:
$$ \boldsymbol\delta^{L}=\frac{\partial\ell}{\partial\mathbf z^L},\qquad\boldsymbol\delta^{l}=\left(W^{l+1}\right)^T\boldsymbol\delta^{l+1}\odot\sigma'(\mathbf z^l),\qquad\frac{\partial\ell}{\partial W^l}=\boldsymbol\delta^l(\mathbf a^{l-1})^T $$ # Un pase hacia atrás cuesta lo mismo que uno hacia adelante, tenga la red mil o mil millones de pesos.
Descenso por lotes: $W\leftarrow W-\eta\,\nabla W$. **Adam** adapta el paso de cada peso.

## Los problemas de la profundidad
**Gradiente que se desvanece:** multiplicar muchas derivadas menores que 1 (la sigmoide no pasa de 0,25) da cero. Remedios: ReLU, buena inicialización, normalización y **conexiones residuales** $\mathbf x+f(\mathbf x)$.
**Sobreajuste:** más datos, aumentarlos (girar, recortar), decaimiento de pesos, *dropout*, parar a tiempo.

## Arquitecturas
**Convolucional.** Núcleos compartidos: detecta un borde igual en cualquier lugar. Salida: $\lfloor(n+2p-k)/s\rfloor+1$. Pesos: $(k^2c_{ent}+1)c_{sal}$.
**Recurrente** (LSTM): memoria para secuencias.
**Transformer:** cada elemento **atiende** a los demás:
$$ \text{At}(Q,K,V)=\text{softmax}\left(\frac{QK^T}{\sqrt{d}}\right)V $$ # Pregunta, clave, valor. Domina el lenguaje y gran parte de la visión.

## Afinar en vez de empezar de cero
Toma una red entrenada con millones de imágenes, cambia la última capa y ajusta con unos cientos de las tuyas. Casi siempre lo correcto.

## Llevarla al robot
**Cuantizar** a 8 bits: 4 veces menos memoria, 2–4 veces más rápida, pérdida pequeña. **Podar** y **destilar**. En un microcontrolador caben decenas de miles de pesos.

## Cuando no aprende
1. ¿Puede memorizar **10** ejemplos? Si no, hay un error de programa.
2. Mira los datos con tus ojos, ya normalizados.
3. Cambia la tasa de aprendizaje: lo primero, siempre.
4. Compara las curvas de entrenamiento y validación.`,
form: [[R`a=\sigma(Wx+b)`, 'Capa'], [R`\delta^l=(W^{l+1})^T\delta^{l+1}\odot\sigma'`, 'Retropropagación'], [R`\lfloor(n+2p-k)/s\rfloor+1`, 'Tamaño tras convolución'], [R`W\leftarrow W-\eta\nabla W`, 'Descenso']],
ejemplo: { t: 'Retropropagación con dos neuronas', d: { x: 1, w1: 0.6, b1: -0.1, w2: 1.2, b2: 0.2, y: 1.5, e: 0.1, n: 64, k: 3, ci: 3, co: 16 }, c: ({ x, w1, b1, w2, b2, y, e, n, k, ci, co }) => { const z = w1 * x + b1, a = Math.tanh(z), o = w2 * a + b2, l = 0.5 * (o - y) ** 2, d2 = o - y, g2 = d2 * a, d1 = d2 * w2 * (1 - a * a), g1 = d1 * x, v2 = w2 - e * g2, c2 = b2 - e * d2, v1 = w1 - e * g1, c1 = b1 - e * d1, o2 = v2 * Math.tanh(v1 * x + c1) + c2, h = 1e-6, L = (w) => 0.5 * (w2 * Math.tanh(w * x + b1) + b2 - y) ** 2; return { z, a, o, l, d2, g2, s: 1 - a * a, d1, g1, v1, v2, c1, c2, o2, l2: 0.5 * (o2 - y) ** 2, num: (L(w1 + h) - L(w1 - h)) / 2 / h, P: (k * k * ci + 1) * co, N2: (n + 2 - k) / 1 + 1, D: n * n * ci * n * n * co / 1e6, sg: 0.25 ** 10 * 1e6 }; }, x: R`
**Red:** una entrada, una neurona oculta (tanh), una salida lineal. $x={{x}}$, objetivo {{y}}.
**Hacia adelante.**
$z={{w1}}(1)-0{,}1={{z:1}}$; $a=\tanh z={{a:3}}$; $\hat y={{w2}}\,a+{{b2}}={{o:3}}$. Pérdida $\tfrac12(\hat y-y)^2={{l:3}}$.
**Hacia atrás.**
- Salida: $\delta_2=\hat y-y={{d2:3}}$. Gradiente de $w_2$: $\delta_2a={{g2:3}}$.
- Oculta: $\delta_1=\delta_2w_2(1-a^2)={{d2:3}}\times1{,}2\times{{s:3}}={{d1:3}}$. Gradiente de $w_1$: {{g1:3}}.
**¿Está bien?** Moviendo $w_1$ un poquito y midiendo el cambio de la pérdida: {{num:3}}. ✓ Haz esta prueba siempre que programes un gradiente.
**Paso** con η = {{e}}: $w_1={{v1:3}}$, $w_2={{v2:3}}$. Nueva salida {{o2:3}}; pérdida {{l2:3}}.
**Escala.** Una capa convolucional de {{co}} filtros {{k}}×{{k}} sobre una imagen de {{n}}×{{n}}×{{ci}}: {{P}} pesos. Una capa densa con la misma salida: {{D:0}} millones. Compartir pesos lo es todo.
**Por qué ReLU.** Diez sigmoides seguidas multiplican el gradiente por $0{,}25^{10}$: menos de una millonésima.
**Interpretación.** "Aprendizaje profundo" es esta cuenta repetida miles de millones de veces.` },
lab: ['red', { d: 'circulo', c: 1, n: 5, a: 'tanh', lr: 0.05, lo: 16, l2: 0, r: 0.08, N: 160, s: 1 }, ['Con 0 capas ocultas, ¿puede separar el círculo?', 'Sube la tasa a 1,5: ¿qué hace la pérdida?', 'Prueba la espiral con 1 capa y luego con 3.']],
ej: [
{ n: 1, g: (r) => ({ n: r.de([28, 32, 64, 128, 224]), k: r.de([3, 5, 7]), p: r.e(0, 3), s: r.de([1, 2]), a: r.de([1, 3, 16, 32]), b: r.de([8, 16, 32, 64]) }), x: 'Imagen de {{n}}×{{n}} con {{a}} canales; convolución con {{b}} filtros de {{k}}×{{k}}, relleno {{p}} y paso {{s}}. ¿Qué lado tiene la salida? ¿Cuántos parámetros hay?', p: [['m', 'Lado', 'px', 0.001], ['P', 'Parámetros', '', 0.001]], s: ({ n, k, p, s, a, b }) => ({ m: Math.floor((n + 2 * p - k) / s) + 1, P: (k * k * a + 1) * b }), h: ['$\\lfloor(n+2p-k)/s\\rfloor+1$.', '$(k^2c+1)$ por filtro.'], y: R`{{m}} px; {{P}} parámetros.`, m: [[({ k, b }) => ({ P: (k * k + 1) * b }), 'Cada filtro atraviesa **todos** los canales de entrada.']] },
{ n: 2, g: (r) => ({ w: r.e(-20, 20, 2) / 10, b: r.e(-10, 10) / 10, v: r.de([-2, -1.5, -1, 1, 1.5, 2]), x: r.de([-2, -1, 1, 2, 3]), y: r.e(-3, 3) }), x: d => `Red: $\\hat y=${f(d.v, 1)}\\,\\max(0,\\ ${f(d.w, 1)}x+${f(d.b, 1)})$. Para $x=${d.x}$ y objetivo ${d.y}, con pérdida $\\tfrac12(\\hat y-y)^2$: ¿salida?, ¿gradiente respecto al peso interno?`, p: [['o', 'Salida', '', 0.005], ['g1', 'Gradiente', '', 0.005]], piso: { o: 0.01, g1: 0.01 }, s: ({ w, b, v, x, y }) => { const z = w * x + b, o = v * Math.max(0, z); return { o, g1: z > 0 ? (o - y) * v * x : 0 }; }, h: ['La derivada de ReLU es 1 si $z>0$ y 0 si no.'], y: R`{{o:2}}; gradiente {{g1:2}}.`, m: [[({ w, b, v, x, y }) => ({ o: v * (w * x + b), g1: (v * (w * x + b) - y) * v * x }), 'Falta aplicar la ReLU: con $z<0$, la neurona calla y no aprende.']] },
{ n: 3, g: (r) => ({ a: r.e(-20, 30) / 10, b: r.e(-20, 30) / 10, c: r.e(-20, 30) / 10, n: r.e(10, 200, 10), m: r.e(10, 200, 10), o: r.e(2, 10) }), x: d => `a) Las salidas de una red son ${f(d.a, 1)}; ${f(d.b, 1)}; ${f(d.c, 1)}. Con softmax, ¿qué probabilidad tiene la primera clase, y qué pérdida si era la correcta? b) Una red densa ${d.n}–${d.m}–${d.o}: ¿cuántos parámetros tiene y cuántos kB ocupa en 8 bits?`, p: [['p', 'Probabilidad', ''], ['l', 'Pérdida', ''], ['N', 'Parámetros', '', 0.001], ['K', 'Memoria', 'kB']], piso: { p: 0.003, l: 0.01 }, s: ({ a, b, c, n, m, o }) => { const p = Math.exp(a) / (Math.exp(a) + Math.exp(b) + Math.exp(c)), N = (n + 1) * m + (m + 1) * o; return { p, l: -Math.log(p), N, K: N / 1024 }; }, h: ['$e^{z_i}/\\sum e^{z_j}$ y $-\\ln p$.', 'No olvides los sesgos.'], y: R`{{p:3}}; {{l:3}}; {{N}} parámetros, {{K:1}} kB.`, m: [[({ n, m, o }) => ({ N: n * m + m * o, K: (n * m + m * o) / 1024 }), 'Faltan los sesgos: uno por neurona.']] },
],
falla: { t: 'una red cuya pérdida es NaN en el segundo paso', x: 'Se entrena con entradas sin normalizar (rpm de 0 a 6000) y tasa 0,1. La pérdida pasa de 3 a 10⁹ y luego a "nan".', q: '¿Qué se hace primero?', l: ['Más capas', 'Normalizar las entradas y bajar la tasa de aprendizaje', 'Más datos', 'Otra GPU'], ok: 1, si: 'El gradiente es proporcional a la entrada: con 6000, cada paso es gigantesco.', no: ['Empeora.', '', 'Explotaría igual.', 'Haría la misma cuenta.'] },
preg: [
{ q: 'Sin funciones de activación, una red de 50 capas equivale a…', o: ['una de 50', 'una sola capa lineal', 'nada', 'un árbol'], ok: 1, si: 'El producto de matrices es una matriz.', no: 'Multiplica dos capas lineales.' },
{ q: 'La retropropagación es…', o: ['un algoritmo nuevo de búsqueda', 'la regla de la cadena aplicada con orden', 'un tipo de red', 'un sensor'], ok: 1, si: 'Reutiliza los cálculos intermedios.', no: '¿Qué derivadas se multiplican?' },
{ q: 'Con 300 fotos propias conviene…', o: ['entrenar desde cero', 'afinar una red ya entrenada', 'no usar visión', 'duplicar cada foto'], ok: 1, si: 'Ya sabe ver bordes y texturas.', no: '¿Qué puede reutilizarse de una red entrenada?' },
],
explica: { q: 'Explica con el papel doblado qué hace una red neuronal y qué significa entrenarla.', claves: ['Cada neurona hace un doblez simple.', 'Muchos dobleces forman figuras complicadas.', 'Entrenar es mover los dobleces hasta que la figura encaje.', 'Se mueven un poco cada vez, en la dirección que reduce el error.'] },
uso: R`
- **Visión de robots.**
- **Sonido:** detectar fallas por oído.
- **Aproximar modelos lentos** para control.
- **TinyML:** gestos en un microcontrolador.`,
ref: [['goodfellow', 'Redes profundas y retropropagación'], ['bishop', 'Redes neuronales'], ['russell', 'Aprendizaje profundo']],
};
