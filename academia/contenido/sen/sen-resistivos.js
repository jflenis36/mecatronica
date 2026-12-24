import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Una liga estirada se vuelve más larga y más delgada. Si fuera un alambre, la electricidad tendría que recorrer un camino más largo y más estrecho: **más resistencia**. Mides ese cambio y sabes cuánto se estiró, y de ahí qué fuerza la estiró.

Potenciómetros, galgas, termistores, fotorresistencias: todos convierten el mundo en ohmios. El arte está en leer bien un cambio de una parte en mil.`,
teoria: R`
## La familia
| Sensor | Qué cambia | Sensibilidad |
|-|-|-|
| Potenciómetro | posición del cursor | enorme; se desgasta |
| Galga metálica | deformación | $GF\approx2$ |
| Galga semiconductora | deformación | $GF\approx100$; deriva térmica |
| Pt100 / Pt1000 | temperatura | 0,385 %/°C; estable |
| NTC | temperatura | −4 %/°C; muy curvo |
| LDR | luz | décadas; lento |
| FSR | presión | baratísimo; ±25 % |

## La galga, desde la geometría
De $R=\rho L/A$, con volumen casi constante:
$$ \frac{\Delta R}{R}=\underbrace{(1+2\nu)}_{\approx1{,}6}\varepsilon+\frac{\Delta\rho}{\rho}=GF\,\varepsilon $$ # GF ≈ 2 en metal. Con ε = 1000 µε, el cambio es 0,2 %: 0,24 Ω en 120.
Leer eso con un divisor es inútil: hace falta un [puente de Wheatstone](#/leccion/pot-instrumentacion).
$$ \frac{V_o}{V_{ex}}=\frac{GF\,\varepsilon}{4}\,n $$ # n = número de galgas activas: 1 (cuarto), 2 (medio), 4 (completo). El puente completo además cancela la temperatura.

## Celda de carga
Un cuerpo de aluminio con cuatro galgas donde la deformación es máxima: dos en tracción y dos en compresión. Se especifica en **mV/V**: una de 2 mV/V a 5 V entrega 10 mV a plena carga. Se lee con un ADC de 24 bits.
Limitaciones: **fluencia lenta** (creep), histéresis, y sensibilidad a fuerzas fuera de eje.

## NTC
$$ R=R_0\,e^{B\left(\frac1T-\frac1{T_0}\right)}\ \Rightarrow\ T=\left[\frac1{T_0}+\frac1B\ln\frac R{R_0}\right]^{-1} $$ # Temperaturas en **kelvin**. T₀ = 298,15 K.
En un divisor, la mejor resistencia fija es la que iguala a la NTC en el centro del rango: ahí la curva es más recta y sensible.
**Autocalentamiento:** $\Delta T=P/\delta$. Con 1 mW y δ = 2 mW/°C, medio grado de error. Se usa corriente pequeña o por pulsos.

## Carga del cursor
Un potenciómetro con resistencia $R_p$ leído por una entrada $R_c$ deja de ser lineal. Con el cursor en $x$:
$$ \frac{V_o}{V}=\frac{x}{1+x(1-x)R_p/R_c} $$ # Con Rc ≥ 100 Rp, el error es menor de 0,25 %.

## Ratiométrico: la fuente no importa
Si el sensor y el ADC comparten la referencia, las variaciones de la fuente se cancelan. Úsalo siempre que puedas.

## Tres errores que verás
- **Hilos largos:** a tres o cuatro hilos en Pt100.
- **Galga mal pegada:** mide el pegamento.
- **Cero que se mueve:** tarar no arregla la **ganancia**; calibra con dos pesos conocidos.`,
form: [[R`\Delta R/R=GF\,\varepsilon`, 'Galga'], [R`V_o/V_{ex}=n\,GF\,\varepsilon/4`, 'Puente con n galgas activas'], [R`T=[1/T_0+\ln(R/R_0)/B]^{-1}`, 'NTC'], [R`R\approx R_0(1+\alpha T)`, 'Pt100 (α = 0,00385)']],
ejemplo: { t: 'Una balanza de 5 kg con una viga de aluminio', d: { M: 5, L: 60, b: 12, h: 5, E: 70, V: 5, G: 128 }, c: ({ M, L, b, h, E, V, G }) => { const F = M * 9.81, m = F * L / 1000, W = (b * h * h) / 6, s = (m * 1000) / W, e = s / (E * 1000) * 1e6, vo = (V * 1000 * 2 * e) / 1e6, u = vo / 5000; return { F, m, W, s, e, vo, mv: vo / V, vg: vo * G / 1000, u: u * 1000, n: (vo * G / 1000) / 5000 * 1e6, fs: 270 / s, r: 1 / (u * 1000) * 0.05 }; }, x: R`
**Datos.** Viga en voladizo de aluminio ($E={{E}}$ GPa), {{b}}×{{h}} mm. La carga máxima, {{M}} kg, actúa a {{L}} mm de las galgas. Puente completo a {{V}} V, GF = 2.
**Incógnita.** Señal por gramo.

**Momento.** $M=5\times9{,}81\times0{,}060={{m:2}}$ N·m.
**Esfuerzo.** $\sigma=\dfrac{M}{bh^2/6}=\dfrac{ {{m:2}} }{ {{W:0}}\text{ mm}^3 }={{s:0}}$ MPa. Factor de seguridad {{fs:1}} para 6061-T6.
**Deformación.** $\varepsilon=\sigma/E={{e:0}}$ µε. En el rango recomendado (500–1500).
**Salida.** Puente completo, $n=4$: $V_o=V_{ex}\,GF\,\varepsilon={{vo:2}}$ mV, es decir, {{mv:2}} mV/V.
**Por gramo.** {{u:2}} µV. Con un ruido de 50 nV en el ADC, la resolución ronda {{r:3}} g.
**Interpretación.** Una viga más delgada daría más señal y menos margen: el diseño es un compromiso entre **sensibilidad y seguridad**. Y la exactitud no será de centésimas de gramo: la limitan la fluencia lenta y la temperatura.` },
lab: ['sensor', { t: 'ntc', T: 25, R0: 10, B: 3950, Rf: 10, b: 10, tol: 0, cal: 'no' }, ['Recorre la temperatura: ¿dónde es más sensible el divisor?', 'Cambia la resistencia fija para medir mejor cerca de 80 °C.', 'Pon 3 % de tolerancia y compara calibrar con uno y con dos puntos.']],
ej: [
{ n: 1, g: (r) => ({ e: r.e(200, 2000, 100), G: r.de([2, 2.1]), n: r.de([1, 2, 4]), V: r.de([3.3, 5, 10]) }), x: d => `Un puente alimentado con ${f(d.V, 1)} V tiene ${d.n} ${d.n > 1 ? 'galgas activas' : 'galga activa'} de GF = ${f(d.G, 1)}. La deformación es ${d.e} µε. ¿Qué voltaje entrega?`, p: [['v', '$V_o$', 'mV']], s: ({ e, G, n, V }) => ({ v: (V * n * G * e * 1e-6 * 1000) / 4 }), h: ['$V_o=V_{ex}\\,n\\,GF\\,\\varepsilon/4$.'], y: R`{{v:3}} mV.`, m: [[({ e, G, n, V }) => ({ v: (V * n * G * e) / 1000 }), 'Falta dividir entre 4: cada galga es una de las cuatro ramas.']] },
{ n: 2, g: (r) => ({ R0: r.de([10, 47, 100]), B: r.de([3380, 3435, 3950]), T: r.e(-10, 90, 5) }), x: d => `Una NTC de ${d.R0} kΩ a 25 °C y B = ${d.B} K está a ${d.T} °C. ¿Qué resistencia presenta?`, p: [['R', '$R$', 'kΩ']], s: ({ R0, B, T }) => ({ R: R0 * Math.exp(B * (1 / (T + 273.15) - 1 / 298.15)) }), h: ['Pasa a kelvin.', '$R=R_0e^{B(1/T-1/T_0)}$.'], y: R`{{R:2}} kΩ.`, m: [[({ R0, B, T }) => ({ R: R0 * Math.exp(B * (1 / 298.15 - 1 / (T + 273.15))) }), 'Signo invertido: al calentarse, la NTC baja.']] },
{ n: 3, g: (r) => ({ x: r.e(20, 80, 5), P: r.de([10, 50, 100]), c: r.de([50, 100, 200, 500]) }), x: 'Un potenciómetro de {{P}} kΩ con el cursor al {{x}} % se conecta a una entrada de {{c}} kΩ. ¿Qué fracción de la alimentación se lee? ¿Qué error comete respecto a la escala completa?', p: [['v', 'Lectura', '%', 0.01], ['e', 'Error', '% de escala', 0.05]], s: ({ x, P, c }) => { const q = x / 100, v = q / (1 + (q * (1 - q) * P) / c); return { v: 100 * v, e: x - 100 * v }; }, h: ['La salida del divisor ve $R_{th}=x(1-x)R_p$.', '$v=x/(1+x(1-x)R_p/R_c)$.'], y: R`Lee {{v:2}} %: {{e:2}} % de escala por debajo. Un seguidor de voltaje lo elimina.`, m: [[({ x, P, c }) => ({ v: (x * c) / (c + P) }), 'La resistencia de Thévenin no es $R_p$: es $x(1-x)R_p$.']] },
],
falla: { t: 'una balanza que cambia con el día', x: 'Una balanza se tara cada mañana. A primera hora pesa bien; por la tarde, con el sol encima, el cero está corrido 40 g. Usa **una** galga y tres resistencias fijas.', q: '¿Qué corregirías?', l: ['Tarar más fuerte', 'Usar medio puente o puente completo, para que la temperatura afecte ramas opuestas por igual', 'Un ADC de más bits', 'Subir la alimentación'], ok: 1, si: 'Con una sola galga, el cambio térmico es indistinguible de un peso. Un puente completo lo cancela por simetría.', no: ['Volverá a moverse.', '', 'Leerá el error con más decimales.', 'Aumenta la señal y el error a la vez.'] },
preg: [
{ q: '¿Por qué un puente completo es mejor que un cuarto de puente?', o: ['Es más barato', 'Da 4 veces más señal y compensa la temperatura', 'Usa menos cables', 'No necesita calibrarse'], ok: 1, si: 'Señal y simetría.', no: 'Cuenta las galgas activas.' },
{ q: 'Una NTC lee medio grado de más siempre. Una causa posible:', o: ['el B', 'la calienta su propia corriente', 'la gravedad', 'el ADC'], ok: 1, si: 'Baja la corriente o mide por pulsos.', no: '¿Qué hace una resistencia con corriente?' },
{ q: 'Medida ratiométrica es…', o: ['medir dos veces', 'usar la misma referencia para el sensor y el ADC', 'dividir entre 2', 'usar dos sensores'], ok: 1, si: 'La variación de la fuente se cancela.', no: 'Numerador y denominador varían juntos.' },
],
explica: { q: 'Explica cómo un alambre pegado a una viga puede pesar una manzana.', claves: ['La manzana dobla la viga una pizca.', 'El alambre se estira con ella: más largo y delgado.', 'Su resistencia sube una parte en mil.', 'Un circuito que compara cuatro alambres convierte esa pizca en un número.'] },
uso: R`
- **Básculas y celdas de par** en robots.
- **Impresoras 3D:** termistor del extrusor.
- **Ensayos de estructuras:** galgas.
- **Mandos:** potenciómetros (cada vez más, sensores Hall).`,
ref: [['fraden', 'Sensores de temperatura, deformación y fuerza'], ['norton', 'Medida de deformación en piezas']],
};
