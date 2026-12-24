import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Mide diez veces el mismo tornillo con un calibrador y obtendrás diez números distintos. El tornillo no cambió. La estadística parte de aceptar eso: el mundo se mide con ruido, y aun así se puede hablar con precisión de **cuánto no sabes**.

La probabilidad va de las causas a los datos; la estadística, de los datos a las causas.`,
teoria: R`
## Reglas básicas
$$ P(A\cup B)=P(A)+P(B)-P(A\cap B),\qquad P(A\mid B)=\frac{P(A\cap B)}{P(B)} $$ # La segunda restringe el universo a los casos en que ocurrió B.
Dos sucesos son **independientes** si $P(A\cap B)=P(A)P(B)$. Un sistema en serie funciona si funcionan todas sus partes: diez piezas al 99 % dan $0{,}99^{10}=90{,}4$ %.

## Bayes: actualizar una creencia
$$ P(H\mid D)=\frac{P(D\mid H)\,P(H)}{P(D)} $$ # Se obtiene escribiendo P(H∩D) de las dos maneras posibles.
Un detector con 95 % de aciertos y 5 % de falsas alarmas, en una línea donde solo el 1 % de las piezas falla, acierta en apenas el 16 % de sus alarmas. Lo raro de antes sigue pesando. Este teorema es el corazón de la localización de robots.

## Variables aleatorias
$$ \mu=\int x\,p(x)\,dx,\qquad\sigma^2=\int(x-\mu)^2p(x)\,dx $$ # Media: centro de masa de la distribución. Varianza: su momento de inercia.
Al sumar variables independientes se suman las **varianzas**, no las desviaciones: $\sigma=\sqrt{\sigma_1^2+\sigma_2^2}$.
| Distribución | Cuándo aparece | $\mu$ | $\sigma^2$ |
|-|-|-|-|
| Binomial | éxitos en $n$ intentos | $np$ | $np(1-p)$ |
| Poisson | sucesos raros por intervalo | $\lambda$ | $\lambda$ |
| Exponencial | espera entre fallos | $1/\lambda$ | $1/\lambda^2$ |
| Normal | suma de muchas causas pequeñas | $\mu$ | $\sigma^2$ |

## La normal y el límite central
$$ p(x)=\frac{1}{\sigma\sqrt{2\pi}}e^{-(x-\mu)^2/2\sigma^2} $$ # El 68,3 % cae a ±1σ, el 95,4 % a ±2σ y el 99,7 % a ±3σ.
La suma de muchos efectos pequeños e independientes tiende a la normal, sin importar la forma de cada uno. Por eso aparece en todas partes, aunque **no siempre**: los tiempos de falla y las latencias tienen colas largas.

## De la muestra a la realidad
$$ \bar x=\frac1n\sum x_i,\qquad s=\sqrt{\frac{\sum(x_i-\bar x)^2}{n-1}},\qquad u_{\bar x}=\frac{s}{\sqrt n} $$ # El n − 1 corrige que la media salió de los mismos datos, y por eso están un poco demasiado cerca de ella.
Promediar $n$ medidas independientes reduce el ruido $\sqrt n$ veces: cuatro medidas lo parten a la mitad, cien lo dividen entre diez. Un error que siempre va hacia el mismo lado **no** se reduce promediando.

## Correlación
$\rho$ va de −1 a 1 y mide cuán alineados están dos conjuntos. Cero no significa independencia (una parábola perfecta puede dar cero), y una correlación alta no dice cuál causa a cuál.`,
form: [[R`P(H\mid D)=\frac{P(D\mid H)P(H)}{P(D)}`, 'Bayes'], [R`s=\sqrt{\frac{\sum(x_i-\bar x)^2}{n-1}}`, 'Desviación estándar'], [R`u_{\bar x}=s/\sqrt n`, 'Incertidumbre de la media'], [R`\sigma=\sqrt{\sigma_1^2+\sigma_2^2}`, 'Suma de independientes']],
ejemplo: { t: '¿Le creemos a la alarma?', d: { p: 1, s: 95, f: 5 }, c: ({ p, s, f }) => { const a = (p / 100) * (s / 100), b = (1 - p / 100) * (f / 100); return { a: a * 1e4, b: b * 1e4, t: (a + b) * 1e4, q: (100 * a) / (a + b), n: p * 100, nn: 1e4 - p * 100, q2: (100 * (a / (a + b)) * (s / 100)) / ((a / (a + b)) * (s / 100) + (1 - a / (a + b)) * (f / 100)) }; }, x: R`
**Datos.** Una cámara detecta el {{s}} % de las piezas defectuosas y se equivoca con el {{f}} % de las buenas. El {{p}} % de las piezas es defectuoso.
**Incógnita.** Si suena la alarma, ¿qué probabilidad hay de que la pieza sea mala?

**Análisis.** Imagina 10 000 piezas: {{n:0}} malas y {{nn:0}} buenas.
- Alarmas correctas: {{a:0}}.
- Falsas alarmas: {{b:0}}.
$$ P(\text{mala}\mid\text{alarma})=\frac{ {{a:0}} }{ {{a:0}}+{{b:0}} }={{q:1}}\ \% $$ # Es la fórmula de Bayes contada con piezas.
**Interpretación.** La mayoría de las alarmas son falsas, y la cámara es "95 % precisa". El error común es olvidar cuántas buenas hay. Una segunda inspección **independiente** que también dé alarma sube la probabilidad a {{q2:0}} %.` },
lab: ['azar', { f: 'res', ua: 2, ub: 5, n: 4000 }, ['Sube el número de muestras: el histograma se alisa, pero su ancho no cambia. Más datos no reducen la dispersión, solo la dibujan mejor.', 'Con las dos incertidumbres iguales, compara la dispersión total con la suma y con la raíz de la suma de cuadrados.', 'Cambia la semilla varias veces con pocas muestras. ¿Cuánto baila la media?']],
ej: [
{ n: 1, g: (r) => ({ m: r.e(9.8, 10.2, 0.05), a: r.e(0.01, 0.05, 0.01), b: r.e(0.01, 0.05, 0.01), c: r.e(0.01, 0.05, 0.01) }), x: d => `Mides un eje cuatro veces: ${f(d.m + d.a, 2)}; ${f(d.m - d.b, 2)}; ${f(d.m + d.c, 2)} y ${f(d.m, 2)} mm. Halla la media y la desviación estándar de la muestra.`, p: [['m', 'Media', 'mm', 0.0006], ['s', '$s$', 'mm', 0.04]], s: (d) => { const X = [d.m + d.a, d.m - d.b, d.m + d.c, d.m], m = X.reduce((a, b) => a + b) / 4; return { m, s: Math.sqrt(X.reduce((s, x) => s + (x - m) ** 2, 0) / 3) }; }, h: ['Divide la suma de cuadrados entre $n-1=3$.'], y: R`$\bar x={{m:4}}$ mm. Con las cuatro desviaciones al cuadrado divididas entre 3, $s={{s:4}}$ mm.`, m: [[(d, s) => ({ s: s.s * Math.sqrt(0.75) }), 'Dividiste entre $n$ en lugar de $n-1$.']] },
{ n: 2, g: (r) => ({ s: r.e(2, 12), u: r.e(0.5, 1.5, 0.25) }), x: 'Un sensor tiene un ruido aleatorio de desviación {{s}} mm. ¿Cuántas lecturas independientes hay que promediar para que la media tenga una incertidumbre de {{u:2}} mm? (Redondea hacia arriba.)', p: [['n', '$n$', 'lecturas', 0.01]], s: ({ s, u }) => ({ n: Math.ceil((s / u) ** 2 - 1e-9) }), h: ['$u=\\sigma/\\sqrt n$.'], y: R`$n=(\sigma/u)^2=({{s}}/{{u:2}})^2$, que redondeado hacia arriba da {{n}} lecturas.`, m: [[({ s, u }) => ({ n: Math.ceil(s / u) + (Math.ceil(s / u) === Math.ceil((s / u) ** 2 - 1e-9) ? 1 : 0) }), 'El ruido baja con la raíz de $n$: hay que elevar al cuadrado.']] },
{ n: 3, g: (r) => ({ p: r.e(2, 20, 2), s: r.e(80, 98, 2), f: r.e(2, 12, 2) }), x: 'Un robot cree con {{p}} % de probabilidad que hay una puerta enfrente. Su sensor dice "puerta" el {{s}} % de las veces cuando la hay y el {{f}} % cuando no. El sensor dice "puerta" **dos veces** seguidas (lecturas independientes). ¿Cuánto cree ahora?', p: [['a', 'Tras la primera', '%'], ['b', 'Tras la segunda', '%']], s: ({ p, s, f }) => { const q = (x) => (x * s) / (x * s + (1 - x) * f), a = q(p / 100); return { a: 100 * a, b: 100 * q(a) }; }, h: ['Aplica Bayes una vez y usa el resultado como nueva creencia inicial.', 'Denominador: puerta y acierto, más no puerta y falsa detección.'], y: R`Primera: $\frac{ {{p}}\cdot{{s}} }{ {{p}}\cdot{{s}}+(100-{{p}})\cdot{{f}} }={{a:1}}$ %. Repitiendo con ese valor: {{b:1}} %. Así funciona un filtro de Bayes.`, m: [[({ s }) => ({ a: s }), 'Ese es el acierto del sensor, no la probabilidad de que haya puerta. Falta la creencia previa.']] },
],
falla: { t: 'mil medidas que no mejoran nada', x: 'Para medir una distancia con ±0,1 mm, un equipo promedia 1000 lecturas de un láser con ruido de 1 mm. El resultado es muy repetible, pero difiere 4 mm de un patrón certificado.', q: '¿Qué falló?', l: ['Hacían falta 10 000 lecturas', 'El láser tiene un sesgo constante, y promediar solo reduce el ruido aleatorio', 'La distribución no era normal', 'Se debió usar la mediana'], ok: 1, si: 'Preciso no es lo mismo que exacto. El sesgo se descubre comparando con un patrón y se corrige calibrando.', no: ['Con más lecturas la media se acercaría mejor… al mismo valor equivocado.', '', 'El promedio reduce el ruido con cualquier distribución razonable.', 'La mediana protege de valores raros, no de un sesgo común a todas.'] },
preg: [
{ q: 'Dos piezas tienen tolerancias con σ de 0,03 y 0,04 mm. Montadas una sobre otra, ¿cuál es la σ del conjunto?', o: ['0,07 mm', '0,035 mm', '0,05 mm', '0,0012 mm'], ok: 2, si: '$\\sqrt{0{,}03^2+0{,}04^2}=0{,}05$. Sumarlas directo supone que siempre se equivocan en el mismo sentido.', no: 'Las varianzas de variables independientes son las que se suman.' },
{ q: '¿Por qué tantas medidas siguen una distribución normal?', o: ['Porque los instrumentos están programados así', 'Porque suelen ser la suma de muchas perturbaciones pequeñas e independientes', 'Porque la naturaleza es simétrica', 'Porque se usan muestras grandes'], ok: 1, si: 'Es el teorema del límite central. Si una sola causa domina, la forma será la de esa causa.', no: 'Una muestra grande muestra mejor la forma que ya tiene; no la vuelve normal.' },
{ q: 'Las ventas de helado y los golpes de calor tienen correlación 0,9. ¿Qué concluyes?', o: ['El helado causa golpes de calor', 'Los golpes de calor hacen comprar helado', 'Hay al menos una causa común posible: la temperatura', 'El dato está mal'], ok: 2, si: 'Correlación no es causa. Para saberlo haría falta controlar la temperatura.', no: 'Antes de inferir una causa, busca una tercera variable que mueva a las dos.' },
],
explica: { q: 'Explica la diferencia entre error aleatorio y sesgo con el ejemplo del calibrador, y qué se puede hacer con cada uno.', claves: ['El aleatorio cambia cada vez; el sesgo empuja siempre hacia el mismo lado.', 'Promediar reduce el aleatorio con la raíz del número de medidas.', 'El sesgo no se ve repitiendo: hay que comparar con un patrón.', 'Un instrumento puede ser muy repetible y estar equivocado.'] },
uso: R`
- **Localización de robots:** Bayes aplicado en cada lectura.
- **Fabricación:** las tolerancias se combinan con varianzas; la capacidad de un proceso se mide en σ.
- **Confiabilidad:** la vida L10 de un rodamiento es un percentil de una distribución.
- **Inteligencia artificial:** un clasificador entrega probabilidades, y hay que saber leerlas.`,
ref: [['montgomery', 'Variables aleatorias, estimación y diseño'], ['thrun', 'Probabilidad para robots y filtro de Bayes']],
};
