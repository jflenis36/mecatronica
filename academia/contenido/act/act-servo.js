import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Dos formas de caminar en la oscuridad hasta la cocina. **Contar pasos:** diez hacia adelante y tres a la izquierda; funciona, hasta que tropiezas y nunca te enteras. **Tocar la pared:** a cada paso compruebas dónde estás.

El motor paso a paso cuenta; el servo toca la pared. Los dos llegan, pero fallan de maneras muy distintas.`,
teoria: R`
## Paso a paso: un resorte magnético
El rotor se alinea con las bobinas energizadas. Desviado un ángulo $\theta$, el par lo devuelve:
$$ T=-T_h\sin(N_r\theta),\qquad N_r=50\ \text{dientes},\qquad\text{paso}=\frac{360^\circ}{4N_r}=1{,}8^\circ $$ # Se sale de paso si el error supera un cuarto de ciclo: 1,8°.
Cerca del equilibrio es un resorte de rigidez $T_hN_r$. Con la inercia, **oscila**:
$$ f_0=\frac1{2\pi}\sqrt{\frac{T_hN_r}{J}} $$ # Típico 50–200 Hz. Si los pasos llegan a ese ritmo: resonancia y pérdida de pasos.
**Micropasos:** corrientes seno y coseno para posiciones intermedias. Movimiento suave y menos resonancia, pero **no** más exactitud: con carga, el error es
$$ \Delta\theta=\frac{1}{N_r}\arcsin\frac{T_L}{T_h} $$ # Medio par de retención desvía 0,6°, haya o no micropasos.

## Por qué pierde par al correr
La inductancia no deja subir la corriente a tiempo:
$$ \omega_{esquina}\approx\frac{V}{N_r\,L\,I} $$ # Hasta ahí el par es casi constante; después cae como 1/ω. Duplicar el voltaje duplica la velocidad útil.
Por eso se alimenta un motor "de 3 V" con 24–48 V y un driver que limita la corriente por recorte.
**Rampas:** arrancar de golpe a 1000 rpm es imposible. $\alpha\le(T_{disp}-T_L)/J$.

## Servo: motor + sensor + tres lazos
**Corriente** (1–2 kHz de ancho de banda) → **velocidad** (100–200 Hz) → **posición** (20–50 Hz). Cada uno 5–10 veces más lento que el interno. Lo verás en [Control en cascada](#/leccion/con-cascada).
Usa la corriente que haga falta: silencioso, eficiente, y puede dar 2–3 veces su par nominal en picos. Si no alcanza la posición, **lo sabe** y avisa.

## Compararlos
| | Paso a paso | Servo |
|-|-|-|
| Costo | bajo | 3–10 veces más |
| Parado | gran par, siempre caliente | par solo si hace falta |
| Alta velocidad | se queda sin par | excelente |
| Si se sobrecarga | pierde pasos en silencio | da error |
| Ajuste | casi ninguno | sintonizar |
Existe el punto medio: paso a paso con encoder en **lazo cerrado**.

## Servo de hobby
Señal de 50 Hz, pulso de 1 a 2 ms = posición. Por dentro: motor, reductor, potenciómetro y control proporcional. No informa nada. Los **servos inteligentes** (bus serie) sí: posición, corriente, temperatura; son los de los brazos educativos.

## Repartir el movimiento
Perfil trapezoidal: para una distancia $D$ con velocidad $v$ y aceleración $a$, $t=D/v+v/a$ si $D\ge v^2/a$. El perfil en S (jerk limitado) excita menos vibraciones: [Trayectorias](#/leccion/din-trayectorias).`,
form: [[R`f_0=\dfrac1{2\pi}\sqrt{T_hN_r/J}`, 'Frecuencia natural del rotor'], [R`\Delta\theta=\arcsin(T_L/T_h)/N_r`, 'Error con carga'], [R`\omega_e\approx V/(N_rLI)`, 'Velocidad de esquina'], [R`t=D/v+v/a`, 'Perfil trapezoidal']],
ejemplo: { t: '¿Puede el NEMA 17 con este eje?', d: { m: 2, p: 40, v: 300, a: 3000, Th: 0.45, L: 2.8, I: 1.5, V: 24, J: 54, Ff: 5 }, c: ({ m, p, v, a, Th, L, I, V, J, Ff }) => { const r = p / 2 / Math.PI / 1000, F = m * a / 1000 + Ff, al = a / 1000 / r, T1 = F * r, T2 = J * 1e-7 * al, w = v / 1000 / r, we = V / (50 * L * 1e-3 * I), Td = Th * 0.7 * Math.min(1, we / w); return { r: r * 1000, F, T1: T1 * 1000, al, T2: T2 * 1000, T: (T1 + T2) * 1000, w, n: (w * 30) / Math.PI, we, ne: (we * 30) / Math.PI, Td: Td * 1000, k: Td / (T1 + T2), er: (Math.asin((Ff * r) / Th) / 50) * 180 / Math.PI, em: (Math.asin((Ff * r) / Th) / 50) * r * 1000 * 1000, f0: Math.sqrt((Th * 50) / (J * 1e-7)) / 2 / Math.PI }; }, x: R`
**Datos.** Carro de {{m}} kg con correa (polea de {{p}} mm por vuelta), fricción de {{Ff}} N. Se quiere {{v}} mm/s con {{a}} mm/s². Motor: $T_h={{Th}}$ N·m, {{L}} mH, {{I}} A, $J={{J}}$ g·cm², a {{V}} V.
**Radio.** $r=40/2\pi={{r:2}}$ mm.
**Fuerza.** $ma+F_f={{F:0}}$ N: par {{T1:0}} mN·m.
**Inercia propia.** $\alpha=a/r={{al:0}}$ rad/s²: {{T2:1}} mN·m.
**Necesario.** {{T:0}} mN·m a {{n:0}} rpm.
**Disponible.** Esquina: $\omega_e=\dfrac{24}{50\times0{,}0028\times1{,}5}={{we:0}}$ rad/s ({{ne:0}} rpm). A {{w:0}} rad/s todavía está en la zona plana; contando 70 % de $T_h$: {{Td:0}} mN·m.
**Margen.** {{k:1}} veces. Se recomienda ≥ 2: cumple.
**Error estático por fricción.** {{er:3}}°: {{em:0}} µm en el carro.
**Resonancia.** {{f0:0}} Hz; hay que cruzarla rápido y con micropasos.
**Interpretación.** El par de catálogo es "de retención", parado. En marcha hay que mirar la curva par–velocidad **con tu voltaje**.` },
lab: ['pasoapaso', { N: '200', mu: '1', v: 120, Th: 0.45, TL: 0.05, J: 120, b: 0.12, ac: 4000, Vf: 24 }, ['Sube la velocidad hasta que pierda pasos. Ahora repite con más voltaje.', 'Aumenta la aceleración: ¿pierde pasos a la misma velocidad?', 'Pasa de paso completo a 1/16 y mira las oscilaciones.']],
ej: [
{ n: 1, g: (r) => ({ N: r.de([200, 400]), m: r.de([1, 4, 8, 16, 32]), p: r.de([2, 4, 5, 8, 40]), v: r.e(5, 200, 5) }), x: 'Un motor de {{N}} pasos con micropasos de 1/{{m}} mueve un eje que avanza {{p}} mm por vuelta. ¿Cuántos micropasos por milímetro? ¿Qué frecuencia de pulsos para {{v}} mm/s?', p: [['s', 'Pasos', '1/mm'], ['f', 'Frecuencia', 'kHz']], s: ({ N, m, p, v }) => ({ s: (N * m) / p, f: (N * m * v) / p / 1000 }), h: ['$Nm/p$.'], y: R`{{s:2}} por mm y {{f:3}} kHz.`, m: [[({ N, p }) => ({ s: N / p }), 'Multiplica por los micropasos.']] },
{ n: 2, g: (r) => ({ T: r.e(20, 200, 10), h: r.e(3, 20) / 10, J: r.e(50, 500, 10) }), x: d => `Un paso a paso de 1,8° (50 dientes) con $T_h=${f(Math.max(d.h, Math.ceil(d.T * 0.03) / 20), 2)}$ N·m soporta ${d.T} mN·m. ¿Cuánto se desvía? Con inercia total de ${d.J} g·cm², ¿a qué frecuencia resuena?`, p: [['e', 'Desvío', '°'], ['f', '$f_0$', 'Hz']], s: ({ T, h, J }) => { const H = Math.max(h, Math.ceil(T * 0.03) / 20); return { e: ((Math.asin(T / 1000 / H) / 50) * 180) / Math.PI, f: Math.sqrt((H * 50) / (J * 1e-7)) / 2 / Math.PI }; }, h: ['$\\arcsin(T_L/T_h)/50$.', '1 g·cm² = 10⁻⁷ kg·m².'], y: R`{{e:3}}° y {{f:0}} Hz.`, m: [[({ T, h }) => ({ e: (Math.asin(T / 1000 / Math.max(h, Math.ceil(T * 0.03) / 20)) * 180) / Math.PI }), 'Ese es el ángulo eléctrico: divide entre 50.']] },
{ n: 3, g: (r) => ({ D: r.e(50, 500, 10), v: r.e(100, 500, 50), a: r.e(1000, 5000, 500) }), x: 'Un eje recorre {{D}} mm con velocidad máxima de {{v}} mm/s y aceleración de {{a}} mm/s². ¿Llega a la velocidad máxima? ¿Cuánto tarda?', p: [['s', '¿Llega?', '', [['s', 'Sí'], ['n', 'No']]], ['t', 'Tiempo', 's']], s: ({ D, v, a }) => { const ok = D >= (v * v) / a; return { s: ok ? 's' : 'n', t: ok ? D / v + v / a : 2 * Math.sqrt(D / a) }; }, h: ['Compara $D$ con $v^2/a$.', 'Si no llega: $t=2\\sqrt{D/a}$.'], y: R`{{t:3}} s.`, m: [[({ D, v }) => ({ t: D / v }), 'Falta el tiempo de acelerar y frenar: suma $v/a$.']] },
],
falla: { t: 'capas corridas en una impresora', x: 'Una impresora 3D corre las capas 2 mm en X, solo en piezas grandes y siempre después de un movimiento rápido largo. El motor está tibio y la corriente es la indicada.', q: '¿Cuál es la causa más probable?', l: ['El filamento', 'Pérdida de pasos por exigir par a una velocidad donde ya no lo hay', 'La cama caliente', 'El ventilador'], ok: 1, si: 'Solo en tramos largos alcanza la velocidad máxima. Baja velocidad o aceleración, o sube el voltaje de alimentación.', no: ['Daría falta de material.', '', 'No mueve X.', 'Tampoco.'] },
preg: [
{ q: 'Los micropasos de 1/32 garantizan 32 veces más exactitud…', o: ['Sí', 'No: suavizan, pero la carga desvía el rotor igual', 'Solo con 12 V', 'Solo en vacío y frío'], ok: 1, si: 'Resolución no es exactitud.', no: '¿Qué par corresponde a un micropaso?' },
{ q: 'Para que un paso a paso conserve par a más velocidad conviene…', o: ['más corriente nominal', 'más voltaje de alimentación', 'más micropasos', 'un eje más largo'], ok: 1, si: 'La corriente sube antes en las bobinas.', no: 'Mira la fórmula de la velocidad de esquina.' },
{ q: 'Una máquina que no debe perder nunca la posición sin avisar necesita…', o: ['paso a paso grande', 'lazo cerrado', 'más corriente', 'menos masa'], ok: 1, si: 'Solo quien mide puede enterarse.', no: '¿Quién compara lo pedido con lo real?' },
],
explica: { q: 'Explica la diferencia entre un motor paso a paso y un servo con la caminata a oscuras.', claves: ['Uno avanza contando pasos, sin comprobar.', 'Si algo lo frena, cree estar donde no está.', 'El otro comprueba su posición todo el tiempo.', 'Cuesta más, pero se corrige o avisa.'] },
uso: R`
- **Impresoras 3D y CNC pequeñas.**
- **Brazos industriales:** servos con freno.
- **Robots educativos:** servos inteligentes.
- **Válvulas y dosificadores:** paso a paso.`,
ref: [['hughes', 'Motores paso a paso y servoaccionamientos'], ['norton', 'Perfiles de movimiento']],
};
