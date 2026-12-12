import { readFile, writeFile } from 'node:fs/promises';

const indexPath = new URL('../dist/index.html', import.meta.url);
const html = await readFile(indexPath, 'utf8');
const bridgePath = '../../engine/bridge.js';

if (!html.includes(bridgePath)) {
  throw new Error(`Expected hub bridge path "${bridgePath}" in built module entry.`);
}

await writeFile(indexPath, html.replace(bridgePath, '../../../engine/bridge.js'));
