const R = String.raw;
export default {
idea: R`
Imagina un río visto desde arriba, con una flecha en cada punto que dice hacia dónde va el agua y qué tan rápido. Eso es un campo vectorial. Puedes hacerle dos preguntas locales: ¿de aquí **sale** agua?, y ¿una hojita aquí **giraría** sobre sí misma?

La primera es la divergencia; la segunda, el rotacional. Con ellas se escriben las leyes del agua, del calor y de la electricidad.`,
teoria: R`
## Integral de línea: trabajo a lo largo de un camino
$$ W=\int_C\mathbf F\cdot d\mathbf r=\int_{t_1}^{t_2}\mathbf F(\mathbf r(t))\cdot\dot{\mathbf r}(t)\,dt $$ # En cada tramo solo cuenta la parte de la fuerza que va a lo largo del camino.
Si el resultado no depende del camino, el campo es **conservativo** y sale de un potencial: $\mathbf F=-\nabla U$. La gravedad lo es; la fricción, no.

## Flujo a través de una superficie
$$ \Phi=\iint_S\mathbf F\cdot\hat{\mathbf n}\,dA $$ # Solo atraviesa la componente perpendicular a la superficie.
Con $\mathbf F$ igual a la velocidad de un fluido, es el caudal en m³/s. Con el campo magnético, es el flujo que mueve un generador.

## Divergencia: cuánto sale de cada punto
Toma un cubito y resta lo que entra de lo que sale por cada par de caras. Al dividir entre su volumen queda:
$$ \nabla\cdot\mathbf F=\frac{\partial F_x}{\partial x}+\frac{\partial F_y}{\partial y}+\frac{\partial F_z}{\partial z} $$ # Caudal neto de salida por unidad de volumen.
En un fluido incompresible es cero en todas partes: lo que entra, sale.

## Rotacional: cuánto gira
Haz lo mismo con la circulación alrededor de un cuadradito y divide entre su área:
$$ (\nabla\times\mathbf F)_z=\frac{\partial F_y}{\partial x}-\frac{\partial F_x}{\partial y} $$ # Una ruedita de paletas colocada ahí giraría con la mitad de esta velocidad angular.
Si es cero en toda una región sin huecos, el campo es conservativo. Un flujo recto puede tener rotacional: si va más rápido arriba que abajo, la ruedita gira.

## Los dos grandes teoremas
Al sumar todos los cubitos, las caras internas se cancelan: lo que sale de uno entra en el vecino. Solo queda el borde.
$$ \oiint_S\mathbf F\cdot\hat{\mathbf n}\,dA=\iiint_V\nabla\cdot\mathbf F\,dV $$ # Teorema de la divergencia (Gauss).
$$ \oint_C\mathbf F\cdot d\mathbf r=\iint_S(\nabla\times\mathbf F)\cdot\hat{\mathbf n}\,dA $$ # Teorema de Stokes. En el plano se llama teorema de Green.
Sirven para cambiar una cuenta difícil por otra fácil. Con ellos las leyes de Maxwell pasan de "lo que ocurre en un borde" a "lo que ocurre en cada punto".

## Leyes de balance
Si $u$ es lo que se guarda por volumen y $\mathbf q$ lo que fluye, conservar significa $\frac{\partial u}{\partial t}+\nabla\cdot\mathbf q=0$. Con la ley de Fourier $\mathbf q=-k\nabla T$ aparece la ecuación del calor. Es la misma plantilla para masa, carga y energía.
!uso Un planímetro o un programa de CAD calcula el área de un contorno con Green: $A=\frac12\oint(x\,dy-y\,dx)$. Solo hace falta recorrer el borde.`,
form: [[R`\nabla\cdot\mathbf F=\frac{\partial F_x}{\partial x}+\frac{\partial F_y}{\partial y}+\frac{\partial F_z}{\partial z}`, 'Divergencia'], [R`(\nabla\times\mathbf F)_z=\frac{\partial F_y}{\partial x}-\frac{\partial F_x}{\partial y}`, 'Rotacional en el plano'], [R`\oint_C\mathbf F\cdot d\mathbf r=\iint_S(\nabla\times\mathbf F)\cdot\hat n\,dA`, 'Teorema de Stokes'], [R`A=\frac12\oint(x\,dy-y\,dx)`, 'Área por el contorno']],
ejemplo: { t: 'El área de una placa a partir de sus vértices', d: { x1: 0, y1: 0, x2: 80, y2: 0, x3: 100, y3: 40, x4: 30, y4: 70 }, c: (d) => { const a = d.x1 * d.y2 - d.x2 * d.y1, b = d.x2 * d.y3 - d.x3 * d.y2, c = d.x3 * d.y4 - d.x4 * d.y3, e = d.x4 * d.y1 - d.x1 * d.y4; return { a, b, c, e, S: a + b + c + e, A: (a + b + c + e) / 2, m: ((a + b + c + e) / 2) * 3 * 2.7e-3 }; }, x: R`
**Datos.** Una placa tiene vértices, en orden antihorario y en mm: $({{x1}};{{y1}})$, $({{x2}};{{y2}})$, $({{x3}};{{y3}})$ y $({{x4}};{{y4}})$. Es de aluminio de 3 mm.
**Incógnita.** Su área y su masa.

**Análisis.** Green con $\mathbf F=\frac12(-y,x)$, cuyo rotacional es 1. En un lado recto, $\int(x\,dy-y\,dx)=x_iy_{i+1}-x_{i+1}y_i$.
$$ A=\frac12\sum_i(x_iy_{i+1}-x_{i+1}y_i) $$ # Conocida como fórmula del agrimensor.
**Sustitución.** Los cuatro términos son {{a}}, {{b}}, {{c}} y {{e}} mm², y suman {{S}} mm².
**Resultado.** $A={{A}}$ mm². Con 3 mm y 2,7 g/cm³, la masa es {{m:1}} g.
**Interpretación.** Si el resultado sale negativo, recorriste el borde en sentido horario. Un programa de corte usa ese signo para distinguir un contorno de un agujero.` },
lab: ['campo', { f: 'corte', x: 0, y: 0.5, r: 1 }, ['En el flujo cortante todo va en línea recta y, aun así, la ruedita gira. Mide su rotacional.', 'Elige la fuente: la divergencia es positiva y el flujo que cruza el círculo crece con su área.', 'En el campo conservativo, comprueba que la circulación da cero para cualquier círculo.']],
ej: [
{ n: 1, g: (r) => ({ a: r.e(1, 6), b: r.e(-5, 5), c: r.e(1, 6), d: r.e(-6, -1) }), x: 'Para $\\mathbf F=({{a}}x+{{b}}y;\\ {{c}}x+({{d}})y)$, halla la divergencia y el rotacional.', p: [['di', 'Divergencia', ''], ['ro', 'Rotacional', '']], piso: { di: 0.01, ro: 0.01 }, s: ({ a, b, c, d }) => ({ di: a + d, ro: c - b }), h: ['Divergencia: $\\partial F_x/\\partial x+\\partial F_y/\\partial y$.', 'Rotacional: $\\partial F_y/\\partial x-\\partial F_x/\\partial y$.'], y: R`Divergencia: {{a}} + ({{d}}) = {{di}}. Rotacional: {{c}} − ({{b}}) = {{ro}}.`, m: [[({ a, b, c, d }) => ({ di: b + c, ro: a - d }), 'Cruzaste las derivadas: en la divergencia cada componente se deriva respecto a su propia variable.']] },
{ n: 2, g: (r) => ({ k: r.e(1, 5), R: r.e(2, 8) }), x: 'En una mesa circular de radio {{R}} m, el viento es $\\mathbf F={{k}}(-y;x)$. Halla la circulación alrededor del borde.', p: [['C', '$\\oint\\mathbf F\\cdot d\\mathbf r$', 'm²/s']], s: ({ k, R }) => ({ C: 2 * k * Math.PI * R * R }), h: ['Usa Stokes: el rotacional es constante.', 'El rotacional de $k(-y,x)$ es $2k$.'], y: R`Rotacional $2k={{k}}\times2$; por el área $\pi R^2$ da {{C:1}} m²/s. Directamente: la velocidad en el borde es $kR$ y el perímetro $2\pi R$; su producto es lo mismo.`, m: [[({ k, R }) => ({ C: k * Math.PI * R * R }), 'El rotacional de $k(-y,x)$ es $2k$, no $k$.']] },
{ n: 3, g: (r) => ({ a: r.e(1, 5), b: r.e(1, 5), x: r.e(1, 4), y: r.e(1, 4) }), x: 'Una fuerza vale $\\mathbf F=({{a}}y;\\ {{a}}x+{{b}}y^2)$ N con posiciones en m. ¿Es conservativa? Halla el trabajo de $(0;0)$ a $({{x}};{{y}})$.', p: [['c', '¿Es conservativa?', '', [['si', 'Sí'], ['no', 'No']]], ['W', 'Trabajo', 'J']], s: ({ a, b, x, y }) => ({ c: 'si', W: a * x * y + (b * y ** 3) / 3 }), h: ['Compara $\\partial F_y/\\partial x$ con $\\partial F_x/\\partial y$.', 'Si es conservativa, elige el camino más cómodo: primero en $x$ y luego en $y$.'], y: R`Las dos derivadas cruzadas valen {{a}}: el rotacional es cero y es conservativa. Por el camino en L: el primer tramo no aporta (en $y=0$, $F_x=0$) y el segundo da $\int_0^{ {{y}} }({{a}}\cdot{{x}}+{{b}}y^2)dy={{W:2}}$ J.`, m: [[({ a, b, x, y }) => ({ W: 2 * a * x * y + (b * y ** 3) / 3 }), 'Contaste dos veces el término $xy$: en el primer tramo del camino $F_x$ es cero.']] },
],
falla: { t: 'una fuerza de repulsión que hace girar al robot para siempre', x: 'Un robot evita obstáculos con un campo de fuerzas inventado: en cada punto se define una flecha que lo empuja de lado alrededor del obstáculo. En las pruebas da vueltas alrededor sin parar, y su velocidad crece.', q: '¿Qué propiedad del campo lo explica?', l: ['Su divergencia es positiva', 'Es conservativo', 'Su rotacional no es cero: en cada vuelta completa recibe energía', 'La fuerza es demasiado pequeña'], ok: 2, si: 'En un campo con circulación distinta de cero, cada vuelta hace trabajo neto. Definir el campo como $-\\nabla U$ de un potencial garantiza que eso no pueda pasar.', no: ['La divergencia describe si las flechas salen; empujaría hacia afuera, no en círculo.', 'Si lo fuera, el trabajo en una vuelta cerrada sería cero.', '', 'Con menos fuerza tardaría más, pero seguiría girando.'] },
preg: [
{ q: 'Un líquido incompresible llena un tubo que se estrecha. ¿Cuánto vale la divergencia de la velocidad dentro?', o: ['Positiva, porque el agua acelera', 'Cero en todas partes', 'Negativa en la parte angosta', 'Depende del caudal'], ok: 1, si: 'Lo que entra en cada cubito sale de él. Acelera a lo largo, pero las líneas se juntan a lo ancho, y ambos efectos se cancelan.', no: 'Divergencia no es aceleración: es salida neta de volumen.' },
{ q: '¿Qué dice que $\\oint\\mathbf F\\cdot d\\mathbf r=0$ para todo camino cerrado?', o: ['Que la fuerza es cero', 'Que el campo tiene un potencial y no regala ni quita energía en una vuelta', 'Que el campo es uniforme', 'Que hay fricción'], ok: 1, si: 'Es la definición de campo conservativo. La gravedad es el ejemplo clásico.', no: 'La fricción es lo contrario: siempre resta energía, sin importar el sentido.' },
{ q: '¿Por qué se cancelan las caras internas en el teorema de la divergencia?', o: ['Porque son muy pequeñas', 'Porque lo que sale de un cubito entra en su vecino', 'Porque el campo es cero adentro', 'Es una aproximación'], ok: 1, si: 'La misma cara tiene normales opuestas vista desde cada lado. El teorema es exacto.', no: 'La cancelación es exacta y ocurre con cualquier campo suave.' },
],
explica: { q: 'Explica qué son la divergencia y el rotacional usando un río con hojas flotando.', claves: ['La divergencia dice si de un punto sale o entra agua: un manantial o un desagüe.', 'El rotacional dice si una hoja giraría sobre sí misma en ese punto.', 'Un flujo recto puede hacer girar la hoja si va más rápido de un lado que del otro.', 'Sumar lo que ocurre dentro de una región equivale a mirar solo su borde.'] },
uso: R`
- **Electromagnetismo:** las leyes de Maxwell son dos divergencias y dos rotacionales.
- **Calor y fluidos:** el balance de energía o masa en cada celda de una simulación.
- **CAD y CNC:** área, centroide e inercia de un perfil se calculan recorriendo su borde.
- **Navegación:** un campo potencial evita que el robot gane energía dando vueltas.`,
ref: [['stewart', 'Cálculo vectorial: Green, Stokes y divergencia'], ['griffiths', 'Repaso de cálculo vectorial']],
};
