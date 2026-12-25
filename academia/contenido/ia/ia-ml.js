import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Nadie te enseñó la regla exacta para saber si un mango está maduro. Viste cientos, apretaste, oliste, te equivocaste, y ahora **lo sabes**. Aprendiste de ejemplos.

El aprendizaje automático hace eso con números. Y tiene el mismo peligro que un estudiante: memorizar las respuestas del cuaderno y fracasar en el examen.`,
teoria: R`
## Tres formas de aprender
|**Supervisado**|ejemplos con respuesta: clasificar, predecir un valor|
|**No supervisado**|solo datos: agrupar, reducir dimensiones|
|**Por refuerzo**|probar y recibir premios|

## La receta supervisada
1. Datos $(\mathbf x_i,y_i)$. 2. Modelo $\hat y=f(\mathbf x;\boldsymbol\theta)$. 3. Pérdida. 4. Minimizar. 5. **Medir en datos que nunca vio.**
$$ \min_{\boldsymbol\theta}\frac1N\sum_i\ell(f(\mathbf x_i;\boldsymbol\theta),y_i)+\lambda\lVert\boldsymbol\theta\rVert^2 $$ # El segundo término castiga soluciones extravagantes: regularización.

## Modelos que debes conocer
**Lineal.** Referencia obligada. **Logística** para clasificar:
$$ p=\frac{1}{1+e^{-(\mathbf w^T\mathbf x+b)}},\qquad\ell=-[y\ln p+(1-y)\ln(1-p)] $$ # Entropía cruzada: castiga muchísimo estar seguro y equivocado.
**Vecinos más cercanos (k-NN).** Vota el vecindario. Exige **escalar** las variables.
**Árboles.** Preguntas encadenadas; explicables. En conjunto (bosques, gradient boosting) son lo mejor para tablas de datos.
**k-medias.** Agrupa: asigna al centro más cercano, recalcula, repite.
**PCA.** Direcciones de mayor varianza: los vectores propios de la covarianza.

## Sesgo y varianza
$$ \text{Error}=\text{sesgo}^2+\text{varianza}+\text{ruido} $$
|Error alto en entrenamiento **y** en prueba|modelo pobre: más capacidad o mejores variables|
|Bajo en entrenamiento, alto en prueba|**sobreajuste**: más datos, menos modelo, regularizar|

## Dividir los datos
Entrenamiento (70 %), validación (15 %, para elegir), prueba (15 %, **una sola vez**, al final). Con pocos datos, validación cruzada de $k$ partes.
!ojo **Fuga de información:** normalizar usando todos los datos, repetir la misma máquina en entrenamiento y prueba, o incluir una variable que solo existe después de la falla. El resultado parece milagroso y no sirve.

## Medir de verdad
Matriz de confusión, precisión, exhaustividad, F1. Con 1 % de fallas, un modelo que dice "nunca falla" acierta 99 %: la **exactitud engaña** con clases desbalanceadas.

## Lo que más pesa
No es el algoritmo: son los datos. Etiquetas correctas, variedad, y **variables bien pensadas**: el valor RMS de la vibración en la banda del rodamiento dice más que mil muestras crudas.
:::python
from sklearn.model_selection import GroupKFold, cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
m = make_pipeline(StandardScaler(), LogisticRegression())
print(cross_val_score(m, X, y, groups=maquina, cv=GroupKFold(5), scoring="f1"))
:::
Los **grupos** evitan que una misma máquina esté en los dos lados.`,
form: [[R`p=1/(1+e^{-(w^Tx+b)})`, 'Regresión logística'], [R`\ell=-[y\ln p+(1-y)\ln(1-p)]`, 'Entropía cruzada'], [R`w\leftarrow w-\eta(p-y)x`, 'Paso de aprendizaje'], [R`F1=2PR/(P+R)`, 'Medida con clases raras']],
ejemplo: { t: 'Un paso de aprendizaje, a mano', d: { x1: 2, x2: -1, y: 1, w1: 0.5, w2: 1, b: -1, e: 0.5, N: 1000, f: 20, a: 12, fp: 8 }, c: ({ x1, x2, y, w1, w2, b, e, N, f, a, fp }) => { const z = w1 * x1 + w2 * x2 + b, p = 1 / (1 + Math.exp(-z)), g = p - y, u1 = w1 - e * g * x1, u2 = w2 - e * g * x2, c = b - e * g, z2 = u1 * x1 + u2 * x2 + c, p2 = 1 / (1 + Math.exp(-z2)), P = a / (a + fp), R = a / f; return { z, p, l: -Math.log(p), g, g1: g * x1, g2: g * x2, u1, u2, c, z2, p2, l2: -Math.log(p2), ex0: (100 * (N - f)) / N, ex: (100 * (N - f - fp + a)) / N, P: 100 * P, R: 100 * R, F: (200 * P * R) / (P + R) }; }, x: R`
**Un ejemplo:** $\mathbf x=({{x1}},\ {{x2}})$, etiqueta {{y}}. Pesos iniciales $(0{,}5;\ 1)$, sesgo {{b}}.
**Predicción.** $z=0{,}5(2)+1(-1)-1={{z:1}}$; $p=1/(1+e^{1})={{p:3}}$. Pérdida: $-\ln p={{l:3}}$.
**Gradiente.** Para la logística es asombrosamente limpio: $\partial\ell/\partial\mathbf w=(p-y)\mathbf x$.
$p-y={{g:3}}$ → gradiente $({{g1:3}},\ {{g2:3}})$.
**Paso** con $\eta={{e}}$: $\mathbf w=({{u1:3}},\ {{u2:3}})$, $b={{c:3}}$.
**Otra vez:** $z={{z2:3}}$, $p={{p2:3}}$, pérdida {{l2:3}}. **Aprendió:** de 27 % a 77 % de confianza en la respuesta correcta, con una sola cuenta.
**Medir un detector de fallas.** {{N}} motores, {{f}} con falla. El modelo halla {{a}} y da {{fp}} falsas alarmas.
- Exactitud: {{ex:1}} %. ¡Pero decir siempre "sano" da {{ex0:0}} %!
- Precisión {{P:0}} %, exhaustividad {{R:0}} %, F1 = {{F:0}} %.
**Interpretación.** El aprendizaje es una regla de corrección proporcional al error. Lo difícil no es esa regla: es elegir qué medir.` },
lab: ['ml', { m: 'knn', d: 'circulo', n: 100, r: 0.15, k: 5, u: 0.5, s: 3 }, ['Con k = 1, compara el acierto en entrenamiento y en prueba.', 'Sube k hasta que el modelo se vuelva demasiado simple.', 'Mueve el umbral u: ¿cómo cambian precisión y exhaustividad?']],
ej: [
{ n: 1, g: (r) => ({ a: r.e(20, 80), b: r.e(1, 30), c: r.e(1, 30), d: r.e(200, 900, 10) }), x: 'Matriz de confusión: {{a}} verdaderos positivos, {{b}} falsos positivos, {{c}} falsos negativos, {{d}} verdaderos negativos. ¿Exactitud, precisión y exhaustividad?', p: [['E', 'Exactitud', '%'], ['P', 'Precisión', '%'], ['R', 'Exhaustividad', '%']], s: ({ a, b, c, d }) => ({ E: (100 * (a + d)) / (a + b + c + d), P: (100 * a) / (a + b), R: (100 * a) / (a + c) }), h: ['Precisión: de los que avisó. Exhaustividad: de los que había.'], y: R`{{E:1}} %, {{P:1}} %, {{R:1}} %.`, m: [[({ a, b, c, d }) => ({ E: (100 * a) / (a + b + c + d) }), 'Los negativos bien clasificados también son aciertos.']] },
{ n: 2, g: (r) => ({ a: r.e(-12, 12) / 10, b: r.e(-12, 12) / 10, c: r.e(-5, 5) / 10, x: r.de([-2, -1, 1, 2]), z: r.de([-2, -1, 1, 2]), y: r.de([0, 1]) }), x: d => `Regresión logística con $w=(${f(d.a, 1)};\\ ${f(d.b, 1)})$ y $b=${f(d.c, 1)}$. Para $x=(${d.x};\\ ${d.z})$ con etiqueta ${d.y}: ¿probabilidad?, ¿pérdida?, ¿gradiente respecto a $w_1$?`, p: [['p', 'Probabilidad', ''], ['l', 'Pérdida', '', 0.03], ['g1', 'Gradiente', '', 0.03]], piso: { p: 0.0015, l: 0.0015, g1: 0.0015 }, s: ({ a, b, c, x, z, y }) => { const p = 1 / (1 + Math.exp(-(a * x + b * z + c))); return { p, l: -Math.log(y ? p : 1 - p), g1: (p - y) * x }; }, h: ['$z=w^Tx+b$; $p=1/(1+e^{-z})$.', 'Gradiente: $(p-y)x_1$.'], y: R`{{p:3}}; {{l:3}}; {{g1:3}}.`, m: [[({ a, b, c, x, z, y }) => { const p = 1 / (1 + Math.exp(a * x + b * z + c)); return { p, l: -Math.log(y ? p : 1 - p), g1: (p - y) * x }; }, 'El signo del exponente está invertido.']] },
{ n: 3, g: (r) => ({ a: r.e(1, 30), b: r.e(1, 30), c: r.e(31, 60), d: r.e(31, 60), e: r.e(61, 99), m: r.e(5, 20), n: r.e(1, 9) }), x: 'a) k-medias en una recta con datos {{a}}, {{b}}, {{c}}, {{d}}, {{e}} y centros iniciales 20 y 70. ¿Dónde quedan los centros tras **una** iteración? b) Un modelo tiene {{n}} % de error en entrenamiento y {{m}} puntos más en prueba: ¿sobreajuste o falta de capacidad?', p: [['p', 'Centro 1', '', 0.005], ['q', 'Centro 2', '', 0.005], ['s2', 'Diagnóstico', '', [['s', 'Sobreajuste'], ['c', 'Falta capacidad']]]], s: ({ a, b, c, d, e }) => { const A = [], B = []; [a, b, c, d, e].forEach((v) => (Math.abs(v - 20) <= Math.abs(v - 70) ? A : B).push(v)); const m = (v) => v.reduce((x, y) => x + y, 0) / v.length; return { p: m(A), q: m(B), s2: 's' }; }, h: ['La frontera está en 45.', 'Cada centro, a la media de los suyos.'], y: R`{{p:2}} y {{q:2}}.`, m: [[({ a, b, c, d, e }) => ({ p: (a + b) / 2, q: (c + d + e) / 3 }), 'Asigna cada dato al centro **más cercano**: la frontera está en 45.']] },
],
falla: { t: 'un modelo con 99,8 % que nadie puede usar', x: 'Un modelo predice qué motores fallarán con 99,8 % de acierto. Una de sus variables es "número de repuestos pedidos este mes". En producción no acierta nada.', q: '¿Qué pasó?', l: ['Pocos datos', 'Fuga: los repuestos se piden después de detectar la falla', 'Mal algoritmo', 'Falta GPU'], ok: 1, si: 'Usaba la consecuencia para "predecir" la causa. Pregunta siempre: ¿este dato existía **antes**?', no: ['No explica un acierto tan alto.', '', 'Cualquiera haría lo mismo.', 'No.'] },
preg: [
{ q: 'Error 1 % en entrenamiento y 25 % en prueba indica…', o: ['modelo pobre', 'sobreajuste', 'datos perfectos', 'todo bien'], ok: 1, si: 'Memorizó.', no: '¿Qué hace un estudiante que memorizó el cuaderno?' },
{ q: 'El conjunto de prueba se usa…', o: ['para elegir hiperparámetros', 'una vez, al final', 'para entrenar más', 'nunca'], ok: 1, si: 'Cada vez que decides mirándolo, deja de ser prueba.', no: '¿Para qué está validación?' },
{ q: 'k-NN exige escalar las variables porque…', o: ['es lento', 'usa distancias: la de números grandes mandaría', 'usa logaritmos', 'no lo exige'], ok: 1, si: 'Rpm en miles contra temperatura en decenas.', no: '¿Cómo mide "cercano"?' },
],
explica: { q: 'Explica con el mango y el examen la diferencia entre aprender y memorizar.', claves: ['Se aprende de muchos ejemplos con respuesta.', 'Memorizar acierta solo en los ya vistos.', 'Aprender acierta en mangos nuevos.', 'Por eso se guarda una parte de los ejemplos para examinar.'] },
uso: R`
- **Predecir fallas** por vibración o corriente.
- **Clasificar gestos** con una IMU.
- **Calibrar sensores no lineales.**
- **Calidad:** qué parámetros causan defectos.`,
ref: [['bishop', 'Modelos lineales y selección de modelos'], ['russell', 'Aprendizaje a partir de ejemplos'], ['goodfellow', 'Fundamentos de aprendizaje automático']],
};
