# Mecatrónica

Plataforma 3D para estudiar mecatrónica desde primeros principios. Todo corre en el navegador, sin servidor ni base de datos.

| Carpeta | Qué es |
| --- | --- |
| `manual/` | Manual en forma de libro 3D: motor base y un cartucho por capítulo |
| `modulo-1-estatica/` | Laboratorio de estática, independiente del manual |

## Manual

Disponible: módulo 1, capítulo 1 (Bases y Vectores 2D/3D), con 8 temas y un banco de 3 preguntas y 3 retos.

- `motor/libro.js`: índice, reparto del texto en hojas, pasos, solapas, banco de pruebas y progreso (`localStorage`).
- `motor/taller.js`: mesa, libro, lámpara, cámara y etiquetas. La página izquierda es HTML colocado en el plano de la hoja 3D.
- `motor/piezas.js`: pórtico, carro, riel, ancla y demás piezas.
- `motor/pizarra.js`: flechas, cables, arcos y textos para dibujar cada paso.
- `motor/glosario.js`: términos con definición, analogía y dibujo.
- `cartuchos/indice.js`: los 8 módulos y sus capítulos.

### Agregar un capítulo

1. Copia `cartuchos/modulo1_tema1.js` y cambia `id`, `temas`, `preguntas`, `retos` y `feynman`. Cada reto lleva `generar` y `evaluar`.
2. Regístralo en `cartuchos/indice.js`.
3. Añade a `motor/glosario.js` los términos nuevos. En el texto se enlazan con `[[texto|clave]]`.
4. Ejecuta `npm test`.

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
