# Mecatrónica

Academia interactiva de mecatrónica, robótica e investigación, desde álgebra hasta aprendizaje por refuerzo. Todo corre en el navegador: no hay servidor, cuentas ni base de datos, y el progreso se guarda en tu equipo.

**Entrar:** <https://jflenis36.github.io/mecatronica/>

## Qué hay

| Parte | Contenido |
| --- | --- |
| Academia (`index.html` y `academia/`) | 199 lecciones en nueve etapas y diez especializaciones optativas, 115 laboratorios y seis proyectos integradores |
| Libro 3D (`manual/`) | 30 capítulos introductorios con maquetas animadas, retos y glosario |
| Laboratorio de estática (`modulo-1-estatica/`) | Seis temas de estática, independiente |

Cada lección tiene la idea sin tecnicismos, teoría con derivaciones, un ejemplo resuelto, un laboratorio, ejercicios de tres niveles con números nuevos cada vez, una falla por diagnosticar, una evaluación, una explicación propia y lecturas.

Una lección queda dominada cuando lo demuestras, no cuando la abres. Después vuelve a repaso a 1, 3, 7, 16, 35 y 90 días.

## Por dónde empezar

1. Abre la academia y sigue «Continuar», o entra al mapa para ver qué depende de qué.
2. Si un tema es nuevo, empieza por el capítulo del libro 3D que enlaza la lección.
3. Mueve el laboratorio antes de hacer los ejercicios.
4. Escribe la explicación propia. Es lo que más enseña.
5. Exporta una copia desde **Cuaderno** de vez en cuando.

## Uso local

```sh
npm start        # servidor local; abre la dirección que muestra
npm test         # todas las pruebas, con el corredor de Node
npm run indexa   # regenera el índice de búsqueda y las listas de docs/
```

Requiere Node 20 o posterior. No hay dependencias que instalar ni paso de compilación. Abrir `index.html` con doble clic no sirve: los módulos ES necesitan un servidor.

La primera carga del 3D necesita conexión: Three.js viene de un CDN.

## Documentación

| Documento | Para qué |
| --- | --- |
| [Currículo](docs/curriculo.md) | Las 199 lecciones, con prerrequisitos, laboratorio y capítulo del libro |
| [Laboratorios](docs/laboratorios.md) | Las 115 simulaciones y sus desafíos |
| [Proyectos](docs/proyectos.md) | Los seis proyectos integradores |
| [Arquitectura](docs/arquitectura.md) | Carpetas, reglas de dependencia, carga y memoria |
| [Progreso](docs/progreso.md) | Dominio, estructura de `localStorage`, migraciones, exportar e importar |
| [Ampliar](docs/ampliar.md) | Añadir materias, lecciones, simulaciones, proyectos y capítulos |
| [Auditoría](docs/auditoria.md) | Revisión de los 30 capítulos originales y errores corregidos |
| [Decisiones](docs/decisiones.md) | Registro de decisiones técnicas |
| [Limitaciones](docs/limitaciones.md) | Lo que no hace y lo que no se pudo comprobar |

Los modelos son didácticos: no sirven para dimensionar izajes, estructuras, funciones de seguridad ni equipos reales.
