const R = String.raw;
export default {
idea: R`
Seis meses después abres tu propio proyecto. Hay una carpeta "final", otra "final2" y otra "final_bueno". El script no corre. La gráfica del artículo salió de unos datos que ya no sabes cuáles eran.

La primera persona que intentará repetir tu trabajo no es un rival. **Eres tú**, y no contestas correos del pasado.`,
teoria: R`
## Tres palabras distintas
|**Repetible**|mismo equipo, mismo montaje: sale igual|
|**Reproducible**|otro, con **tus** datos y código: sale igual|
|**Replicable**|otro, con **sus** datos: llega a la misma conclusión|
(Definiciones de la ACM; otras áreas intercambian las dos últimas: aclara cuál usas.)

## El nivel mínimo decente
1. **Control de versiones** desde el primer día. El resultado se etiqueta con el identificador del commit.
2. **Datos crudos intocables**, de solo lectura. Todo lo demás se **genera**.
3. **Un solo comando** rehace figuras y tablas desde los crudos.
4. **Entorno fijado:** versiones exactas, o un contenedor.
5. **Semillas** guardadas para todo lo aleatorio.
6. **LÉEME** con: qué es, cómo se instala, cómo se corre, qué debe salir.
:::text
proyecto/
  LEEME.md          datos/crudos/    (solo lectura, con fecha)
  entorno.lock      datos/listos/    (se regeneran)
  correr.sh         codigo/  pruebas/
  config/*.yaml     resultados/      (se regeneran)
:::

## Nada escrito a mano dentro del código
Un parámetro cambiado "un momento para probar" es una errata futura. Los parámetros van en un archivo de configuración, y el programa **copia** ese archivo junto a cada resultado.

## ¿Por qué no sale idéntico?
- Sumar en paralelo cambia el orden, y en punto flotante $(a+b)+c\ne a+(b+c)$.
- Las GPU no siempre son deterministas.
- Versiones distintas de una biblioteca.
- Orden de archivos o de hilos.
Define qué cuenta como "igual": idéntico bit a bit, o dentro de una tolerancia **escrita**.
$$ \varepsilon_{\text{suma}}\lesssim(n-1)\,\epsilon\sum\lvert x_i\rvert $$ # Cota del error al sumar n números. ε = 2,2·10⁻¹⁶ en doble; 1,2·10⁻⁷ en simple.

## Hardware también
Lista de materiales con fabricante y referencia, planos, archivos STL **y** los editables, firmware, torques de apriete, calibraciones. Un video del montaje vale diez páginas.

## Compartir
Un repositorio con **licencia**: sin ella, nadie puede usarlo legalmente. Datos con identificador permanente (DOI, por ejemplo en Zenodo). Principios **FAIR**: que se puedan encontrar, abrir, combinar y reutilizar.
Quita antes: contraseñas, rostros, ubicaciones.

## ¿Y si no se replica?
Puede faltar un detalle del método, haber sido un falso positivo, o depender del contexto. La probabilidad de que un hallazgo "significativo" sea cierto:
$$ VPP=\frac{(1-\beta)\,\pi}{(1-\beta)\,\pi+\alpha\,(1-\pi)} $$ # π: proporción de hipótesis ciertas entre las que se prueban. Con poca potencia e hipótesis audaces, baja del 50 %.

## El precio honesto
Hacerlo bien cuesta quizás un 10–20 % más de tiempo al principio. Lo devuelve la primera vez que un revisor pide "la misma figura, sin el sujeto 3".`,
form: [[R`VPP=\frac{(1-\beta)\pi}{(1-\beta)\pi+\alpha(1-\pi)}`, 'Probabilidad de que un hallazgo sea cierto'], [R`P_{rep}=VPP(1-\beta')+(1-VPP)\alpha`, 'Probabilidad de replicarlo'], [R`(a+b)+c\ne a+(b+c)`, 'La suma en punto flotante no es asociativa']],
ejemplo: { t: '¿Cuántos de estos hallazgos aguantarían?', d: { N: 1000, pi: 0.1, pw: 0.35, al: 0.05, p2: 0.8, pr: 0.9, h: 2, k: 12, a: 1.5 }, c: ({ N, pi, pw, al, p2, pr, h, k, a }) => { const c = N * pi, v = c * pw, fp = (N - c) * al, V = v / (v + fp), v2 = c * p2, V2 = v2 / (v2 + fp), R = V * pr + (1 - V) * al; return { c, v, fp, T: v + fp, V: 100 * V, v2, V2: 100 * V2, R: 100 * R, V3: (100 * v) / (v + (N - c) * 0.005), g: h * k - a - k * 0.05 }; }, x: R`
**Un campo entero, en números.** Mil equipos prueban mil ideas. Una de cada diez es cierta ({{c:0}}). Sus experimentos son pequeños: potencia del 35 %. Umbral: 5 %.
- Aciertos detectados: $100\times0{,}35={{v:0}}$.
- Falsos positivos: $900\times0{,}05={{fp:0}}$.
- "Descubrimientos" publicados: {{T:0}}. **Ciertos: {{V:0}} %.**
Más de la mitad es falsa. **Y nadie hizo trampa.**
**Si otro equipo intenta replicarlos** con 90 % de potencia, lo consigue en el {{R:0}} % de los casos. La prensa lo llamará "crisis". Es aritmética.
**¿Qué lo mejora?**
| Cambio | Ciertos |
|-|-|
| Potencia 35 → 80 % | {{V2:0}} % |
| Umbral 5 → 0,5 % (con la misma potencia) | {{V3:0}} % |
| Hipótesis mejor fundadas | sube con π |
**Ahora, tu carpeta.** Rehacer las figuras a mano: {{h}} horas. Un artículo las rehace unas {{k}} veces. Automatizarlo cuesta {{a}} h una vez, y 3 min cada corrida: te ahorra unas **{{g:0}} horas**, y elimina la figura que "se me olvidó actualizar".
**La lista antes de enviar.** ¿Clona en una máquina limpia? ¿Corre con un comando? ¿Sale el número de la Tabla 2? Si alguna falla, todavía no terminaste.
**Interpretación.** La reproducibilidad no es burocracia: es la diferencia entre un resultado y una anécdota.` },
lab: ['comparar', { n: 400, s: 10, e: 'uno', o: 7, ini: 1, rep: 'med' }, ['Anota la semilla inicial y el resultado. Cámbiala. Vuelve a ponerla: ¿sale idéntico?', 'Cambia solo la semilla: ¿tu conclusión sobrevive?', 'Escribe las cinco cosas que otro necesitaría para repetir tu gráfica.']],
ej: [
{ n: 1, g: (r) => ({ p: r.e(5, 50, 5), w: r.e(20, 90, 5), a: r.de([1, 5]) }), x: 'En un campo, el {{p}} % de las hipótesis probadas son ciertas; los experimentos tienen potencia {{w}} % y umbral {{a}} %. De los resultados positivos, ¿qué porcentaje es cierto? ¿Cuántos positivos salen de cada 1000 pruebas?', p: [['V', 'Ciertos', '%'], ['T', 'Positivos', '']], s: ({ p, w, a }) => { const v = 10 * p * w / 100, q = (1000 - 10 * p) * a / 100; return { V: (100 * v) / (v + q), T: v + q }; }, h: ['Cuenta con mil casos: ciertos detectados y falsas alarmas.'], y: R`{{V:1}} % de {{T:1}} positivos.`, m: [[({ a }) => ({ V: 100 - a }), 'El umbral α no es la probabilidad de equivocarte **dado** que salió positivo.']] },
{ n: 2, g: (r) => ({ V: r.e(20, 95, 5), w: r.e(50, 95, 5), a: 5, n: r.e(20, 200, 10) }), x: 'De {{n}} hallazgos publicados, el {{V}} % es cierto. Se intenta replicarlos con potencia {{w}} % y umbral 5 %. ¿Cuántos se replicarán? Si se logra replicar uno, ¿con qué probabilidad es cierto?', p: [['k', 'Se replican', ''], ['q', 'Cierto si se replica', '%']], s: ({ V, w, n }) => { const c = (V / 100) * (w / 100), x = (1 - V / 100) * 0.05; return { k: n * (c + x), q: (100 * c) / (c + x) }; }, h: ['Ciertos × potencia + falsos × 0,05.'], y: R`{{k:1}} se replican; {{q:1}} % de confianza en ellos.`, m: [[({ V, n }) => ({ k: (n * V) / 100, q: V }), 'Ni siquiera lo cierto se replica siempre: falta la potencia.']] },
{ n: 3, g: (r) => ({ h: r.e(1, 6), k: r.e(3, 20), a: r.e(2, 30), m: r.e(1, 15), n: r.de([4, 5, 6, 7]) }), x: 'a) Rehacer un análisis a mano toma {{h}} h; automatizarlo, {{a}} h una vez y {{m}} min cada corrida. ¿Desde cuántas corridas compensa (hacia arriba)? ¿Cuántas horas ahorras en {{k}} corridas (negativo si pierdes)? b) Al sumar $10^{ {{n}} }$ números entre 0 y 1 en precisión simple ($\\epsilon=1{,}2\\cdot10^{-7}$), ¿cuál es la cota de error **relativo** $(n-1)\\epsilon$, en %?', p: [['N', 'Compensa en', '', 0.001], ['g1', 'Ahorro', 'h'], ['e', 'Cota', '%']], piso: { g1: 0.06, e: 0.0001 }, s: ({ h, k, a, m, n }) => { const d = h - m / 60; return { N: Math.ceil(a / d - 1e-9), g1: k * d - a, e: 100 * (10 ** n - 1) * 1.2e-7 }; }, h: ['Ahorro por corrida: a mano menos automático.'], y: R`{{N}} corridas; {{g1:1}} h; {{e:3}} %. (Es el peor caso; lo típico crece con $\sqrt n$. Sumar por pares lo reduce.)`, m: [[({ h, k, a }) => ({ N: Math.ceil(a / h + 1), g1: k * h - a - k }), 'Descuenta los minutos de cada corrida automática, en horas.']] },
],
falla: { t: 'una figura que nadie puede rehacer', x: 'Un revisor pide repetir la Figura 4 sin un dato atípico. El script lee ¦datos_v3_ok.csv¦, que alguien editó a mano en una hoja de cálculo hace un año.', q: '¿Qué regla se rompió?', l: ['Usar CSV', 'Datos crudos intocables y toda transformación en código', 'No usar la nube', 'No pedir permiso'], ok: 1, si: 'Una edición a mano no deja rastro. Con un script de limpieza, el cambio pedido es una línea.', no: ['CSV es excelente: simple y duradero.', '', 'No es el problema.', 'No.'] },
preg: [
{ q: 'Otro grupo, con sus propios robots y datos, llega a la misma conclusión. Eso es…', o: ['repetir', 'reproducir', 'replicar', 'plagiar'], ok: 2, si: 'Es la prueba más fuerte.', no: '¿Con qué datos trabajó?' },
{ q: 'Con experimentos de baja potencia, los hallazgos «significativos»…', o: ['son más fiables', 'son falsos con más frecuencia', 'no existen', 'son iguales'], ok: 1, si: 'Hay menos aciertos y las mismas falsas alarmas.', no: 'Mira VPP cuando baja 1 − β.' },
{ q: 'Código publicado sin licencia…', o: ['es de todos', 'legalmente nadie puede reutilizarlo sin permiso', 'es ilegal', 'tiene licencia MIT'], ok: 1, si: 'Por defecto, todos los derechos reservados.', no: '¿Qué aplica por defecto?' },
],
explica: { q: 'Explica qué debe tener una receta de cocina para que a tu vecino le salga igual que a ti, y pásalo a un experimento.', claves: ['Cantidades y marcas exactas.', 'Todos los pasos, también los obvios.', 'Cómo se ve cuando está bien.', 'Probarla en otra cocina.'] },
uso: R`
- **Tu yo del futuro.**
- **Trabajar en equipo.**
- **Publicar.**
- **Industria:** auditorías y certificación.`,
ref: [['wilsoncomp', 'Prácticas mínimas: datos, código y organización'], ['ioannidis', 'Valor predictivo de los hallazgos'], ['shotts', 'Automatizar con guiones']],
};
