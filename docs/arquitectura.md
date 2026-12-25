# Arquitectura

Sitio estático de módulos ES. No hay servidor, cuentas, base de datos ni compilación: los mismos archivos del repositorio son los que se publican en GitHub Pages.

```
index.html              Academia (enrutador por hash: #/leccion/…, #/lab/…, #/proyecto/…)
manual/                 Libro 3D original: 30 capítulos (manual/#m1c1-unidades)
modulo-1-estatica/      Laboratorio de estática original, independiente
academia/
  nucleo/               Motor educativo. No toca la página ni conoce las materias
    almacen.js          Progreso versionado: carga, migra, respalda, exporta, importa
    dominio.js          Evidencias, nivel, estado y repaso espaciado
    evaluador.js        Números al azar, tolerancias y mensajes de los ejercicios
    texto.js            Marcado de las lecciones a HTML seguro
    buscador.js         Búsqueda por títulos, términos y palabras del texto
  mates/                Modelos matemáticos y físicos. Funciones puras, sin gráficos
  contenido/            Una carpeta por materia y un archivo por lección
    curriculo.js        Mapa: etapas, materias, lecciones y prerrequisitos
    bibliografia.js     Libros y normas citados
    terminos.js         Glosario propio (se une al del libro 3D en glosario.js)
    indice.js, glosario-libro.js   Generados por npm run indexa
  labs/                 Una simulación por archivo; indice.js las registra
  visor/                Dibujo: laboratorio.js (marco común), escena.js (3D), lienzo.js (2D), grafica.js, esquema.js
  proyectos/            Los seis proyectos integradores
  app/                  Interfaz: principal.js (rutas), ctx.js (estado compartido), practica.js, vistas/
  vendor/               KaTeX y tipografías
herramientas/           indexa.mjs y documenta.mjs
tests/                  Pruebas con el corredor de Node, sin dependencias
```

## Reglas de dependencia

- `nucleo/` y `mates/` no importan nada de `app/`, `visor/` ni `contenido/`. Por eso se prueban en Node sin navegador.
- Un laboratorio importa de `mates/` y recibe el dibujo como argumento. No crea lienzos ni escucha eventos.
- Una lección es solo datos y funciones de cálculo. No sabe cómo se muestra.
- `manual/motor/piezas3d.js` y `pizarra.js` son las piezas 3D compartidas. El libro y los laboratorios 3D usan las mismas: no hay dos motores.
- `manual/motor/libro.js` usa `academia/nucleo/almacen.js`, así que el libro y la academia comparten progreso.

## Carga y memoria

- Cada lección, laboratorio, proyecto y vista se descarga con `import()` cuando se abre.
- Hay un solo contexto WebGL para todos los laboratorios 3D, y se liberan geometrías y materiales al salir.
- Se dibuja cuando algo cambia. En pausa, un laboratorio 3D hace cero llamadas de dibujo.
- Medido en los 22 laboratorios 3D: como máximo 64 llamadas de dibujo y 20 000 triángulos por cuadro.

## Dependencias externas

Three.js 0.180.0 se carga de jsDelivr con un `importmap`. Las tipografías del libro 3D vienen de Google Fonts. KaTeX 0.16.21 y las tipografías de la academia están en el repositorio. Sin conexión a jsDelivr, los laboratorios 3D muestran un aviso y sus gráficas, lecturas y ecuaciones siguen funcionando.

## Libro 3D

- `motor/libro.js`: índice, reparto del texto en hojas, pasos, solapas, banco de pruebas y progreso.
- `motor/taller.js`: mesa, libro, lámpara, cámara y etiquetas. La página izquierda es HTML colocado en el plano de la hoja 3D.
- `motor/pizarra.js` y `piezas3d.js`: flechas, cables, arcos, curvas, mallas y cuerpos básicos.
- `motor/figuras.js`: engranajes, componentes electrónicos, gráficas, PLC y escaleras Ladder.
- `motor/piezas.js`: pórtico, carro, riel, ancla y demás piezas del módulo 1.
- `motor/util.js`: vistas de cámara, interpolación, formato de números y evaluación de retos.
- `motor/glosario.js`: términos que comparten varios capítulos.
- `cartuchos/`: un archivo por capítulo, con su glosario propio.

## Laboratorio de estática

- `js/fisica.js`: fórmulas puras. Es lo que cubre `tests/fisica.test.js`.
- `js/labs.js`, `js/lecciones.js`, `js/contenido.js`: laboratorios, pasos animados y preguntas.
- `js/escena.js`, `js/pizarra.js`: dibujo.
- `js/app.js`: interfaz y progreso propio.
