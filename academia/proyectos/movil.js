// Proyecto 3. Robot móvil diferencial con encoders y control de velocidad.
const R = String.raw;
export default {
  labs: ['movil', 'motordc', 'encoder', 'pid', 'odometria', 'imu', 'obstaculos'],
  fases: [
    { t: 'Objetivo', x: R`
Un robot de dos ruedas motrices que **va adonde le dices** y sabe, aproximadamente, dónde está.
| Requisito | Valor |
|-|-|
| Velocidad | 0,4 m/s con ±3 % en régimen |
| Arranque | 0 a 0,4 m/s en menos de 0,6 s, sin patinar |
| Cuadrado de 2 × 2 m | error de cierre menor que 10 cm, a ambos sentidos |
| Rampa | sube 10° con 0,5 kg encima |
| Autonomía | 45 min moviéndose |
| Obstáculo | se detiene a más de 10 cm |
Todo el proyecto se puede completar en simulación; el robot físico es la segunda vuelta.`, h: ['Requisitos con tus números y el motivo de cada uno', 'Presupuesto de masa por subsistema'] },
    { t: 'Diseño', x: R`
**Geometría.** Decide radio de rueda $r$, vía $b$ y dónde va el centro de masa.
- Ruedas grandes: superan umbrales; pierden resolución y piden más par.
- Vía ancha: gira con más precisión; pasa por menos sitios.
- Centro de masa: cerca del eje motriz, para que haya agarre, y **bajo**. ¿Qué pasa al frenar?
**Rueda loca:** una bola mete menos perturbación que una rueda con giro excéntrico. ¿Por qué?
**Tres apoyos**, no cuatro: con cuatro rígidos, una rueda motriz puede quedar en el aire.`, h: ['Croquis acotado con el centro de masa calculado', 'Comprobación de vuelco al frenar y en la rampa'] },
    { t: 'Modelado', x: R`
**Cinemática:**
$$ v=\frac{r(\omega_d+\omega_i)}2,\qquad\omega=\frac{r(\omega_d-\omega_i)}b $$
**Motor:** corriente, par y velocidad en el peor punto (rampa **y** acelerando):
$$ F=m\,(a+g\operatorname{sen}\alpha+C_{rr}\,g\cos\alpha),\qquad T_{rueda}=\frac{F\,r}{2} $$ # Dos motores. Compara con el límite de agarre: μ por la carga en cada rueda.
**Lazo de velocidad:** el motor se comporta como primer orden, $G(s)=K/(\tau s+1)$. Mide $K$ y $\tau$ con un escalón.
**Odometría:** integra los ticks. Su error crece con la distancia; el de rumbo es el que más duele, porque se convierte en error lateral.`, h: ['Par y velocidad por motor en el peor caso', '$K$ y $\\tau$ de cada motor, medidos o simulados', 'Resolución de distancia y de ángulo por tick'] },
    { t: 'Componentes y materiales', x: R`
| Pieza | Decide con |
|-|-|
| Motorreductores con encoder | punto de trabajo al 50 % del par máximo o menos |
| Puente H | corriente de **bloqueo**, no la nominal; caída de voltaje |
| Batería | energía = potencia media × tiempo / 0,8; corriente pico |
| Microcontrolador | dos lecturas de cuadratura por hardware, dos PWM, I²C, UART |
| IMU, sensores de distancia | rango, tasa, zona ciega |
| Chasis | placa que no flexione: el eje debe quedar recto |
!ojo Las baterías de litio exigen cargador específico, protección y supervisión al cargar. Una pinchada o hinchada no se vuelve a usar.`, h: ['Lista de materiales con margen en corriente y par', 'Balance de energía: autonomía estimada'] },
    { t: 'Diagramas', x: R`
:::text
 Batería ─┬─ fusible ─ interruptor ─┬─ puente H ─ motores
          │                         └─ regulador 5 V ─ micro, sensores
 Encoders ─→ micro ─→ PWM            (tierra en estrella: un solo punto)
:::
**Control, en capas:**
:::text
 (v, ω) ─→ cinemática inversa ─→ [PI rueda izq] ─→ PWM ─→ motor
                             └─→ [PI rueda der] ─→ PWM ─→ motor
 encoders ─→ velocidad ─┘        └─→ odometría ─→ (x, y, θ)
:::
Completa con periodos: ¿cada cuánto corre cada bloque y por qué el interno debe ser más rápido?`, h: ['Esquema de potencia con fusible y secciones de cable', 'Diagrama de control con el periodo de cada bloque'] },
    { t: 'Código', x: R`
:::c
struct Rueda {
  volatile int32_t ticks;      // la escribe el contador o la interrupción
  float ref, vel, integral;
};
void lazoVelocidad(Rueda &r, float dt) {   // 100 Hz, periodo FIJO
  // TÚ: velocidad a partir de ticks. A baja velocidad, ¿qué ruido de cuantización tienes?
  // TÚ: PI con anti-windup y prealimentación de la zona muerta.
}
void odometria(float dSd, float dSi) {
  // TÚ: usa el ángulo a mitad de paso. ¿Cuánto error evita frente a usar el inicial?
}
void vigilante() {
  // TÚ: si no llega una orden en 300 ms, ¿qué haces? ¿Y si un encoder no cuenta con PWM alto?
}
:::
Cuidado con las lecturas de 32 bits compartidas con interrupciones, y con usar ¦millis()¦ para calcular ¦dt¦ de 10 ms.`, h: ['Lazo de velocidad con tu sintonía y la gráfica del escalón', 'Odometría probada con datos inventados cuya respuesta conoces', 'Vigilante de comunicación y de encoder'] },
    { t: 'Construcción', x: R`
**Primero, simulado:** sintoniza en [PID](#/lab/pid) con tu $K$ y $\tau$; recorre el cuadrado en [Odometría](#/lab/odometria) con un radio de rueda 1 % mal.
**Después, en la mesa:**
1. Ruedas en el aire: sentido de giro, signo del encoder, puesta a cero. **Un signo equivocado convierte la realimentación en positiva**: ten el dedo en el interruptor.
2. Una rueda en lazo cerrado. Luego la otra.
3. En el suelo, recto, 1 m. Luego giros de 360°.
4. Sensores y parada.`, h: ['Cuadrado simulado con y sin error de radio', 'Lista de verificación de signos completada'] },
    { t: 'Pruebas', x: R`
| Prueba | Cómo | Se acepta si |
|-|-|-|
| Escalón de velocidad | registrar ref y medida | sobrepaso < 10 %, error < 3 % |
| Carga | empujar con un dinamómetro o subir la rampa | recupera la velocidad |
| Recta de 5 m | 5 veces | dispersión lateral anotada |
| **UMBmark** | cuadrado 4 × 4 m (o 2 × 2), 5 veces a cada lado | separa error de vía y de radios |
| Parada | obstáculo a distancia conocida | > 10 cm, 10 de 10 |
Con los resultados de ambos sentidos se corrige: si el error se repite igual en los dos, es la vía; si se invierte, los radios.`, h: ['Gráfica del escalón de cada rueda', 'Cuadrado antes y después de calibrar, en ambos sentidos'] },
    { t: 'Diagnóstico', x: R`
| Síntoma | Sospechosos |
|-|-|
| Se va siempre a un lado | radios distintos, un motor saturado, rueda loca |
| Zigzaguea | demasiada ganancia, juego en la reductora, retardo del filtro |
| Pierde el rumbo en los giros | vía efectiva mal, deslizamiento |
| Buen control en el aire, malo en el suelo | sintonizado sin carga |
| Encoder cuenta de más con el PWM alto | ruido: cable trenzado, resistencia, filtro |
| Se reinicia al arrancar | caída de batería |`, h: ['Un fallo real o provocado, con la medida que lo confirmó'] },
    { t: 'Resultados y documentación', x: R`
1. Requisitos contra resultados, con dispersión.
2. Parámetros calibrados y su incertidumbre.
3. Repositorio con LÉEME, esquema y versión etiquetada.
4. Video de un cuadrado completo con la odometría dibujada al lado (o la simulación).
5. Qué sensor añadirías primero y qué error corregiría.
**Para darlo por aprobado:** explica cómo sabe el robot dónde está contando vueltas de rueda, y por qué al cabo de un rato se equivoca.`, h: ['Informe y repositorio', 'Explicación propia de la odometría y su deriva'] },
  ],
};
