import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Un eje parece la pieza más simple de una máquina: una barra que gira. Pero ahí se juntan casi todos los peligros: torsión, flexión que se invierte en cada vuelta, ranuras que concentran esfuerzo y una velocidad a la que empieza a bailar solo.

Diseñar un eje es decidir en orden: qué lleva encima, dónde se apoya, cuánto se dobla y, solo al final, qué diámetro tiene.`,
teoria: R`
## El orden de diseño
1. Disposición: qué piezas, dónde, cómo se fijan y cómo se montan.
2. Cargas: potencia → par → fuerzas de engranes y poleas → reacciones → diagramas de $M$ y $T$.
3. Diámetro por fatiga en las secciones críticas.
4. Comprobar deflexión, giro en rodamientos y velocidad crítica.
$$ T=\frac{P}{\omega}=\frac{9549\,P_{kW}}{n_{rpm}}\ \text{N·m} $$ # La misma potencia a menos velocidad exige más par y un eje más grueso.

## Fuerzas en dos planos
Las fuerzas de los engranes no están en un mismo plano. Se hacen dos diagramas, horizontal y vertical, y en cada sección $M=\sqrt{M_h^2+M_v^2}$.

## Diámetro por fatiga
La flexión es alternante (el eje gira) y el par, normalmente, constante. Con Goodman y Von Mises:
$$ d=\left\{\frac{16n}\pi\left[\frac{2K_fM}{S_e}+\frac{\sqrt3\,K_{fs}T}{S_{ut}}\right]\right\}^{1/3} $$ # DE-Goodman con M alternante y T constante.
Fíjate en qué pesa más: $M$ se divide entre $S_e$, que es dos o tres veces menor que $S_{ut}$. **La flexión manda**; por eso conviene acercar los rodamientos a las cargas.

## Concentradores típicos ($K_f$ para una primera estimación)
|Hombro con radio pequeño|2,2–2,7|
|Hombro con buen radio ($r/d=0{,}1$)|1,5–1,7|
|Chavetero fresado|2,0–2,2|
|Ranura para anillo|3–5|
!ojo Nunca pongas una ranura de anillo donde el momento es alto. Úsala cerca de los extremos.

## Rigidez
Un eje que cumple por resistencia puede doblarse demasiado. Límites habituales: 0,1 mm bajo un engrane; en el rodamiento, 0,05–0,2° para bolas y 0,05° para rodillos. Como $\delta\propto L^3/d^4$, un poco más de diámetro ayuda mucho. Cambiar a un acero más fuerte **no** ayuda.

## Velocidad crítica
Al girar a su frecuencia natural de flexión, cualquier desbalance lo arquea:
$$ n_{cr}\approx\frac{30}{\pi}\sqrt{\frac g{\delta_{est}}},\qquad\frac1{n_{cr}^2}\approx\sum\frac1{n_i^2} $$ # Rayleigh con la flecha por peso; Dunkerley para combinar varias masas.
Trabaja por debajo del 75 % de la crítica, o crúzala rápido y quédate por encima.

## Unir ejes: acoplamientos
Dos ejes nunca quedan perfectamente alineados. Un acoplamiento **rígido** obliga a los rodamientos a pagar el error. Uno flexible lo absorbe:
| Tipo | Rigidez a torsión | Desalineación |
|-|-|-|
| Rígido | total | ninguna |
| Helicoidal o de fuelle | alta, sin juego | pequeña |
| Mandíbula con elastómero | media, amortigua | media |
| Oldham | media | radial grande |
| Cardán | alta | angular grande, velocidad oscilante |
Para posicionar con precisión: fuelle o helicoidal. Para una bomba: mandíbula.

## Chaveta: el fusible
Falla a corte, $\tau=\frac{2T}{d\,w\,L}$, y se hace a propósito de acero blando: es barata y se cambia en minutos.`,
form: [[R`T=9549P/n`, 'Par desde la potencia (kW, rpm)'], [R`d=\{\frac{16n}\pi[\frac{2K_fM}{S_e}+\frac{\sqrt3K_{fs}T}{S_{ut}}]\}^{1/3}`, 'Diámetro por fatiga'], [R`n_{cr}=\frac{30}\pi\sqrt{g/\delta}`, 'Velocidad crítica'], [R`\tau=2T/(dwL)`, 'Corte en la chaveta']],
ejemplo: { t: 'El eje de salida de un reductor', d: { P: 0.75, n: 150, D: 120, L: 100, Su: 650, Kf: 1.7, s: 2 }, c: ({ P, n, D, L, Su, Kf, s }) => { const T = (9549 * P) / n, Ft = (2000 * T) / D, Fr = Ft * Math.tan(20 / 57.29578), F = Math.hypot(Ft, Fr), M = (F * L) / 4000, Se = 180, f = (M_) => (((16 * s) / Math.PI) * ((2 * Kf * M_ * 1000) / Se + (Math.sqrt(3) * 1.5 * T * 1000) / Su)) ** (1 / 3), d = f(M), de = Math.ceil(d / 5) * 5, I = (Math.PI * de ** 4) / 64, del = (F * L ** 3) / (48 * 205000 * I); return { T, Ft, Fr, F, M, Se, d, de, del: del * 1000, a: (2 * Kf * M * 1000) / Se, b: (Math.sqrt(3) * 1.5 * T * 1000) / Su, d2: f(M * 2) }; }, x: R`
**Datos.** {{P}} kW a {{n}} rpm. Un engrane de {{D}} mm en el centro, entre rodamientos separados {{L}} mm. $S_{ut}={{Su}}$ MPa, $S_e\approx{{Se}}$ MPa, $K_f={{Kf}}$, $K_{fs}=1{,}5$. Factor {{s}}.
**Incógnita.** El diámetro bajo el engrane.

**Par.** $T=9549P/n={{T:1}}$ N·m.
**Fuerzas del engrane.** $F_t=2T/D={{Ft:0}}$ N y $F_r=F_t\tan20°={{Fr:0}}$ N. Resultante {{F:0}} N.
**Momento.** $M=FL/4={{M:1}}$ N·m.
**Diámetro.** Los dos términos: flexión {{a:0}} mm³ y torsión {{b:0}} mm³.
$$ d=\left[\frac{16\cdot{{s}}}{\pi}({{a:0}}+{{b:0}})\right]^{1/3}={{d:1}}\ \text{mm}\to{{de}}\ \text{mm} $$
**Rigidez.** Con {{de}} mm, la flecha es {{del:1}} µm: muy por debajo de 100 µm.
**Interpretación.** Si los rodamientos estuvieran al doble de distancia, el momento se duplicaría y harían falta {{d2:1}} mm. Antes de engrosar un eje, acórtalo.` },
lab: ['eje', { d: 20, L: 200, F: 800, T: 30, Kf: 1.7, Su: 650 }, ['Compara cuánto cambia el factor de seguridad si duplicas el par y si duplicas la fuerza.', 'Acorta la distancia entre apoyos y mira la velocidad crítica.', 'Sube la resistencia del acero: ¿cambia la flecha?']],
ej: [
{ n: 1, g: (r) => ({ P: r.e(0.1, 3, 0.1), n: r.e(50, 3000, 50), d: r.e(8, 30, 2) }), x: d => `Un eje de ${d.d} mm transmite ${f(d.P)} kW a ${d.n} rpm. ¿Qué par lleva y qué esfuerzo cortante tiene en la superficie?`, p: [['T', '$T$', 'N·m'], ['t', '$\\tau$', 'MPa']], s: ({ P, n, d }) => { const T = (9549.3 * P) / n; return { T, t: (16000 * T) / (Math.PI * d ** 3) }; }, h: ['$T=9549P/n$.', '$\\tau=16T/\\pi d^3$ en N·mm.'], y: R`$T={{T:2}}$ N·m y $\tau={{t:1}}$ MPa.`, m: [[(d, s) => ({ t: 2 * s.t }), 'Es 16, no 32: el 32 es para flexión.']] },
{ n: 2, g: (r) => ({ d: r.e(0.02, 0.5, 0.02), n: r.e(1000, 6000, 500) }), x: d => `Un eje con sus piezas se arquea ${f(d.d)} mm por su propio peso y gira a ${d.n} rpm. ¿Cuál es su velocidad crítica aproximada? ¿Está en zona segura (por debajo del 75 %)?`, p: [['c', '$n_{cr}$', 'rpm'], ['s', '¿Segura?', '', [['s', 'Sí'], ['n', 'No']]]], s: ({ d, n }) => { const c = (30 / Math.PI) * Math.sqrt(9810 / d); return { c, s: n < 0.75 * c ? 's' : 'n', q: (100 * n) / c }; }, h: ['$n_{cr}=\\frac{30}{\\pi}\\sqrt{g/\\delta}$ con g = 9810 mm/s².'], y: R`$n_{cr}={{c:0}}$ rpm. Trabaja al {{q:0}} % de ella.`, m: [[({ d }) => ({ c: Math.sqrt(9810 / d) }), 'Eso está en rad/s: multiplica por 30/π.']] },
{ n: 3, g: (r) => ({ M: r.e(10, 100, 10), T: r.e(10, 150, 10), Se: r.e(140, 260, 20), Su: r.e(500, 900, 50), K: r.e(1.5, 2.5, 0.1), n: r.e(1.5, 2.5, 0.5) }), x: d => `En la sección crítica de un eje que gira, $M=${d.M}$ N·m y $T=${d.T}$ N·m constante. $S_e=${d.Se}$, $S_{ut}=${d.Su}$ MPa, $K_f=${f(d.K)}$, $K_{fs}=1{,}5$ y factor ${f(d.n)}. ¿Qué diámetro mínimo hace falta?`, p: [['d', '$d$', 'mm']], s: ({ M, T, Se, Su, K, n }) => { const a = (2 * K * M * 1000) / Se, b = (Math.sqrt(3) * 1.5 * T * 1000) / Su; return { d: (((16 * n) / Math.PI) * (a + b)) ** (1 / 3), a, b }; }, h: ['Usa N·mm y MPa.', 'Calcula los dos términos por separado.'], y: R`Flexión {{a:0}} y torsión {{b:0}} mm³. $d={{d:1}}$ mm.`, m: [[({ M, T, Se, Su, n }) => ({ d: (((16 * n) / Math.PI) * ((2 * M * 1000) / Se + (Math.sqrt(3) * T * 1000) / Su)) ** (1 / 3) }), 'Faltan los factores de concentración.']] },
],
falla: { t: 'un acoplamiento rígido que rompe el eje del motor', x: 'Un motor paso a paso se une a un husillo con un acoplamiento rígido. Todo parece recto. A las pocas semanas el eje del motor se parte junto al rodamiento, con marcas de fatiga.', q: '¿Qué lo rompió?', l: ['El par del motor', 'Una desalineación de décimas que flexiona el eje en cada vuelta', 'El peso del husillo', 'La corriente del driver'], ok: 1, si: 'Es flexión alternante impuesta: el acoplamiento obliga a coincidir a dos ejes que no coinciden. Uno helicoidal o de fuelle lo resuelve.', no: ['El par es muy inferior a lo que soporta el eje.', '', 'Lo llevan los rodamientos del husillo.', 'No puede flexionar un eje.'] },
preg: [
{ q: 'Una misma potencia se transmite a la mitad de velocidad. El par…', o: ['se reduce a la mitad', 'se duplica', 'no cambia', 'se cuadruplica'], ok: 1, si: 'Por eso el eje de salida de un reductor es el más grueso.', no: '$P=T\\omega$.' },
{ q: 'El eje se flexiona demasiado. ¿Qué **no** sirve?', o: ['Acercar los rodamientos', 'Aumentar el diámetro', 'Usar un acero de mayor resistencia', 'Poner el engrane junto a un apoyo'], ok: 2, si: 'Todos los aceros tienen casi el mismo E.', no: 'La rigidez depende de geometría y de E.' },
{ q: '¿Por qué un cardán simple produce vibración si forma ángulo?', o: ['Pesa mucho', 'La velocidad de salida oscila dos veces por vuelta', 'Tiene rodamientos', 'Es muy rígido'], ok: 1, si: 'Dos cardanes bien orientados se compensan.', no: 'Su relación de velocidades no es constante salvo cuando está recto.' },
],
explica: { q: 'Explica por qué un eje que gira se cansa aunque la carga que sostiene no cambie.', claves: ['La carga siempre empuja hacia abajo, pero el eje da vueltas.', 'Cada punto pasa de estar estirado a estar comprimido en cada giro.', 'Miles de vueltas por minuto son miles de ciclos.', 'Las esquinas y ranuras son donde primero aparece la grieta.'] },
uso: R`
- **Husillos de bolas:** velocidad crítica y pandeo limitan la longitud.
- **Ruedas de robot:** ejes en voladizo cortos.
- **Acoplamientos** elegidos según precisión o amortiguación.
- **Ejes huecos:** menos peso y paso de cables por dentro.`,
ref: [['shigley', 'Ejes y componentes de ejes'], ['norton', 'Ejes, cuñas y acoplamientos']],
};
