# Mecatrónica

Plataforma 3D para estudiar mecatrónica desde primeros principios. Todo corre en el navegador, sin servidor ni base de datos.

| Carpeta | Qué es |
| --- | --- |
| `manual/` | Manual en forma de libro 3D: motor base y un cartucho por capítulo |
| `modulo-1-estatica/` | Laboratorio de estática, independiente del manual |

## Manual

En línea: <https://jflenis36.github.io/mecatronica/>

| Módulo | Capítulos |
| --- | --- |
| 1. Estática | Vectores · Equilibrio de partículas · Momentos y apoyos · Centro de masa · Fricción |
| 2. Resistencia de materiales | 4 capítulos |
| 3. Máquinas | 4 capítulos |
| 4. CAD, simulación e impresión 3D | 4 capítulos |
| 5. Electricidad y electrónica | 4 capítulos |
| 6. Actuadores y potencia | 3 capítulos |
| 7. Sensores y control | 3 capítulos |
| 8. Automatización industrial | 3 capítulos |

Cada capítulo trae teoría por pasos, glosario, 3 preguntas, 3 retos con datos al azar y una explicación propia. Cada paso, pregunta y reto dibuja su propia escena.

- `motor/libro.js`: índice, reparto del texto en hojas, pasos, solapas, banco de pruebas y progreso (`localStorage`).
- `motor/taller.js`: mesa, libro, lámpara, cámara y etiquetas. La página izquierda es HTML colocado en el plano de la hoja 3D.
- `motor/pizarra.js`: flechas, cables, arcos, curvas, mallas, celdas y textos para dibujar cada paso.
- `motor/figuras.js`: piezas compartidas, como engranajes, componentes electrónicos, gráficas, PLC y escaleras Ladder.
- `motor/piezas.js`: pórtico, carro, riel, ancla y demás piezas del módulo 1.
- `motor/util.js`: vistas de cámara, interpolación, formato de números y evaluación de retos.
- `motor/glosario.js`: términos que comparten varios capítulos.
- `cartuchos/`: un archivo por capítulo, con su glosario propio. `indice.js` los registra.

### Agregar un capítulo

1. Copia un cartucho y cambia `id`, `glosario`, `temas`, `preguntas`, `retos` y `feynman`.
2. Cada paso lleva `dib(K, t)`, con `t` de 0 a 1. Cada pregunta lleva `esc.dib(K, t, ok)`.
3. Cada reto lleva `generar`, `evaluar` y `dib(K, t, d, v, r)`. Si tiene respuesta única, añade `resolver`; si no, `ejemplo`.
4. En el texto, los términos se enlazan con `[[texto|clave]]`.
5. Regístralo en `cartuchos/indice.js` y ejecuta `npm test`.

## Laboratorio de estática

Seis temas: bases, vectores, cables en equilibrio, momentos, centro de masa y fricción. Primero se estudia con lecciones 3D animadas y un glosario; después se practica con laboratorio, preguntas, retos y una explicación propia. Los laboratorios tienen un caso cotidiano, uno de proyecto personal y uno industrial.

## Uso

```sh
npm start   # abre un servidor local; entra a /manual/ o /modulo-1-estatica/
npm test    # comprueba fórmulas y cartuchos
```

Hace falta conexión: Three.js y las fuentes se cargan desde un CDN.

## Código del laboratorio

- `js/fisica.js`: fórmulas puras, sin gráficos. Es lo que cubren las pruebas.
- `js/labs.js`: parámetros, escena, lecturas y retos de cada laboratorio.
- `js/escena.js`: cámara, luces, flechas y piezas 3D compartidas.
- `js/lecciones.js`: pasos animados y glosario de cada tema.
- `js/pizarra.js`: flechas, líneas, arcos y textos para dibujar esos pasos.
- `js/contenido.js`: contextos y preguntas.
- `js/app.js`: interfaz y progreso, guardado en el navegador.

Los modelos son didácticos: no sirven para dimensionar izajes, estructuras ni equipos reales.
