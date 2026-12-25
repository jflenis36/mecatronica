<!-- Generado por herramientas/documenta.mjs. No editar a mano. -->
# Currículo

199 lecciones en 10 etapas. Cada una tiene teoría con derivaciones, un ejemplo resuelto, ejercicios de tres niveles con números nuevos, diagnóstico de una falla, evaluación conceptual, explicación propia y referencias. «Libro» indica los capítulos del manual 3D que la introducen.

## 1. Matemáticas y física

El idioma con el que se describe cualquier máquina.

### Matemáticas

| Lección | Archivo | Prerrequisitos | Temas que cubre | Laboratorio | Libro |
| --- | --- | --- | --- | --- | --- |
| Álgebra para ingeniería | `mat-algebra` | ninguno | Aritmética y álgebra | Derivada e integral de una función | · |
| Funciones y geometría analítica | `mat-funciones` | Álgebra para ingeniería | Funciones y geometría analítica | Derivada e integral de una función | · |
| Trigonometría | `mat-trig` | Funciones y geometría analítica | Trigonometría | Vectores en el espacio | · |
| Vectores | `mat-vectores` | Trigonometría | Vectores | Vectores en el espacio | 1.1 |
| Matrices y determinantes | `mat-matrices` | Vectores | Matrices y determinantes | Matriz como transformación | · |
| Álgebra lineal | `mat-lineal` | Matrices y determinantes | Álgebra lineal | Matriz como transformación | · |
| Cálculo diferencial | `mat-derivada` | Funciones y geometría analítica, Trigonometría | Cálculo diferencial | Derivada e integral de una función | · |
| Cálculo integral | `mat-integral` | Cálculo diferencial | Cálculo integral | Derivada e integral de una función | · |
| Cálculo multivariable y derivadas parciales | `mat-multivariable` | Cálculo diferencial, Vectores | Cálculo multivariable, Derivadas parciales | Gradiente y optimización | · |
| Integrales múltiples | `mat-multiples` | Cálculo integral, Cálculo multivariable y derivadas parciales | Integrales múltiples | Cuerpo rígido en el espacio | · |
| Cálculo vectorial | `mat-vectorial` | Integrales múltiples | Cálculo vectorial | Campos vectoriales | · |
| Números complejos | `mat-complejos` | Trigonometría | Números complejos | Plano complejo y fasores | · |
| Ecuaciones diferenciales ordinarias | `mat-edo` | Cálculo integral, Números complejos | Ecuaciones diferenciales ordinarias | Masa, resorte y amortiguador | · |
| Transformada de Laplace | `mat-laplace` | Ecuaciones diferenciales ordinarias | Transformada de Laplace | Polos, Bode y Nyquist | · |
| Series de Fourier | `mat-fourier` | Cálculo integral, Números complejos | Series y análisis de Fourier | Series de Fourier | · |
| Ecuaciones diferenciales parciales | `mat-edp` | Ecuaciones diferenciales ordinarias, Series de Fourier, Cálculo multivariable y derivadas parciales | Ecuaciones diferenciales parciales | Difusión del calor | · |
| Métodos numéricos | `mat-numericos` | Ecuaciones diferenciales ordinarias, Matrices y determinantes | Métodos numéricos | Solución numérica de ecuaciones diferenciales | · |
| Optimización | `mat-optimizacion` | Cálculo multivariable y derivadas parciales, Álgebra lineal | Optimización | Gradiente y optimización | · |
| Probabilidad y estadística | `mat-probabilidad` | Cálculo integral | Probabilidad y estadística | Incertidumbre y Monte Carlo | · |
| Análisis de incertidumbre | `mat-incertidumbre` | Probabilidad y estadística, Cálculo multivariable y derivadas parciales | Análisis de incertidumbre | Incertidumbre y Monte Carlo | · |

### Física

| Lección | Archivo | Prerrequisitos | Temas que cubre | Laboratorio | Libro |
| --- | --- | --- | --- | --- | --- |
| Cinemática | `fis-cinematica` | Cálculo diferencial, Vectores | Cinemática | Tiro con y sin aire | · |
| Leyes de Newton y dinámica | `fis-newton` | Cinemática | Dinámica, Leyes de Newton | Bloque en un plano inclinado | 1.1, 1.2, 1.5 |
| Trabajo y energía | `fis-energia` | Leyes de Newton y dinámica, Cálculo integral | Trabajo y energía | Masa, resorte y amortiguador | · |
| Conservación del momento | `fis-momento` | Leyes de Newton y dinámica | Conservación del momento | Choque de dos discos | · |
| Rotación y momento angular | `fis-rotacion` | Trabajo y energía, Conservación del momento | Rotación y momento angular | Cuerpo rígido en el espacio | · |
| Oscilaciones y vibraciones | `fis-oscilaciones` | Trabajo y energía, Ecuaciones diferenciales ordinarias | Oscilaciones, Vibraciones | Masa, resorte y amortiguador | · |
| Ondas | `fis-ondas` | Oscilaciones y vibraciones | Ondas | Ondas en una cuerda | · |
| Termodinámica y transferencia de calor | `fis-termo` | Trabajo y energía | Termodinámica | Disipador de un componente | · |
| Mecánica de fluidos | `fis-fluidos` | Trabajo y energía | Mecánica de fluidos | Flujo en una tubería | · |
| Electrostática | `fis-electrostatica` | Trabajo y energía, Cálculo vectorial | Electrostática | Campo eléctrico de dos cargas | · |
| Magnetismo | `fis-magnetismo` | Electrostática | Magnetismo | Cuerpo rígido en el espacio | · |
| Inducción y electromagnetismo | `fis-electromagnetismo` | Magnetismo | Electromagnetismo | Espira que gira en un campo | · |
| Óptica y fundamentos de percepción | `fis-optica` | Ondas | Óptica y fundamentos de percepción | Lentes y refracción | · |

## 2. Mecánica, materiales y diseño

La estructura: que resista, que se mueva bien y que se pueda fabricar.

### Mecánica de sólidos y dinámica

| Lección | Archivo | Prerrequisitos | Temas que cubre | Laboratorio | Libro |
| --- | --- | --- | --- | --- | --- |
| Estática avanzada | `mec-estatica` | Leyes de Newton y dinámica, Matrices y determinantes | Estática avanzada | Armaduras | 1.2, 1.3, 1.4 |
| Dinámica de partículas y cuerpos rígidos | `mec-dinamica` | Rotación y momento angular, Álgebra lineal | Dinámica de partículas y cuerpos rígidos | Cuerpo rígido en el espacio | · |
| Resistencia de materiales | `mec-resistencia` | Estática avanzada, Cálculo integral | Resistencia de materiales | Viga: cortante, momento y flecha | 2.1, 2.2 |
| Elasticidad y plasticidad | `mec-elasticidad` | Resistencia de materiales, Álgebra lineal | Elasticidad y plasticidad | Círculo de Mohr | · |
| Ciencia de materiales | `mec-materiales` | Resistencia de materiales | Ciencia de materiales | Ensayo de tracción | 4.4 |
| Fatiga y fractura | `mec-fatiga` | Elasticidad y plasticidad, Ciencia de materiales | Fatiga y fractura | Fatiga de un eje | 2.3 |
| Vibraciones mecánicas | `mec-vibraciones` | Oscilaciones y vibraciones | Vibraciones mecánicas | Masa, resorte y amortiguador | · |
| Análisis modal | `mec-modal` | Vibraciones mecánicas, Álgebra lineal | Análisis modal | Modos de vibración | · |
| Diseño estructural | `mec-estructural` | Elasticidad y plasticidad | Diseño estructural | Pandeo de una columna | 2.4 |
| Método de elementos finitos | `mec-fem` | Elasticidad y plasticidad, Métodos numéricos | Método de elementos finitos | Placa con agujero por elementos finitos | 4.2 |

### Elementos de máquinas

| Lección | Archivo | Prerrequisitos | Temas que cubre | Laboratorio | Libro |
| --- | --- | --- | --- | --- | --- |
| Uniones y elementos de máquinas | `maq-elementos` | Fatiga y fractura | Elementos de máquinas | Unión atornillada | · |
| Engranajes y trenes planetarios | `maq-engranajes` | Estática avanzada | Engranajes, Transmisiones planetarias | Engranajes y planetarios | 3.2 |
| Poleas, correas y cadenas | `maq-transmisiones` | Estática avanzada | Poleas y correas, Cadenas | Correas y poleas | 3.3 |
| Rodamientos | `maq-rodamientos` | Estática avanzada, Probabilidad y estadística | Rodamientos | Vida de un rodamiento | 3.4 |
| Ejes y acoplamientos | `maq-ejes` | Fatiga y fractura | Ejes y acoplamientos | Eje de transmisión | · |
| Resortes | `maq-resortes` | Resistencia de materiales | Resortes | Resorte helicoidal | · |
| Mecanismos, levas y su cinemática | `maq-mecanismos` | Números complejos, Cinemática | Levas y mecanismos, Cinemática de mecanismos | Cuatro barras y biela-manivela | 3.1 |

### Diseño, manufactura y potencia fluida

| Lección | Archivo | Prerrequisitos | Temas que cubre | Laboratorio | Libro |
| --- | --- | --- | --- | --- | --- |
| Diseño asistido por computador | `fab-cad` | Matrices y determinantes | Diseño asistido por computador | Pieza paramétrica | 4.1 |
| Tolerancias y control geométrico | `fab-tolerancias` | Diseño asistido por computador, Probabilidad y estadística | Tolerancias | Tolerancias y ajustes | 3.4 |
| CAM y mecanizado | `fab-cam` | Diseño asistido por computador, Tolerancias y control geométrico | CAM | Parámetros de fresado | · |
| Manufactura aditiva e impresión 3D | `fab-aditiva` | Diseño asistido por computador, Ciencia de materiales | Manufactura aditiva, Impresión 3D | Orientación de impresión | 4.3, 4.4 |
| Neumática | `fab-neumatica` | Mecánica de fluidos, Termodinámica y transferencia de calor | Neumática | Cilindro neumático e hidráulico | · |
| Hidráulica | `fab-hidraulica` | Mecánica de fluidos | Hidráulica | Cilindro neumático e hidráulico | · |

## 3. Electricidad y electrónica

La energía y las señales: conducirlas, transformarlas y medirlas.

### Circuitos

| Lección | Archivo | Prerrequisitos | Temas que cubre | Laboratorio | Libro |
| --- | --- | --- | --- | --- | --- |
| Voltaje, corriente, resistencia y potencia | `ele-fundamentos` | Álgebra para ingeniería | Fundamentos eléctricos, Voltaje, corriente, resistencia y potencia, Ley de Ohm | Circuitos en corriente continua | 5.1 |
| Kirchhoff, nodos y mallas | `ele-kirchhoff` | Voltaje, corriente, resistencia y potencia, Matrices y determinantes | Leyes de Kirchhoff, Análisis nodal y de mallas | Circuitos en corriente continua | 5.1 |
| Circuitos RC, RL y RLC | `ele-transitorios` | Kirchhoff, nodos y mallas, Ecuaciones diferenciales ordinarias | Circuitos RC, RL y RLC | RC, RL y RLC | 5.3 |
| Corriente alterna, fasores e impedancia | `ele-ac` | Circuitos RC, RL y RLC, Números complejos | Corriente alterna, Fasores, Impedancia | RC, RL y RLC | · |
| Resonancia y filtros pasivos | `ele-resonancia` | Corriente alterna, fasores e impedancia | Resonancia | RC, RL y RLC | · |

### Electrónica analógica y digital

| Lección | Archivo | Prerrequisitos | Temas que cubre | Laboratorio | Libro |
| --- | --- | --- | --- | --- | --- |
| Diodos | `eln-diodos` | Kirchhoff, nodos y mallas | Diodos | Rectificador y Zener | 5.4 |
| Transistores bipolares | `eln-bjt` | Diodos | Transistores BJT | Transistor BJT y MOSFET | · |
| MOSFET | `eln-mosfet` | Diodos | MOSFET | Transistor BJT y MOSFET | 5.4 |
| Amplificadores operacionales | `eln-opamp` | Kirchhoff, nodos y mallas | Amplificadores operacionales | Amplificador operacional | · |
| Electrónica analógica: etapas y filtros activos | `eln-analogica` | Amplificadores operacionales, Transistores bipolares, Resonancia y filtros pasivos | Electrónica analógica | Amplificador operacional | · |
| Lógica digital y álgebra booleana | `eln-booleana` | Álgebra para ingeniería | Electrónica digital, Álgebra booleana, Compuertas lógicas | Lógica combinacional | · |
| Circuitos secuenciales | `eln-secuencial` | Lógica digital y álgebra booleana | Circuitos secuenciales | Biestables y contadores | · |
| Conversores ADC y DAC | `eln-conversores` | Amplificadores operacionales, Lógica digital y álgebra booleana | Conversores ADC y DAC | Muestreo y conversión | 7.1 |

### Potencia, tarjetas e instrumentación

| Lección | Archivo | Prerrequisitos | Temas que cubre | Laboratorio | Libro |
| --- | --- | --- | --- | --- | --- |
| Fuentes y reguladores | `pot-fuentes` | Diodos, Amplificadores operacionales | Fuentes de alimentación, Reguladores de voltaje | Disipador de un componente | 5.4, 6.3 |
| Electrónica de potencia | `pot-potencia` | MOSFET, Circuitos RC, RL y RLC | Electrónica de potencia | Convertidores conmutados | 6.3 |
| Convertidores DC-DC | `pot-dcdc` | Electrónica de potencia | Convertidores DC-DC | Convertidores conmutados | · |
| Inversores | `pot-inversores` | Convertidores DC-DC, Corriente alterna, fasores e impedancia, Series de Fourier | Inversores | Inversor y PWM senoidal | · |
| Diseño de PCB | `pot-pcb` | Fuentes y reguladores | Diseño de PCB | Pistas y planos de una tarjeta | 5.2 |
| Instrumentación electrónica | `pot-instrumentacion` | Amplificadores operacionales, Análisis de incertidumbre | Instrumentación electrónica | Ruido y rechazo de modo común | 5.2 |
| Ruido eléctrico | `pot-ruido` | Instrumentación electrónica, Probabilidad y estadística | Ruido eléctrico | Ruido y rechazo de modo común | · |
| Compatibilidad electromagnética | `pot-emc` | Diseño de PCB, Inducción y electromagnetismo | Compatibilidad electromagnética | Pistas y planos de una tarjeta | · |

## 4. Programación y sistemas embebidos

El cerebro: código que decide a tiempo y no se cae.

### Programación

| Lección | Archivo | Prerrequisitos | Temas que cubre | Laboratorio | Libro |
| --- | --- | --- | --- | --- | --- |
| Pensamiento computacional y algoritmos | `pro-algoritmos` | Álgebra para ingeniería | Pensamiento computacional, Algoritmos | Algoritmos de ordenamiento | · |
| Estructuras de datos | `pro-estructuras` | Pensamiento computacional y algoritmos | Estructuras de datos | Planificación de rutas | · |
| Lenguaje C | `pro-c` | Pensamiento computacional y algoritmos | C | Lógica combinacional | · |
| Memoria y punteros | `pro-punteros` | Lenguaje C | Memoria y punteros | Memoria de un microcontrolador | · |
| C++ y programación orientada a objetos | `pro-cpp` | Memoria y punteros, Estructuras de datos | C++, Programación orientada a objetos | Algoritmos de ordenamiento | · |
| Python científico | `pro-python` | Pensamiento computacional y algoritmos, Matrices y determinantes | Python científico | Matriz como transformación | · |

### Sistemas embebidos

| Lección | Archivo | Prerrequisitos | Temas que cubre | Laboratorio | Libro |
| --- | --- | --- | --- | --- | --- |
| Arquitectura de computadores | `emb-arquitectura` | Circuitos secuenciales, Lenguaje C | Arquitectura de computadores | Un procesador por dentro | · |
| Microcontroladores y GPIO | `emb-mcu` | Arquitectura de computadores, Voltaje, corriente, resistencia y potencia | Microcontroladores, GPIO | Un procesador por dentro | 7.2 |
| Interrupciones | `emb-interrupciones` | Microcontroladores y GPIO, Memoria y punteros | Interrupciones | Encoder en cuadratura | · |
| Temporizadores y PWM | `emb-timers` | Microcontroladores y GPIO | Timers, PWM | Temporizador y PWM | 7.2 |
| UART, I2C y SPI | `emb-serie` | Microcontroladores y GPIO | UART, I2C, SPI | UART, I²C, SPI y CAN | 7.1 |
| Bus CAN | `emb-can` | UART, I2C y SPI | CAN | UART, I²C, SPI y CAN | · |
| USB | `emb-usb` | UART, I2C y SPI | USB | UART, I²C, SPI y CAN | · |
| Depuración | `emb-depuracion` | Interrupciones | Depuración | UART, I²C, SPI y CAN | · |
| RTOS y concurrencia | `emb-rtos` | Interrupciones, Estructuras de datos | RTOS, Concurrencia | Tareas en tiempo real | · |
| Programación en tiempo real | `emb-tiemporeal` | RTOS y concurrencia | Programación en tiempo real | Tareas en tiempo real | · |
| Sistemas operativos embebidos | `emb-so` | RTOS y concurrencia | Sistemas operativos embebidos | Tareas en tiempo real | · |
| FPGA | `emb-fpga` | Circuitos secuenciales | FPGA | Biestables y contadores | · |
| Diseño de firmware confiable | `emb-firmware` | Depuración, RTOS y concurrencia | Diseño de firmware confiable | Memoria de un microcontrolador | 7.2 |

## 5. Actuadores, sensores y control

Los músculos, los sentidos y la corrección continua.

### Sensores

| Lección | Archivo | Prerrequisitos | Temas que cubre | Laboratorio | Libro |
| --- | --- | --- | --- | --- | --- |
| Sensores resistivos | `sen-resistivos` | Instrumentación electrónica | Sensores resistivos | Medir temperatura de verdad | · |
| Sensores capacitivos e inductivos | `sen-capacitivos` | Corriente alterna, fasores e impedancia, Inducción y electromagnetismo | Sensores capacitivos, Sensores inductivos | RC, RL y RLC | · |
| Sensores ópticos y encoders | `sen-opticos` | Óptica y fundamentos de percepción, Diodos | Sensores ópticos, Encoders | Encoder en cuadratura | · |
| Presión y temperatura | `sen-presion` | Sensores resistivos, Termodinámica y transferencia de calor | Sensores de presión, Sensores de temperatura | Medir temperatura de verdad | · |
| Acelerómetros, giroscopios e IMU | `sen-imu` | Rotación y momento angular, Conversores ADC y DAC | Acelerómetros, Giroscopios, IMU | Fusión de giroscopio y acelerómetro | · |

### Actuadores

| Lección | Archivo | Prerrequisitos | Temas que cubre | Laboratorio | Libro |
| --- | --- | --- | --- | --- | --- |
| Motores DC | `act-dc` | Inducción y electromagnetismo, Rotación y momento angular, Circuitos RC, RL y RLC | Motores DC | Motor de corriente continua | 6.1 |
| Motores BLDC | `act-bldc` | Motores DC, Inversores | Motores BLDC | Motor sin escobillas y FOC | 6.1 |
| Servomotores y motores paso a paso | `act-servo` | Motores DC | Servomotores, Motores paso a paso | Motor paso a paso | 6.2 |
| Motores de inducción | `act-induccion` | Motores BLDC | Motores de inducción | Motor de inducción y variador | 8.2 |
| Dimensionamiento de actuadores | `act-dimensionar` | Motores DC, Engranajes y trenes planetarios | Dimensionamiento de actuadores | Elegir motor y reductor | 6.3 |

### Control

| Lección | Archivo | Prerrequisitos | Temas que cubre | Laboratorio | Libro |
| --- | --- | --- | --- | --- | --- |
| Modelado y funciones de transferencia | `con-modelado` | Transformada de Laplace, Motores DC | Modelado de sistemas, Funciones de transferencia | Polos, Bode y Nyquist | · |
| Respuesta de sistemas de primer y segundo orden | `con-respuesta` | Modelado y funciones de transferencia | Sistemas de primer y segundo orden, Respuesta transitoria y estacionaria | Polos, Bode y Nyquist | · |
| Control realimentado y estabilidad | `con-realimentacion` | Respuesta de sistemas de primer y segundo orden | Estabilidad, Control realimentado | Polos, Bode y Nyquist | · |
| Control PID | `con-pid` | Control realimentado y estabilidad | PID | Control PID | 7.3 |
| Control en cascada y anticipativo | `con-cascada` | Control PID | Control en cascada | Control PID | · |
| Espacio de estados | `con-estados` | Control realimentado y estabilidad, Álgebra lineal | Espacio de estados | Péndulo invertido | · |
| Controlabilidad, observabilidad y observadores | `con-observador` | Espacio de estados | Controlabilidad y observabilidad | Observador de estado | · |
| Identificación de sistemas | `con-identificacion` | Respuesta de sistemas de primer y segundo orden, Probabilidad y estadística | Identificación de sistemas | Identificación de sistemas | · |
| Control óptimo | `con-optimo` | Controlabilidad, observabilidad y observadores, Optimización | Control óptimo | Péndulo invertido | · |
| Control robusto | `con-robusto` | Controlabilidad, observabilidad y observadores | Control robusto | Observador de estado | · |
| Control adaptativo | `con-adaptativo` | Identificación de sistemas, Espacio de estados | Control adaptativo | Identificación de sistemas | · |
| Control no lineal | `con-nolineal` | Espacio de estados | Control no lineal | Control no lineal | · |

## 6. Robótica

Geometría, dinámica y formas de robot.

### Fundamentos y cinemática

| Lección | Archivo | Prerrequisitos | Temas que cubre | Laboratorio | Libro |
| --- | --- | --- | --- | --- | --- |
| Historia y clasificación de los robots | `rob-historia` | ninguno | Historia, Clasificación de robots | Manipulador de seis ejes | · |
| Grados de libertad y sistemas de coordenadas | `rob-gdl` | Vectores, Mecanismos, levas y su cinemática | Grados de libertad, Sistemas de coordenadas | Manipulador de seis ejes | 3.1 |
| Rotaciones y orientación | `rob-rotaciones` | Álgebra lineal, Grados de libertad y sistemas de coordenadas | Rotaciones y orientación | Orientación en 3D | · |
| Transformaciones homogéneas | `rob-homogeneas` | Rotaciones y orientación | Transformaciones homogéneas | Orientación en 3D | · |
| Cinemática directa | `rob-directa` | Transformaciones homogéneas | Cinemática directa | Manipulador de seis ejes | · |
| Cinemática inversa | `rob-inversa` | Cinemática directa, Métodos numéricos | Cinemática inversa | Manipulador de seis ejes | · |
| Jacobianos y singularidades | `rob-jacobiano` | Cinemática directa, Cálculo multivariable y derivadas parciales | Jacobianos, Singularidades | Manipulador de seis ejes | · |

### Dinámica, trayectorias y control de robots

| Lección | Archivo | Prerrequisitos | Temas que cubre | Laboratorio | Libro |
| --- | --- | --- | --- | --- | --- |
| Dinámica por Euler-Lagrange | `din-lagrange` | Jacobianos y singularidades, Dinámica de partículas y cuerpos rígidos | Dinámica de manipuladores, Euler-Lagrange | Dinámica y par calculado | · |
| Newton-Euler recursivo | `din-newton` | Dinámica por Euler-Lagrange | Newton-Euler | Dinámica y par calculado | · |
| Trayectorias e interpolación | `din-trayectorias` | Cinemática inversa | Planificación de trayectorias, Interpolación | Perfiles de movimiento | · |
| Control articular y cartesiano | `din-control` | Dinámica por Euler-Lagrange, Control en cascada y anticipativo | Control articular y cartesiano | Dinámica y par calculado | · |
| Control de fuerza y torque | `din-fuerza` | Control articular y cartesiano | Control de fuerza y torque | Control de contacto | · |
| Calibración | `din-calibracion` | Jacobianos y singularidades, Análisis de incertidumbre | Calibración | Calibrar un brazo | · |

### Tipos de robot

| Lección | Archivo | Prerrequisitos | Temas que cubre | Laboratorio | Libro |
| --- | --- | --- | --- | --- | --- |
| Robots seriales y manipuladores | `tip-seriales` | Cinemática inversa, Dimensionamiento de actuadores | Robots seriales, Manipuladores | Manipulador de seis ejes | · |
| Robots paralelos | `tip-paralelos` | Jacobianos y singularidades | Robots paralelos | Robot delta | · |
| Pinzas y agarre | `tip-pinzas` | Estática avanzada | Pinzas | Agarre con pinza | · |
| Robots móviles diferenciales | `tip-diferenciales` | Cinemática, Grados de libertad y sistemas de coordenadas | Robots móviles diferenciales | Robots con ruedas | · |
| Robots omnidireccionales | `tip-omni` | Robots móviles diferenciales, Matrices y determinantes | Robots omnidireccionales | Robots con ruedas | · |
| Robots con patas | `tip-patas` | Cinemática inversa | Robots con patas | Marcha de un cuadrúpedo | · |
| Robótica humanoide | `tip-humanoide` | Robots con patas, Espacio de estados | Robótica humanoide | Equilibrio bípedo | · |
| Manipulación avanzada | `tip-manipulacion` | Pinzas y agarre, Control de fuerza y torque | Manipulación avanzada | Agarre con pinza | · |

## 7. Percepción, IA y autonomía

Entender el entorno y decidir con información incompleta.

### Señales y visión

| Lección | Archivo | Prerrequisitos | Temas que cubre | Laboratorio | Libro |
| --- | --- | --- | --- | --- | --- |
| Procesamiento digital y muestreo | `per-muestreo` | Series de Fourier, Conversores ADC y DAC | Procesamiento digital de señales, Muestreo | Muestreo y conversión | · |
| Filtrado digital | `per-filtrado` | Procesamiento digital y muestreo | Filtrado | Filtros digitales | · |
| Transformada de Fourier discreta | `per-fourier` | Procesamiento digital y muestreo | Transformada de Fourier | Análisis de vibración | · |
| Procesamiento de imágenes con OpenCV | `per-imagenes` | Filtrado digital, Python científico | Procesamiento de imágenes, OpenCV | Visión clásica | · |
| Geometría proyectiva y calibración de cámaras | `per-camaras` | Óptica y fundamentos de percepción, Transformaciones homogéneas | Calibración de cámaras, Geometría proyectiva | Modelo de cámara | · |
| Visión artificial | `per-vision` | Procesamiento de imágenes con OpenCV, Geometría proyectiva y calibración de cámaras | Visión artificial | Visión clásica | · |
| Cámaras de profundidad y estéreo | `per-profundidad` | Geometría proyectiva y calibración de cámaras | Cámaras de profundidad | Visión estéreo | · |
| LiDAR y mapas de ocupación | `per-lidar` | Óptica y fundamentos de percepción, Probabilidad y estadística | LiDAR | Mapa con LiDAR | · |

### Estimación, localización y navegación

| Lección | Archivo | Prerrequisitos | Temas que cubre | Laboratorio | Libro |
| --- | --- | --- | --- | --- | --- |
| Odometría | `est-odometria` | Robots móviles diferenciales, Análisis de incertidumbre | Odometría | Odometría | · |
| Filtro de Kalman | `est-kalman` | Controlabilidad, observabilidad y observadores, Probabilidad y estadística | Filtros de Kalman | Filtro de Kalman | · |
| EKF y estimación no lineal | `est-ekf` | Filtro de Kalman, Cálculo multivariable y derivadas parciales | EKF y estimación no lineal | Localización con partículas | · |
| Fusión sensorial | `est-fusion` | Filtro de Kalman, Acelerómetros, giroscopios e IMU | Fusión sensorial | Fusión de giroscopio y acelerómetro | · |
| Localización | `est-localizacion` | EKF y estimación no lineal, LiDAR y mapas de ocupación, Odometría | Localización | Localización con partículas | · |
| SLAM | `est-slam` | Localización | SLAM | SLAM | · |
| Planificación de rutas | `est-rutas` | Estructuras de datos | Planificación de rutas | Planificación de rutas | · |
| Evitación de obstáculos | `est-obstaculos` | Planificación de rutas, Robots móviles diferenciales | Evitación de obstáculos | Evitar obstáculos | · |

### Inteligencia artificial y autonomía

| Lección | Archivo | Prerrequisitos | Temas que cubre | Laboratorio | Libro |
| --- | --- | --- | --- | --- | --- |
| Inteligencia artificial: fundamentos y límites | `ia-fundamentos` | Pensamiento computacional y algoritmos, Probabilidad y estadística | Inteligencia artificial | Incertidumbre y Monte Carlo | · |
| Machine learning | `ia-ml` | Inteligencia artificial: fundamentos y límites, Optimización | Machine learning | Clasificar y agrupar | · |
| Redes neuronales y deep learning | `ia-redes` | Machine learning | Deep learning, Redes neuronales | Entrena una red neuronal | · |
| Aprendizaje por refuerzo | `ia-refuerzo` | Machine learning | Aprendizaje por refuerzo | Aprendizaje por refuerzo | · |
| Percepción robótica | `ia-percepcion` | Redes neuronales y deep learning, Visión artificial, Fusión sensorial | Percepción robótica | Filtro de Kalman | · |
| Sistemas autónomos | `ia-autonomos` | Evitación de obstáculos, Localización, Inteligencia artificial: fundamentos y límites | Sistemas autónomos | Celda segura | · |

## 8. Software robótico e integración industrial

Juntar todas las piezas para que trabajen como un solo sistema.

### Software robótico

| Lección | Archivo | Prerrequisitos | Temas que cubre | Laboratorio | Libro |
| --- | --- | --- | --- | --- | --- |
| Linux para robótica | `ros-linux` | Pensamiento computacional y algoritmos | Linux | Memoria de un microcontrolador | · |
| ROS 2: nodos y tópicos | `ros-nodos` | Linux para robótica, Python científico | ROS 2, Nodos y tópicos | Nodos y mensajes de ROS 2 | · |
| Servicios y acciones | `ros-servicios` | ROS 2: nodos y tópicos | Servicios y acciones | Nodos y mensajes de ROS 2 | · |
| TF2 | `ros-tf2` | ROS 2: nodos y tópicos, Transformaciones homogéneas | TF2 | Orientación en 3D | · |
| URDF y Xacro | `ros-urdf` | TF2, Cinemática directa | URDF y Xacro | Manipulador de seis ejes | · |
| RViz y Gazebo | `ros-simulacion` | URDF y Xacro | RViz, Gazebo | Validar un modelo | · |
| MoveIt 2 | `ros-moveit` | RViz y Gazebo, Trayectorias e interpolación, Planificación de rutas | MoveIt 2 | Planificación de rutas | · |
| Navegación con Nav2 | `ros-nav2` | RViz y Gazebo, SLAM, Evitación de obstáculos | Navegación | Evitar obstáculos | · |
| Comunicaciones distribuidas y middleware | `ros-middleware` | Servicios y acciones | Comunicaciones distribuidas, Middleware | Nodos y mensajes de ROS 2 | · |
| Sistemas multiagente | `ros-multiagente` | Comunicaciones distribuidas y middleware, Espacio de estados | Sistemas multiagente | Enjambre de robots | · |
| Integración y arquitectura de software | `ros-integracion` | Comunicaciones distribuidas y middleware, Diseño de firmware confiable | Integración de sistemas, Arquitecturas de software robótico | Nodos y mensajes de ROS 2 | · |

### Automatización industrial

| Lección | Archivo | Prerrequisitos | Temas que cubre | Laboratorio | Libro |
| --- | --- | --- | --- | --- | --- |
| Automatización industrial y PLC | `ind-plc` | Lógica digital y álgebra booleana, Voltaje, corriente, resistencia y potencia | Automatización industrial, PLC | PLC en Ladder | 8.1, 8.2 |
| Lenguaje Ladder | `ind-ladder` | Automatización industrial y PLC | Ladder | PLC en Ladder | 8.3 |
| GRAFCET | `ind-grafcet` | Lenguaje Ladder | GRAFCET | GRAFCET | · |
| Redes industriales | `ind-redes` | Automatización industrial y PLC, Bus CAN | Redes industriales | UART, I²C, SPI y CAN | · |
| Seguridad robótica | `ind-seguridad` | Automatización industrial y PLC, Trabajo y energía | Seguridad robótica | Celda segura | · |

## 9. Investigación y posgrado

De usar conocimiento a producirlo con rigor.

### Método y evidencia

| Lección | Archivo | Prerrequisitos | Temas que cubre | Laboratorio | Libro |
| --- | --- | --- | --- | --- | --- |
| Método científico y epistemología | `inv-metodo` | Probabilidad y estadística | Método científico, Epistemología y metodología de investigación | Prueba de hipótesis | · |
| Revisión bibliográfica y lectura crítica | `inv-bibliografia` | Método científico y epistemología | Revisión bibliográfica, Lectura crítica de artículos | Comparación honesta | · |
| Hipótesis y diseño experimental | `inv-diseno` | Método científico y epistemología | Formulación de hipótesis, Diseño experimental | Prueba de hipótesis | · |
| Estadística inferencial | `inv-estadistica` | Hipótesis y diseño experimental | Estadística | Prueba de hipótesis | · |
| Incertidumbre y propagación de error | `inv-incertidumbre` | Análisis de incertidumbre, Hipótesis y diseño experimental | Incertidumbre y propagación de error | Incertidumbre y Monte Carlo | · |
| Optimización avanzada | `inv-optimizacion` | Optimización | Optimización avanzada | Gradiente y optimización | · |
| Modelado, simulación y validación de modelos | `inv-modelado` | Métodos numéricos, Incertidumbre y propagación de error | Modelado y simulación | Validar un modelo | · |

### Trabajo de investigación

| Lección | Archivo | Prerrequisitos | Temas que cubre | Laboratorio | Libro |
| --- | --- | --- | --- | --- | --- |
| Comparación de algoritmos | `pub-algoritmos` | Estadística inferencial | Comparación de algoritmos | Comparación honesta | · |
| Validación experimental | `pub-validacion` | Estadística inferencial, Incertidumbre y propagación de error | Validación experimental | Validar un modelo | · |
| Reproducibilidad | `pub-reproducibilidad` | Comparación de algoritmos | Reproducibilidad | Comparación honesta | · |
| Redacción científica y presentación de resultados | `pub-redaccion` | Revisión bibliográfica y lectura crítica, Estadística inferencial | Redacción científica, Presentación de resultados | Comparación honesta | · |
| Proyectos de investigación y seminarios | `pub-proyecto` | Redacción científica y presentación de resultados, Validación experimental, Reproducibilidad | Proyectos de investigación, Seminarios avanzados | Prueba de hipótesis | · |

## 10. Especializaciones optativas

Rutas para aplicar lo aprendido en un campo concreto.

### Especializaciones

| Lección | Archivo | Prerrequisitos | Temas que cubre | Laboratorio | Libro |
| --- | --- | --- | --- | --- | --- |
| Robótica humanoide: equilibrio de cuerpo entero | `esp-humanoide` | Robótica humanoide, Control óptimo, Newton-Euler recursivo | Especialización en robótica humanoide | Equilibrio bípedo | · |
| Robótica industrial: diseño de una celda | `esp-industrial` | Robots seriales y manipuladores, Seguridad robótica | Especialización en robótica industrial | Perfiles de movimiento | · |
| Robótica aérea y drones | `esp-aerea` | Rotaciones y orientación, Control en cascada y anticipativo, Motores BLDC | Especialización en robótica aérea y drones | Dron de cuatro motores | · |
| Robótica submarina | `esp-submarina` | Mecánica de fluidos, Control PID, Fusión sensorial | Especialización en robótica submarina | Vehículo submarino | · |
| Robótica médica | `esp-medica` | Control de fuerza y torque, Seguridad robótica | Especialización en robótica médica | Control de contacto | · |
| Robótica blanda | `esp-blanda` | Elasticidad y plasticidad, Neumática | Especialización en robótica blanda | Brazo blando | · |
| Vehículos autónomos | `esp-autonomos` | Sistemas autónomos, SLAM | Especialización en sistemas autónomos | Automóvil autónomo | · |
| Manipulación diestra y aprendizaje | `esp-manipulacion` | Manipulación avanzada, Aprendizaje por refuerzo | Especialización en manipulación avanzada | Agarre con pinza | · |
| Robótica bioinspirada | `esp-bioinspirada` | Robots con patas, Ecuaciones diferenciales ordinarias | Especialización en robótica bioinspirada | Serpiente robot | · |
| Enjambres y sistemas multiagente | `esp-multiagente` | Sistemas multiagente | Especialización en sistemas multiagente | Enjambre de robots | · |
