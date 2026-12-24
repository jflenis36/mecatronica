const R = String.raw;
export default {
idea: R`
Cambias el filamento, y la pieza sale mejor. "El filamento nuevo es mejor". ¿Seguro? Ese día también hacía menos humedad, la boquilla estaba recién limpia y tú tenías ganas de que funcionara.

La ciencia no es saber más cosas. Es un conjunto de trucos, afinados durante cuatro siglos, para una sola tarea: **no engañarte a ti mismo**. Y tú eres la persona más fácil de engañar que conoces.`,
teoria: R`
## Afirmaciones que se pueden perder
"Este controlador es mejor." ¿Que cuál, en qué, cuánto? Nada puede contradecirla, así que no dice nada.
"Con carga entre 0 y 2 kg, reduce el error RMS al menos un 20 % frente a un PID sintonizado con el mismo presupuesto." Eso puede **fallar**. Eso es una hipótesis.
Karl Popper lo llamó **falsabilidad**: una teoría científica prohíbe cosas. Cuantas más prohíbe, más arriesga, y más vale si sobrevive.

## Confirmar no es demostrar
Mil cisnes blancos no prueban que todos lo sean; uno negro prueba que no. En lógica:
$$ (H\Rightarrow E),\ E\ \nRightarrow\ H\qquad\text{pero}\qquad (H\Rightarrow E),\ \neg E\ \Rightarrow\ \neg H $$ # Que la predicción se cumpla no prueba la hipótesis: otra causa pudo producir lo mismo.
!ojo En la práctica no es tan limpio (tesis de **Duhem–Quine**): una predicción fallida puede deberse a la hipótesis, al sensor, al código o a un supuesto olvidado. Falsar señala un **conjunto** de sospechosos.

## Cuánto debe cambiar tu opinión
Bayes pone números a la prudencia:
$$ \frac{P(H\mid E)}{P(\neg H\mid E)}=\frac{P(E\mid H)}{P(E\mid\neg H)}\cdot\frac{P(H)}{P(\neg H)} $$ # Creencia nueva = fuerza de la evidencia × creencia previa.
Una evidencia que aparecería **igual** si la hipótesis fuera falsa tiene factor 1: no mueve nada, por vistosa que sea.
Consecuencia: afirmaciones sorprendentes piden pruebas más fuertes.

## Correlación y causa
Si A y B van juntas: A causa B, B causa A, una tercera causa ambas, o el azar. Lo que separa las cuatro es **intervenir**: cambiar A a propósito, y al azar, dejando quieto lo demás.

## Cuatro trampas de la cabeza
|Confirmación|buscas lo que te da la razón|
|Supervivencia|solo ves los que no se rompieron|
|Retrospectiva|"ya se veía venir"|
|HARKing|inventar la hipótesis **después** de ver los datos|
Antídotos: escribir la predicción antes, buscar activamente el caso que te contradice, medir a ciegas, y dejar que otro lo repita.

## El ciclo en ingeniería
1. Observar una anomalía.
2. Preguntar algo contestable.
3. Hipótesis falsable, con número.
4. Predicción **antes** de medir.
5. Experimento con control.
6. Analizar, incluso lo que no gusta.
7. Decidir y publicar, también si salió mal.

## ¿Qué es un modelo?
!aprox No es la verdad: es una herramienta con dominio de validez. Newton no es "falso"; está acotado. Para tu robot, sobra.
!abierto Qué distingue a la ciencia de lo que no lo es sigue siendo discutido. Kuhn mostró que las comunidades cambian de marco, no solo de datos; Lakatos, que se juzgan programas enteros. La falsabilidad es una guía, no la última palabra.`,
form: [[R`O'=K\cdot O`, 'Creencia nueva: factor de Bayes por la previa'], [R`P=\frac{O}{1+O}`, 'De razón a probabilidad'], [R`K=\frac{P(E\mid H)}{P(E\mid\neg H)}`, 'Fuerza de la evidencia']],
ejemplo: { t: '¿El filamento nuevo es mejor?', d: { p: 0.3, a: 0.9, b: 0.5, a2: 0.8, b2: 0.05 }, c: ({ p, a, b, a2, b2 }) => { const O = p / (1 - p), K = a / b, O1 = O * K, K2 = a2 / b2, O2 = O * K2; return { O, K, O1, P1: (100 * O1) / (1 + O1), K2, O2, P2: (100 * O2) / (1 + O2), P3: (100 * O * K ** 3) / (1 + O * K ** 3), n: Math.log(99 / O) / Math.log(K2) }; }, x: R`
**Lo que pasó.** Una pieza salió mejor con el filamento nuevo. ¿Cuánto debería convencernos?
**Antes de la prueba.** Los fabricantes prometen mucho; digamos 30 % de probabilidad de que sea realmente mejor. Razón: $0{,}3/0{,}7={{O:2}}$.
**La evidencia, tal como se obtuvo:** una sola pieza, sabiendo cuál era cuál, y juzgada a ojo.
- Si **es** mejor, verías "mejor" con probabilidad {{a}}.
- Si **no** lo es, también, con {{b}}: por azar, por humedad y por ganas.
- Factor: $0{,}9/0{,}5={{K:1}}$. Probabilidad nueva: **{{P1:0}} %**. Casi nada.
**Ahora, bien hecho:** diez probetas de cada uno, impresas en orden sorteado, rotas en la misma máquina por alguien que no sabe cuál es cuál. Predicción escrita antes: "al menos 10 % más de resistencia".
- Si es mejor, se vería con {{a2:1}}. Si no lo es, solo con {{b2}}.
- Factor: {{K2:0}}. Probabilidad nueva: **{{P2:0}} %**.
**Lo interesante.** El filamento es el mismo. Lo que cambió es **qué habría pasado si estuviera equivocado**.
**¿Y repetir tres veces la prueba mala?** Si fueran independientes, llegarías a {{P3:0}} %. Pero no lo son: las tres comparten tus ganas y tu humedad.
**Qué faltaría para publicarlo.** Otro lote, otra impresora y otra persona.
**Interpretación.** Antes de creer un resultado, pregunta: *¿con qué probabilidad vería esto mismo si fuera mentira?*` },
lab: ['hipotesis', { d: 0, sd: 1.5, n: 5, al: '0.05', s: 1 }, ['La diferencia real es cero. Cambia la semilla: ¿cuántas veces "parece" haberla?', 'Escribe una predicción antes de mover nada.', 'Sube n: ¿qué pasa con los engaños grandes?']],
ej: [
{ n: 1, g: (r) => ({ k: r.e(0, 3) }), x: d => `¿Es falsable? «${['El robot funciona bien en condiciones normales', 'El filtro reduce la desviación del giróscopo por debajo de 0,1°/s a 25 °C', 'Si se sintoniza correctamente, este control siempre es superior', 'La junta soporta 500 ciclos a 20 N sin grietas visibles con lupa de 10×'][d.k]}»`, p: [['r', '¿Es falsable?', '', [['si', 'Sí: dice qué la contradiría'], ['no', 'No: nada la contradice']]]], s: ({ k }) => ({ r: k % 2 ? 'si' : 'no' }), h: ['Imagina un resultado que la eche abajo. ¿Existe uno claro?'], y: R`Busca siempre: magnitud, umbral y condiciones.`, m: [[({ k }) => ({ r: k % 2 ? 'no' : 'si' }), 'Palabras como «bien», «normales» o «correctamente» son escapes: absorben cualquier fracaso.']] },
{ n: 2, g: (r) => ({ p: r.e(5, 60, 5), a: r.e(60, 95, 5), b: r.e(5, 55, 5) }), x: 'Crees una hipótesis con {{p}} % de probabilidad. Un experimento da positivo; ocurriría con {{a}} % si fuera cierta y {{b}} % si fuera falsa. ¿Cuál es el factor de Bayes? ¿Cuánto debes creerla ahora?', p: [['K', 'Factor', ''], ['q', 'Probabilidad', '%']], s: ({ p, a, b }) => { const K = a / b, O = (K * p) / (100 - p); return { K, q: (100 * O) / (1 + O) }; }, h: ['Convierte p en razón: $p/(1-p)$.', 'Multiplica y vuelve a probabilidad.'], y: R`Factor {{K:2}}; {{q:1}} %.`, m: [[({ a }) => ({ q: a }), 'Ese es $P(E\\mid H)$, no $P(H\\mid E)$: falta la creencia previa.']] },
{ n: 3, g: (r) => ({ p: r.e(2, 30), K: r.e(2, 9), m: r.de([90, 95, 99]) }), x: 'Partes de {{p}} % y cada réplica **independiente** aporta un factor de {{K}}. ¿Cuántas réplicas positivas necesitas para superar {{m}} %? ¿En qué probabilidad quedas?', p: [['n', 'Réplicas', '', 0.001], ['q', 'Probabilidad final', '%', 0.004]], s: ({ p, K, m }) => { const O = p / (100 - p), n = Math.ceil(Math.log(m / (100 - m) / O) / Math.log(K) - 1e-9), P = O * K ** n; return { n, q: (100 * P) / (1 + P) }; }, h: ['Razón final = previa × $K^n$.', 'Despeja n con logaritmos y redondea hacia arriba.'], y: R`{{n}} réplicas; {{q:2}} %.`, m: [[({ p, K, m }) => ({ n: Math.max(1, Math.ceil(m / (100 - m) / K)) }), 'Los factores se **multiplican**: usa logaritmos y la razón previa.']] },
],
falla: { t: 'un taller convencido de su lubricante', x: 'Un taller muestra veinte reductores con cinco años de uso y un lubricante de su marca: todos impecables. Concluye que el lubricante los protege.', q: '¿Qué dato falta?', l: ['El precio', 'Cuántos se rompieron y ya no están, y cuántos sin ese lubricante también duraron', 'La marca del reductor', 'La temperatura'], ok: 1, si: 'Sesgo de supervivencia y falta de grupo de control. La muestra solo contiene éxitos.', no: ['No cambia la conclusión.', '', 'Ayuda, pero el problema es otro.', 'Ayuda, pero el problema es otro.'] },
preg: [
{ q: 'Una hipótesis que explica cualquier resultado posible…', o: ['es muy potente', 'no dice nada comprobable', 'está demostrada', 'es una ley'], ok: 1, si: 'No prohíbe nada.', no: '¿Qué resultado la haría caer?' },
{ q: 'Que se cumpla una predicción…', o: ['demuestra la hipótesis', 'la apoya tanto como improbable fuera ese resultado sin ella', 'no sirve de nada', 'la refuta'], ok: 1, si: 'Es el factor de Bayes.', no: '¿Y si también ocurriera siendo falsa?' },
{ q: 'Escribir la predicción antes de medir evita…', o: ['errores del sensor', 'ajustar la hipótesis a lo que salió', 'el ruido', 'gastar dinero'], ok: 1, si: 'Es el principio del prerregistro.', no: '¿Qué es HARKing?' },
],
explica: { q: 'Explica, con un ejemplo de cocina, por qué que algo haya salido bien no prueba que tu cambio fue la causa.', claves: ['Pudo ser otra cosa que cambió a la vez.', 'Hay que comparar con hacerlo sin el cambio.', 'Decir antes qué esperas ver.', 'Preguntar qué te haría cambiar de opinión.'] },
uso: R`
- **Depurar** un robot: cada hipótesis, una prueba que pueda matarla.
- **Elegir tecnología** sin dejarse llevar por una demo.
- **Investigar.**
- **Leer noticias.**`,
ref: [['chalmers', 'Inducción, falsación, paradigmas y programas de investigación'], ['popper', 'Falsabilidad'], ['ioannidis', 'Por qué fallan tantos hallazgos']],
};
