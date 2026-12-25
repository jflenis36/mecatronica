const R = String.raw;
export default {
idea: R`
Todo lo que trabaja se calienta. Un motor, un regulador, una caja de engranajes: la energía que no salió como querías se quedó como calor. La pregunta de ingeniería no es si se calentará, sino **hasta cuánto** y por dónde se irá ese calor.

La termodinámica lleva la contabilidad (cuánto) y la transferencia de calor dice la velocidad (qué tan rápido).`,
teoria: R`
## Temperatura, calor y energía interna
La **temperatura** mide la agitación de las moléculas; el **calor** es energía que pasa de lo caliente a lo frío. Un objeto no "tiene calor".
$$ Q=mc\,\Delta T,\qquad Q=mL $$ # Primera: calentar. Segunda: cambiar de fase sin cambiar de temperatura.
El agua ($c=4186$ J/kg·K) necesita cerca de 11 veces más energía por kilo que el cobre (385).

## Primera ley: el balance
$$ \Delta U=Q-W $$ # Q entra al sistema, W es el trabajo que el sistema hace hacia afuera.
Es la conservación de la energía con el calor incluido. En un gas, $W=\int p\,dV$.

## Gas ideal
$$ pV=nRT=mR_{esp}T $$ # Con presión absoluta y temperatura en kelvin. Para el aire, R = 287 J/(kg·K).
Compresión lenta (isoterma): $pV$ constante. Compresión rápida (adiabática): $pV^{1{,}4}$ constante, y el gas se calienta. Por eso se calienta un inflador, y se congela la válvula al vaciar un tanque.

## Segunda ley: por qué no todo sirve
El calor fluye solo de caliente a frío. Ninguna máquina que use calor supera a la de Carnot:
$$ \eta_{max}=1-\frac{T_f}{T_c} $$ # Temperaturas en kelvin.
La energía eléctrica es de primera calidad: se vuelve calor al 100 %, pero el camino inverso está limitado.

## Los tres caminos del calor
$$ \dot Q_{cond}=\frac{kA}{L}\Delta T,\qquad\dot Q_{conv}=hA\,\Delta T,\qquad\dot Q_{rad}=\varepsilon\sigma A(T_1^4-T_2^4) $$ # Fourier, Newton y Stefan-Boltzmann (σ = 5,67×10⁻⁸ W/m²K⁴).
|$k$|conductividad: cobre 390, aluminio 200, PLA 0,13, aire 0,026|W/(m·K)|
|$h$|convección: aire quieto 5–10, ventilador 25–100, agua 500 o más|W/(m²·K)|

## Resistencia térmica: el circuito del calor
Escribe cada camino como $\Delta T=\dot Q\,R$. Es la ley de Ohm con temperatura en lugar de voltaje y vatios en lugar de amperios:
$$ R_{cond}=\frac{L}{kA},\quad R_{conv}=\frac1{hA},\qquad T_j=T_a+P\,(R_{jc}+R_{cs}+R_{sa}) $$ # Del chip a su cápsula, de ahí al disipador y de ahí al aire: resistencias en serie.
Una resistencia grande en la cadena domina. Entre un chip y su disipador hay aire atrapado: la pasta térmica reemplaza ese aire por algo 50 veces mejor conductor.

## Tiempo de calentamiento
Con la capacidad $C=mc$, un cuerpo sigue un primer orden: $\tau=R\,C$. Un motor puede dar el doble de par unos segundos porque su $\tau$ es de minutos. Esa es la diferencia entre corriente **pico** y **continua**.`,
form: [[R`Q=mc\Delta T`, 'Calor sensible'], [R`pV=mRT`, 'Gas ideal'], [R`T_j=T_a+P\sum R_{th}`, 'Cadena térmica'], [R`\tau=R_{th}\,mc`, 'Constante de tiempo térmica']],
ejemplo: { t: '¿Aguanta el regulador sin disipador?', d: { Vi: 12, Vo: 5, I: 0.4, ja: 65, jc: 5, cs: 0.5, Ta: 35, mx: 125 }, c: ({ Vi, Vo, I, ja, jc, cs, Ta, mx }) => { const P = (Vi - Vo) * I, ob = mx - 20; return { P, T1: Ta + P * ja, rt: (ob - Ta) / P, sa: (ob - Ta) / P - jc - cs, ob, ef: (100 * Vo) / Vi, A: 1 / (10 * ((ob - Ta) / P - jc - cs)) * 1e4 }; }, x: R`
**Datos.** Un regulador lineal baja de {{Vi}} a {{Vo}} V con {{I}} A. $R_{ja}={{ja}}$ °C/W sin disipador, $R_{jc}={{jc}}$ °C/W, ambiente a {{Ta}} °C y límite de {{mx}} °C.
**Incógnita.** ¿Necesita disipador? ¿De cuánto?

**Calor.** $P=(V_i-V_o)I={{P:1}}$ W.
**Sin disipador.** $T_j={{Ta}}+{{P:1}}\times{{ja}}={{T1:0}}$ °C. Se apaga o se quema.
**Con disipador.** Meta de {{ob}} °C, dejando 20 °C de margen:
$$ R_{total}\le\frac{ {{ob}}-{{Ta}} }{ {{P:1}} }={{rt:1}}\ ^\circ\text{C/W}\;\Rightarrow\;R_{sa}\le{{rt:1}}-{{jc}}-{{cs}}={{sa:1}}\ ^\circ\text{C/W} $$
**Área.** Con aire quieto ($h\approx10$), $A=1/(hR)\approx{{A:0}}$ cm² de aleta.
**Interpretación.** Solo el {{ef:0}} % de la energía llega a la carga. Antes de poner un disipador, pregunta si un convertidor conmutado, con 90 %, no resolvería el problema de raíz.` },
lab: ['termico', { P: 10, jc: 1.5, cs: 0.5, sa: 5, Cs: 60, Ta: 25, max: 150 }, ['Mira en qué tramo de la cadena se pierde la mayor diferencia de temperatura. Ese es el que conviene mejorar.', 'Baja la resistencia del disipador como si pusieras un ventilador.', 'Aumenta la capacidad térmica. ¿Cambia la temperatura final o solo el tiempo?']],
ej: [
{ n: 1, g: (r) => ({ m: r.e(50, 400, 25), P: r.e(5, 40, 5), t: r.e(20, 120, 10) }), x: 'Un disipador de aluminio de {{m}} g ($c=900$ J/kg·K) recibe {{P}} W. Sin perder calor al aire, ¿cuánto sube su temperatura en {{t}} s?', p: [['d', '$\\Delta T$', '°C']], s: ({ m, P, t }) => ({ d: (P * t) / ((m / 1000) * 900) }), h: ['$Q=Pt$ y $Q=mc\\Delta T$.'], y: R`$\Delta T=\frac{ {{P}}\cdot{{t}} }{ {{m}}\times10^{-3}\cdot900 }={{d:2}}$ °C. Es el peor caso: en la realidad parte se va al aire.`, m: [[({ m, P, t }) => ({ d: (P * t) / (m * 900) }), 'La masa va en kilogramos.']] },
{ n: 2, g: (r) => ({ V: r.e(5, 50, 5), p: r.e(6, 10), T: r.e(15, 30, 5), q: r.e(2, 5) }), x: 'Un tanque de {{V}} L tiene aire a {{p}} bar manométricos y {{T}} °C (atmósfera: 1 bar). ¿Qué masa de aire contiene? Si se usa hasta bajar a {{q}} bar a la misma temperatura, ¿cuántos litros de aire libre (a 1 bar) salieron?', p: [['m', 'Masa', 'g'], ['L', 'Aire libre', 'L']], s: ({ V, p, T, q }) => ({ m: (((p + 1) * 1e5 * V) / 1000 / (287 * (T + 273.15))) * 1000, L: V * (p - q) }), h: ['Usa presión absoluta (manométrica + 1) y kelvin.', 'A temperatura constante, los litros libres son $V\\,\\Delta p$ en bar.'], y: R`$m=\frac{pV}{RT}={{m:1}}$ g. Salieron $ {{V}}\times({{p}}-{{q}})={{L}}$ L de aire libre.`, m: [[({ V, p, T }) => ({ m: ((p * 1e5 * V) / 1000 / (287 * (T + 273.15))) * 1000 }), 'Usaste la presión manométrica: la ley del gas exige la absoluta.']] },
{ n: 3, g: (r) => ({ P: r.e(10, 40, 5), h: r.e(20, 60, 10), A: r.e(200, 500, 50), m: r.e(150, 500, 50), T: r.e(20, 35, 5) }), x: 'Un motor disipa {{P}} W de calor. Su carcasa tiene {{A}} cm² y con ventilador $h={{h}}$ W/m²K. Pesa {{m}} g ($c\\approx450$ J/kg·K). Ambiente a {{T}} °C. Halla la temperatura final, la constante de tiempo y la temperatura tras 5 minutos de encendido.', p: [['F', 'Final', '°C'], ['t', '$\\tau$', 's'], ['x', 'A los 5 min', '°C']], s: ({ P, h, A, m, T }) => { const R = 1 / (h * A * 1e-4), t = R * (m / 1000) * 450, F = T + P * R; return { F, t, x: T + P * R * (1 - Math.exp(-300 / t)), R }; }, h: ['$R=1/(hA)$ con el área en m².', '$\\tau=R\\,mc$ y luego la respuesta de primer orden.'], y: R`$R={{R:2}}$ °C/W. Final: {{F:1}} °C. $\tau={{t:0}}$ s. A los 300 s: $ {{T}}+\Delta T(1-e^{-300/\tau})={{x:1}}$ °C.`, m: [[({ P, h, A }) => ({ F: P / (h * A * 1e-4) }), 'Esa es la subida: falta sumar la temperatura ambiente.']] },
],
falla: { t: 'un disipador enorme que no enfría', x: 'Un transistor con cápsula de plástico y $R_{jc}=1$ °C/W se atornilla a un gran bloque de aluminio, sin pasta y con una lámina de plástico de 1 mm para aislarlo. Se sobrecalienta igual.', q: '¿Dónde está el problema?', l: ['El aluminio debería ser cobre', 'El bloque es demasiado grande', 'La lámina de plástico y el aire atrapado son una resistencia térmica enorme en serie', 'El transistor no disipa por la cápsula'], ok: 2, si: 'Para 2 cm² y $k=0{,}2$: $R=\\frac{0{,}001}{0{,}2\\times2\\times10^{-4}}=25$ °C/W. Ningún disipador compensa eso. Se usa mica o silicona de 0,1 mm con pasta.', no: ['Con cobre la mejora sería mínima: no es el eslabón malo.', 'Más área no estorba, simplemente no se aprovecha.', '', 'Justamente disipa por ahí, y el camino está bloqueado.'] },
preg: [
{ q: 'Tocas una mesa de metal y una de madera a la misma temperatura. ¿Por qué el metal se siente más frío?', o: ['Está más frío', 'Se lleva el calor de tu mano más rápido', 'Tiene menos calor adentro', 'Refleja el calor'], ok: 1, si: 'Tu piel siente flujo de calor, no temperatura. El metal tiene mayor conductividad.', no: 'Un termómetro marcaría lo mismo en las dos.' },
{ q: 'Un motor admite 5 A continuos y 15 A durante 10 s. ¿Por qué?', o: ['Porque los cables son gruesos', 'Porque su masa tarda minutos en calentarse', 'Porque a 15 A calienta menos', 'Porque el imán se adapta'], ok: 1, si: 'A 15 A genera 9 veces más calor, pero diez segundos son poco frente a su constante de tiempo.', no: 'El calor crece con el cuadrado de la corriente; lo que lo salva es la inercia térmica.' },
{ q: 'Una cadena térmica tiene 1, 0,5 y 12 °C/W. ¿Qué conviene mejorar?', o: ['La de 1', 'La de 0,5', 'La de 12', 'Las tres por igual'], ok: 2, si: 'Bajar la de 12 a 6 quita casi la mitad del calentamiento. Eliminar las otras dos quita solo el 11 %.', no: 'En serie domina la mayor.' },
],
explica: { q: 'Explica cómo sale el calor de un chip hasta el aire usando la comparación con un circuito eléctrico.', claves: ['La temperatura es como el voltaje y los vatios como la corriente.', 'Cada material o superficie en el camino es una resistencia.', 'Las que están una tras otra se suman, y la más grande decide.', 'La masa funciona como un capacitor: no cambia la temperatura final, solo cuánto tarda.'] },
uso: R`
- **Drivers y reguladores:** calcula $T_j$ antes de fabricar la tarjeta.
- **Motores:** el límite real de par continuo es térmico.
- **Impresión 3D:** el PLA se ablanda cerca de 60 °C; un soporte de motor caliente necesita otro material.
- **Neumática:** comprimir calienta y condensa agua; por eso hay secadores.`,
ref: [['cengel', 'Leyes de la termodinámica y gases ideales'], ['incropera', 'Conducción, convección y resistencias térmicas']],
};
