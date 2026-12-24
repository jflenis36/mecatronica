import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Para mudarte no contratas el camión más grande que exista ni el más barato: haces la lista, sumas y dejas algo de margen. Elegir un motor es igual. La mayoría de los proyectos fallan aquí: motores que se queman, que no arrancan, o que pesan más que lo que mueven.

En el libro usaste la fórmula básica. Este es el procedimiento completo, con el movimiento entero y no solo el peor instante.`,
teoria: R`
## El procedimiento
1. **Define el movimiento:** distancia, tiempo, pausas, ciclo.
2. Perfil de velocidad: $v_{max}$ y $a$.
3. **Pares** en la carga: inercia, gravedad, fricción, proceso.
4. Elige reducción y pásalos al motor.
5. Comprueba **tres límites**: pico, térmico y velocidad.
6. Verifica relación de inercias, regeneración y margen.

## Movimiento rápido: el perfil 1/3–1/3–1/3
Para recorrer $D$ en $t_m$ con trapecio de tercios:
$$ v_{max}=\frac{1{,}5D}{t_m},\qquad a=\frac{4{,}5D}{t_m^2} $$ # Casi mínima energía. El triangular (2 y 4) llega con menor aceleración, pero más velocidad.

## Pares
$$ T_{carga}=J_L\alpha+T_{grav}+T_{fric}+T_{proc} $$
$$ T_{motor}=J_m\,i\,\alpha+\frac{T_{carga}}{i\,\eta} $$ # El motor también debe acelerarse a sí mismo, i veces más rápido que la carga.
Traslación por husillo: $T=\dfrac{Fp}{2\pi\eta}$. Por polea: $T=Fr$.

## Límite térmico: el par eficaz
$$ T_{rms}=\sqrt{\frac{\sum T_k^2t_k}{\sum t_k}} $$ # El calor va con I², y I con T. Se exige T_rms ≤ T_continuo/1,2.
Un motor puede dar 3 veces su par nominal un instante, siempre que el promedio cuadrático no pase.

## La mejor reducción
Si domina la inercia, la aceleración máxima se logra con
$$ i_{opt}=\sqrt{\frac{J_L}{J_m}} $$ # Iguala inercias. En la práctica se acepta J_L/i² entre 1 y 10 veces J_m.
Pero la velocidad pone un techo: $i\le\omega_{max}/\omega_L$.

## Regeneración
Al frenar, la energía $\tfrac12J\omega^2$ (o $mgh$ al bajar) vuelve al bus y sube el voltaje:
$$ \Delta E=\tfrac12C(V_2^2-V_1^2) $$ # Si V₂ pasa del límite del driver, hace falta una resistencia de frenado o una batería que la absorba.

## Factores de seguridad razonables
|Par pico|1,3–1,5|
|Par eficaz|1,2–1,3|
|Velocidad|1,1–1,2|
|Batería baja|calcula con el voltaje **mínimo**|
!ojo Sobredimensionar tiene costo: un motor más pesado en el codo obliga a crecer el del hombro, y ese el de la base.

## Mantener quieto
Sostener una carga cuesta $I^2R$ sin hacer trabajo. Opciones: freno, contrapeso, resorte o un tornillo autobloqueante.

## Dimensionar en cadena
En un brazo se empieza por la muñeca: su motor es **carga** para el codo, y los dos lo son para el hombro. Suele hacer falta dar dos o tres vueltas al cálculo, porque cada cambio de peso modifica lo anterior. Anota todo en una tabla (masa, distancia, par pico, par eficaz, velocidad) y actualízala con cada pieza real que peses.

## No olvides
Ciclo de trabajo real, temperatura ambiente, altitud (−1 % por cada 100 m sobre 1000), vida del reductor y ruido.`,
form: [[R`v=1{,}5D/t,\ a=4{,}5D/t^2`, 'Perfil de tercios'], [R`T_m=J_mi\alpha+T_L/(i\eta)`, 'Par en el motor'], [R`T_{rms}=\sqrt{\sum T^2t/\sum t}`, 'Par eficaz'], [R`i_{opt}=\sqrt{J_L/J_m}`, 'Reducción de inercias iguales']],
ejemplo: { t: 'El hombro de un brazo de 3 kg', d: { m: 3, L: 0.4, ang: 90, tm: 0.8, tp: 0.7, i: 50, ef: 80, Jm: 100 }, c: ({ m, L, ang, tm, tp, i, ef, Jm }) => { const D = (ang * Math.PI) / 180, J = m * L * L, v = (1.5 * D) / tm, a = (4.5 * D) / (tm * tm), Tg = m * 9.81 * L, Ti = J * a, e = ef / 100, own = Jm * 1e-7 * i * a, T1 = own + (Tg + Ti) / (i * e), T2 = Tg / (i * e), T3 = -own + (Tg - Ti) / (i * e), T4 = T2, t = tm / 3; const rms = Math.sqrt((T1 * T1 * t + T2 * T2 * t + T3 * T3 * t + T4 * T4 * tp) / (tm + tp)); return { D, J, v, a, Tg, Ti, own: own * 1000, T1: T1 * 1000, T2: T2 * 1000, T3: T3 * 1000, rms: rms * 1000, n: (v * i * 30) / Math.PI, io: Math.sqrt(J / (Jm * 1e-7)), r: J / (i * i) / (Jm * 1e-7), P: Math.max(T1) * v * i, p13: T1 * 1300, r12: rms * 1200 }; }, x: R`
**Datos.** {{m}} kg a {{L}} m del eje. Sube {{ang}}° en {{tm}} s y espera {{tp}} s extendido. Reductor de {{i}}:1 con {{ef}} %. Motor de $J_m={{Jm}}$ g·cm².
**Movimiento.** $v_{max}={{v:2}}$ rad/s; $\alpha={{a:1}}$ rad/s².
**Carga.** $J_L=mL^2={{J:2}}$ kg·m². Inercia: {{Ti:2}} N·m. Gravedad (brazo horizontal, lo peor): {{Tg:1}} N·m.
**En el motor.** Acelerarse a sí mismo: {{own:1}} mN·m.
| Fase | Par |
|-|-|
| Acelera | {{T1:0}} mN·m |
| Velocidad constante | {{T2:0}} |
| Frena | {{T3:0}} |
| Espera extendido | {{T2:0}} |
**Pico.** {{T1:0}} × 1,3 = {{p13:0}} mN·m.
**Eficaz.** {{rms:0}} mN·m; × 1,2 = {{r12:0}} mN·m continuos.
**Velocidad.** {{n:0}} rpm.
**Inercias.** $J_L/i^2$ es {{r:0}} veces $J_m$; la óptima sería $i={{io:0}}$. Conviene subir la reducción a 80–100 si el motor alcanza la velocidad.
**Interpretación.** El pico y el eficaz son casi iguales: domina **la gravedad**. Un resorte o contrapeso que la compense reduciría el motor a menos de la mitad. Antes de comprar uno mayor, pregunta si puedes quitar carga.` },
lab: ['reductor', { i: 50, ef: 80, m: 3, L: 0.4, ang: 90, T: 0.8, Jm: 100, Tn: 0.35, nn: 4000, rep: 0.7 }, ['Reproduce el ejemplo y compara el par eficaz.', 'Mueve la reducción: busca el mínimo de par y vigila la velocidad.', 'Alarga la pausa: ¿qué límite mejora y cuál no?']],
ej: [
{ n: 1, g: (r) => ({ D: r.e(100, 1000, 50), t: r.e(5, 30, 5) / 10, m: r.e(1, 20), F: r.e(0, 40, 5) }), x: d => `Un carro de ${d.m} kg debe recorrer ${d.D} mm en ${f(d.t, 1)} s con perfil de tercios. La fricción es de ${d.F} N. ¿Qué velocidad y aceleración máximas? ¿Qué fuerza de arranque?`, p: [['v', '$v$', 'm/s'], ['a', '$a$', 'm/s²'], ['F2', 'Fuerza', 'N']], s: ({ D, t, m, F }) => { const a = (4.5 * D) / 1000 / (t * t); return { v: (1.5 * D) / 1000 / t, a, F2: m * a + F }; }, h: ['$v=1{,}5D/t$.', '$a=4{,}5D/t^2$.'], y: R`{{v:2}} m/s; {{a:2}} m/s²; {{F2:1}} N.`, m: [[({ D, t }) => ({ v: D / 1000 / t }), 'Esa es la media: la máxima es 1,5 veces mayor.']] },
{ n: 2, g: (r) => ({ a: r.e(2, 8), b: r.e(1, 3), c: r.e(1, 6), t1: r.e(1, 4) / 10, t2: r.e(2, 10) / 10, t4: r.e(2, 15) / 10 }), x: d => `Un ciclo exige ${d.a} N·m durante ${f(d.t1, 1)} s, ${d.b} N·m durante ${f(d.t2, 1)} s, −${d.c} N·m durante ${f(d.t1, 1)} s y reposo de ${f(d.t4, 1)} s. ¿Cuál es el par eficaz? ¿Qué par continuo pides con factor 1,2?`, p: [['r', 'Eficaz', 'N·m'], ['c', 'Continuo', 'N·m']], s: ({ a, b, c, t1, t2, t4 }) => { const q = Math.sqrt((a * a * t1 + b * b * t2 + c * c * t1) / (2 * t1 + t2 + t4)); return { r: q, c: 1.2 * q }; }, h: ['Eleva al cuadrado, pondera por tiempo, promedia y saca raíz.', 'El reposo cuenta en el tiempo.'], y: R`{{r:2}} N·m; motor de {{c:2}} N·m continuos o más.`, m: [[({ a, b, c, t1, t2 }) => ({ r: Math.sqrt((a * a * t1 + b * b * t2 + c * c * t1) / (2 * t1 + t2)) }), 'El reposo también enfría: inclúyelo en el tiempo.']] },
{ n: 3, g: (r) => ({ J: r.e(5, 100, 5), w: r.e(200, 1000, 50), C: r.de([470, 1000, 2200, 4700]), V: r.de([24, 36, 48]) }), x: 'Un volante de {{J}} ×10⁻⁴ kg·m² gira a {{w}} rad/s y se frena devolviendo el 70 % de su energía a un bus de {{V}} V con {{C}} µF. ¿Cuánta energía regresa? ¿A qué voltaje sube el bus si nada la absorbe?', p: [['E', 'Energía', 'J'], ['v', 'Voltaje', 'V']], s: ({ J, w, C, V }) => { const E = 0.7 * 0.5 * J * 1e-4 * w * w; return { E, v: Math.sqrt(V * V + (2 * E) / (C * 1e-6)) }; }, h: ['$E=0{,}7\\cdot\\tfrac12J\\omega^2$.', '$V_2=\\sqrt{V_1^2+2E/C}$.'], y: R`{{E:1}} J: el bus subiría a {{v:0}} V. Destruiría el driver: resistencia de frenado.`, m: [[({ J, w, C, V }) => { const E = 0.35 * J * 1e-4 * w * w; return { v: V + Math.sqrt((2 * E) / (C * 1e-6)) }; }, 'Se suman energías (V²), no voltajes.']] },
],
falla: { t: 'un robot que funciona en el taller y falla en la feria', x: 'Un brazo se probó 5 minutos sin problema. En la feria repite el ciclo sin pausa y a los 25 minutos el motor del hombro huele a quemado. El par de pico nunca pasó del permitido.', q: '¿Qué se omitió?', l: ['El pico', 'El par eficaz del ciclo continuo: el límite térmico tarda en aparecer', 'La velocidad', 'El color del motor'], ok: 1, si: 'La constante térmica de un motor es de 10 a 30 minutos. Las pruebas cortas no la ven.', no: ['Se cumplía.', '', 'No quema.', 'No.'] },
preg: [
{ q: 'Aumentar mucho la reducción…', o: ['siempre ayuda', 'baja el par de la carga, pero el motor gasta par en acelerarse a sí mismo', 'no cambia nada', 'mejora la velocidad'], ok: 1, si: 'Hay un óptimo.', no: '¿A qué aceleración gira el motor?' },
{ q: 'El límite térmico se comprueba con…', o: ['el par máximo', 'el par eficaz', 'el par medio', 'la potencia nominal'], ok: 1, si: 'El calor va con el cuadrado.', no: '¿Qué pasa con el par medio si acelera y frena igual?' },
{ q: 'Un brazo pasa el 80 % del tiempo quieto y extendido. La mejor mejora es…', o: ['un motor mayor', 'compensar la gravedad o poner un freno', 'más voltaje', 'otro encoder'], ok: 1, si: 'Quita la causa del calor.', no: '¿En qué se está gastando la energía?' },
],
explica: { q: 'Explica a un cliente por qué elegiste un motor que "parece pequeño" para su máquina.', claves: ['No trabaja a tope todo el tiempo: importa el promedio de calor.', 'Los picos cortos los soporta.', 'Uno más grande pesa, cuesta y se mueve a sí mismo.', 'Se comprobó pico, calor y velocidad con margen.'] },
uso: R`
- **Brazos:** se dimensiona de la muñeca a la base.
- **CNC y pórticos.**
- **Vehículos:** pendiente máxima y aceleración.
- **Prótesis:** cada gramo cuenta.`,
ref: [['norton', 'Par, inercia reflejada y perfiles'], ['hughes', 'Selección de accionamientos'], ['spong', 'Actuadores y transmisiones en robots']],
};
