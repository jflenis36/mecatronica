import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Una cucaracha corre a cincuenta cuerpos por segundo sobre un suelo lleno de obstáculos. Si calculara cada paso, su cerebro tardaría más en decidir que la pata en llegar. **No calcula.** Las patas están construidas para que el tropiezo se corrija solo.

Copiar a la naturaleza no es ponerle cara de perro a un robot. Es preguntar **qué principio** la hace funcionar, y si sirve a tu escala.`,
teoria: R`
## Principio, no apariencia
Los aviones no baten las alas. La inspiración útil separa tres cosas: la **función** (volar), el **principio** (sustentación por circulación) y la **solución** del animal (plumas y músculo), que carga con su historia evolutiva. La evolución no optimiza: encuentra algo suficiente a partir de lo que había.

## La escala cambia las reglas
Si todo crece por un factor $L$: masa $\propto L^3$, área y fuerza muscular $\propto L^2$.
$$ \frac{\text{fuerza}}{\text{peso}}\propto\frac1L $$ # Por eso una hormiga carga muchas veces su peso, y un elefante no salta. No es "fuerte": es pequeña.
Y manda otra física:
$$ Re=\frac{\rho vL}{\mu},\qquad Bo=\frac{\rho gL^2}{\gamma} $$ # Re pequeño: el fluido es miel. Bo pequeño: la tensión superficial gana al peso (insectos sobre el agua).
**Números sin dimensión** para comparar una pulga con un robot. En la marcha, el de **Froude**:
$$ Fr=\frac{v^2}{gL} $$ # Los animales pasan de caminar a trotar cerca de Fr ≈ 0,5, del ratón al elefante. Por encima de 1, un péndulo invertido se despega del suelo.

## Ritmo sin cerebro: osciladores
La médula genera el ritmo con **generadores centrales de patrones** (CPG). Modelo de osciladores de fase acoplados:
$$ \dot\varphi_i=2\pi f_i+\sum_jk_{ij}\operatorname{sen}(\varphi_j-\varphi_i-\psi_{ij}) $$ # ψ: desfase deseado. Cambiar ψ cambia el andar; cambiar f, la velocidad. Dos números mandan decenas de articulaciones.
Dos osciladores con distinta frecuencia se enganchan solo si $2k>2\pi\lvert\Delta f\rvert$. Ventajas: transiciones suaves, tolera perturbaciones y se sincroniza con el cuerpo real por retroalimentación.

## Correr es rebotar
Del canguro al cangrejo, el centro de masa se mueve como una masa sobre un resorte (**SLIP**). La energía del choque se guarda en tendones: una pata elástica bien elegida ahorra buena parte del trabajo. Frecuencia natural: $\omega=\sqrt{k/m}$.

## Nadar y reptar
Una onda viaja hacia atrás por el cuerpo; el agua empuja hacia adelante. Los nadadores eficientes trabajan con número de **Strouhal** entre 0,2 y 0,4:
$$ St=\frac{f\,A}{v} $$ # f: frecuencia; A: amplitud pico a pico de la cola.

## Pegarse
Un geco usa millones de pelos con fuerzas de van der Waals, **direccionales**: pega al tirar, suelta al pelar. Los robots trepadores copian la direccionalidad, no el pelo.

## Vista de insecto
**Flujo óptico:** lo cercano se mueve más rápido en la imagen. Mantenerlo igual a ambos lados centra en un pasillo; mantenerlo constante al bajar, aterriza suave. Un solo número, sin mapa.

## El viaje de vuelta
Un robot también sirve para **probar hipótesis** sobre animales: si con esta regla el robot camina, la regla es suficiente (aunque no prueba que el animal la use).

## Ruta para seguir
Simular un CPG de 4 osciladores → pata con resorte paralelo → pez de 3 servos en una pecera → leer biomecánica comparada.`,
form: [[R`Fr=\frac{v^2}{gL}`, 'Froude: marcha comparable'], [R`St=\frac{fA}{v}`, 'Strouhal: nado eficiente'], [R`\dot\varphi_i=2\pi f_i+\sum k\operatorname{sen}(\varphi_j-\varphi_i-\psi)`, 'Osciladores acoplados'], [R`\frac{F}{W}\propto\frac1L`, 'Escala de fuerza'], [R`\operatorname{sen}\Delta=\frac{2\pi\,\Delta f}{2k}`, 'Error de fase al enganchar']],
ejemplo: { t: 'De un perro a un robot, y de un pez a otro', d: { Ld: 0.5, vd: 1.6, Lr: 0.22, f1: 1.5, f2: 1.8, k: 4, m: 6, Lp: 0.4, vp: 0.6, St: 0.3, A: 0.08, s: 10 }, c: ({ Ld, vd, Lr, f1, f2, k, m, Lp, vp, St, A, s }) => { const g = 9.81, Fr = (vd * vd) / (g * Ld), vr = Math.sqrt(Fr * g * Lr), vt = Math.sqrt(0.5 * g * Lr), w = 2 * Math.PI * (f2 - f1), sd = w / (2 * k), tc = 0.12, wn = Math.PI / tc, K = m * wn * wn; return { Fr, vr, vt, w, kk: 2 * k, D: (Math.asin(sd) * 180) / Math.PI, fm: (f1 + f2) / 2, kmin: w / 2, wn, K: K / 1000, dy: (2 * m * g) / K * 1000, f: (St * vp) / A, Re: (1000 * vp * Lp) / 0.001 / 1e5, ff: 1 / s, tr: Math.sqrt(Lr / Ld) }; }, x: R`
**Caminar.** Un perro con patas de {{Ld}} m camina cómodo a {{vd}} m/s: $Fr=1{,}6^2/(9{,}81\times0{,}5)={{Fr:2}}$. Justo en el cambio a trote.
Un robot con patas de {{Lr}} m se mueve "igual" con el mismo Froude:
$$ v=\sqrt{Fr\,g\,L}={{vr:2}}\ \text{m/s} $$
Exigirle 1,6 m/s **caminando** es pedirle volar: tendría que trotar.
**Coordinar dos patas.** Osciladores a {{f1}} y {{f2}} Hz, acoplamiento k = {{k}} s⁻¹ en ambos sentidos. ¿Se enganchan?
$$ 2k={{kk:0}}\ >\ 2\pi\,\Delta f={{w:2}}\quad\checkmark $$
Oscilan juntos a {{fm:2}} Hz, con un desfase sobrante de $\arcsin(1{,}88/8)={{D:0}}°$. Con k menor que {{kmin:2}}, cada pata iría por su lado. **Nadie** calculó una trayectoria.
**La pata como resorte.** Robot de {{m}} kg que trota con apoyos de 0,12 s: medio ciclo del resorte, $\omega=\pi/0{,}12={{wn:0}}$ rad/s.
$$ k=m\omega^2={{K:1}}\ \text{kN/m} $$
Un resorte así se comprime unos {{dy:0}} mm con el doble del peso. Más duro: choques. Más blando: la pata no alcanza a devolver la energía a tiempo.
**Nadar.** Un pez robot de {{Lp}} m a {{vp}} m/s, con cola de {{A}} m de amplitud total: para $St={{St}}$, $f=St\,v/A={{f:2}}$ Hz. Un servo barato puede. Re = {{Re:1}}·10⁵: domina la inercia; la receta del pez grande sirve. En una bacteria (Re ~ 10⁻⁵), mover una cola así **no avanza nada**.
**Diez veces más grande:** el robot tendría la décima parte de la fuerza por kilo. Los saltos de una pulga no se escalan.
**Interpretación.** Lo que se copia es el **número**, no el animal.` },
lab: ['cpg', { n: 9, f: 0.6, A: 32, on: 1.2, k: 6, gi: 0, fr: 8, des: 0, s: 3 }, ['Cambia el desfase entre módulos: ¿avanza, retrocede?', 'Dispersa las frecuencias: ¿desde qué acoplamiento se enganchan?', 'Quita la fricción lateral extra: ¿por qué deja de avanzar?']],
ej: [
{ n: 1, g: (r) => ({ L: r.e(20, 120, 5) / 100, v: r.e(5, 30) / 10, l: r.e(10, 40) / 100 }), x: d => `Un animal con patas de ${f(d.L, 2)} m se mueve a ${f(d.v, 1)} m/s. ¿Número de Froude? ¿Camina o trota (umbral 0,5)? ¿A qué velocidad se movería de forma equivalente un robot con patas de ${f(d.l, 2)} m?`, p: [['F', 'Froude', ''], ['q', 'Andar esperado', '', [['c', 'Camina'], ['t', 'Trota']]], ['u', 'Robot', 'm/s']], s: ({ L, v, l }) => { const F = (v * v) / (9.81 * L); return { F, q: F < 0.5 ? 'c' : 't', u: v * Math.sqrt(l / L) }; }, h: ['$Fr=v^2/gL$.', 'Mismo Froude: $v\\propto\\sqrt L$.'], y: R`Fr = {{F:2}}; {{u:2}} m/s.`, m: [[({ L, v, l }) => ({ u: (v * l) / L }), 'La velocidad va con la **raíz** de la longitud.']] },
{ n: 2, g: (r) => ({ a: r.e(10, 30) / 10, d: r.e(1, 12) / 10, k: r.e(1, 12) / 2 }), x: d => `Dos osciladores a ${f(d.a, 1)} y ${f(d.a + d.d, 1)} Hz, acoplados con k = ${f(d.k, 1)} s⁻¹ en ambos sentidos. ¿k mínimo para engancharse? ¿Se enganchan? ¿A qué frecuencia común irían?`, p: [['m', '$k_{min}$', 's⁻¹'], ['q', '¿Se enganchan?', '', [['s', 'Sí'], ['n', 'No']]], ['c', 'Común', 'Hz']], s: ({ a, d, k }) => ({ m: Math.PI * d, q: k > Math.PI * d ? 's' : 'n', c: a + d / 2 }), h: ['$\\dot\\Delta=2\\pi\\Delta f-2k\\operatorname{sen}\\Delta$.'], y: R`k > {{m:2}} s⁻¹; irían a {{c:2}} Hz.`, m: [[({ d }) => ({ m: 2 * Math.PI * d }), 'Los dos se corrigen: el acoplamiento efectivo es $2k$.']] },
{ n: 3, g: (r) => ({ v: r.e(2, 30) / 10, A: r.e(3, 30) / 100, S: r.e(20, 40) / 100, m: r.e(2, 40), t: r.e(8, 30) / 100, L: r.e(2, 10) }), x: d => `a) Un pez robot a ${f(d.v, 1)} m/s con amplitud de cola ${f(d.A, 2)} m y St = ${f(d.S, 2)}: ¿frecuencia? b) Un corredor de ${d.m} kg con apoyos de ${f(d.t, 2)} s (medio ciclo de resorte): ¿rigidez de pata, en kN/m? c) Si se agranda ${d.L} veces en todo, ¿por cuánto se multiplica su fuerza por unidad de peso?`, p: [['q', 'Frecuencia', 'Hz'], ['k', 'Rigidez', 'kN/m'], ['e', 'Factor', '']], piso: { k: 0.005 }, s: ({ v, A, S, m, t, L }) => ({ q: (S * v) / A, k: (m * (Math.PI / t) ** 2) / 1000, e: 1 / L }), h: ['$f=St\\,v/A$.', '$\\omega=\\pi/t_c$; $k=m\\omega^2$.'], y: R`{{q:2}} Hz; {{k:2}} kN/m; ×{{e:3}}.`, m: [[({ m, t, L }) => ({ k: (m * ((2 * Math.PI) / t) ** 2) / 1000, e: L }), 'El apoyo es **medio** ciclo; y la fuerza crece con el área mientras el peso crece con el volumen.']] },
],
falla: { t: 'un robot-pez bellísimo que no avanza', x: 'Copiaron la forma exacta de una trucha. La cola se mueve a 1 Hz con 3 cm de amplitud. Querían 1 m/s y se queda casi quieto.', q: '¿Qué número revisas primero?', l: ['El color', 'El Strouhal: 1 × 0,03 / 1 = 0,03, diez veces por debajo del rango útil', 'El peso', 'La longitud'], ok: 1, si: 'Hay que mover la cola más rápido o más ancho. La forma era lo de menos.', no: ['No nada.', '', 'Si flota neutro, no es la causa.', 'Secundario.'] },
preg: [
{ q: 'Una hormiga levanta decenas de veces su peso porque…', o: ['tiene músculos especiales', 'es pequeña: fuerza ∝ L², peso ∝ L³', 'come azúcar', 'tiene seis patas'], ok: 1, si: 'Una hormiga del tamaño de un auto no podría ni pararse.', no: 'Es una cuestión de escala.' },
{ q: 'Un CPG permite cambiar de trote a paso modificando…', o: ['cada articulación', 'los desfases ψ', 'la masa', 'el piso'], ok: 1, si: 'Pocos mandos, muchas articulaciones.', no: '¿Qué distingue un andar de otro?' },
{ q: 'Que un robot camine con una regla prueba que…', o: ['el animal la usa', 'la regla es suficiente para caminar', 'el animal es un robot', 'nada'], ok: 1, si: 'Suficiente no es lo mismo que utilizada.', no: '¿Podría haber otra regla que también funcione?' },
],
explica: { q: 'Explica por qué una pulga puede saltar cien veces su altura y tú no, sin decir que «es más fuerte».', claves: ['Al crecer, el peso aumenta más rápido que la fuerza.', 'Cuenta el tamaño, no el músculo.', 'Para comparar se usan números sin unidades.', 'Lo que se copia es el principio.'] },
uso: R`
- **Robots con patas y trepadores.**
- **Vehículos submarinos silenciosos.**
- **Microrrobots.**
- **Aterrizaje de drones** con flujo óptico.`,
ref: [['handbook', 'Robots bioinspirados'], ['tedrake', 'SLIP y marcha'], ['white', 'Análisis dimensional y semejanza']],
};
