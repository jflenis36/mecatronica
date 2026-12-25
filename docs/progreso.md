# Progreso, dominio y copias de seguridad

Todo se guarda en `localStorage` del navegador. Nada sale del equipo.

## Qué cuenta como dominar

Leer no basta. Una lección queda **dominada** cuando existen todas estas evidencias:

| Evidencia | Se logra con | Peso en la barra |
| --- | --- | --- |
| Evaluación conceptual | Una ronda completa sin errores | 25 |
| Ejercicios | Uno resuelto de cada nivel, sin haber visto la solución de esos números | 35 |
| Diagnóstico | Encontrar la causa de la falla | 15 |
| Explicación propia | Al menos 60 palabras y marcar las ideas clave que contiene | 25 |

Después aparece en Repaso a 1, 3, 7, 16, 35 y 90 días. Si un repaso falla, vuelve al principio. Con dos repasos superados queda «firme».

La explicación propia la compruebas tú contra una lista de ideas: el programa cuenta palabras, no juzga si el texto es bueno. Esa parte la hace tu mentor.

En el libro 3D, un capítulo queda demostrado con sus tres preguntas, sus tres retos y una explicación de 120 caracteres o más.

## Llaves

| Llave | Contenido |
| --- | --- |
| `academia-mecatronica` | Estado actual |
| `academia-mecatronica-respaldo` | Copia anterior, renovada como mucho una vez por minuto |
| `academia-mecatronica-danado` | Texto original si el estado no se pudo leer |
| `manual-mecatronica-v1` | Progreso del libro antes de la academia. Se importa una vez y no se borra |

## Estructura (versión 2)

```js
{
  v: 2, creado: '2026-…', t: 1766…,             // versión, fecha de creación, último guardado
  lec: {                                        // por lección
    'mat-vectores': {
      ini, ult, dom,                            // primera visita, última, fecha en que se dominó
      n: { ej: [1, 2, 3], claves: 4, falla: true }, // qué exige la lección
      quiz: { mejor, n }, ej: { 0: { ok, int } }, falla: { ok, int },
      expl: { txt, claves: [0, 2], t }
    }
  },
  libro: { caps: { m1c1: { temas, preg, retos, paso, feyn, fallos } }, total: { m1c1: 14 }, ultima },
  labs: { pid: { retos: { 0: true }, ult, n } },
  repaso: { 'mat-vectores': { n, sig, t, fallos } },
  proy: { brazo: { hitos: { … }, notas: { … } } },
  notas: { 'mat-vectores': '…' },
  hist: [[fecha, tipo, id, extra]],             // los últimos 500 eventos
  pref: { tema: 'auto', letra: 1, calidad: 'auto' },
  ultima: { id: 'mat-vectores' }
}
```

## Migraciones

`MIGRA[n]` en `almacen.js` lleva los datos de la versión `n` a la `n + 1`. Para cambiar la estructura: sube `VERSION`, añade la función y una prueba en `tests/nucleo.test.js`. Si el dato guardado es de una versión más nueva que la página, no se escribe nada, para no dañarlo.

## Cuando algo falla

- **Dato dañado:** se recupera el respaldo y el texto original se conserva aparte.
- **Sin espacio:** se recorta el historial antiguo y se reintenta. Si aun así no cabe, aparece un aviso para exportar.
- **Sin `localStorage`** (algunos modos privados): la academia funciona en memoria y lo avisa.
- **Dos pestañas:** cada una lee lo que la otra guardó antes de escribir.

## Exportar e importar

En **Cuaderno → Copia de seguridad**. Exportar descarga un JSON con todo. Importar **fusiona**: conserva lo mejor de cada lado (mejor evaluación, ejercicios resueltos, explicación más larga, historial sin repetidos). También acepta el progreso del libro anterior. Un archivo que no sea de la academia se rechaza sin tocar nada.

Cada navegador guarda lo suyo: para pasar del computador al iPad hay que exportar en uno e importar en el otro.
