import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Bajo el agua no hay GPS, no hay WiFi, casi no hay luz, y cada diez metros el agua aprieta una atmósfera más. Un hilo de agua que entre a cien metros de hondo sale como una sierra.

Es más fácil hablar con un robot en Marte que con uno a mil metros bajo tu barco.`,
teoria: R`
## Flotar
$$ F_{net}=(\rho V-m)\,g $$ # Neutro: masa igual a la del agua desplazada. Conviene ligeramente positivo (0,5–1 %): si se queda sin batería, sube solo.
**Centro de flotación arriba, centro de masa abajo.** Si se separan $h$, hay un par que endereza:
$$ M=mg\,h\sin\phi $$ # Estabilidad pasiva: por eso la espuma va arriba y las baterías abajo.
La densidad cambia con sal y temperatura (1025 kg/m³ en el mar, 1000 en río) y el casco se comprime: lo que era neutro en la piscina no lo es en el mar.

## Presión
$$ p=\rho g z\approx1\ \text{bar cada }10\ \text{m} $$
Cilindro de pared delgada:
$$ \sigma=\frac{pD}{2t},\qquad p_{cr}\approx\frac{2E}{1-\nu^2}\left(\frac tD\right)^3 $$ # La segunda, pandeo de un tubo largo sin anillos: casi siempre colapsa antes de romper. t va al cubo.
Sellos: juntas tóricas en ranuras con el ajuste correcto, lisas, con grasa fina. Prueba **vacía** en cámara o con cuerda antes de montar la electrónica. Detector de fugas siempre.

## Moverse en algo mil veces más denso
$$ (m+m_a)\dot v+\tfrac12\rho C_dA\,v\lvert v\rvert=F $$ # m_a: masa añadida, el agua que hay que acelerar contigo. Para una esfera, la mitad del agua desplazada; para un cajón, puede superar su propia masa.
En forma completa (Fossen): $M\dot\nu+C(\nu)\nu+D(\nu)\nu+g(\eta)=\tau$.
La potencia crece con el **cubo** de la velocidad: ir al doble cuesta ocho veces más.
**Umbilical:** su arrastre suele superar al del robot. A 100 m con corriente, manda el cable.

## Saber dónde estás
| Sensor | Da | Error típico |
|-|-|-|
| **Presión** | profundidad | 0,1 % o mejor |
| **DVL** (Doppler) | velocidad respecto al fondo | 0,2–1 % de lo recorrido |
| **IMU** | orientación | deriva |
| **USBL / LBL** (acústico) | posición | 0,1–1 % de la distancia |
| **Sonar** | obstáculos, mapas | sin color, con ecos |
| **Cámara** | detalle | 1–10 m de visión |
Se fusionan con un [filtro de Kalman](#/leccion/est-kalman).

## Hablar
La radio muere en decímetros. Queda el **sonido**: 1500 m/s, de cientos a miles de bits por segundo, y segundos de retardo. Por eso un vehículo sin cable debe ser **autónomo** de verdad.

## Tipos
**ROV:** con cable, lo pilota alguien. **AUV:** sin cable, misión programada. **Planeador:** cambia su flotabilidad y avanza en zigzag durante meses. **Híbridos.**

## Corrosión
Metales distintos + sal = pila. Ánodo de sacrificio, titanio, aluminio anodizado, plástico.

## Ruta para seguir
Fossen → simular un ROV de 6 grados de libertad → un ROV pequeño de PVC para piscina → control de profundidad y rumbo → navegación con visión y marcadores.`,
form: [[R`F=(\rho V-m)g`, 'Flotabilidad neta'], [R`\sigma=\frac{pD}{2t}`, 'Esfuerzo circunferencial'], [R`p_{cr}\approx\frac{2E}{1-\nu^2}(t/D)^3`, 'Colapso por pandeo'], [R`P=\tfrac12\rho C_dA v^3`, 'Potencia de arrastre'], [R`t=\frac{2d}{c}`, 'Ida y vuelta acústica']],
ejemplo: { t: 'Un ROV para 60 metros', d: { m: 11.4, V: 11.2, z: 60, D: 114, t: 6, E: 2.9, nu: 0.4, Cd: 1, A: 0.08, v: 0.5, L: 80, dc: 8, vc: 0.4, F: 50, h: 0.04 }, c: ({ m, V, z, D, t, E, nu, Cd, A, v, L, dc, vc, F, h }) => { const n = (1.025 * V - m) * 9.81, ns = (1 * V - m) * 9.81, p = (1025 * 9.81 * z) / 1e6, s = (p * D) / (2 * t), pc = ((2 * E * 1000) / (1 - nu * nu)) * (t / D) ** 3, d = 0.5 * 1025 * Cd * A * v * v, c = 0.5 * 1025 * 1.2 * (dc / 1000) * L * vc * vc; return { n, ns, p, b: 10 * p, s, pc, fs: pc / p, t3: 3, pc3: pc * (3 / t) ** 3, d, P: d * v, P2: d * v * 8, c, vm: Math.sqrt(F / (0.5 * 1025 * Cd * A)), M: m * 9.81 * h * Math.sin(Math.PI / 6) }; }, x: R`
**Flotación.** {{m}} kg, {{V}} L. En el mar: $(1{,}025\times11{,}2-11{,}4)\,9{,}81={{n:2}}$ N: casi neutro, ligeramente positivo. ✓ **En agua dulce:** {{ns:2}} N: **se hunde**. Hay que relastrar en cada lugar.
**Presión a {{z}} m:** {{p:2}} MPa ({{b:0}} bar).
**Tubo de acrílico** de {{D}} mm, pared {{t}} mm:
- Esfuerzo: {{s:1}} MPa. El acrílico aguanta unos 60: sobra.
- **Pandeo:** $p_{cr}=\dfrac{2\cdot2900}{0{,}84}\left(\dfrac{6}{114}\right)^3={{pc:2}}$ MPa. Seguridad {{fs:1}}. Justo: con las tapas cerca o un anillo interior, mejora mucho.
- Con pared de 3 mm: {{pc3:2}} MPa. **Colapsa antes de los 13 m**, aunque el esfuerzo pareciera cómodo.
**Moverse a {{v}} m/s:** {{d:1}} N, {{P:0}} W de arrastre. A 1 m/s, {{P2:0}} W.
**El cable:** {{L}} m de {{dc}} mm con corriente de {{vc}} m/s de lado: **{{c:0}} N**. Los propulsores dan {{F}} N. **El cable le gana al robot**: por eso existen umbilicales de 4 mm y se baja con un lastre cerca del fondo.
**Estabilidad.** Flotación {{h}} m por encima de la masa: a 30° de inclinación, {{M:2}} N·m que enderezan sin gastar batería.
**Interpretación.** Las dos sorpresas: no se rompe, se **aplasta**; y no lucha contra el agua, sino contra su propio cable.` },
lab: ['rov', { zr: 20, m: 20, V: 19.8, be: 0.5, F: 60, kp: 30, ki: 1.5, kd: 45, ol: 0, ru: 1, ap: false }, ['Quita el integral: ¿qué error deja la flotabilidad?', 'Apaga los empujadores: ¿sube o se hunde?', 'Agrega oleaje y mira el esfuerzo del control.']],
ej: [
{ n: 1, g: (r) => ({ z: r.e(5, 300, 5), m: r.e(50, 300) / 10, e: r.e(-4, 6) / 10 }), x: d => `Un vehículo de ${f(d.m, 1)} kg desplaza ${f(d.m + d.e, 1)} L. En agua de mar (1,025 kg/L), ¿qué fuerza neta tiene (positiva si sube)? ¿Qué presión manométrica soporta a ${d.z} m, en bar?`, p: [['F', 'Neta', 'N'], ['p', 'Presión', 'bar']], piso: { F: 0.06 }, s: ({ z, m, e }) => ({ F: (1.025 * (m + e) - m) * 9.81, p: (1025 * 9.81 * z) / 1e5 }), h: ['Empuje menos peso.'], y: R`{{F:2}} N; {{p:2}} bar.`, m: [[({ e, m }) => ({ F: e * 9.81 }), 'El agua de mar pesa 1,025 kg por litro, no 1.']] },
{ n: 2, g: (r) => ({ D: r.e(60, 200, 5), t: r.e(2, 10), z: r.e(10, 200, 10), k: r.de([[69, 0.33, 'aluminio'], [2.9, 0.4, 'acrílico'], [200, 0.3, 'acero']]) }), x: d => `Tubo largo de ${d.k[2]} (E = ${f(d.k[0], 1)} GPa, ν = ${f(d.k[1], 2)}), diámetro ${d.D} mm, pared ${d.t} mm, a ${d.z} m. ¿Esfuerzo circunferencial? ¿Presión crítica de pandeo? ¿Colapsa? (ρ = 1025)`, p: [['s', 'Esfuerzo', 'MPa'], ['c', 'Crítica', 'MPa'], ['q', '¿Colapsa?', '', [['s', 'Sí'], ['n', 'No']]]], piso: { c: 0.0005 }, s: ({ D, t, z, k }) => { const p = (1025 * 9.81 * z) / 1e6, c = ((2000 * k[0]) / (1 - k[1] ** 2)) * (t / D) ** 3; return { s: (p * D) / (2 * t), c, q: p >= c ? 's' : 'n' }; }, h: ['$\\sigma=pD/2t$.', '$p_{cr}=\\frac{2E}{1-\\nu^2}(t/D)^3$.'], y: R`{{s:2}} MPa; crítica {{c:3}} MPa. (En la práctica, exige al menos 2–3 de seguridad: ningún tubo es perfectamente redondo.)`, m: [[({ D, t, z }) => ({ s: (((1025 * 9.81 * z) / 1e6) * D) / t }), 'La fuerza la reparten **dos** paredes.']] },
{ n: 3, g: (r) => ({ A: r.e(3, 30) / 100, v: r.e(2, 15) / 10, C: r.e(6, 14) / 10, d: r.e(50, 1500, 50), n: r.e(2, 30), b: r.de([200, 500, 1000, 5000]) }), x: d => `a) Área frontal ${f(d.A, 2)} m², Cd = ${f(d.C, 1)}, a ${f(d.v, 1)} m/s en el mar: ¿arrastre? ¿Potencia hidrodinámica? b) Una consulta acústica a ${d.d} m (1500 m/s) devuelve ${d.n} bytes a ${d.b} b/s. ¿Cuánto tarda, ida y vuelta más transmisión?`, p: [['F', 'Arrastre', 'N'], ['P', 'Potencia', 'W'], ['t', 'Respuesta', 's']], s: ({ A, v, C, d, n, b }) => { const F = 0.5 * 1025 * C * A * v * v; return { F, P: F * v, t: (2 * d) / 1500 + (8 * n) / b }; }, h: ['$P=Fv$.', 'Suma $2d/c$ y $8n/b$.'], y: R`{{F:1}} N; {{P:1}} W; {{t:3}} s.`, m: [[({ d, n, b }) => ({ t: d / 1500 + (8 * n) / b }), 'La pregunta va y la respuesta vuelve: dos recorridos.']] },
],
falla: { t: 'un ROV que funcionó en la piscina y no en el lago', x: 'Mantenía la profundidad perfecta a 2 m. A 25 m empieza a hundirse cada vez más rápido y el control no puede.', q: '¿Qué pasó?', l: ['El sensor falló', 'La espuma se comprimió con la presión: perdió flotación, y cuanto más hondo, más pierde', 'La batería', 'Hay corriente'], ok: 1, si: 'Es una inestabilidad: más profundo → menos volumen → más peso aparente. Se usa espuma sintáctica o rígida, nominal para la profundidad.', no: ['Leería mal, pero no lo hundiría así.', '', 'Afectaría a todas las profundidades.', 'Empuja de lado, sobre todo.'] },
preg: [
{ q: 'Un tubo de pared delgada bajo presión externa suele fallar por…', o: ['tracción', 'pandeo: colapsa', 'corte', 'fatiga'], ok: 1, si: 'Y la pared va al cubo.', no: '¿Está tirando o apretando?' },
{ q: 'Conviene que el centro de flotación esté…', o: ['debajo del de masa', 'encima del de masa', 'en el mismo punto', 'atrás'], ok: 1, si: 'Se endereza solo.', no: 'Piensa en un corcho con un plomo.' },
{ q: 'La masa añadida es…', o: ['el lastre', 'el efecto del agua que hay que acelerar junto al robot', 'la del cable', 'un error'], ok: 1, si: 'Por eso responde como si pesara más.', no: '¿Qué más se mueve cuando él se mueve?' },
],
explica: { q: 'Explica por qué un robot submarino necesita decidir solo, y qué le aplasta el casco.', claves: ['La radio no atraviesa el agua.', 'El sonido llega tarde y lleva poca información.', 'Cada diez metros aprieta una atmósfera más.', 'El tubo se dobla hacia adentro antes de romperse.'] },
uso: R`
- **Inspección** de presas, puertos y plataformas.
- **Oceanografía y arqueología.**
- **Cables y tuberías.**
- **Acuicultura.**`,
ref: [['fossen', 'Hidrodinámica, masa añadida, control de vehículos'], ['handbook', 'Robótica submarina'], ['white', 'Arrastre y flotación']],
};
