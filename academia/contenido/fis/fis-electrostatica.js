import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Frota un globo contra tu pelo y se queda pegado a la pared. Unos pocos electrones cambiaron de lugar y ya hay fuerza a distancia, sin nada que toque. Esa misma fuerza mantiene unida la materia, mueve la corriente de tus circuitos y puede matar un chip desde la punta de tu dedo.

Para trabajar con ella se inventó una idea poderosa: el **campo**. Una carga cambia el espacio a su alrededor, y las demás responden a lo que encuentran donde están.`,
teoria: R`
## Carga y ley de Coulomb
La carga viene en paquetes de $e=1{,}602\times10^{-19}$ C y **se conserva**: solo se mueve de un lugar a otro.
$$ F=k\frac{|q_1q_2|}{r^2},\qquad k=\frac1{4\pi\varepsilon_0}=8{,}99\times10^9\ \text{N·m²/C²} $$ # Iguales se repelen, contrarias se atraen, a lo largo de la recta que las une.
Un culombio es enorme: dos cargas de 1 C a un metro se empujarían con el peso de casi un millón de toneladas. En la práctica se manejan nC y µC.

## Campo eléctrico
$$ \mathbf E=\frac{\mathbf F}{q}=k\frac{Q}{r^2}\hat{\mathbf r}\quad[\text{V/m}] $$ # Fuerza por unidad de carga en ese punto. Los campos de varias cargas se suman como vectores.
Dentro de un conductor en reposo $E=0$: si no, las cargas libres se moverían. Por eso una caja metálica protege del exterior (**jaula de Faraday**). En las puntas las cargas se aprietan y el campo crece; el aire se rompe cerca de $3\times10^6$ V/m, unos 3 kV por milímetro.

## Gauss: contar líneas
$$ \oint\mathbf E\cdot d\mathbf A=\frac{Q_{dentro}}{\varepsilon_0} $$ # El flujo a través de una superficie cerrada solo depende de lo que encierra.
Con simetría ahorra la integral. Para una placa con carga $\sigma$ por unidad de área, entre dos placas opuestas: $E=\sigma/\varepsilon_0$, uniforme.

## Potencial: energía por carga
$$ V=\frac{U}{q},\qquad\Delta V=-\int\mathbf E\cdot d\mathbf l,\qquad\mathbf E=-\nabla V $$ # Es la altura del paisaje eléctrico. El campo apunta cuesta abajo.
Para una carga puntual $V=kQ/r$. Siempre se mide **entre dos puntos**; "tierra" es solo el punto que decidimos llamar cero. Moverse por una **equipotencial** no cuesta trabajo.

## Capacitancia
$$ C=\frac QV=\varepsilon_r\varepsilon_0\frac Ad,\qquad U=\tfrac12CV^2 $$ # De E = σ/ε₀ y V = E·d, con Q = σA. ε₀ = 8,85×10⁻¹² F/m.
Un **dieléctrico** entre las placas se polariza, debilita el campo y permite guardar $\varepsilon_r$ veces más carga: 1 en aire, 4,4 en la fibra de una tarjeta, miles en una cerámica.
Un capacitor bloquea la corriente continua porque no hay camino físico, pero deja pasar los **cambios**: $i=C\,dv/dt$.

## Descarga electrostática
Caminar sobre una alfombra puede cargarte a 5–15 kV. Tu cuerpo tiene unos 100 pF: con 8 kV son $\frac12CV^2=3{,}2$ mJ, que pasan por un transistor en nanosegundos. No lo sientes por debajo de 3 kV, pero la compuerta de un MOSFET se perfora con unos 20 V.
!uso Manilla a tierra **a través de 1 MΩ**: descarga el cuerpo en microsegundos y limita la corriente si tocas un voltaje peligroso.`,
form: [[R`F=k|q_1q_2|/r^2`, 'Coulomb'], [R`E=V/d`, 'Campo entre placas'], [R`C=\varepsilon_r\varepsilon_0A/d`, 'Capacitor de placas'], [R`U=\frac12CV^2`, 'Energía guardada']],
ejemplo: { t: 'Un botón táctil capacitivo', d: { D: 12, d: 1.5, er: 4.4, V: 3.3, dd: 2 }, c: ({ D, d, er, V, dd }) => { const A = Math.PI * (D / 2000) ** 2, C0 = (er * 8.854e-12 * A) / (d / 1000), Cf = (er * 8.854e-12 * A) / (dd / 1000); return { A: A * 1e6, C0: C0 * 1e12, Cf: Cf * 1e12, t: (C0 + Cf) * 1e12, p: (100 * Cf) / C0, Q: C0 * V * 1e12, E: V / (d / 1000), n: (C0 * V) / 1.602e-19 / 1e6 }; }, x: R`
**Datos.** Un disco de cobre de {{D}} mm sobre una tarjeta de {{d}} mm ($\varepsilon_r={{er}}$) con plano de tierra debajo. Se carga a {{V}} V. Encima, un plástico de {{dd}} mm con $\varepsilon_r$ parecido.
**Incógnita.** ¿Cuánto cambia la capacitancia al poner el dedo?

**Sin dedo.** $A=\pi D^2/4={{A:1}}$ mm².
$$ C_0=\varepsilon_r\varepsilon_0\frac Ad={{C0:2}}\ \text{pF} $$
**Con dedo.** El dedo es un conductor conectado débilmente a tierra: forma otro capacitor en paralelo a través del plástico, $C_f={{Cf:2}}$ pF. Total: {{t:2}} pF.
**Interpretación.** La señal es un cambio de {{p:0}} %, unos pocos picofaradios. Se mide el tiempo de carga miles de veces y se promedia. La carga total son {{Q:1}} pC, cerca de {{n:0}} millones de electrones. Sin plano de tierra debajo, $C_0$ sería menor y el cambio relativo mayor; por eso muchos diseños lo quitan o lo vuelven una rejilla.
!aprox El campo se escapa por los bordes y el dedo no es un disco plano: el valor real difiere, y por eso estos botones se calibran al encender.` },
lab: ['cargas', { q1: 5, q2: -5, d: 8, x: 2, y: 3, ver: 'cam' }, ['Con cargas opuestas, sigue la dirección de las flechas: salen de la positiva y entran en la negativa.', 'Pon las dos cargas iguales y busca el punto donde el campo es cero.', 'Cambia a potencial: las zonas donde el color cambia más rápido son donde el campo es más fuerte.']],
ej: [
{ n: 1, g: (r) => ({ A: r.e(4, 100, 4), d: r.e(0.05, 0.5, 0.05), er: r.e(2, 10), V: r.e(5, 50, 5) }), x: d => `Dos láminas de ${d.A} cm² están separadas ${f(d.d)} mm por un aislante de $\\varepsilon_r=${d.er}$ y conectadas a ${d.V} V. ¿Qué capacitancia tienen y qué campo soporta el aislante?`, p: [['C', '$C$', 'pF'], ['E', '$E$', 'kV/m']], s: ({ A, d, er, V }) => ({ C: ((er * 8.854e-12 * A * 1e-4) / (d / 1000)) * 1e12, E: V / d }), h: ['1 cm² = 10⁻⁴ m².', '$E=V/d$.'], y: R`$C=\varepsilon_r\varepsilon_0A/d={{C:1}}$ pF. $E=V/d={{E:1}}$ kV/m.`, m: [[(d, s) => ({ C: s.C / d.er }), 'Falta multiplicar por la constante del dieléctrico.']] },
{ n: 2, g: (r) => ({ a: r.e(2, 9), b: r.e(2, 9), d: r.e(4, 12, 2) }), x: 'Dos cargas de +{{a}} µC y +{{b}} µC están a {{d}} cm. ¿Con qué fuerza se repelen? ¿Cuánto vale el campo en el punto medio?', p: [['F', '$F$', 'N'], ['E', '$|E|$', 'MV/m', 0.03]], piso: { E: 0.3 }, s: ({ a, b, d }) => ({ F: (8.99e9 * a * b * 1e-12) / (d / 100) ** 2, E: (8.99e9 * Math.abs(a - b) * 1e-6) / (d / 200) ** 2 / 1e6 }), h: ['En el medio los dos campos apuntan en sentidos opuestos.', 'La distancia al punto medio es $d/2$.'], y: R`$F=kq_1q_2/d^2={{F:2}}$ N. En el medio se restan: $E=k\frac{|q_1-q_2|}{(d/2)^2}={{E:2}}$ MV/m.`, m: [[({ a, b, d }) => ({ E: (8.99e9 * (a + b) * 1e-6) / (d / 200) ** 2 / 1e6 }), 'Los campos de dos cargas iguales se oponen en el medio: se restan.']] },
{ n: 3, g: (r) => ({ kV: r.e(2, 15), Cb: r.e(80, 200, 20), Cg: r.de([1, 2.2, 4.7, 10, 22, 47, 100]) }), x: d => `Una persona de ${d.Cb} pF cargada a ${d.kV} kV toca la entrada de un circuito que tiene un capacitor de protección de ${f(d.Cg)} nF a tierra. La carga se reparte entre los dos. ¿A qué voltaje queda la entrada? ¿Qué porcentaje de la energía inicial queda guardada?`, p: [['V', '$V$', 'V'], ['p', 'Energía', '%']], s: ({ kV, Cb, Cg }) => { const V = (kV * 1000 * Cb) / (Cb + Cg * 1000); return { V, p: (100 * Cb) / (Cb + Cg * 1000), E: 0.5 * Cb * 1e-12 * (kV * 1000) ** 2 * 1000 }; }, h: ['La carga $Q=C_bV_0$ se conserva.', 'Al juntarse quedan en paralelo: $V=Q/(C_b+C_g)$.'], y: R`$V=\frac{C_bV_0}{C_b+C_g}={{V:0}}$ V. Energía restante: $\frac{C_b}{C_b+C_g}={{p:2}}$ %. El resto de los {{E:2}} mJ se fue en la chispa y las resistencias.`, m: [[({ kV, Cb, Cg }) => ({ V: kV * 1000 * Math.sqrt(Cb / (Cb + Cg * 1000)) }), 'Conservaste la energía. Lo que se conserva es la carga.']] },
],
falla: { t: 'tarjetas que mueren solo en invierno', x: 'En un taller con piso de alfombra, uno de cada veinte módulos con MOSFET sale dañado: la compuerta queda en corto. Solo pasa en los meses secos. En verano, casi nunca.', q: '¿Qué está ocurriendo?', l: ['El frío agrieta el silicio', 'Descargas electrostáticas de las personas: el aire seco no deja escapar la carga', 'La alfombra conduce corriente de la red', 'El proveedor cambia de lote en invierno'], ok: 1, si: 'Con aire seco una persona alcanza decenas de kilovoltios sin notarlo. Hace falta manilla, tapete disipativo y empaque antiestático.', no: ['El silicio trabaja sin problema bajo cero.', '', 'Una alfombra es aislante; el problema es justamente que acumula carga.', 'No explicaría que el daño sea siempre en la compuerta.'] },
preg: [
{ q: 'Triplicas la distancia entre dos cargas. ¿Qué pasa con la fuerza?', o: ['Baja a un tercio', 'Baja a un noveno', 'Baja a un sexto', 'No cambia'], ok: 1, si: 'Cae con el cuadrado.', no: 'La distancia está al cuadrado en el denominador.' },
{ q: '¿Por qué dentro de un auto metálico estás a salvo de un rayo?', o: ['Porque las llantas aíslan', 'Porque las cargas se acomodan en la superficie y el campo adentro es cero', 'Porque el metal absorbe la energía', 'Porque el rayo busca objetos altos'], ok: 1, si: 'Es una jaula de Faraday.', no: 'Un rayo que cruzó kilómetros de aire no se detiene por unos centímetros de caucho.' },
{ q: 'Separas las placas de un capacitor cargado y **desconectado**. ¿Qué pasa con el voltaje?', o: ['Baja', 'No cambia', 'Sube', 'Se vuelve cero'], ok: 2, si: 'La carga no puede irse, $C$ baja y $V=Q/C$ sube. La energía extra la puso tu mano al separarlas. Es el principio del micrófono de condensador.', no: 'Fíjate en qué se conserva: está desconectado, así que la carga.' },
],
explica: { q: 'Explica qué es el voltaje comparándolo con la altura de una montaña y por qué solo tiene sentido entre dos puntos.', claves: ['El voltaje es energía por cada unidad de carga.', 'Como la altura, siempre se mide respecto a un nivel elegido.', 'Las cargas positivas tienden a "bajar" y las negativas al revés.', 'El campo es la pendiente: donde el voltaje cambia rápido, la fuerza es grande.'] },
uso: R`
- **Sensores capacitivos:** miden nivel, toque y proximidad a través de $C$.
- **Protección ESD:** diodos en cada conector y cuidado al manipular.
- **Distancias de aislamiento:** a más voltaje, más separación entre pistas.
- **MOSFET:** es un transistor gobernado por un campo, no por una corriente.`,
ref: [['serway', 'Campo eléctrico, ley de Gauss, potencial y capacitancia'], ['griffiths', 'Electrostática']],
};
