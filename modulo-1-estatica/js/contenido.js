// Textos y preguntas. En cada pregunta: [enunciado, opciones, índice correcto, por qué, pista si falla].
export const CONTENIDO = {
  bases: {
    preguntas: [
      ['Una pieza de 2 kg cuelga de un hilo. ¿Qué fuerza hace la gravedad sobre ella?', ['2 N', '19,6 N', '2 kg'], 1, 'W = m·g = 2 × 9,81. La masa va en kg y la fuerza en N.', '¿Qué fórmula convierte masa en peso?'],
      ['Una barra de 2 m está inclinada 60° respecto al piso. ¿Cuánto mide su sombra vista desde arriba?', ['1 m', '1,73 m', '2 m'], 0, 'La sombra en el piso usa el coseno: 2 × cos 60° = 1 m.', '¿El piso es el lado pegado al ángulo o el opuesto?'],
      ['Empujas una pared con 50 N y no se mueve. ¿Qué fuerza te hace la pared?', ['Cero', '50 N hacia ti', 'Depende de su masa'], 1, 'Acción y reacción: misma magnitud, sentido contrario y sobre otro cuerpo.', 'Repasa la tercera ley: las fuerzas vienen en parejas.'],
      ['¿Cuál de estos cuerpos NO está en equilibrio?', ['Un ascensor que sube a velocidad constante', 'Un libro en reposo', 'Un auto que frena'], 2, 'Frenar es acelerar en contra: la velocidad cambia, así que sobra una fuerza neta.', '¿En cuál cambia la velocidad?'],
    ],
    feynman: '¿Por qué no hace falta una fuerza para que algo siga moviéndose, si en la vida diaria todo termina frenando?',
  },
  vectores: {
    idea: 'Dos personas tiran de una caja. No basta con saber cuánto tira cada una: importa hacia dónde. Una cantidad con magnitud y dirección es un vector.',
    formulas: ['Fx = F·cos θ', 'Fy = F·sen θ', 'R = √(ΣFx² + ΣFy²)'],
    prueba: 'Pon F₁ y F₂ iguales y abre el ángulo entre ellas de 0° a 180°. Mira qué le pasa a R.',
    ctx: {
      vida: ['Tirar de una caja', 'Si cada persona tira en su propia dirección, parte del esfuerzo se cancela. Sube la elevación: tirar hacia arriba también descarga el piso.'],
      proyecto: ['Mástil de antena', 'Dos tensores sujetan la punta. Siempre jalan hacia abajo: además de estabilizar, comprimen el mástil. Por eso se usan al menos tres, repartidos.'],
      industria: ['Remolcadores', 'Dos remolcadores mueven un buque. Si se abren demasiado, queman combustible peleando entre sí en vez de avanzar.'],
    },
    preguntas: [
      ['Dos fuerzas de 100 N dan una resultante de 100 N. ¿Qué ángulo las separa?', ['60°', '90°', '120°'], 2, 'A 120° forman, con la resultante, un triángulo equilátero.', 'Ponlo en el simulador: F₁ = F₂ y abre el ángulo hasta que R mida lo mismo.'],
      ['Con fuerzas de 300 N y 200 N, ¿cuál es la resultante más pequeña posible?', ['0 N', '100 N', '250 N'], 1, 'Opuestas se restan, pero no pueden anularse porque miden distinto.', '¿En qué ángulo se estorban más? Pruébalo.'],
      ['Un objeto avanza a velocidad constante. ¿Cuánto vale la fuerza neta?', ['Cero', 'Igual a su peso', 'Apunta hacia adelante'], 0, 'Equilibrio es aceleración cero, no reposo.', '¿Qué cambia una fuerza neta: la velocidad o la aceleración?'],
      ['La fuerza equilibrante de un sistema es…', ['Igual a la resultante', 'Opuesta a la resultante', 'Perpendicular a la resultante'], 1, 'Misma magnitud y sentido contrario: la suma queda en cero.', 'Activa «Fuerza equilibrante» y compárala con R.'],
    ],
    feynman: '¿Por qué dos personas fuertes tirando de una caja pueden moverla menos que una sola?',
  },
  cables: {
    idea: 'El nudo está quieto porque los cables y el peso empatan. Aislar ese nudo y dibujar solo las fuerzas que lo tocan es hacer su diagrama de cuerpo libre.',
    formulas: ['ΣFx = 0', 'ΣFy = 0', 'W = m·g'],
    prueba: 'Baja los dos ángulos a la vez, poco a poco. El peso no cambia, pero mira las tensiones.',
    ctx: {
      vida: ['Lámpara colgada', 'El mismo caso de una cuerda de ropa: cuanto más recta la quieres, más se tensa, aunque cuelgue poco.'],
      proyecto: ['Cámara suspendida', 'En una cámara sobre cables, el motor debe vencer la tensión, no solo el peso. Ese dato elige el motor y el hilo.'],
      industria: ['Izaje con dos polipastos', 'En izaje el ángulo decide la capacidad real. Las tablas de eslingas reducen la carga permitida cuando el ángulo se cierra. Este límite es solo didáctico.'],
    },
    preguntas: [
      ['¿Qué cable soporta más tensión?', ['El más cercano a la horizontal', 'El más cercano a la vertical', 'Siempre los dos igual'], 1, 'Las componentes horizontales deben empatar. El más vertical tiene poca, así que necesita más tensión total.', 'Pon 30° y 60° y compara T₁ con T₂.'],
      ['Si los dos ángulos tienden a 0°, la tensión…', ['Tiende a cero', 'Tiende a la mitad del peso', 'Crece sin límite'], 2, 'Casi no queda componente vertical para sostener el peso.', 'Reduce la masa y lleva ambos ángulos a 5°.'],
      ['¿A qué ángulos iguales cada cable carga exactamente W?', ['30°', '45°', '60°'], 0, 'Cada cable aporta T·sen 30° = T/2, y entre ambos suman W.', '¿Cuánto debe valer sen θ para que dos tensiones iguales a W sumen W en vertical?'],
      ['Un cable real, con peso propio, ¿puede quedar perfectamente recto y horizontal?', ['Sí, con tensión suficiente', 'No, con ninguna tensión finita', 'Solo si es de acero'], 1, 'Sin ángulo no hay componente vertical que sostenga ni su propio peso.', '¿Qué fuerza sostendría el peso si toda la tensión es horizontal?'],
    ],
    feynman: '¿Por qué una cuerda de tender casi recta puede romperse con muy poca ropa?',
  },
  momentos: {
    idea: 'Abrir una puerta empujando junto a la bisagra cuesta mucho. La capacidad de una fuerza para hacer girar depende de cuánto empujas y a qué distancia del pivote. Eso es el momento, o torque.',
    formulas: ['M = F·d', 'ΣM = 0'],
    prueba: 'Duplica una distancia y reduce esa masa a la mitad. ¿Qué pasa con el momento?',
    ctx: {
      vida: ['Sube y baja', 'Un niño puede equilibrar a un adulto si se sienta más lejos. Se desprecia el peso de la tabla.'],
      proyecto: ['Brazo robótico', 'El servo solo tiene que vencer el momento neto. Un contrapeso permite usar un motor más pequeño. Se desprecia el peso del brazo.'],
      industria: ['Grúa torre', 'La carga admisible baja al alejarla de la torre. El contrapeso solo compensa una parte; la torre y su base resisten el resto. Inclinación exagerada y pluma sin peso propio.'],
    },
    preguntas: [
      ['Una carga se aleja al doble de distancia del pivote. Su momento…', ['Se duplica', 'No cambia', 'Se cuadruplica'], 0, 'M = F·d: es proporcional a la distancia.', 'Mira «Momento derecho» al duplicar la distancia.'],
      ['Una fuerza cuya línea pasa por el pivote produce un momento…', ['Máximo', 'Cero', 'Igual a la fuerza'], 1, 'Su brazo de palanca es cero, por grande que sea la fuerza.', '¿Puedes abrir una puerta empujando directo hacia la bisagra?'],
      ['Un servo de 2 N·m, ¿qué fuerza sostiene como máximo a 0,20 m?', ['0,4 N', '10 N', '40 N'], 1, 'F = M/d = 2/0,20. En diseño real se deja margen.', 'Despeja F de M = F·d y revisa las unidades.'],
      ['¿Basta con ΣF = 0 para que un cuerpo rígido esté en equilibrio?', ['Sí', 'No, también hace falta ΣM = 0', 'Solo si pesa poco'], 1, 'Dos fuerzas opuestas en líneas distintas suman cero y aun así hacen girar: es un par.', 'Piensa en girar un volante con las dos manos.'],
    ],
    feynman: '¿Por qué un niño puede levantar a un adulto en un sube y baja?',
  },
  vuelco: {
    idea: 'El centro de masa es el punto donde puedes equilibrar el cuerpo entero sobre un dedo. Mientras su vertical caiga dentro de la base, el cuerpo vuelve. Si sale, vuelca.',
    formulas: ['x̄ = Σ(m·x) / Σm', 'h̄ = Σ(m·h) / Σm', 'tan θ = distancia al borde / h̄'],
    prueba: 'Sube la inclinación hasta casi volcar. Luego baja la carga y vuelve a intentarlo.',
    ctx: {
      vida: ['Estante con libros', 'Los libros pesados van abajo. Aun así, un estante alto se ancla a la pared: un tirón o alguien trepando cambia todo.'],
      proyecto: ['Robot móvil', 'La batería suele ser lo más pesado. Su posición decide si el robot sube una rampa o cae de espaldas.'],
      industria: ['Montacargas', 'La carga va por delante de las ruedas y el contrapeso atrás. Por eso se circula con la carga baja. Modelo estático: frenar o girar lo empeora.'],
    },
    preguntas: [
      ['Para resistir más inclinación conviene…', ['Subir el centro de masa', 'Ensanchar la base y bajar el centro de masa', 'Solo aumentar el peso total'], 1, 'El ángulo crítico crece con el medio ancho y baja con la altura.', 'Mira qué dos distancias aparecen en tan θ.'],
      ['Duplicas todas las masas sin moverlas. El ángulo de vuelco…', ['Se duplica', 'Se reduce a la mitad', 'No cambia'], 2, 'La masa se cancela: solo importa la geometría.', '¿Aparece la masa total en tan θ?'],
      ['¿El centro de masa puede quedar fuera del material?', ['Sí, como en un anillo', 'No, nunca', 'Solo si el cuerpo está roto'], 0, 'Es un promedio de posiciones, no una pieza del cuerpo.', '¿Dónde está el centro de una rosquilla?'],
      ['En piso plano, el robot frena de golpe y se va hacia adelante. ¿Qué lo explica?', ['La base se hizo más pequeña', 'La inercia actúa a la altura del centro de masa', 'El peso aumentó'], 1, 'El freno actúa en el piso y la inercia arriba: el par crece con la altura.', '¿A qué altura actúa el freno y a qué altura la inercia?'],
    ],
    feynman: '¿Por qué un bus con todos los pasajeros en el techo es más peligroso en una curva?',
  },
  friccion: {
    idea: 'Dos superficies se agarran como dos cepillos encajados. La fricción estática responde solo lo necesario, hasta un máximo. Si lo superas, el bloque arranca y queda la fricción cinética, casi siempre menor.',
    formulas: ['f estática ≤ μs·N', 'f cinética = μk·N', 'N = W·cos θ'],
    prueba: 'Sube la rampa hasta que arranque. Con el bloque en movimiento, bájala un poco: ¿se detiene enseguida?',
    ctx: {
      vida: ['Caja en una rampa', 'Cuesta más arrancar una caja que mantenerla en movimiento. Lo sientes cada vez que empujas un mueble.'],
      proyecto: ['Alimentador de piezas', 'Una rampa entrega piezas impresas por gravedad. Si es muy plana se atascan; muy inclinada, golpean el tope.'],
      industria: ['Rampa de paquetes', 'En una bodega la rampa debe mover paquetes de distinto material sin dañarlos. Se diseña para el peor coeficiente, no para el promedio.'],
    },
    preguntas: [
      ['Un bloque está quieto en una rampa suave. Su fricción vale…', ['μs·N', 'Lo justo para equilibrar el empuje cuesta abajo', 'Cero'], 1, 'μs·N es el máximo disponible, no el valor actual.', 'Compara «Fricción actual» con «Fricción estática máxima».'],
      ['Duplicas la masa del bloque. El ángulo al que empieza a deslizar…', ['Aumenta', 'Disminuye', 'No cambia'], 2, 'Empuje y fricción máxima crecen igual: solo queda tan θ = μs.', 'Cambia la masa sin mover la rampa.'],
      ['¿Dónde quieres mucha fricción?', ['En un rodamiento', 'Entre la rueda del robot y el piso', 'En un husillo de precisión'], 1, 'Sin agarre la rueda patina. En las otras piezas la fricción es pérdida y calor.', '¿Cuál necesita empujarse contra otra superficie para avanzar?'],
      ['El peso y la normal de un libro sobre la mesa, ¿son un par acción-reacción?', ['Sí, son iguales y opuestos', 'No, actúan sobre el mismo cuerpo', 'Solo si la mesa es horizontal'], 1, 'Un par acción-reacción actúa sobre dos cuerpos distintos: el libro empuja la mesa y la mesa empuja el libro.', '¿Sobre qué cuerpo actúa cada una de esas dos fuerzas?'],
    ],
    feynman: '¿Por qué cuesta más empezar a mover un mueble que seguir moviéndolo?',
  },
};
