const R = String.raw;
export default {
idea: R`
Alguien, en algún laboratorio, ya tuvo tu problema. Quizás en 1987. Quizás lo resolvió, quizás gastó tres años en descubrir que tu idea **no funciona**.

Dos semanas en la biblioteca pueden ahorrarte dos años en el taller. Hay quien prefiere al revés.`,
teoria: R`
## Para qué se revisa
No es para llenar la bibliografía. Es para responder:
1. ¿Qué se sabe ya, y con qué solidez?
2. ¿Qué métodos y datos usan?
3. ¿Dónde se contradicen?
4. ¿Qué hueco es real, y no solo una búsqueda mal hecha?

## Tipos de fuente
| | Fortaleza | Cuidado |
|-|-|-|
| **Libro de texto** | consolidado, ordenado | va años atrás |
| **Revisión** (*review*) | mapa del campo | la mirada de su autor |
| **Artículo revisado** | detalle, método | un solo estudio |
| **Preprint** (arXiv) | lo más nuevo | nadie lo ha revisado |
| **Norma** | consenso, obligación | cambia de edición |
| **Hoja de datos** | el número exacto | condiciones en letra pequeña |
| **Blog, video** | intuición | verifica todo |
En un campo nuevo: libro, revisión reciente, y luego artículos.

## Buscar bien
**Convierte la pregunta en conceptos**, busca sinónimos y combínalos:
:::text
("soft robot" OR "soft actuator" OR "pneumatic actuator")
AND ("closed-loop" OR "feedback control")
AND (hysteresis)
:::
Busca en inglés. Usa varios sitios: Google Scholar, IEEE Xplore, Scopus, arXiv.
**Bola de nieve:** de un artículo bueno, hacia atrás (sus referencias) y hacia **adelante** (quién lo cita). Lo segundo es lo que la gente olvida.
Para cuando las búsquedas nuevas solo devuelven lo que ya tienes.

## Leer en tres pasadas (Keshav)
1. **5–10 minutos:** título, resumen, figuras, conclusiones. ¿Qué tipo de trabajo es? ¿Me sirve? La mayoría se queda aquí.
2. **Una hora:** todo menos las demostraciones. Mira las gráficas con lupa.
3. **Varias horas:** reconstrúyelo como si fuera tuyo. Cada supuesto, cada elección. Solo para los imprescindibles.

## Leer en contra
- ¿Compara contra un rival **bien ajustado** o contra un muñeco de paja?
- ¿Cuántas repeticiones? ¿Barras de qué?
- ¿Probó donde su método es débil?
- ¿Las conclusiones dicen más que los datos?
- ¿Hay código y datos?
- ¿Quién lo pagó?
Citado mucho no es lo mismo que correcto.

## Guardar lo leído
Una **matriz**: filas, artículos; columnas, método, plataforma, métrica, resultado, límites, tu opinión. Los huecos aparecen solos, en las celdas vacías.
Usa un gestor (Zotero es libre). Nunca cites lo que no leíste, ni copies una cita de otro: los errores de referencia se heredan por décadas.

## Revisión sistemática
Cuando la pregunta es "¿qué dice **toda** la evidencia?", el protocolo se fija antes: bases, términos, criterios de inclusión, y dos personas que filtran por separado. PRISMA dice cómo informarla.
$$ \kappa=\frac{p_o-p_e}{1-p_e} $$ # Acuerdo entre dos revisores, descontando el que habría por azar.`,
form: [[R`\text{sensibilidad}=\frac{\text{relevantes hallados}}{\text{relevantes que existen}}`, 'Qué tan completa es la búsqueda'], [R`\text{precisión}=\frac{\text{relevantes hallados}}{\text{hallados}}`, 'Qué tan limpia'], [R`\kappa=\frac{p_o-p_e}{1-p_e}`, 'Acuerdo entre revisores (kappa de Cohen)'], [R`\hat N=\frac{n_1n_2}{m}`, 'Captura y recaptura: cuántos existen']],
ejemplo: { t: 'Una revisión, con números', d: { n1: 420, n2: 260, m: 130, a: 52, b: 18, c: 12, d1: 468, t1: 3, t2: 45, t3: 5 }, c: ({ n1, n2, m, a, b, c, d1, t1, t2, t3 }) => { const u = n1 + n2 - m, N = a + b + c + d1, po = (a + d1) / N, y = ((a + b) / N) * ((a + c) / N), no = ((c + d1) / N) * ((b + d1) / N), pe = y + no, k = (po - pe) / (1 - pe), q = a + b + c, in1 = 58, r1 = 44, r2 = 38, rm = 30; return { u, N, po: 100 * po, pe, k, q, r1, r2, rm, h: r1 + r2 - rm, Nh: (r1 * r2) / rm, s: (100 * (r1 + r2 - rm)) / ((r1 * r2) / rm), H1: (N * t1) / 60, H2: (q * t2) / 60, H3: 12 * t3 }; }, x: R`
**Pregunta.** ¿Qué control de lazo cerrado compensa la histéresis de actuadores blandos neumáticos?
**Búsqueda.** Base A: {{n1}} resultados. Base B: {{n2}}. Repetidos: {{m}}. Únicos: $420+260-130={{u}}$.
**Filtrar por título y resumen**, dos personas, con criterios escritos antes:
| | B: sí | B: no |
|-|-|-|
| **A: sí** | {{a}} | {{b}} |
| **A: no** | {{c}} | {{d1}} |
Coinciden en el {{po:1}} %. Suena magnífico. Pero como casi todo se descarta, al azar ya coincidirían en el {{pe:2}} de los casos:
$$ \kappa=\frac{0{,}945-0{,}786}{1-0{,}786}={{k:2}} $$
Acuerdo sustancial. Los $18+12$ en disputa se discuten; una vez aclarado el criterio, casi todos se resuelven.
**¿Cuántos se nos escapan?** De los finalmente relevantes, la base A tenía {{r1}}, la B {{r2}}, y ambas {{rm}}. En total hallamos {{h}}. Si las bases fueran independientes:
$$ \hat N=\frac{44\times38}{30}\approx{{Nh:0}} $$
Tenemos cerca del {{s:0}} %. Seguir las citas hacia adelante debería encontrar parte del resto.
**El costo.** Filtrar: {{H1:0}} h por persona. Segunda pasada a {{q}}: {{H2:0}} h. Tercera pasada a 12: {{H3}} h. Unas siete semanas a media jornada.
**El hallazgo.** En la matriz, la columna "duración del ensayo" casi nunca pasa de cien ciclos. **Ese** es el hueco: nadie sabe si la compensación sirve al ciclo diez mil.
**Interpretación.** El hueco no salió de una inspiración. Salió de una columna vacía.` },
lab: ['comparar', { n: 400, s: 1, e: 'uno', o: 7, ini: 1, rep: 'mej' }, ['Esta es la gráfica típica de un mal artículo: una semilla, un escenario.', 'Cambia la semilla inicial: ¿cambia el "ganador"?', 'Pasa a 30 semillas y escenarios variados: ¿qué le creerías ahora?']],
ej: [
{ n: 1, g: (r) => ({ a: r.e(100, 600, 10), b: r.e(100, 500, 10), m: r.e(20, 90, 5), r1: r.e(20, 60) }), x: 'Dos bases devuelven {{a}} y {{b}} artículos, con {{m}} repetidos. ¿Cuántos únicos hay? Si {{r1}} resultan relevantes, ¿qué precisión tuvo la búsqueda?', p: [['u', 'Únicos', ''], ['p', 'Precisión', '%']], s: ({ a, b, m, r1 }) => ({ u: a + b - m, p: (100 * r1) / (a + b - m) }), h: ['Los repetidos se cuentan una sola vez.'], y: R`{{u}} únicos; {{p:1}} %.`, m: [[({ a, b, m, r1 }) => ({ u: a + b, p: (100 * r1) / (a + b) }), 'Resta los repetidos.']] },
{ n: 2, g: (r) => ({ a: r.e(20, 80), b: r.e(3, 25), c: r.e(3, 25), d: r.e(100, 400, 5) }), x: 'Dos revisores: ambos incluyen {{a}}; solo A incluye {{b}}; solo B, {{c}}; ambos excluyen {{d}}. Calcula el acuerdo observado y el kappa de Cohen.', p: [['o', 'Acuerdo', '%'], ['k', '$\\kappa$', '', 0.03]], s: ({ a, b, c, d }) => { const N = a + b + c + d, o = (a + d) / N, e = ((a + b) * (a + c) + (c + d) * (b + d)) / N ** 2; return { o: 100 * o, k: (o - e) / (1 - e) }; }, h: ['$p_e$: producto de las proporciones de «sí» más producto de las de «no».'], y: R`{{o:1}} %; κ = {{k:3}}.`, m: [[({ a, b, c, d }) => ({ k: (a + d) / (a + b + c + d) }), 'Eso es el acuerdo bruto: falta descontar el azar.']] },
{ n: 3, g: (r) => ({ x: r.e(20, 60), y: r.e(20, 60), m: r.e(8, 18), t: r.e(2, 6), n: r.e(200, 900, 50) }), x: 'La búsqueda A halló {{x}} artículos relevantes, la B {{y}}, y {{m}} aparecen en ambas. ¿Cuántos relevantes calculas que existen? ¿Qué porcentaje tienes ya? Si filtrar toma {{t}} min por resumen, ¿cuántas horas cuestan {{n}}?', p: [['N', 'Existen', ''], ['s', 'Cobertura', '%'], ['h', 'Horas', 'h']], s: ({ x, y, m, t, n }) => { const N = (x * y) / m; return { N, s: (100 * (x + y - m)) / N, h: (n * t) / 60 }; }, h: ['$\\hat N=n_1n_2/m$: el método de marcar peces y volver a pescar.'], y: R`≈ {{N:0}}; {{s:0}} %; {{h:1}} h. (Si las bases comparten sesgos, existen más.)`, m: [[({ x, y, m }) => ({ N: x + y - m, s: 100 }), 'Eso es lo que **encontraste**, no lo que existe.']] },
],
falla: { t: 'una referencia que nadie leyó', x: 'Un número de rigidez aparece en quince artículos, cada uno citando al anterior. Al llegar al original, de 1974, el valor era para otro material y tenía una coma mal puesta.', q: '¿Qué práctica lo evita?', l: ['Citar el artículo más reciente', 'Ir a la fuente original de todo número que uses', 'Citar los quince', 'Promediar'], ok: 1, si: 'Quince citas en cadena son **una** sola evidencia, repetida.', no: ['Es el último eslabón de la cadena.', '', 'Son la misma fuente.', 'Promediarías copias.'] },
preg: [
{ q: 'La primera pasada de lectura sirve para…', o: ['entender las ecuaciones', 'decidir si merece la segunda', 'copiar el método', 'citar'], ok: 1, si: 'Cinco minutos bien usados.', no: '¿Cuántos artículos sobreviven?' },
{ q: 'Un preprint es…', o: ['falso', 'un trabajo aún sin revisión por pares', 'una norma', 'un resumen'], ok: 1, si: 'Puede ser excelente; nadie independiente lo ha comprobado.', no: '¿Qué paso le falta?' },
{ q: 'Dos revisores coinciden en 95 %, pero κ = 0,3. Significa que…', o: ['κ está mal', 'casi todo ese acuerdo se daría por azar', 'son expertos', 'faltan artículos'], ok: 1, si: 'Si casi todo se excluye, coincidir es fácil.', no: '¿Qué descuenta κ?' },
],
explica: { q: 'Explica cómo averiguarías si alguien ya resolvió tu problema, a alguien que solo usa el primer resultado de Google.', claves: ['Buscar con varias palabras y en varios sitios.', 'De uno bueno, ver a quién cita y quién lo cita.', 'Leer rápido muchos y a fondo pocos.', 'Desconfiar: preguntar cómo lo midieron.'] },
uso: R`
- **Antes de cualquier proyecto** serio.
- **Elegir un algoritmo o material.**
- **Tesis y propuestas.**
- **Discutir con evidencia.**`,
ref: [['keshav', 'El método de tres pasadas'], ['prisma', 'Informe de revisiones sistemáticas'], ['booth', 'Fuentes, preguntas y argumentos']],
};
