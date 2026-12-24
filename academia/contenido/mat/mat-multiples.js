const R = String.raw;
export default {
idea: R`
Para pesar una nube no sirve medir en un punto: es densa en el centro y liviana en el borde. La cortas en cubitos, estimas cuánto pesa cada uno y sumas.

Una integral múltiple es esa suma sobre un área o un volumen. Lo único nuevo respecto a la integral de siempre es **cómo barrer el terreno sin dejar huecos ni repetir**.`,
teoria: R`
## Dos integrales, una dentro de otra
$$ \iint_D f\,dA=\int_a^b\left(\int_{y_1(x)}^{y_2(x)}f(x,y)\,dy\right)dx $$ # Primero se suma una tira vertical a x fija; luego se suman las tiras.
Los límites describen la forma de la región. Los de adentro pueden depender de la variable de afuera; los de afuera son números. Si $f$ es continua, se puede cambiar el orden (teorema de Fubini), y a veces una integral imposible se vuelve fácil.

## Cambiar de coordenadas: el factor de escala
En coordenadas polares, un trocito no mide $dr\,d\theta$: el lado curvo mide $r\,d\theta$. Por eso aparece una $r$:
$$ dA=r\,dr\,d\theta,\qquad dV_{cil}=r\,dr\,d\theta\,dz,\qquad dV_{esf}=\rho^2\sin\varphi\,d\rho\,d\varphi\,d\theta $$ # Productos de los tres lados de cada cubito curvo.
En general el factor es el valor absoluto del determinante del jacobiano: cuánto cambia el área local al pasar de unas coordenadas a otras.
!ojo Olvidar la $r$ es el error más común de esta lección. Se detecta con las unidades: $dr\,d\theta$ está en metros, no en metros cuadrados.

## Masa y centro de masa
$$ m=\iiint\rho\,dV,\qquad \bar{\mathbf r}=\frac1m\iiint\mathbf r\,\rho\,dV $$ # Promedio de las posiciones, con la masa como peso.
Con densidad constante el centro de masa coincide con el [[centroide]]. En una pieza impresa con relleno variable, no.

## Momento de inercia
La oposición a girar suma cada trocito de masa por el cuadrado de su distancia al eje:
$$ I=\iiint r_\perp^2\,\rho\,dV $$ # La velocidad de cada trozo es rω, así que su energía es ½(r²dm)ω².
Para un cilindro macizo de radio $R$: $I=\rho L\int_0^{2\pi}\!\!\int_0^R r^2\,r\,dr\,d\theta=\rho L\,2\pi\frac{R^4}{4}=\frac12mR^2$. La cuarta potencia manda: duplicar el radio de una polea multiplica su inercia por 16 (4 por la masa y 4 por la distancia).
**Ejes paralelos:** $I=I_c+md^2$. Sale de desarrollar $(\mathbf r+\mathbf d)^2$; el término cruzado se anula porque está medido desde el centro de masa.

## Tensor de inercia
En 3D la inercia es una matriz simétrica con $I_{xx}=\int(y^2+z^2)dm$ e $I_{xy}=-\int xy\,dm$. Sus autovectores son los ejes en los que el cuerpo gira sin tambalearse.

## Integrar una forma cualquiera
Una pieza de CAD es una malla de triángulos. Cada triángulo forma un tetraedro con el origen, de volumen con signo $\frac16\mathbf a\cdot(\mathbf b\times\mathbf c)$. Al sumarlos, lo de afuera se cancela y queda el volumen. Es lo que hace el laminador para calcular tu filamento.`,
form: [[R`dA=r\,dr\,d\theta`, 'Área en polares'], [R`I=\int r_\perp^2dm`, 'Momento de inercia'], [R`I=I_c+md^2`, 'Ejes paralelos'], [R`I_{cil}=\frac12mR^2`, 'Cilindro macizo']],
ejemplo: { t: 'Inercia de un volante con aro', d: { R: 60, r: 45, e: 15, ro: 7.85, a: 5 }, c: ({ R, r, e, ro, a }) => { const V1 = Math.PI * (R * R - r * r) * e, V2 = Math.PI * r * r * a, m1 = V1 * ro * 1e-6, m2 = V2 * ro * 1e-6, I1 = (m1 * (R * R + r * r)) / 2, I2 = (m2 * r * r) / 2; return { m1, m2, I1, I2, I: I1 + I2, m: m1 + m2, kg: (I1 + I2) * 1e-6, por: (100 * I1) / (I1 + I2), pm: (100 * m1) / (m1 + m2) }; }, x: R`
**Datos.** Un volante de acero ({{ro}} g/cm³) tiene un aro de radios {{r}} y {{R}} mm y ancho {{e}} mm, y un alma de {{a}} mm de espesor.
**Incógnita.** Su momento de inercia respecto al eje.

**Análisis.** Dos cuerpos de revolución. Para el aro:
$$ I_1=\rho e\int_0^{2\pi}\!\!\int_r^R s^2\,s\,ds\,d\theta=\tfrac{\pi}{2}\rho e(R^4-r^4)=\tfrac12m_1(R^2+r^2) $$ # Porque R⁴ − r⁴ = (R² − r²)(R² + r²).
**Sustitución.** $m_1={{m1:3}}$ kg y $m_2={{m2:3}}$ kg. Entonces $I_1={{I1:0}}$ kg·mm² e $I_2=\frac12m_2r^2={{I2:0}}$ kg·mm².
**Resultado.** $I={{I:0}}$ kg·mm² $={{kg:5}}$ kg·m².
**Interpretación.** El aro tiene el {{pm:0}} % de la masa y el {{por:0}} % de la inercia. En un volante conviene llevar masa afuera; en la rueda de un robot ágil, justo lo contrario.` },
lab: ['giro', { eje: 'z', w: 6, d: 0.1, m: 2 }, ['La caja tiene tres inercias distintas, una por eje. Gírala sobre el eje de mayor inercia y mira que casi no se altera.', 'Cambia al eje de inercia intermedia, con la misma perturbación. ¿Qué ocurre después de unos segundos?', 'Duplica la masa: las tres inercias se duplican, pero el tipo de movimiento no cambia.']],
ej: [
{ n: 1, g: (r) => ({ D: r.e(20, 100, 5), e: r.e(5, 30), m: r.de([1.24, 2.7, 7.85]) }), x: 'Una polea maciza tiene {{D}} mm de diámetro, {{e}} mm de ancho y densidad {{m}} g/cm³. Halla su masa y su inercia respecto al eje.', p: [['ma', 'Masa', 'g'], ['I', '$I$', 'g·cm²']], s: ({ D, e, m }) => { const R = D / 20, ma = Math.PI * R * R * (e / 10) * m; return { ma, I: (ma * R * R) / 2 }; }, h: ['Trabaja en centímetros.', '$I=\\frac12mR^2$ con el radio, no el diámetro.'], y: R`$m=\pi R^2e\rho={{ma:1}}$ g e $I=\frac12mR^2={{I:1}}$ g·cm².`, m: [[(d, s) => ({ I: 4 * s.I }), 'Usaste el diámetro en lugar del radio.']] },
{ n: 2, g: (r) => ({ m: r.e(0.1, 0.8, 0.1), L: r.e(100, 400, 20), M: r.e(0.2, 1.5, 0.1) }), x: 'Un eslabón es una barra uniforme de {{m}} kg y {{L}} mm que gira por un extremo. En la punta lleva una pinza de {{M}} kg que se puede tratar como un punto. ¿Qué inercia ve el motor?', p: [['I', '$I$', 'kg·m²']], s: ({ m, L, M }) => ({ I: ((m / 3 + M) * L * L) / 1e6, a: (m * L * L) / 3e6, b: (M * L * L) / 1e6 }), h: ['Barra por su extremo: $\\int_0^Lx^2\\frac mLdx=\\frac{mL^2}{3}$.', 'La pinza suma $ML^2$.'], y: R`Barra: $mL^2/3={{a:4}}$. Pinza: $ML^2={{b:4}}$. En total {{I:4}} kg·m². La masa de la punta pesa tres veces más que la misma masa repartida en la barra.`, m: [[({ m, L, M }) => ({ I: ((m / 12 + M) * L * L) / 1e6 }), 'El $1/12$ es para girar por el centro. Aquí gira por un extremo.']] },
{ n: 3, g: (r) => ({ R: r.e(30, 80, 5), k: r.e(1, 4) }), x: 'Un disco de radio {{R}} mm se imprime con densidad por área que crece hacia el borde: $\\sigma=\\sigma_0(1+{{k}}\\,r/R)$, con $\\sigma_0=2$ mg/mm². Halla su masa y el cociente $I/(mR^2)$.', p: [['m', 'Masa', 'g'], ['c', '$I/mR^2$', '', 0.015]], s: ({ R, k }) => { const m = 2 * Math.PI * R * R * (0.5 + k / 3) * 2, I = 2 * Math.PI * R ** 4 * (0.25 + k / 5) * 2; return { m: m / 1000, c: I / (m * R * R) }; }, h: ['No olvides la $r$ de $dA=r\\,dr\\,d\\theta$.', 'Con $u=r/R$: $m=2\\pi\\sigma_0R^2\\int_0^1(1+ku)u\\,du$.', 'Para $I$ se agrega $u^2$ dentro de la integral.'], y: R`$m=2\pi\sigma_0R^2(\frac12+\frac k3)={{m:2}}$ g. $I=2\pi\sigma_0R^4(\frac14+\frac k5)$, así que $\dfrac{I}{mR^2}=\dfrac{1/4+k/5}{1/2+k/3}={{c:3}}$. Es más que 0,5 porque la masa está más afuera.`, m: [[() => ({ c: 0.5 }), 'Ese valor es para densidad uniforme.']] },
],
falla: { t: 'un área que sale en milímetros', x: 'Para hallar el área de un disco de radio 50 mm, alguien integra así y obtiene 314 en vez de 7854.', q: '¿Qué línea falla?', cod: true, l: ['r va de 0 a 50 mm;  θ va de 0 a 2π', 'dA = dr · dθ', 'A = ∫∫ dA', 'A = 50 · 2π = 314'], ok: 1, si: 'El trocito tiene un lado recto $dr$ y otro curvo $r\\,d\\theta$. Falta la $r$: $A=\\int r\\,dr\\int d\\theta=\\frac{50^2}{2}2\\pi=7854$ mm². La unidad lo delataba: 314 mm no es un área.', no: ['Esos límites recorren el disco completo una sola vez.', '', 'Sumar todos los trozos es correcto.', 'La multiplicación es consecuencia del error anterior.'] },
preg: [
{ q: 'Dos cilindros tienen la misma masa y el mismo radio exterior; uno es macizo y el otro hueco. ¿Cuál es más difícil de hacer girar?', o: ['El macizo, porque tiene más material en el centro', 'El hueco, porque su masa está más lejos del eje', 'Iguales, porque la masa es la misma', 'Depende de la velocidad'], ok: 1, si: 'La inercia pesa con el cuadrado de la distancia. En el tubo delgado se acerca a $mR^2$, el doble del macizo.', no: 'La masa por sí sola no basta: importa dónde está.' },
{ q: '¿Por qué aparece $\\rho^2\\sin\\varphi$ en coordenadas esféricas?', o: ['Es un factor de conversión de grados', 'Porque los cubitos cerca del polo y del centro son más pequeños', 'Para que la integral dé positiva', 'Porque la esfera tiene masa variable'], ok: 1, si: 'Sus lados miden $d\\rho$, $\\rho\\,d\\varphi$ y $\\rho\\sin\\varphi\\,d\\theta$. Cerca del polo el último casi desaparece.', no: 'Es pura geometría: el volumen real de un trocito limitado por pequeños cambios en cada coordenada.' },
{ q: 'Mides la inercia de un eslabón respecto a su motor y quieres la de su centro de masa. ¿Qué haces?', o: ['Sumar $md^2$', 'Restar $md^2$', 'Dividir entre dos', 'Nada, es la misma'], ok: 1, si: 'La del centro de masa es siempre la menor: $I_c=I-md^2$.', no: 'Se suma al alejarse del centro de masa y se resta al volver a él.' },
],
explica: { q: 'Explica por qué dos ruedas que pesan lo mismo pueden costar distinto de hacer girar, y cómo se calcula esa diferencia.', claves: ['No basta con cuánta masa hay: importa a qué distancia del eje está.', 'Cada trocito cuenta por el cuadrado de su distancia.', 'Se corta la rueda en anillos, se calcula cada uno y se suma.', 'Por eso las ruedas de un robot rápido se hacen livianas en el borde.'] },
uso: R`
- **Elegir un motor:** la inercia de la carga define el par de aceleración.
- **Dinámica de robots:** cada eslabón necesita masa, centro de masa y tensor de inercia, que el CAD calcula integrando.
- **Drones:** la batería al centro reduce la inercia y hace el vuelo más ágil.
- **Impresión 3D:** el volumen del modelo es una integral sobre su malla.`,
ref: [['stewart', 'Integrales múltiples y cambio de coordenadas'], ['beer', 'Momentos de inercia de masa y ejes paralelos']],
};
