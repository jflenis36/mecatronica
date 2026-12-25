const R = String.raw;
export default {
idea: R`
Decir "mide 25 mm" es decir la mitad. ¿25 ± 0,01 o 25 ± 2? La primera sirve para un rodamiento; la segunda, para cortar cartón. Un resultado sin su incertidumbre no se puede usar para decidir.

Lo bueno es que la incertidumbre se calcula con las mismas herramientas que ya tienes: derivadas parciales y suma de varianzas.`,
teoria: R`
## Error, incertidumbre y tolerancia
**Error** es la diferencia con el valor verdadero, que casi nunca conoces. **Incertidumbre** es el ancho de tu duda, y sí se puede estimar. **Tolerancia** es lo que el diseño permite. Para aceptar una pieza, la incertidumbre debe ser bastante menor que la tolerancia; una regla usual es entre cuatro y diez veces menor.

## Dos maneras de estimarla
- **Tipo A**, con estadística: repites $n$ veces y usas $u=s/\sqrt n$.
- **Tipo B**, con información: resolución, certificado, hoja de datos.
Un instrumento digital que muestra pasos de $d$ puede estar en cualquier lugar del escalón con igual probabilidad, y la varianza de una distribución uniforme de ancho $d$ es $d^2/12$:
$$ u_{res}=\frac{d}{\sqrt{12}},\qquad u_{\pm a}=\frac{a}{\sqrt3} $$ # La segunda es la misma con d = 2a: un fabricante que garantiza ±a sin decir más.

## Propagación: el corazón del método
Si $y=f(x_1,\dots,x_n)$, el diferencial total dice cuánto se mueve $y$ por cada $x_i$. Con entradas independientes se suman varianzas:
$$ u_y^2=\sum_i\left(\frac{\partial f}{\partial x_i}\right)^2u_{x_i}^2 $$ # Varianza de una combinación lineal. Es exacta si f es lineal y aproximada si no.
|$\partial f/\partial x_i$|coeficiente de sensibilidad|unidad de y / unidad de x|
Para productos y potencias $y=Cx_1^ax_2^b$, dividiendo entre $y$ queda una forma más cómoda con incertidumbres **relativas**:
$$ \left(\frac{u_y}{y}\right)^2=a^2\left(\frac{u_1}{x_1}\right)^2+b^2\left(\frac{u_2}{x_2}\right)^2 $$ # Un exponente 3 triplica la incertidumbre relativa.
!uso Haz una tabla con el aporte de cada entrada al cuadrado. Casi siempre una sola domina: mejora esa y olvida las demás.

## Entradas relacionadas
Si dos medidas se hicieron con el mismo instrumento mal calibrado, sus errores van juntos y aparece un término cruzado, $2\frac{\partial f}{\partial x}\frac{\partial f}{\partial y}u_xu_y\rho$. En una resta ese término juega a favor: medir por diferencia cancela el sesgo común.

## Incertidumbre expandida
$U=k\,u$ con $k=2$ cubre cerca del 95 % si la distribución es normal. Con pocas medidas se usa la $t$ de Student: con $n=4$ el factor es 3,18, no 2.

## Montecarlo
Si $f$ es muy curva o es un programa entero, se sortean miles de entradas según sus distribuciones y se mira la dispersión de la salida. No exige derivadas ni que el resultado sea simétrico.

## Cómo se escribe
Redondea la incertidumbre a una o dos cifras y el resultado al mismo decimal: $(12{,}47\pm0{,}08)$ N, y di qué cobertura usaste.
!ojo Los decimales de más no son inofensivos: afirman un conocimiento que no tienes.`,
form: [[R`u_y^2=\sum\left(\frac{\partial f}{\partial x_i}\right)^2u_{x_i}^2`, 'Propagación'], [R`u_{res}=d/\sqrt{12}`, 'Resolución digital'], [R`u_{\pm a}=a/\sqrt3`, 'Límites ±a sin más datos'], [R`U=k\,u`, 'Incertidumbre expandida']],
ejemplo: { t: '¿Qué tan bien conocemos el módulo de Young de una pieza impresa?', d: { F: 10, uF: 0.05, L: 100, uL: 0.5, b: 12, ub: 0.05, h: 4, uh: 0.05, d: 24.5, ud: 0.3 }, c: ({ F, uF, L, uL, b, ub, h, uh, d, ud }) => { const E = (4 * F * L ** 3) / (b * h ** 3 * d), r = [uF / F, (3 * uL) / L, ub / b, (3 * uh) / h, ud / d].map((x) => 100 * x), t = Math.hypot(...r); return { E, r1: r[0], r2: r[1], r3: r[2], r4: r[3], r5: r[4], t, u: (E * t) / 100, U: (2 * E * t) / 100, ph: (100 * r[3] ** 2) / t ** 2 }; }, x: R`
**Datos.** Una tira en voladizo con $F={{F}}\pm{{uF:2}}$ N, $L={{L}}\pm{{uL:1}}$ mm, $b={{b}}\pm{{ub:2}}$ mm, $h={{h}}\pm{{uh:2}}$ mm y flecha $\delta={{d:1}}\pm{{ud:1}}$ mm.
**Incógnita.** $E=\dfrac{4FL^3}{bh^3\delta}$ y su incertidumbre.

**Análisis.** Es un producto de potencias: se usan incertidumbres relativas por su exponente.
| Entrada | Exponente | Aporte |
|-|-|-|
| $F$ | 1 | {{r1:2}} % |
| $L$ | 3 | {{r2:2}} % |
| $b$ | −1 | {{r3:2}} % |
| $h$ | −3 | {{r4:2}} % |
| $\delta$ | −1 | {{r5:2}} % |
**Resultado.** $E={{E:0}}$ MPa. En raíz de suma de cuadrados, {{t:2}} %, o sea $u={{u:0}}$ MPa. Con $k=2$: $E=({{E:0}}\pm{{U:0}})$ MPa.
**Interpretación.** El espesor $h$ aporta el {{ph:0}} % de la varianza: está al cubo y es pequeño. Mide $h$ en cinco puntos con un micrómetro y deja lo demás como está.` },
lab: ['azar', { f: 'pend', ua: 1, ub: 1, n: 8000 }, ['Compara la dispersión del Montecarlo con la calculada por propagación. Con incertidumbres pequeñas coinciden.', 'Sube las incertidumbres a 20 %. El histograma se vuelve asimétrico: la fórmula lineal ya no alcanza.', 'Anula una de las dos entradas y mira cuánto baja el total. Esa es la prueba de cuál domina.']],
ej: [
{ n: 1, g: (r) => ({ V: r.e(5, 24, 0.5), uV: r.e(0.05, 0.3, 0.05), I: r.e(0.5, 3, 0.25), uI: r.e(0.01, 0.08, 0.01) }), x: 'Mides $V={{V}}\\pm{{uV:2}}$ V e $I={{I:2}}\\pm{{uI:2}}$ A. Halla la potencia y su incertidumbre estándar.', p: [['P', '$P$', 'W'], ['u', '$u_P$', 'W', 0.04]], s: ({ V, uV, I, uI }) => ({ P: V * I, u: Math.hypot(I * uV, V * uI) }), h: ['$u_P^2=(I\\,u_V)^2+(V\\,u_I)^2$.'], y: R`$P={{P:2}}$ W. $u_P=\sqrt{({{I:2}}\cdot{{uV:2}})^2+({{V}}\cdot{{uI:2}})^2}={{u:3}}$ W.`, m: [[({ V, uV, I, uI }) => ({ u: uV * uI }), 'Las incertidumbres no se multiplican entre sí: cada una va por su coeficiente de sensibilidad.']] },
{ n: 2, g: (r) => ({ d: r.de([0.01, 0.02, 0.05]), s: r.e(0.01, 0.06, 0.01), n: r.de([4, 5, 9, 10]), a: r.e(0.02, 0.05, 0.01) }), x: 'Un calibrador tiene resolución {{d:2}} mm y su certificado dice ±{{a:2}} mm. Mides {{n}} veces y obtienes $s={{s:2}}$ mm. Combina las tres fuentes.', p: [['u', '$u$', 'mm', 0.03]], s: ({ d, s, n, a }) => ({ u: Math.hypot(d / Math.sqrt(12), s / Math.sqrt(n), a / Math.sqrt(3)), u1: d / Math.sqrt(12), u2: s / Math.sqrt(n), u3: a / Math.sqrt(3) }), h: ['Resolución: $d/\\sqrt{12}$. Certificado: $a/\\sqrt3$. Repetición: $s/\\sqrt n$.'], y: R`Resolución {{u1:4}}, repetición {{u2:4}} y certificado {{u3:4}} mm. En raíz de suma de cuadrados: {{u:4}} mm.`, m: [[({ d, s, n, a }) => ({ u: Math.hypot(d, s, a) }), 'Falta convertir cada dato en una incertidumbre estándar antes de combinar.']] },
{ n: 3, g: (r) => ({ D: r.e(8, 30), uD: r.e(0.02, 0.1, 0.02), T: r.e(5, 60, 5), uT: r.e(1, 4) }), x: 'El esfuerzo de torsión de un eje es $\\tau=16T/(\\pi D^3)$. Con $T={{T}}$ N·m $\\pm{{uT}}$ % y $D={{D}}\\pm{{uD:2}}$ mm, halla $\\tau$, su incertidumbre relativa y qué porcentaje de la varianza pone el diámetro.', p: [['t', '$\\tau$', 'MPa'], ['u', '$u_\\tau/\\tau$', '%', 0.03], ['q', 'Aporte de $D$', '%', 0.05]], piso: { q: 0.2 }, s: ({ D, uD, T, uT }) => { const a = (300 * uD) / D, t = Math.hypot(uT, a); return { t: (16 * T * 1000) / (Math.PI * D ** 3), u: t, q: (100 * a * a) / (t * t), a }; }, h: ['El exponente de $D$ es −3: su incertidumbre relativa se triplica.', 'El aporte es el cociente de cuadrados.'], y: R`$\tau={{t:2}}$ MPa. El diámetro aporta $3\cdot\frac{ {{uD:2}} }{ {{D}} }={{a:2}}$ %. Total: $\sqrt{ {{uT}}^2+{{a:2}}^2 }={{u:2}}$ %. El diámetro pone el {{q:1}} % de la varianza.`, m: [[({ D, uD, uT }) => ({ u: Math.hypot(uT, (100 * uD) / D) }), 'Olvidaste el exponente 3 del diámetro.'], [({ D, uD, uT }) => ({ u: uT + (300 * uD) / D }), 'Se combinan en cuadratura, no sumando.']] },
],
falla: { t: 'una eficiencia de 103 %', x: 'Un ensayo de un reductor mide 48,5 ± 1,5 W a la entrada y 50 ± 1,5 W a la salida. El informe concluye que el reductor crea energía.', q: '¿Cuál es la crítica correcta?', l: ['La eficiencia puede superar 100 % en reductores', 'La diferencia de 1,5 W es menor que su incertidumbre de unos 2,1 W: el dato es compatible con cualquier eficiencia cercana a 95 %', 'Hay que repetir hasta que salga menos de 100 %', 'Las unidades están mal'], ok: 1, si: 'La incertidumbre de la resta es $\\sqrt{1{,}5^2+1{,}5^2}=2{,}1$ W. El ensayo no puede distinguir entre 97 % y 103 %. Hace falta mejor instrumento, no una nueva física.', no: ['Violaría la conservación de la energía.', '', 'Repetir hasta obtener lo que gusta es fabricar un resultado.', 'Las unidades son correctas.'] },
preg: [
{ q: '¿Cuál de estos aportes a la incertidumbre total conviene reducir primero?', o: ['0,1 %, porque es fácil', '0,5 %', '2 %', 'Los tres por igual'], ok: 2, si: '$\\sqrt{0{,}1^2+0{,}5^2+2^2}=2{,}06$. Eliminar los otros dos casi no cambia nada.', no: 'En cuadratura, el mayor domina casi por completo.' },
{ q: 'Un multímetro muestra 3,30 V con pasos de 0,01 V. ¿Cuál es su incertidumbre estándar por resolución?', o: ['0,01 V', '0,005 V', '0,0029 V', 'Cero, porque es digital'], ok: 2, si: '$0{,}01/\\sqrt{12}$. No incluye el error de calibración, que suele ser mayor.', no: 'El valor real puede estar en cualquier parte del escalón: es una distribución uniforme.' },
{ q: '¿Cuándo es preferible Montecarlo a la fórmula de propagación?', o: ['Cuando las entradas son muy exactas', 'Cuando la función es muy curva en el rango de la incertidumbre', 'Siempre, porque es más moderno', 'Cuando hay una sola entrada'], ok: 1, si: 'La fórmula usa la tangente. Si la curva se dobla dentro de tu rango de duda, el resultado se vuelve asimétrico y la tangente no lo ve.', no: 'Con incertidumbres pequeñas los dos dan lo mismo y la fórmula además muestra quién domina.' },
],
explica: { q: 'Explica por qué "mide 25 mm" es un dato incompleto y cómo sabrías cuál de tus medidas arruina el resultado.', claves: ['Falta decir cuánto se puede alejar ese número de la realidad.', 'Cada medida influye según qué tanto cambia el resultado cuando ella cambia.', 'Se suman los cuadrados, así que la más grande domina.', 'Se mejora esa y no las demás; los decimales de más no agregan verdad.'] },
uso: R`
- **Ensayos:** todo resultado de laboratorio lleva su $\pm$ y su cobertura.
- **Elección de instrumentos:** se decide mirando la tabla de aportes, no el precio.
- **Fusión de sensores:** un filtro de Kalman pesa cada medida según su incertidumbre.
- **Validación:** un modelo solo se puede juzgar comparando la diferencia con la incertidumbre.`,
ref: [['taylor', 'Propagación de incertidumbres'], ['gum', 'Evaluación tipo A y tipo B; incertidumbre expandida']],
};
