const R = String.raw;
export default {
idea: R`
Buscar una palabra en un diccionario de mil páginas: puedes leer desde la A, o abrir por la mitad, ver si te pasaste y descartar **medio diccionario** de un golpe. Diez aperturas bastan. Nadie necesita leer más rápido: necesita un mejor **método**.

Un algoritmo es eso: un método escrito con tanta precisión que hasta una máquina, que no entiende nada, puede seguirlo.`,
teoria: R`
## Pensar antes de programar
1. **Descomponer:** partir el problema en piezas que se puedan probar solas.
2. **Reconocer patrones:** ¿se parece a ordenar, buscar, recorrer, contar?
3. **Abstraer:** quedarse con lo que importa. Para planear una ruta, el robot es un punto.
4. **Escribir el algoritmo:** entradas, salidas, pasos y qué pasa en los casos raros.
Especifica primero: "dado un arreglo de $n$ lecturas no vacío, devolver la mediana sin modificarlo". Media hora aquí ahorra días.

## Tres ladrillos
Cualquier programa se construye con **secuencia**, **decisión** y **repetición** (Böhm y Jacopini, 1966). La recursión es repetir llamándose a sí mismo con un problema más pequeño; necesita un caso base.

## ¿Por qué estás seguro de que funciona?
**Invariante de lazo:** una afirmación verdadera antes, durante y al terminar. En la búsqueda binaria: "si el valor existe, está entre ¦a¦ y ¦b¦".
:::c
int busca(const int v[], int n, int x) {
  int a = 0, b = n - 1;
  while (a <= b) {
    int m = a + (b - a) / 2;   // no (a+b)/2: puede desbordar
    if (v[m] == x) return m;
    if (v[m] < x) a = m + 1; else b = m - 1;
  }
  return -1;
}
:::
Termina porque $b-a$ disminuye en cada vuelta. Las dos preguntas de siempre: **¿es correcto?, ¿termina?**

## Cuánto cuesta: notación O
Interesa cómo **crece** el trabajo, no los microsegundos:
| Orden | Ejemplo | n = 1000 | n = 1 000 000 |
|-|-|-|-|
| $O(1)$ | leer una posición | 1 | 1 |
| $O(\log n)$ | búsqueda binaria | 10 | 20 |
| $O(n)$ | recorrer | 1000 | $10^6$ |
| $O(n\log n)$ | ordenar bien | $10^4$ | $2\times10^7$ |
| $O(n^2)$ | comparar todos con todos | $10^6$ | $10^{12}$ |
| $O(2^n)$ | probar combinaciones | imposible | imposible |
$$ T(n)\le c\,g(n)\ \ \text{para } n\ge n_0\ \Rightarrow\ T=O(g) $$ # Las constantes no cuentan en la notación, pero sí en la vida: con n pequeño manda la constante.

## Dividir y vencer
Ordenar por mezcla parte en dos, ordena cada mitad y las une: $T(n)=2T(n/2)+cn$. Son $\log_2n$ niveles de costo $cn$: $O(n\log n)$. Se demuestra que ningún método por comparaciones puede bajar de ahí.
**Quicksort** suele ser más rápido en la práctica, con un peor caso de $O(n^2)$. **Inserción** es $O(n^2)$, pero gana con pocos datos o casi ordenados.

## Lo que un robot exige además
No importa solo el promedio: importa el **peor caso**. Un control de 1 kHz no puede usar un algoritmo que casi siempre tarda 0,1 ms y a veces 5.`,
form: [[R`T(n)=2T(n/2)+cn\Rightarrow O(n\log n)`, 'Dividir y vencer'], [R`\lceil\log_2(n+1)\rceil`, 'Comparaciones en búsqueda binaria'], [R`T_2=T_1\,\dfrac{g(n_2)}{g(n_1)}`, 'Escalar un tiempo medido']],
ejemplo: { t: '¿Alcanza el tiempo para ordenar los puntos de un LiDAR?', d: { n: 1000, t: 0.5, m: 50000, lim: 50 }, c: ({ n, t, m, lim }) => ({ q: (t * (m / n) ** 2) / 1000, l: t * (m / n) * (Math.log2(m) / Math.log2(n)), k: m / n, k2: (m / n) ** 2, max: n * Math.sqrt(lim / t), lin: t * (m / n) }), x: R`
**Datos.** Inserción ordena {{n}} puntos en {{t}} ms. El sensor nuevo entrega {{m}} puntos cada {{lim}} ms.
**Incógnita.** ¿Sirve el mismo método?

**Crecimiento.** Los datos crecen {{k:0}} veces; un método $O(n^2)$, {{k2:0}} veces:
$$ T={{t}}\times{{k:0}}^2={{q:2}}\ \text{s} $$
Necesita {{lim}} ms: imposible. Con inserción el máximo sería de unos {{max:0}} puntos.
**Con mezcla** (supongamos el mismo tiempo en {{n}}): $T={{t}}\times{{k:0}}\times\frac{\log_2{{m}}}{\log_2{{n}}}={{l:0}}$ ms. Cabe, justo.
**¿Y si no hiciera falta ordenar?** Si solo se busca el punto más cercano, basta recorrer: $O(n)$, unos {{lin:0}} ms o menos.
**Interpretación.** Comprar un procesador diez veces más rápido no salva a $O(n^2)$: apenas triplica los puntos posibles. Cambiar la pregunta ("¿necesito todos ordenados?") suele ser la mejor optimización.` },
lab: ['ordena', { a: 'insercion', n: 40, o: 'azar', s: 7, v: 6 }, ['Cuenta comparaciones con 20 datos y con 40. ¿Se duplican o se cuadruplican?', 'Dale a inserción datos casi ordenados: mira cómo se vuelve casi lineal.', 'Dale a quicksort los datos invertidos y compara con mezcla.']],
ej: [
{ n: 1, g: (r) => ({ n: r.de([100, 1000, 5000, 20000, 100000, 1000000]) }), x: 'Un arreglo **ordenado** tiene {{n}} datos. ¿Cuántas comparaciones hace, en el peor caso, la búsqueda lineal? ¿Cuántas vueltas da la binaria?', p: [['l', 'Lineal', ''], ['b', 'Binaria', '', 0.001]], s: ({ n }) => ({ l: n, b: Math.floor(Math.log2(n)) + 1 }), h: ['Cada vuelta deja la mitad.', '$\\lfloor\\log_2n\\rfloor+1$.'], y: R`{{l:0}} contra {{b}}.`, m: [[({ n }) => ({ l: n / 2 }), 'Ese es el promedio; se pide el peor caso.']] },
{ n: 2, g: (r) => ({ n: r.de([1000, 2000, 5000]), k: r.de([4, 10, 20, 50]), t: r.e(1, 20) }), x: 'Con {{n}} datos, un algoritmo $O(n^2)$ y otro $O(n\\log n)$ tardan los dos {{t}} ms. ¿Cuánto tarda cada uno con {{k}} veces más datos?', p: [['a', 'Cuadrático', 'ms'], ['b', 'n·log n', 'ms']], s: ({ n, k, t }) => ({ a: t * k * k, b: (t * k * Math.log2(n * k)) / Math.log2(n) }), h: ['$T_2=T_1g(n_2)/g(n_1)$.'], y: R`{{a:0}} ms y {{b:1}} ms.`, m: [[({ k, t }) => ({ a: t * k }), 'Es cuadrático: el factor se eleva al cuadrado.']] },
{ n: 3, g: (r) => ({ c: r.e(20, 80, 10), d: r.e(2, 6) }), x: 'El método A cuesta $\\,{{d}}n^2$ operaciones y el B, $\\,{{c}}\\,n\\log_2n$. ¿A partir de qué $n$ conviene B? (Resuélvelo iterando $n={{c}}\\log_2n/{{d}}$.)', p: [['n', '$n$', '', 0.03]], s: ({ c, d }) => { let n = 50; for (let i = 0; i < 200; i++) n = (c * Math.log2(n)) / d; return { n }; }, h: ['Iguala costos y cancela una $n$.', 'Empieza con $n=50$, sustituye y repite hasta que no cambie.'], y: R`$n\approx{{n:0}}$. Por debajo, el método "malo" gana: por eso las bibliotecas usan inserción en trozos pequeños.`, m: [[({ c, d }) => ({ n: c / d }), 'Falta el logaritmo.']] },
],
falla: { t: 'una búsqueda que a veces no vuelve', x: 'Al escribir la búsqueda binaria, un estudiante pone `a = m` en vez de `a = m + 1`. En las pruebas funciona casi siempre, pero con ciertos valores el robot se congela.', cod: 'int a = 0, b = n - 1;\nwhile (a <= b) {\n  int m = (a + b) / 2;\n  if (v[m] == x) return m;\n  if (v[m] < x) a = m;      // <--\n  else b = m - 1;\n}\nreturn -1;', q: '¿Qué propiedad se rompió?', l: ['La corrección: devuelve índices errados', 'La terminación: con a = b, m = a y el intervalo deja de encogerse', 'El orden del arreglo', 'El tipo de datos'], ok: 1, si: 'Todo lazo necesita una cantidad que disminuya siempre. Pruébalo con arreglos de 0, 1 y 2 elementos y valores ausentes.', no: ['Cuando responde, responde bien.', '', 'El arreglo no se toca.', 'Los enteros alcanzan.'] },
preg: [
{ q: 'Un algoritmo $O(n)$ es siempre más rápido que uno $O(n^2)$…', o: ['Sí', 'Solo a partir de cierto n', 'Nunca', 'Solo en C'], ok: 1, si: 'La notación describe el crecimiento, no el tiempo.', no: '¿Y si la constante del lineal es mil veces mayor?' },
{ q: '¿Qué hace falta para usar búsqueda binaria?', o: ['Muchos datos', 'Datos ordenados', 'Números enteros', 'Recursión'], ok: 1, si: 'Sin orden no se puede descartar una mitad.', no: '¿Por qué puedes tirar medio diccionario?' },
{ q: 'Para un lazo de control a 1 kHz, de un algoritmo interesa sobre todo…', o: ['su promedio', 'su peor caso', 'su elegancia', 'su número de líneas'], ok: 1, si: 'Un solo retraso puede ser una caída.', no: '¿Qué pasa la única vez que tarda demasiado?' },
],
explica: { q: 'Explica a alguien que no programa por qué abrir el diccionario por la mitad es tan superior a leerlo desde el inicio.', claves: ['Cada apertura elimina la mitad de lo que queda.', 'Con mil páginas bastan diez aperturas; con un millón, veinte.', 'Solo funciona porque está ordenado.', 'El método importa más que la velocidad de quien lee.'] },
uso: R`
- **Sensores:** búsqueda en tablas de calibración ordenadas.
- **Navegación:** elegir el nodo más prometedor de miles.
- **Firmware:** acotar el tiempo de cada función.
- **Diagnóstico:** bisección de cambios en git para hallar cuál rompió algo.`,
ref: [['cormen', 'Fundamentos, crecimiento de funciones y ordenamiento']],
};
