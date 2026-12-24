// Proyecto 5. Robot autónomo: percepción, mapa, navegación y ROS 2.
const R = String.raw;
export default {
  labs: ['rosgrafo', 'lidar', 'kalman', 'localiza', 'slam', 'rutas', 'obstaculos'],
  fases: [
    { t: 'Objetivo', x: R`
Un robot que patrulla un piso con muebles y personas: hace su mapa, visita tres puntos en orden y vuelve a cargar, **sin ayuda durante una hora**.
| Requisito | Valor |
|-|-|
| Error de localización | menor que 10 cm y 5° (percentil 95) |
| Misiones completas | ≥ 95 % en 60 intentos, con intervalo |
| Contacto con personas u objetos | cero, a 0,4 m/s máximo |
| Intervenciones | menos de 1 por hora |
| Recuperación | tras bloquear un pasillo, encuentra otra ruta en menos de 10 s |
Define además el **dominio de operación**: tipos de piso, luz, anchura mínima, escaleras. Lo que quede fuera, también se escribe.`, h: ['Requisitos medibles', 'Dominio de operación, con lo que queda excluido'] },
    { t: 'Diseño', x: R`
Tres decisiones de arquitectura, con sus alternativas:
1. **Dónde se calcula:** todo a bordo, o parte en un computador por WiFi. ¿Qué pasa cuando la red cae?
2. **Con qué se percibe:** LiDAR 2D (fiable, no ve mesas ni vidrio), cámara de profundidad (ve volumen, sufre con el sol), ambos.
3. **Quién decide la misión:** máquina de estados o árbol de comportamiento.
Reparte responsabilidades: qué debe seguir funcionando si muere el nodo de navegación. Pista: la parada de seguridad no puede depender de él.`, h: ['Comparación de sensores con zonas ciegas dibujadas', 'Análisis de qué pasa si falla cada nodo'] },
    { t: 'Modelado', x: R`
**Movimiento:** cinemática diferencial con ruido proporcional al giro y al avance.
**Medida:** para cada rayo, probabilidad de acertar el mapa, de un objeto no previsto y de fallo.
**Fusión:** odometría + IMU en un filtro extendido; la corrección global viene de la localización.
$$ T_{map}^{base}=T_{map}^{odom}\,T_{odom}^{base} $$ # ¿Por qué hay **dos** transformaciones y no una? ¿Cuál salta y cuál nunca debe saltar?
**Latencia:** suma el camino completo, sensor → orden. A 0,4 m/s, ¿cuántos centímetros son? Ese número entra en el margen de seguridad:
$$ d_{seg}\ge v\,t_{total}+\frac{v^2}{2a}+u_{loc} $$`, h: ['Covarianzas de odometría e IMU, medidas con el robot quieto y en movimiento', 'Presupuesto de latencia y distancia de seguridad'] },
    { t: 'Componentes y materiales', x: R`
Parte del robot del proyecto 3. Añade:
| Pieza | Decide con |
|-|-|
| Computador | CPU libre con **toda** la pila corriendo: mide, no supongas |
| LiDAR | alcance, tasa angular, distancia mínima, altura de montaje |
| Cámara de profundidad (opcional) | rango mínimo, campo de visión, USB 3 |
| Parada de emergencia | corta la potencia de motores **sin** pasar por el software |
| Batería | consumo del computador incluido |
**Sin comprar nada:** todo el proyecto se puede hacer con un robot simulado en Gazebo, con el mismo código.`, h: ['Consumo y autonomía con el computador incluido', 'Lista de materiales o, si es simulado, configuración del robot virtual'] },
    { t: 'Diagramas', x: R`
:::text
 /scan ──→ amcl | slam_toolbox ──→ TF map→odom
 /wheel/odom ─┐
 /imu ────────┴→ ekf ──→ TF odom→base_link
 /scan ──→ mapas de costo ──→ planificador ──→ controlador ──→ /cmd_vel_nav
 /cmd_vel_nav, /cmd_vel_mando ──→ multiplexor ──→ vigilante ──→ base
 misión (árbol) ──acción NavigateToPose──→ Nav2
:::
Completa con frecuencia, QoS y tamaño de cada tópico. ¿Cuál debe ser *best effort* y cuál nunca?
Dibuja también el **árbol TF**, y comprueba que cada marco tiene un solo padre.`, h: ['Grafo de nodos con frecuencia y QoS', 'Árbol TF', 'Árbol de comportamiento de la misión con sus recuperaciones'] },
    { t: 'Código', x: R`
:::py
class Mision(Node):
    """Visita puntos en orden. Cada fallo tiene un plan."""
    def __init__(self):
        super().__init__('mision')
        self.cliente = ActionClient(self, NavigateToPose, 'navigate_to_pose')
        self.create_subscription(BatteryState, 'battery', self.bateria, 10)
        # TÚ: parámetros declarados: puntos, reintentos, umbral de batería

    def bateria(self, msg):
        # TÚ: ¿qué haces si baja del umbral a mitad de una misión?
        ...
    def al_terminar(self, futuro):
        # TÚ: distingue éxito, cancelado y abortado. ¿Cuántos reintentos? ¿Y después?
        ...
:::
Un solo archivo de lanzamiento arranca todo, con un argumento ¦use_sim_time¦. Si necesitas seis terminales para empezar, todavía no terminaste.`, h: ['Paquete con lanzamiento único para simulación y real', 'Nodo de misión con reintentos y retorno a base', 'Pruebas de los nodos propios'] },
    { t: 'Construcción', x: R`
**Primero, simulado.** Pasa por los laboratorios de esta página en orden: filtro, localización, SLAM, rutas, obstáculos. Luego Gazebo:
1. Robot con teleoperación y árbol TF correcto.
2. Mapa de un piso virtual, cerrando el lazo.
3. Navegación a un punto; después, la misión.
4. **Ensucia la simulación:** patinaje, ruido, personas que cruzan.
**Después, en el robot:** la misma secuencia. Antes de navegar solo, verifica escaleras y desniveles: un LiDAR 2D **no los ve**.
!ojo Primeras corridas a la mitad de velocidad, en zona cerrada y con alguien junto a la parada.`, h: ['Mapa simulado con lazo cerrado', 'Misión completa en simulación con perturbaciones', 'Mapa y misión en el robot, si lo construyes'] },
    { t: 'Pruebas', x: R`
| Prueba | Cómo | Se acepta si |
|-|-|-|
| Localización | 20 marcas en el piso, posición conocida | percentil 95 < 10 cm |
| Robo de robot | levantarlo y ponerlo en otro sitio | se da cuenta; se recupera o se detiene |
| Pasillo bloqueado | caja en la ruta | replanifica en < 10 s |
| Persona cruzando | 20 cruces, dos velocidades | nunca a menos de 30 cm en movimiento |
| Nodo muerto | matar el controlador a mitad de marcha | se detiene en < 0,5 s |
| Resistencia | 60 misiones | tasa con intervalo; lista de causas de fallo |`, h: ['Seis pruebas con datos registrados en bag', 'Lista de fallos ordenada por causa'] },
    { t: 'Diagnóstico', x: R`
| Síntoma | Sospechosos |
|-|-|
| El mapa sale doble o girado | odometría de giro mala, reloj de la IMU |
| Se cree en la habitación de al lado | pasillos simétricos, pocas partículas |
| Los obstáculos fantasma no se borran | rango de borrado, altura del sensor, vidrio |
| Oscila frente a una puerta | inflación excesiva, control mal sintonizado |
| «Extrapolation into the future» | relojes sin sincronizar o ¦use_sim_time¦ mezclado |
| Funciona con RViz abierto y falla sin él | carga de CPU, QoS, orden de arranque |
Aprende a contestar **desde el registro**, sin repetir la prueba.`, h: ['Un fallo diagnosticado solo con el bag, explicado paso a paso'] },
    { t: 'Resultados y documentación', x: R`
1. Tabla de requisitos con percentiles e intervalos.
2. Arquitectura final y las decisiones que cambiaste.
3. Dominio donde funciona y donde no, demostrado.
4. Repositorio que otro pueda lanzar con un comando, con un bag de ejemplo.
5. Análisis de riesgos: qué puede dañar y cómo se evita.
**Para darlo por aprobado:** explica a alguien sin formación cómo se orienta el robot en una casa que nunca vio, y qué hace cuando se da cuenta de que está perdido.`, h: ['Informe y repositorio reproducible', 'Explicación propia de localización y mapa'] },
  ],
};
