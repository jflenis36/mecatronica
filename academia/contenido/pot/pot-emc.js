import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Enciendes la licuadora y la radio zumba. La licuadora **emite**, la radio es **susceptible** y el aire o el enchufe son el **camino**. Compatibilidad electromagnética es que todos los aparatos puedan convivir en la misma casa.

En un robot conviven a centímetros motores de decenas de amperios, radios que escuchan microvoltios y un computador a gigahercios. O lo diseñas, o te diseña.`,
teoria: R`
## Fuente, camino, víctima
Basta cortar uno. En orden de costo: la fuente es lo más barato, blindar la víctima lo más caro.

## De dónde sale la emisión
Una onda trapezoidal tiene armónicos que caen 20 dB/década hasta $f_1=1/\pi t_{on}$ y 40 dB/década a partir de
$$ f_2=\frac1{\pi t_r} $$ # El tiempo de flanco, no la frecuencia del reloj, decide hasta dónde llega el espectro.
Un flanco de 5 ns llega con fuerza a 64 MHz, aunque el PWM sea de 20 kHz. **Hacer los flancos tan lentos como se pueda tolerar** es la medida más eficaz.

## Dos modos, dos antenas
|Modo diferencial|corriente que va y vuelve por un lazo|$E\propto f^2\,A\,I$|
|Modo común|la misma corriente por **todos** los hilos, que vuelve por el ambiente|$E\propto f\,L\,I_{cm}$|
A 3 m de distancia:
$$ E_{dif}\approx2{,}6\times10^{-14}\frac{f^2AI}{r}\ ,\qquad E_{com}\approx1{,}26\times10^{-6}\frac{f\,L\,I_{cm}}{r}\quad[\text{V/m}] $$ # Lazo y monopolo eléctricamente pequeños sobre un plano. SI.
La sorpresa: **5 µA** de modo común en un cable de 1 m a 50 MHz pasan el límite de las normas domésticas. Los cables son la antena; la tarjeta casi nunca.

## Remedios, por lugar
| Dónde | Qué |
|-|-|
| Interruptor | resistencia de compuerta, snubber, lazo mínimo |
| Tarjeta | plano de tierra continuo, nada rápido cerca del borde |
| Entrada de alimentación | filtro: choque de modo común, capacitores X e Y |
| Cable de motor | trenzado, apantallado a 360° en los dos extremos, ferrita |
| Conectores | TVS y capacitores a chasis **en** el conector |
| Caja | metálica o pintura conductora; las rendijas cuentan |
Una rendija de largo $L$ deja escapar cuando $L\gtrsim\lambda/20$: a 1 GHz, 15 mm. Importa el largo, no el área: muchos tornillos valen más que una tapa gruesa.
**Ferrita:** en un cable, frena solo el modo común. Darle dos vueltas cuadruplica su efecto.

## Lo que exige la ley
|Emisión conducida|150 kHz – 30 MHz, por el cable de red|
|Emisión radiada|30 MHz – 1 GHz (o más)|
|Inmunidad|descarga electrostática, ráfagas, campo de radio, caídas de red|
CE en Europa, FCC en Estados Unidos. Casi la mitad de los productos falla en el primer ensayo, y corregir al final cuesta diez veces más que diseñarlo.

## Pruebas caseras que valen oro
- Una radio AM cerca del equipo: si zumba, emites.
- Sonda de campo cercano: una espira de 1 cm con cable coaxial al osciloscopio.
- Encendedor piezoeléctrico cerca de la caja: ¿se reinicia?
!uso Mide la corriente de modo común de cada cable con una pinza: es el mejor predictor de la prueba oficial.`,
form: [[R`f_2=1/\pi t_r`, 'Codo del espectro'], [R`E_{dif}\approx2{,}6\cdot10^{-14}f^2AI/r`, 'Radiación de un lazo'], [R`E_{com}\approx1{,}26\cdot10^{-6}fLI_{cm}/r`, 'Radiación de un cable'], [R`L\lesssim\lambda/20`, 'Rendija máxima']],
ejemplo: { t: '¿Quién emite más: el lazo de la tarjeta o el cable?', d: { f: 50, A: 4, I: 20, L: 1, Ic: 10, r: 3 }, c: ({ f, A, I, L, Ic, r }) => { const F = f * 1e6, a = (2.6e-14 * F * F * A * 1e-4 * I * 1e-3) / r, b = (1.26e-6 * F * L * Ic * 1e-6) / r, d = (x) => 20 * Math.log10(x * 1e6); return { a: a * 1e6, b: b * 1e6, da: d(a), db: d(b), k: b / a, dc: d(b) - 40, R: d(b) - 20, fr: 100, ln: 3e8 / F, w: (3e8 / F / 20) * 100 }; }, x: R`
**Datos.** Armónico a {{f}} MHz. Un lazo de {{A}} cm² en la tarjeta lleva {{I}} mA. El cable de {{L}} m lleva {{Ic}} µA de modo común: dos mil veces menos. Distancia {{r}} m; el límite residencial es 40 dBµV/m.
**Incógnita.** ¿Pasa la prueba? ¿Qué se corrige?

**Lazo.** $E={{a:1}}$ µV/m, es decir, {{da:0}} dBµV/m.
**Cable.** $E={{b:0}}$ µV/m: {{db:0}} dBµV/m.
**Comparación.** El cable emite {{k:0}} veces más, con una corriente ridícula, y excede el límite en {{dc:0}} dB.
**Corrección.** Hace falta bajar la corriente de modo común al menos 4 veces. Una ferrita en el cable (unos 100–200 Ω a {{f}} MHz) más un capacitor de 1 nF a chasis en el conector dan 15–20 dB: quedaría en unos {{R:0}} dBµV/m.
**Interpretación.** Rediseñar la tarjeta para achicar el lazo no habría cambiado el resultado. La corriente de modo común nace, casi siempre, de una caída de voltaje en el plano de tierra que "empuja" al cable: el plano continuo sigue siendo la primera medida.` },
lab: ['pcb', { I: 1, w: 0.3, L: 100, cu: '35', capa: 'ext', h: 1.5, er: 4.4, di: 300 }, ['Con el retorno desviado, mira el área del lazo.', 'Acerca el plano de tierra (h menor) y observa cuánto baja la inductancia.', 'Estima con la fórmula cuánto cambia la emisión al dividir el área entre 10.']],
ej: [
{ n: 1, g: (r) => ({ t: r.de([1, 2, 5, 10, 20, 50, 100]), k: r.e(2, 10) }), x: 'Un PWM tiene flancos de {{t}} ns. ¿Hasta qué frecuencia se extiende con fuerza su espectro? ¿Y si los flancos se hacen {{k}} veces más lentos?', p: [['a', '$f_2$', 'MHz'], ['b', 'Más lentos', 'MHz']], s: ({ t, k }) => ({ a: 1000 / (Math.PI * t), b: 1000 / (Math.PI * t * k) }), h: ['$f_2=1/\\pi t_r$.'], y: R`{{a:1}} MHz y {{b:2}} MHz.`, m: [[({ t }) => ({ a: 1000 / t }), 'Falta el π.']] },
{ n: 2, g: (r) => ({ f: r.e(100, 3000, 100), n: r.e(2, 8) }), x: 'Una caja metálica debe blindar hasta {{f}} MHz. ¿Cuál es la rendija más larga admisible ($\\lambda/20$)? Una tapa de 200 mm con {{n}} tornillos por lado (repartidos, incluidos los extremos), ¿cumple?', p: [['L', 'Rendija', 'mm'], ['s', '¿Cumple?', '', [['s', 'Sí'], ['n', 'No']]]], s: ({ f, n }) => ({ L: 3e8 / (f * 1e6) / 20 * 1000, s: 200 / (n - 1) <= (3e8 / (f * 1e6) / 20) * 1000 ? 's' : 'n', q: 200 / (n - 1) }), h: ['$\\lambda=c/f$.', 'La rendija es la distancia entre tornillos.'], y: R`$\lambda/20={{L:1}}$ mm. Entre tornillos quedan {{q:0}} mm.`, m: [[(d, s) => ({ L: s.L * 20 }), 'Esa es la longitud de onda completa.']] },
{ n: 3, g: (r) => ({ f: r.e(30, 200, 10), L: r.e(0.5, 2, 0.5), I: r.e(2, 50, 2) }), x: d => `Un cable de ${f(d.L)} m lleva ${d.I} µA de modo común a ${d.f} MHz. Con $E=1{,}26\\times10^{-6}fLI/r$, ¿qué campo produce a 3 m, en dBµV/m? ¿Cuántos dB hay que atenuar para quedar 6 dB por debajo de 40?`, p: [['E', '$E$', 'dBµV/m', 0.01], ['a', 'Atenuación', 'dB', 0.03]], piso: { a: 0.5 }, s: ({ f, L, I }) => { const e = 20 * Math.log10(((1.26e-6 * f * 1e6 * L * I * 1e-6) / 3) * 1e6); return { E: e, a: e - 34 }; }, h: ['Pasa a µV/m y luego $20\\log_{10}$.', 'La meta es 34 dBµV/m.'], y: R`{{E:1}} dBµV/m. Hay que quitar {{a:1}} dB (si es negativo, ya cumple).`, m: [[(d, s) => ({ E: s.E / 2 }), 'Es campo, no potencia: $20\\log$.']] },
],
falla: { t: 'un blindaje que no blinda', x: 'Un motor con cable apantallado interfiere el GPS. La malla se conectó a tierra con un hilito de 10 cm trenzado ("cola de cerdo") en un solo extremo. Sin malla, la interferencia es la misma.', q: '¿Por qué no sirve?', l: ['La malla es de aluminio', 'A alta frecuencia ese hilito es una impedancia grande: la malla debe cerrarse en 360° en los dos extremos', 'El GPS está dañado', 'Falta grosor'], ok: 1, si: '10 cm son unos 100 nH: 100 Ω a 160 MHz. Con prensaestopas metálicos o abrazaderas a chasis baja 20 dB o más.', no: ['El aluminio blinda bien.', '', 'Funciona con el motor apagado.', 'A esas frecuencias la corriente va por micras de superficie.'] },
preg: [
{ q: '¿Qué hace una ferrita puesta alrededor de un cable completo?', o: ['Frena la señal útil', 'Frena solo la corriente de modo común', 'Aumenta el voltaje', 'Nada'], ok: 1, si: 'Ida y vuelta se cancelan dentro del núcleo; el modo común, no.', no: 'Suma las corrientes que atraviesan el anillo.' },
{ q: 'La fuente de interferencia más barata de corregir es…', o: ['la víctima', 'la propia fuente', 'el blindaje', 'el usuario'], ok: 1, si: 'Flancos más lentos y lazos más chicos cuestan centavos.', no: 'Corregir en el origen ayuda a todas las víctimas a la vez.' },
{ q: 'Dos cajas de igual área de abertura: una ranura de 100×1 mm y otra con 100 agujeros de 1 mm². ¿Cuál escapa más?', o: ['La ranura', 'Los agujeros', 'Igual', 'Ninguna'], ok: 0, si: 'Manda la dimensión mayor.', no: 'La ranura se comporta como una antena de su largo.' },
],
explica: { q: 'Explica por qué un cable con una corriente diminuta puede interferir más que toda la tarjeta.', claves: ['En la tarjeta la corriente va y vuelve muy cerca, y sus efectos se cancelan.', 'La de modo común va en el mismo sentido por todos los hilos.', 'Nada la cancela y el cable largo es una buena antena.', 'Se frena con ferritas, filtros en el conector y buena tierra.'] },
uso: R`
- **Drones:** GPS y brújula lejos de los ESC y con cables cortos.
- **Robots industriales:** variadores con cable apantallado.
- **Productos:** prediagnóstico antes del laboratorio.
- **USB y HDMI cerca de wifi 2,4 GHz:** su ruido cae justo en esa banda.`,
ref: [['ott', 'Emisión radiada y conducida, blindaje y ferritas'], ['erickson', 'Filtros de entrada']],
};
