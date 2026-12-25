# Auditoría del manual original

Se revisaron los 30 capítulos del libro 3D: teoría, ecuaciones, ejemplos numéricos, 90 preguntas, 90 retos y 9 pruebas de física. Se recalculó aparte, con un juego de datos por reto, la respuesta de los que tienen solución única; los demás se comprobaron con sus condiciones.

## Criterio

| Clase | Significado |
| --- | --- |
| 1 | Correcto y suficientemente profundo para su propósito |
| 2 | Correcto pero necesita ampliación |
| 3 | Incompleto |
| 4 | Contiene errores |
| 5 | Requiere reconstrucción |

El libro introduce cada tema desde cero con maquetas animadas. Para ese propósito es sólido. Frente al nivel universitario le faltaban derivaciones completas, ejemplos resueltos, tres niveles de ejercicio y diagnóstico de fallas. Eso vive ahora en las lecciones de la academia; el libro se conserva y enlaza a ellas.

## Errores encontrados y corregidos

| Dónde | Problema | Corrección |
| --- | --- | --- |
| Capítulo 1.5, «El cajón que se traba» | Decía que el largo guiado debe ser al menos el **doble** de la distancia a la fuerza. Es al revés: con μ = 0,25 el mecanismo se traba cuando la distancia pasa del doble del largo guiado, como decía su propia ecuación `2·μ·c/L ≥ 1` y mostraba su maqueta | Texto y ecuaciones reescritos: límite `c = 2·L`, y `c ≤ L` como margen |
| Capítulo 6.2, reto «Calibra el eje» | Con un husillo de 2 mm pedía hasta 4200 rpm a un motor paso a paso, donde ya no tiene torque | Los datos se generan hasta 900 rpm |
| Progreso del libro | Si el dato guardado estaba dañado, el libro lo reemplazaba por uno vacío sin avisar, y los fallos al guardar se callaban | Usa el almacén de la academia: respaldo, copia del texto dañado y aviso visible |
| Progreso del libro | Llegar al último paso contaba como avance sin distinguirlo de saber | Cada capítulo dice qué falta para demostrarlo: temas, preguntas, retos y explicación propia |
| Orden de páginas | Solo leía un dígito de módulo y capítulo | Acepta cualquier número |

## Clasificación por capítulo

| Capítulo | Clase | Qué le faltaba | Dónde se amplía |
| --- | --- | --- | --- |
| 1.1 Vectores | 1 | Distancias a rectas y planos, producto mixto | Vectores; Leyes de Newton |
| 1.2 Cables y poleas | 2 | Cuerpos unidos en movimiento, método matricial | Leyes de Newton; Estática avanzada |
| 1.3 Momentos | 2 | Armaduras, fuerzas internas, trabajo virtual | Estática avanzada |
| 1.4 Centro de masa | 2 | Inercia de masa y equilibrio en 3D | Estática avanzada; Rotación y momento angular |
| 1.5 Fricción | 4, corregido | Curvas y cuerpos unidos con fricción | Leyes de Newton |
| 2.1 Esfuerzo y deformación | 2 | Esfuerzos combinados y estado en 3D | Resistencia de materiales; Elasticidad y plasticidad |
| 2.2 Flexión y torsión | 2 | Deducción de la flexión y combinación de cargas | Resistencia de materiales |
| 2.3 Concentración y pandeo | 2 | Factores que corrigen el límite de fatiga, daño acumulado, mecánica de fractura | Fatiga y fractura; Diseño estructural |
| 2.4 Optimización topológica | 2 | Incertidumbre de cargas y pandeo de piezas delgadas | Diseño estructural |
| 3.1 Eslabonamientos | 2 | Velocidades, síntesis de mecanismos, restricciones no holonómicas | Mecanismos, levas y su cinemática; Grados de libertad |
| 3.2 Engranajes | 2 | Relación de contacto, resistencia del diente, reductores de robot | Engranajes y trenes planetarios |
| 3.3 Poleas y husillos | 2 | Correa plana, cadenas, cables y tendones | Poleas, correas y cadenas |
| 3.4 Rodamientos y ajustes | 2 | Carga equivalente, confiabilidad, precarga, GD&T | Rodamientos; Tolerancias y control geométrico |
| 4.1 CAD paramétrico | 2 | Curvas y sólidos por dentro, inercia | Diseño asistido por computador |
| 4.2 Elementos finitos | 2 | Formulación general y no linealidad | Método de elementos finitos |
| 4.3 Impresión 3D | 2 | Física de la soldadura entre capas y otras tecnologías | Manufactura aditiva |
| 4.4 Materiales e insertos | 2 | Metales, índices de material, ambiente | Ciencia de materiales |
| 5.1 Ohm y Kirchhoff | 2 | Mallas, superposición, Thévenin, puente | Kirchhoff, nodos y mallas |
| 5.2 Multímetro y soldadura | 2 | Osciloscopio, calibración, diseño de tarjetas | Instrumentación electrónica; Diseño de PCB |
| 5.3 Componentes pasivos | 2 | Segundo orden y componentes reales | Circuitos RC, RL y RLC; Resonancia y filtros |
| 5.4 Semiconductores | 2 | Física de la unión, pérdidas de conmutación, IGBT y GaN | Diodos; MOSFET; Fuentes y reguladores |
| 6.1 Motores DC y BLDC | 2 | Dinámica, identificación de constantes, FOC | Motores DC; Motores BLDC |
| 6.2 Servos y paso a paso | 2, un reto corregido | Lazos en cascada, resonancia, comparación | Servomotores y motores paso a paso |
| 6.3 Fuentes y picos | 2 | Par eficaz, regeneración, lazo de una fuente conmutada | Electrónica de potencia; Dimensionamiento de actuadores |
| 7.1 Señales y protocolos | 2 | Errores reales de un ADC, tramas con verificación, CAN | Conversores ADC y DAC; UART, I2C y SPI; Bus CAN |
| 7.2 ESP32 y firmware | 2 | Capas, vigilancia, RTOS, tiempo real | Diseño de firmware confiable; RTOS y concurrencia; Programación en tiempo real |
| 7.3 PID | 2 | Diseño por modelo, márgenes, espacio de estados | Control PID y las lecciones que le siguen |
| 8.1 Arquitectura de PLC | 2 | Lenguajes normalizados y redes | Automatización industrial y PLC; Redes industriales |
| 8.2 Contactores y variadores | 2 | Circuito equivalente, leyes de afinidad | Motores de inducción |
| 8.3 Ladder | 2 | Simplificación booleana, GRAFCET, seguridad funcional | Lenguaje Ladder; GRAFCET; Seguridad robótica |

Ningún capítulo quedó en las clases 3 o 5, y no se eliminó contenido.

## Contenido nuevo

Las lecciones nuevas pasaron su propia revisión: 199 pruebas comprueban que cada ejemplo, ejercicio y procedimiento dé el mismo resultado que se muestra. Al escribirlas se detectaron y corrigieron errores antes de publicar; el más serio fue la fórmula del músculo McKibben en Robótica blanda, donde el factor correcto es `2·cot²θ − 1`.
