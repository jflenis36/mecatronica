const R = String.raw;
export default {
idea: R`
Tuerce una tiza y se rompe en una hélice a 45°. Tuerce un alambre de cobre y se corta recto. La carga fue la misma. Lo que cambió fue **en qué dirección** falla cada material: la tiza no soporta que la estiren y el cobre no soporta que lo deslicen.

En cada punto hay infinitos planos y en cada uno el esfuerzo es distinto. La elasticidad enseña a encontrar el peor.`,
teoria: R`
## El esfuerzo es un tensor
En un punto, las fuerzas por unidad de área de tres caras perpendiculares forman una matriz simétrica:
$$ \boldsymbol\sigma=\begin{bmatrix}\sigma_x&\tau_{xy}&\tau_{xz}\\\cdot&\sigma_y&\tau_{yz}\\\cdot&\cdot&\sigma_z\end{bmatrix},\qquad\mathbf t=\boldsymbol\sigma\,\mathbf n $$ # Cauchy: con esa matriz sale el esfuerzo en cualquier plano de normal n.
Es simétrica porque un trocito de material no puede ponerse a girar solo.

## Esfuerzos principales
Hay planos sin cortante. Son un problema de valores propios, $\boldsymbol\sigma\mathbf n=\sigma\mathbf n$. En el plano:
$$ \sigma_{1,2}=\frac{\sigma_x+\sigma_y}2\pm\sqrt{\Big(\frac{\sigma_x-\sigma_y}2\Big)^2+\tau_{xy}^2} $$ # Centro y radio del círculo de Mohr.
$$ \tan2\theta_p=\frac{2\tau_{xy}}{\sigma_x-\sigma_y},\qquad\tau_{max}=\frac{\sigma_1-\sigma_3}2 $$ # El cortante máximo está a 45° de los principales. No olvides σ₃, aunque valga cero.
En torsión pura, $\sigma_1=\tau$ a 45°: ahí se abre la tiza.

## Ley de Hooke en tres dimensiones
$$ \varepsilon_x=\frac1E\big[\sigma_x-\nu(\sigma_y+\sigma_z)\big],\qquad\gamma_{xy}=\frac{\tau_{xy}}G,\qquad G=\frac{E}{2(1+\nu)} $$ # Cada esfuerzo estira en su dirección y encoge en las otras dos.
En una placa delgada $\sigma_z=0$ (**esfuerzo plano**). En una pieza muy gruesa, $\varepsilon_z=0$ (**deformación plana**).

## ¿Cuándo cede?
Comprimir por igual en todas direcciones casi no daña un metal: lo que lo hace fluir es **cambiar de forma**. Von Mises mide justamente esa energía de distorsión:
$$ \sigma'=\sqrt{\tfrac12\big[(\sigma_1-\sigma_2)^2+(\sigma_2-\sigma_3)^2+(\sigma_3-\sigma_1)^2\big]} $$ # Cede cuando σ' = S_y. Se ajusta muy bien a metales dúctiles.
|Dúctil|Von Mises, o Tresca ($\tau_{max}=S_y/2$), algo más conservador|
|Frágil|Mohr–Coulomb: resiste mucho más a compresión que a tracción|

## Más allá del límite: plasticidad
Pasado $S_y$ los planos de átomos se deslizan y parte de la deformación queda. Al descargar, la recta es paralela a la inicial: se recupera solo lo elástico, $\varepsilon_e=\sigma/E$ (**recuperación elástica**, la que hace que una lámina doblada a 90° quede en 88°). Y el metal queda más duro: **endurecimiento por deformación**, $\sigma=K\varepsilon^n$.
Una viga rectangular no colapsa al llegar a $S_y$ en la fibra externa: soporta hasta **1,5 veces** ese momento, cuando toda la sección fluye y aparece una **articulación plástica**.
!aprox Suponemos un material igual en todas direcciones. Un compuesto o una pieza impresa por capas necesita hasta 21 constantes en vez de 2.`,
form: [[R`\sigma_{1,2}=\frac{\sigma_x+\sigma_y}2\pm\sqrt{(\frac{\sigma_x-\sigma_y}2)^2+\tau^2}`, 'Principales'], [R`G=\frac{E}{2(1+\nu)}`, 'Módulo de corte'], [R`\varepsilon_x=\frac1E[\sigma_x-\nu(\sigma_y+\sigma_z)]`, 'Hooke 3D'], [R`M_p=1{,}5\,S_y\frac{bh^2}6`, 'Momento plástico (rectángulo)']],
ejemplo: { t: 'Leer una roseta de galgas en la carcasa de un robot', d: { a: 420, b: 80, c: -140, E: 70, nu: 33, Sy: 240 }, c: ({ a, b, c, E, nu, Sy }) => { const v = nu / 100, g = 2 * b - a - c, m = (a + c) / 2, R = Math.hypot((a - c) / 2, g / 2), e1 = m + R, e2 = m - R, k = (E * 1000) / (1 - v * v), s1 = k * (e1 + v * e2) * 1e-6, s2 = k * (e2 + v * e1) * 1e-6, vm = Math.sqrt(s1 * s1 - s1 * s2 + s2 * s2); return { g, e1, e2, th: 0.5 * Math.atan2(g, a - c) * 57.29578, s1, s2, vm, n: Sy / vm }; }, x: R`
**Datos.** Tres galgas a 0°, 45° y 90° marcan {{a}}, {{b}} y {{c}} µε. Aluminio con $E={{E}}$ GPa, $\nu=0{,}{{nu}}$, $S_y={{Sy}}$ MPa.
**Incógnita.** ¿Qué tan cerca está de ceder?

**Cortante.** $\gamma_{xy}=2\varepsilon_{45}-\varepsilon_0-\varepsilon_{90}={{g:0}}$ µε.
**Deformaciones principales.** Con Mohr (usando $\gamma/2$): $\varepsilon_1={{e1:0}}$ y $\varepsilon_2={{e2:0}}$ µε, a {{th:1}}° de la primera galga.
**Esfuerzos (esfuerzo plano).**
$$ \sigma_1=\frac{E}{1-\nu^2}(\varepsilon_1+\nu\varepsilon_2)={{s1:1}},\qquad\sigma_2={{s2:1}}\ \text{MPa} $$
**Von Mises.** $ {{vm:1}}$ MPa, $n={{n:1}}$.
**Interpretación.** Con una sola galga a 0° habríamos supuesto $\sigma=E\varepsilon$ y perdido la dirección real. Tres galgas son lo mínimo porque hay tres incógnitas: $\varepsilon_x$, $\varepsilon_y$ y $\gamma_{xy}$.` },
lab: ['mohr', { sx: 80, sy: -20, t: 40, a: 0, Sy: 250 }, ['Gira el elemento hasta que el cortante sea cero. ¿Qué ángulo marca en el círculo?', 'Pon σx = σy = 0 y deja solo cortante: encuentra el plano de la tiza.', 'Con σx = σy el círculo se vuelve un punto. ¿Qué significa?']],
ej: [
{ n: 1, g: (r) => ({ x: r.e(20, 150, 10), y: r.e(-80, 60, 10), t: r.e(10, 80, 10) }), x: 'En un punto, $\\sigma_x={{x}}$, $\\sigma_y={{y}}$ y $\\tau_{xy}={{t}}$ MPa. Halla $\\sigma_1$, $\\sigma_2$ y Von Mises.', p: [['a', '$\\sigma_1$', 'MPa'], ['b', '$\\sigma_2$', 'MPa', 0.03], ['v', "$\\sigma'$", 'MPa']], piso: { b: 0.5 }, s: ({ x, y, t }) => { const c = (x + y) / 2, R = Math.hypot((x - y) / 2, t); return { a: c + R, b: c - R, v: Math.sqrt(x * x - x * y + y * y + 3 * t * t), c, R }; }, h: ['Centro: promedio. Radio: $\\sqrt{((\\sigma_x-\\sigma_y)/2)^2+\\tau^2}$.'], y: R`Centro {{c:1}}, radio {{R:1}}. $\sigma_1={{a:1}}$, $\sigma_2={{b:1}}$, $\sigma'={{v:1}}$ MPa.`, m: [[({ x, y, t }) => ({ a: (x + y) / 2 + Math.hypot(x - y, t) }), 'En el radio va la **mitad** de la diferencia.']] },
{ n: 2, g: (r) => ({ D: r.e(100, 500, 50), t: r.e(2, 6), p: r.e(10, 40, 5) }), x: 'Un tanque cilíndrico de acero de {{D}} mm de diámetro y {{t}} mm de pared guarda gas a {{p}} bar. Pared delgada: $\\sigma_\\theta=pD/2t$ y $\\sigma_z=pD/4t$. Halla el esfuerzo circunferencial, el cortante máximo absoluto y cuánto crece el diámetro ($E=200$ GPa, $\\nu=0{,}3$).', p: [['s', '$\\sigma_\\theta$', 'MPa'], ['t', '$\\tau_{max}$', 'MPa'], ['d', '$\\Delta D$', 'µm']], s: ({ D, t, p }) => { const s = (p * 0.1 * D) / (2 * t); return { s, t: s / 2, d: ((s - 0.3 * s / 2) / 200000) * D * 1000 }; }, h: ['1 bar = 0,1 MPa.', 'El tercer principal vale casi cero en la superficie: $\\tau_{max}=\\sigma_\\theta/2$.', '$\\varepsilon_\\theta=(\\sigma_\\theta-\\nu\\sigma_z)/E$.'], y: R`$\sigma_\theta={{s:1}}$ MPa. $\tau_{max}=\frac{\sigma_\theta-0}2={{t:1}}$ MPa. $\Delta D=\varepsilon_\theta D={{d:1}}$ µm.`, m: [[(d, s) => ({ t: s.s / 4 }), 'Restaste $\\sigma_\\theta-\\sigma_z$. El tercer principal es cero y da un cortante mayor.']] },
{ n: 3, g: (r) => ({ b: r.e(10, 40, 5), h: r.e(10, 40, 5), S: r.de([240, 250, 350]), L: r.e(200, 800, 50) }), x: 'Una barra rectangular de {{b}} × {{h}} mm (h es la altura) y {{L}} mm trabaja en voladizo, $S_y={{S}}$ MPa. ¿Con qué carga en la punta empieza a ceder y con cuál colapsa plásticamente?', p: [['a', 'Cede', 'N'], ['c', 'Colapsa', 'N']], s: ({ b, h, S, L }) => { const M = (S * b * h * h) / 6; return { a: M / L, c: (1.5 * M) / L }; }, h: ['$M_y=S_ybh^2/6$ y $M_p=S_ybh^2/4$.', '$P=M/L$.'], y: R`$P_y=\frac{S_ybh^2}{6L}={{a:0}}$ N y $P_p=1{,}5P_y={{c:0}}$ N. Ese margen existe con carga única; con carga repetida no se cuenta con él.`, m: [[({ b, h, S, L }) => ({ a: (S * b * b * h) / 6 / L }), 'La altura es la que va al cuadrado.']] },
],
falla: { t: 'una pieza que "pasa" con Von Mises y se rompe', x: 'Una carcasa de fundición gris se calculó con Von Mises: $\\sigma\'$ = 120 MPa frente a una resistencia a compresión de 600 MPa. Se agrietó en la primera prueba, perpendicular al esfuerzo de tracción principal.', q: '¿Cuál fue el error?', l: ['Usar un criterio de material dúctil y la resistencia a compresión en un material frágil', 'No considerar el peso propio', 'La fundición gris es más dúctil de lo que se cree', 'El círculo de Mohr no vale en fundición'], ok: 0, si: 'La fundición gris resiste unos 150–200 MPa a tracción y se rompe por el esfuerzo principal mayor. Se usa Mohr–Coulomb.', no: ['', 'Es despreciable frente a 120 MPa.', 'Se rompe con menos del 1 % de deformación.', 'Mohr es geometría: vale para cualquier material. Lo que cambia es el criterio de falla.'] },
preg: [
{ q: 'Un punto está bajo la misma presión en todas direcciones. ¿Cuánto vale Von Mises?', o: ['La presión', 'Tres veces la presión', 'Cero', 'No está definido'], ok: 2, si: 'Cambia de volumen, no de forma. Un metal en el fondo del mar no fluye.', no: 'Sustituye $\\sigma_1=\\sigma_2=\\sigma_3$.' },
{ q: '¿En qué plano falla un material frágil a torsión?', o: ['Perpendicular al eje', 'A 45°, perpendicular a la tracción principal', 'Paralelo al eje', 'No falla'], ok: 1, si: 'La hélice de la tiza.', no: 'Eso es lo que hace un dúctil, que falla por cortante máximo.' },
{ q: 'Doblas una lámina a 90° exactos y al soltarla queda en 87°. ¿Por qué?', o: ['La prensa está descalibrada', 'La parte elástica de la deformación se recupera', 'La lámina se rompió por dentro', 'Por la gravedad'], ok: 1, si: 'Se compensa doblando de más. Es mayor en materiales con $S_y/E$ alto.', no: 'Mira la descarga en la curva: baja paralela a la zona elástica.' },
],
explica: { q: 'Explica por qué una tiza torcida se rompe en espiral y un alambre de cobre se corta recto.', claves: ['En cada plano que pasa por un punto, el esfuerzo es distinto.', 'Al torcer, a 45° el material se estira y perpendicular al eje se desliza.', 'La tiza no soporta el estirón y se abre a 45°.', 'El cobre no soporta el deslizamiento y se corta recto.'] },
uso: R`
- **Galgas extensométricas:** Hooke al revés, de deformación a esfuerzo.
- **FEM:** calcula el tensor en cada punto y colorea Von Mises.
- **Conformado de láminas:** plasticidad y recuperación elástica.
- **Recipientes a presión:** acumuladores y cilindros neumáticos.`,
ref: [['hibbelermat', 'Transformación de esfuerzos, deformaciones y teorías de falla'], ['callister', 'Deformación plástica'], ['norton', 'Criterios de falla estática']],
};
