import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Mete un lápiz en un vaso de agua y parece roto. El lápiz está bien; lo que se dobló fue la luz. Tu cerebro supone que siempre viaja derecho y dibuja el lápiz donde no está.

Una cámara hace lo mismo que tu ojo: usa ese doblez para juntar la luz en una imagen. Entenderlo es entender qué puede ver un robot y qué no.`,
teoria: R`
## Rayos, reflexión y refracción
La luz frena dentro de un material: $v=c/n$. El **índice** $n$ vale 1,00 en aire, 1,33 en agua, 1,5 en vidrio.
$$ n_1\sin\theta_1=n_2\sin\theta_2 $$ # Snell. El frente de onda llega antes por un lado y gira, como un carrito que entra de lado a la arena.
Si va de un medio denso a otro menos denso y llega muy inclinada, no sale: **reflexión total** a partir de $\sin\theta_c=n_2/n_1$. Es lo que guía la luz en una fibra óptica.
Una superficie lisa refleja como espejo (**especular**); una rugosa, en todas direcciones (**difusa**). Un sensor óptico ve bien lo difuso. Un espejo o un vidrio lo engañan.

## La lente delgada
$$ \frac1f=\frac1{d_o}+\frac1{d_i},\qquad m=-\frac{d_i}{d_o} $$ # Por triángulos semejantes: el rayo por el centro no se dobla; el paralelo al eje pasa por el foco.
Un objeto lejano forma su imagen en $d_i\approx f$. Cuanto más cerca está, más atrás se forma la imagen, y por eso hay que enfocar.

## La cámara estenopeica
El modelo más simple de cámara es una caja con un agujero. Un punto en $(X,Y,Z)$ cae en
$$ x=f\,\frac XZ,\qquad y=f\,\frac YZ $$ # Triángulos semejantes. Dividir por Z es lo que hace pequeño lo lejano.
Todos los puntos del mismo rayo caen en el mismo píxel: **una foto no contiene la distancia**. Para recuperarla hace falta otra cámara, otro sensor o conocer el tamaño del objeto.
$$ \text{campo de visión}=2\arctan\frac{w}{2f} $$ # w es el ancho del sensor.

## Exposición y profundidad de campo
El número $N=f/D$ mide la apertura. La luz que entra va con $1/N^2$ y con el tiempo de exposición. Abrir da más luz, pero menos zona nítida; exponer más tiempo da más luz, pero el movimiento sale borroso: $\text{borrón}=\dfrac{f}{Z}\,v\,t$.
!uso Para un robot que se mueve: **obturador global**, exposición corta e iluminación propia. Un obturador rodante lee línea por línea y tuerce lo que se mueve.

## La luz como fotones
Cada fotón lleva $E=hf=\dfrac{1240}{\lambda_{nm}}$ eV. El silicio detecta hasta unos 1100 nm, donde la energía ya no alcanza para liberar un electrón (1,12 eV). Contar fotones tiene un ruido inevitable: con $N$ fotones, $\sqrt N$. Por eso las fotos oscuras tienen grano, y ninguna electrónica lo arregla.

## Límite de difracción
Ninguna lente enfoca en un punto perfecto. El disco más pequeño mide
$$ d\approx2{,}44\,\lambda N $$ # A N = 8 con luz verde: 10,7 µm, más grande que el píxel de muchas cámaras.
Más megapíxeles detrás de una lente pequeña no dan más detalle.`,
form: [[R`n_1\sin\theta_1=n_2\sin\theta_2`, 'Refracción'], [R`\frac1f=\frac1{d_o}+\frac1{d_i}`, 'Lente delgada'], [R`x=fX/Z`, 'Proyección'], [R`2\arctan(w/2f)`, 'Campo de visión']],
ejemplo: { t: 'Elegir la lente para inspeccionar piezas en una banda', d: { W: 200, Z: 500, w: 6.4, px: 1280, v: 0.5 }, c: ({ W, Z, w, px, v }) => { const m = w / W, fo = (Z * m) / (1 + m), g = W / px; return { m, f: fo, f6: 12, W2: (w * (Z - 12)) / 12, g, g2: (w * (Z - 12)) / 12 / px, t: ((w * (Z - 12)) / 12 / px / (v * 1000)) * 1e6, fov: 2 * Math.atan(w / 24) * 57.29578, mn: 3 * ((w * (Z - 12)) / 12 / px) }; }, x: R`
**Datos.** Hay que ver {{W}} mm de ancho desde {{Z}} mm. Sensor de {{w}} mm de ancho con {{px}} píxeles. La banda va a {{v}} m/s.
**Incógnitas.** Distancia focal, resolución y exposición máxima.

**Focal.** El aumento necesario es $m=\dfrac{ {{w}} }{ {{W}} }={{m:3}}$. De la ecuación de la lente, $f=\dfrac{Z\,m}{1+m}={{f:1}}$ mm.
**Elección.** Las lentes comerciales vienen en 8, 12, 16 mm. Con {{f6}} mm el ancho visible es $\dfrac{w(Z-f)}{f}={{W2:0}}$ mm: sobra un poco, justo lo que conviene para tolerar piezas descentradas. Campo de visión: {{fov:0}}°.
**Resolución.** {{g2:3}} mm por píxel. Un defecto necesita al menos 3 píxeles para reconocerse: el menor detectable mide {{mn:2}} mm.
**Exposición.** Para que el movimiento no pase de 1 píxel: $t\le\dfrac{ {{g2:3}} }{ {{v}}\times1000 }={{t:0}}$ µs.
**Interpretación.** Con tan poco tiempo la luz ambiente no alcanza. Hace falta un flash LED sincronizado, que además vuelve el sistema independiente del sol y de las lámparas del taller.` },
lab: ['lente', { m: 'len', f: 50, o: 120, h: 30 }, ['Aleja el objeto: la imagen se acerca al plano focal.', 'Mete el objeto dentro de la distancia focal. La imagen deja de poder proyectarse: así funciona una lupa.', 'Cambia al modo Snell con n₁ mayor que n₂ y sube el ángulo hasta la reflexión total.']],
ej: [
{ n: 1, g: (r) => ({ f: r.e(20, 80, 5), k: r.e(2, 8, 0.5), h: r.e(10, 60, 10) }), x: d => `Un objeto de ${d.h} mm está a ${f(d.f * d.k)} mm de una lente de ${d.f} mm. ¿Dónde se forma la imagen y de qué tamaño (en valor absoluto)?`, p: [['i', '$d_i$', 'mm'], ['m', 'Tamaño', 'mm']], s: ({ f, k, h }) => ({ i: (f * k) / (k - 1), m: h / (k - 1) }), h: ['$1/d_i=1/f-1/d_o$.', 'Tamaño $=h\\,d_i/d_o$.'], y: R`$d_i=\frac{f\,d_o}{d_o-f}={{i:1}}$ mm. Tamaño: {{m:2}} mm, invertida.`, m: [[({ f, k }) => ({ i: (f * k) / (k + 1) }), 'Es $1/f-1/d_o$: se resta.']] },
{ n: 2, g: (r) => ({ a: r.e(20, 60, 5), n: r.de([1.33, 1.49, 1.52]), t: r.e(5, 30, 5) }), x: d => `Un láser entra a ${d.a}° (respecto a la normal) en una ventana de ${d.t} mm con índice ${f(d.n)}. ¿Con qué ángulo viaja por dentro y cuánto se desplaza de costado al salir? ¿Cuál es el ángulo crítico para salir de ese material al aire?`, p: [['b', '$\\theta_2$', '°'], ['s', 'Desplazamiento', 'mm'], ['c', '$\\theta_c$', '°']], s: ({ a, n, t }) => { const A = a / 57.29578, B = Math.asin(Math.sin(A) / n); return { b: B * 57.29578, s: (t * Math.sin(A - B)) / Math.cos(B), c: Math.asin(1 / n) * 57.29578 }; }, h: ['$\\sin\\theta_2=\\sin\\theta_1/n$.', 'Dentro recorre $t/\\cos\\theta_2$ y se separa con $\\sin(\\theta_1-\\theta_2)$.'], y: R`$\theta_2={{b:2}}$°. Se desplaza $\frac{t\sin(\theta_1-\theta_2)}{\cos\theta_2}={{s:2}}$ mm y sale paralelo. $\theta_c=\arcsin(1/n)={{c:1}}$°.`, m: [[({ a, n }) => ({ b: a / n }), 'Se dividen los senos, no los ángulos.']] },
{ n: 3, g: (r) => ({ f: r.de([4, 6, 8, 12]), p: r.e(2, 5, 0.5), H: r.e(0.2, 2, 0.1), px: r.e(40, 300, 20), v: r.e(1, 8), t: r.e(2, 20, 2) }), x: d => `Una cámara de ${d.f} mm con píxeles de ${f(d.p)} µm ve un objeto cuya altura conocida es ${f(d.H)} m y ocupa ${d.px} píxeles. ¿A qué distancia está? Si cruza de lado a ${d.v} m/s con exposición de ${d.t} ms, ¿cuántos píxeles se emborrona?`, p: [['Z', '$Z$', 'm'], ['b', 'Borrón', 'px']], s: ({ f, p, H, px, v, t }) => { const F = (f * 1000) / p, Z = (F * H) / px; return { Z, b: ((v * t) / 1000) * (F / Z), F }; }, h: ['La focal en píxeles es $f/p$.', '$px=F\\,H/Z$ y el borrón usa la misma escala.'], y: R`$F=f/p={{F:0}}$ px. $Z=FH/px={{Z:2}}$ m. En la exposición avanza $vt$, que son {{b:1}} píxeles.`, m: [[(d, s) => ({ b: s.F * ((d.v * d.t) / 1000) }), 'Falta dividir por la distancia: lo lejano se mueve menos en la imagen.']] },
],
falla: { t: 'un robot que atraviesa puertas de vidrio', x: 'Un robot aspiradora con LiDAR evita muebles sin problema, pero choca con las puertas de vidrio limpias y a veces "ve" una habitación que no existe detrás de un espejo.', q: '¿Por qué?', l: ['El LiDAR tiene poca potencia', 'El vidrio deja pasar el rayo y el espejo lo refleja sin devolverlo difuso al sensor', 'El vidrio está muy frío', 'El robot va demasiado rápido'], ok: 1, si: 'El sensor supone que la luz rebota en todas direcciones desde la primera superficie. Se combina con ultrasonido, que sí rebota en vidrio, y con un parachoques.', no: ['Más potencia no hace opaco al vidrio.', '', 'La temperatura no cambia su transparencia.', 'Ni despacio lo vería.'] },
preg: [
{ q: 'Una sola foto de un cubo de tamaño desconocido, ¿permite saber a qué distancia está?', o: ['Sí, con suficiente resolución', 'Sí, si la cámara está calibrada', 'No: un cubo grande y lejano da la misma imagen que uno pequeño y cercano', 'Solo con luz infrarroja'], ok: 2, si: 'Se pierde la escala al dividir por $Z$. Calibrar da la dirección del rayo, no la profundidad.', no: 'En $x=fX/Z$ puedes multiplicar $X$ y $Z$ por lo mismo y nada cambia.' },
{ q: '¿Por qué una foto con poca luz tiene grano?', o: ['Por suciedad en la lente', 'Porque llegan pocos fotones y su cantidad fluctúa como la raíz del número', 'Porque la lente se desenfoca', 'Por la compresión'], ok: 1, si: 'Con 100 fotones la variación es 10 %; con 10 000, 1 %.', no: 'Es un límite físico: la luz llega en granos.' },
{ q: 'Tu cámara ve borroso lo que se mueve. ¿Qué cambio lo corrige?', o: ['Más megapíxeles', 'Menos tiempo de exposición y más iluminación', 'Una lente con más zoom', 'Bajar la temperatura del sensor'], ok: 1, si: 'La exposición corta congela el movimiento y la luz extra compensa.', no: 'Más resolución o más zoom hacen que el mismo movimiento abarque más píxeles.' },
],
explica: { q: 'Explica por qué lo que está lejos se ve pequeño y por qué con una sola foto no se puede saber la distancia.', claves: ['Cada punto llega a la cámara por una línea recta que pasa por el centro de la lente.', 'Al alejarse, las líneas de sus bordes se cierran.', 'Todo lo que está sobre la misma línea cae en el mismo lugar de la imagen.', 'Hace falta un segundo punto de vista, o conocer el tamaño real.'] },
uso: R`
- **Visión de robots:** la focal en píxeles es el número que relaciona imagen y mundo.
- **Encoders y barreras ópticas:** emisor, receptor y una superficie que interrumpe la luz.
- **Fibra óptica:** datos inmunes al ruido eléctrico.
- **LiDAR y profundidad:** fallan con vidrio, espejos y negro mate.`,
ref: [['hecht', 'Óptica geométrica, lentes y difracción'], ['szeliski', 'Formación de la imagen']],
};
