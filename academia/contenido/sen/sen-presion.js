import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Al subir una montaña te duelen los oídos: tu tímpano es un sensor de presión, una membrana que se curva cuando un lado empuja más. Los sensores industriales son lo mismo en silicio.

Y la temperatura es la variable más medida del planeta, y también la que más se mide **mal**: un termómetro solo sabe su propia temperatura, no la del objeto.`,
teoria: R`
## Presión: contra qué se compara
|Absoluta|contra el vacío: altímetros|
|Manométrica|contra la atmósfera: neumáticos, neumática|
|Diferencial|entre dos puntos: caudal, filtros, velocidad de aire|
$$ p_{abs}=p_{man}+p_{atm} $$ # 1 atm = 101,325 kPa. Confundirlas es el error de principiante más caro.

## El sensor: una membrana
Una placa circular empotrada de radio $a$ y espesor $t$:
$$ w_0=\frac{3(1-\nu^2)p\,a^4}{16Et^3},\qquad\sigma_{borde}=\frac{3pa^2}{4t^2} $$ # Más delgada: más sensible y más frágil. Los MEMS leen el esfuerzo con piezorresistencias en puente.
**Altitud** con un barómetro: cerca del suelo, 12 Pa por metro. Con 1 Pa de ruido, 8 cm: suficiente para mantener la altura de un dron, pero una puerta que se cierra lo engaña.
**Caudal** por diferencia de presión: $Q=C\,A_2\sqrt{\dfrac{2\Delta p}{\rho(1-\beta^4)}}$, con β = d/D: la mitad de caudal da la cuarta parte de señal.
**Nivel:** $h=\Delta p/\rho g$.

## Temperatura: cuatro caminos
| | Rango | Exactitud | Respuesta | Nota |
|-|-|-|-|-|
| Termopar | −200 a 1800 °C | 1–2 °C | rápida | µV; mide **diferencia** |
| Pt100 | −200 a 600 | 0,1–0,3 | media | la más estable |
| NTC | −40 a 150 | 0,1–1 | rápida | muy sensible |
| Integrado | −40 a 125 | 0,1–0,5 | lenta | fácil |
| Infrarrojo | sin contacto | 1–3 | inmediata | depende de la emisividad |

## Termopar
Dos metales distintos unidos generan un voltaje según la **diferencia** entre la punta y el conector (Seebeck). El tipo K da unos 41 µV/°C:
$$ V=S\,(T_{punta}-T_{ref}) $$ # Hay que medir la temperatura del conector y sumarla: compensación de unión fría.
Los cables de extensión deben ser del **mismo** material, o aparecen termopares parásitos.

## Un sensor tarda
$$ T_s(t)=T_\infty+(T_0-T_\infty)e^{-t/\tau},\qquad\tau=\frac{mc}{hA} $$ # El mismo sensor tiene τ de 1 s en agua agitada y de 30 s en aire quieto.
En una rampa, el error permanente vale $\tau\,\dot T$. Un lazo de control lo siente como retraso.

## Medir la temperatura correcta
La punta equilibra lo que recibe del objeto con lo que pierde por el cable y por radiación. Contacto con pasta térmica, inserción de al menos 10 diámetros, cable fino, y pantalla contra la radiación al medir aire al sol.
!ojo Un termómetro infrarrojo sobre metal brillante mide el **reflejo** de la habitación. Pega cinta negra mate y apunta a ella.`,
form: [[R`p_{abs}=p_{man}+p_{atm}`, 'Escalas de presión'], [R`w_0=\dfrac{3(1-\nu^2)pa^4}{16Et^3}`, 'Membrana empotrada'], [R`V=S(T-T_{ref})`, 'Termopar'], [R`e=\tau\dot T`, 'Retraso en una rampa']],
ejemplo: { t: '¿Por qué el extrusor marca 210 °C y el plástico está a 198?', d: { Ts: 210, tau: 4, r: 3, Tb: 210, h: 15, Ta: 25 }, c: ({ tau, r, Ta }) => ({ e: tau * r, V: 41e-3 * (210 - Ta), dv: 41, c: 41 * 25 / 1000, w: 100 * Math.exp(-3), t5: 5 * tau, sf: 0.41 }), x: R`
**Situación.** Al calentar a {{r}} °C/s, el termistor del bloque tiene constante de tiempo de {{tau}} s.
**Retraso.** $e=\tau\dot T={{e:0}}$ °C: durante la rampa el sensor marca {{e:0}} °C **menos** que el bloque. El control sigue calentando y se pasa: ese es el sobrepaso clásico.
**En régimen.** Tras {{t5:0}} s sin cambios el retraso desaparece, y aun así el plástico sale más frío que el bloque: hay una caída entre el metal y el centro del filamento que se mueve. A más caudal, más diferencia.
**¿Y con un termopar tipo K?** Entre {{Ts}} °C y {{Ta}} °C genera {{V:2}} mV. Si olvidas la unión fría y supones 0 °C, el conector a {{Ta}} °C introduce un error de 25 °C.
Un offset de 41 µV en el amplificador son 1 °C: hace falta uno de precisión.
**Corrección práctica.** Buen contacto (tornillo y pasta), sensor de masa pequeña, y calibrar el **proceso** (una torre de temperatura) en lugar de creer en el número.
**Interpretación.** Tres temperaturas distintas (sensor, bloque, plástico) y un solo número en la pantalla. Siempre pregunta de cuál se habla.` },
lab: ['sensor', { t: 'pt', T: 80, R0: 1, B: 3950, Rf: 1, b: 12, tol: 1, cal: 'no' }, ['Compara cuánto cambia una Pt y cuánto una NTC entre 20 y 100 °C.', 'Con 1 % de tolerancia, ¿cuántos grados se equivoca sin calibrar?', 'Calibra con un punto y con dos: ¿qué error queda en los extremos?']],
ej: [
{ n: 1, g: (r) => ({ p: r.e(20, 800, 20), h: r.e(0, 3000, 250) }), x: d => `Un manómetro marca ${d.p} kPa en un lugar donde la atmósfera es de ${f(101.325 * Math.exp(-d.h / 8400), 1)} kPa. ¿Cuál es la presión absoluta? ¿Y cuánto vale la manométrica en bar?`, p: [['a', 'Absoluta', 'kPa'], ['b', 'Manométrica', 'bar']], s: ({ p, h }) => ({ a: p + 101.325 * Math.exp(-h / 8400), b: p / 100 }), h: ['Suma la atmosférica.', '1 bar = 100 kPa.'], y: R`{{a:1}} kPa y {{b:2}} bar.`, m: [[({ p, h }) => ({ a: Math.abs(p - 101.325 * Math.exp(-h / 8400)) }), 'Se suma, no se resta.']] },
{ n: 2, g: (r) => ({ v: r.e(1, 30, 0.5), a: r.e(15, 45) }), x: d => `Un termopar tipo K (41 µV/°C) entrega ${f(d.v)} mV y su conector está a ${d.a} °C. ¿A qué temperatura está la punta? ¿Qué diría un aparato que olvida la unión fría?`, p: [['T', 'Punta', '°C'], ['x', 'Sin compensar', '°C']], s: ({ v, a }) => ({ T: a + (v * 1000) / 41, x: (v * 1000) / 41 }), h: ['$\\Delta T=V/S$.', 'Suma la temperatura del conector.'], y: R`{{T:0}} °C; el otro diría {{x:0}} °C. (41 µV/°C es un promedio: las tablas corrigen la curvatura.)`, m: [[({ v, a }) => ({ T: (v * 1000) / 41 - a }), 'Se suma.']] },
{ n: 3, g: (r) => ({ t: r.e(2, 30), a: r.e(15, 30), b: r.e(60, 200, 10), k: r.e(1, 10) }), x: 'Un sensor con τ = {{t}} s pasa de {{a}} °C a un líquido a {{b}} °C. ¿Qué marca tras {{k}} s? ¿Cuánto hay que esperar para que el error sea menor de 1 °C?', p: [['T', 'Marca', '°C'], ['w', 'Espera', 's']], s: ({ t, a, b, k }) => ({ T: b + (a - b) * Math.exp(-k / t), w: t * Math.log(b - a) }), h: ['$T=T_\\infty+(T_0-T_\\infty)e^{-t/\\tau}$.', '$(T_\\infty-T_0)e^{-t/\\tau}=1$.'], y: R`{{T:1}} °C; {{w:0}} s ($\tau\ln\Delta T$).`, m: [[({ t }) => ({ w: 3 * t }), '3τ deja un 5 % de error: depende del salto cuántos grados son.']] },
],
falla: { t: 'un dron que sube al abrir la puerta', x: 'Un dron mantiene la altura con barómetro dentro de una casa. Alguien abre la puerta un día de viento y el dron sube medio metro de golpe.', q: '¿Qué pasó y cómo se corrige?', l: ['El motor se aceleró por el frío', 'La presión interior bajó unos pascales y pareció descenso o ascenso: hay que combinar con acelerómetro y distancia al suelo', 'La batería subió', 'El GPS falló'], ok: 1, si: '6 Pa ya son medio metro. Un sensor láser hacia el piso, fusionado con la IMU, manda a baja altura.', no: ['El aire frío no actúa en un instante.', '', 'No sube sola.', 'En interiores ni siquiera hay señal.'] },
preg: [
{ q: 'Un termopar mide directamente…', o: ['la temperatura de la punta', 'la diferencia entre la punta y el conector', 'el calor', 'la resistencia'], ok: 1, si: 'Por eso hace falta otro sensor en el conector.', no: '¿Qué marcaría con los dos extremos a 100 °C?' },
{ q: 'Un termómetro infrarrojo apunta a una olla de acero pulido hirviendo y marca 40 °C. ¿Por qué?', o: ['Está dañado', 'El acero pulido emite poco y refleja la cocina', 'El agua no hierve', 'Está lejos'], ok: 1, si: 'Emisividad de 0,1. Cinta negra y listo.', no: '¿De dónde viene la luz que ve?' },
{ q: 'Un sensor diferencial de presión mide caudal. Si el caudal baja a la mitad, la señal…', o: ['baja a la mitad', 'baja a la cuarta parte', 'no cambia', 'se duplica'], ok: 1, si: 'Δp ∝ Q². Por eso miden mal a bajo caudal.', no: 'Despeja Δp de la fórmula.' },
],
explica: { q: 'Explica por qué un termómetro puede estar perfecto y aun así decir una temperatura equivocada del objeto.', claves: ['Solo conoce su propia temperatura.', 'Tarda en igualarse con el objeto.', 'Pierde calor por el cable y el aire.', 'Hay que asegurar buen contacto y esperar.'] },
uso: R`
- **Impresión 3D y hornos.**
- **Drones y relojes:** altitud barométrica.
- **Neumática:** presostatos y diagnóstico de fugas.
- **Motores:** NTC en el bobinado para protegerlos.`,
ref: [['fraden', 'Sensores de presión y temperatura'], ['incropera', 'Transitorios y radiación'], ['white', 'Medición de caudal']],
};
