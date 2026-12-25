# Registro de decisiones técnicas

| Decisión | Alternativa descartada | Motivo |
| --- | --- | --- |
| Módulos ES sin compilación | Vite, React o TypeScript | El sitio ya funcionaba así en GitHub Pages. Un empaquetador añade una dependencia que mantener y no aporta nada que falte aquí. |
| La academia en la raíz y el libro 3D en `manual/` | Meter las lecciones dentro del libro | El libro es muy bueno para introducir una idea, pero una hoja 3D no sirve para derivaciones largas, tablas, código y ejercicios. Se conservan los dos y se enlazan. |
| Un solo almacén de progreso para los dos | Una llave por aplicación | Dos copias se contradicen. El progreso anterior del libro se importa y su llave original no se borra. |
| Dominio por evidencias | Porcentaje de páginas vistas | Abrir una página no demuestra nada. |
| La explicación propia se autoevalúa contra ideas clave | Calificarla con palabras clave | Buscar palabras aprueba textos malos y rechaza buenos. El mentor juzga; el programa solo exige extensión y comparación honesta. |
| Ejercicios con datos al azar y solución calculada | Enunciados fijos | Se pueden repetir, y la solución escrita no puede contradecir al corrector porque usa los mismos números. |
| Ver la solución anula ese intento | Contarlo igual | Los números cambian y se vuelve a intentar. |
| Prerrequisitos que avisan, no que bloquean | Candados | Quien ya sabe un tema debe poder saltar. El mapa muestra el hueco. |
| Modelos en `mates/`, fuera de las escenas | Cálculo dentro de cada simulación | Se prueban sin navegador y varias simulaciones comparten el mismo modelo. |
| Marco común de laboratorio | Una interfaz por simulación | Controles, pausa, gráficas y desafíos se arreglan una vez. |
| Las mismas piezas 3D del libro en los laboratorios | Otro motor de escenas | Evita dos motores y conserva el aspecto. |
| Laboratorios 2D donde el fenómeno es una gráfica o un plano | Todo en 3D | Un lazo PID o un circuito no se entiende mejor girando la cámara. |
| KaTeX dentro del repositorio | CDN | Las lecciones se leen aunque falle el CDN. |
| Three.js desde CDN con versión fija | Copia local | Ya era así y evita duplicar un archivo grande. Contrapartida: el 3D necesita conexión la primera vez. |
| Bibliografía por tema, sin páginas | Citar página y edición | Las páginas cambian entre ediciones y no se pudieron comprobar una a una. |
| Código C++, Python y ROS 2 como texto | Ejecutarlo en la página | Haría falta un simulador de hardware. Los laboratorios cubren el comportamiento. |
| Índices generados y versionados | Generarlos al abrir | La búsqueda es inmediata y una prueba avisa si quedaron desactualizados. |
| Pruebas con el corredor de Node | Vitest o Playwright en el repositorio | Cero dependencias que instalar. El recorrido en navegador se hizo aparte. |
