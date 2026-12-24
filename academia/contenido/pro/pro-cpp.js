const R = String.raw;
export default {
idea: R`
Un control remoto tiene botones y una caja cerrada. Lo usas sin saber qué hay dentro, y no puedes estropearlo tocando un cable equivocado. Eso es un **objeto**: datos y operaciones juntos, con una cara pública y un interior protegido.

C++ es C con herramientas para construir cosas grandes sin perder el control de la máquina.`,
teoria: R`
## Clase y objeto
:::cpp
class Motor {
 public:
  Motor(uint8_t pin, float kv) : pin_(pin), kv_(kv) {}
  void consigna(float w) { ref_ = limita(w, -max_, max_); }
  void paso(float dt);
  float velocidad() const { return w_; }
 private:
  static constexpr float max_ = 300.0f;   // rad/s
  uint8_t pin_;
  float kv_, ref_ = 0, w_ = 0;
};
:::
**Encapsular** es garantizar una promesa: ¦ref_¦ nunca saldrá de rango, porque nadie puede escribirla por fuera. Si los campos son públicos, la clase no promete nada.

## Constructor, destructor y RAII
El constructor deja el objeto listo; el destructor lo recoge, **siempre**, aunque salgas por un ¦return¦ temprano. Atar un recurso a la vida de un objeto es la idea más valiosa de C++:
:::cpp
{ std::lock_guard<std::mutex> g(m);  // bloquea
  estado = nuevo;
}                                     // libera, pase lo que pase
:::
¦std::unique_ptr¦ hace lo mismo con la memoria: casi no hay razón para escribir ¦new¦ y ¦delete¦.

## Interfaces y polimorfismo
:::cpp
struct Sensor { virtual float lee() = 0; virtual ~Sensor() = default; };
struct Real : Sensor { float lee() override; };
struct Falso : Sensor { float v; float lee() override { return v; } };
:::
El control recibe un ¦Sensor&¦ y no sabe cuál es. Así se prueba en el computador sin hardware. Costo: un puntero por objeto (a la tabla virtual) y una llamada indirecta, unos pocos ciclos.
!uso Prefiere **composición** ("un robot *tiene* motores") a **herencia** ("un robot *es* un motor"). Hereda solo para cumplir una interfaz.

## Plantillas
Código que se genera para cada tipo, sin costo al correr:
:::cpp
template <typename T, size_t N>
class Cola { T d_[N]; size_t e_ = 0, s_ = 0; /* … */ };
Cola<Trama, 32> rx;    // tamaño fijo, sin montículo
:::
Costo posible: más código en flash por cada combinación.

## La biblioteca estándar
|¦std::array¦|arreglo fijo que sabe su tamaño|
|¦std::vector¦|crece; al llenarse duplica y copia: $O(1)$ amortizado, $O(n)$ a veces|
|¦std::unordered_map¦|tabla hash|
|¦std::optional¦|"valor o nada", mejor que devolver −1|
$$ \text{copias al crecer duplicando}<2n $$ # Usa reserve() si conoces el tamaño.

## Pasar parámetros
Pequeños: por valor. Grandes que solo se leen: ¦const T&¦. Para modificar: ¦T&¦. Para entregar la propiedad: ¦std::move¦.

## C++ en un microcontrolador
Sí: clases, ¦constexpr¦, plantillas, referencias, RAII. Con cuidado: ¦String¦, ¦vector¦ que crece, excepciones (se suelen desactivar), ¦iostream¦ (decenas de KB).

## Principios que envejecen bien
Una clase, una responsabilidad. Depende de interfaces, no de detalles. Funciones cortas con nombres honestos. Si no puedes probarla sola, está mal separada.`,
form: [[R`sizeof=\text{campos}+\text{relleno}+\text{puntero virtual}`, 'Tamaño de un objeto'], [R`n+n/2+n/4+\dots<2n`, 'Copias de un vector que duplica']],
ejemplo: { t: 'Separar el control del hardware para poder probarlo', d: { f: 1000, h: 5, c: 240, m: 6 }, c: ({ f, h, c, m }) => ({ T: 1000 / f, cy: h * m, us: (h * m) / c, pc: (100 * h * m * f) / (c * 1e6), b: 4 * m }), x: R`
**Problema.** Un controlador lee el encoder y escribe PWM directamente. Para probar un cambio hay que subirlo al robot y arriesgar que se estrelle.
**Rediseño.** Dos interfaces:
:::cpp
struct Encoder { virtual float rad() = 0; };
struct Puente  { virtual void duty(float d) = 0; };
class Lazo {
 public:
  Lazo(Encoder& e, Puente& p, Pid pid) : e_(e), p_(p), pid_(pid) {}
  void paso(float dt) { p_.duty(pid_.paso(ref - e_.rad(), dt)); }
  float ref = 0;
 private: Encoder& e_; Puente& p_; Pid pid_;
};
:::
En el robot recibe las versiones reales; en el computador, una **planta simulada** que cumple las dos interfaces. El ¦Lazo¦ es exactamente el mismo código.
**¿Cuánto cuesta?** {{m}} llamadas virtuales por ciclo × ~{{h}} ciclos = {{cy}} ciclos: {{us:3}} µs a {{c}} MHz. Con lazo de {{f}} Hz, el {{pc:3}} % del tiempo. Y {{b}} bytes de punteros.
**Qué se gana.** Miles de pruebas automáticas por minuto: escalón, saturación, encoder desconectado, ¦dt¦ irregular.
**Interpretación.** Una abstracción se justifica por lo que permite hacer. Aquí permite **equivocarse gratis**.` },
lab: ['ordena', { a: 'mezcla', n: 60, o: 'azar', s: 7, v: 12 }, ['Los cuatro algoritmos cumplen la misma interfaz: recibir un arreglo y dejarlo ordenado. El dibujo no sabe cuál corre.', 'Cambia de algoritmo: ¿qué parte del programa no cambió?', 'Piensa cómo agregarías un quinto sin tocar los demás.']],
ej: [
{ n: 1, g: (r) => ({ n: r.e(1, 6), b: r.e(1, 3), v: r.de([0, 1]) }), x: d => `En un micro de 32 bits, una clase tiene ${d.n} \`float\` y ${d.b} \`uint8_t\`${d.v ? ' y una función virtual' : ' y ninguna función virtual'}. ¿Cuántos bytes ocupa un objeto? ¿Y un arreglo de 50?`, p: [['s', 'Objeto', 'bytes', 0.001], ['a', 'Arreglo', 'bytes', 0.001]], s: ({ n, b, v }) => { const s = 4 * n + 4 + 4 * v; return { s, a: 50 * s }; }, h: ['Los métodos no ocupan sitio en el objeto.', 'Los bytes sueltos se redondean a 4; cada clase con virtuales agrega un puntero de 4.'], y: R`{{s}} y {{a}} bytes.`, m: [[({ n, b, v }) => ({ s: 4 * n + b + 4 * v }), 'Falta el relleno de alineación.']] },
{ n: 2, g: (r) => ({ k: r.e(3, 16) }), x: d => `Un \`std::vector\` empieza con capacidad 1 y **duplica** al llenarse. Se agregan ${2 ** d.k} elementos uno por uno. ¿Cuántas veces cambia de tamaño y cuántas copias de elementos hace en total?`, p: [['r', 'Cambios', '', 0.001], ['c', 'Copias', '', 0.001]], s: ({ k }) => ({ r: k, c: 2 ** k - 1 }), h: ['Al pasar de capacidad $c$ a $2c$ copia $c$ elementos.', '$1+2+4+\\dots+2^{k-1}$.'], y: R`{{r}} cambios y {{c:0}} copias: menos de una por elemento.`, m: [[({ k }) => ({ c: 2 ** (2 * k - 1) }), 'Eso pasaría si creciera de uno en uno.']] },
{ n: 3, g: (r) => ({ f: r.de([72, 168, 240]), k: r.de([1, 5, 10, 20]), n: r.e(5, 40, 5), c: r.e(4, 10) }), x: 'Un lazo de {{k}} kHz hace {{n}} llamadas virtuales por ciclo, cada una con {{c}} ciclos de sobrecosto, en un micro de {{f}} MHz. ¿Qué porcentaje de CPU consumen? ¿Cuántos ciclos hay disponibles por vuelta?', p: [['p', 'CPU', '%'], ['d', 'Disponibles', '']], s: ({ f, k, n, c }) => ({ p: (100 * n * c * k * 1000) / (f * 1e6), d: (f * 1000) / k }), h: ['Ciclos por vuelta: $f_{cpu}/f_{lazo}$.'], y: R`{{p:3}} % de {{d:0}} ciclos.`, m: [[({ f, k, c }) => ({ p: (100 * c * k * 1000) / (f * 1e6) }), 'Multiplica por el número de llamadas.']] },
],
falla: { t: 'una medición que se detiene', x: 'Un robot guarda la trayectoria en un `std::vector` dentro del lazo de 1 kHz. Todo va bien, salvo tirones de unos milisegundos cada vez más espaciados pero **más largos**.', q: '¿Qué los causa?', l: ['El PID mal sintonizado', 'El vector duplica y copia todo: cada vez menos seguido, pero con más datos', 'El sensor falla', 'La batería'], ok: 1, si: 'Promedio excelente, peor caso inaceptable. `reserve()` al inicio, o una cola circular de tamaño fijo.', no: ['No se espaciaría.', '', 'No seguiría un patrón de potencias de 2.', 'No tiene ese ritmo.'] },
preg: [
{ q: 'Encapsular sirve, sobre todo, para…', o: ['esconder errores', 'garantizar que el objeto siempre esté en un estado válido', 'ir más rápido', 'ahorrar flash'], ok: 1, si: 'Solo hay un lugar donde puede romperse la regla.', no: '¿Qué pasa si cualquiera escribe la velocidad máxima?' },
{ q: '"Un robot tiene cuatro motores" se modela con…', o: ['herencia', 'composición', 'plantillas', 'variables globales'], ok: 1, si: '"Tiene" es composición; "es un" es herencia.', no: '¿Un robot es un tipo de motor?' },
{ q: 'RAII evita…', o: ['los errores de lógica', 'olvidar liberar un recurso al salir por cualquier camino', 'usar clases', 'compilar'], ok: 1, si: 'El destructor siempre se ejecuta.', no: 'Piensa en un return a mitad de función con el mutex tomado.' },
],
explica: { q: 'Explica qué es un objeto con el control remoto y por qué conviene que la caja esté cerrada.', claves: ['Junta datos y acciones que van juntos.', 'Se usa por sus botones, sin saber cómo funciona dentro.', 'Cerrado, nadie lo deja en un estado imposible.', 'Se puede cambiar el interior sin que quien lo usa se entere.'] },
uso: R`
- **ROS 2:** nodos como clases, con RAII en todo.
- **Drivers:** una interfaz, varias placas.
- **Simulación:** el mismo control con planta real o falsa.
- **Bibliotecas de álgebra** como Eigen, con plantillas.`,
ref: [['stroustrup', 'Clases, RAII, plantillas y biblioteca estándar']],
};
