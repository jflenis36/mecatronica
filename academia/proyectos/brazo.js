// Proyecto 4. Brazo robótico de tres ejes más muñeca.
const R = String.raw;
export default {
  labs: ['rotacion', 'brazo', 'manipulador', 'trayectoria', 'dinamica', 'impedancia', 'calibra', 'agarre'],
  fases: [
    { t: 'Objetivo', x: R`
Un brazo de sobremesa que toma un cubo de 40 mm y lo coloca donde le digas.
| Requisito | Valor |
|-|-|
| Alcance | 350 mm desde el eje de la base |
| Carga útil | 200 g **además** de la pinza |
| Repetibilidad | ±1 mm |
| Exactitud tras calibrar | ±3 mm en todo el tablero |
| Ciclo | tomar y dejar a 200 mm en menos de 4 s |
| Seguridad | sin corriente no golpea a nadie; límite de fuerza en la punta |
Decide primero si necesitas 3, 4, 5 o 6 grados de libertad. Para poner cubos sobre una mesa, ¿cuál es el mínimo? Justifícalo contando restricciones.`, h: ['Número de grados de libertad con su justificación', 'Requisitos completados con tu espacio de trabajo'] },
    { t: 'Diseño', x: R`
**Longitudes.** Con $L_1$ y $L_2$ el alcance es $L_1+L_2$ y el hueco interior $\lvert L_1-L_2\rvert$. ¿Qué proporción maximiza el área útil para una suma fija?
**Dónde van los motores.** Un motor en el codo pesa sobre el hombro **todo el tiempo**. Alternativas: motor en la base con correa, paralelogramo (como un paletizador), o contrapeso.
**Topes, cableado y calor:** se diseñan ahora, no después.
Compara dos configuraciones: brazo antropomorfo y SCARA. Para esta tarea, ¿cuál exige menos par?`, h: ['Mapa del espacio de trabajo sobre la mesa', 'Comparación de dos arquitecturas con par en el hombro', 'Boceto con motores, topes y recorrido de cables'] },
    { t: 'Modelado', x: R`
**Directa.** Asigna marcos y escribe cada transformación; comprueba con dos posturas que puedas medir con regla.
$$ T_{0n}=T_{01}(q_1)\,T_{12}(q_2)\cdots $$
**Inversa.** Geométrica: primero $q_1$ con $\operatorname{atan2}$, luego el triángulo de $L_1$, $L_2$. Hay dos soluciones de codo: ¿cómo eliges y cómo evitas saltar de una a otra a mitad de camino?
**Jacobiano.** Dónde es singular tu brazo, y qué velocidad articular pide cruzar cerca.
**Estática:** $\tau=J^TF+g(q)$. Evalúa el hombro con el brazo extendido y horizontal: es el caso que elige el motor.
**Dinámica:** Lagrange para dos eslabones. Compara el par de aceleración con el de gravedad: ¿cuál manda en tu ciclo de 4 s?`, h: ['Directa verificada en dos posturas medibles', 'Inversa probada: directa(inversa(p)) = p en 1000 puntos al azar', 'Tabla de par por articulación en el peor caso', 'Mapa de manipulabilidad del tablero'] },
    { t: 'Componentes y materiales', x: R`
| Pieza | Decide con |
|-|-|
| Motores | par continuo ≥ par del peor caso × 1,5–2; velocidad en el punto de trabajo |
| Reducción | juego: 1° en el hombro son 6 mm a 350 mm |
| Sensores | absoluto en la salida, o puesta a cero con final de carrera |
| Rodamientos de cada eje | momento de vuelco, no solo carga radial |
| Estructura | rigidez: calcula la flecha en la punta con la carga |
**Servos de aficionado:** baratos, con zona muerta de 0,3–1° y sin lectura de par. Haz la cuenta de lo que eso significa en la punta antes de comprarlos.`, h: ['Lista de materiales con margen de par', 'Error en la punta por juego y por flexión, sumados'] },
    { t: 'Diagramas', x: R`
1. **Marcos** sobre un dibujo del brazo, con los ejes $z$ en cada giro.
2. **Potencia:** corriente con todos los motores bloqueados a la vez. ¿Aguanta la fuente?
3. **Software:**
:::text
 objetivo (x, y, z, φ)
   └─ ¿alcanzable? ─ inversa ─ elegir codo ─ trayectoria (quíntica) ─ q_ref(t)
                                              └─ límites de vel. y acel.
 q_ref ─→ [posición] ─→ [velocidad] ─→ [corriente] ─→ motor
            + prealimentación g(q)
:::
4. **Estados de la tarea:** aproximar, bajar, cerrar, comprobar, subir, trasladar, soltar. ¿Qué pasa si "comprobar" dice que no hay nada en la pinza?`, h: ['Marcos dibujados sobre tu brazo', 'Diagrama de estados con recuperación'] },
    { t: 'Código', x: R`
:::py
import numpy as np

def directa(q):
    """Devuelve la matriz 4x4 de la punta."""  # TÚ

def inversa(p, codo=+1):
    """Devuelve q o None si no se alcanza."""
    # TÚ: base con atan2; triángulo con la ley de cosenos.
    # TÚ: ¿qué haces si el coseno sale 1.0000001 por redondeo?

def trayectoria(q0, q1, T, n):
    """Quíntica: velocidad y aceleración cero en los extremos."""  # TÚ

def prueba_ida_y_vuelta(n=1000):
    # TÚ: genera q dentro de límites, directa, inversa, y compara posiciones.
    ...
:::
Escribe **primero** la prueba y después la inversa. Un signo mal en la inversa se ve en segundos aquí, y rompe un servo en la mesa.`, h: ['Cinemática con pruebas automáticas que pasan', 'Trayectoria con gráfica de posición, velocidad y aceleración', 'Programa de tomar y dejar en simulación'] },
    { t: 'Construcción', x: R`
**Primero, simulado:** haz el ciclo completo en [Manipulador](#/lab/manipulador), mide los pares en [Dinámica](#/lab/dinamica) y ajusta la fuerza de la pinza en [Agarre](#/lab/agarre).
**Después:**
1. Un eje solo, con tope mecánico y corriente limitada.
2. Hombro y codo con un peso en la punta: mide corriente y compárala con $J^TF+g(q)$.
3. Puesta a cero repetible: diez veces, y mide la dispersión.
4. Todo el brazo, a 10 % de velocidad.
!ojo Velocidad baja y mano en la parada durante las primeras pruebas. Los dedos quedan fuera del codo **siempre**.`, h: ['Ciclo completo simulado', 'Corriente medida o simulada contra el modelo'] },
    { t: 'Pruebas', x: R`
| Prueba | Cómo | Se acepta si |
|-|-|-|
| Repetibilidad | 30 veces al mismo punto con un comparador o una punta sobre papel | dispersión 3σ ≤ 1 mm |
| Exactitud | 20 puntos de una cuadrícula | error medio y máximo, mapa de errores |
| Calibración | ajustar longitudes y ceros con 10 puntos; medir en **otros** 10 | mejora en los no usados |
| Carga | 200 g extendido 5 min | sin pérdida de posición ni calor excesivo |
| Ciclo | 50 repeticiones | tasa de éxito con intervalo |`, h: ['Mapa de errores antes y después de calibrar', 'Tasa de éxito con intervalo de confianza'] },
    { t: 'Diagnóstico', x: R`
| Síntoma | Sospechosos |
|-|-|
| El error crece con la distancia | cero angular mal, longitud equivocada, flexión |
| Error constante en todas partes | marco de la base o de la herramienta |
| Tiembla al estar quieto y extendido | ganancia alta, juego en la reductora, estructura flexible |
| Se sacude al cruzar una zona | singularidad cercana |
| Llega bien subiendo y mal bajando | juego: la gravedad cambia de lado |
| Gira 350° en vez de −10° | ángulos sin normalizar |`, h: ['Mapa de errores interpretado: qué causa domina y cómo lo sabes'] },
    { t: 'Resultados y documentación', x: R`
1. Requisitos contra resultados.
2. Modelo cinemático con tus marcos y parámetros **calibrados**.
3. Tabla de pares, corriente y temperaturas.
4. Repositorio con pruebas, archivos CAD y lista de materiales.
5. La mejora que más error quitaría por euro.
**Para darlo por aprobado:** explica por qué, sabiendo dónde está la mano, hay a menudo dos formas de doblar el codo, y cómo decide el robot.`, h: ['Informe y repositorio', 'Explicación propia de la cinemática inversa'] },
  ],
};
