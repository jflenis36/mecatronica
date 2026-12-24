const R = String.raw;
export default {
idea: R`
Dar tu dirección es distinto de entregar tu casa. Con la dirección, otra persona puede llegar, ver y cambiar los muebles. Si anotó mal el número, cambiará los muebles **del vecino**.

Un puntero es una dirección. Es lo que hace a C poderoso, y también la causa de la mayoría de sus desastres.`,
teoria: R`
## La memoria es una calle numerada
Cada byte tiene una dirección. ¦&x¦ es "la dirección de x"; ¦*p¦ es "lo que hay en p".
:::c
int x = 5;
int *p = &x;    // p guarda la dirección de x
*p = 7;         // ahora x vale 7
void cambia(int *a, int *b) { int t = *a; *a = *b; *b = t; }
:::
Como los parámetros se copian, pasar un puntero es la forma de que una función modifique lo ajeno, o de no copiar algo grande.

## Arreglos y aritmética
El nombre de un arreglo se comporta como la dirección de su primer elemento, y ¦v[i]¦ es ¦*(v + i)¦:
$$ \text{dirección}(v[i])=\text{base}+i\cdot\text{sizeof}(\text{tipo}) $$ # Sumar 1 a un puntero avanza un elemento, no un byte.
!ojo C no revisa límites. Escribir en ¦v[n]¦ pisa lo que esté después: otra variable, o la dirección de retorno.

## Cuatro regiones
| Región | Qué contiene | Vida |
|-|-|-|
| Flash (.text) | código y constantes | siempre |
| .data y .bss | globales y ¦static¦ | todo el programa |
| Pila (stack) | locales, retornos | la función |
| Montículo (heap) | lo pedido con ¦malloc¦ | hasta ¦free¦ |
La pila crece hacia abajo y el montículo hacia arriba: si se encuentran, todo se corrompe sin aviso.
$$ RAM\ge\text{globales}+\text{montículo}+\text{prof}\times\text{marco}+\text{interrupciones} $$ # El margen se mide pintando la pila con un patrón y viendo hasta dónde se borró.

## Los cinco pecados
|Puntero nulo|usar ¦NULL¦|
|Puntero colgante|usar algo ya liberado, o devolver la dirección de una local|
|Fuga|pedir y no liberar|
|Doble liberación|¦free¦ dos veces|
|Desborde|escribir fuera del arreglo|
**Fragmentación:** hay memoria libre de sobra, pero en trozos chicos. Por eso en firmware crítico se reserva todo al arrancar, o se usan bloques de tamaño fijo.

## Estructuras y alineación
Los procesadores leen palabras alineadas. El compilador rellena:
:::c
struct A { uint8_t a; uint32_t b; uint8_t c; };  // 12 bytes
struct B { uint32_t b; uint8_t a; uint8_t c; };  // 8 bytes
:::
Ordenar de mayor a menor ahorra memoria. Y nunca mandes un ¦struct¦ crudo por un cable: el relleno y el orden de bytes (**endianness**) cambian entre máquinas.

## Punteros a función
¦void (*fn)(int)¦ guarda qué función llamar: base de las tablas de estados, los manejadores de interrupción y los "callbacks".

## Leer declaraciones
¦const int *p¦: no puedes cambiar lo apuntado. ¦int * const p¦: no puedes cambiar p. Léelo de derecha a izquierda.

## Herramientas
¦-fsanitize=address,undefined¦ en el computador detecta casi todos estos errores al instante. Compila tu lógica también para PC, solo para esto.`,
form: [[R`dir(v[i])=base+i\cdot sizeof`, 'Aritmética de punteros'], [R`dir(m[i][j])=base+(iN+j)\cdot sizeof`, 'Matriz por filas'], [R`RAM\ge G+H+p\cdot marco`, 'Presupuesto de memoria']],
ejemplo: { t: '¿Cabe este programa en 2 KB?', d: { G: 420, buf: 512, mar: 28, pr: 9, loc: 200, isr: 40, T: 2048 }, c: ({ G, buf, mar, pr, loc, isr, T }) => ({ s: G + buf, pila: mar * pr + loc + isr, tot: G + buf + mar * pr + loc + isr, lib: T - (G + buf + mar * pr + loc + isr), rec: Math.floor((T - G - buf - loc - isr) / mar), img: 1024, falta: T - (G + buf + mar * pr + loc + isr) - 1024 }), x: R`
**Datos.** ATmega328 con {{T}} B de RAM. Globales de bibliotecas: {{G}} B. Un búfer estático de {{buf}} B. La cadena de llamadas más honda tiene {{pr}} funciones de unos {{mar}} B; una de ellas usa un arreglo local de {{loc}} B. Una interrupción añade {{isr}} B.
**Estático.** {{s}} B.
**Pila en el peor caso.** $9\times28+200+40={{pila}}$ B.
**Total.** {{tot}} B: quedan {{lib}} B. Cabe.
**¿Y si agrego una pantalla OLED** con búfer de {{img}} B? Quedarían {{falta}} B: la pila invadiría el búfer. No habría error de compilación, y tampoco un mensaje: saldrían puntos raros en la pantalla y reinicios.
**¿Y una función recursiva?** Solo hay sitio para {{rec}} llamadas de {{mar}} B.
**Interpretación.** El compilador informa los globales ("usa 45 % de la memoria"), pero **no** la pila. Esa cuenta es tuya.` },
lab: ['memoria', { ram: '2', est: 400, loc: 40, prof: 6, blo: 32, din: true, fuga: false }, ['Sube la profundidad de llamadas y mira la pila bajar.', 'Activa la fuga: ¿cuánto tarda en faltar memoria?', 'Observa los huecos: hay espacio libre que no sirve.']],
ej: [
{ n: 1, g: (r) => ({ b: r.e(1000, 9000, 8), i: r.e(2, 30), t: r.de([1, 2, 4, 8]) }), x: 'Un arreglo empieza en la dirección {{b}} y cada elemento ocupa {{t}} bytes. ¿En qué dirección está `v[{{i}}]`? ¿Cuánto avanza `p + 3`, en bytes?', p: [['d', 'Dirección', '', 0.0001], ['a', 'Avance', 'bytes', 0.001]], s: ({ b, i, t }) => ({ d: b + i * t, a: 3 * t }), h: ['$base+i\\cdot sizeof$.'], y: R`{{d:0}} y {{a}} bytes.`, m: [[({ b, i }) => ({ d: b + i }), 'Se avanza por elementos, no por bytes.']] },
{ n: 2, g: (r) => ({ a: r.e(1, 3), b: r.e(1, 3) }), x: 'En un procesador de 32 bits: `struct { uint8_t x[{{a}}]; uint32_t y; uint8_t z[{{b}}]; }`. Con alineación de 4, ¿cuántos bytes ocupa? ¿Y si pones `y` primero?', p: [['s', 'Original', 'bytes', 0.001], ['t', 'Ordenado', 'bytes', 0.001]], s: ({ a, b }) => ({ s: 4 + 4 + 4, t: 4 + 4 * Math.ceil((a + b) / 4) }), h: ['`y` debe empezar en múltiplo de 4.', 'El total también se redondea a múltiplo de 4.'], y: R`{{s}} y {{t}} bytes. El orden de los campos es gratis; el relleno, no.`, m: [[({ a, b }) => ({ s: a + 4 + b }), 'Falta el relleno de alineación.']] },
{ n: 3, g: (r) => ({ T: r.de([2048, 8192, 20480]), g: r.e(20, 60, 5), m: r.e(24, 64, 4), l: r.e(64, 256, 32) }), x: d => `Hay ${d.T} B de RAM; las variables globales ocupan el ${d.g} %. Una función recursiva usa ${d.m} B por llamada y la primera tiene además un arreglo local de ${d.l} B. ¿Cuántas llamadas caben dejando 10 % de margen?`, p: [['n', 'Llamadas', '', 0.02]], s: ({ T, g, m, l }) => ({ n: Math.floor((T * (1 - g / 100 - 0.1) - l) / m) }), h: ['Libre: $T(1-g-0{,}1)-l$.'], y: R`Caben {{n}}. Mejor: reescribirla como lazo.`, m: [[({ T, g, m }) => ({ n: Math.floor((T * (1 - g / 100)) / m) }), 'Faltan el margen y el arreglo local.']] },
],
falla: { t: 'un texto que se vuelve basura', x: 'Una función arma un mensaje y lo devuelve. A veces se imprime bien; tras llamar a otra función, salen símbolos raros.', cod: 'char *arma(int t) {\n  char b[16];\n  snprintf(b, 16, "T=%d", t);\n  return b;\n}', q: '¿Qué está mal?', l: ['snprintf desborda', 'Devuelve la dirección de una variable local que ya no existe', 'Falta el fin de cadena', 'El entero es negativo'], ok: 1, si: 'La pila se reutiliza en la siguiente llamada. Que quien llama entregue el búfer y su tamaño. `gcc -Wall` lo advierte.', no: ['Respeta los 16 bytes.', '', 'snprintf siempre lo pone.', 'Se imprimiría igual.'] },
preg: [
{ q: '`int *p; *p = 3;` es…', o: ['correcto', 'un error: p no apunta a nada válido', 'lo mismo que p = 3', 'más rápido'], ok: 1, si: 'Escribe en una dirección al azar.', no: '¿Qué dirección contiene p?' },
{ q: 'Hay 4 KB libres y malloc(1000) falla. Lo más probable es…', o: ['un error del compilador', 'fragmentación: ningún hueco seguido llega a 1000', 'que falta RAM', 'que 1000 es impar'], ok: 1, si: 'Mucho espacio total, mal repartido.', no: 'El bloque debe ser continuo.' },
{ q: '¿Dónde vive un arreglo local de 500 bytes?', o: ['En la flash', 'En la pila', 'En el montículo', 'En un registro'], ok: 1, si: 'En un micro de 2 KB es un cuarto de la memoria.', no: '¿Dónde van las variables de una función?' },
],
explica: { q: 'Explica qué es un puntero con la idea de una dirección postal, y qué ocurre si la dirección está mal.', claves: ['No es la cosa, es dónde está.', 'Con la dirección se puede modificar lo original sin copiarlo.', 'Si está mal, se modifica lo de otro.', 'Si la casa ya se demolió, la dirección sigue escrita pero no sirve.'] },
uso: R`
- **Registros de hardware:** son direcciones fijas.
- **Imágenes:** se pasa el puntero, no los megabytes.
- **DMA:** el periférico recibe una dirección y copia solo.
- **Tablas de funciones** en máquinas de estados.`,
ref: [['kr', 'Punteros, arreglos y estructuras'], ['patterson', 'Organización de la memoria y llamadas a función']],
};
