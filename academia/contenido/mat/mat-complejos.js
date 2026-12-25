const R = String.raw;
export default {
idea: R`
¿Qué operación, hecha dos veces, da la vuelta completa al sentido? Girar 90°. Dos giros de 90° son media vuelta, y media vuelta es multiplicar por −1. Así que el número $i$, que cumple $i^2=-1$, no es "imaginario": **es un giro de 90°**.

Un número complejo guarda en un solo paquete un tamaño y un ángulo. Por eso describe tan bien todo lo que gira u oscila.`,
teoria: R`
## Un plano de números
$$ z=a+bi=r(\cos\theta+i\sin\theta),\qquad r=|z|=\sqrt{a^2+b^2},\quad\theta=\operatorname{atan2}(b, a) $$ # La parte real va en horizontal y la imaginaria en vertical.
Se suma como vectores, componente a componente. En ingeniería eléctrica se escribe $j$ en vez de $i$, para no confundirlo con la corriente.

## Multiplicar es girar y escalar
Al desarrollar el producto con $i^2=-1$ y usar las fórmulas de suma de ángulos queda:
$$ z_1z_2=r_1r_2\,\angle(\theta_1+\theta_2),\qquad \frac{z_1}{z_2}=\frac{r_1}{r_2}\,\angle(\theta_1-\theta_2) $$ # Los tamaños se multiplican y los ángulos se suman.
Es la razón de su utilidad: un giro se vuelve una multiplicación. Para dividir en forma rectangular se multiplica arriba y abajo por el **conjugado** $\bar z=a-bi$, porque $z\bar z=|z|^2$ es real.

## La fórmula de Euler
$$ e^{i\theta}=\cos\theta+i\sin\theta $$ # Derívala: e^{iθ} cumple z' = iz, es decir, velocidad perpendicular a la posición y del mismo tamaño. Eso es girar en un círculo de radio 1.
Entonces $z=re^{i\theta}$. Las leyes de exponentes hacen el trabajo: $(e^{i\theta})^n=e^{in\theta}$ (De Moivre). Y el coseno se escribe con dos giros opuestos: $\cos\theta=\frac{e^{i\theta}+e^{-i\theta}}{2}$.

## Raíces y polinomios
Un número tiene $n$ raíces enésimas, repartidas en un círculo cada $360^\circ/n$. Y todo polinomio de grado $n$ tiene exactamente $n$ raíces complejas (contando repetidas). Si sus coeficientes son reales, las no reales vienen en pares conjugados. Esas parejas son las que hacen **oscilar** a un sistema.

## Fasores: congelar el giro
Una senoide $A\cos(\omega t+\phi)$ es la parte real de $Ae^{i\phi}e^{i\omega t}$. Si todo gira a la misma $\omega$, el giro común sobra y basta con el **fasor** $\underline V=Ae^{i\phi}$. Derivar respecto al tiempo se vuelve multiplicar por $i\omega$:
$$ \frac{d}{dt}\to i\omega,\qquad \int dt\to\frac{1}{i\omega} $$ # Una ecuación diferencial se convierte en una división.
!val Los fasores exigen un sistema lineal, una sola frecuencia y que el arranque ya haya pasado.

## Señales que crecen o se apagan
Con $s=\sigma+i\omega$, la función $e^{st}=e^{\sigma t}e^{i\omega t}$ gira y a la vez cambia de tamaño. Si $\sigma<0$ se apaga; si $\sigma>0$ crece. Todo el control lineal consiste en preguntar dónde están esos números $s$.`,
form: [[R`e^{i\theta}=\cos\theta+i\sin\theta`, 'Fórmula de Euler'], [R`z_1z_2=r_1r_2\angle(\theta_1+\theta_2)`, 'Producto en forma polar'], [R`z\bar z=|z|^2`, 'Conjugado'], [R`\frac{d}{dt}\to i\omega`, 'Derivada de un fasor']],
ejemplo: { t: 'Sumar dos vibraciones de la misma frecuencia', d: { A: 3, p: 20, B: 2, q: 110 }, c: ({ A, p, B, q }) => { const g = 57.29578, a = A * Math.cos(p / g) + B * Math.cos(q / g), b = A * Math.sin(p / g) + B * Math.sin(q / g); return { a, b, R: Math.hypot(a, b), f: Math.atan2(b, a) * g, c: B * Math.hypot(1, 0) }; }, x: R`
**Datos.** Dos motores hacen vibrar una mesa a la misma frecuencia: {{A}} mm con fase {{p}}° y {{B}} mm con fase {{q}}°.
**Incógnitas.** Amplitud y fase de la vibración total.

**Análisis.** Misma frecuencia: se suman los fasores como vectores.
$$ {{A}}\angle{{p}}^\circ+{{B}}\angle{{q}}^\circ=({{a:3}})+({{b:3}})i\ \text{mm} $$ # Partes reales con coseno, imaginarias con seno.
**Resultado.** $|z|={{R:3}}$ mm con fase {{f:1}}°.
**Interpretación.** No es {{A}} + {{B}}: los picos no coinciden. Con 180° de diferencia quedaría 1 mm, y con amplitudes iguales se cancelarían. Así se balancea un rotor: se agrega una masa cuyo fasor sea el opuesto.` },
lab: ['complejo', { ver: 'mul', r1: 1.5, a1: 30, r2: 1, a2: 90 }, ['El segundo número es $i$: módulo 1 y ángulo 90°. Mira que solo gira al primero, sin cambiar su largo.', 'Cambia el módulo del segundo a 2. ¿Qué dos cosas ocurren a la vez?', 'Pasa a división: el ángulo se resta. ¿Qué número tienes que usar para que el resultado sea real?']],
ej: [
{ n: 1, g: (r) => ({ a: r.e(1, 6), b: r.e(-6, -1), c: r.e(1, 5), d: r.e(1, 5) }), x: 'Calcula $({{a}}{{b}}i)({{c}}+{{d}}i)$.', p: [['x', 'Parte real', ''], ['y', 'Parte imaginaria', '']], piso: { x: 0.01, y: 0.01 }, s: ({ a, b, c, d }) => ({ x: a * c - b * d, y: a * d + b * c }), h: ['Desarrolla los cuatro productos.', '$i^2=-1$ cambia el signo del último.'], y: R`Real: {{a}}·{{c}} − ({{b}})·{{d}} = {{x}}. Imaginaria: {{a}}·{{d}} + ({{b}})·{{c}} = {{y}}.`, m: [[({ a, b, c, d }) => ({ x: a * c + b * d }), 'Olvidaste que $i^2=-1$.']] },
{ n: 2, g: (r) => ({ R: r.e(20, 100, 5), X: r.e(20, 120, 5), V: r.e(5, 24) }), x: 'Una bobina real se comporta como $Z={{R}}+{{X}}i$ Ω a cierta frecuencia. Se le aplican {{V}} V (fase 0°). Halla el módulo de la corriente y su fase.', p: [['I', '$|I|$', 'mA'], ['f', 'Fase', '°']], s: ({ R, X, V }) => ({ I: (V / Math.hypot(R, X)) * 1000, f: -Math.atan2(X, R) * 57.29578, z: Math.hypot(R, X) }), h: ['$\\underline I=\\underline V/Z$: los módulos se dividen y los ángulos se restan.'], y: R`$|Z|={{z:2}}$ Ω, con ángulo atan2({{X}}; {{R}}). Entonces $|I|={{I:1}}$ mA y su fase es {{f:1}}°: la corriente se **atrasa**.`, m: [[(d, s) => ({ f: -s.f }), 'Al dividir, el ángulo del denominador cambia de signo.'], [({ R, X, V }) => ({ I: (V / (R + X)) * 1000 }), 'Los dos componentes son perpendiculares: se combinan con Pitágoras, no se suman.']] },
{ n: 3, g: (r) => ({ s: r.e(1, 5), w: r.e(3, 12) }), x: d => `La ecuación característica de un sistema es $s^2+${2 * d.s}s+${d.s * d.s + d.w * d.w}=0$. Halla la parte real y la imaginaria positiva de sus raíces, y cuántas oscilaciones hace por segundo.`, p: [['a', 'Parte real', '1/s'], ['b', 'Parte imaginaria', 'rad/s'], ['f', 'Frecuencia', 'Hz']], s: ({ s, w }) => ({ a: -s, b: w, f: w / (2 * Math.PI) }), h: ['Usa la fórmula cuadrática: el discriminante sale negativo.', 'La parte imaginaria es la velocidad angular de la oscilación.'], y: R`$s={{a}}\pm{{b}}i$. La respuesta es $e^{ {{a}}t }$ por una senoide de {{b}} rad/s, o {{f:3}} Hz. Como la parte real es negativa, se apaga.`, m: [[({ s }) => ({ a: s }), 'El signo menos importa: con parte real positiva el sistema crecería sin límite.']] },
],
falla: { t: 'una suma de voltajes que no cuadra', x: 'En un circuito serie de alterna, un estudiante mide 6 V en la resistencia y 8 V en la bobina. Concluye que la fuente da 14 V, pero el multímetro marca 10 V.', q: '¿Qué explica la diferencia?', l: ['El multímetro está descalibrado', 'La ley de Kirchhoff no vale en alterna', 'Los dos voltajes están desfasados 90°: se suman como complejos, no como números', 'Falta contar la resistencia de los cables'], ok: 2, si: '$|6+8i|=\\sqrt{36+64}=10$ V. Kirchhoff vale en cada instante, pero los picos no ocurren a la vez.', no: ['Los tres valores son coherentes entre sí.', 'Vale siempre: lo que hay que sumar son los fasores.', '', 'Los cables harían subir la suma, no bajarla.'] },
preg: [
{ q: '¿Qué le hace multiplicar por $i$ a un número complejo?', o: ['Lo vuelve cero', 'Lo refleja en el eje real', 'Lo gira 90° sin cambiar su tamaño', 'Lo eleva al cuadrado'], ok: 2, si: '$i$ tiene módulo 1 y ángulo 90°. Hacerlo cuatro veces devuelve el número original.', no: 'Mira su forma polar: $1\\angle90^\\circ$. Los módulos se multiplican y los ángulos se suman.' },
{ q: 'Las raíces de un polinomio real son $-2+3i$ y…', o: ['$2-3i$', '$-2-3i$', '$-3+2i$', 'cualquier otra'], ok: 1, si: 'Con coeficientes reales, las raíces complejas vienen en pares conjugados.', no: 'Para que la suma y el producto sean reales, solo puede cambiar el signo de la parte imaginaria.' },
{ q: '¿Cuándo **no** puedes usar fasores?', o: ['Cuando la señal tiene fase', 'Cuando hay capacitores', 'Durante el arranque, antes de llegar al régimen permanente', 'Cuando la frecuencia es alta'], ok: 2, si: 'El fasor describe una senoide que siempre ha estado ahí. El transitorio se estudia con ecuaciones diferenciales o Laplace.', no: 'Justamente se inventaron para capacitores, bobinas y fases a cualquier frecuencia fija.' },
],
explica: { q: 'Explica qué es el número $i$ sin decir que es "la raíz de menos uno", y por qué los complejos sirven para lo que gira.', claves: ['Es un giro de un cuarto de vuelta.', 'Dos giros de 90° dan media vuelta, que es cambiar de signo.', 'Un número complejo guarda tamaño y ángulo a la vez.', 'Multiplicar dos complejos suma los ángulos: encadenar giros se vuelve multiplicar.'] },
uso: R`
- **Corriente alterna:** impedancia, desfase y potencia se calculan con divisiones.
- **Control:** la posición de los polos en el plano complejo dice si un sistema oscila y si se apaga.
- **Mecanismos:** un eslabonamiento se escribe como suma de $re^{i\theta}$ igual a cero.
- **Rotaciones en 3D:** los cuaterniones son la versión de cuatro números de esta misma idea.`,
ref: [['kreyszig', 'Números y funciones complejas'], ['sadiku', 'Senoides y fasores']],
};
