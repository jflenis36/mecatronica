import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Tu controlador tuvo 4,2 cm de error medio; el otro, 4,8. ¿Ganaste? Si lo repites mañana, ¿saldría igual?

La estadística inferencial responde una sola pregunta, muy precisa y algo retorcida: **si no hubiera ninguna diferencia, ¿qué tan raro sería ver esto?** Casi todos los malentendidos de la ciencia moderna nacen de contestar otra distinta.`,
teoria: R`
## De la muestra a la población
La media de $n$ medidas también es aleatoria. Se dispersa menos que los datos:
$$ SE=\frac{s}{\sqrt n} $$ # Error estándar. Cuatro veces más datos: la mitad de error.
$s$ dice cuánto varían **las piezas**. $SE$, cuánto dudas **de la media**. En una gráfica, di siempre cuál dibujas.

## Intervalo de confianza
$$ \bar x\pm t_{n-1}\,\frac{s}{\sqrt n} $$ # t de Student: 95 % con n = 5 → 2,78; n = 10 → 2,26; n = 30 → 2,05; infinito → 1,96.
"95 %" describe el **método**: de cien intervalos hechos así, unos 95 contienen el valor verdadero. Prefiérelo al valor p: dice **cuánto**, con unidades.

## Comparar dos grupos
$$ t=\frac{\bar x_1-\bar x_2}{\sqrt{s_1^2/n_1+s_2^2/n_2}} $$ # Prueba de Welch: no exige varianzas iguales. Úsala por defecto.
Si cada unidad probó ambos (mismo recorrido, misma semilla), usa la **pareada** sobre las diferencias: mucho más sensible.

## Qué es el valor p
Probabilidad de ver una diferencia así o mayor **si $H_0$ fuera cierta**.
- **No** es la probabilidad de que $H_0$ sea cierta.
- **No** mide el tamaño del efecto.
- p = 0,2 **no** prueba que sean iguales: quizás faltan datos.
|Error tipo I|ver un efecto que no existe (α)|
|Error tipo II|perderse uno que existe (β)|
|Potencia|$1-\beta$|

## Tamaño del efecto
$$ d=\frac{\bar x_1-\bar x_2}{s} $$ # d de Cohen: 0,2 pequeño, 0,5 medio, 0,8 grande. Mejor aún: di los milímetros.
Con n enorme, cualquier diferencia ridícula es "significativa". Pregunta siempre: **¿importa?**

## Comparaciones múltiples
Con 20 pruebas y α = 5 %, la probabilidad de algún falso positivo es $1-0{,}95^{20}=64\ \%$.
- **Bonferroni:** exige $p<\alpha/m$. Simple y severo.
- **Holm:** igual de seguro, menos severo.
- **Benjamini–Hochberg:** controla la fracción de falsos descubrimientos.
Probar muchas cosas y contar solo la que salió es **p-hacking**, aunque sea sin mala intención.

## Más de dos grupos: ANOVA
$$ F=\frac{\text{varianza entre grupos}}{\text{varianza dentro}} $$ # Si F es grande, no todas las medias son iguales. Después, comparar por pares con corrección.

## Cuando los datos no son normales
Tiempos de planificación, vidas útiles, fallos: colas largas. Usa la **mediana**, pruebas de rangos (Mann–Whitney, Wilcoxon) o **bootstrap**: remuestrear tus propios datos con reemplazo mil veces, y mirar los percentiles.
Para éxitos y fracasos, cuidado con las muestras pequeñas: cero fallos en $n$ intentos solo asegura, al 95 %, una tasa menor que $3/n$.`,
form: [[R`\bar x\pm t\,\frac{s}{\sqrt n}`, 'Intervalo de confianza'], [R`t=\frac{\bar x_1-\bar x_2}{\sqrt{s_1^2/n_1+s_2^2/n_2}}`, 'Prueba de Welch'], [R`d=\Delta\bar x/s`, 'Tamaño del efecto'], [R`P(\ge1)=1-(1-\alpha)^m`, 'Falsos positivos en m pruebas'], [R`p_{95}\approx3/n`, 'Regla de tres']],
ejemplo: { t: '4,2 contra 4,8: el mismo dato, tres análisis', d: { a: 4.2, b: 4.8, sa: 0.9, sb: 1.1, n: 10, sd: 0.55, tw: 2.1, tp: 2.262 }, c: ({ a, b, sa, sb, n, sd, tw, tp }) => { const D = b - a, e = Math.sqrt((sa * sa + sb * sb) / n), t = D / e, ep = sd / Math.sqrt(n), t2 = D / ep, s = Math.sqrt((sa * sa + sb * sb) / 2); return { D, e, t, l: D - tw * e, h: D + tw * e, ep, t2, l2: D - tp * ep, h2: D + tp * ep, cd: D / s, pc: (100 * D) / b, n2: Math.ceil((2 * 7.85 * s * s) / (D * D)), r: 1 - (sd * sd) / (sa * sa + sb * sb), fp: 100 * (1 - 0.95 ** 8) }; }, x: R`
**Datos.** Error RMS en {{n}} recorridos por controlador. A: {{a}} ± {{sa}} cm. B: {{b}} ± {{sb}} cm (media ± desviación).
**Análisis 1: muestras independientes.**
$$ SE=\sqrt{\frac{0{,}9^2+1{,}1^2}{10}}={{e:2}},\qquad t=\frac{0{,}6}{ {{e:2}} }={{t:2}} $$
Hace falta más de {{tw:1}}. Intervalo: de {{l:2}} a {{h:2}} cm. **Contiene el cero:** no se puede afirmar nada. ¿Son iguales? Tampoco: el intervalo admite que A sea 1,5 cm mejor.
**Análisis 2: era pareado.** Los diez recorridos eran **los mismos**. Los difíciles eran difíciles para ambos. La diferencia por recorrido varía solo ±{{sd}} cm (correlación {{r:2}}):
$$ t=\frac{0{,}6}{0{,}55/\sqrt{10}}={{t2:2}},\qquad\text{intervalo: }{{l2:2}}\text{ a }{{h2:2}}\ \text{cm} $$
Ahora no contiene el cero. **El mismo número de ensayos**; solo se usó la información del emparejamiento.
**¿Importa?** A reduce el error un {{pc:0}} %, unos 6 mm. Efecto $d={{cd:2}}$, medio. Si la tolerancia del trabajo es 10 cm, da igual. Si es 5, decide.
**Si no hubieras podido emparejar:** harían falta {{n2}} recorridos por controlador.
**Análisis 3: el tramposo.** Alguien midió ocho métricas y reporta la única con p < 0,05. Con ocho pruebas y ninguna diferencia real, encontrar al menos una ocurre el {{fp:0}} % de las veces.
**Cómo se informa bien:** «En 10 recorridos pareados, A redujo el error RMS en 0,60 cm (IC 95 %: 0,21 a 0,99).» Una línea, y no necesita la palabra «significativo».` },
lab: ['hipotesis', { d: 0.6, sd: 1, n: 10, al: '0.05', s: 1 }, ['Cambia la semilla diez veces: ¿cuántas detecta el efecto, que **sí** existe?', 'Pon la diferencia en cero: ¿cuántas veces aparece p < 0,05?', 'Con n = 200, busca un efecto diminuto pero «significativo».']],
ej: [
{ n: 1, g: (r) => { const q = r.de([[5, 2.776], [10, 2.262], [20, 2.093], [30, 2.045]]); return { m: r.e(200, 900) / 10, s: r.e(10, 80) / 10, n: q[0], t: q[1] }; }, x: d => `${d.n} probetas dan media ${f(d.m, 1)} MPa y desviación ${f(d.s, 1)} MPa. Con t = ${f(d.t, 3)}, ¿cuál es el error estándar y el semiancho del intervalo de 95 %? ¿Extremo inferior?`, p: [['e', 'Error estándar', 'MPa'], ['w', 'Semiancho', 'MPa'], ['l', 'Inferior', 'MPa', 0.003]], piso: { e: 0.02, w: 0.04 }, s: ({ m, s, n, t }) => { const e = s / Math.sqrt(n); return { e, w: t * e, l: m - t * e }; }, h: ['$SE=s/\\sqrt n$.'], y: R`SE = {{e:2}}; ±{{w:2}}; desde {{l:1}} MPa.`, m: [[({ m, s, t }) => ({ e: s, w: t * s, l: m - t * s }), 'Esa es la dispersión de las piezas. La de la media se divide entre $\\sqrt n$.']] },
{ n: 2, g: (r) => { const q = r.de([[8, 2.14], [12, 2.07], [20, 2.02], [40, 1.99]]); return { a: r.e(100, 200) / 10, b: r.e(100, 200) / 10, s: r.e(10, 40) / 10, u: r.e(10, 40) / 10, n: q[0], c: q[1] }; }, x: d => `Grupo A: ${f(d.a, 1)} ± ${f(d.s, 1)}; grupo B: ${f(d.b, 1)} ± ${f(d.u, 1)} (n = ${d.n} cada uno). Calcula el error estándar de la diferencia y |t|. Con valor crítico ${f(d.c, 2)}, ¿hay evidencia de diferencia al 5 %?`, p: [['e', 'Error estándar', ''], ['t', '$|t|$', ''], ['q', '¿Evidencia?', '', [['s', 'Sí'], ['n', 'No hay suficiente']]]], piso: { e: 0.02, t: 0.03 }, s: ({ a, b, s, u, n, c }) => { const e = Math.sqrt((s * s + u * u) / n), t = Math.abs(a - b) / e; return { e, t, q: t > c ? 's' : 'n' }; }, h: ['$SE=\\sqrt{s_1^2/n+s_2^2/n}$.'], y: R`SE = {{e:2}}; |t| = {{t:2}}.`, m: [[({ a, b, s, u, n }) => { const e = (s + u) / Math.sqrt(n); return { e, t: Math.abs(a - b) / e }; }, 'Se suman las **varianzas**, no las desviaciones.']] },
{ n: 3, g: (r) => ({ m: r.e(3, 40), n: r.e(20, 500, 10), a: r.de([1, 5]) }), x: 'a) Haces {{m}} pruebas con α = {{a}} % sin que haya ningún efecto real. ¿Probabilidad de al menos un falso positivo? ¿Qué α por prueba exige Bonferroni? b) Un robot hizo {{n}} agarres sin un solo fallo. ¿Qué tasa de fallo máxima puedes asegurar al 95 %?', p: [['p', 'Algún falso positivo', '%'], ['b', 'α por prueba', '%'], ['f1', 'Tasa máxima', '%']], piso: { b: 0.0005, f1: 0.005 }, s: ({ m, n, a }) => ({ p: 100 * (1 - (1 - a / 100) ** m), b: a / m, f1: 300 / n }), h: ['$1-(1-\\alpha)^m$.', 'Regla de tres: $3/n$.'], y: R`{{p:1}} %; {{b:3}} %; menos de {{f1:2}} %.`, m: [[({ m, a }) => ({ p: Math.min(100, m * a) }), 'Sumar vale solo como cota: los sucesos se pueden solapar.']] },
],
falla: { t: 'un robot «100 % fiable»', x: 'Un equipo prueba 20 agarres, todos exitosos, y anuncia «100 % de éxito». En la planta, 3000 agarres al día, falla unas 200 veces.', q: '¿Qué debieron informar?', l: ['Que era 99 %', 'Que con 20 de 20 solo se asegura una tasa de fallo menor que 15 % (IC 95 %)', 'Que funcionaba bien', 'Nada'], ok: 1, si: '3/20 = 15 %. El 6,7 % de la planta es perfectamente compatible con sus datos.', no: ['¿De dónde sale?', '', 'No es un dato.', 'Había algo que decir: cuánto **no** se sabía.'] },
preg: [
{ q: 'p = 0,03 significa que…', o: ['hay 3 % de probabilidad de que no haya efecto', 'si no hubiera efecto, algo así de extremo saldría el 3 % de las veces', 'el efecto es de 3 %', 'hay 97 % de probabilidad de tener razón'], ok: 1, si: 'Habla de los datos suponiendo la hipótesis nula.', no: '¿Qué se da por cierto al calcularlo?' },
{ q: 'p = 0,4 con n = 4 permite concluir…', o: ['que son iguales', 'casi nada: faltan datos', 'que A es mejor', 'que hay un error'], ok: 1, si: 'Ausencia de evidencia no es evidencia de ausencia.', no: 'Mira qué tan ancho es el intervalo.' },
{ q: 'Con un millón de datos y p < 0,001, hay que preguntar…', o: ['nada más', 'cuánto mide el efecto y si importa', 'por la mediana', 'por el software'], ok: 1, si: 'Con n enorme, todo es significativo.', no: '¿Significativo es lo mismo que grande?' },
],
explica: { q: 'Explica qué quiere decir que un resultado «puede deberse al azar», con monedas.', claves: ['Una moneda justa también da 7 caras de 10 a veces.', 'Se pregunta qué tan raro sería sin truco.', 'Más lanzamientos, menos engaño.', 'Y si lanzas muchas monedas, alguna saldrá rara.'] },
uso: R`
- **Comparar** controladores, materiales, algoritmos.
- **Control de calidad.**
- **Fiabilidad** de un robot.
- **Leer artículos** sin tragar entero.`,
ref: [['montgomery', 'Intervalos, pruebas t, ANOVA'], ['ioannidis', 'Potencia, sesgo y pruebas múltiples'], ['doe', 'Análisis de experimentos']],
};
