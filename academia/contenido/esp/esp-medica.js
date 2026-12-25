import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Un cirujano mueve la mano un centímetro; la punta, dentro del corazón, un milímetro. El temblor de sus dedos no llega. El instrumento gira donde ninguna muñeca humana cabe.

Y si el sistema se congela dos segundos, hay una persona abierta sobre la mesa. En ningún otro campo de la robótica la frase "se reinicia y ya" suena tan mal.`,
teoria: R`
## Familias
|**Teleoperados**|el cirujano manda, el robot obedece (laparoscopia)|
|**Guiados por imagen**|ejecutan un plan sobre una tomografía (hueso, radioterapia)|
|**Cooperativos**|cirujano y robot sostienen la misma herramienta; el robot pone límites|
|**Rehabilitación y exoesqueletos**|mueven a una persona, con ella|
|**Prótesis activas**|son parte de ella|
|**Dentro del cuerpo**|catéteres, cápsulas, robots continuos|

## Entrar por un agujero
En laparoscopia el instrumento pivota en la incisión: el **centro de movimiento remoto** (RCM). Quedan cuatro libertades (dos giros, inserción, rotación), más las de una muñeca en la punta.
$$ \delta_{punta}=\frac{L-l}{l}\,\delta_{mango} $$ # l: parte fuera del cuerpo, L: total. Efecto palanca: además, el movimiento se **invierte**.
El RCM se logra con mecanismo (paralelogramo: seguro por construcción) o por software (más flexible, y depende de que nada falle).

## Teleoperar
Maestro (mano) → escala, filtro de temblor → esclavo.
$$ x_s=\frac{x_m}{k_s},\qquad f_{temblor}\approx8\text{–}12\ \text{Hz} $$ # Un filtro pasabajos de 2–6 Hz quita el temblor, a costa de retraso.
**Reflejar la fuerza** al cirujano mejora el tacto, pero cierra un lazo a través de la mano y el tejido: con retardo puede volverse inestable. La **pasividad** (no entregar más energía de la recibida) garantiza estabilidad, y resta transparencia.
!aprox Con retardos mayores de unos 200–300 ms, el desempeño cae claramente.

## Guantes virtuales
*Virtual fixtures*: zonas prohibidas y caminos preferidos. Un muro virtual rígido digital es estable solo si:
$$ b>\frac{KT}{2}+\lvert B\rvert $$ # Condición de Colgate: b, fricción real del mecanismo; K, rigidez del muro; T, periodo; B, amortiguamiento virtual.

## Del plano al paciente: registro
Puntos conocidos en la imagen y en el paciente → rotación y traslación óptimas (SVD). El error en los marcadores (FRE) **no** es el error en el tumor (TRE), que crece con la distancia:
$$ TRE^2\approx\frac{FLE^2}{N}\left(1+\frac13\sum_{k=1}^3\frac{d_k^2}{f_k^2}\right) $$ # Fitzpatrick y West. d: distancia del blanco a cada eje principal; f: dispersión de los marcadores. Rodea el blanco con marcadores.

## Tejido
Blando, viscoelástico, se mueve con cada latido y respiración, y es distinto en cada persona. Fuerzas típicas: 0,5–5 N; tejido delicado, mucho menos.

## Fallar sin dañar
Seguro **a un fallo**: ningún fallo simple debe causar daño. Dos sensores por eje, frenos, límites de energía, y siempre un camino para **retirar** el instrumento a mano.
|ISO 14971|gestión de riesgo|
|IEC 60601|seguridad eléctrica (corrientes de fuga de microamperios)|
|IEC 62304|software médico|
|ISO 13485|sistema de calidad|
Después: ensayos en banco, preclínicos, **clínicos con comité de ética**, y autorización del regulador. Años.
!ojo Nada de esta lección habilita para usar un dispositivo en una persona.

## Ruta para seguir
Siciliano (fuerza) → registro y visión → un brazo de sobremesa con RCM en fantomas de silicona → ISO 14971 desde el primer boceto.`,
form: [[R`\delta_p=\frac{L-l}{l}\delta_m`, 'Palanca en la incisión'], [R`b>\frac{KT}{2}+\lvert B\rvert`, 'Muro virtual estable'], [R`TRE^2\approx\frac{FLE^2}{N}\left(1+\tfrac13\sum\frac{d_k^2}{f_k^2}\right)`, 'Error en el blanco'], [R`F=K_{tej}\,\delta+B\dot\delta`, 'Tejido, primer modelo']],
ejemplo: { t: 'Un brazo cooperativo para guiar una aguja', d: { FLE: 0.4, N: 4, d: 80, f: 45, N2: 6, f2: 70, d2: 30, K: 20000, T: 0.001, b: 6, r: 0.25, i: 0.2, a: 0.5 }, c: ({ FLE, N, d, f, N2, f2, d2, K, T, b, r, i, a }) => { const q = (n, D, F) => Math.sqrt(((FLE * FLE) / n) * (1 + (2 * D * D) / (3 * F * F))), t = q(N, d, f), t2 = q(N2, d2, f2), e = Math.hypot(t, r, i, a), e2 = Math.hypot(t2, r, i, a); return { fr: FLE * Math.sqrt(1 - 2 / N), t, t2, e, e2, Km: (2 * b) / T, am: (K * T) / 2, v: (0.5 * 0.05 * 1000) , L: 320, amp: (320 - 110) / 110, Fw: K * 0.001 }; }, x: R`
**Tarea.** Llevar una aguja a un blanco de 5 mm de radio, con el plan hecho en una tomografía.
**Registro.** {{N}} marcadores pegados, localizados con error {{FLE}} mm. Están **a un lado**: dispersión {{f}} mm y el blanco a {{d}} mm de su centro (en dos ejes).
$$ TRE=\sqrt{\frac{0{,}4^2}{4}\left(1+\frac{2\cdot80^2}{3\cdot45^2}\right)}={{t:2}}\ \text{mm} $$
La pantalla muestra FRE ≈ {{fr:2}} mm y parece excelente. **No lo es**: el FRE no dice nada del blanco.
**Con {{N2}} marcadores alrededor** (dispersión {{f2}} mm, blanco a {{d2}} mm del centro): {{t2:2}} mm. Más del doble de bueno, gratis.
**Presupuesto total:** robot {{r}} mm, imagen {{i}} mm, flexión de la aguja {{a}} mm.
$$ e=\sqrt{ {{t2:2}}^2+0{,}25^2+0{,}2^2+0{,}5^2}={{e2:2}}\ \text{mm (1σ)} $$
Ahora manda la **aguja**, que se dobla y además empuja el tejido. Un registro mejor ya no ayuda.
**El muro virtual** que impide pasar de la profundidad: K = {{K}} N/m a 1 kHz. Exige $b>KT/2={{am:0}}$ N·s/m. El brazo tiene {{b}}: **vibraría** contra el muro. Máximo estable: $K=2b/T={{Km:0}}$ N/m, unos {{Km:0}}·0,001 = 12 N por milímetro. Para más: subir la frecuencia o añadir freno físico.
**¿Y si falla el software?** Tope **mecánico** ajustado a mano antes de empezar. El muro virtual ayuda; el metal garantiza.
**Interpretación.** La seguridad salió de tres sitios distintos: dónde pegar marcadores, qué aguja usar, y un tornillo.` },
lab: ['impedancia', { ct: 'imp', xd: 10, K: 1000, z: 1, Fd: 5, ke: 2, M: 1, ret: 0 }, ['Con tejido blando, compara la fuerza de impedancia con la de posición.', 'Añade retardo como en una teleoperación: ¿cuándo rebota?', 'Baja la rigidez hasta que el contacto sea suave: ¿qué error de posición pagas?']],
ej: [
{ n: 1, g: (r) => ({ L: r.e(300, 450, 10), l: r.e(80, 200, 10), m: r.e(5, 40), k: r.de([2, 3, 5, 10]) }), x: 'Un instrumento de {{L}} mm tiene {{l}} mm fuera del cuerpo. Si el mango se mueve {{m}} mm de lado, ¿cuánto se mueve la punta (en valor absoluto)? En un sistema teleoperado con escala {{k}}:1, ¿cuánto se movería con la misma mano?', p: [['p', 'Punta directa', 'mm'], ['q', 'Teleoperada', 'mm']], s: ({ L, l, m, k }) => ({ p: ((L - l) / l) * m, q: m / k }), h: ['Palanca con pivote en la incisión.'], y: R`{{p:1}} mm (y al revés) frente a {{q:2}} mm.`, m: [[({ L, l, m }) => ({ p: (L / l) * m }), 'El brazo interior es $L-l$, no todo el instrumento.']] },
{ n: 2, g: (r) => ({ F: r.e(2, 10) / 10, N: r.e(3, 8), d: r.e(20, 120, 5), f: r.e(30, 80, 5) }), x: d => `${d.N} marcadores con error de localización ${f(d.F, 1)} mm y dispersión ${d.f} mm; el blanco está a ${d.d} mm en dos de los tres ejes (0 en el tercero). ¿Error esperado en el blanco (TRE)? ¿Y FRE esperado, $FLE\\sqrt{1-2/N}$?`, p: [['t', 'TRE', 'mm'], ['r1', 'FRE', 'mm']], piso: { t: 0.006, r1: 0.006 }, s: ({ F, N, d, f: q }) => ({ t: Math.sqrt(((F * F) / N) * (1 + (2 * d * d) / (3 * q * q))), r1: F * Math.sqrt(1 - 2 / N) }), h: ['$\\sum d_k^2/f_k^2=2d^2/f^2$.'], y: R`TRE = {{t:2}} mm; FRE = {{r1:2}} mm. No son lo mismo, ni se predicen uno al otro.`, m: [[({ F, N }) => ({ t: F / Math.sqrt(N) }), 'Eso es en el centro de los marcadores. Lejos, el error de giro lo aumenta.']] },
{ n: 3, g: (r) => ({ b: r.e(2, 20) / 2, T: r.de([0.25, 0.5, 1, 2, 5]), K: r.e(2, 40) * 500, B: r.e(0, 6) / 2, x: r.e(1, 5) }), x: d => `Muro virtual con periodo ${f(d.T, 2)} ms, fricción física b = ${f(d.b, 1)} N·s/m y amortiguamiento virtual B = ${f(d.B, 1)} N·s/m. ¿Rigidez máxima estable? Con K = ${d.K} N/m, ¿es estable? ¿Qué fuerza opone si se penetra ${d.x} mm?`, p: [['M', 'Máxima', 'N/m'], ['q', '¿Estable?', '', [['s', 'Sí'], ['n', 'No']]], ['F', 'Fuerza', 'N']], piso: { M: 1 }, s: ({ b, T, K, B, x }) => { const M = Math.max(0, (2 * (b - B)) / (T / 1000)); return { M, q: K < M ? 's' : 'n', F: (K * x) / 1000 }; }, h: ['$K<2(b-\\lvert B\\rvert)/T$.', 'T en segundos.'], y: R`Hasta {{M:0}} N/m; {{F:1}} N.`, m: [[({ b, T, B }) => ({ M: (2 * (b + B)) / (T / 1000) }), 'Por contraintuitivo que sea, el amortiguamiento **virtual** consume margen: solo ayuda el físico.']] },
],
falla: { t: 'una pantalla tranquilizadora', x: 'El navegador quirúrgico muestra «error 0,3 mm». La punta aparece, en la imagen, en el sitio exacto. Al comprobar sobre un hueso visible, está 3 mm fuera.', q: '¿Qué está pasando?', l: ['La tomografía está mal', 'La pantalla muestra el FRE; el error en ese punto (TRE) es otro, o un marcador se movió', 'La punta está doblada, siempre', 'Es normal'], ok: 1, si: 'Por eso se verifica tocando puntos anatómicos conocidos antes de actuar, y cada vez que algo se golpea.', no: ['Es posible, pero más raro.', '', 'Es una causa posible; «siempre», no.', 'No es aceptable.'] },
preg: [
{ q: 'Un centro de movimiento remoto **mecánico** se prefiere porque…', o: ['es más barato', 'no puede rasgar la incisión aunque falle el software', 'es más rápido', 'pesa menos'], ok: 1, si: 'Seguridad por construcción.', no: '¿De qué depende el otro?' },
{ q: 'Seguro a un fallo significa que…', o: ['nunca falla', 'ningún fallo simple causa daño', 'falla una vez', 'tiene garantía'], ok: 1, si: 'Se demuestra pieza por pieza.', no: 'Piensa en dos sensores por eje.' },
{ q: 'Devolver la fuerza al cirujano es difícil porque…', o: ['no hay sensores', 'cierra un lazo con retardo que puede oscilar', 'cansa', 'no sirve'], ok: 1, si: 'Es el dilema entre transparencia y estabilidad.', no: '¿Qué pasa en un lazo con retardo?' },
],
explica: { q: 'Explica para qué sirve un robot en una cirugía si quien opera sigue siendo una persona.', claves: ['Reduce el movimiento y quita el temblor.', 'Gira donde la mano no cabe.', 'Puede impedir entrar en zonas peligrosas.', 'Y está hecho para que un fallo no dañe.'] },
uso: R`
- **Cirugía mínimamente invasiva y ortopedia.**
- **Radioterapia.**
- **Rehabilitación** tras un ictus.
- **Prótesis y exoesqueletos.**`,
ref: [['handbook', 'Robótica médica y de rehabilitación'], ['siciliano', 'Control de fuerza y teleoperación'], ['gum', 'Presupuesto de incertidumbre']],
};
