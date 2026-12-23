# Mecatrónica

Simuladores 3D interactivos para estudiar mecatrónica desde primeros principios. Hay una carpeta por módulo.

| Módulo | Carpeta | Estado |
| --- | --- | --- |
| 1. Física mecánica y estática | `modulo-1-estatica/` | Disponible |

## Módulo 1

Seis temas: bases, vectores, cables en equilibrio, momentos, centro de masa y fricción. Primero se estudia con lecciones 3D animadas y un glosario; después se practica con laboratorio, preguntas, retos y una explicación propia. Los laboratorios tienen un caso cotidiano, uno de proyecto personal y uno industrial.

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
- `js/lecciones.js`: pasos animados y glosario de cada tema.
- `js/pizarra.js`: flechas, líneas, arcos y textos para dibujar esos pasos.
- `js/contenido.js`: contextos y preguntas.
- `js/app.js`: interfaz y progreso, guardado en el navegador.

Los modelos son didácticos: no sirven para dimensionar izajes, estructuras ni equipos reales.
