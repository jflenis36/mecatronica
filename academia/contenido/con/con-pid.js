import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Estacionas el auto. **P:** cuanto más lejos, más aceleras. **D:** al ver que te acercas rápido, frenas antes. **I:** si te quedaste corto y no avanzas, vas sumando un poquito más de pedal hasta llegar.

En el libro lo sintonizaste a mano. Ahora lo **calculas**, y le agregas lo que separa un PID de ejercicio de uno que se puede vender.`,
teoria: R`
## La ley y sus dos escrituras
$$ u=K_pe+K_i\int e\,dt+K_d\dot e=K_p\left(e+\frac1{T_i}\int e\,dt+T_d\dot e\right) $$ # Paralela y estándar: Ki = Kp/Ti, Kd = Kp·Td. Confundirlas arruina cualquier tabla.
| | Rapidez | Sobrepaso | Error final | Ruido |
|-|-|-|-|-|
| Subir P | sube | sube | baja | sube |
| Subir I | sube algo | **sube** | lo elimina | igual |
| Subir D | igual | **baja** | igual | **sube mucho** |

## Diseñar por modelo
**Primer orden + PI.** Planta $\dfrac{K}{\tau s+1}$. Con $T_i=\tau$ el cero cancela el polo y queda un primer orden puro:
$$ K_p=\frac{\tau}{K\lambda},\qquad K_i=\frac{1}{K\lambda} $$ # λ = constante de tiempo deseada en lazo cerrado. Un solo mando de ajuste.
**Con retardo $L$** (regla SIMC de Skogestad):
$$ K_p=\frac{\tau}{K(\lambda+L)},\qquad T_i=\min\{\tau,\ 4(\lambda+L)\},\qquad\lambda\ge L $$ # λ = L da un compromiso bueno entre rapidez y margen.
**Posición de un motor** ($1/Js^2$) con PD: $K_p=J\omega_n^2$, $K_d=2\zeta J\omega_n$. Son un resorte y un amortiguador virtuales.

## Ziegler–Nichols
Sube $K_p$ hasta oscilar: ganancia $K_u$ y periodo $T_u$. PID: $0{,}6K_u$, $T_i=T_u/2$, $T_d=T_u/8$.
!ojo Fue pensado para rechazar perturbaciones con mucha viveza: da ζ ≈ 0,2 y 40–60 % de sobrepaso. Úsalo como punto de partida y reduce a la mitad.

## Lo que falta en los tutoriales
**1. Derivada filtrada y sobre la medida.**
$$ D=-K_d\,\frac{s}{1+T_ds/N}\,y,\qquad N=8\text{–}20 $$ # Derivar la medida, no el error, evita el "golpe" al cambiar la consigna.
**2. Antiwindup.** Si el actuador satura, la integral sigue sumando y luego tarda en vaciarse. Se detiene, o se recalcula: $\dot I=K_ie+\frac{1}{T_t}(u_{sat}-u)$.
**3. Consigna ponderada:** $P=K_p(\beta r-y)$ con β ≈ 0,5–0,7: menos sobrepaso sin perder rechazo.
**4. Paso manual–automático** sin salto: inicializa la integral con la salida actual.

## En código
:::c
float pid(float r, float y) {
  float e = r - y;
  d = a*d - (Kd/(Tf + h))*(y - y1);       // a = Tf/(Tf + h)
  float v = Kp*(b*r - y) + I + d;
  float u = limita(v, umin, umax);
  I += Ki*h*e + (h/Tt)*(u - v);           // integra y descarga
  y1 = y;  return u;
}
:::
Muestreo: 20–40 veces el ancho de banda, a periodo **constante**.

## Cuándo no basta
Retardo mayor que τ (predictor de Smith), resonancias (filtro notch), acoplamiento fuerte (espacio de estados), no linealidad grande (tabla de ganancias).`,
form: [[R`K_p=\dfrac{\tau}{K(\lambda+L)},\ T_i=\min(\tau,4(\lambda+L))`, 'SIMC'], [R`K_p=J\omega_n^2,\ K_d=2\zeta J\omega_n`, 'PD de una inercia'], [R`K_i=K_p/T_i,\ K_d=K_pT_d`, 'Conversión de formas']],
ejemplo: { t: 'Sintonizar un extrusor sin tantear', d: { K: 6, tau: 120, L: 8, Tr: 210, Ta: 25 }, c: ({ K, tau, L, Tr, Ta }) => { const l = L, Kp = tau / (K * (l + L)), Ti = Math.min(tau, 4 * (l + L)); return { l, Kp, Ti, Ki: Kp / Ti, us: (Tr - Ta) / K, u0: Kp * (Tr - Ta), t: ((Tr - Ta) / (K * 40)) , ts: -tau * Math.log(1 - (Tr - Ta) / (K * 40)) + L, wc: 0.5 / L, zn: 1.2 * tau / (K * L) }; }, x: R`
**Ensayo.** Escalón de 10 W en un bloque calefactor: sube 60 °C, empieza a moverse a los {{L}} s y la curva da $\tau={{tau}}$ s. Potencia máxima, 40 W.
**Modelo.** $K=60/10={{K}}$ °C/W, $\tau={{tau}}$ s, $L={{L}}$ s.
**SIMC con $\lambda=L={{l}}$ s.**
$$ K_p=\frac{120}{6(8+8)}={{Kp:2}}\ \text{W/°C},\qquad T_i=\min(120,\,64)={{Ti:0}}\ \text{s} $$
$K_i={{Ki:4}}$.
**¿Satura?** Al encender, el error es 185 °C: $K_pe={{u0:0}}$ W, muy por encima de 40. Trabajará a tope {{ts:0}} s. **Sin antiwindup** la integral acumularía todo ese tiempo y el extrusor se pasaría 20–30 °C.
**Potencia en régimen.** $185/6={{us:1}}$ W: el 77 % del máximo. Con ventilador de capa a tope podría no alcanzar: buena alerta de diseño.
**Comparación.** Ziegler–Nichols (curva de reacción) daría $K_p={{zn:1}}$, el doble y más: oscilaría.
**Interpretación.** Un ensayo de 10 minutos y dos divisiones. Después se afina, pero partiendo de un valor razonado.` },
lab: ['pid', { g: 'vel', r: 55, kp: 1, ki: 1, kd: 0, L: 0, ru: 0, d: 0, aw: true }, ['Mide la respuesta y aplica la fórmula con la λ que tú elijas.', 'En el horno, quita el antiwindup y observa el sobrepaso.', 'Agrega ruido y sube Kd: mira el actuador, no solo la salida.']],
ej: [
{ n: 1, g: (r) => ({ K: r.e(2, 20) / 2, t: r.e(5, 100, 5), l: r.e(2, 20) }), x: d => `Una planta de primer orden tiene $K=${f(d.K, 1)}$ y τ = ${d.t} s. Diseña un PI para que el lazo cerrado tenga constante de tiempo de ${d.l} s. ¿Kp y Ki?`, p: [['p', '$K_p$', ''], ['i', '$K_i$', '']], s: ({ K, t, l }) => ({ p: t / (K * l), i: 1 / (K * l) }), h: ['$T_i=\\tau$.', '$K_p=\\tau/K\\lambda$.'], y: R`$K_p={{p:3}}$, $K_i={{i:4}}$.`, m: [[({ K, t, l }) => ({ p: l / (K * t) }), 'Más rápido (λ menor) exige más ganancia, no menos.']] },
{ n: 2, g: (r) => ({ J: r.e(1, 50), w: r.e(5, 40), z: r.de([0.7, 0.8, 1]) }), x: d => `Una articulación tiene inercia de ${f(d.J / 100)} kg·m² (doble integrador). Se quiere ωₙ = ${d.w} rad/s y ζ = ${f(d.z, 1)}. ¿Kp y Kd? ¿Qué par pide al inicio un escalón de 10°?`, p: [['p', '$K_p$', 'N·m/rad'], ['d2', '$K_d$', 'N·m·s/rad'], ['T', 'Par', 'N·m']], s: ({ J, w, z }) => { const j = J / 100; return { p: j * w * w, d2: 2 * z * j * w, T: (j * w * w * 10 * Math.PI) / 180 }; }, h: ['$K_p=J\\omega_n^2$, $K_d=2\\zeta J\\omega_n$.', 'El escalón en radianes.'], y: R`{{p:2}}, {{d2:3}} y {{T:2}} N·m. Si el motor no los da, satura: baja ωₙ o usa una trayectoria suave.`, m: [[({ J, w }) => ({ T: (J / 100) * w * w * 10 }), 'Los grados no son radianes.']] },
{ n: 3, g: (r) => ({ K: r.e(1, 10) / 2, t: r.e(20, 200, 10), L: r.e(2, 20) }), x: d => `Un proceso tiene $K=${f(d.K, 1)}$, τ = ${d.t} s y retardo de ${d.L} s. Sintoniza con SIMC y λ = L. ¿Kp, Ti y Ki?`, p: [['p', '$K_p$', ''], ['T', '$T_i$', 's'], ['i', '$K_i$', '1/s']], s: ({ K, t, L }) => { const p = t / (K * 2 * L), T = Math.min(t, 8 * L); return { p, T, i: p / T }; }, h: ['$K_p=\\tau/[K(\\lambda+L)]$.', '$T_i=\\min(\\tau,4(\\lambda+L))$.'], y: R`$K_p={{p:3}}$, $T_i={{T:0}}$ s, $K_i={{i:4}}$.`, m: [[({ K, t, L }) => ({ i: (t / (K * 2 * L)) * Math.min(t, 8 * L) }), '$K_i=K_p/T_i$, no el producto.']] },
],
falla: { t: 'un dron que se dispara al soltarlo', x: 'Un dron armado en el suelo, con los motores al mínimo, espera un minuto a que el piloto despegue. Al subir el acelerador se voltea bruscamente hacia un lado.', q: '¿Qué ocurrió?', l: ['Hélices al revés', 'La integral acumuló un minuto de error que no podía corregir en el suelo', 'Batería baja', 'Viento'], ok: 1, si: 'En tierra se congela y se reinicia la integral hasta que el empuje sea suficiente.', no: ['Se voltearía siempre, aun sin esperar.', '', 'No produce un giro brusco.', 'No depende de la espera.'] },
preg: [
{ q: 'La derivada se calcula sobre la medida y no sobre el error para…', o: ['ahorrar cálculo', 'evitar un pico al cambiar la consigna', 'eliminar el ruido', 'quitar el error'], ok: 1, si: 'La consigna salta; la medida, no.', no: 'Deriva un escalón.' },
{ q: 'Una celda en régimen oscila lentamente alrededor del valor. Sospecharías de…', o: ['demasiada I o fricción seca con I', 'poca P', 'poco D', 'mal color'], ok: 0, si: 'Integral y fricción de Coulomb producen un ciclo límite (*hunting*).', no: '¿Qué término sigue empujando mientras hay un error pequeño?' },
{ q: 'Con SIMC, si aumenta el retardo L…', o: ['Kp sube', 'Kp baja', 'no cambia', 'se quita la I'], ok: 1, si: 'Más retardo, menos ganancia permitida.', no: 'Mira el denominador.' },
],
explica: { q: 'Explica las tres acciones estacionando un auto, y qué es el "windup".', claves: ['P: proporcional a lo que falta.', 'D: frena según lo rápido que te acercas.', 'I: suma empuje mientras siga faltando algo.', 'Windup: si las ruedas están trabadas, sigues acumulando pedal; al soltarse, sales disparado.'] },
uso: R`
- **Más del 90 %** de los lazos industriales.
- **Servos, drones, impresoras.**
- **PLC:** el bloque PID con todas estas protecciones.
- **Autosintonía** por relé: provoca un ciclo límite y mide Ku y Tu.`,
ref: [['astrompid', 'Diseño, sintonía, filtrado y antiwindup'], ['skogestad', 'Reglas de sintonía y límites'], ['ogata', 'Controladores PID']],
};
