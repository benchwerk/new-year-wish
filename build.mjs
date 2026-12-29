// Packs everything in src/ into one index.html that works offline: node build.mjs
import fs from 'node:fs';
const read = f => fs.readFileSync(new URL('src/' + f, import.meta.url));
const data = (f, type) => `data:${type};base64,${read(f).toString('base64')}`;
const files = { 'scene.glsl': 'text/plain', 'mark.svg': 'image/svg+xml', 'SpaceGrotesk-Bold.ttf': 'font/ttf', 'score.m4a': 'audio/mp4' };
const modules = ['main', 'film', 'engine', 'bird', 'save', 'mp4'];
const FILES = Object.fromEntries(Object.entries(files).map(([f, type]) => [f, data(f, type)]));
// modules inside data addresses can only find each other by plain names
const imports = Object.fromEntries(modules.map(m => [m, 'data:text/javascript;base64,' + Buffer.from(read(m + '.js').toString().replace(/from\s*'\.\/(\w+)\.js'/g, "from'$1'")).toString('base64')]));
const html = read('page.html').toString().replace('__FILES__', () => JSON.stringify(FILES)).replace('__MODULES__', () => JSON.stringify({ imports }));
fs.writeFileSync(new URL('index.html', import.meta.url), html);
console.log(`index.html ${(html.length / 1e6).toFixed(1)} MB`);
