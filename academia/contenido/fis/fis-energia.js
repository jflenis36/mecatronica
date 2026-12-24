import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
La energía es la contabilidad del universo. Puedes cambiar de moneda (altura, velocidad, resorte, batería, calor), pero el total nunca aparece ni desaparece. Si tus cuentas no cuadran, alguien se llevó una parte: casi siempre, el calor.

Su gran ventaja es que permite saltarse el camino. Comparas el antes y el después sin importar lo que ocurrió en medio.`,
teoria: R`
## Trabajo
$$ W=\int\mathbf F\cdot d\mathbf r=F\,d\cos\theta\ \text{(fuerza constante)} $$ # Solo cuenta la parte de la fuerza en la dirección del movimiento.
Sostener una caja quieta no hace trabajo mecánico, aunque un motor eléctrico gaste corriente para lograrlo: esa energía se va en calor.

## El teorema trabajo–energía
Con $F=m\frac{dv}{dt}$ y $dx=v\,dt$, $\int F\,dx=\int mv\,dv$:
$$ W_{neto}=\tfrac12mv_2^2-\tfrac12mv_1^2 $$ # La segunda ley de Newton integrada sobre el recorrido.
El cuadrado importa: a doble velocidad hay **cuatro** veces más energía que disipar al frenar o en un choque.

## Energía potencial
Si el trabajo de una fuerza no depende del camino, se puede guardar y recuperar:
$$ U_g=mgh,\qquad U_e=\tfrac12kx^2 $$ # Integrales de mg y de kx. La altura se mide desde donde quieras: solo importan las diferencias.
La fuerza se recupera con la derivada, $F=-dU/dx$. Un objeto busca el mínimo de $U$. Si el mínimo es un valle, el equilibrio es estable; si es una cima, inestable.

## Conservación
$$ K_1+U_1+W_{motor}=K_2+U_2+E_{perdida} $$ # Balance completo. La fricción cinética pierde μₖN por cada metro.

## Potencia
$$ P=\frac{dW}{dt}=\mathbf F\cdot\mathbf v=T\omega $$ # En rotación, par por velocidad angular.
La energía dice **si** puedes; la potencia, **qué tan rápido**. Un motor de 20 W sube 10 kg a cualquier altura; lo que limita es la velocidad: $v=P/mg\approx0{,}2$ m/s.
!uso 1 kWh = 3,6 MJ. Una batería de 12 V y 5 Ah guarda 60 Wh = 216 kJ, suficiente en teoría para subir 100 kg a 220 m.

## Eficiencia
$$ \eta=\frac{P_{\acute util}}{P_{entrada}},\qquad\eta_{total}=\eta_1\eta_2\eta_3\dots $$ # En cadena, cada etapa recibe solo lo que le deja la anterior.
La eficiencia nunca pasa de 1: si un ensayo da más, hay un error de medida o una fuente de energía que no contaste.
Un motor al 75 %, un sinfín al 50 % y una transmisión al 90 % dejan 34 %. **El eslabón peor manda.** Lo que se pierde es calor, y alguien tiene que evacuarlo.

## Trabajo virtual
Si un mecanismo ideal se mueve un poquito, la potencia que entra es la que sale: $F_1v_1=F_2v_2$. De ahí sale la ventaja mecánica de cualquier palanca, tornillo o polipasto **sin** dibujar una sola fuerza interna. En robots, esa misma idea da $\boldsymbol\tau=J^T\mathbf F$.`,
form: [[R`W_{neto}=\Delta\left(\frac12mv^2\right)`, 'Trabajo–energía'], [R`U_g=mgh,\ U_e=\frac12kx^2`, 'Energía potencial'], [R`P=Fv=T\omega`, 'Potencia'], [R`\eta_{total}=\prod\eta_i`, 'Eficiencia en cadena']],
ejemplo: { t: 'La batería de un robot que sube y baja un estante', d: { m: 3, h: 0.8, n: 400, e: 42, V: 12, Pe: 4, H: 3 }, c: ({ m, h, n, e, V, Pe, H }) => { const U = m * 9.81 * h, Em = (U * n) / (e / 100), Es = Pe * H * 3600, T = Em + Es; return { U, Em: Em / 1000, Es: Es / 1000, Wh: T / 3600, Ah: T / 3600 / V, C: T / 3600 / V / 0.8, p: (100 * Em) / T }; }, x: R`
**Datos.** Sube {{m}} kg a {{h}} m, {{n}} veces en {{H}} h. Eficiencia de batería a carga: {{e}} %. La electrónica consume {{Pe}} W siempre. Batería de {{V}} V. Bajar no recupera energía.
**Incógnita.** Capacidad mínima en Ah.

**Energía útil por ciclo.** $mgh={{U:1}}$ J.
**Movimiento.** $\dfrac{ {{U:1}}\times{{n}} }{0{,}{{e}} }={{Em:1}}$ kJ.
**Electrónica.** $ {{Pe}}\times{{H}}\times3600$ s $={{Es:1}}$ kJ.
**Total.** {{Wh:1}} Wh, que a {{V}} V son {{Ah:2}} Ah. Usando solo el 80 % de la batería para cuidarla: {{C:2}} Ah.
**Interpretación.** El movimiento es solo el {{p:0}} % del consumo. Mejorar la mecánica casi no alargaría la autonomía; apagar la electrónica entre ciclos, sí. Haz siempre el balance antes de optimizar.`.replace('${{Pe}}', '$\\,{{Pe}}') },
lab: ['oscilador', { m: 2, k: 200, c: 0, F: 0, x0: 150 }, ['Sin amortiguamiento, mira cómo se intercambian la energía cinética y la del resorte mientras el total queda fijo.', '¿En qué posición es máxima la velocidad? Calcúlala con $\\frac12kx_0^2=\\frac12mv^2$.', 'Agrega un poco de amortiguamiento: el total baja. ¿A dónde se fue?']],
ej: [
{ n: 1, g: (r) => ({ k: r.e(200, 1500, 100), x: r.e(20, 80, 5), m: r.e(0.05, 0.4, 0.05) }), x: 'Un resorte de {{k}} N/m comprimido {{x}} mm lanza un bloque de {{m:2}} kg sin fricción. ¿Con qué velocidad sale?', p: [['v', '$v$', 'm/s']], s: ({ k, x, m }) => ({ v: (x / 1000) * Math.sqrt(k / m), U: (k * x * x) / 2e6 }), h: ['Iguala $\\frac12kx^2$ con $\\frac12mv^2$. Pasa a metros.'], y: R`$U=\frac12kx^2={{U:3}}$ J. $v=x\sqrt{k/m}={{v:2}}$ m/s.`, m: [[({ k, x, m }) => ({ v: Math.sqrt((k * x) / 1000 / m) }), 'La energía del resorte es $\\frac12kx^2$, no $kx$.']] },
{ n: 2, g: (r) => ({ m: r.e(5, 40, 5), h: r.e(0.5, 3, 0.5), t: r.e(2, 10), e: r.e(40, 85, 5) }), x: 'Un elevador debe subir {{m}} kg a {{h}} m en {{t}} s. La transmisión tiene eficiencia de {{e}} %. ¿Qué potencia debe dar el motor?', p: [['P', '$P$', 'W']], s: ({ m, h, t, e }) => ({ P: (m * 9.81 * h) / t / (e / 100), u: (m * 9.81 * h) / t }), h: ['Potencia útil: $mgh/t$.', 'El motor da más de lo que sale: divide entre la eficiencia.'], y: R`Útil: {{u:1}} W. Motor: $\frac{ {{u:1}} }{ {{e}}/100 }={{P:1}}$ W.`, m: [[(d, s) => ({ P: (s.u * d.e) / 100 }), 'Multiplicaste por la eficiencia: el motor nunca puede dar menos que lo que sale.']] },
{ n: 3, g: (r) => ({ m: r.e(5, 30, 5), v: r.e(0.5, 2, 0.1), k: r.e(2, 20) * 1000, mu: r.e(0.05, 0.2, 0.05) }), x: d => `Un robot de ${d.m} kg a ${f(d.v)} m/s golpea un tope de resorte de ${d.k / 1000} kN/m con los motores apagados. La fricción es $\\mu=${f(d.mu)}$. ¿Cuánto se comprime el resorte y qué fuerza máxima soporta?`, p: [['x', 'Compresión', 'mm'], ['F', 'Fuerza', 'N']], s: ({ m, v, k, mu }) => { const f = mu * m * 9.81, x = (-f + Math.sqrt(f * f + k * m * v * v)) / k; return { x: 1000 * x, F: k * x, f, K: (m * v * v) / 2 }; }, h: ['$\\frac12mv^2=\\frac12kx^2+\\mu mg\\,x$.', 'Es una cuadrática en $x$.'], y: R`Energía inicial {{K:2}} J. Con fricción de {{f:2}} N: $\frac k2x^2+{{f:2}}x-{{K:2}}=0$, de donde $x={{x:1}}$ mm. La fuerza es $kx={{F:0}}$ N.`, m: [[({ m, k }) => ({ x: (1000 * m * 9.81) / k }), 'Esa es la compresión por el peso puesto encima, no por el choque.']] },
],
falla: { t: 'un reductor de tornillo sinfín que se derrite', x: 'Un estudiante calcula que para subir una carga hacen falta 15 W y usa un motor de 20 W con un sinfín de 35 % de eficiencia. El motor se clava y el plástico del reductor se ablanda.', q: '¿Dónde está el error?', l: ['El motor debía tener más velocidad', 'Con 35 % hacen falta 43 W a la entrada, y 28 W se vuelven calor en el reductor', 'La carga pesaba más por la aceleración', 'El sinfín multiplica la potencia'], ok: 1, si: '$15/0{,}35=43$ W. El sinfín da mucho par y sostiene la carga, pero lo paga en calor.', no: ['Más velocidad no agrega potencia por sí sola.', '', 'A velocidad constante no hay fuerza adicional.', 'Ningún mecanismo pasivo multiplica la potencia.'] },
preg: [
{ q: 'Dos rampas llevan a la misma altura; una es el doble de larga. Sin fricción, ¿qué cambia?', o: ['El trabajo total es el doble en la larga', 'La fuerza es la mitad en la larga y el trabajo es igual', 'La potencia siempre es igual', 'Nada cambia'], ok: 1, si: 'Menos fuerza por más distancia. Es la idea de toda máquina simple.', no: 'El trabajo contra la gravedad solo depende de la altura.' },
{ q: 'Un robot pasa de 1 a 2 m/s. ¿Cuánta energía cinética adicional necesita respecto a la que ya tenía?', o: ['La misma', 'El doble', 'El triple', 'El cuádruple'], ok: 2, si: 'Pasa de 1 a 4 unidades: gana 3.', no: 'La energía total es 4 veces mayor; la **adicional** son 3 veces la inicial.' },
{ q: 'Un brazo sostiene una carga quieta y su motor consume 8 W. ¿Qué trabajo mecánico hace?', o: ['8 J cada segundo', 'Cero: todo se vuelve calor', 'Depende del peso', '8 J en total'], ok: 1, si: 'Sin desplazamiento no hay trabajo. Un freno o un contrapeso ahorraría esos 8 W.', no: 'La energía entra, pero no hay movimiento al que entregarla: calienta el devanado.' },
],
explica: { q: 'Explica la diferencia entre energía y potencia con el ejemplo de subir una caja, y por qué importa la eficiencia.', claves: ['La energía depende de cuánto pesa y a qué altura sube, no de la prisa.', 'La potencia es esa energía por segundo.', 'Parte de lo que entra se vuelve calor, así que el motor debe dar más.', 'En una cadena las eficiencias se multiplican: una mala arruina todo.'] },
uso: R`
- **Autonomía:** suma vatios-hora por función antes de elegir batería.
- **Seguridad:** la energía de un choque decide el daño; por eso se limita la velocidad.
- **Contrapesos y resortes:** compensan $mgh$ y permiten motores mucho más pequeños.
- **Reductores:** el catálogo da par y eficiencia; revisa siempre el calor.`,
ref: [['serway', 'Trabajo, energía y potencia'], ['hibbelerdin', 'Trabajo y energía de una partícula']],
};
