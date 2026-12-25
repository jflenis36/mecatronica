// Proyecto 1. Circuitos inteligentes: una estación que mide, decide y actúa.
const R = String.raw;
export default {
  labs: ['circuito', 'sensor', 'adc', 'transistor', 'diodo', 'pwm', 'pcb'],
  fases: [
    { t: 'Objetivo', x: R`
Construir una **estación térmica**: mide una temperatura, decide, mueve un ventilador y avisa si algo va mal. Es pequeña a propósito. Lo que se evalúa no es que funcione una tarde, sino que **sepas por qué funciona** y qué pasa cuando no.
| Requisito | Valor | Cómo se comprueba |
|-|-|-|
| Rango de medida | 10 a 60 °C | contra un termómetro de referencia |
| Error máximo | ±1 °C, tras calibrar | 5 puntos repartidos en el rango |
| Regulación | 40 ± 1,5 °C con una carga que calienta | registro de 15 minutos |
| Fallo de sensor | ventilador al máximo y alarma en menos de 2 s | desconectar y cortocircuitar el sensor |
| Alimentación | 12 V, menos de 1 A | medida con multímetro |
!ojo Todo el proyecto trabaja a 12 V o menos. No conectes nada a la red eléctrica: usa una fuente cerrada y comprada.`, h: ['Los requisitos reescritos con tus palabras y con tus propios límites', 'Una frase que diga qué **no** hará tu estación'] },
    { t: 'Diseño', x: R`
Antes de elegir piezas, decide la forma del sistema. Dibuja tres alternativas y compáralas con los mismos criterios.
|Medir|termistor NTC con divisor, sensor digital, RTD con amplificador|
|Decidir|comparador con histéresis, microcontrolador|
|Actuar|todo o nada, PWM|
**Preguntas que tu elección debe contestar:**
1. ¿Qué error aporta el sensor en 40 °C, y qué error aporta el conversor?
2. ¿Qué ocurre en tu diseño si el cable del sensor se rompe? ¿Y si se cortocircuita?
3. ¿Qué estado tiene el ventilador mientras el microcontrolador arranca?`, h: ['Tabla comparativa de tres alternativas con criterio, peso y nota', 'La alternativa elegida y la razón que más te costó aceptar'] },
    { t: 'Modelado', x: R`
**La medida.** Con un NTC de coeficiente β y resistencia $R_{25}$ en un divisor con $R_f$:
$$ R(T)=R_{25}\,e^{\beta\left(\frac1T-\frac1{298{,}15}\right)},\qquad V=V_{cc}\frac{R_f}{R_f+R(T)} $$ # T en kelvin. Si pones el NTC abajo, la fracción cambia: deduce tú la tuya.
La mejor sensibilidad alrededor de un punto aparece cuando $R_f$ es parecida a $R$ en ese punto. Compruébalo derivando.
**La planta.** Una caja con capacidad térmica $C$, una carga que entrega $P$ vatios y un ventilador que cambia la resistencia térmica:
$$ C\,\dot T=P-\frac{T-T_{amb}}{R_{th}(u)} $$ # u: ciclo del PWM. Identifica C y Rth con un escalón, no con una tabla.
**La decisión.** Con regulación todo o nada, el periodo de oscilación lo fija la histéresis; con PWM, la ganancia.`, h: ['Tu $R_f$ con la cuenta que la justifica', 'Curva de sensibilidad (mV/°C) de 10 a 60 °C', 'Valores de $C$ y $R_{th}$ estimados, con su incertidumbre'] },
    { t: 'Componentes y materiales', x: R`
Escribe la lista **con la especificación que importa** antes de buscar una tienda. Para cada pieza: valor límite, valor de trabajo y margen.
| Función | Lo que debes verificar |
|-|-|
| Transistor del ventilador | corriente de arranque del motor, $V_{GS}$ con la que **de verdad** conduce a 3,3 V, disipación |
| Diodo de rueda libre | corriente de pico, velocidad si hay PWM |
| Regulador | caída × corriente = calor |
| Condensadores | voltaje de trabajo, cerca de cada chip |
| Protoboard, caja, cable | sección del cable para 1 A |
**Sin comprar nada:** los laboratorios de esta página cubren cada bloque, y un simulador de circuitos gratuito permite probar el conjunto.`, h: ['Lista de materiales con límite, trabajo y margen', 'Cálculo de disipación del transistor y del regulador'] },
    { t: 'Diagramas', x: R`
Tres dibujos, cada uno con un propósito distinto:
1. **Bloques:** qué hace cada parte y qué señal pasa entre ellas, con voltaje y corriente.
2. **Esquemático:** todos los componentes, valores y nombres de red. Alimentación arriba, tierra abajo, señal de izquierda a derecha.
3. **Estados:**
:::text
 [ARRANQUE] --lectura válida--> [REGULAR] --T > límite--> [ALARMA]
      |                            |  ^                      |
      +--lectura inválida--> [FALLO DE SENSOR] <--inválida---+
:::
Cada flecha necesita una condición que se pueda programar. "Si algo va mal" no es una condición.`, h: ['Diagrama de bloques con señales y niveles', 'Esquemático completo con valores', 'Diagrama de estados con condición en cada transición'] },
    { t: 'Código', x: R`
El esqueleto trae la estructura; las decisiones son tuyas.
:::c
const uint32_t T_MUESTRA = 100;      // ms: ¿es suficiente para tu planta?
enum Estado { ARRANQUE, REGULAR, ALARMA, FALLO };

float leeTemperatura(bool &valida) {
  // TÚ: promedia varias lecturas, convierte a resistencia y a °C.
  // TÚ: ¿qué valores del conversor son físicamente imposibles? Eso define "valida".
}
float controla(float ref, float T, float dt) {
  // TÚ: P, PI o histéresis. Si usas integral, ¿qué pasa cuando la salida se satura?
}
void loop() {
  static uint32_t antes = 0;
  if (millis() - antes < T_MUESTRA) return;   // sin delay()
  antes += T_MUESTRA;
  // TÚ: máquina de estados. Una sola función escribe el PWM.
}
:::
Reglas: nada de ¦delay()¦ en el bucle, ninguna constante sin nombre, y cada estado se puede provocar a mano.`, h: ['Programa con tus huecos completos, explicado función por función', 'Prueba en la que provocas cada estado a propósito'] },
    { t: 'Construcción', x: R`
**Primero, simulado.** Pasa por los siete laboratorios de esta página con los valores **de tu diseño**. Lo que no funcione aquí tampoco lo hará en la mesa.
**Después, por etapas.** Cada una se prueba antes de montar la siguiente:
1. Alimentación sola: mide voltaje, y corriente en vacío.
2. Sensor y conversor: compara con la curva que calculaste.
3. Transistor con una resistencia de carga, sin motor.
4. Motor con diodo. Mira el pico con y sin él, si tienes osciloscopio.
5. Todo junto.
!ojo Fuente con límite de corriente al mínimo que necesite. Si algo huele o quema, corta primero y piensa después.`, h: ['Las siete simulaciones hechas con tus valores', 'Medida de cada etapa contra lo calculado', 'Fotos o dibujo del montaje final (opcional si solo simulas)'] },
    { t: 'Pruebas', x: R`
| Prueba | Procedimiento | Se acepta si |
|-|-|-|
| Exactitud | 5 temperaturas, subiendo y bajando | error ≤ 1 °C en todas |
| Regulación | 15 min con la carga encendida | 95 % del tiempo dentro de ±1,5 °C |
| Perturbación | tapar la salida de aire 60 s | vuelve sola en menos de 3 min |
| Cable roto | desconectar el sensor | alarma y ventilador al máximo en < 2 s |
| Cortocircuito | unir los cables del sensor | igual |
| Corte de energía | apagar y encender | arranca en estado seguro |
Escribe el resultado **que esperas** antes de medir.`, h: ['Las seis pruebas con resultado esperado y medido', 'Una prueba que fallaste y qué cambiaste'] },
    { t: 'Diagnóstico', x: R`
Provoca estos fallos y aprende a reconocerlos por el síntoma. Tapa la segunda columna y contesta tú primero.
| Síntoma | Sospechosos |
|-|-|
| La lectura salta varios grados al arrancar el motor | tierra compartida, falta de desacoplo, cable largo |
| Lectura correcta en frío y mala en caliente | autocalentamiento del NTC, β equivocada |
| El transistor quema y el motor apenas gira | $V_{GS}$ insuficiente: trabaja en zona lineal |
| El micro se reinicia al encender el motor | caída de la alimentación, falta de diodo |
| La temperatura oscila cada vez más | demasiada ganancia, muestreo lento, retardo del aire |`, h: ['Tres fallos provocados, con síntoma, medida que lo delata y arreglo'] },
    { t: 'Resultados y documentación', x: R`
El informe cabe en cuatro páginas. Si alguien que no te conoce puede repetirlo, aprobaste.
1. Requisitos y si se cumplieron, con número e incertidumbre.
2. Esquemático y lista de materiales.
3. Las tres decisiones que importaron y sus alternativas.
4. Gráfica de 15 minutos con la perturbación marcada.
5. Lo que harías distinto.
**Para darlo por aprobado:** explica en voz alta, sin mirar, el camino de la señal desde el calor hasta la pala del ventilador, como a alguien sin formación técnica.`, h: ['Informe con los cinco puntos', 'Explicación propia grabada o escrita de principio a fin'] },
  ],
};
