// Índice maestro. Para añadir un capítulo: crea su cartucho y pon aquí "carga". Para un módulo nuevo: añade una fila.
export const MODULOS = [
  { n: 1, t: 'Física Mecánica y Estática', d: 'Fuerzas, vectores, equilibrio, momentos y fricción.', caps: [
    { id: 'm1c1', t: 'Bases y Vectores 2D/3D', carga: () => import('./modulo1_tema1.js') }, { id: 'm1c2', t: 'Cables y Poleas', carga: () => import('./modulo1_tema2.js') },
    { id: 'm1c3', t: 'Momentos', carga: () => import('./modulo1_tema3.js') }, { id: 'm1c4', t: 'Centro de Masa', carga: () => import('./modulo1_tema4.js') }, { id: 'm1c5', t: 'Fricción', carga: () => import('./modulo1_tema5.js') }] },
  { n: 2, t: 'Resistencia de Materiales y Optimización Topológica', d: 'Esfuerzo, deformación, factor de seguridad, pandeo y estructuras ligeras.', caps: [{ id: 'm2c1', t: 'Esfuerzo y deformación', carga: () => import('./modulo2_tema1.js') }, { id: 'm2c2', t: 'Flexión y torsión', carga: () => import('./modulo2_tema2.js') }, { id: 'm2c3', t: 'Concentración de esfuerzos y pandeo', carga: () => import('./modulo2_tema3.js') }, { id: 'm2c4', t: 'Optimización topológica', carga: () => import('./modulo2_tema4.js') }] },
  { n: 3, t: 'Cinemática y Diseño de Máquinas', d: 'Mecanismos, engranajes, transmisiones, rodamientos y tolerancias.', caps: [{ t: 'Grados de libertad y eslabonamientos' }, { t: 'Engranajes' }, { t: 'Poleas y husillos' }, { t: 'Rodamientos, ajustes y sobre-restricción' }] },
  { n: 4, t: 'CAD, FEA e Impresión 3D', d: 'Modelado paramétrico, simulación y piezas impresas funcionales.', caps: [{ t: 'CAD paramétrico' }, { t: 'Elementos finitos' }, { t: 'Diseño para impresión 3D' }, { t: 'Materiales e insertos' }] },
  { n: 5, t: 'Electricidad y Electrónica', d: 'Leyes de circuitos, medición, soldadura y componentes.', caps: [{ t: 'Ohm y Kirchhoff' }, { t: 'Multímetro y soldadura' }, { t: 'Componentes pasivos' }, { t: 'Semiconductores' }] },
  { n: 6, t: 'Actuadores y Potencia', d: 'Motores, drivers, electroválvulas y protección.', caps: [{ t: 'Motores DC y BLDC' }, { t: 'Servos y motores paso a paso' }, { t: 'Fuentes y picos inductivos' }] },
  { n: 7, t: 'Sensores, PID y ESP32', d: 'Lectura de señales, protocolos, firmware y control.', caps: [{ t: 'Señales y protocolos' }, { t: 'ESP32 y firmware' }, { t: 'Lazo cerrado y PID' }] },
  { n: 8, t: 'Automatización y PLC', d: 'Entradas y salidas industriales, contactores, variadores y Ladder.', caps: [{ t: 'Arquitectura y E/S de 24 V' }, { t: 'Contactores y variadores' }, { t: 'Programación Ladder' }] },
];
// En la web o en local, el laboratorio es la carpeta vecina. Dentro de Claude es otro artefacto.
export const LABORATORIO = /\.github\.io$|^localhost$/.test(globalThis.location?.hostname ?? '') ? '../modulo-1-estatica/' : 'https://claude.ai/artifact/2SLEAjXaNyqRfExj5cbVzf';
