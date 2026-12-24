// Glosario completo: términos del libro 3D, los que añade cada cartucho y los propios de la academia.
import { GLOSARIO as BASE } from '../../manual/motor/glosario.js';
import { DEL_LIBRO } from './glosario-libro.js';
import { NUEVOS } from './terminos.js';
export const GLOSARIO = { ...DEL_LIBRO, ...BASE, ...NUEVOS };
