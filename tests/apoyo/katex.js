// Carga KaTeX (UMD) dentro de Node, donde el proyecto es "type": "module".
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const mod = { exports: {} };
vm.runInNewContext(readFileSync(new URL('../../academia/vendor/katex/katex.min.js', import.meta.url), 'utf8'), { module: mod, exports: mod.exports, console });
export default mod.exports;
