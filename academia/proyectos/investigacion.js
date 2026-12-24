// Proyecto 6. Robot de investigación: del problema a una contribución validada.
const R = String.raw;
export default {
  labs: ['comparar', 'validacion', 'hipotesis', 'azar', 'identifica', 'refuerzo', 'superficie'],
  fases: [
    { t: 'Objetivo', x: R`
Aquí no hay enunciado: **lo escribes tú**. El resultado no es un robot, es una **respuesta** que antes no existía, con la evidencia que la sostiene.
| Criterio | Se cumple si |
|-|-|
| Pregunta | se puede contestar con un experimento, y ambas respuestas sirven |
| Aporte | dice algo que no estaba, aunque sea pequeño |
| Evidencia | hipótesis, comparación justa, estadística e incertidumbre |
| Reproducible | otra persona rehace la figura principal con un comando |
| Límites | dices dónde **no** vale |
**Tamaño correcto:** ocho a doce semanas. Si no cabe en una frase, es un programa de investigación, no un proyecto.
Terrenos fértiles y accesibles: compensar el juego de una reductora barata con aprendizaje, medir cuánto degrada la localización un sensor desgastado, estimar carga sin sensor de fuerza, andares que gasten menos en piso blando, detección temprana de fallos por vibración.`, h: ['Pregunta en una frase, con lo que se mide y en qué condiciones', 'Qué cambia si la respuesta es sí, y si es no'] },
    { t: 'Revisión del estado del arte', x: R`
Antes de diseñar, averigua si ya está hecho.
1. Cadena de búsqueda con sinónimos, en al menos dos bases.
2. Bola de nieve hacia atrás **y** hacia adelante desde los tres mejores.
3. Matriz: método, plataforma, métrica, resultado, límite, tu opinión.
4. ¿Qué columna está vacía? Ese es el hueco.
Registra las búsquedas con fecha y número de resultados. Anota también lo que **contradice** tu idea.
!ojo Cita solo lo que leíste, y comprueba cada referencia en la fuente original. Un asistente de IA puede inventarlas.`, h: ['Matriz con al menos 12 trabajos leídos', 'Párrafo que demuestra el hueco', 'El trabajo que más se parece al tuyo y en qué te diferencias'] },
    { t: 'Diseño', x: R`
**Hipótesis** con número y condición: "Con carga entre 0 y 0,5 kg, reduce el error RMS al menos 20 % frente a [rival], con el mismo presupuesto de sintonía".
**Diseño experimental:**
- Factores, niveles, y lo que mantienes constante.
- Línea base **fuerte** y bien ajustada.
- Emparejamiento, orden sorteado, bloques por día.
- Número de repeticiones por potencia, con la dispersión de un piloto.
**Lo que puede matarlo va primero.** ¿Qué experimento de una semana, feo y barato, te diría que abandones?
**Criterio de parada**, escrito hoy.`, h: ['Hipótesis, métrica principal y análisis, fechados **antes** de medir', 'Cálculo de repeticiones', 'Experimento de riesgo y criterio de parada'] },
    { t: 'Modelado', x: R`
Un modelo te dice qué esperar y te avisa cuando algo no cuadra.
1. Escribe la física mínima que contesta la pregunta.
2. **Verifica:** caso con solución exacta, balance de energía, orden de convergencia.
3. **Identifica** parámetros con datos que no usarás para validar.
4. **Predice** el resultado del experimento, con su banda, antes de hacerlo.
$$ u_{val}=\sqrt{u_{num}^2+u_{param}^2+u_D^2} $$ # Si la diferencia con el ensayo supera claramente esto, falta física. No la tapes ajustando un parámetro.
Haz también un presupuesto de incertidumbre de tu **medida**: ¿puede distinguir el efecto que buscas?`, h: ['Modelo verificado con un caso conocido', 'Predicción con banda, anterior al ensayo', 'Presupuesto de incertidumbre de la métrica principal'] },
    { t: 'Componentes y materiales', x: R`
Compra **para la medida**, no para el robot. La referencia debe ser al menos cuatro veces mejor que lo que evalúas.
| Necesidad | Alternativas de bajo costo |
|-|-|
| Posición de referencia | cámara cenital con marcadores, plantilla mecánica, riel con regla |
| Fuerza | celda de carga con amplificador, calibrada con pesas |
| Sincronía | un solo reloj, o un pulso común visible en todos los registros |
| Plataforma | el brazo o el robot de los proyectos anteriores |
**Todo simulado** también es válido: entonces la incertidumbre del modelo pasa a ser el tema central, y las conclusiones se redactan sobre el modelo, no sobre la realidad.`, h: ['Cadena de medida con incertidumbre y relación 4:1', 'Presupuesto y calendario con tres estimaciones por tarea'] },
    { t: 'Diagramas', x: R`
1. **Montaje experimental** acotado, con sensores, referencia y qué se controla.
2. **Flujo de datos,** de crudos a figura, sin pasos manuales:
:::text
 ensayos/AAAA-MM-DD_nn/  crudo.bag  config.yaml  notas.md   (solo lectura)
        └─ procesar.py ─→ datos/limpios.csv ─→ analizar.py ─→ figuras/, tablas/
                 (todo sale de:  make informe)
:::
3. **Matriz de ensayos** con el orden sorteado y su semilla.`, h: ['Diagrama del montaje', 'Carpeta de datos creada, con un ensayo de prueba procesado de punta a punta'] },
    { t: 'Código', x: R`
:::py
def corre_ensayo(cfg):
    """Un ensayo = una configuración + una semilla + una carpeta."""
    guarda_config(cfg, commit=version_git())     # si hay cambios sin confirmar, ¡avisa!
    ...                                          # TÚ
def analiza(df):
    # TÚ: el análisis que escribiste ANTES de medir.
    # Diferencias emparejadas, intervalo por bootstrap, y la prueba que definiste.
    ...
def ablacion(cfg):
    # TÚ: quita una pieza de tu método cada vez. ¿Cuál hace el trabajo de verdad?
    ...
:::
Mismo presupuesto de sintonía para tu método y para el rival: que lo reparta el código, no tú.`, h: ['Un comando que rehace el análisis entero', 'Ablación implementada', 'Pruebas para la métrica: ¿da cero cuando debe dar cero?'] },
    { t: 'Construcción', x: R`
**Primero, simulado:** ejercita el método en [Comparar algoritmos](#/lab/comparar), [Validación](#/lab/validacion) y [Prueba de hipótesis](#/lab/hipotesis) hasta que puedas anticipar el resultado.
**Después, el piloto:** el 10 % de los ensayos, solo para:
- estimar la dispersión real,
- descubrir lo que olvidaste registrar,
- cronometrar.
Los datos del piloto **no** se mezclan con los definitivos si cambias algo.
Cuaderno el mismo día: qué hice, qué esperaba, qué salió.`, h: ['Piloto con dispersión estimada y n recalculado', 'Cuaderno al día'] },
    { t: 'Pruebas', x: R`
Ejecuta la matriz, en el orden sorteado, sin mirar el resultado agregado hasta terminar.
| Vigila | Por qué |
|-|-|
| Deriva | intercala una configuración de control cada tantos ensayos |
| Exclusiones | solo con el criterio escrito antes, y se informan todas |
| Condiciones difíciles | incluye al menos una donde esperas perder |
| Referencia | recalibra al empezar y al terminar |
Después: intervalos, tamaño del efecto, comprobación de supuestos y análisis de sensibilidad.`, h: ['Datos completos con exclusiones justificadas', 'Resultado principal: efecto, intervalo y prueba prevista', 'Condición en la que tu método pierde'] },
    { t: 'Diagnóstico', x: R`
| Lo que ves | Pregúntate |
|-|-|
| El efecto es demasiado bueno | ¿se filtraron datos de prueba al ajuste? ¿el rival está bien sintonizado? |
| No hay efecto | ¿bastaba la potencia? ¿qué efecto **puedes descartar** con tu intervalo? |
| Funciona en simulación y no en real | latencia, fricción, holguras, ruido correlacionado |
| Los resultados cambian de un día a otro | temperatura, batería, calibración, operario |
| El modelo no coincide con el ensayo | ¿verificaste primero? ¿qué supuesto se rompe? |
Busca activamente la explicación **alternativa** más fuerte, y haz el experimento que la distingue de la tuya.`, h: ['La mejor explicación alternativa y el ensayo que la descarta (o no)'] },
    { t: 'Resultados y documentación', x: R`
1. **Artículo** de 4 a 6 páginas en formato IMRaD, con el resumen en seis frases.
2. **Figura principal** con un solo mensaje, datos visibles y barras explicadas.
3. **Repositorio** con licencia, datos, entorno fijado y un comando.
4. **Seminario** de 12 minutos, grabado, con las tres preguntas que más temes contestadas.
5. **Límites y trabajo futuro**, escritos por ti antes de que los señale otro.
**Revisión:** pide a alguien que haga de revisor hostil. Contesta cada punto por escrito.
**Para darlo por aprobado:** defiende la contribución en dos minutos ante alguien sin formación, y en diez ante alguien que la quiera derribar.`, h: ['Artículo completo', 'Repositorio que se reproduce en una máquina limpia', 'Defensa: dos minutos y diez minutos'] },
  ],
};
