import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
El aire comprimido es un resorte que viaja por mangueras. Es limpio, barato y rápido, y si una persona queda en medio, cede. Pero ese mismo resorte es su defecto: pedirle que se detenga exactamente a mitad de camino es como empujar un carrito con una banda elástica.`,
teoria: R`
## Del compresor al cilindro
Compresor → tanque → secador → **unidad FRL** (filtro, regulador, lubricador) → válvula → regulador de caudal → cilindro. Casi todos los problemas reales son agua, fugas o mangueras delgadas.

## Fuerza
$$ F_{avance}=p\,\frac{\pi D^2}4\,\eta,\qquad F_{retroceso}=p\,\frac{\pi(D^2-d^2)}4\,\eta $$ # p manométrica; η ≈ 0,85–0,9 por los sellos. Al volver, el vástago le quita área.
!uso A 6 bar, con D en mm: $F\approx0{,}47D^2$ newtons sin pérdidas. Un ⌀25 empuja 295 N; un ⌀50, 1178 N.
Dimensiona al 50–70 % de esa fuerza si quieres velocidad: el cilindro necesita presión de sobra para acelerar.

## Consumo de aire
El aire se cuenta en litros **a presión atmosférica**:
$$ Q=\frac{\pi(2D^2-d^2)}4\,S\,n\,\frac{p+1}{1} $$ # Ida y vuelta, S la carrera y n ciclos por minuto, con p en bar.
Es la energía más cara de la fábrica: comprimir, enfriar y perder por fugas deja un rendimiento total de 10–20 %. Un agujero de 1 mm a 6 bar pierde cerca de 70 litros por minuto, día y noche.

## Velocidad
Se regula estrangulando el aire **que sale** (meter-out). Así el émbolo queda entre dos colchones y se mueve suave. Estrangular la entrada lo hace avanzar a saltos.
El caudal de una válvula se da con $C$ o $K_v$. Cuando la presión de salida cae por debajo de ~0,5 de la de entrada (absolutas), el flujo es **sónico**: ya no aumenta por mucho que bajes la presión de abajo.
Al final de carrera hay que disipar $\frac12mv^2$: amortiguación regulable o amortiguador externo.

## Válvulas
Se nombran vías/posiciones. La **5/2** mueve un cilindro de doble efecto: una vía de presión, dos a las cámaras y dos escapes. Monoestable vuelve con resorte; **biestable** recuerda su posición sin corriente.
!ojo En un corte de energía, ¿qué hará el cilindro? Una pinza con monoestable mal elegida **suelta la pieza**. En una 5/3 de centro cerrado se queda donde está, pero con aire atrapado: antes de meter la mano, descarga la presión.

## El aire como resorte
La rigidez neumática en medio recorrido es
$$ k\approx\frac{4\gamma\,p\,A}{S} $$ # Dos cámaras de volumen AS/2 cada una, compresión adiabática (γ = 1,4), p absoluta.
Un ⌀32 de 200 mm a 7 bar absolutos da unos 16 N/mm: cien veces más blando que un husillo. Por eso posicionar en neumática exige servoválvula, modelo y control. Para "adelante o atrás", en cambio, nada es más simple.

## Vacío
$$ F=\Delta p\,A\,/\,n $$ # Δp ≤ 0,9 bar en la práctica. n = 2 en horizontal, 4 con carga vertical y aceleración.
Un **eyector** Venturi hace vacío con aire comprimido, sin partes móviles.`,
form: [[R`F=p\pi D^2/4`, 'Fuerza de avance'], [R`Q=A\,S\,n\,(p+1)`, 'Aire libre por carrera'], [R`k\approx4\gamma pA/S`, 'Rigidez del aire'], [R`F_{vac}=\Delta p\,A/n`, 'Ventosa']],
ejemplo: { t: 'Un cilindro para empujar cajas fuera de una banda', d: { m: 8, S: 200, t: 0.4, mu: 0.4, p: 6, D: 25, d: 10, n: 20 }, c: ({ m, S, t, mu, p, D, d, n }) => { const v = (S / 1000 / t) * 1.4, a = (v * v) / (2 * 0.04), Fr = mu * m * 9.81, F = Fr + m * a, A = (Math.PI * D * D) / 4, Fc = p * 0.1 * A * 0.88, Ve = (Math.PI * D * D) / 4 * S, Vr = (Math.PI * (D * D - d * d)) / 4 * S, Q = ((Ve + Vr) / 1e6) * (p + 1) * n; return { v, a, Fr, F, Fc, u: (100 * F) / Fc, Dm: Math.sqrt((4 * F) / (Math.PI * p * 0.1 * 0.88 * 0.6)), Q, E: 0.5 * m * v * v, c: (Q * 60 * 8) / 1000 }; }, x: R`
**Datos.** Cajas de {{m}} kg, carrera {{S}} mm en {{t}} s, $\mu={{mu}}$, red de {{p}} bar, {{n}} ciclos por minuto.
**Incógnitas.** Diámetro del cilindro y consumo de aire.

**Movimiento.** La velocidad media es $S/t$; la máxima, cerca de 1,4 veces: {{v:2}} m/s. Alcanzándola en los primeros 40 mm: $a=v^2/2s={{a:1}}$ m/s².
**Fuerza.** Fricción {{Fr:0}} N más $ma$: {{F:0}} N.
**Cilindro.** Usando solo el 60 % de la fuerza disponible para que sea rápido: $D\ge{{Dm:0}}$ mm. Se elige ⌀{{D}}: da {{Fc:0}} N y trabaja al {{u:0}} %.
**Amortiguación.** Al final llegan {{E:1}} J: necesita amortiguación neumática.
**Consumo.** Ida y vuelta a {{p}} bar: {{Q:0}} litros por minuto de aire libre, unos {{c:0}} m³ por turno de 8 horas.
**Interpretación.** El consumo depende del volumen barrido, no de la carga: un cilindro sobredimensionado gasta de más en cada golpe. Bajar la presión de retorno, donde no hay carga, ahorra casi un tercio.` },
lab: ['cilindro', { f: 'aire', P: 6, D: 32, d: 12, F: 250, m: 20, Q: 120, sal: true }, ['Compara la fuerza de avance con la de retroceso.', 'Regula el caudal de salida y luego el de entrada: mira la suavidad del movimiento.', 'Cambia el fluido a aceite con los mismos datos. ¿Qué pasa con la elasticidad?']],
ej: [
{ n: 1, g: (r) => ({ D: r.de([[16, 6], [20, 8], [25, 10], [32, 12], [40, 16], [50, 20], [63, 20]]), p: r.e(4, 8) }), x: d => `Un cilindro ⌀${d.D[0]}/${d.D[1]} mm trabaja a ${d.p} bar con eficiencia de 88 %. ¿Con qué fuerza sale y con cuál entra?`, p: [['a', 'Avance', 'N'], ['b', 'Retroceso', 'N']], s: ({ D, p }) => ({ a: 0.1 * p * (Math.PI / 4) * D[0] ** 2 * 0.88, b: 0.1 * p * (Math.PI / 4) * (D[0] ** 2 - D[1] ** 2) * 0.88 }), h: ['1 bar = 0,1 N/mm².', 'Al entrar, resta el área del vástago.'], y: R`{{a:0}} N y {{b:0}} N.`, m: [[({ D, p }) => ({ b: 0.1 * p * (Math.PI / 4) * (D[0] - D[1]) ** 2 * 0.88 }), 'Se restan los cuadrados de los diámetros.']] },
{ n: 2, g: (r) => ({ D: r.de([[20, 8], [25, 10], [32, 12], [40, 16]]), S: r.e(50, 300, 50), p: r.e(5, 7), n: r.e(5, 40, 5) }), x: d => `Un cilindro ⌀${d.D[0]}/${d.D[1]} con ${d.S} mm de carrera hace ${d.n} ciclos completos por minuto a ${d.p} bar. ¿Cuántos litros de aire libre gasta por minuto?`, p: [['Q', '$Q$', 'L/min']], s: ({ D, S, p, n }) => ({ Q: (((Math.PI / 4) * (2 * D[0] ** 2 - D[1] ** 2) * S) / 1e6) * (p + 1) * n }), h: ['Suma los dos volúmenes.', 'Pasa a aire libre multiplicando por la presión absoluta en bar.'], y: R`$Q=\frac\pi4(2D^2-d^2)\,S\,n\,(p+1)={{Q:1}}$ L/min.`, m: [[(d, s) => ({ Q: (s.Q * d.p) / (d.p + 1) }), 'Usa la presión absoluta: $p+1$.']] },
{ n: 3, g: (r) => ({ m: r.e(1, 15), a: r.e(2, 10), n: r.e(2, 4), k: r.e(1, 4), v: r.e(0.5, 0.8, 0.1) }), x: d => `Un robot levanta una lámina de ${d.m} kg con ${d.k} ventosas horizontales, acelerando hacia arriba a ${d.a} m/s². El vacío es de ${f(d.v)} bar y se usa un factor ${d.n}. ¿Qué diámetro mínimo necesita cada ventosa?`, p: [['D', 'Diámetro', 'mm']], s: ({ m, a, n, k, v }) => { const F = m * (9.81 + a) * n; return { D: Math.sqrt((4 * F) / (k * Math.PI * v * 0.1)), F }; }, h: ['$F=m(g+a)\\,n$ repartida entre las ventosas.', '1 bar = 0,1 N/mm².'], y: R`$F={{F:0}}$ N en total. $D=\sqrt{\frac{4F}{k\pi\Delta p}}={{D:1}}$ mm.`, m: [[({ m, n, k, v }) => ({ D: Math.sqrt((4 * m * 9.81 * n) / (k * Math.PI * v * 0.1)) }), 'Falta la aceleración del robot.']] },
],
falla: { t: 'un cilindro que arranca de golpe', x: 'Un cilindro con regulador de caudal en la **entrada** de aire empuja una carga con fricción. Se queda quieto un momento, sale disparado, frena y vuelve a saltar.', q: '¿Qué cambiarías?', l: ['Más presión', 'Pasar la regulación al escape, para que haya contrapresión', 'Un cilindro más chico', 'Quitar el regulador'], ok: 1, si: 'Es adherencia-deslizamiento: el aire se comprime hasta vencer la fricción estática y luego se expande de golpe. Con aire atrapado al otro lado, no puede saltar.', no: ['El salto sería más violento.', '', 'Tendría menos fuerza y saltaría más.', 'Perderías el control de velocidad.'] },
preg: [
{ q: '¿Por qué el retroceso tiene menos fuerza?', o: ['El aire sale más lento', 'El vástago ocupa parte del área', 'La gravedad', 'El sello es distinto'], ok: 1, si: 'En ⌀32/12 pierde un 14 %.', no: 'Compara las áreas donde actúa la presión.' },
{ q: 'Se corta la luz y la pinza debe seguir sujetando. ¿Qué válvula?', o: ['Monoestable normalmente en "abrir"', 'Biestable, o monoestable cuya posición de reposo sea "cerrar"', 'Cualquiera', 'Una 2/2'], ok: 1, si: 'Y con antirretorno, por si además cae la presión.', no: 'Piensa en qué posición queda la válvula sin corriente.' },
{ q: '¿Para qué tarea es mala idea un cilindro neumático simple?', o: ['Expulsar cajas', 'Sujetar una pieza', 'Detenerse en 17 posiciones con 0,1 mm de precisión', 'Abrir una puerta'], ok: 2, si: 'El aire es compresible. Ahí gana un eje eléctrico.', no: 'Las otras tres son movimientos de extremo a extremo.' },
],
explica: { q: 'Explica por qué un cilindro de aire es bueno para golpear o apretar y malo para detenerse en un punto exacto.', claves: ['La fuerza sale de la presión por el área.', 'El aire se comprime como un resorte.', 'Llega rápido hasta un tope y ahí mantiene la fuerza sin gastar más.', 'A medio camino, cualquier empujón lo mueve.'] },
uso: R`
- **Pinzas y ventosas** de robots de empaque.
- **Actuadores blandos:** el aire como resorte es justo lo que se busca.
- **Seguridad:** descarga y bloqueo de la red antes de intervenir.
- **PLC:** electroválvulas de 24 V y sensores magnéticos en la camisa.`,
ref: [['esposito', 'Neumática: preparación del aire, circuitos y cilindros'], ['white', 'Flujo compresible y bloqueo sónico']],
};
