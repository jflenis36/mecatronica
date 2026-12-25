# Cómo ampliar la academia

Nada de esto exige tocar el motor. Después de cualquier cambio de contenido: `npm run indexa` y `npm test`.

## Una lección

1. Crea `academia/contenido/<materia>/<materia>-<nombre>.js`. La materia va en el nombre del archivo.
2. Añade una línea en `academia/contenido/curriculo.js`, dentro de su materia y **después** de sus prerrequisitos:
   `['mat-ejemplo', 'Título', 'mat-vectores mat-matrices', 'Temas que cubre|Otro tema', 'm1c1']`. Los dos últimos son opcionales; el último nombra capítulos del libro 3D.

```js
const R = String.raw;
export default {
  idea: R`La idea sin tecnicismos.`,
  teoria: R`
## Apartado
Texto con $matemática$ y [[término]] del glosario.
$$ F=ma $$ # De dónde sale o qué significa.
!ojo Error frecuente.`,
  form: [['F=ma', 'Segunda ley']],
  ejemplo: { t: 'Título', d: { m: 2, a: 3 }, c: ({ m, a }) => ({ F: m * a }), x: R`$F={{F:1}}$ N` },
  lab: ['choque', { m: 2 }, ['Qué mirar primero']],
  ej: [{ n: 1, g: (r) => ({ m: r.e(1, 9), a: r.e(1, 9) }), x: 'Enunciado con {{m}} kg y {{a}} m/s².', p: [['F', '$F$', 'N']],
    s: ({ m, a }) => ({ F: m * a }), h: ['Pista'], y: R`$F={{m}}\cdot{{a}}={{F:1}}$ N` }],
  falla: { t: 'un caso real', x: 'Síntomas', q: '¿Causa?', l: ['A', 'B', 'C'], ok: 1, si: 'Por qué', no: 'Pista' },
  preg: [{ q: '¿…?', o: ['A', 'B', 'C', 'D'], ok: 0, si: 'Por qué', no: 'Pista' }],
  explica: { q: 'Qué explicar', claves: ['Idea 1', 'Idea 2', 'Idea 3'] },
  uso: R`- **Dónde se usa:** …`,
  ref: [['beer', 'Capítulo o tema']],
};
```

- `{{x:2}}` escribe un número con dos decimales y coma. Los números de la solución se calculan, no se escriben: así no se contradicen con el ejercicio.
- `r.e(a, b, paso)` da un entero al azar; `r.de([…])` elige de una lista.
- Hacen falta ejercicios de nivel 1, 2 y 3. `ref` usa claves de `bibliografia.js`.
- Notas: `!ojo`, `!uso`, `!dato`, `!val` (cuándo vale), `!aprox` (aproximación de ingeniería), `!abierto` (investigación abierta). Tablas con `|`, código entre `:::cpp` y `:::`.

La prueba de la lección rechaza fórmulas rotas, términos o referencias inexistentes, ejercicios cuya solución no pasa su propio corrector y procedimientos con huecos.

## Una materia o una etapa

Añade en `curriculo.js` `['clave', 'Nombre', [ …lecciones ]]` dentro de una etapa, y su carpeta en `contenido/`. Una etapa nueva es otra fila de `E`. El mapa, el avance, el buscador y `docs/curriculo.md` se actualizan solos.

## Un laboratorio

1. Escribe el modelo en `academia/mates/` como función pura y pruébalo en `tests/mates.test.js`.
2. Crea `academia/labs/<id>.js` y regístralo en `academia/labs/indice.js`: `['<id>', 'Título', 'Descripción']`.

```js
export default {
  id: 'ejemplo', tipo: '3d',                       // o '2d'
  p: { k: ['Rigidez', 'N/m', 1, 100, 1, 20], modo: ['Modo', { a: 'Uno', b: 'Dos' }, 'a'], ver: ['Mostrar ejes', true] },
  calc: (p) => ({ w: Math.sqrt(p.k) }),            // lo que solo depende de los controles
  ini: () => ({ x: 1, v: 0 }), h: 0.002,           // estado y paso de integración, si evoluciona en el tiempo
  paso: (s, p, h, c) => { s.v -= p.k * s.x * h; s.x += s.v * h; },
  dib: (K, s, p, c) => { K.flecha('v', K.C.cian, [s.x, 0, 0], [s.v, 0, 0]); }, // en 2D: pinta(g, s, p, c)
  lee: (s, p, c) => [['Frecuencia', c.w, 'rad/s', 2]],
  tiempo: [{ t: 'Posición', u: 'm', T: 5, y: [['x', (s) => s.x, 'a']] }],      // gráfica en el tiempo; graf() para las demás
  eq: () => ['\\omega_n=\\sqrt{k/m}'],
  retos: [{ t: 'Logra …', ok: (s, p, c) => c.w > 9 }],
  nota: 'Qué se simplificó.',
};
```

El marco pone solo los controles, pausar, paso, reiniciar, velocidad, centrar, gráficas, ecuaciones y desafíos. Cada desafío necesita una solución en `tests/apoyo/soluciones.json`: la prueba la repite y comprueba que se pueda lograr y que no venga resuelto.

## Un proyecto

Crea `academia/proyectos/<id>.js` con `{ labs: ['…'], fases: [{ t, x, h: ['entregable', …] }] }` y añádelo en `proyectos/indice.js` con el número de entregables y sus requisitos.

## Un capítulo del libro 3D

1. Copia un cartucho de `manual/cartuchos/` y cambia `id`, `glosario`, `temas`, `preguntas`, `retos` y `feynman`.
2. Cada paso lleva `dib(K, t)`, con `t` de 0 a 1. Cada pregunta, `esc.dib(K, t, ok)`.
3. Cada reto lleva `generar`, `evaluar` y `dib(K, t, d, v, r)`. Con respuesta única añade `resolver`; si no, `ejemplo`.
4. Regístralo en `manual/cartuchos/indice.js`.

## Una referencia

Añádela en `academia/contenido/bibliografia.js` con autor, título, editorial u organismo y nota. No pongas número de página ni edición que no hayas comprobado, y enlaza solo a la fuente original.
