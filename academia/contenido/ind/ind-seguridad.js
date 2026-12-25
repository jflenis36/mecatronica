const R = String.raw;
export default {
idea: R`
Un robot industrial no odia a nadie. Tampoco ve a nadie. Mueve cincuenta kilos a dos metros por segundo con la misma indiferencia si delante hay aire o una cabeza.

La seguridad no consiste en pedir cuidado. Consiste en diseñar de modo que, **cuando alguien se descuide**, y alguien se va a descuidar, no pase nada.`,
teoria: R`
## El orden correcto (ISO 12100)
1. **Eliminar** el peligro por diseño: menos fuerza, menos velocidad, sin puntos de atrapamiento.
2. **Proteger:** resguardos, cortinas, enclavamientos.
3. **Informar:** señales, formación, guantes.
Quien empieza por el cartel, empezó por el final.

## Evaluar el riesgo
Para cada peligro y **cada tarea** (incluida la limpieza y destrabar una pieza): gravedad S, frecuencia F, posibilidad de evitarlo P. De ahí sale el nivel requerido:
| S | F | P | PL requerido |
|-|-|-|-|
| leve | rara | posible | a |
| leve | frecuente | difícil | c |
| **grave** | rara | posible | c |
| grave | rara | difícil | d |
| grave | frecuente | posible | d |
| grave | frecuente | difícil | **e** |

## Nivel de prestaciones (ISO 13849-1)
Probabilidad de fallo peligroso por hora (PFH):
|PL c|$10^{-6}$ a $3\cdot10^{-6}$|
|PL d|$10^{-7}$ a $10^{-6}$|
|PL e|$10^{-8}$ a $10^{-7}$|
Se logra con cuatro ingredientes: **arquitectura** (uno o dos canales), calidad de componentes ($MTTF_D$), **diagnóstico** (DC) y evitar causas comunes. Para componentes que se gastan:
$$ MTTF_D=\frac{B_{10D}}{0{,}1\,n_{op}} $$ # n_op: maniobras al año. Los contactores mueren por uso, no por edad.
En robots, por defecto: **PL d, categoría 3**: un fallo no debe perder la función, y debe detectarse.

## Distancia de seguridad
Una cortina no detiene a nadie: **avisa**. La máquina debe estar quieta antes de que la mano llegue (ISO 13855):
$$ S=K\,T+C $$ # K: 1600 mm/s caminando; 2000 para manos si S ≤ 500 mm. T: tiempo **total** de parada, medido. C: lo que se puede meter antes de ser detectado: 8(d − 14) mm en cortinas de resolución d ≤ 40.
$T$ aumenta con los años (frenos gastados): hay que volver a medir.

## Cuatro maneras de colaborar
|Parada vigilada|se detiene al entrar la persona|
|Guiado manual|se mueve solo si lo llevas|
|**Velocidad y separación**|más lento cuanto más cerca|
|**Potencia y fuerza limitadas**|el contacto es tolerable|
Antes en ISO/TS 15066, ahora dentro de **ISO 10218:2025**. En contacto, cada zona del cuerpo tiene su límite de fuerza y presión; en cara y cráneo, el contacto no es aceptable. Con masas en movimiento:
$$ v_{max}=\frac{F_{max}}{\sqrt{\mu\,k}},\qquad\mu=\left(\frac1{m_H}+\frac1{m_R}\right)^{-1} $$ # μ: masa reducida. k: rigidez de la zona. m_R: mitad de la masa móvil más la carga.

## Bloqueo y etiquetado
Para entrar a reparar: cortar **toda** energía (eléctrica, aire, gravedad, resortes), poner **tu** candado, y **probar** que no arranca. La mayoría de las muertes ocurren en mantenimiento.
!ojo Esto enseña los principios. Una celda real la evalúa y valida una persona competente, con las normas vigentes completas.`,
form: [[R`S=KT+C`, 'Distancia de protección'], [R`MTTF_D=\frac{B_{10D}}{0{,}1\,n_{op}}`, 'Componentes que se gastan'], [R`v_{max}=F_{max}/\sqrt{\mu k}`, 'Velocidad de contacto'], [R`\mu=(1/m_H+1/m_R)^{-1}`, 'Masa reducida']],
ejemplo: { t: 'Dónde va la cortina, y a qué velocidad puede colaborar', d: { ts: 20, tc: 30, tr: 420, d: 30, B: 2000000, h: 16, dias: 240, c: 45, mH: 40, M: 18, mL: 5, k: 25000, F: 280 }, c: ({ ts, tc, tr, d, B, h, dias, c, mH, M, mL, k, F }) => { const T = (ts + tc + tr) / 1000, C = 8 * (d - 14), S0 = 2000 * T + C, S = S0 > 500 ? Math.max(500, 1600 * T + C) : S0, T2 = (ts + tc + tr * 1.3) / 1000, n = (dias * h * 3600) / c, mR = M / 2 + mL, mu = 1 / (1 / mH + 1 / mR), v = F / Math.sqrt(mu * k); return { T: T * 1000, C, S0, S, S2: 1600 * T2 + C, n, my: B / (0.1 * n), mR, mu, v: v * 1000, E: 0.5 * mu * v * v, f1: Math.sqrt(mu * k) * 1, r: (1 / Math.sqrt(mu * k)) * F }; }, x: R`
**Celda.** Cortina de resolución {{d}} mm ({{ts}} ms), relé de seguridad ({{tc}} ms), robot que se detiene en {{tr}} ms (medido con carga y velocidad máximas).
**Tiempo total:** {{T:0}} ms. **C** $=8(30-14)={{C}}$ mm.
**Distancia con K = 2000:** {{S0:0}} mm. Como pasa de 500, la norma permite recalcular con 1600:
$$ S=1600\times0{,}47+128={{S:0}}\ \text{mm} $$
La gente suele ponerla a 30 cm "porque estorba". A 30 cm, la mano llega unas **tres décimas de segundo antes** de que el robot pare.
**Dentro de tres años,** con el freno 30 % más lento: {{S2:0}} mm. La cortina que era segura ya no lo es: por eso se vuelve a medir.
**¿Durarán los contactores?** Un ciclo cada {{c}} s, {{h}} h, {{dias}} días: {{n:0}} maniobras al año. Con $B_{10D}=2\cdot10^6$: $MTTF_D={{my:0}}$ años.
**Contacto con la mano o el brazo.** Límite de ejemplo: {{F}} N transitorios; masa efectiva de la zona {{mH}} kg y rigidez {{k}} N/m. Robot: $m_R=18/2+5={{mR:0}}$ kg; masa reducida {{mu:1}} kg.
$$ v_{max}=\frac{280}{\sqrt{ {{mu:1}}\times25000}}\approx{{v:0}}\ \text{mm/s} $$
**Eso** es lo que "colaborativo" quiere decir: despacio. Los valores exactos por zona del cuerpo se toman de la norma, y se comprueban **midiendo**.
**Interpretación.** Tres cuentas cortas. Ninguna depende de que alguien tenga cuidado.` },
lab: ['seguridad', { vh: 1.6, vr: 1.2, a: 3, Tr: 0.2, S: 2, C: 0.2, can: '1', mt: 30, dc: 90 }, ['Reduce la velocidad del robot: ¿qué término de la distancia baja más?', 'Empeora el frenado como si pasaran los años.', 'Alcanza PL d con componentes de 30 años: ¿qué cambias?']],
ej: [
{ n: 1, g: (r) => ({ a: r.e(10, 40, 5), b: r.e(10, 40, 5), c: r.e(150, 700, 50), d: r.de([14, 20, 30, 40]) }), x: 'Cortina ({{a}} ms, resolución {{d}} mm), relé ({{b}} ms), máquina que para en {{c}} ms. Usa K = 1600 mm/s. ¿Tiempo total? ¿C? ¿Distancia mínima?', p: [['T', 'Tiempo', 'ms'], ['C', '$C$', 'mm'], ['S', 'Distancia', 'mm']], piso: { C: 0.5 }, s: ({ a, b, c, d }) => { const T = a + b + c, C = 8 * (d - 14); return { T, C, S: 1.6 * T + C }; }, h: ['$C=8(d-14)$.', '$S=KT+C$.'], y: R`{{T}} ms; {{C}} mm; {{S:0}} mm. (Después se compara con los mínimos de la norma.)`, m: [[({ c, d }) => ({ T: c, S: 1.6 * c + 8 * (d - 14) }), 'Cuenta toda la cadena: sensor, lógica y parada.']] },
{ n: 2, g: (r) => ({ B: r.de([1, 2, 5, 10, 20]), h: r.de([8, 16, 24]), d: r.e(200, 365, 5), c: r.e(10, 120, 10) }), x: 'Un contactor tiene $B_{10D}={{B}}\\cdot10^6$ maniobras. La máquina trabaja {{h}} h al día, {{d}} días al año, con un ciclo cada {{c}} s. ¿Cuántas maniobras hace al año? ¿$MTTF_D$?', p: [['n', 'Maniobras', '1/año'], ['M', '$MTTF_D$', 'años']], s: ({ B, h, d, c }) => { const n = (h * d * 3600) / c; return { n, M: (B * 1e6) / (0.1 * n) }; }, h: ['$n_{op}=h\\,d\\,3600/t_{ciclo}$.'], y: R`{{n:0}} al año; {{M:0}} años.`, m: [[({ B, h, d, c }) => ({ M: (B * 1e6 * c) / (h * d * 3600) }), '$B_{10D}$ es cuando falla el **10 %**: divide entre 0,1.']] },
{ n: 3, g: (r) => ({ H: r.e(3, 75, 4), M: r.e(6, 40, 2), L: r.e(1, 10), k: r.e(10, 75, 5), F: r.e(100, 400, 20) }), x: 'Una zona del cuerpo tiene masa efectiva {{H}} kg, rigidez {{k}} N/mm y límite {{F}} N. El robot tiene {{M}} kg móviles y lleva {{L}} kg. ¿Masa efectiva del robot, masa reducida y velocidad máxima de contacto?', p: [['R', 'Robot', 'kg'], ['m', 'Reducida', 'kg'], ['v', 'Velocidad', 'mm/s']], s: ({ H, M, L, k, F }) => { const R = M / 2 + L, m = 1 / (1 / H + 1 / R); return { R, m, v: (1000 * F) / Math.sqrt(m * k * 1000) }; }, h: ['$m_R=M/2+m_L$.', '$v=F/\\sqrt{\\mu k}$ con $k$ en N/m.'], y: R`{{R:1}} kg; {{m:2}} kg; {{v:0}} mm/s.`, m: [[({ H, M, L, k, F }) => ({ v: (1000 * F) / Math.sqrt((M / 2 + L) * k * 1000) }), 'Se usa la masa **reducida**: la persona también se mueve.']] },
],
falla: { t: 'un accidente con todas las protecciones instaladas', x: 'Una puerta con interruptor detiene el robot. Para destrabar piezas (doce veces por turno) alguien metió una llave de repuesto en el interruptor. Un día, el robot arrancó con esa persona adentro.', q: '¿Cuál es la causa de fondo?', l: ['Falta de disciplina', 'Un diseño que obligaba a parar doce veces: la gente anula lo que estorba', 'El robot era rápido', 'Faltaba un cartel'], ok: 1, si: 'Se corrige el atasco, se da un modo de acceso rápido y seguro, y se usan interruptores codificados. Si anular es tentador, alguien lo hará.', no: ['Culpar a la persona deja la trampa puesta para la siguiente.', '', 'Cualquier robot es rápido para una cabeza.', 'Ya había tres.'] },
preg: [
{ q: 'La primera medida de seguridad es…', o: ['guantes', 'eliminar el peligro por diseño', 'una cortina', 'un cartel'], ok: 1, si: 'Lo que no existe no puede fallar.', no: '¿Cuál no depende de nadie?' },
{ q: 'Si el freno se gasta y el robot tarda más en parar, la cortina…', o: ['sigue bien', 'quedó demasiado cerca', 'quedó lejos', 'se apaga'], ok: 1, si: 'S depende de T.', no: 'Mira la fórmula.' },
{ q: '"Es un robot colaborativo, no necesita evaluación" es…', o: ['cierto', 'falso: se evalúa la aplicación completa, con herramienta y pieza', 'cierto si va lento', 'cierto en Europa'], ok: 1, si: 'Un cobot con una lámina filosa corta igual.', no: '¿Qué toca a la persona, el brazo o la pieza?' },
],
explica: { q: 'Explica por qué la seguridad de una máquina no debe depender de que la gente tenga cuidado.', claves: ['Todos nos distraemos alguna vez.', 'Primero se quita el peligro, luego se protege, al final se avisa.', 'La barrera debe dar tiempo a que todo se detenga.', 'Si proteger estorba, alguien lo anulará.'] },
uso: R`
- **Toda celda robótica.**
- **Prensas, sierras, bandas.**
- **Tu taller:** mismo orden de medidas.
- **Robots de servicio** entre personas.`,
ref: [['iso10218', 'Seguridad de robots y celdas'], ['iso13849', 'Nivel de prestaciones'], ['iso15066', 'Límites biomecánicos de contacto']],
};
