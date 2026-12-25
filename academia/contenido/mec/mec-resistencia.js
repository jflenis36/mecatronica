const R = String.raw;
export default {
idea: R`
Un clip aguanta miles de aperturas suaves, pero se rompe si lo doblas de un lado a otro. Un hilo de acero sostiene a una persona; una tiza de su mismo grosor, no. La fuerza no dice nada por sí sola: importa **cuánta fuerza pasa por cada milímetro cuadrado** y qué hace el material con ella.

En el libro viste esfuerzo y deformación en su forma básica. Aquí sumamos las cuatro formas de cargar una pieza y aprendemos a combinarlas.`,
teoria: R`
## Esfuerzo y deformación
$$ \sigma=\frac FA,\qquad\varepsilon=\frac{\Delta L}{L},\qquad\sigma=E\varepsilon $$ # 1 N/mm² = 1 MPa. Trabaja en newtons y milímetros y todo sale en MPa.
Al estirarse, una barra adelgaza: $\varepsilon_t=-\nu\varepsilon$, con $\nu\approx0{,}3$. Y si se calienta sin dejarla crecer, aparece $\sigma=E\alpha\Delta T$: en acero, 2,4 MPa por grado.

## Las cuatro cargas básicas
| Carga | Esfuerzo | Deformación |
|-|-|-|
| Axial | $\sigma=\dfrac{F}{A}$ | $\delta=\dfrac{FL}{EA}$ |
| Flexión | $\sigma=\dfrac{My}{I}$ | $\kappa=\dfrac{M}{EI}$ |
| Torsión | $\tau=\dfrac{Tr}{J}$ | $\theta=\dfrac{TL}{GJ}$ |
| Cortante | $\tau=\dfrac{VQ}{Ib}$ | — |
Las tres primeras tienen la misma forma: carga entre una propiedad de la sección.

## De dónde sale la flexión
Las secciones planas giran sin deformarse: $\varepsilon=-y/\rho$. Multiplica por $E$, y exige que la suma de $\sigma y\,dA$ sea $M$:
$$ M=\frac E\rho\int y^2dA=\frac{EI}{\rho}\;\Rightarrow\;\sigma=\frac{My}I $$ # I es el segundo momento de área. El centro no trabaja: casi todo el esfuerzo está lejos del eje neutro.
|Rectángulo|$I=\dfrac{bh^3}{12}$|$\sigma_{max}=\dfrac{6M}{bh^2}$|
|Círculo|$I=\dfrac{\pi d^4}{64}$, $J=2I$|$\sigma=\dfrac{32M}{\pi d^3}$, $\tau=\dfrac{16T}{\pi d^3}$|
Duplicar la altura divide el esfuerzo entre 4 y la flecha entre 8. Por eso existen las vigas en I y los tubos.

## Flechas que se usan a diario
$$ \delta_{voladizo}=\frac{PL^3}{3EI},\qquad\delta_{bi-apoyada}=\frac{PL^3}{48EI} $$ # Se integran dos veces EI y'' = M(x). La longitud entra al cubo.
En robots casi siempre manda la **rigidez**, no la resistencia: la pieza no se rompe, pero la punta se mueve.

## Esfuerzos combinados
Con cargas a la vez se suman los esfuerzos normales entre sí y los cortantes entre sí, **en el mismo punto**. Para comparar con el límite de un ensayo de tracción se usa el equivalente de Von Mises:
$$ \sigma'=\sqrt{\sigma^2+3\tau^2},\qquad n=\frac{S_y}{\sigma'} $$ # Vale para metales dúctiles. n es el factor de seguridad.

## Concentradores
Un agujero o una esquina multiplica el esfuerzo local por $K_t$: 3 en un agujero en una placa ancha, y crece sin límite en una esquina viva. En material dúctil y carga quieta se redistribuye; con carga repetida, ahí empieza la grieta.`,
form: [[R`\sigma=F/A,\ \delta=FL/EA`, 'Axial'], [R`\sigma=My/I`, 'Flexión'], [R`\tau=Tr/J,\ \theta=TL/GJ`, 'Torsión'], [R`\sigma'=\sqrt{\sigma^2+3\tau^2}`, 'Von Mises']],
ejemplo: { t: 'Un eslabón de brazo robótico, con flexión y torsión a la vez', d: { L: 300, D: 30, t: 2, P: 60, e: 80, Sy: 240 }, c: ({ L, D, t, P, e, Sy }) => { const d = D - 2 * t, I = (Math.PI * (D ** 4 - d ** 4)) / 64, M = P * L, T = P * e, s = (M * D) / 2 / I, ta = (T * D) / 2 / (2 * I), v = Math.sqrt(s * s + 3 * ta * ta), del = (P * L ** 3) / (3 * 69000 * I), th = (T * L) / (26000 * 2 * I), Is = (Math.PI * 1) / 64, ds = Math.sqrt(D * D - d * d); return { d, I, M: M / 1000, T: T / 1000, s, ta, v, n: Sy / v, del, tt: th * e, tot: del + th * e, ds, r: I / (Is * ds ** 4), g: ((Math.PI * (D * D - d * d)) / 4) * L * 2.7e-3 }; }, x: R`
**Datos.** Tubo de aluminio de {{D}} mm × {{t}} mm de pared y {{L}} mm de largo, empotrado. La carga de {{P}} N está a {{e}} mm de costado. $E=69$ GPa, $G=26$ GPa, $S_y={{Sy}}$ MPa.
**Incógnitas.** Factor de seguridad y desplazamiento de la carga.

**Sección.** $d={{d}}$ mm, $I=\dfrac{\pi(D^4-d^4)}{64}={{I:0}}$ mm⁴ y $J=2I$.
**Cargas en el empotramiento.** $M=PL={{M:1}}$ N·m y $T=Pe={{T:1}}$ N·m.
**Esfuerzos en la fibra superior.** $\sigma=\dfrac{M\,D/2}{I}={{s:1}}$ MPa y $\tau=\dfrac{T\,D/2}{J}={{ta:1}}$ MPa. $\sigma'={{v:1}}$ MPa, $n={{n:0}}$.
**Desplazamiento.** Por flexión {{del:3}} mm; por torsión, $\theta e={{tt:3}}$ mm. Total: {{tot:2}} mm.
**Interpretación.** Sobra resistencia, y aun así la punta baja {{tot:2}} mm. Para una impresora sería demasiado: manda la rigidez. Con la misma masa ({{g:0}} g), una barra maciza de {{ds:1}} mm sería {{r:1}} veces menos rígida.` },
lab: ['viga', { ap: 'men', mat: 'alu', L: 600, b: 20, h: 20, P: 100, x: 100, w: 0 }, ['Duplica la altura de la sección y compara con duplicar el ancho.', 'Cambia de aluminio a acero: el esfuerzo no cambia y la flecha sí. ¿Por qué?', 'Prueba con los dos extremos empotrados: ¿dónde queda ahora el momento máximo?']],
ej: [
{ n: 1, g: (r) => ({ d: r.e(4, 20, 2), F: r.e(1, 20), L: r.e(200, 2000, 100) }), x: 'Una varilla de acero ($E=200$ GPa) de {{d}} mm y {{L}} mm sostiene {{F}} kN. ¿Qué esfuerzo tiene y cuánto se estira?', p: [['s', '$\\sigma$', 'MPa'], ['e', '$\\delta$', 'mm']], s: ({ d, F, L }) => { const s = (F * 1000) / ((Math.PI * d * d) / 4); return { s, e: (s * L) / 200000 }; }, h: ['Trabaja en N y mm.', '$\\delta=\\sigma L/E$.'], y: R`$\sigma=\frac{4F}{\pi d^2}={{s:1}}$ MPa. $\delta=\sigma L/E={{e:3}}$ mm.`, m: [[(d, s) => ({ s: s.s / 4 }), 'Usaste el diámetro como radio en el área.']] },
{ n: 2, g: (r) => ({ L: r.e(80, 250, 10), b: r.e(10, 30, 5), P: r.e(20, 150, 10), S: r.de([25, 30, 40]), n: r.e(2, 3, 0.5) }), x: 'Un soporte impreso en voladizo de {{L}} mm y {{b}} mm de ancho sostiene {{P}} N en la punta. El material admite {{S}} MPa y se quiere un factor {{n}}. ¿Qué altura mínima de sección necesita? ¿Cuánto baja la punta con esa altura si $E=2000$ MPa?', p: [['h', '$h$', 'mm'], ['d', 'Flecha', 'mm', 0.04]], s: ({ L, b, P, S, n }) => { const h = Math.sqrt((6 * P * L * n) / (b * S)); return { h, d: (4 * P * L ** 3) / (2000 * b * h ** 3) }; }, h: ['$\\sigma=6PL/bh^2\\le S/n$.', '$\\delta=PL^3/3EI=4PL^3/(Ebh^3)$.'], y: R`$h\ge\sqrt{\frac{6PLn}{bS}}={{h:2}}$ mm. $\delta=\frac{4PL^3}{Ebh^3}={{d:2}}$ mm.`, m: [[({ L, b, P, S }) => ({ h: Math.sqrt((6 * P * L) / (b * S)) }), 'Falta el factor de seguridad.']] },
{ n: 3, g: (r) => ({ d: r.e(10, 30, 2), M: r.e(5, 80, 5), T: r.e(5, 80, 5), S: r.de([250, 350, 530]) }), x: 'Un eje macizo de {{d}} mm soporta {{M}} N·m de flexión y {{T}} N·m de torsión en la misma sección. Con $S_y={{S}}$ MPa, halla el esfuerzo de Von Mises y el factor de seguridad.', p: [['v', "$\\sigma'$", 'MPa'], ['n', '$n$', '']], s: ({ d, M, T, S }) => { const s = (32000 * M) / (Math.PI * d ** 3), t = (16000 * T) / (Math.PI * d ** 3), v = Math.sqrt(s * s + 3 * t * t); return { v, n: S / v, s, t }; }, h: ['$\\sigma=32M/\\pi d^3$ y $\\tau=16T/\\pi d^3$.', "$\\sigma'=\\sqrt{\\sigma^2+3\\tau^2}$."], y: R`$\sigma={{s:1}}$ MPa, $\tau={{t:1}}$ MPa. $\sigma'={{v:1}}$ MPa y $n={{n:2}}$.`, m: [[(d, s) => ({ v: s.s + s.t }), 'Normal y cortante no se suman directamente.'], [(d, s) => ({ v: Math.hypot(s.s, s.t) }), 'Falta el 3 delante de τ².']] },
],
falla: { t: 'una ménsula reforzada en el lugar equivocado', x: 'Una ménsula de aluminio se flexiona demasiado con su carga. El diseñador la cambia por un aluminio de resistencia doble y de las mismas medidas. La punta baja exactamente lo mismo.', q: '¿Por qué no mejoró?', l: ['El aluminio nuevo es falso', 'La flecha depende de E y de la sección, no de la resistencia, y todos los aluminios tienen casi el mismo E', 'Falta tratamiento térmico', 'La carga también aumentó'], ok: 1, si: 'Un tratamiento cambia $S_y$, no $E\\approx70$ GPa. Para rigidez hay que cambiar la altura de la sección, la longitud o el tipo de material.', no: ['No hace falta sospechar: es lo esperado.', '', 'El tratamiento tampoco cambia E.', 'La carga es la misma.'] },
preg: [
{ q: 'Una viga rectangular se acuesta (se cambian ancho por altura, de 10×40 a 40×10). ¿Cuánto cambia su rigidez?', o: ['Nada', '4 veces menos', '16 veces menos', '64 veces menos'], ok: 2, si: '$I\\propto bh^3$: $10\\cdot40^3$ frente a $40\\cdot10^3$ es 16 a 1.', no: 'El área es la misma, pero la altura va al cubo y el ancho a la uno.' },
{ q: '¿En qué parte de un eje a torsión trabaja menos el material?', o: ['En la superficie', 'En el centro', 'Igual en todos lados', 'En los extremos'], ok: 1, si: 'Por eso un eje hueco ahorra peso casi gratis.', no: '$\\tau=Tr/J$ crece con el radio.' },
{ q: 'El factor de seguridad de una pieza da 0,8. Significa que…', o: ['está bien dimensionada', 'supera el límite de fluencia: se deformará para siempre', 'trabaja al 80 %', 'es demasiado pesada'], ok: 1, si: 'La carga pasa lo que resiste en un 25 %.', no: '$n=S_y/\\sigma$. Debajo de 1, el esfuerzo es mayor que el límite.' },
],
explica: { q: 'Explica por qué una regla se dobla fácil de plano y casi nada de canto, usando la idea de fibras que se estiran.', claves: ['Al doblar, las fibras de un lado se estiran y las del otro se comprimen.', 'Las del centro no cambian de largo.', 'De canto, el material está más lejos del centro y se resiste con más brazo.', 'Por eso la altura cuenta mucho más que el ancho.'] },
uso: R`
- **Eslabones:** tubos y perfiles cerrados, buenos para flexión y torsión.
- **Ejes:** flexión y torsión combinadas.
- **Impresión 3D:** más altura y más perímetros antes que más relleno.
- **Celdas de carga:** miden la deformación de una viga calculada a propósito.`,
ref: [['hibbelermat', 'Carga axial, torsión, flexión y esfuerzos combinados'], ['shigley', 'Análisis de carga y esfuerzo; teorías de falla']],
};
