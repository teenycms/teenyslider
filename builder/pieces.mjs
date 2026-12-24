// Called by build.sh: packs the minified engine and styles into builder/pieces.json.
import { readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const [out, version, core, all] = process.argv.slice(2);
const read = file => readFileSync(`${out}/${file}`, 'utf8').trim();
const piece = name => ({ js: read(`parts/${name}.min.js`), css: read(`parts/${name}.min.css`) });
const size = name => ['js', 'css'].reduce((n, ext) => n + gzipSync(read(`${name}.min.${ext}`), { level: 9 }).length, 0);

writeFileSync('builder/pieces.json', JSON.stringify({
  version,
  queue: read('parts/_queue.min.js'),
  engine: piece('_engine'),
  // The ready-made files, so the builder can say when one of them is the better pick.
  core: { size: size('teenyslider.core'), styles: core.split(' ') },
  full: { size: size('teenyslider') },
  styles: Object.fromEntries(all.split(' ').map(name => [name, piece(name)]))
}));
