import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Un burro sigue una zanahoria colgada delante de su nariz. Si la zanahoria siempre se mantiene a la distancia justa, corre parejo y con toda su fuerza. En un motor sin escobillas el burro es un imán y la zanahoria, un campo magnético que la electrónica mueve. **Dónde** ponerla en cada instante es todo el arte.`,
teoria: R`
## Al revés que el de escobillas
Los imanes giran; las bobinas (tres fases) están quietas, pegadas a la carcasa, y se enfrían bien. No hay conmutador: lo hace el inversor.
|**Outrunner**|gira la carcasa; mucho par, menos vueltas: drones, articulaciones|
|**Inrunner**|gira el eje; veloz y con poca inercia|
Con $p$ **pares** de polos:
$$ \theta_e=p\,\theta_m,\qquad f_e=\frac{p\,n}{60} $$ # Siete pares a 6000 rpm: 700 Hz eléctricos.

## KV, Kt y las trampas del catálogo
$$ K_t\,[\text{N·m/A}]\approx\frac{8{,}27}{KV\,[\text{rpm/V}]} $$ # 60/(2π)·√3/2. Con otras convenciones aparece 9,55. Verifica siempre cuál usa el fabricante.
KV alto no es "más potente": es menos vueltas de alambre, más rápido y con menos par **por amperio**. El motor es el mismo.

## Dos formas de alimentarlo
**Seis pasos (trapezoidal).** Dos fases conducen y una descansa; tres sensores Hall dicen cuándo cambiar. El campo salta de 60 en 60°, y el ángulo entre campo e imán oscila entre 60° y 120°:
$$ T\propto\sin\delta\ \Rightarrow\ \text{rizado de par}\approx13\,\% $$
Simple y bueno a alta velocidad.
**FOC (control vectorial).** Mantiene el campo **exactamente** a 90° del imán, siempre. Par suave, silencio y eficiencia.

## FOC sin miedo
Tres corrientes que suman cero son un **vector** en el plano. Clarke lo expresa en dos ejes fijos; Park gira esos ejes con el rotor:
$$ \begin{bmatrix}i_d\\i_q\end{bmatrix}=\begin{bmatrix}\cos\theta_e&\sin\theta_e\\-\sin\theta_e&\cos\theta_e\end{bmatrix}\begin{bmatrix}i_\alpha\\i_\beta\end{bmatrix} $$ # Vistas desde el rotor, las senoides se vuelven dos números constantes.
|$i_q$|a 90° del imán: hace **par**, $T=\tfrac32p\lambda\,i_q$|
|$i_d$|alineado con el imán: no hace par. Se manda a cero|
Con dos PI simples se controla la corriente, igual que en un motor DC. Luego Park inverso y PWM vectorial.
**Debilitamiento de campo:** $i_d<0$ reduce el flujo aparente y permite girar más allá de la velocidad nominal, perdiendo par.

## Saber dónde está el rotor
|Hall|barato; 60° de resolución|
|Encoder magnético absoluto|12–14 bits; lo normal en robots|
|Sin sensor|mide la contraelectromotriz en la fase libre; **no funciona parado**|
Un error $\epsilon$ de ángulo eléctrico deja solo $\cos\epsilon$ del par. Un grado mecánico de error, con 21 pares de polos, son 21° eléctricos.
!uso Todo control FOC empieza por **calibrar** el ángulo cero: se energiza una fase, el rotor se alinea y se anota la lectura.

## Actuadores de baja reducción
Motor plano de mucho par + reducción de 6:1 a 10:1: se puede mover a mano (*backdrivable*) y estimar la fuerza con la corriente. Por eso los cuadrúpedos saltan sin romperse.`,
form: [[R`f_e=p\,n/60`, 'Frecuencia eléctrica'], [R`K_t\approx8{,}27/KV`, 'Constante de par'], [R`T=\tfrac32p\lambda i_q`, 'Par en FOC'], [R`T=T_0\cos\epsilon`, 'Par con error de ángulo']],
ejemplo: { t: 'Un motor de dron convertido en articulación', d: { KV: 100, p: 21, R: 0.1, I: 20, i: 9, V: 24, eps: 0.5, Rth: 1.5 }, c: ({ KV, p, R, I, i, V, eps, Rth }) => { const Kt = 8.27 / KV, T = Kt * I, P = 1.5 * R * 0.5 * I * I * 2; return { Kt, T, Ts: T * i * 0.95, n: (KV * V * 0.9) / i, fe: (p * KV * V * 0.9) / 60, P, dT: P * Rth, er: p * eps, per: 100 * (1 - Math.cos((p * eps * Math.PI) / 180)), F: (T * i * 0.95) / 0.2, It: 25 / (Kt * i * 0.95), Pt: 1.5 * R * (25 / (Kt * i * 0.95)) ** 2 }; }, x: R`
**Datos.** Motor de KV = {{KV}}, {{p}} pares de polos, $R={{R}}$ Ω por fase, {{V}} V. Reductor planetario de {{i}}:1 (95 %).
**Constante de par.** $K_t=8{,}27/100={{Kt:4}}$ N·m/A.
**Con {{I}} A de $i_q$.** Motor: {{T:2}} N·m; salida: **{{Ts:1}} N·m**, es decir {{F:0}} N en una pierna de 20 cm.
**Velocidad.** Máxima en la salida (con 90 % del voltaje): {{n:0}} rpm. Frecuencia eléctrica: {{fe:0}} Hz.
**Calor.** Con corrientes senoidales de pico $I$: $P=\tfrac32RI^2={{P:0}}$ W. Con {{Rth}} °C/W, subiría {{dT:0}} °C: solo sostenible unas decenas de segundos.
**Sensor.** Un imán descentrado mete {{eps}}° mecánicos de error: {{er:1}}° eléctricos. Se pierde {{per:1}} % del par, y ese rizado se repite cada vuelta.
**Sostener 25 N·m** exigiría {{It:1}} A y {{Pt:0}} W solo para estar quieto.
**Interpretación.** Un motor puede empujar sin moverse, pero lo paga con calor. Por eso los robots con patas procuran estar de pie con las rodillas casi estiradas: menos brazo de palanca, menos corriente.` },
lab: ['foc', { m: 'foc', I: 6, de: 0, pp: 7, kt: 8, T: 0.2, err: 0 }, ['Compara el par de seis pasos con el de FOC: mira el rizado.', 'Mete 30° de error en el sensor: ¿qué parte del par se pierde?', 'Mueve el ángulo del campo: ¿cuándo el par cambia de signo?']],
ej: [
{ n: 1, g: (r) => ({ KV: r.e(50, 2500, 50), p: r.de([4, 7, 11, 14, 21]), V: r.de([11.1, 14.8, 22.2, 24, 48]) }), x: d => `Un motor de KV = ${d.KV} y ${d.p} pares de polos se alimenta con ${f(d.V, 1)} V. ¿Qué velocidad alcanza en vacío, qué frecuencia eléctrica y qué $K_t$ (usa 8,27/KV)?`, p: [['n', 'Vacío', 'rpm'], ['f', '$f_e$', 'Hz'], ['k', '$K_t$', 'mN·m/A']], s: ({ KV, p, V }) => ({ n: KV * V, f: (p * KV * V) / 60, k: 8270 / KV }), h: ['$n=KV\\cdot V$.', '$f_e=pn/60$.'], y: R`{{n:0}} rpm, {{f:0}} Hz y {{k:2}} mN·m/A.`, m: [[({ KV, V }) => ({ f: (KV * V) / 60 }), 'Falta multiplicar por los pares de polos.']] },
{ n: 2, g: (r) => ({ a: r.e(-10, 10), b: r.e(-10, 10), t: r.e(0, 350, 10) }), x: 'Las corrientes en ejes fijos son $i_\\alpha={{a}}$ A e $i_\\beta={{b}}$ A, con ángulo eléctrico de {{t}}°. ¿Cuánto valen $i_d$ e $i_q$?', p: [['d', '$i_d$', 'A'], ['q', '$i_q$', 'A']], piso: { d: 0.06, q: 0.06 }, s: ({ a, b, t }) => { const T = (t * Math.PI) / 180; return { d: a * Math.cos(T) + b * Math.sin(T), q: -a * Math.sin(T) + b * Math.cos(T) }; }, h: ['Transformación de Park.'], y: R`$i_d={{d:2}}$ A, $i_q={{q:2}}$ A. Solo la segunda hace par.`, m: [[({ a, b, t }) => { const T = (t * Math.PI) / 180; return { d: a * Math.cos(T) - b * Math.sin(T), q: a * Math.sin(T) + b * Math.cos(T) }; }, 'Esa es la transformación inversa (del rotor a los ejes fijos).']] },
{ n: 3, g: (r) => ({ p: r.de([7, 11, 14, 21]), e: r.e(1, 25) / 10, T: r.e(5, 40, 5) / 10 }), x: d => `Un motor de ${d.p} pares de polos da ${f(d.T, 1)} N·m con la orientación perfecta. El encoder tiene ${f(d.e, 1)}° mecánicos de error. ¿Qué error eléctrico es? ¿Qué par queda? ¿Qué error mecánico máximo permite conservar el 95 %?`, p: [['a', 'Eléctrico', '°'], ['T2', 'Par', 'N·m'], ['m', 'Máximo', '° mecánicos']], s: ({ p, e, T }) => ({ a: p * e, T2: T * Math.cos((p * e * Math.PI) / 180), m: (Math.acos(0.95) * 180) / Math.PI / p }), h: ['$\\epsilon_e=p\\,\\epsilon_m$.', '$T=T_0\\cos\\epsilon_e$.'], y: R`{{a:1}}°; {{T2:2}} N·m; hasta {{m:2}}° mecánicos.`, m: [[({ p, e, T }) => ({ m: (Math.acos(0.95) * 180) / Math.PI }), 'Ese es el eléctrico: divide entre $p$.']] },
],
falla: { t: 'un motor que vibra y no arranca', x: 'Un BLDC con ESC sin sensor funciona en un dron. Puesto en una rueda de robot, tartamudea al arrancar con carga y a veces gira al revés.', q: '¿Por qué?', l: ['El motor está dañado', 'Parado no hay contraelectromotriz: el ESC no sabe dónde está el rotor', 'Falta voltaje', 'La rueda es redonda'], ok: 1, si: 'Una hélice no opone par al arrancar; una rueda sí. Hace falta sensor Hall o encoder.', no: ['En el dron funciona.', '', 'Con más voltaje tartamudea más fuerte.', 'No es la causa.'] },
preg: [
{ q: 'Con FOC la corriente $i_d$ normalmente se mantiene en…', o: ['el máximo', 'cero', 'igual a $i_q$', 'negativa siempre'], ok: 1, si: 'Solo calienta. Se usa negativa para pasar de la velocidad nominal.', no: '¿Hace par un campo alineado con el imán?' },
{ q: 'Dos motores iguales de tamaño, KV 500 y KV 1000. Con la misma potencia de calor…', o: ['el de 500 da el doble de par', 'dan prácticamente el mismo par', 'el de 1000 da el doble', 'no se puede comparar'], ok: 1, si: 'El de 1000 necesita el doble de corriente, pero tiene la cuarta parte de resistencia.', no: 'Compara $K_t/\\sqrt R$.' },
{ q: 'Más pares de polos significan…', o: ['más par con menos hierro, y mayor frecuencia eléctrica', 'más velocidad', 'menos bobinas', 'más ruido siempre'], ok: 0, si: 'El inversor debe conmutar más rápido.', no: 'Mira $f_e=pn/60$.' },
],
explica: { q: 'Explica con el burro y la zanahoria qué hace el control vectorial.', claves: ['El campo de las bobinas es la zanahoria; el imán, el burro.', 'La fuerza es máxima cuando va un cuarto de vuelta adelante.', 'Si va muy cerca o muy lejos, se desperdicia.', 'La electrónica mide dónde está el imán y recoloca el campo miles de veces por segundo.'] },
uso: R`
- **Drones y vehículos eléctricos.**
- **Cuadrúpedos y humanoides:** baja reducción.
- **Gimbales** de cámara.
- **Ventiladores y discos** silenciosos.`,
ref: [['hughes', 'Motores sin escobillas y de imán permanente'], ['krause', 'Máquinas síncronas y transformaciones de referencia'], ['mohan', 'Inversores trifásicos']],
};
