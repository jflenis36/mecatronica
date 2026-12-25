import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
En el libro viste el motor por fuera: gira más con más voltaje, jala más con más corriente. Ahora lo abrimos con dos ecuaciones, una eléctrica y una mecánica, unidas por **un solo número**. Con ellas predices todo: arranque, calor, eficiencia, tiempo de respuesta. Sin adivinar y sin catálogo mágico.`,
teoria: R`
## Dos ecuaciones y un puente
$$ V=Ri+L\frac{di}{dt}+K\omega,\qquad J\frac{d\omega}{dt}=Ki-b\,\omega-T_L $$ # K en V·s/rad es igual a K en N·m/A: es la misma constante, por conservación de energía.
La **fuerza contraelectromotriz** $K\omega$ es el motor actuando como generador: crece con la velocidad y ahoga la corriente. Por eso el motor vacío casi no consume.

## Régimen permanente: una recta
$$ \omega=\frac{V}{K}-\frac{R}{K^2}\,T $$ # Corta los ejes en ω₀ = V/K (vacío) y T_s = KV/R (bloqueado).
$\dfrac{R}{K^2}$ es la **pendiente**: pequeña significa motor "duro", que apenas pierde velocidad con la carga. $K_m=K/\sqrt R$ es la constante de motor: par por raíz de vatio perdido; la mejor cifra para comparar motores.

## Potencia y eficiencia
$$ P_{max}=\frac{\omega_0T_s}{4}\quad\text{en }T=\frac{T_s}2 $$ # Ahí la eficiencia es menor del 50 %: no se trabaja en ese punto.
$$ \eta_{max}=\left(1-\sqrt{\frac{I_0}{I_s}}\right)^2 $$ # I₀ = corriente en vacío. Se alcanza cerca de T_s/7.
**Límite térmico:** lo que manda en servicio continuo es $I^2R$. Par continuo ≈ 10–25 % del de bloqueo.
$$ T_{bob}=T_a+I^2R(T)\,R_{th},\qquad R(T)=R_{25}[1+0{,}0039(T-25)] $$ # El cobre caliente resiste más y se calienta más: se itera.

## Dinámica
Función de transferencia, con $b\approx0$:
$$ \frac{\Omega(s)}{V(s)}=\frac{1/K}{\tau_e\tau_ms^2+\tau_ms+1},\qquad\tau_e=\frac LR,\ \ \tau_m=\frac{RJ}{K^2} $$ # τe ~ 1 ms, τm ~ 10–50 ms. Si τm > 10 τe, basta un primer orden.
Con reducción $i$, la inercia vista por el motor es $J=J_m+J_L/i^2$.

## Medir sus constantes en una tarde
|$R$|óhmetro no: bloquea el eje, aplica poca corriente y promedia varias posiciones|
|$K$|gíralo con taladro y mide $V/\omega$; o en vacío, $(V-RI_0)/\omega$|
|Fricción|$T_f=KI_0$|
|$L$|escalón con el eje bloqueado: τe = tiempo al 63 %|
|$J$|escalón de voltaje: τm = tiempo al 63 % de la velocidad|

## Escobillas
Conmutan mecánicamente: baratas, ruidosas, chispean y se gastan (1000–5000 h). Los de **rotor sin núcleo** (coreless) tienen poquísima inercia e inductancia: rapidísimos, y necesitan PWM de más de 50 kHz.
## Mandarlo con PWM
El puente aplica $V\cdot D$ en promedio, pero la corriente la decide el motor. Si trabajas con signo, un puente en modo de corriente controla directamente el **par**: es lo que necesitan los robots que tocan cosas. El rizado de corriente $VD(1-D)/(Lf)$ calienta sin ayudar: súbele la frecuencia hasta que sea menor del 10–20 %.
!uso Frenar es fácil: poner en corto los bornes. $T=K^2\omega/R$: fuerte rápido, nulo parado.`,
form: [[R`\omega=V/K-RT/K^2`, 'Recta de operación'], [R`T_s=KV/R`, 'Par de bloqueo'], [R`\tau_m=RJ/K^2`, 'Constante mecánica'], [R`P_{max}=\omega_0T_s/4`, 'Potencia máxima']],
ejemplo: { t: 'Radiografía de un motor de 12 V', d: { V: 12, R: 1.5, K: 0.025, I0: 0.25, J: 60, T: 30, Rth: 15 }, c: ({ V, R, K, I0, J, T, Rth }) => { const w0 = (V - R * I0) / K, Is = V / R, Ts = K * Is, Tf = K * I0, I = (T / 1000 + Tf) / K, w = (V - R * I) / K, Pm = (T / 1000) * w, Pe = V * I, th = I * I * R * Rth; const im = Math.sqrt(75 / (Rth * R * (1 + 0.0039 * 75))); return { w0, n0: (w0 * 30) / Math.PI, Is, Ts, Tf: Tf * 1000, I, w, n: (w * 30) / Math.PI, Pm, Pe, ef: (100 * Pm) / Pe, em: 100 * (1 - Math.sqrt(I0 / Is)) ** 2, tm: (R * J * 1e-7) / (K * K) * 1000, th, im, Tc: K * im * 1000 - Tf * 1000, p: (100 * (K * im - Tf)) / Ts }; }, x: R`
**Datos.** {{V}} V, $R={{R}}$ Ω, $K={{K}}$ (SI), $I_0={{I0}}$ A, $J={{J}}$ g·cm², $R_{th}={{Rth}}$ °C/W. Carga: {{T}} mN·m.
**Vacío.** $\omega_0=(12-1{,}5\times0{,}25)/0{,}025={{w0:0}}$ rad/s = {{n0:0}} rpm.
**Bloqueo.** {{Is:0}} A y {{Ts:2}} N·m.
**Con la carga.** Fricción interna $KI_0={{Tf:2}}$ mN·m.
$$ I=\frac{T+T_f}{K}={{I:2}}\ \text{A},\qquad\omega=\frac{V-RI}{K}={{w:0}}\ \text{rad/s}\ ({{n:0}}\ \text{rpm}) $$
**Eficiencia.** {{Pm:1}} W mecánicos entre {{Pe:1}} W eléctricos = {{ef:0}} %. La máxima posible es {{em:0}} %.
**Rapidez.** $\tau_m=RJ/K^2={{tm:1}}$ ms.
**Calor.** Con esa carga sube {{th:0}} °C. Admitiendo 75 °C de aumento (con la resistencia en caliente), la corriente continua máxima es {{im:2}} A: **{{Tc:0}} mN·m, el {{p:0}} % del par de bloqueo**.
**Interpretación.** El vendedor anuncia "0,2 N·m". El motor puede dar 0,2 N·m… durante unos segundos. Para trabajar todo el día, cuenta con la quinta parte.` },
lab: ['motordc', { V: 12, R: 1.5, L: 0.8, K: 0.025, J: 100, TL: 0.03, T0: 0.006, sat: 0 }, ['Aplica la carga del ejemplo y compara corriente y velocidad.', 'Sube la carga hasta que se detenga: ese es el par de bloqueo.', 'Duplica la inercia: ¿qué cambia, la velocidad final o el tiempo?']],
ej: [
{ n: 1, g: (r) => ({ V: r.de([6, 12, 24]), R: r.e(5, 40) / 10, K: r.e(10, 60, 2) }), x: d => `Un motor de ${d.V} V tiene $R=${f(d.R, 1)}$ Ω y $K=${d.K}$ mN·m/A. Despreciando la fricción, ¿cuál es su velocidad en vacío y su par de bloqueo?`, p: [['n', 'Vacío', 'rpm'], ['T', 'Bloqueo', 'mN·m']], s: ({ V, R, K }) => ({ n: (V / (K / 1000)) * (30 / Math.PI), T: (K * V) / R }), h: ['$\\omega_0=V/K$ con K en V·s/rad.', '$T_s=KV/R$.'], y: R`{{n:0}} rpm y {{T:0}} mN·m.`, m: [[({ V, K }) => ({ n: V / (K / 1000) }), 'Eso son rad/s: pasa a rpm.']] },
{ n: 2, g: (r) => ({ V: r.de([12, 24]), R: r.e(5, 20) / 10, K: r.e(20, 60, 5), t: r.e(10, 45, 5) }), x: d => `Con $V=${d.V}$ V, $R=${f(d.R, 1)}$ Ω y $K=${d.K}$ mN·m/A, el motor mueve una carga igual al ${d.t} % de su par de bloqueo. ¿Qué corriente toma, a qué velocidad gira y con qué eficiencia (sin fricción)?`, p: [['I', '$I$', 'A'], ['n', 'Velocidad', 'rpm'], ['e', 'Eficiencia', '%']], s: ({ V, R, K, t }) => ({ I: (V / R) * (t / 100), n: ((V * (1 - t / 100)) / (K / 1000)) * (30 / Math.PI), e: 100 - t }), h: ['En una recta, si T = x·T_s entonces ω = (1−x)·ω₀.', '$\\eta=T\\omega/VI$.'], y: R`{{I:2}} A, {{n:0}} rpm y {{e:0}} %. Sin fricción, η = 1 − T/T_s.`, m: [[({ t }) => ({ e: t }), 'Al revés: a mayor carga, menor eficiencia.']] },
{ n: 3, g: (r) => ({ R: r.e(5, 30) / 10, K: r.e(15, 60, 5), Jm: r.e(20, 200, 10), JL: r.e(5, 80, 5), i: r.de([5, 10, 20, 30]) }), x: d => `$R=${f(d.R, 1)}$ Ω, $K=${d.K}$ mN·m/A, $J_m=${d.Jm}$ g·cm². Mueve con reducción ${d.i}:1 una carga de ${d.JL} kg·cm². ¿Qué inercia ve el motor y cuál es su constante de tiempo mecánica?`, p: [['J', 'Inercia', 'g·cm²'], ['t', '$\\tau_m$', 'ms']], s: ({ R, K, Jm, JL, i }) => { const J = Jm + (JL * 1000) / (i * i); return { J, t: ((R * J * 1e-7) / (K / 1000) ** 2) * 1000 }; }, h: ['$J=J_m+J_L/i^2$. Cuida kg y g.', '1 g·cm² = 10⁻⁷ kg·m².'], y: R`{{J:0}} g·cm² y {{t:1}} ms.`, m: [[({ Jm, JL, i }) => ({ J: Jm + (JL * 1000) / i }), 'La inercia se divide entre $i^2$.']] },
],
falla: { t: 'un motor que quema drivers', x: 'Un motor de 12 V consume 2 A en trabajo normal. El driver soporta 5 A. Al invertir el giro de golpe a plena velocidad, el driver se quema.', q: '¿Qué corriente circuló?', l: ['2 A', 'Unas dos veces la de bloqueo: el voltaje aplicado se suma a la contraelectromotriz', '5 A', 'Cero'], ok: 1, si: '$I=(V+K\\omega)/R\\approx2V/R$. Con R = 1,5 Ω son 16 A. Se limita la corriente o se usa rampa.', no: ['Solo en régimen.', '', 'Se habría salvado.', 'Al contrario.'] },
preg: [
{ q: 'Un motor en vacío consume poca corriente porque…', o: ['tiene mucha resistencia', 'su contraelectromotriz casi iguala a la fuente', 'está frío', 'no hay campo'], ok: 1, si: 'Queda casi nada de voltaje para empujar corriente.', no: 'Usa $I=(V-K\\omega)/R$.' },
{ q: 'Para tener más par **continuo** del mismo tamaño necesitas…', o: ['más voltaje', 'evacuar mejor el calor o un K_m mayor', 'más velocidad', 'un cable más largo'], ok: 1, si: 'El límite es la temperatura.', no: '¿Qué lo limita: la fuente o el calor?' },
{ q: 'Duplicar el voltaje…', o: ['duplica velocidad en vacío y par de bloqueo', 'solo la velocidad', 'solo el par', 'nada'], ok: 0, si: 'La recta se desplaza paralela. El calor de bloqueo se cuadruplica.', no: 'Mira las dos intersecciones.' },
],
explica: { q: 'Explica por qué un motor atascado se quema aunque reciba el voltaje correcto.', claves: ['Al girar, el motor genera un voltaje que se opone.', 'Eso limita la corriente.', 'Quieto, no genera nada y la corriente es máxima.', 'Toda esa energía se vuelve calor y además no mueve su ventilador.'] },
uso: R`
- **Robots educativos** y ruedas.
- **Elevavidrios y herramientas.**
- **Coreless:** prótesis y equipos médicos.
- **Identificar** un motor sin hoja de datos.`,
ref: [['hughes', 'Motores de corriente continua'], ['krause', 'Modelo dinámico de la máquina DC'], ['norton', 'Curvas de par y velocidad']],
};
