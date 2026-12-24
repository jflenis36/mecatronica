import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Un resorte helicoidal parece que se comprime, pero su alambre no se aplasta ni se estira: se **tuerce**. Imagínalo desenrollado: es una barra larguísima a torsión, enrollada para que quepa en la mano.

Con esa idea se entiende por qué importa tanto el grosor del alambre y se diseñan desde el botón de un bolígrafo hasta la pierna de un robot saltarín.`,
teoria: R`
## Rigidez, deducida
Cada sección del alambre recibe un par $T=FD/2$. Con largo $\pi DN$ y $\theta=TL/GJ$, la punta baja $\delta=\theta D/2$:
$$ \delta=\frac{8FD^3N}{Gd^4}\;\Rightarrow\;k=\frac{Gd^4}{8D^3N} $$ # G ≈ 79 GPa en acero de cuerda musical y 69 en inoxidable. N son espiras activas.
Un 10 % más de diámetro de alambre da un 46 % más de rigidez.
|$C=D/d$|índice: entre 4 y 12 para poder fabricarlo|
|Extremos aplastados y rectificados|$N_t=N+2$; longitud sólida $L_s=dN_t$|

## Esfuerzo
$$ \tau=K_B\frac{8FD}{\pi d^3},\qquad K_B=\frac{4C+2}{4C-3} $$ # Bergsträsser: corrige la curvatura y el cortante directo. El máximo está en la cara interior.
El alambre fino es más fuerte: $S_{ut}=A/d^m$, con $A=2211$ MPa·mm^m y $m=0{,}145$ para cuerda musical. Admisible estático: $S_{sy}\approx0{,}45S_{ut}$.
!uso Comprueba el esfuerzo **con el resorte cerrado** (a longitud sólida). Si lo soporta, nadie podrá dañarlo por aplastarlo de más.

## Tres cosas que salen mal
- **Pandeo:** un resorte de compresión largo se dobla de lado si $L_0>2{,}6D/\alpha$; con extremos planos ($\alpha=0{,}5$) el límite es $5{,}2D$. Se guía con una varilla.
- **Resonancia:** el propio resorte tiene frecuencia $f=\frac12\sqrt{k/m_r}$; debe estar 15–20 veces por encima de la de trabajo.
- **Fatiga:** millones de ciclos exigen $\tau_a$ bajo. El granallado puede subir mucho la vida.

## Combinar
En paralelo $k=k_1+k_2$; en serie $\frac1k=\frac1{k_1}+\frac1{k_2}$. Cortar un resorte a la mitad **duplica** su rigidez, porque quita espiras.

## Otros tipos
| Tipo | Rigidez | Uso |
|-|-|-|
| Extensión | igual, con tensión inicial | los ganchos son su punto débil |
| Torsión | $k_\theta=\dfrac{Ed^4}{64DN}$ por radián | pinzas, bisagras |
| Belleville | muy alta, no lineal | precargas en poco espacio |
| Lámina o flexura | $3EI/L^3$ | guías sin fricción ni juego |
| De gas | casi constante | compensar peso |

## Compensar la gravedad
Un resorte bien colocado sostiene el peso de un brazo en toda su carrera y deja al motor solo la aceleración. Con un resorte de longitud libre cero, atado a una altura $a$ sobre el eje y a un radio $b$ del brazo, el equilibrio es exacto en todos los ángulos si
$$ k\,a\,b=m\,g\,l $$ # Energía del resorte más energía del peso = constante para todo ángulo.
Es la lámpara de escritorio de brazo articulado.

## Actuador elástico en serie
Un resorte entre motor y carga convierte un sensor de posición en uno de **fuerza**, $F=k\Delta x$, y protege los engranajes de los golpes. El precio es un ancho de banda menor.`,
form: [[R`k=\frac{Gd^4}{8D^3N}`, 'Rigidez'], [R`\tau=K_B\frac{8FD}{\pi d^3}`, 'Esfuerzo'], [R`U=\frac12k\delta^2`, 'Energía'], [R`kab=mgl`, 'Compensación de gravedad']],
ejemplo: { t: 'Un resorte para el pie de un robot saltarín', d: { m: 1.5, h: 200, dl: 30, d: 3, D: 24 }, c: ({ m, h, dl, d, D }) => { const U = (m * 9.81 * (h + dl)) / 1000, k = (2 * U) / (dl / 1000) ** 2 / 1000, F = k * dl, N = (79000 * d ** 4) / (8 * D ** 3 * k), C = D / d, KB = (4 * C + 2) / (4 * C - 3), t = (KB * 8 * F * D) / (Math.PI * d ** 3), Su = 2211 / d ** 0.145; return { U, k, F, N, C, KB, t, Su, adm: 0.45 * Su, n: (0.45 * Su) / t, Ls: d * (N + 2), L0: d * (N + 2) + dl * 1.15, g: F / (m * 9.81), d4: 4, n4: (0.45 * (2211 / 4 ** 0.145)) / (((4 * (D / 4) + 2) / (4 * (D / 4) - 3)) * 8 * F * D / (Math.PI * 64)), N4: (79000 * 256) / (8 * D ** 3 * k) }; }, x: R`
**Datos.** Un robot de {{m}} kg cae desde {{h}} mm y debe frenar en {{dl}} mm. Se propone alambre musical de {{d}} mm y diámetro medio {{D}} mm.
**Incógnitas.** Rigidez, espiras y seguridad.

**Energía.** $U=mg(h+\delta)={{U:2}}$ J. Todo va al resorte: $k=\dfrac{2U}{\delta^2}={{k:2}}$ N/mm.
**Fuerza máxima.** $F=k\delta={{F:0}}$ N, {{g:0}} veces el peso.
**Espiras.** $N=\dfrac{Gd^4}{8D^3k}={{N:1}}$.
**Esfuerzo.** $C={{C:0}}$, $K_B={{KB:2}}$: $\tau={{t:0}}$ MPa. Admisible $0{,}45S_{ut}={{adm:0}}$ MPa. Factor {{n:2}}.
**Longitud libre.** Cerrado {{Ls:0}} mm, más carrera con 15 % de margen: {{L0:0}} mm.
**Interpretación.** Queda corto para saltar miles de veces. Con alambre de {{d4}} mm hacen falta {{N4:0}} espiras y el factor sube a {{n4:2}}. La energía por volumen de un resorte crece con $\tau^2$: guardar energía siempre se paga en esfuerzo.` },
lab: ['muelle', { m: 'mus', d: 1.5, D: 14, N: 8, L0: 45, F: 30 }, ['Aumenta el alambre de 1,5 a 1,8 mm y mira cuánto cambia la rigidez.', 'Lleva la fuerza hasta cerrar el resorte. ¿Aguanta?', 'Hazlo más largo y delgado hasta que avise del pandeo.']],
ej: [
{ n: 1, g: (r) => ({ d: r.e(0.8, 4, 0.2), C: r.e(5, 10), N: r.e(4, 15) }), x: d => `Un resorte de acero ($G=79$ GPa) tiene alambre de ${f(d.d)} mm, diámetro medio ${f(d.d * d.C)} mm y ${d.N} espiras activas. ¿Qué rigidez tiene? ¿Y si lo cortas a la mitad?`, p: [['k', '$k$', 'N/mm'], ['m', 'Mitad', 'N/mm']], s: ({ d, C, N }) => { const k = (79000 * d) / (8 * C ** 3 * N); return { k, m: 2 * k }; }, h: ['$k=Gd^4/8D^3N$ en N y mm.'], y: R`$k={{k:2}}$ N/mm. Con la mitad de espiras, {{m:2}} N/mm.`, m: [[(d, s) => ({ m: s.k / 2 }), 'Menos espiras lo hacen más rígido, no más blando.']] },
{ n: 2, g: (r) => ({ d: r.e(1, 4, 0.5), C: r.e(5, 10), F: r.e(0.5, 0.95, 0.05) }), x: d => `Un resorte de alambre musical de ${f(d.d)} mm con índice $C=${d.C}$ soporta ${f((0.45 * 2211 / d.d ** 0.145) * d.F * Math.PI * d.d ** 2 / (8 * d.C * ((4 * d.C + 2) / (4 * d.C - 3))), 1)} N. Halla el esfuerzo y el factor de seguridad ($S_{ut}=2211/d^{0{,}145}$, admisible $0{,}45S_{ut}$).`, p: [['t', '$\\tau$', 'MPa'], ['n', 'Factor', '']], s: ({ d, C, F }) => { const a = (0.45 * 2211) / d ** 0.145; return { t: a * F, n: 1 / F, a, K: (4 * C + 2) / (4 * C - 3) }; }, h: ['$\\tau=K_B\\frac{8FD}{\\pi d^3}$ con $D=Cd$.'], y: R`$K_B={{K:3}}$, $\tau={{t:0}}$ MPa. Admisible {{a:0}} MPa: factor {{n:2}}.`, m: [[(d, s) => ({ t: s.t / s.K }), 'Falta la corrección por curvatura $K_B$.']] },
{ n: 3, g: (r) => ({ m: r.e(0.5, 4, 0.5), l: r.e(150, 500, 50), a: r.e(40, 120, 10), b: r.e(40, 120, 10), j: r.e(80, 95, 5) }), x: 'Un brazo tiene {{m}} kg con el centro de masa a {{l}} mm del eje. Se compensa con un resorte de longitud libre cero anclado {{a}} mm sobre el eje y a {{b}} mm sobre el brazo. ¿Qué rigidez hace falta? Si se pone uno con solo el {{j}} % de esa rigidez, ¿qué par debe sostener el motor con el brazo horizontal?', p: [['k', '$k$', 'N/mm'], ['T', 'Par', 'N·m', 0.03]], s: ({ m, l, a, b, j }) => ({ k: (m * 9.81 * l) / (a * b), T: (m * 9.81 * l * (1 - j / 100)) / 1000 }), h: ['$kab=mgl$.', 'El par sin compensar es proporcional a lo que falta.'], y: R`$k=\frac{mgl}{ab}={{k:3}}$ N/mm. Queda por sostener {{T:3}} N·m, una fracción de lo que tendría sin resorte.`, m: [[({ m, l, j }) => ({ T: (m * 9.81 * l * j) / 100000 }), 'Esa es la parte que sostiene el resorte. El motor pone el resto.']] },
],
falla: { t: 'un resorte de inoxidable que "se cansa"', x: 'Se reemplaza un resorte de cuerda musical por uno de acero inoxidable del mismo tamaño para que no se oxide. Desde el primer día empuja menos. A los meses quedó más corto.', q: '¿Por qué?', l: ['El inoxidable tiene menor G y menor resistencia: es menos rígido y se deformó', 'Tiene más espiras', 'El óxido lo comió', 'Está montado al revés'], ok: 0, si: 'G baja de 79 a 69 GPa (13 % menos fuerza) y $S_{ut}$ también cae. Hay que recalcular $d$ al cambiar de material.', no: ['', 'Es del mismo tamaño.', 'Justamente no se oxida.', 'Un resorte de compresión no tiene revés.'] },
preg: [
{ q: '¿A qué carga trabaja el alambre de un resorte helicoidal de compresión?', o: ['Compresión', 'Tracción', 'Torsión', 'Flexión'], ok: 2, si: 'Por eso aparece G y no E.', no: 'Corta el alambre con la imaginación: la fuerza está a $D/2$ y lo tuerce.' },
{ q: 'Dos resortes iguales en serie, comparados con uno solo:', o: ['el doble de rígidos', 'la mitad de rígidos', 'igual', 'cuatro veces más rígidos'], ok: 1, si: 'La misma fuerza estira los dos.', no: 'En serie se suman los estiramientos.' },
{ q: '¿Qué gana un robot con un resorte en serie con el motor?', o: ['Más velocidad de respuesta', 'Medir fuerza y absorber golpes', 'Menos peso', 'Más precisión de posición'], ok: 1, si: 'Y a cambio pierde ancho de banda.', no: 'Un elemento blando empeora la rapidez y la precisión de posición.' },
],
explica: { q: 'Explica por qué cortar un resorte por la mitad lo hace más duro.', claves: ['Cada espira aporta un poco de estiramiento.', 'Con menos espiras, la misma fuerza lo mueve menos.', 'Moverse menos con la misma fuerza es ser más rígido.', 'El alambre se tuerce igual en cada espira, corto o largo.'] },
uso: R`
- **Pinzas:** resorte para sostener sin gastar energía.
- **Brazos:** compensación de gravedad y motores más pequeños.
- **Robots con patas:** guardar y devolver energía en cada paso.
- **Flexuras impresas:** bisagras sin juego.`,
ref: [['shigley', 'Resortes mecánicos'], ['norton', 'Diseño de resortes']],
};
