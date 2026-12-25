const R = String.raw;
export default {
idea: R`
Un descubrimiento que nadie entiende no existe. Y casi nadie lee un artículo de principio a fin: leen el título, el resumen, miran las figuras y deciden en **tres minutos** si sigues existiendo.

Escribir bien no es adornar lo que ya sabes. Es descubrir, frase a frase, que **no** lo sabías tan bien.`,
teoria: R`
## Un artículo, una idea
Antes de escribir, complétala: *"Mostramos que ____, lo que importa porque ____."* Si no cabe en una frase, todavía son dos artículos o ninguno.

## La forma: IMRaD
| Sección | Contesta |
|-|-|
| **Introducción** | ¿qué problema, qué se sabe, qué falta, qué hago? |
| **Métodos** | ¿cómo, con detalle para repetirlo? |
| **Resultados** | ¿qué salió? sin interpretar |
| **Discusión** | ¿qué significa, qué límites tiene? |
Se escribe en otro orden: figuras → métodos → resultados → discusión → introducción → **resumen al final**.
**Resumen en seis frases:** contexto, problema, hueco, qué hicimos, resultado **con número**, consecuencia.

## Párrafos que se entienden
- La primera frase dice de qué trata; las demás la sostienen.
- Lo conocido al principio de la frase, lo **nuevo** al final.
- Verbos en vez de sustantivos: "medimos", no "se procedió a la realización de la medición".
- Un término, una cosa. No cambies de palabra "para no repetir".
- Quita *muy*, *claramente*, *obviamente*. Si fuera obvio, no haría falta decirlo.
**Calibra las afirmaciones:** demostramos (hay prueba) > los datos indican > sugieren > especulamos.

## Argumentar
Afirmación ← razones ← evidencia, más la **garantía** que las une y la respuesta a la objeción más fuerte. Nómbrala tú antes que el revisor.

## Figuras: donde se decide todo
- **Una figura, un mensaje**, y ese mensaje es la primera frase del pie.
- Enseña los **datos**, no solo barras con bigotes: puntos, cajas.
- Di qué son las barras de error: desviación, error estándar o intervalo.
- Ejes con unidades. Las barras empiezan en cero; las líneas, no necesariamente.
- Colores distinguibles por daltónicos, y que se lea en gris.
- Nada de 3D ni de tortas para comparar.
$$ \text{factor de engaño}=\frac{\text{tamaño del efecto en la gráfica}}{\text{tamaño del efecto en los datos}} $$ # Tufte. Debe valer 1. Cortar el eje de unas barras lo dispara.

## Números
Cifras según la incertidumbre: 12,4 ± 0,3, no 12,384719. Tablas para valores exactos; gráficas para formas.

## Presentar en vivo
Una idea por diapositiva; el título es la **conclusión**, no el tema. Unos 60–90 s cada una. Ensaya en voz alta, con reloj. Ten diapositivas de reserva para las preguntas que temes.

## Honestidad
Citar lo ajeno (texto, datos, figuras, código), y declarar intereses y uso de herramientas de IA según la revista. Fabricar, falsear o plagiar acaba carreras. Autores: quienes aportaron de verdad y **responden** por el contenido.

## La revisión por pares
Responde a **cada** comentario, con lo que cambiaste y dónde. Si el revisor no entendió, el texto no estaba claro.`,
form: [[R`FE=\frac{\text{efecto dibujado}}{\text{efecto real}}`, 'Factor de engaño de Tufte'], [R`t\approx\frac{\text{palabras}}{130/\text{min}}`, 'Duración de una charla'], [R`n_{diap}\approx\frac{t}{75\ \text{s}}`, 'Cuántas diapositivas']],
ejemplo: { t: 'Reescribir un resumen y desenmascarar una gráfica', d: { a: 91, b: 94, o: 90, w0: 74, w1: 88, t: 15, q: 3, v: 130 }, c: ({ a, b, o, t, q, v }) => ({ r: (100 * (b - a)) / a, g: (100 * (b - o - (a - o))) / (a - o), fe: ((b - a) / (a - o)) / ((b - a) / a), k: (b - o) / (a - o), er: (100 * (100 - b)) / (100 - a), w: (t - q) * v, n: ((t - q) * 60) / 75 }), x: R`
**Antes:**
«En el presente trabajo se aborda la problemática de la realización del agarre de objetos, que es muy importante en robótica. Se propone un novedoso enfoque. Los resultados obtenidos demuestran claramente que el método funciona de forma muy satisfactoria.»
¿Qué se midió? ¿Contra qué? ¿Cuánto? **Nada** de eso está.
**Después, en seis frases:**
«Los robots de almacén agarran bien objetos rígidos. Con bolsas y prendas fallan una de cada diez veces, porque la forma cambia al tocarlas. Los métodos actuales planean el agarre una sola vez, antes del contacto. Proponemos corregirlo durante los primeros 200 ms con la señal táctil de los dedos. En 600 agarres por método, con 40 objetos deformables, los fallos bajaron de 9 a 6 % (diferencia: 3 puntos; IC 95 %: 0 a 6). La mejora no exige cámaras adicionales, pero desaparece con objetos de menos de 20 g.»
Mismo largo. Ahora se puede **creer**, y también discutir. Nota el límite inferior del intervalo: casi toca el cero, y se dice.
**La gráfica del primer borrador:** dos barras, {{a}} y {{b}} % de éxito, con el eje cortado en {{o}} %.
- En los datos, la segunda es {{r:1}} % mayor.
- En el dibujo, **{{k:0}} veces** más alta: un {{g:0}} % más.
- Factor de engaño: $300/3{,}3\approx{{fe:0}}$.
**¿Cómo mostrarlo bien?** Puntos con su intervalo, y el eje en **fallos**, que es lo que importa: de 9 a 6 %, un tercio menos. Honesto **y** más convincente.
**La charla:** {{t}} minutos, {{q}} para preguntas. Quedan 12: unas {{w:0}} palabras y {{n:0}} diapositivas. No 34.
**Interpretación.** Escribir claro no simplifica la idea. Obliga a que haya una.` },
lab: ['comparar', { n: 400, s: 20, e: 'var', o: 7, ini: 1, rep: 'med' }, ['Escribe el pie de esta figura: mensaje, n, qué es la barra.', 'Cambia a «la mejor corrida»: ¿qué frase deshonesta permitiría?', 'Redacta el resultado en una línea con número e intervalo.']],
ej: [
{ n: 1, g: (r) => { const a = r.e(40, 90); return { a, b: a + r.e(2, 9), o: a - r.e(1, 10) }; }, x: 'Una gráfica de barras compara {{a}} y {{b}} con el eje empezando en {{o}}. ¿Cuántas veces más alta se ve la segunda barra? ¿Qué porcentaje es realmente mayor? ¿Factor de engaño?', p: [['k', 'Se ve', 'veces'], ['r', 'Real', '%'], ['F', 'Factor', '']], s: ({ a, b, o }) => ({ k: (b - o) / (a - o), r: (100 * (b - a)) / a, F: a / (a - o) }), h: ['Altura dibujada = valor − inicio del eje.', 'Efecto dibujado: $(b-a)/(a-o)$.'], y: R`{{k:2}} veces; {{r:2}} %; factor {{F:1}}.`, m: [[({ a, b }) => ({ k: b / a }), 'Eso es lo real. En el dibujo se descuenta el inicio del eje.']] },
{ n: 2, g: (r) => ({ k: r.e(0, 3) }), x: d => `¿Qué frase está mejor calibrada para esto? «${['Un solo ensayo mostró menos vibración', 'En 30 ensayos pareados el error bajó 0,6 cm (IC 95 %: 0,2 a 1,0)', 'La energía se conservó dentro de 0,1 % en la simulación, como exige la ecuación', 'Creemos que la causa es la humedad, pero no la medimos'][d.k]}»`, p: [['r', 'Mejor formulación', '', [['a', '«Observamos una vez…; habrá que repetirlo»'], ['b', '«Los datos indican una reducción de…»'], ['c', '«La implementación es coherente con la conservación de la energía»'], ['d', '«Especulamos que…; no se comprobó»']]]], s: ({ k }) => ({ r: 'abcd'[k] }), h: ['¿Cuánta evidencia hay detrás? La frase debe pesar lo mismo.'], y: R`La fuerza del verbo debe igualar la fuerza de la evidencia.`, m: [[({ k }) => ({ r: 'bcda'[k] }), 'Vuelve a contar: ¿cuántos ensayos, y qué se midió de verdad?']] },
{ n: 3, g: (r) => ({ t: r.e(8, 45), q: r.e(2, 7), v: r.e(110, 150, 5), s: r.e(50, 100, 5), n: r.e(6, 45), a: r.e(5, 20), b: r.e(1, 4) }), x: 'a) Tienes {{t}} min, {{q}} para preguntas; hablas a {{v}} palabras/min y dedicas {{s}} s por diapositiva. ¿Cuántas palabras caben? ¿Cuántas diapositivas (redondea hacia abajo)? b) Los fallos bajan de {{a}} % a {{b}} %. ¿Reducción **relativa**, en %? ¿Y en puntos porcentuales?', p: [['w', 'Palabras', ''], ['d', 'Diapositivas', '', 0.001], ['r1', 'Relativa', '%'], ['p1', 'Puntos', '', 0.001]], piso: { p1: 0.01 }, s: ({ t, q, v, s, a, b }) => ({ w: (t - q) * v, d: Math.floor(((t - q) * 60) / s + 1e-9), r1: (100 * (a - b)) / a, p1: a - b }), h: ['Relativa: sobre el valor inicial.', 'Puntos: simple resta.'], y: R`{{w:0}} palabras; {{d}} diapositivas; {{r1:0}} % relativo, {{p1}} puntos. Di **ambos**.`, m: [[({ a, b, t, v }) => ({ r1: a - b, w: t * v }), 'Puntos y porcentaje relativo no son lo mismo, y las preguntas también ocupan tiempo.']] },
],
falla: { t: 'un artículo rechazado por «confuso»', x: 'Los resultados son buenos. El autor usa «error», «desviación» e «imprecisión» para lo mismo, la figura principal tiene nueve curvas sin nombre directo, y la contribución aparece en la página 6.', q: '¿Qué arreglas primero?', l: ['La tipografía', 'La contribución en la primera página, un término por concepto y una figura con un solo mensaje', 'Añadir más ecuaciones', 'Traducirlo mejor'], ok: 1, si: 'El revisor no debe **buscar** la idea. Los datos no cambian; ahora se ven.', no: ['No es lo que confunde.', '', 'Confundirá más.', 'La confusión es de estructura.'] },
preg: [
{ q: 'El resumen se escribe…', o: ['al principio', 'al final, cuando ya sabes qué demostraste', 'nunca', 'copiando la introducción'], ok: 1, si: 'Resume lo que hay, no lo que esperabas.', no: '¿Puedes resumir lo que aún no existe?' },
{ q: 'Una barra de error sin explicación…', o: ['es la desviación, siempre', 'puede ser tres cosas muy distintas: hay que decirlo', 'no importa', 'es el máximo'], ok: 1, si: 'Desviación, error estándar o intervalo.', no: '¿Cuánto se reduce el error estándar con n = 100?' },
{ q: '«Los fallos bajaron 50 %» puede significar…', o: ['solo de 100 a 50', 'de 2 a 1 %, o de 40 a 20 %: faltan los valores', 'nada', 'de 50 a 0'], ok: 1, si: 'Da siempre los absolutos.', no: 'Relativo sin base no informa.' },
],
explica: { q: 'Cuenta tu proyecto favorito en seis frases: contexto, problema, hueco, qué hiciste, resultado con número y para qué sirve.', claves: ['Una sola idea central.', 'Un número con su duda.', 'Un límite dicho por ti.', 'Que lo entienda alguien que no estuvo ahí.'] },
uso: R`
- **Informes** que alguien lee.
- **Tesis y artículos.**
- **Pedir presupuesto.**
- **Documentar** un robot para quien lo mantendrá.`,
ref: [['booth', 'Argumento, estructura y revisión'], ['tufte', 'Integridad gráfica'], ['montgomery', 'Presentación de datos']],
};
