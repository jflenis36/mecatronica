import { fmt as f } from '../../nucleo/evaluador.js';
const R = String.raw;
export default {
idea: R`
Un robot necesita **conocerse**. ¿Cuánto mide mi antebrazo? ¿Hasta dónde gira mi codo? ¿Cuánto peso? Tú lo aprendiste chocándote con los muebles. A un robot se lo damos por escrito, en un solo archivo.

De ese archivo beben todos: el que dibuja, el que simula, el que planea y el que controla. Si miente, mienten todos a la vez.`,
teoria: R`
## Eslabones y articulaciones
URDF es XML: un **árbol** de ¦link¦ unidos por ¦joint¦.
:::xml
<link name="brazo">
  <visual>
    <origin xyz="0.15 0 0" rpy="0 1.5708 0"/>
    <geometry><cylinder radius="0.02" length="0.30"/></geometry>
  </visual>
  <collision>
    <origin xyz="0.15 0 0" rpy="0 1.5708 0"/>
    <geometry><cylinder radius="0.025" length="0.30"/></geometry>
  </collision>
  <inertial>
    <origin xyz="0.15 0 0"/>
    <mass value="0.40"/>
    <inertia ixx="0.00008" iyy="0.00304" izz="0.00304" ixy="0" ixz="0" iyz="0"/>
  </inertial>
</link>
<joint name="hombro" type="revolute">
  <parent link="base"/><child link="brazo"/>
  <origin xyz="0 0 0.10" rpy="0 0 0"/>
  <axis xyz="0 1 0"/>
  <limit lower="-1.57" upper="1.57" effort="12" velocity="3.0"/>
  <dynamics damping="0.1" friction="0.05"/>
</joint>
:::
|**visual**|lo que se ve: puede ser una malla detallada|
|**collision**|lo que choca: formas **simples** y un poco más grandes|
|**inertial**|lo que pesa: sin esto no hay simulación creíble|
Tipos: ¦revolute¦ (con límites), ¦continuous¦, ¦prismatic¦, ¦fixed¦, ¦floating¦, ¦planar¦.
El **origen** de la articulación es la transformación del padre al hijo con $q=0$; el **eje** se expresa en el marco de la articulación.

## Inercias: donde todos se equivocan
| Forma | $I$ respecto a su centro |
|-|-|
| Caja $a\times b\times c$ | $I_x=\tfrac m{12}(b^2+c^2)$ |
| Cilindro, eje $z$ | $I_z=\tfrac12mr^2,\ I_x=\tfrac m{12}(3r^2+h^2)$ |
| Esfera | $\tfrac25mr^2$ |
Van en kg·m², respecto al **centro de masa**. Una inercia de 1 en una pieza de 100 g es la causa número uno de robots simulados que tiemblan o salen volando.

## Xacro: no repetir
Variables, cuentas y macros que generan el URDF:
:::xml
<xacro:property name="r" value="0.0325"/>
<xacro:macro name="rueda" params="lado y">
  <link name="rueda_${'${'}lado}"> ... </link>
  <joint name="eje_${'${'}lado}" type="continuous">
    <parent link="base_link"/><child link="rueda_${'${'}lado}"/>
    <origin xyz="0 ${'${'}y} ${'${'}r}" rpy="${'${'}-pi/2} 0 0"/>
    <axis xyz="0 0 1"/>
  </joint>
</xacro:macro>
<xacro:rueda lado="izq" y="0.075"/>
<xacro:rueda lado="der" y="-0.075"/>
:::

## Lo que URDF no puede
Lazos cerrados (cuatro barras, delta): se aproxima con ¦mimic¦ o se usa SDF. Un hijo tiene un solo padre.

## Comprobar
:::bash
xacro robot.urdf.xacro > robot.urdf && check_urdf robot.urdf
ros2 launch urdf_tutorial display.launch.py model:=robot.urdf.xacro
:::
El segundo abre deslizadores para mover cada articulación. ¿Gira hacia donde esperas? ¿Se separan las piezas?

## Quién lo usa
¦robot_state_publisher¦ combina URDF + ¦/joint_states¦ y publica toda la TF: es la **cinemática directa** hecha servicio.`,
form: [[R`I_x=\frac m{12}(b^2+c^2)`, 'Caja'], [R`I_z=\frac12mr^2`, 'Cilindro, sobre su eje'], [R`I_x=\frac m{12}(3r^2+h^2)`, 'Cilindro, transversal'], [R`T=T_{origen}\,R(\hat a,q)`, 'Articulación en URDF']],
ejemplo: { t: 'Describir un brazo de dos eslabones sin mentir', d: { m: 0.4, r: 0.02, L: 0.3, z0: 0.1, q1: -30, q2: 45, L2: 0.25, Im: 1 }, c: ({ m, r, L, z0, q1, q2, L2, Im }) => { const D = Math.PI / 180, Ia = 0.5 * m * r * r, It = (m / 12) * (3 * r * r + L * L), a = q1 * D, b = (q1 + q2) * D; return { Ia, It, x1: L * Math.cos(a), z1: z0 - L * Math.sin(a), x: L * Math.cos(a) + L2 * Math.cos(b), z: z0 - L * Math.sin(a) - L2 * Math.sin(b), rz: Im / It, Id: It + m * (L / 2) ** 2, t: m * 9.81 * (L / 2), w: Math.sqrt((m * 9.81 * (L / 2)) / (It + m * (L / 2) ** 2)) / 2 / Math.PI, wm: Math.sqrt((m * 9.81 * (L / 2)) / (Im + m * (L / 2) ** 2)) / 2 / Math.PI }; }, x: R`
**Eslabón.** Cilindro de {{m}} kg, radio {{r}} m, largo {{L}} m, acostado sobre $x$.
**Inercias en su centro:**
- Sobre su eje ($x$): $\tfrac12mr^2={{Ia:5}}$ kg·m².
- Transversales ($y$, $z$): $\tfrac m{12}(3r^2+h^2)={{It:5}}$ kg·m².
Son **38 veces** distintas. Ponerlas iguales "porque es más fácil" cambia el movimiento.
**Comprobar la escala.** Si alguien escribe 1 en lugar de {{It:3}}, exagera {{rz:0}} veces.
**Una prueba honrada.** El eslabón colgado libre debe oscilar a
$$ f=\frac{1}{2\pi}\sqrt{\frac{mg\,L/2}{I_c+m(L/2)^2}}={{w:2}}\ \text{Hz} $$
Con inercia 1, a {{wm:2}} Hz. Suelta el brazo en el simulador y cronometra: si no coincide, el URDF miente.
**La cinemática.** Hombro a {{z0}} m, eje $y$; $q=({{q1}}^\circ,\ {{q2}}^\circ)$. Girar **positivo sobre $y$ baja** el brazo (regla de la mano derecha):
- Codo: $x=0{,}3\cos(-30^\circ)={{x1:3}}$, $z=0{,}1-0{,}3\operatorname{sen}(-30^\circ)={{z1:3}}$ m.
- Punta: ({{x:3}}, {{z:3}}) m.
Mira la TF en RViz: debe decir lo mismo.
**Interpretación.** El URDF es un modelo, y como todo modelo se **valida** con cuentas a mano, no por cómo se ve.` },
lab: ['manipulador', { m: 'dir', q1: 20, q2: 70, q3: -50, q4: 10, q5: 50, q6: 0, x: 0.5, y: 0.15, z: 0.35, pit: 180, ma: true }, ['Mueve una articulación a la vez: anota eje y signo como los pondrías en un URDF.', '¿Qué articulaciones tendrían límites y cuáles serían continuas?', 'Mira los marcos: cada uno es un <joint>.']],
ej: [
{ n: 1, g: (r) => ({ m: r.e(1, 50) / 10, a: r.e(5, 40, 5), b: r.e(5, 40, 5), c: r.e(2, 20) }), x: d => `Una caja de ${f(d.m, 1)} kg mide ${d.a}×${d.b}×${d.c} cm (x, y, z). ¿Qué valores de ixx e izz van en el URDF?`, p: [['x', 'ixx', '×10⁻³ kg·m²'], ['z', 'izz', '×10⁻³ kg·m²']], s: ({ m, a, b, c }) => ({ x: (m / 12) * (b * b + c * c) / 10, z: (m / 12) * (a * a + b * b) / 10 }), h: ['$I_x=\\tfrac m{12}(b^2+c^2)$, en metros.'], y: R`{{x:3}} y {{z:3}} (×10⁻³).`, m: [[({ m, a, b, c }) => ({ x: (m / 12) * a * a / 10, z: (m / 12) * c * c / 10 }), 'Se usan las dos dimensiones **perpendiculares** al eje.']] },
{ n: 2, g: (r) => ({ a: r.e(10, 50, 5), b: r.e(10, 50, 5), h: r.e(5, 40, 5), p: r.e(-60, 60, 10), q: r.e(-90, 90, 10) }), x: 'Un hombro está a {{h}} cm del suelo y gira sobre $+y$; el brazo mide {{a}} cm sobre $x$ y el antebrazo {{b}} cm, con otra articulación sobre $+y$. Con $q_1={{p}}°$ y $q_2={{q}}°$, ¿dónde está la punta (x, z)?', p: [['x', '$x$', 'cm'], ['z', '$z$', 'cm']], piso: { x: 0.3, z: 0.3 }, s: ({ a, b, h, p, q }) => { const D = Math.PI / 180; return { x: a * Math.cos(p * D) + b * Math.cos((p + q) * D), z: h - a * Math.sin(p * D) - b * Math.sin((p + q) * D) }; }, h: ['Un giro positivo sobre $y$ lleva $x$ hacia $-z$.'], y: R`({{x:1}}, {{z:1}}) cm.`, m: [[({ a, b, h, p, q }) => { const D = Math.PI / 180; return { z: h + a * Math.sin(p * D) + b * Math.sin((p + q) * D) }; }, 'Mano derecha: girar positivo sobre $y$ **baja** la punta.']] },
{ n: 3, g: (r) => ({ m: r.e(5, 40, 5) / 10, R: r.e(2, 6), L: r.e(20, 60, 5), F: r.e(2, 9) }), x: d => `Un eslabón cilíndrico de ${f(d.m, 1)} kg, radio ${d.R} cm y largo ${d.L} cm gira por un extremo (eje transversal). ¿Inercia respecto a su centro, inercia respecto al eje y frecuencia de oscilación pequeña al colgarlo?`, p: [['c', 'En el centro', '×10⁻³ kg·m²'], ['e', 'En el eje', '×10⁻³ kg·m²'], ['f1', 'Frecuencia', 'Hz']], s: ({ m, R, L }) => { const a = R / 100, l = L / 100, c = (m / 12) * (3 * a * a + l * l), e = c + (m * l * l) / 4; return { c: c * 1000, e: e * 1000, f1: Math.sqrt((m * 9.81 * l) / 2 / e) / 2 / Math.PI }; }, h: ['Steiner: $I_c+m(L/2)^2$.', '$\\tfrac1{2\\pi}\\sqrt{mgL/2I}$.'], y: R`{{c:2}} y {{e:2}} (×10⁻³); {{f1:3}} Hz.`, m: [[({ m, R, L }) => ({ e: (m / 12) * (3 * (R / 100) ** 2 + (L / 100) ** 2) * 1000 }), 'Falta trasladar el eje con Steiner. (En el URDF, en cambio, va la del centro.)']] },
],
falla: { t: 'un robot que sale disparado al simular', x: 'El robot se ve perfecto en RViz. En Gazebo, al dar "play", vibra y sale volando. Las ruedas tocan el suelo desde el inicio y la caja de colisión de la base está 1 cm metida dentro de las ruedas.', q: '¿Qué dos cosas se revisan?', l: ['Colores y mallas', 'Colisiones que se interpenetran y masas o inercias absurdas', 'La versión de RViz', 'El nombre del robot'], ok: 1, si: 'El motor físico empuja con fuerza enorme para separar lo que está encajado. RViz solo dibuja: no usa ni colisión ni inercia.', no: ['No afectan la física.', '', 'RViz funciona bien.', 'No.'] },
preg: [
{ q: 'La geometría de colisión debe ser…', o: ['la malla más detallada', 'simple y ligeramente mayor', 'invisible siempre', 'opcional para simular'], ok: 1, si: 'Miles de comprobaciones por segundo.', no: '¿Cuántos triángulos hay que probar?' },
{ q: 'Un mecanismo de cuatro barras en URDF…', o: ['se escribe directo', 'no cabe: es un árbol, no admite lazos', 'usa tres padres', 'usa floating'], ok: 1, si: 'Se aproxima con mimic o se usa SDF.', no: '¿Cuántos padres tendría la última barra?' },
{ q: 'La inercia del URDF se da respecto a…', o: ['el origen del mundo', 'el centro de masa del eslabón', 'la articulación', 'la base'], ok: 1, si: 'Con los ejes del origen inercial.', no: 'Lee qué indica <inertial><origin>.' },
],
explica: { q: 'Explica por qué un robot necesita una descripción escrita de su propio cuerpo.', claves: ['Para saber dónde queda su mano según sus ángulos.', 'Para no chocar consigo mismo.', 'Para simular su peso.', 'Un solo archivo evita que cada programa crea algo distinto.'] },
uso: R`
- **RViz, Gazebo, MoveIt 2, Nav2:** todos lo leen.
- **Exportar desde CAD** (revisando las inercias).
- **Gemelos digitales.**
- **Tu brazo:** describirlo antes de imprimirlo.`,
ref: [['ros2', 'URDF, Xacro y robot_state_publisher'], ['gazebo', 'Modelos y formato SDF'], ['hibbelerdin', 'Momentos de inercia']],
};
