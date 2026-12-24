// Proyecto 2. Caja de engranajes: del par pedido a un prototipo ensayado.
const R = String.raw;
export default {
  labs: ['engranes', 'reductor', 'eje', 'rodamiento', 'tolerancia', 'parametrica', 'fdm', 'fem'],
  fases: [
    { t: 'Objetivo', x: R`
Un motor pequeño gira rápido y empuja poco. Quieres levantar una carga con él. Diseña, fabrica y **rompe** una reductora impresa.
| Requisito | Valor |
|-|-|
| Carga | 2 kg a 5 cm/s en un tambor de 40 mm de diámetro |
| Motor | uno de corriente continua de 12 V que tú elijas, con su hoja de datos |
| Volumen máximo | 100 × 80 × 60 mm |
| Vida | 5000 subidas de 0,5 m |
| Juego angular en la salida | menos de 1° |
| Seguridad | la carga no debe caer si se corta la corriente (decide **cómo**) |
Primera pregunta, antes de tocar un engranaje: ¿cuánta **potencia** pide la carga? Si el motor no la tiene, ninguna reductora lo arregla.`, h: ['Potencia, par y velocidad en el tambor, con su diagrama de cuerpo libre', 'Tu decisión sobre cómo retener la carga sin corriente'] },
    { t: 'Diseño', x: R`
**Relación total:** sale de dividir la velocidad del motor **en su punto de trabajo** (no en vacío) entre la del tambor.
$$ i_{total}=\frac{\omega_{motor}}{\omega_{tambor}},\qquad i_{total}=i_1\,i_2\cdots $$
Compara tres arquitecturas: dos o tres etapas de engranajes rectos, planetario, y sinfín.
|Rectos|eficiente, simple, ocupa largo|
|Planetario|compacto, reparte carga, exige precisión y condición de montaje|
|Sinfín|se autobloquea casi siempre, pero desperdicia hasta la mitad|
**Restricciones que olvidan casi todos:** número mínimo de dientes sin socavar, que $z$ sean enteros, que la distancia entre centros quepa, y que se pueda **montar**.`, h: ['Tabla de tres arquitecturas con relación, eficiencia estimada, volumen y riesgo', 'Reparto de la relación entre etapas, justificado', 'Dientes, módulo y distancia entre centros de cada par'] },
    { t: 'Modelado', x: R`
**Par en cada eje**, contando pérdidas:
$$ T_{k+1}=T_k\,i_k\,\eta_k $$
**Diente como viga corta** (Lewis), con la velocidad y el material a favor de la seguridad:
$$ \sigma=\frac{F_t}{b\,m\,Y},\qquad F_t=\frac{2T}{d} $$ # Y: factor de forma, depende del número de dientes. En plástico, usa la resistencia medida **en tus probetas**, y con la orientación real de las capas.
**Contacto** (Hertz): decide el desgaste.
**Eje:** flexión alternante por girar + torsión constante. Busca el diámetro mínimo por fatiga **y** por deflexión: si el eje se dobla, los dientes no engranan.
**Rodamientos:** $L_{10}=(C/P)^3$ millones de vueltas. ¿Cuántas vueltas hace cada eje en 5000 subidas?`, h: ['Par y velocidad en cada eje', 'Esfuerzo en el diente más cargado y su factor de seguridad', 'Diagramas de cortante y momento del eje más comprometido', 'Vueltas de cada rodamiento en toda la vida'] },
    { t: 'Componentes y materiales', x: R`
| Pieza | Decide con |
|-|-|
| Engranajes | PETG, nailon, POM o latón: resistencia, fricción, si se imprime o se compra |
| Ejes | varilla de acero calibrada: diámetro comercial |
| Rodamientos | serie comercial por diámetro de eje; ¿cuál queda fijo y cuál flota? |
| Tornillería | insertos térmicos, par de apriete, largo de rosca |
| Lubricante | compatible con el plástico: algunas grasas lo agrietan |
Antes de elegir material, imprime (o calcula) **tres probetas por orientación**. El número de la caja del filamento no es el de tu pieza.`, h: ['Lista de materiales con referencias comerciales', 'Resistencia de diseño del plástico y de dónde salió'] },
    { t: 'Diagramas', x: R`
1. **Cinemático:** ejes, engranajes y sentido de giro. Cinco líneas bastan.
2. **Flujo de potencia:** cuánto entra, cuánto se pierde y dónde.
3. **Plano de conjunto en corte:** es donde aparecen los choques.
4. **Planos de pieza** con ajustes y tolerancias:
|Rodamiento en alojamiento|¿con apriete o con juego? ¿por qué?|
|Eje en engranaje|¿quién transmite el par: apriete, chaveta, prisionero, cara plana?|
|Distancia entre centros|tolerancia que mantiene el juego entre 0,1 y 0,3 mm|
Haz la **cadena de tolerancias** del juego: ¿qué lo cierra en el peor caso?`, h: ['Esquema cinemático', 'Corte del conjunto', 'Cadena de tolerancias del juego entre dientes'] },
    { t: 'Código', x: R`
Aquí el código es el **modelo paramétrico**: si cambias el módulo, todo debe reacomodarse solo.
:::py
from dataclasses import dataclass
import math

@dataclass
class Par:
    z1: int; z2: int; m: float; b: float
    def distancia(self): ...          # TÚ
    def relacion(self): ...           # TÚ
    def esfuerzo(self, T1, Y1): ...   # TÚ: Lewis en el piñón

def evalua(etapas, T_motor, w_motor):
    """TÚ: recorre las etapas, aplica eficiencia y devuelve
    velocidad de salida, par y el menor factor de seguridad."""

# TÚ: recorre combinaciones de dientes y descarta las que no caben,
# las que socavan y las que dan S < 2. Ordena el resto por volumen.
:::
En CAD, los parámetros globales son los mismos nombres: ¦m¦, ¦z1¦, ¦z2¦, ¦b¦, ¦juego¦.`, h: ['Programa que explora combinaciones y descarta las imposibles', 'Modelo paramétrico que sobrevive a cambiar el módulo'] },
    { t: 'Construcción', x: R`
**Primero, simulado:** ajusta tu relación en [Engranajes](#/lab/engranes) y [Reductor](#/lab/reductor), revisa el eje en [Eje](#/lab/eje) y verifica el alojamiento en [Elementos finitos](#/lab/fem) con tres mallas.
**Después, por iteraciones baratas:**
1. Un solo par de engranajes en una placa plana. ¿Gira suave a mano?
2. Una prueba de ajustes: agujeros de rodamiento con 0, 0,1 y 0,2 mm de más.
3. Caja abierta, con todos los ejes.
4. Caja cerrada, con grasa.
**Orientación:** los dientes del engranaje deben tener las capas en el plano de giro. ¿Y las patas de la carcasa?
!ojo Lentes de seguridad al ensayar con carga. Un diente de plástico roto sale disparado.`, h: ['Simulaciones con tus números', 'Fotos o modelos de las iteraciones, con lo que aprendiste en cada una'] },
    { t: 'Pruebas', x: R`
| Prueba | Cómo | Se acepta si |
|-|-|-|
| Relación | contar vueltas de entrada en 10 de salida | exacta: son dientes |
| Juego | bloquear la entrada y girar la salida con una palanca de 200 mm | < 1° |
| Eficiencia | pesas en el tambor contra $V\cdot I$ del motor, descontando pérdidas del motor | a ±10 puntos de tu predicción |
| Vida | ciclos con la carga nominal | 5000 sin crecer el juego a más del doble |
| Rotura | subir la carga hasta que falle | anota **dónde** falló |
La última es la más valiosa: compara la carga de rotura con la que calculaste.`, h: ['Eficiencia medida contra predicha', 'Carga y lugar de rotura contra el cálculo'] },
    { t: 'Diagnóstico', x: R`
| Síntoma | Sospechosos |
|-|-|
| Ruido que se repite una vez por vuelta | excentricidad, diente golpeado |
| Se traba en un punto y afloja en otro | distancia entre centros corta, ejes no paralelos, sobre-restricción |
| Funciona en vacío y salta con carga | carcasa que flexiona y separa los ejes |
| Calienta sin mover carga | apriete excesivo en rodamientos, dos fijos en el mismo eje |
| Se rompe el piñón y nunca la rueda | da más vueltas y tiene la raíz más delgada |
**Reto:** ¿cómo distinguirías, sin abrir la caja, un diente roto de un rodamiento dañado? Usa la frecuencia.`, h: ['Análisis de tu fallo real o simulado, con causa demostrada y no supuesta'] },
    { t: 'Resultados y documentación', x: R`
1. Tabla de requisitos con lo pedido, lo calculado y lo medido.
2. Planos, archivos editables y lista de materiales.
3. Gráfica de eficiencia contra carga.
4. Foto de la rotura y su explicación mecánica.
5. La versión 2: un cambio, el que más mejora por gramo.
**Para darlo por aprobado:** explica a alguien sin formación por qué una bicicleta en primera sube la cuesta y no gana la carrera, y conéctalo con tu reductora.`, h: ['Informe con los cinco puntos', 'Explicación propia de par, velocidad y potencia'] },
  ],
};
