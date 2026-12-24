import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Un dibujo dice cómo **se ve** una pieza. Un modelo paramétrico dice cómo **se construye**: primero esta placa, luego este agujero centrado, luego este redondeo. Si cambia el tornillo de M5 a M6, cambias un número y todo lo demás se acomoda. O explota, si lo hiciste mal.

El CAD no es dibujar en 3D: es escribir un programa con geometría.`,
teoria: R`
## La idea central: intención de diseño
Antes de dibujar, responde: **¿qué cambiará y qué debe seguir siendo cierto?** "El agujero está a 20 mm del borde" y "el agujero está en el centro" dan la misma pieza hoy y piezas distintas mañana.

## Croquis totalmente definido
Un croquis tiene grados de libertad: cada punto aporta 2. Las cotas y relaciones los quitan. Cuando llega a cero, queda definido.
- Primero **relaciones** (horizontal, simétrico, tangente, igual); después cotas.
- Ancla al origen y usa planos de simetría.
- Croquis simples: los redondeos se hacen después, como operación.

## Árbol de operaciones
Extruir, revolver, barrer, vaciar. Cada operación depende de otras y forman un grafo. Si una referencia una **arista** que luego desaparece, se rompe todo lo que cuelga.
!uso Referencia planos y ejes, no aristas ni caras generadas por un redondeo. Los redondeos y chaflanes, al final.
**Variables y ecuaciones:** define ¦espesor¦, ¦holgura¦, ¦d_tornillo¦ una sola vez y úsalas en todas partes. Es la misma regla de un buen programa.

## Lo que hay debajo
| Representación | Qué guarda | Sirve para |
|-|-|-|
| B-rep (STEP) | superficies exactas y sus bordes | editar, mecanizar, medir |
| Malla (STL, 3MF) | triángulos | imprimir, ver, simular contacto |
| CSG | sumas y restas de sólidos | modelos por código |
Una malla es una **aproximación**: un círculo de radio $R$ con $n$ lados se aparta $e=R\,(1-\cos\frac\pi n)$. Convertir de STEP a STL pierde información; el camino de vuelta no existe.
Las curvas libres son **NURBS**. La continuidad importa: G0 se tocan, G1 comparten tangente, G2 comparten curvatura. El reflejo de la luz delata lo que no es G2.

## Volumen, masa e inercia
El programa integra sobre el sólido y entrega centro de masa y tensor de inercia, los datos que necesita un controlador o un URDF. Revisa la **densidad**: una pieza impresa al 20 % no pesa lo que dice el modelo macizo.

## Ensambles
Cada pieza tiene 6 grados de libertad; las restricciones quitan. Trabaja de arriba hacia abajo: un **esqueleto** con ejes y planos principales, y las piezas referidas a él. Así mover un eje actualiza todo.

## Diseñar para fabricar
| Proceso | Reglas |
|-|-|
| Fresado | radios internos ≥ radio de la fresa; paredes ≥ 1 mm |
| Corte láser | todo en plano; ranuras con el ancho del corte |
| Impresión 3D | voladizos ≤ 45°, agujeros 0,2 mm mayores |
| Inyección | espesor uniforme, desmoldeo de 1–2° |
Agujeros, tornillos y radios **normalizados**: cada tamaño distinto es otra herramienta.`,
form: [[R`e=R(1-\cos\frac\pi n)`, 'Error de una malla'], [R`GDL=2n_{pt}-n_{rest}`, 'Libertad de un croquis'], [R`I=I_G+md^2`, 'Trasladar la inercia']],
ejemplo: { t: 'Un soporte NEMA 17 que se adapta solo', d: { c: 31, w: 42.3, d: 3, h: 0.3, e: 5, D: 22 }, c: ({ c, w, d, h, e, D }) => { const A = w + 2 * 2, V = (A * A - (Math.PI * D * D) / 4 - 4 * ((Math.PI * (d + h) ** 2) / 4)) * e; return { A, dg: d + h, r: (A - c) / 2, cl: (A - c) / 2 - (d + h) / 2, V: V / 1000, m: (V / 1000) * 1.24, m2: (V / 1000) * 1.24 * 0.55, n: Math.ceil(Math.PI / Math.acos(1 - 0.02 / (D / 2))) }; }, x: R`
**Datos.** Motor con 4 agujeros a {{c}} mm entre centros, cara de {{w}} mm, tornillos M{{d}} y un resalte de {{D}} mm. Placa de {{e}} mm impresa en PLA.
**Objetivo.** Un modelo que sirva también para otros motores.

**Variables.** ¦c = {{c}}¦, ¦w = {{w}}¦, ¦d_t = {{d}}¦, ¦holgura = {{h}}¦, ¦margen = 2¦, ¦esp = {{e}}¦.
**Derivadas.** Lado $A=w+2\cdot margen={{A:1}}$ mm. Agujero $d_t+holgura={{dg:1}}$ mm.
**Croquis.** Cuadrado centrado en el origen con relación de igualdad. Un solo agujero acotado a $c/2$ desde los dos ejes, y **simetría** para los otros tres. Con una sola cota se mueven los cuatro.
**Comprobación.** Entre el borde del agujero y el de la placa quedan $\frac{A-c}2-\frac{ {{dg:1}} }2={{cl:1}}$ mm. Regla: al menos un diámetro ✓.
**Masa.** Volumen {{V:2}} cm³: {{m:1}} g macizo, unos {{m2:1}} g con relleno.
**Exportar.** Para que el agujero de {{D}} mm no se aparte más de 0,02 mm del círculo hacen falta {{n:0}} lados.
**Interpretación.** Cambiando ¦c¦ y ¦w¦ ya sirve para un NEMA 23. Si hubieras acotado cada agujero al borde, tendrías que corregir ocho cotas y olvidarías una.` },
lab: ['parametrica', { L: 70, H: 50, W: 40, t: 5, d: 5.5, n: 2, k: true, m: 'alu' }, ['Cambia el espesor y mira qué se acomoda solo y qué habría que recalcular.', 'Activa y desactiva el refuerzo: compara peso y rigidez.', 'Busca la pieza más ligera que cumpla la rigidez pedida.']],
ej: [
{ n: 1, g: (r) => ({ p: r.e(4, 10), a: r.e(3, 8), b: r.e(1, 6) }), x: 'Un croquis tiene {{p}} puntos libres. Le pones {{a}} relaciones geométricas y {{b}} cotas, cada una independiente y que quita un grado de libertad. ¿Cuántos quedan?', p: [['g', 'Libres', '']], s: ({ p, a, b }) => ({ g: 2 * p - a - b }), h: ['Cada punto del plano aporta 2.'], y: R`$2\cdot{{p}}-{{a}}-{{b}}={{g}}$. Si da negativo, está sobredefinido.`, m: [[({ p, a, b }) => ({ g: p - a - b }), 'Un punto se mueve en x y en y: son dos.']] },
{ n: 2, g: (r) => ({ R: r.e(5, 60, 5), n: r.de([12, 16, 24, 32, 48]) }), x: 'Exportas a STL un cilindro de {{R}} mm de radio con {{n}} lados. ¿Cuánto se aparta como máximo la malla del círculo? ¿Cuántos lados harían falta para bajar de 0,01 mm?', p: [['e', 'Error', 'mm'], ['m', 'Lados', '', 0.03]], piso: { m: 1 }, s: ({ R, n }) => ({ e: R * (1 - Math.cos(Math.PI / n)), m: Math.ceil(Math.PI / Math.acos(1 - 0.01 / R)) }), h: ['Es la distancia entre el arco y el centro del lado.', 'Despeja $n=\\pi/\\arccos(1-e/R)$.'], y: R`$e=R(1-\cos\frac\pi n)={{e:4}}$ mm. Para 0,01 mm: {{m}} lados. El error baja con $1/n^2$.`, m: [[({ R, n }) => ({ e: R * Math.sin(Math.PI / n) }), 'Eso es medio lado, no la separación del arco.']] },
{ n: 3, g: (r) => ({ L: r.e(60, 160, 10), b: r.e(20, 50, 5), t: r.e(4, 12), m: r.de([['aluminio', 2.7], ['acero', 7.85], ['PETG macizo', 1.27]]), x: r.e(20, 80, 10) }), x: d => `Una placa de ${d.m[0]} (${f(d.m[1])} g/cm³) mide ${d.L} × ${d.b} × ${d.t} mm. ¿Cuánto pesa? ¿Qué inercia tiene respecto a un eje perpendicular a su cara grande que pasa a ${d.x} mm de su centro?`, p: [['m', 'Masa', 'g'], ['I', '$I$', 'kg·mm²']], s: ({ L, b, t, m, x }) => { const M = (L * b * t * m[1]) / 1000; return { m: M, I: (M / 1000) * ((L * L + b * b) / 12 + x * x), g: ((M / 1000) * (L * L + b * b)) / 12 }; }, h: ['1 cm³ = 1000 mm³.', '$I_G=\\frac{m(L^2+b^2)}{12}$ y luego Steiner.'], y: R`$m={{m:1}}$ g. $I_G={{g:1}}$ y con Steiner $I={{I:1}}$ kg·mm².`, m: [[(d, s) => ({ I: s.g }), 'Falta $md^2$: el eje no pasa por el centro.']] },
],
falla: { t: 'un modelo que explota al cambiar un número', x: 'Una carcasa con 40 operaciones funciona bien. Al cambiar el espesor de 3 a 4 mm, aparecen 22 errores. El primero dice "falta la arista de referencia" en un agujero creado después de un redondeo.', q: '¿Cuál es la causa de fondo?', l: ['El programa tiene un fallo', 'El agujero se acotó contra una arista creada por el redondeo, que cambió de identidad', '4 mm es demasiado', 'Faltan cotas'], ok: 1, si: 'Se corrige acotando a los planos del origen y dejando los redondeos para el final. Los otros 21 errores son consecuencia del primero.', no: ['Hizo lo que le pediste: buscar una arista que ya no existe.', '', 'Con un modelo sano, cualquier valor razonable funciona.', 'Con más cotas a la misma arista habría más errores.'] },
preg: [
{ q: 'Un taller te pide el archivo para mecanizar. ¿Cuál envías?', o: ['STL', 'STEP y un plano con tolerancias', 'Una captura de pantalla', 'G-code de impresora'], ok: 1, si: 'El STEP tiene superficies exactas; el plano dice qué medidas importan.', no: 'Un STL son triángulos: no sabe que un agujero es redondo.' },
{ q: '¿Cuándo se agregan los redondeos cosméticos?', o: ['Al principio, en el croquis', 'Al final del árbol', 'Nunca', 'En el STL'], ok: 1, si: 'Así nada depende de ellos y se pueden desactivar para simular.', no: 'Crean muchas aristas y caras frágiles como referencia.' },
{ q: 'Dos cotas distintas dan la misma pieza. ¿Cómo eliges?', o: ['La que tenga el número más redondo', 'La que siga siendo correcta cuando la pieza cambie', 'La más corta', 'Da igual'], ok: 1, si: 'Eso es intención de diseño.', no: 'Imagina que mañana la placa es el doble de ancha.' },
],
explica: { q: 'Explica la diferencia entre dibujar una pieza y modelarla con parámetros, como si fuera una receta de cocina.', claves: ['Un dibujo es una foto del plato; el modelo es la receta.', 'La receta tiene pasos en orden y cantidades con nombre.', 'Si cambias una cantidad, el resto se ajusta.', 'Si un paso depende de algo que ya no existe, la receta falla.'] },
uso: R`
- **Familias de piezas:** un modelo, muchas tallas.
- **URDF y simulación:** masas e inercias salen del CAD.
- **Impresión:** holguras como variable para ajustar a tu máquina.
- **Trabajo en equipo:** nombra operaciones y variables; el próximo que lo abra serás tú en seis meses.`,
ref: [['groover', 'CAD/CAM y diseño para manufactura'], ['f3dp', 'Diseño paramétrico para impresión']],
};
