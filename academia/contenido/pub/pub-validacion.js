import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
El robot funcionó en el laboratorio cuarenta veces seguidas. En la demostración, frente a todos, chocó con una silla.

No fue mala suerte. La silla era negra y brillante, había sol por la ventana, y el piso tenía alfombra. Tres cosas que tu laboratorio **nunca** tuvo. Validar no es repetir lo que ya sale: es ir a buscar dónde se rompe.`,
teoria: R`
## Cuatro validezes que conviene no mezclar
|**Interna**|¿el efecto lo causó lo que cambié?|
|**Externa**|¿vale fuera de estas condiciones?|
|**De constructo**|¿mido lo que digo medir?|
|**Estadística**|¿bastan los datos?|
"Éxito de agarre" medido como "la pinza se cerró" tiene pésima validez de constructo.

## La referencia
Para juzgar algo necesitas otra cosa **mejor**. Regla práctica: la incertidumbre de la referencia, al menos cuatro veces menor. Ejemplos: captura de movimiento (0,1–1 mm), estación total, máquina de medir por coordenadas.
Comprueba la referencia misma: dos objetos a una distancia conocida.
**Sincroniza los relojes.** Un desfase $\Delta t$ aparece como error de posición:
$$ e=v\,\Delta t $$ # 10 ms a 1 m/s: 10 mm de error que no existe.
**Alinea los marcos** antes de comparar trayectorias (rotación y traslación óptimas). Informa si alineaste, y con qué.

## Métricas de trayectoria
$$ ATE=\sqrt{\frac1n\sum\lVert p_i-\hat p_i\rVert^2} $$ # Error absoluto: ¿estoy donde creo?
$$ RPE_\Delta=\sqrt{\frac1n\sum\lVert(p_{i+\Delta}-p_i)-(\hat p_{i+\Delta}-\hat p_i)\rVert^2} $$ # Error relativo: ¿cuánta deriva por tramo?
Un buen filtro sin cierre de lazo tiene RPE bajo y ATE alto. Da siempre ambos, y también el **peor caso**.

## La matriz de condiciones
Antes de probar, lista lo que cambia en el mundo: luz, piso, carga, batería, obstáculos, personas, temperatura. Cruza niveles con un factorial fraccionado. Incluye a propósito **tres condiciones donde esperas fallar**.

## Fiabilidad: cuánto hay que probar
Sin fallos en $n$ ensayos, con confianza C:
$$ n=\frac{\ln(1-C)}{\ln R} $$ # Para demostrar R = 99 % con C = 95 %: 299 ensayos seguidos sin un fallo.
Si hay fallos, tiempo medio entre fallos con su intervalo (chi cuadrado). Un fallo **no** se borra "porque ya lo arreglamos": se reinicia la cuenta.

## Escalera de confianza
1. Simulación nominal.
2. Simulación con ruido y parámetros aleatorios.
3. Hardware en el lazo.
4. Laboratorio controlado.
5. Entorno real, supervisado.
6. Entorno real, solo.
Cada peldaño descubre errores que el anterior **no puede** ver. Saltarse uno no ahorra tiempo: lo cobra en público.

## Registrar para poder explicar
Datos crudos, video, versión del código, parámetros, hora, temperatura, batería. El día del fallo raro, el único que pasó en un mes, vas a necesitarlos.
**Clasifica cada fallo** por causa. La lista ordenada de causas vale más que el porcentaje de éxito.`,
form: [[R`n=\ln(1-C)/\ln R`, 'Ensayos sin fallo para demostrar R'], [R`ATE=\sqrt{\overline{\lVert e\rVert^2}}`, 'Error absoluto de trayectoria'], [R`e=v\,\Delta t`, 'Error por desfase de relojes'], [R`u_{ref}\le u/4`, 'Calidad de la referencia']],
ejemplo: { t: 'Validar la odometría de un robot', d: { v: 0.6, dt: 35, e: 28, r: 1.2, n: 40, f: 0, R: 0.99, C: 0.95, L: 120, d1: 1.9, tc: 6 }, c: ({ v, dt, e, r, n, R, C, L, d1, tc }) => { const s = v * dt; return { s, q: Math.sqrt(e * e - s * s), p: (100 * s * s) / (e * e), k: e / r, u: 300 / n, N: Math.ceil(Math.log(1 - C) / Math.log(R)), h: (Math.ceil(Math.log(1 - C) / Math.log(R)) * tc) / 60, R40: 100 * (1 - C) ** (1 / n), a: (d1 / L) * 100 }; }, x: R`
**Afirmación.** «La odometría corregida con IMU tiene un error menor que 25 mm a {{v}} m/s.»
**Referencia.** Captura de movimiento: {{r}} mm. Es {{k:0}} veces mejor que lo que se mide. ✓
**Primer resultado: {{e}} mm RMS.** No cumple. Antes de tocar el filtro, se revisan los relojes: la referencia va {{dt}} ms atrasada.
$$ v\,\Delta t=0{,}6\times35={{s:0}}\ \text{mm} $$
Quitando esa parte (va siempre en la dirección de avance, y el resto es independiente): $\sqrt{28^2-21^2}={{q:0}}$ mm. El {{p:0}} % del "error cuadrático" era **un reloj**. Ahora sí cumple.
**¿Cómo se descubrió?** El error apuntaba siempre hacia adelante y crecía con la velocidad. Un error de estimación no hace eso.
**Deriva.** En un recorrido de {{L}} m termina a {{d1}} m del inicio: {{a:1}} % de la distancia. El RPE por metro es excelente; el ATE, no. **Los dos** van al informe.
**Fiabilidad.** {{n}} misiones sin fallo suena a perfecto. Con 95 % de confianza solo demuestra una fiabilidad de {{R40:0}} %. Para afirmar 99 %: {{N}} misiones seguidas, {{h:0}} horas a {{tc}} min cada una.
**La matriz:** piso (liso, alfombra, rampa) × carga (0, 5 kg) × batería (llena, 20 %). En la alfombra con 5 kg, el error se **triplicó**: la rueda se hunde y cambia el radio efectivo.
**Interpretación.** La conclusión publicable: «menor que 25 mm en piso liso y rampa; 60 mm en alfombra con carga; causa identificada». Un límite conocido es un resultado, no un fracaso.` },
lab: ['validacion', { mod: 'nol', a0: 60, L: 1, b: 0.08, c: 0.05, uL: 3, sg: 1 }, ['El primer tramo es para calibrar; el segundo, para validar. No los mezcles.', 'Añade ruido de sensor: ¿cuándo deja de poder distinguirse el modelo malo del bueno?', 'Cambia la condición inicial: ¿sigue valiendo?']],
ej: [
{ n: 1, g: (r) => ({ v: r.e(2, 30) / 10, t: r.e(5, 60, 5), e: r.e(40, 200) }), x: d => `Un robot va a ${f(d.v, 1)} m/s y la referencia está desfasada ${d.t} ms. ¿Qué error ficticio aparece? Si quieres verificar un error de ${d.e} mm, ¿qué incertidumbre máxima debe tener la referencia (regla de 4 a 1)?`, p: [['s', 'Ficticio', 'mm'], ['u', 'Referencia', 'mm']], s: ({ v, t, e }) => ({ s: v * t, u: e / 4 }), h: ['m/s × ms = mm.'], y: R`{{s:1}} mm; {{u:1}} mm.`, m: [[({ v, t }) => ({ s: (v * t) / 1000 }), 'Eso está en metros.']] },
{ n: 2, g: (r) => ({ R: r.de([0.9, 0.95, 0.98, 0.99, 0.995]), C: r.de([0.9, 0.95, 0.99]), n: r.e(10, 200, 10), t: r.e(1, 10) }), x: d => `¿Cuántas misiones seguidas sin fallo demuestran una fiabilidad de ${f(100 * d.R, 1)} % con confianza ${f(100 * d.C, 0)} %? ¿Cuántas horas, a ${d.t} min? Y ${d.n} misiones sin fallo, ¿qué fiabilidad demuestran con esa confianza?`, p: [['N', 'Misiones', '', 0.01], ['h', 'Horas', 'h', 0.02], ['q', 'Demostrada', '%', 0.003]], s: ({ R, C, n, t }) => { const N = Math.ceil(Math.log(1 - C) / Math.log(R) - 1e-9); return { N, h: (N * t) / 60, q: 100 * (1 - C) ** (1 / n) }; }, h: ['$R^n\\le1-C$.', 'Despeja R con la raíz n-ésima.'], y: R`{{N}} misiones, {{h:1}} h; con las hechas: {{q:1}} %.`, m: [[({ R }) => ({ N: Math.ceil(1 / (1 - R) - 1e-9) }), 'Eso es cada cuánto **se espera** un fallo; para demostrarlo hace falta unas tres veces más.']] },
{ n: 3, g: (r) => ({ a: r.e(-9, 9), b: r.e(-9, 9), c: r.e(-9, 9), d: r.e(10, 30), k: r.e(3, 12) }), x: 'Errores de posición (mm) en cuatro puntos: {{a}}, {{b}}, {{c}} y {{d}}. Calcula el RMS, el sesgo (media) y la desviación alrededor de ella ($\\sqrt{RMS^2-\\text{sesgo}^2}$).', p: [['q', 'RMS', 'mm'], ['m', 'Sesgo', 'mm'], ['s', 'Dispersión', 'mm']], piso: { m: 0.03 }, s: ({ a, b, c, d }) => { const m = (a + b + c + d) / 4, q = Math.sqrt((a * a + b * b + c * c + d * d) / 4); return { q, m, s: Math.sqrt(q * q - m * m) }; }, h: ['RMS² = sesgo² + dispersión².'], y: R`RMS {{q:2}}; sesgo {{m:2}}; dispersión {{s:2}} mm. (El sesgo se corrige calibrando; la dispersión, no.)`, m: [[({ a, b, c, d }) => ({ q: (Math.abs(a) + Math.abs(b) + Math.abs(c) + Math.abs(d)) / 4 }), 'Esa es la media de los valores absolutos: el RMS castiga más los grandes.']] },
],
falla: { t: 'una demo perfecta y un cliente furioso', x: 'Un robot de reparto pasó 200 pruebas en el pasillo del laboratorio. En el hospital falla cada hora: se pierde frente a ventanales y ascensores de acero pulido.', q: '¿Qué validez faltaba?', l: ['Interna', 'Externa: las condiciones de prueba no representaban el lugar de uso', 'Estadística: faltaban pruebas', 'Ninguna'], ok: 1, si: 'Doscientas repeticiones de lo mismo son una sola condición. Diez en cada ambiente habrían valido más.', no: ['El efecto era real, en ese pasillo.', '', 'Mil en el mismo pasillo darían lo mismo.', 'Entonces funcionaría.'] },
preg: [
{ q: 'Un error que apunta siempre en la dirección de avance y crece con la velocidad sugiere…', o: ['ruido del encoder', 'relojes desfasados', 'mala rueda', 'poca luz'], ok: 1, si: 'e = v·Δt.', no: '¿Qué fórmula depende así de v?' },
{ q: 'Si arreglas la causa de un fallo, la cuenta de ensayos sin fallo…', o: ['sigue', 'vuelve a empezar', 'se divide', 'no importa'], ok: 1, si: 'Es otro sistema.', no: '¿Probaste ya el sistema nuevo?' },
{ q: 'Incluir condiciones donde esperas fallar…', o: ['arruina el informe', 'define el dominio de validez', 'es perder tiempo', 'es deshonesto'], ok: 1, si: 'Un límite conocido es un resultado.', no: '¿Qué querría saber quien lo va a usar?' },
],
explica: { q: 'Explica por qué funcionar cuarenta veces en casa no garantiza que funcione en la calle.', claves: ['Son cuarenta veces lo mismo.', 'Afuera cambian la luz, el piso, la gente.', 'Hay que probar a propósito lo difícil.', 'Y decir claramente dónde sí y dónde no.'] },
uso: R`
- **Pasar del laboratorio al campo.**
- **Certificar** y vender.
- **Artículos** que otros crean.
- **Tus proyectos integradores.**`,
ref: [['oberkampf', 'Validación y comparación con experimentos'], ['montgomery', 'Fiabilidad e intervalos'], ['thrun', 'Error de localización']],
};
