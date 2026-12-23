# Mecatrónica

Simuladores 3D interactivos para estudiar mecatrónica desde primeros principios. Hay una carpeta por módulo.

| Módulo | Carpeta | Estado |
| --- | --- | --- |
| 1. Física mecánica y estática | `modulo-1-estatica/` | Disponible |

## Módulo 1

Cinco laboratorios: vectores, cables en equilibrio, momentos, centro de masa y fricción. Cada uno tiene un caso cotidiano, uno de proyecto personal y uno industrial, con preguntas, retos numéricos, una misión y un espacio para explicar el tema.

## Uso

```sh
npm start   # abre un servidor local; entra a /modulo-1-estatica/
npm test    # comprueba las fórmulas
```

Hace falta conexión: Three.js y las fuentes se cargan desde un CDN.

## Código del módulo 1

- `js/fisica.js`: fórmulas puras, sin gráficos. Es lo que cubren las pruebas.
- `js/labs.js`: parámetros, escena, lecturas y retos de cada laboratorio.
- `js/escena.js`: cámara, luces, flechas y piezas 3D compartidas.
- `js/contenido.js`: textos y preguntas.
- `js/app.js`: interfaz y progreso, guardado en el navegador.

Los modelos son didácticos: no sirven para dimensionar izajes, estructuras ni equipos reales.
