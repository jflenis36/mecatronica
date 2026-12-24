import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Una pieza impresa es una pila de hilos soldados. A lo largo del hilo es casi tan resistente como el plástico original; entre una capa y la siguiente, solo tan buena como su soldadura. Es como la madera: no se rompe igual a favor que en contra de la veta.

En el libro viste orientación, relleno y materiales. Aquí entramos en el **proceso**: qué pasa en los milisegundos en que un hilo se pega al anterior.`,
teoria: R`
## La física de una buena soldadura
Dos cadenas de polímero se unen si se difunden una en otra, y para eso la interfaz debe permanecer un tiempo por encima de $T_g$. Más temperatura de boquilla, cámara caliente y capas delgadas ayudan; ventilador fuerte y capas largas en enfriarse, no.
| Dirección de la carga | Resistencia típica |
|-|-|
| A lo largo del hilo | 80–95 % del inyectado |
| Cruzado, en el plano | 60–85 % |
| Entre capas (Z) | 30–70 % |
!val Son intervalos amplios porque dependen de máquina y parámetros. Para un diseño serio, **ensaya tus propias probetas**.

## Caudal: el límite real de velocidad
$$ Q=w\,h\,v $$ # Ancho × altura × velocidad: el plástico que hay que fundir cada segundo.
Un fusor común funde 10–12 mm³/s; uno de alto flujo, 24–32. Con $w=0{,}45$ y $h=0{,}2$, 12 mm³/s son 133 mm/s, diga lo que diga la caja de la impresora. Pasado el límite, el hilo sale frío y las capas se separan.
Extrusión: el filamento debe avanzar $v_e=Q/(\pi d_f^2/4)$.

## Dinámica de la máquina
La **aceleración** decide el tiempo en piezas pequeñas: para alcanzar $v$ hacen falta $v^2/2a$ milímetros. El **input shaping** resta la primera vibración y el *pressure advance* compensa la elasticidad del plástico en la boquilla.

## Contracción y alabeo
Al enfriarse de $T_g$ a ambiente, cada capa encoge $\alpha\Delta T$, y la de abajo se lo impide. Se acumula un momento que levanta las esquinas. PLA: poco. ABS: 0,7 % de contracción; necesita cámara cerrada. Se combate con cama caliente, borde ancho, esquinas redondeadas y secciones que no cambien bruscamente.

## Diseñar para el proceso
- Pon el esfuerzo principal **dentro** del plano de las capas.
- Más **perímetros** antes que más relleno: en flexión trabaja la piel.
- Relleno 15–25 % para sostener el techo; por encima de 50 % rara vez compensa.
- Voladizos hasta 45°; puentes de 10–20 mm.
- Agujeros en vertical: salen 0,1–0,3 mm más chicos.
- Tornillos: insertos térmicos, agujero algo menor que el inserto.
- Carga continua: diseña con un tercio o menos de la resistencia, por fluencia lenta.

## Otras tecnologías
| Proceso | Cómo | Fuerte en |
|-|-|-|
| SLA/DLP | resina curada con luz | detalle, piezas lisas, frágiles |
| SLS/MJF | polvo de nylon fundido | casi isótropo, sin soportes |
| LPBF | polvo metálico con láser | metal complejo; exige alivio de tensiones |
**¿Cuándo no imprimir?** Placas planas (corte láser), más de unas 500 piezas iguales (inyección), superficies de rodadura (compra el rodamiento).`,
form: [[R`Q=w\,h\,v`, 'Caudal volumétrico'], [R`v_e=\frac{4Q}{\pi d_f^2}`, 'Avance del filamento'], [R`\varepsilon=\alpha(T_g-T_a)`, 'Contracción'], [R`d=v^2/2a`, 'Distancia para acelerar']],
ejemplo: { t: 'Un gancho que debe sostener 80 N', d: { P: 80, L: 40, b: 15, h: 12, Sx: 45, Sz: 20 }, c: ({ P, L, b, h, Sx, Sz }) => { const s = (6 * P * L) / (b * h * h), hi = h - 3.6, bi = b - 3.6, I = (b * h ** 3 - 0.85 * bi * hi ** 3) / 12, s2 = (P * L * h) / 2 / I; return { s, nx: Sx / s, nz: Sz / s, s2, n2: Sx / s2, nc: (0.35 * Sx) / s2, V: (b * h * (L + 20)) / 1000, ar: 100 * (1 - (0.85 * bi * hi) / (b * h)), Q: 0.45 * 0.2 * 100, t: ((b * h * (L + 20)) * (1 - (0.85 * bi * hi) / (b * h))) / (0.45 * 0.2 * 70) / 60, h2: Math.sqrt((6 * P * L) / (b * 0.35 * Sx)) }; }, x: R`
**Datos.** Gancho en voladizo: {{P}} N a {{L}} mm, sección de {{b}} × {{h}} mm ($h$ en la dirección de la carga). PLA ensayado: {{Sx}} MPa en el plano y {{Sz}} MPa entre capas.
**Incógnitas.** Orientación, relleno y seguridad.

**Esfuerzo macizo.** $\sigma=\dfrac{6PL}{bh^2}={{s:1}}$ MPa.
**Orientación.** Impreso de pie, la flexión separa las capas: $n={{nz:1}}$. **Acostado**, el esfuerzo corre por los hilos: $n={{nx:1}}$.
**Con piel y relleno.** 4 perímetros (1,8 mm) y 15 % de relleno: queda el {{ar:0}} % del material y el esfuerzo sube apenas a {{s2:1}} MPa. $n={{n2:1}}$.
**Carga permanente.** Con el 35 % de la resistencia por fluencia lenta, $n={{nc:2}}$: no alcanza para dejarlo cargado años.
**Interpretación.** Para carga fija se sube $h$ hasta {{h2:0}} mm o se cambia a PETG o nylon. Y fíjate en la prioridad: orientar bien multiplicó por más de 2 la resistencia, gratis.` },
lab: ['fdm', { m: 'pla', a: 0, h: 0.2, w: 0.45, v: 80, r: 30, n: 3, F: 600 }, ['Gira la pieza de 0 a 90° y mira cómo cae la resistencia.', 'Compara agregar dos perímetros con duplicar el relleno: resistencia y tiempo.', 'Sube la velocidad hasta que el caudal supere lo que el fusor puede dar.']],
ej: [
{ n: 1, g: (r) => ({ w: r.de([0.4, 0.42, 0.45, 0.6]), h: r.e(0.12, 0.32, 0.04), v: r.e(40, 300, 20) }), x: d => `Imprimes con líneas de ${f(d.w)} mm, capa de ${f(d.h)} mm y ${d.v} mm/s. ¿Qué caudal pides? ¿A qué velocidad avanza el filamento de 1,75 mm? ¿Puede un fusor de 12 mm³/s?`, p: [['Q', '$Q$', 'mm³/s'], ['e', 'Filamento', 'mm/s'], ['s', '¿Puede?', '', [['s', 'Sí'], ['n', 'No']]]], s: ({ w, h, v }) => { const Q = w * h * v; return { Q, e: Q / ((Math.PI * 1.75 ** 2) / 4), s: Q <= 12 ? 's' : 'n' }; }, h: ['$Q=whv$.', 'El mismo volumen entra como filamento: divide entre su área.'], y: R`$Q={{Q:2}}$ mm³/s; filamento a {{e:2}} mm/s.`, m: [[(d, s) => ({ e: s.Q / 1.75 }), 'Divide entre el área del filamento, no entre su diámetro.']] },
{ n: 2, g: (r) => ({ L: r.e(80, 250, 10), m: r.de([['PLA', 0.3], ['PETG', 0.4], ['ABS', 0.7], ['nylon', 1.5]]), d: r.e(20, 60, 5) }), x: d => `Una pieza de ${d.m[0]} (contracción ${f(d.m[1])} %) debe medir ${d.L} mm. ¿Con qué factor la escalas y qué medida pones? Un agujero de ${d.d} mm sale 0,2 mm menor que su valor ya escalado: ¿qué diámetro debes modelar antes de escalar?`, p: [['k', 'Factor', '%', 0.002], ['L', 'Medida', 'mm', 0.002], ['h', 'Agujero', 'mm', 0.003]], s: ({ L, m, d }) => { const k = 1 / (1 - m[1] / 100); return { k: 100 * k, L: L * k, h: d + 0.2 / k }; }, h: ['Factor $=1/(1-c)$.', 'El agujero pierde 0,2 mm después de escalar.'], y: R`Factor {{k:2}} %. Medida {{L:2}} mm. Agujero en el modelo: {{h:2}} mm.`, m: [[({ L, m }) => ({ L: L * (1 - m[1] / 100) }), 'Encoge: hay que agrandar, no achicar.']] },
{ n: 3, g: (r) => ({ F: r.e(100, 600, 50), b: r.e(10, 30, 5), Sx: r.e(35, 50, 5), k: r.e(35, 65, 5), n: r.e(2, 4) }), x: 'Un tirante impreso de {{b}} mm de ancho lleva {{F}} N con factor {{n}}. En el plano resiste {{Sx}} MPa y entre capas el {{k}} %. ¿Qué espesor necesita impreso acostado y cuál impreso de pie (macizo)?', p: [['a', 'Acostado', 'mm'], ['z', 'De pie', 'mm']], s: ({ F, b, Sx, k, n }) => ({ a: (F * n) / (b * Sx), z: (F * n) / (b * Sx * k / 100) }), h: ['$A=nF/S$.'], y: R`$t=\frac{nF}{bS}$: {{a:2}} mm acostado y {{z:2}} mm de pie.`, m: [[({ F, b, Sx, k, n }) => ({ z: ((F * n) / (b * Sx)) * (k / 100) }), 'Si resiste menos, necesita más espesor.']] },
],
falla: { t: 'piezas que se separan como hojas de un libro', x: 'Para ir más rápido, se sube la velocidad de 80 a 200 mm/s con la misma temperatura, capa de 0,28 mm y línea de 0,45. Las piezas se ven bien, pero se abren entre capas con la mano.', q: '¿Cuál es la causa?', l: ['La cama está fría', 'Se piden 25 mm³/s a un fusor de 12: el plástico sale sin calor para soldarse', 'El filamento está vencido', 'Falta relleno'], ok: 1, si: 'Se baja la velocidad, se sube la temperatura o se cambia el fusor. La buena apariencia engaña.', no: ['Afecta la primera capa y el alabeo.', '', 'Funcionaba a 80 mm/s.', 'El relleno no une las capas exteriores.'] },
preg: [
{ q: 'Una pieza trabaja a flexión. ¿Qué conviene aumentar primero?', o: ['El relleno al 100 %', 'El número de perímetros', 'La temperatura ambiente', 'La altura de capa'], ok: 1, si: 'El esfuerzo está en la piel.', no: 'Recuerda $\\sigma=My/I$: el centro casi no trabaja.' },
{ q: '¿Por qué el ABS se levanta en las esquinas y el PLA casi no?', o: ['Pesa más', 'Se enfría desde una temperatura más alta y encoge más', 'Es más duro', 'Se imprime más lento'], ok: 1, si: '$T_g$ de 105 °C contra 60 °C: más salto hasta la temperatura ambiente.', no: 'El alabeo nace de la contracción impedida.' },
{ q: 'Necesitas 2000 tapas iguales de plástico. ¿Qué proceso?', o: ['Impresión FDM', 'Inyección: el molde se paga con la cantidad', 'Fresado', 'SLA'], ok: 1, si: 'Segundos por pieza contra una hora.', no: 'Compara costo fijo y costo por unidad.' },
],
explica: { q: 'Explica por qué una pieza impresa se rompe más fácil en una dirección y cómo lo tienes en cuenta al diseñar.', claves: ['Se hace por capas pegadas una sobre otra.', 'El hilo es fuerte a lo largo y la unión entre capas es más débil.', 'Se acomoda la pieza para que la fuerza corra a lo largo de los hilos.', 'Si hay fuerzas en todas direcciones, se parte en varias piezas o se cambia de proceso.'] },
uso: R`
- **Prototipos** en horas y piezas finales de baja carga.
- **Robots:** eslabones de PETG o nylon con fibra, insertos metálicos y rodamientos comprados.
- **Moldes y utillaje** a medida.
- **Flexuras** impresas en el plano, con la flexión a lo largo de los hilos.`,
ref: [['f3dp', 'Orientación, insertos y diseño funcional'], ['gibson', 'Procesos de manufactura aditiva'], ['redwood', 'Reglas de diseño por tecnología']],
};
