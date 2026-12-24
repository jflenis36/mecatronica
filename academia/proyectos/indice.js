// Proyectos integradores. Cada uno vive en proyectos/<id>.js con sus fases y laboratorios.
// id, t (título), d (una línea), pre (lecciones previas), hitos (entregables en total), carga (módulo).
const P = (id, t, d, hitos, pre) => ({ id, t, d, hitos, pre: pre.split(' '), carga: () => import(`./${id}.js`).then((m) => m.default) });
export const PROYECTOS = [
  P('circuitos', 'Circuitos inteligentes', 'Una estación que mide una temperatura, decide, mueve un ventilador y sabe avisar cuando su propio sensor falla.', 22, 'ele-kirchhoff ele-transitorios sen-resistivos eln-mosfet eln-conversores emb-mcu con-realimentacion'),
  P('engranajes', 'Caja de engranajes', 'Del par que pide una carga a una reductora impresa, ensayada hasta que se rompe donde tú dijiste.', 23, 'maq-engranajes maq-transmisiones maq-ejes maq-rodamientos fab-tolerancias fab-aditiva mec-fatiga'),
  P('movil', 'Robot móvil', 'Un robot diferencial con encoders, control de velocidad y una idea aproximada de dónde está.', 21, 'act-dc sen-opticos con-pid emb-timers emb-interrupciones tip-diferenciales est-odometria'),
  P('brazo', 'Brazo robótico', 'Un manipulador que toma un cubo y lo deja donde le pides, con la cinemática escrita por ti.', 23, 'rob-directa rob-inversa rob-jacobiano din-lagrange din-trayectorias con-cascada tip-seriales tip-pinzas'),
  P('autonomo', 'Robot autónomo', 'Mapa, localización, rutas y misiones con ROS 2, durante una hora y sin ayuda.', 22, 'est-fusion est-localizacion est-slam est-rutas est-obstaculos per-lidar ros-tf2 ros-nav2 ros-integracion ia-autonomos'),
  P('investigacion', 'Robot de investigación', 'Encuentra un problema abierto, propone una solución, compárala con justicia y defiende la respuesta.', 27, 'inv-bibliografia inv-diseno inv-estadistica inv-incertidumbre inv-modelado pub-algoritmos pub-reproducibilidad pub-redaccion'),
];
