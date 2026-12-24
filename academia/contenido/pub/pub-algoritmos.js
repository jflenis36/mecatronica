import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
"Nuestro método es 23 % mejor." Al leer la letra pequeña: mejor que un rival con parámetros por defecto, en el único mapa donde lo probaron, promediando las corridas que terminaron.

Comparar algoritmos es un experimento. Y el experimentador tiene un favorito. Hay que diseñarlo de modo que **tu favorito pueda perder**.`,
teoria: R`
## Antes de correr nada
1. ¿Qué afirmación quieres sostener? "Más rápido" no basta: ¿en qué problemas, con qué garantía?
2. ¿Qué **métrica** la mide? Solo una principal, elegida antes.
3. ¿Contra quién? El **mejor rival conocido**, y además uno simple. Muchas ideas brillantes pierden contra una línea base bien ajustada.

## Trato justo
- **Mismo presupuesto de sintonía** para todos: igual número de pruebas, mismo tiempo.
- Mismo hardware, lenguaje y nivel de optimización, o decirlo.
- Mismas semillas y mismos problemas: diseño **pareado**.
- Sintonizar en un conjunto y evaluar en **otro**.

## Los problemas de prueba
Un escenario es una anécdota. Hace falta una **familia**: fáciles, difíciles, y donde tu método sea débil. Usa bancos públicos si existen. Lo que elijas a mano, declara cómo.
!val *No hay almuerzo gratis* (Wolpert y Macready): promediado sobre **todos** los problemas posibles, ningún optimizador supera a otro. Ganar significa aprovechar la estructura de **cierta** familia: di cuál.

## Algoritmos con azar
Una corrida no es un resultado. Mínimo 20–30 semillas; con colas largas, más. Informa la distribución: mediana, percentiles 10 y 90, **y la tasa de éxito**.

## Corridas que no terminan
Promediar solo las que terminaron premia a quien falla. Se usa la **curva de éxito contra tiempo**, o el tiempo penalizado:
$$ PAR_{10}=\frac{\sum t_{éxito}+10\,T_{lim}\,n_{fallo}}{n} $$ # Cada fallo cuenta diez veces el límite.
Con reinicios, el tiempo esperado hasta acertar:
$$ E[T]\approx \bar t_{éxito}+\frac{1-p}{p}\,T_{lim} $$ # p: tasa de éxito por intento.

## Comparar entre muchos problemas
No promedies tiempos de 1 ms con tiempos de 10 s: el grande lo decide todo. Usa **razones** y su media **geométrica**, o rangos (Wilcoxon, Friedman).
$$ \bar r_g=\left(\prod_i\frac{t_{B,i}}{t_{A,i}}\right)^{1/m} $$ # La media aritmética de razones puede decir que A gana a B **y** que B gana a A.
**Perfil de desempeño** (Dolan–Moré): para cada τ, en qué fracción de problemas el método está dentro de τ veces el mejor. A la izquierda se ve la rapidez; a la derecha, la robustez.

## ¿Por qué gana? Ablación
Quita una pieza cada vez y vuelve a medir. A menudo, lo que se presentaba como la gran idea aporta 1 %, y un detalle del apéndice, 20 %.

## Complejidad y reloj
$O(n\log n)$ dice cómo crece, no quién gana con **tu** n. Informa ambas: escala teórica y tiempo medido.`,
form: [[R`\bar r_g=\left(\prod r_i\right)^{1/m}`, 'Media geométrica de razones'], [R`PAR_{10}`, 'Tiempo penalizado por fallos'], [R`E[T]=\bar t+\frac{1-p}{p}T_{lim}`, 'Tiempo esperado con reinicios'], [R`n\ge\frac{p(1-p)\,z^2}{e^2}`, 'Corridas para medir una tasa']],
ejemplo: { t: 'El planificador «23 % más rápido»', d: { ta: 1.54, tb: 2.0, pa: 0.72, pb: 0.96, T: 10, n: 100, r1: 0.5, r2: 0.8, r3: 4, r4: 0.7, r5: 5 }, c: ({ ta, tb, pa, pb, T, n, r1, r2, r3, r4, r5 }) => { const R = [r1, r2, r3, r4, r5]; return { g: 100 * (1 - ta / tb), Pa: pa * ta + (1 - pa) * 10 * T, Pb: pb * tb + (1 - pb) * 10 * T, Ea: ta + ((1 - pa) / pa) * T, Eb: tb + ((1 - pb) / pb) * T, ar: R.reduce((a, b) => a + b) / 5, iv: R.reduce((a, b) => a + 1 / b, 0) / 5, gm: Math.exp(R.reduce((a, b) => a + Math.log(b), 0) / 5), ea: 196 * Math.sqrt((pa * (1 - pa)) / n), eb: 196 * Math.sqrt((pb * (1 - pb)) / n), A: 100 * pa, B: 100 * pb, z: (pb - pa) / Math.sqrt((pa * (1 - pa) + pb * (1 - pb)) / n) }; }, x: R`
**La afirmación.** A tarda {{ta}} s en promedio; B, {{tb:1}} s. "A es {{g:0}} % más rápido."
**La letra pequeña:** promedio "de las corridas exitosas". Con límite de {{T}} s y {{n}} corridas, A resolvió el {{A:0}} %, y B el {{B:0}} %. Las 28 que A no resolvió **desaparecieron** de la cuenta: justo las difíciles.
**Contando los fallos:**
| | A | B |
|-|-|-|
| Media de los éxitos | **{{ta}} s** | {{tb:1}} s |
| PAR₁₀ | {{Pa:1}} s | **{{Pb:1}} s** |
| Esperado con reinicios | {{Ea:1}} s | **{{Eb:1}} s** |
Gana B, y no por poco.
**¿Es real la diferencia de éxito?** 72 ± {{ea:0}} % contra 96 ± {{eb:0}} %: $z={{z:1}}$. Sí.
**Entre cinco mapas,** la razón $t_B/t_A$ sale 0,5; 0,8; 4; 0,7; 5.
- Media aritmética de $t_B/t_A$: {{ar:1}} → "A es el doble de rápido".
- Media aritmética de $t_A/t_B$: {{iv:2}} → "A es un poco más **lento**". Con los mismos datos.
- Media **geométrica**: {{gm:2}}, y su inversa coincide. A gana algo, pero solo por dos mapas de pasillos largos.
**La conclusión honesta.** «A es más rápido en pasillos largos; en espacios abiertos es más lento, y falla en el 28 % de los casos difíciles.» Menos vendible. **Mucho** más útil: dice cuándo usar cada uno.` },
lab: ['comparar', { n: 400, s: 5, e: 'uno', o: 7, ini: 1, rep: 'mej' }, ['Con «la mejor corrida», ¿quién gana? ¿Y con la media?', 'Sube a 30 semillas y escenarios variados.', 'Escribe una conclusión que tu rival firmaría.']],
ej: [
{ n: 1, g: (r) => ({ t: r.e(5, 40) / 10, p: r.e(40, 98, 2), T: r.de([5, 10, 30, 60]) }), x: d => `Un planificador acierta el ${d.p} % de las veces, con media de ${f(d.t, 1)} s en los éxitos; el límite es ${d.T} s. Calcula PAR₁₀ y el tiempo esperado hasta acertar, reiniciando.`, p: [['P', 'PAR₁₀', 's'], ['E', 'Esperado', 's']], s: ({ t, p, T }) => ({ P: (p * t + (100 - p) * 10 * T) / 100, E: t + ((100 - p) / p) * T }), h: ['Cada fallo cuenta $10\\,T_{lim}$.', '$(1-p)/p$ intentos fallidos en promedio.'], y: R`{{P:1}} s y {{E:2}} s.`, m: [[({ t }) => ({ P: t, E: t }), 'Eso ignora los fallos: es el truco que hay que evitar.']] },
{ n: 2, g: (r) => ({ a: r.de([0.25, 0.5, 0.8, 1.2]), b: r.de([2, 3, 4, 5]), c: r.de([0.5, 0.9, 1.5, 2]), d: r.de([0.4, 0.6, 1, 3]) }), x: d => `Razón $t_B/t_A$ en cuatro problemas: ${f(d.a, 2)}; ${f(d.b, 1)}; ${f(d.c, 1)}; ${f(d.d, 1)}. ¿Media geométrica? ¿Y la media aritmética? ¿Según la geométrica, quién es más rápido?`, p: [['g', 'Geométrica', ''], ['m', 'Aritmética', ''], ['q', 'Gana', '', [['A', 'A'], ['B', 'B']]]], s: ({ a, b, c, d }) => { const g = (a * b * c * d) ** 0.25; return { g, m: (a + b + c + d) / 4, q: g > 1 ? 'A' : 'B' }; }, h: ['Raíz cuarta del producto.', 'Si $t_B/t_A>1$, B tardó más.'], y: R`{{g:3}} (aritmética {{m:3}}).`, m: [[({ a, b, c, d }) => ({ g: (a + b + c + d) / 4 }), 'Con razones, la aritmética cambia de ganador según cuál pongas arriba.']] },
{ n: 3, g: (r) => ({ p: r.e(60, 95), e: r.e(2, 10), k: r.e(2, 6), s: r.e(20, 50, 10), t: r.e(10, 120, 10), m: r.e(3, 20) }), x: 'a) Para medir una tasa de éxito cercana a {{p}} % con ±{{e}} puntos (95 %), ¿cuántas corridas hacen falta (hacia arriba)? b) Un estudio con {{k}} algoritmos, {{m}} escenarios, {{s}} semillas y hasta {{t}} s por corrida: ¿cuántas corridas son? ¿Cuántas horas, como máximo, en un solo núcleo?', p: [['n', 'Corridas', '', 0.01], ['N', 'Estudio', '', 0.001], ['h', 'Tiempo', 'h']], s: ({ p, e, k, s, t, m }) => { const q = p / 100, N = k * m * s; return { n: Math.ceil((q * (1 - q) * 1.96 ** 2) / (e / 100) ** 2 - 1e-9), N, h: (N * t) / 3600 }; }, h: ['$n=p(1-p)\\,1{,}96^2/e^2$.'], y: R`{{n}} corridas; {{N}} en total, hasta {{h:1}} h.`, m: [[({ p, e }) => { const q = p / 100; return { n: Math.ceil((Math.sqrt(q * (1 - q)) * 1.96) / (e / 100)) }; }, 'Falta elevar al cuadrado: el error cae con $\\sqrt n$.']] },
],
falla: { t: 'un artículo imposible de repetir', x: 'Un método supera al rival en 40 %. Otro grupo ajusta al rival con el mismo número de pruebas que los autores dedicaron a su propio método. La ventaja desaparece.', q: '¿Qué falló en la comparación original?', l: ['El hardware', 'El presupuesto de sintonía desigual: se comparó un método afinado con uno de fábrica', 'Las semillas', 'La métrica'], ok: 1, si: 'Es la causa más frecuente de «mejoras» que no sobreviven. Informa siempre cuánto se sintonizó cada uno.', no: ['Sería igual para ambos.', '', 'Habría ruido, no 40 %.', 'Era la misma.'] },
preg: [
{ q: 'Promediar solo las corridas exitosas favorece a…', o: ['nadie', 'el algoritmo que falla en lo difícil', 'el más robusto', 'el más lento'], ok: 1, si: 'Le quitas sus peores casos.', no: '¿Qué corridas desaparecen?' },
{ q: 'Una ablación consiste en…', o: ['borrar datos', 'quitar una pieza del método y volver a medir', 'comparar con otro método', 'reducir el código'], ok: 1, si: 'Dice qué parte aporta de verdad.', no: '¿Cómo sabrías cuál idea funciona?' },
{ q: 'Elegir el escenario después de ver dónde ganas es…', o: ['eficiente', 'sesgo: el equivalente a p-hacking', 'normal y correcto', 'una ablación'], ok: 1, si: 'Los escenarios se fijan antes.', no: '¿Podía perder tu favorito?' },
],
explica: { q: 'Explica cómo harías una carrera justa entre dos corredores cuando uno es amigo tuyo.', claves: ['Misma pista, mismo día, mismas zapatillas.', 'Varias carreras, en distintos terrenos.', 'Contar también cuando no llega a la meta.', 'Decidir las reglas antes de correr.'] },
uso: R`
- **Elegir un planificador** o un filtro para tu robot.
- **Leer artículos** con criterio.
- **Tesis y publicaciones.**
- **Comprar:** los fabricantes también eligen el escenario.`,
ref: [['montgomery', 'Diseños pareados y tasas'], ['doe', 'Bloques y comparaciones múltiples'], ['lavalle', 'Planificadores por muestreo']],
};
