import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Casi ninguna ecuación real se puede resolver con lápiz. Pero una computadora puede dar miles de pasos pequeños sin cansarse. Los métodos numéricos convierten "no sé resolverlo" en "sé acercarme tanto como quiera".

El precio es que siempre hay un error. La habilidad no está en calcular, sino en **saber cuánto te estás equivocando**.`,
teoria: R`
## Dos errores que tiran en sentidos contrarios
El de **truncamiento** aparece por usar un paso finito y baja al reducirlo. El de **redondeo** aparece porque la máquina guarda pocas cifras (unas 7 en ¦float¦, unas 16 en ¦double¦) y **sube** al restar números casi iguales. Hay un paso óptimo en medio.
$$ \frac{f(x+h)-f(x-h)}{2h}=f'(x)+O(h^2) $$ # En Taylor, los términos pares se cancelan. La diferencia hacia adelante solo es O(h).

## Hallar raíces
**Bisección:** si $f$ cambia de signo entre $a$ y $b$, hay una raíz en medio. Se parte el intervalo y se conserva la mitad con cambio de signo. Es lenta y segura: diez pasos dan un factor mil.
**Newton:** se sigue la tangente hasta el eje.
$$ x_{k+1}=x_k-\frac{f(x_k)}{f'(x_k)} $$ # De la aproximación lineal f(x) + f'(x)Δx = 0.
Cerca de la raíz duplica las cifras correctas en cada paso, pero desde lejos puede irse a cualquier parte. En varias variables, $f'$ es el jacobiano y se resuelve $J\Delta\mathbf x=-\mathbf f$: así funciona la cinemática inversa numérica.

## Integrar ecuaciones diferenciales
**Euler** supone que la pendiente de ahora vale durante todo el paso: $x_{k+1}=x_k+h\,f(x_k,t_k)$. **Runge-Kutta 4** prueba cuatro pendientes y las promedia:
$$ x_{k+1}=x_k+\frac h6(k_1+2k_2+2k_3+k_4) $$ # k₁ al inicio, k₂ y k₃ a la mitad, k₄ al final.
El error global de Euler baja en proporción a $h$; el de RK4, a $h^4$. Con el paso a la mitad, 2 veces contra 16.

## Estabilidad: no es lo mismo que precisión
En $\dot x=-\lambda x$, Euler multiplica cada paso por $1-\lambda h$. Si $h>2/\lambda$ ese factor pasa de 1 en valor absoluto y la solución explota, aunque la real se apague.
!ojo Un sistema **rígido** mezcla procesos muy rápidos y muy lentos (un motor con $L/R$ de 0,1 ms y una carga de 1 s). El rápido obliga a pasos diminutos. Se usan métodos implícitos, que resuelven una ecuación en cada paso y no explotan.

## Saber cuánto te equivocas
Resuelve con $h$ y con $h/2$. Si el método es de orden $p$, la diferencia estima el error:
$$ e_{h/2}\approx\frac{x_{h/2}-x_h}{2^p-1} $$ # Extrapolación de Richardson. No hace falta conocer la solución exacta.
!uso Tres comprobaciones que siempre valen: reducir el paso, probar un caso con solución conocida y verificar que se conserve lo que debe conservarse (energía, masa).`,
form: [[R`x_{k+1}=x_k-f(x_k)/f'(x_k)`, 'Newton'], [R`x_{k+1}=x_k+h f(x_k,t_k)`, 'Euler'], [R`e_{h/2}\approx\frac{x_{h/2}-x_h}{2^p-1}`, 'Estimación del error'], [R`h<2/\lambda`, 'Estabilidad de Euler']],
ejemplo: { t: 'La corriente de un LED sin adivinar', d: { V: 5, R: 220, Is: 1e-18, nVt: 0.05, v0: 1.9 }, c: ({ V, R, Is, nVt, v0 }) => { const f = (v) => Is * (Math.exp(v / nVt) - 1) - (V - v) / R, df = (v) => (Is / nVt) * Math.exp(v / nVt) + 1 / R; const v1 = v0 - f(v0) / df(v0), v2 = v1 - f(v1) / df(v1), v3 = v2 - f(v2) / df(v2), v4 = v3 - f(v3) / df(v3); return { v1, v2, v3, v4, I: ((V - v4) / R) * 1000, d: Math.abs(v4 - v3) * 1e6, f0: f(v0) * 1000 }; }, x: R`
**Datos.** Un LED con $I=I_s(e^{v/0{,}05}-1)$, $I_s=10^{-18}$ A, en serie con {{R}} Ω y {{V}} V.
**Incógnita.** Su voltaje y corriente.

**Análisis.** La corriente del LED debe ser la de la resistencia:
$$ f(v)=I_s\left(e^{v/0{,}05}-1\right)-\frac{V-v}{R}=0 $$ # Kirchhoff. No se puede despejar v: aparece dentro y fuera de la exponencial.
**Newton** con $f'(v)=\frac{I_s}{0{,}05}e^{v/0{,}05}+\frac1R$ y arranque en {{v0}} V, donde $f={{f0:2}}$ mA:
| Paso | $v$ (V) |
|-|-|
| 1 | {{v1:5}} |
| 2 | {{v2:5}} |
| 3 | {{v3:5}} |
| 4 | {{v4:5}} |
**Resultado.** $v={{v4:4}}$ V e $I={{I:2}}$ mA.
**Interpretación.** El último cambio fue de {{d:4}} µV: ya convergió. Suponer "2 V de caída" habría dado una corriente muy parecida, porque la exponencial es tan empinada que el voltaje casi no se mueve. Ese es el fundamento de la regla rápida.` },
lab: ['edo', { f: 'dec', m: 'euler', k: 2, h: 0.5 }, ['Con $k=2$ y $h=0{,}5$, Euler llega a cero en un solo paso. ¿Por qué? Calcula $1-kh$.', 'Sube $h$ por encima de 1: el factor pasa de −1 y la solución explota.', 'Cambia a RK4 con el mismo paso y compara el error. Luego parte el paso a la mitad en ambos.']],
ej: [
{ n: 1, g: (r) => ({ A: r.e(5, 90), x: r.e(2, 9) }), x: 'Usa Newton para resolver $x^2={{A}}$ partiendo de $x_0={{x}}$. ¿Cuánto valen $x_1$ y $x_2$?', p: [['a', '$x_1$', '', 0.003], ['b', '$x_2$', '', 0.003]], s: ({ A, x }) => { const a = (x + A / x) / 2; return { a, b: (a + A / a) / 2 }; }, h: ['Con $f=x^2-A$, el paso queda $x_{k+1}=\\frac12(x_k+A/x_k)$.'], y: R`$x_1=\frac12({{x}}+{{A}}/{{x}})={{a:4}}$ y $x_2={{b:4}}$. La raíz exacta es $\sqrt{ {{A}} }$.`, m: [[({ A, x }) => ({ a: x - (x * x - A) }), 'Falta dividir entre la derivada, $2x$.']] },
{ n: 2, g: (r) => ({ k: r.e(1, 4, 0.5), h: r.e(0.05, 0.2, 0.05), y: r.e(2, 10) }), x: 'Integra $\\dot y=-{{k}}y$ con $y(0)={{y}}$ y dos pasos de Euler de {{h:2}} s. ¿Qué valor obtienes y cuánto te equivocas respecto al exacto?', p: [['e', 'Euler', ''], ['d', 'Error', '%', 0.05]], piso: { d: 0.05 }, s: ({ k, h, y }) => { const e = y * (1 - k * h) ** 2, x = y * Math.exp(-2 * k * h); return { e, d: (100 * Math.abs(e - x)) / x, x }; }, h: ['Cada paso multiplica por $1-kh$.', 'El exacto es $y_0e^{-2kh}$.'], y: R`$y_2={{y}}(1-{{k}}\cdot{{h:2}})^2={{e:4}}$. El exacto es {{x:4}}: el error es del {{d:2}} %.`, m: [[({ k, h, y }) => ({ e: y * (1 - 2 * k * h) }), 'Eso es un solo paso doble. En el segundo paso la pendiente ya cambió.']] },
{ n: 3, g: (r) => ({ a: r.e(2, 9, 0.5), c: r.e(0.05, 0.4, 0.05), p: r.de([1, 2, 4]) }), x: d => `Un método de orden ${d.p} da ${f(d.a + d.c * 2 ** d.p, 4)} con paso $h$ y ${f(d.a + d.c, 4)} con paso $h/2$. Estima el error del segundo resultado y el valor mejorado.`, p: [['e', 'Error', ''], ['v', 'Valor mejorado', '', 0.005]], s: ({ a, c }) => ({ e: c, v: a }), h: ['Con paso a la mitad, el error se divide entre $2^p$.', 'Diferencia entre resultados: $e_h-e_{h/2}=(2^p-1)e_{h/2}$.'], y: R`La diferencia dividida entre $2^{ {{p}} }-1$ da un error de {{e:3}}. Al quitarlo, el valor mejorado es {{v:3}}.`, m: [[({ c, p }) => ({ e: c * (2 ** p - 1) + (p === 1 ? c : 0) }), 'Falta dividir la diferencia entre $2^p-1$.']] },
],
falla: { t: 'un péndulo sin motor que cada vez sube más', x: 'Un estudiante simula un péndulo sin fricción con Euler y paso de 0,02 s. A los dos minutos el péndulo da vueltas completas.', q: '¿Qué ocurre?', l: ['El modelo olvidó la gravedad', 'Euler agrega un poco de energía en cada paso y el error se acumula', 'Es un efecto real llamado resonancia', 'El ángulo inicial era muy grande'], ok: 1, si: 'Euler explícito avanza por la tangente, siempre un poco hacia afuera de la curva. Vigilar la energía lo delata enseguida. Con RK4, o con Euler semi-implícito (actualizar primero la velocidad y usar la nueva), se mantiene acotada.', no: ['Sin gravedad no oscilaría.', '', 'No hay ninguna excitación externa que pueda resonar.', 'Con cualquier ángulo la energía debe conservarse.'] },
preg: [
{ q: 'Reduces el paso de una derivada numérica de $10^{-6}$ a $10^{-14}$ y el resultado empeora. ¿Por qué?', o: ['El procesador se sobrecalienta', 'La función no es derivable', 'Se restan dos números casi iguales y quedan pocas cifras buenas', 'El método deja de ser de orden dos'], ok: 2, si: 'El error de redondeo se divide entre $h$: crece cuando $h$ se hace diminuto.', no: 'Con aritmética exacta seguiría mejorando. El límite lo pone la cantidad de cifras.' },
{ q: '¿Qué ventaja tiene la bisección sobre Newton?', o: ['Es más rápida', 'No necesita que la función sea continua', 'Garantiza llegar si hay cambio de signo, sin derivada ni buen arranque', 'Encuentra todas las raíces'], ok: 2, si: 'Por eso muchos programas empiezan con bisección y terminan con Newton.', no: 'Es lenta, exige continuidad y encuentra una sola raíz del intervalo.' },
{ q: 'Un RK4 con paso $h$ da un error de 0,16. ¿Qué esperas con $h/2$?', o: ['0,08', '0,04', '0,01', '0,0001'], ok: 2, si: '$0{,}16/2^4=0{,}01$.', no: 'Es un método de cuarto orden: el error se divide entre 16.' },
],
explica: { q: 'Explica por qué un resultado de computadora con diez decimales puede estar mal, y cómo sabrías cuánto confiar en él.', claves: ['Los decimales mostrados no son decimales correctos.', 'El paso finito y las pocas cifras de la máquina meten error.', 'Se repite el cálculo con la mitad del paso: si casi no cambia, es buena señal.', 'Se prueba con un caso cuya respuesta ya se conoce, y se revisa que se conserve la energía.'] },
uso: R`
- **Simuladores de robots:** integran la dinámica con pasos de 1 ms o menos.
- **Cinemática inversa:** Newton con el jacobiano.
- **Microcontroladores:** muchos trabajan con ¦float¦ de 7 cifras; acumular un tiempo grande sumando pasos pequeños pierde precisión.
- **SPICE:** resuelve cada circuito con Newton en cada paso de tiempo.`,
ref: [['chapra', 'Raíces, integración y ecuaciones diferenciales'], ['numpy', 'Cálculo con arreglos en Python']],
};
