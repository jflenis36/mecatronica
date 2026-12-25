const R = String.raw;
export default {
idea: R`
La mayoría de los robots serios del mundo no tienen ventanas ni ratón. Tienen una terminal negra a la que alguien se conecta desde otra ciudad. Parece hostil, pero es un superpoder: lo que haces una vez con palabras, lo puedes **repetir, guardar y automatizar**.

No se trata de memorizar cien comandos. Son unas quince piezas que encajan entre sí como ladrillos.`,
teoria: R`
## Las piezas
| Quiero | Comando |
|-|-|
| Saber dónde estoy, ver, moverme | ¦pwd¦, ¦ls -la¦, ¦cd¦ |
| Leer un archivo, seguirlo en vivo | ¦less¦, ¦tail -f¦ |
| Buscar texto, buscar archivos | ¦grep -rn¦, ¦find¦ |
| Copiar, mover, borrar | ¦cp -r¦, ¦mv¦, ¦rm¦ |
| Procesos | ¦ps aux¦, ¦htop¦, ¦kill¦ |
| Espacio y memoria | ¦df -h¦, ¦free -h¦ |
| Otra máquina | ¦ssh¦, ¦scp¦, ¦rsync¦ |
!ojo ¦rm -r¦ no tiene papelera. Mira la ruta dos veces, sobre todo si contiene una variable que podría estar vacía.

## La idea genial: tuberías
Cada programa hace una cosa y pasa texto al siguiente:
:::bash
# ¿cuántos errores distintos hubo y cuáles son los más frecuentes?
grep ERROR robot.log | cut -d' ' -f4- | sort | uniq -c | sort -rn | head
:::
¦>¦ guarda, ¦>>¦ agrega, ¦2>&1¦ junta los errores con la salida normal.

## Permisos
Tres grupos (dueño, grupo, otros) y tres permisos: leer 4, escribir 2, ejecutar 1. Se suman: ¦chmod 755 script.sh¦ → rwxr-xr-x.
**El clásico:** ¦Permission denied¦ en ¦/dev/ttyUSB0¦. Tu usuario no está en el grupo del puerto:
:::bash
sudo usermod -aG dialout $USER   # cerrar sesión y volver a entrar
:::
Nunca lo "arregles" ejecutando todo con ¦sudo¦.

## Nombres fijos para tus dispositivos
ttyUSB0 y ttyUSB1 se intercambian al reiniciar. Una regla **udev** les da nombre propio:
:::bash
# /etc/udev/rules.d/99-robot.rules
SUBSYSTEM=="tty", ATTRS{idVendor}=="10c4", ATTRS{serial}=="0001", SYMLINK+="lidar"
:::

## Que arranque solo
Un servicio **systemd** enciende tu programa al iniciar y lo levanta si muere:
:::ini
[Unit]
After=network-online.target
[Service]
User=robot
ExecStart=/opt/robot/arranca.sh
Restart=on-failure
RestartSec=2
[Install]
WantedBy=multi-user.target
:::
Se mira con ¦systemctl status robot¦ y ¦journalctl -u robot -f¦.

## Tiempo real
Un Linux normal puede hacer esperar a tu lazo varios milisegundos. Opciones: núcleo con **PREEMPT_RT** (integrado al núcleo oficial desde la versión 6.12), prioridad SCHED_FIFO, memoria bloqueada… o dejar el lazo rápido en el microcontrolador, que casi siempre es mejor idea.

## Hábitos
Git para todo, incluida la configuración. **Contenedores** para que la máquina de tu compañero sea igual a la tuya. Y un script para lo que hiciste dos veces.`,
form: [[R`p=4r+2w+1x`, 'Permisos en octal'], [R`t=\dfrac{\text{bytes}\times8}{\text{tasa}}`, 'Tiempo de copia'], [R`\text{días}=\dfrac{\text{espacio}}{\text{MB/s}\times86400}`, 'Autonomía del registro']],
ejemplo: { t: 'Un robot que se queda sin disco a mitad de la misión', d: { cam: 27.6, comp: 1.5, lid: 0.4, imu: 0.05, lib: 180, red: 40, tot: 6 }, c: ({ cam, comp, lid, imu, lib, red, tot }) => { const a = cam + lid + imu, b = comp + lid + imu; return { a, b, ta: (lib * 1000) / a / 60, tb: (lib * 1000) / b / 3600, g: (b * tot * 3600) / 1000, tc: ((b * tot * 3600) * 8) / red / 60, pc: (100 * cam) / a }; }, x: R`
**Síntoma.** A la hora y tres cuartos el robot se congela. ¿Qué se mira primero?
:::bash
df -h /              # Uso: 100 %
du -h --max-depth=2 / 2>/dev/null | sort -h | tail -5
:::
La carpeta de registros ocupa casi todo.
**¿Cuánto se escribe?** Cámara 640×480 a color a 30 Hz sin comprimir: {{cam}} MB/s. LiDAR: {{lid}}. IMU: {{imu}}. Total {{a:1}} MB/s; la cámara es el {{pc:0}} %.
**¿Cuánto dura el disco?** Con {{lib}} GB libres: $180000/{{a:1}}={{ta:0}}$ minutos. Coincide con el fallo.
**Arreglo 1:** comprimir la imagen (unos {{comp}} MB/s): total {{b:2}} MB/s → {{tb:0}} horas.
**Arreglo 2:** borrar lo viejo automáticamente (¦logrotate¦ o un límite por tamaño).
**Traer los datos.** Una jornada de {{tot}} h son {{g:0}} GB; por una red de {{red}} Mb/s, {{tc:0}} minutos. ¦rsync -avz --partial¦ continúa si se corta.
**Interpretación.** Cuatro comandos y una división encontraron la causa. Depurar es **medir**, no adivinar.` },
lab: ['memoria', { ram: 20, est: 400, loc: 40, prof: 6, blo: 32, din: true, fuga: false }, ['Activa la fuga: ¿cuánto tarda en agotarse la memoria?', 'Relaciónalo con lo que mostraría htop a lo largo de una hora.', 'Repite con bloques grandes: ¿cambia el tiempo?']],
ej: [
{ n: 1, g: (r) => ({ a: r.e(4, 7), b: r.e(0, 7), c: r.e(0, 7) }), x: 'Un archivo tiene permisos {{a}}{{b}}{{c}}. ¿Puede el **grupo** escribir? ¿Pueden **otros** ejecutar? ¿Cuántos permisos hay encendidos en total?', p: [['g2', 'Grupo escribe', '', [['s', 'Sí'], ['n', 'No']]], ['o', 'Otros ejecutan', '', [['s', 'Sí'], ['n', 'No']]], ['n', 'Encendidos', '', 0.001]], s: ({ a, b, c }) => ({ g2: b & 2 ? 's' : 'n', o: c & 1 ? 's' : 'n', n: [a, b, c].reduce((s, v) => s + (v & 1) + ((v >> 1) & 1) + ((v >> 2) & 1), 0) }), h: ['Escribe cada dígito en binario: leer 4, escribir 2, ejecutar 1.'], y: R`{{n}} permisos encendidos.`, m: [[({ a, b, c }) => ({ n: a + b + c }), 'No sumes los dígitos: cuenta los unos en binario.']] },
{ n: 2, g: (r) => ({ w: r.de([640, 1280, 1920]), f: r.de([10, 15, 30, 60]), G: r.e(20, 500, 20) }), x: d => `Una cámara de ${d.w}×${(d.w * 9) / 16} a color (3 bytes por pixel) entrega ${d.f} cuadros por segundo sin comprimir. ¿Cuántos MB/s escribe? ¿En cuántos minutos llena ${d.G} GB?`, p: [['m', 'Tasa', 'MB/s'], ['t', 'Tiempo', 'min']], s: ({ w, f, G }) => { const m = (w * ((w * 9) / 16) * 3 * f) / 1e6; return { m, t: (G * 1000) / m / 60 }; }, h: ['ancho × alto × 3 × cuadros.'], y: R`{{m:1}} MB/s; {{t:1}} min.`, m: [[({ w, f, G }) => { const m = (w * ((w * 9) / 16) * f) / 1e6; return { m, t: (G * 1000) / m / 60 }; }, 'Faltan los 3 bytes por pixel.']] },
{ n: 3, g: (r) => ({ s: r.e(20, 900, 20), v: r.e(10, 100, 5), p: r.e(100, 1000, 100), m: r.e(5, 50, 5), d: r.e(5, 60, 5) }), x: 'a) Copiar {{s}} GB por una red de {{v}} Mb/s: ¿cuántas horas? b) Un proceso pierde {{m}} kB por segundo; quedan {{p}} MB libres: ¿en cuántas horas se agota la memoria? c) Un servicio que muere cada {{d}} minutos se reinicia en 2 s: ¿qué disponibilidad tiene?', p: [['a', 'Copia', 'h'], ['b', 'Memoria', 'h'], ['c', 'Disponibilidad', '%', 0.0005]], s: ({ s, v, p, m, d }) => ({ a: (s * 8000) / v / 3600, b: (p * 1000) / m / 3600, c: (100 * d * 60) / (d * 60 + 2) }), h: ['1 byte = 8 bits.'], y: R`{{a:2}} h; {{b:2}} h; {{c:3}} %.`, m: [[({ s, v }) => ({ a: (s * 1000) / v / 3600 }), 'La red se mide en mega**bits**: multiplica por 8.']] },
],
falla: { t: 'un LiDAR que a veces es el motor', x: 'Un robot funciona casi siempre. Algunos días, al encender, el programa del LiDAR lee basura y los motores no responden. Se reinicia y todo vuelve a la normalidad.', q: '¿Qué ocurre?', l: ['El LiDAR está dañado', 'ttyUSB0 y ttyUSB1 se intercambian según el orden de detección; falta una regla udev', 'Falta memoria', 'El cable es largo'], ok: 1, si: 'El orden depende de qué chip responde primero. Con nombres fijos (/dev/lidar, /dev/motores) desaparece.', no: ['Fallaría siempre, no al azar.', '', 'No se relaciona con el arranque.', 'No intercambiaría dispositivos.'] },
preg: [
{ q: 'Para ver en vivo lo que escribe un registro…', o: ['cat', 'tail -f', 'ls', 'df'], ok: 1, si: 'Sigue el final del archivo.', no: '¿Cuál se queda esperando nuevas líneas?' },
{ q: '"Permission denied" en un puerto serie se arregla bien…', o: ['usando siempre sudo', 'agregando el usuario al grupo del puerto', 'reinstalando', 'con chmod 777 a todo'], ok: 1, si: 'Una sola vez y sin abrir la puerta a todos.', no: '¿Quién es dueño de /dev/ttyUSB0?' },
{ q: 'La mejor manera de que tu programa arranque con el robot es…', o: ['dejar una terminal abierta', 'un servicio de systemd', 'pedírselo a alguien', 'un acceso directo'], ok: 1, si: 'Arranca, vigila, reinicia y registra.', no: '¿Qué pasa si se cae a las 3 a. m.?' },
],
explica: { q: 'Explica a alguien que solo usa ventanas por qué una terminal puede ser más cómoda.', claves: ['Se escriben órdenes en vez de hacer clics.', 'Una orden puede guardarse y repetirse igual mil veces.', 'Los programas se encadenan.', 'Funciona a distancia, sin pantalla en el robot.'] },
uso: R`
- **Raspberry Pi, Jetson, computadores industriales.**
- **Servidores y nube.**
- **ROS 2:** su hogar natural.
- **Tu propio PC con Windows:** WSL 2 te da un Linux dentro.`,
ref: [['shotts', 'La línea de comandos y los scripts'], ['ros2', 'Preparación del entorno']],
};
