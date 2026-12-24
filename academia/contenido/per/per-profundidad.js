import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Pon un dedo frente a tu nariz y mira con un ojo, luego con el otro. El dedo **salta**. Aléjalo: salta menos. Tu cerebro usa ese salto para saber la distancia, sin que te enteres.

Una cámara estéreo hace la misma cuenta, y tiene el mismo límite que tú: a diez metros, el salto es tan pequeño que ya no dice nada.`,
teoria: R`
## Estéreo
Dos cámaras paralelas separadas una **línea base** $B$. El mismo punto aparece corrido $d$ pixeles (**disparidad**):
$$ Z=\frac{f\,B}{d} $$ # Triángulos semejantes. f en pixeles.
Derivando sale lo más importante:
$$ \delta Z=\frac{Z^2}{f\,B}\,\delta d $$ # El error crece con el **cuadrado** de la distancia. Al doble de lejos, cuatro veces peor.
Duplicar $B$ reduce el error a la mitad, pero aumenta la distancia mínima: $Z_{min}=fB/d_{max}$.

## Encontrar la pareja
1. **Rectificar:** se deforman las imágenes para que las parejas queden en la misma fila.
2. Para cada pixel, comparar ventanas a lo largo de la fila (suma de diferencias, censo).
3. Elegir la mejor, exigir suavidad (SGM) y afinar a fracción de pixel.
4. Comprobar izquierda–derecha: si no coincide al revés, se descarta.
**Falla** en paredes lisas, texturas repetidas, brillos y zonas que solo una cámara ve.

## Otras formas de medir profundidad
| Tecnología | Cómo | Alcance | Problema |
|-|-|-|-|
| Estéreo pasivo | dos imágenes | 0,3–20 m | sin textura no ve |
| Estéreo activo | más un patrón infrarrojo | 0,2–6 m | sol directo |
| Luz estructurada | deforma un patrón conocido | 0,3–3 m | sol; movimiento |
| Tiempo de vuelo | fase de luz modulada | 0,2–8 m | rebotes múltiples |
$$ Z=\frac{c}{4\pi f_m}\,\varphi,\qquad Z_{amb}=\frac{c}{2f_m} $$ # Tiempo de vuelo continuo: más frecuencia es más precisión y menos alcance sin ambigüedad.
Todas se equivocan con vidrio, espejos, agua, negro mate y bordes ("pixeles voladores").

**Cómo elegir:** escribe primero la distancia mínima y máxima, el error admisible **a la distancia máxima** y si habrá sol. Con eso suele quedar una sola fila de la tabla. Para manipular cerca, un sensor activo; para moverse al aire libre, estéreo pasivo de base larga o LiDAR.

## De la profundidad a los puntos
$$ \mathbf P=Z\,K^{-1}[u,v,1]^T $$ # Cada pixel, un punto 3D: nube de puntos.
!ojo Muchos sensores entregan $Z$ (sobre el eje), no la distancia al punto. Confundirlos curva las paredes.

## Trabajar con la nube
1. **Reducir** con una rejilla de vóxeles.
2. **Quitar** puntos aislados.
3. **Extraer planos** con RANSAC: el más grande suele ser la mesa o el suelo.
4. **Agrupar** lo que queda sobre la mesa.
5. **Alinear** con un modelo por ICP: emparejar cada punto con el más cercano, mover, repetir. Necesita empezar cerca.
**Normal** de una superficie: vector propio del **menor** valor propio de la covarianza del vecindario.`,
form: [[R`Z=fB/d`, 'Estéreo'], [R`\delta Z=\dfrac{Z^2}{fB}\delta d`, 'Su error'], [R`Z_{min}=fB/d_{max}`, 'Distancia mínima'], [R`Z_{amb}=c/2f_m`, 'Ambigüedad de tiempo de vuelo']],
ejemplo: { t: 'Elegir la línea base para dos tareas', d: { f: 640, B1: 50, B2: 150, dd: 0.15, dm: 128, fm: 20 }, c: ({ f, B1, B2, dd, dm, fm }) => { const e = (Z, B) => ((Z * 1000) ** 2 * dd) / f / B; return { a05: e(0.5, B1), a2: e(2, B1), a6: e(6, B1) / 10, b05: e(0.5, B2), b2: e(2, B2), b6: e(6, B2) / 10, z1: (f * B1) / dm, z2: (f * B2) / dm, d6: (f * B1) / 6000, d6b: (f * B2) / 6000, za: 299.79 / 2 / fm, u: ((900 - 640) / f) * 2, r: Math.hypot(2, ((900 - 640) / f) * 2) }; }, x: R`
**Datos.** $f={{f}}$ px, error de emparejamiento {{dd}} px, búsqueda de hasta {{dm}} px.
**Error según la distancia:**
| Z | B = {{B1}} mm | B = {{B2}} mm |
|-|-|-|
| 0,5 m | {{a05:1}} mm | {{b05:1}} mm |
| 2 m | {{a2:0}} mm | {{b2:0}} mm |
| 6 m | {{a6:0}} cm | {{b6:0}} cm |
**Distancia mínima:** {{z1:0}} mm con la corta, {{z2:0}} mm con la larga.
**Decisión.** En la muñeca de un brazo (0,3–1 m): base de {{B1}} mm. En un robot de almacén (1–6 m): {{B2}} mm.
**A 6 m** la disparidad es {{d6:1}} o {{d6b:0}} pixeles: con la corta, un pixel de error lo cambia todo.
**De pixel a punto.** Un pixel en $u=900$ con $Z=2$ m: $X=\dfrac{900-640}{640}\,2={{u:2}}$ m. La distancia **en línea recta** es {{r:2}} m, no 2.
**Alternativa.** Tiempo de vuelo a {{fm}} MHz: sin ambigüedad hasta {{za:1}} m y error casi constante, unos milímetros. Mejor lejos, peor al sol.
**Interpretación.** El cuadrado de la distancia manda. Ningún programa compensa una línea base mal elegida.` },
lab: ['estereo', { B: 100, f: 700, Z: 3, X: 0.3, e: 0.5, dm: 128 }, ['Duplica Z y observa el error: ¿se duplica?', 'Acerca el punto hasta que se pierda: ¿qué límite es?', 'Duplica la base y repite las dos pruebas.']],
ej: [
{ n: 1, g: (r) => ({ f: r.e(400, 1200, 50), B: r.e(40, 200, 10), d: r.e(5, 120) }), x: 'Estéreo con $f={{f}}$ px y base de {{B}} mm. Un punto tiene {{d}} px de disparidad. ¿A qué distancia está? ¿Qué disparidad tendría al doble de distancia?', p: [['Z', '$Z$', 'm'], ['e', 'Disparidad', 'px']], s: ({ f, B, d }) => ({ Z: (f * B) / d / 1000, e: d / 2 }), h: ['$Z=fB/d$.'], y: R`{{Z:3}} m; {{e:1}} px.`, m: [[({ f, B, d }) => ({ Z: (f * d) / B / 1000 }), 'La disparidad va en el denominador: cerca, salta más.']] },
{ n: 2, g: (r) => ({ f: r.e(400, 1200, 50), B: r.e(40, 200, 10), e: r.e(5, 50, 5) / 100, Z: r.e(5, 60, 5) / 10, m: r.de([64, 96, 128, 192]) }), x: d => `Con $f=${d.f}$ px, base ${d.B} mm y error de ${f(d.e, 2)} px, ¿qué error de distancia hay a ${f(d.Z, 1)} m? ¿Cuál es la distancia mínima si se buscan ${d.m} px?`, p: [['d2', 'Error', 'mm'], ['z', 'Mínima', 'mm']], s: ({ f, B, e, Z, m }) => ({ d2: ((Z * 1000) ** 2 * e) / f / B, z: (f * B) / m }), h: ['$Z^2\\delta d/(fB)$ en mm.'], y: R`{{d2:1}} mm; {{z:0}} mm.`, m: [[({ f, B, e, Z }) => ({ d2: (Z * 1000 * e) / f }), 'El error depende de $Z^2$ y de la base.']] },
{ n: 3, g: (r) => ({ f: r.e(500, 900, 50), u: r.e(0, 1280, 40), v: r.e(0, 720, 40), Z: r.e(5, 40, 5) / 10, m: r.de([10, 20, 60, 80, 100]) }), x: d => `Una cámara de profundidad ($f=${d.f}$ px, centro (640, 360)) da $Z=${f(d.Z, 1)}$ m en el pixel (${d.u}, ${d.v}). ¿Coordenadas $X$, $Y$ y distancia en línea recta? Si es de tiempo de vuelo a ${d.m} MHz, ¿hasta dónde mide sin ambigüedad?`, p: [['X', '$X$', 'm'], ['Y', '$Y$', 'm'], ['R', 'Distancia', 'm'], ['A', 'Ambigüedad', 'm']], piso: { X: 0.005, Y: 0.005 }, s: ({ f: F, u, v, Z, m }) => { const X = ((u - 640) * Z) / F, Y = ((v - 360) * Z) / F; return { X, Y, R: Math.hypot(X, Y, Z), A: 299.79 / 2 / m }; }, h: ['$\\mathbf P=ZK^{-1}[u,v,1]^T$.', '$c/2f_m$.'], y: R`({{X:3}}, {{Y:3}}) m; {{R:3}} m; {{A:2}} m.`, m: [[({ m }) => ({ A: 299.79 / m }), 'La luz va **y vuelve**: divide entre 2.']] },
],
falla: { t: 'un robot que choca con una puerta de vidrio', x: 'Un robot con cámara de profundidad evita sillas y personas, pero avanza de frente contra una puerta de vidrio. En el mapa, la puerta aparece como espacio libre.', q: '¿Qué solución es razonable?', l: ['Más resolución', 'Agregar un sensor de otro principio (ultrasonido, parachoques) y tratar "sin dato" como desconocido, no como libre', 'Pintar el robot', 'Ir más rápido'], ok: 1, si: 'El vidrio deja pasar la luz. "No veo nada" y "no hay nada" son cosas distintas.', no: ['Vería el vidrio igual de invisible.', '', 'No.', 'Peor.'] },
preg: [
{ q: 'Si la distancia se duplica, el error de un estéreo…', o: ['se duplica', 'se cuadruplica', 'no cambia', 'baja'], ok: 1, si: 'Va con Z².', no: 'Deriva Z = fB/d.' },
{ q: 'Un estéreo pasivo frente a una pared blanca lisa…', o: ['mide perfecto', 'no encuentra parejas', 'da distancia cero', 'se quema'], ok: 1, si: 'Todas las ventanas son iguales. Por eso se proyecta un patrón.', no: '¿Qué compararías?' },
{ q: 'ICP suele fallar cuando…', o: ['hay muchos puntos', 'se empieza lejos de la solución', 'los datos son 3D', 'hay color'], ok: 1, si: 'Empareja mal desde el principio y cae en un mínimo local.', no: '¿Cómo elige las parejas?' },
],
explica: { q: 'Explica con el dedo y los dos ojos cómo se mide distancia, y por qué falla de lejos.', claves: ['Cada ojo lo ve en un lugar distinto.', 'Cerca salta mucho; lejos, casi nada.', 'Con el salto y la separación de los ojos sale la distancia.', 'De lejos, un error diminuto en el salto es un error enorme en distancia.'] },
uso: R`
- **Vaciar cajas** (bin picking).
- **Navegación en interiores.**
- **Escaneo 3D** para tus diseños.
- **Volumen de paquetes.**`,
ref: [['szeliski', 'Correspondencia estéreo'], ['hartley', 'Triangulación'], ['siegwart', 'Sensores de distancia']],
};
