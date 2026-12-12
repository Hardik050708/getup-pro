// SPDX-License-Identifier: GPL-3.0-only
import {build} from 'esbuild';
import {mkdir,copyFile,writeFile,readFile,unlink,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url));process.chdir(root);
const out='dist/viewer-assets';await mkdir(out,{recursive:true});
await build({entryPoints:['viewer-src/engines.js','viewer-src/dxf-worker.js','viewer-src/dwg-worker.js'],bundle:true,format:'esm',platform:'browser',target:'es2022',outdir:out,minify:true,legalComments:'linked',external:['node:module','node:fs','node:path','node:url','fs','path']});
await copyFile('node_modules/@mlightcad/libredwg-web/wasm/libredwg-web.wasm',`${out}/libredwg-web.wasm`);
// Asset URLs and hashes are pinned in assets.json. No model files are sent to a server.
const manifest=JSON.parse(await readFile('viewer-src/assets.json','utf8'));
await mkdir('node_modules/.cache/getup-pro',{recursive:true});
for(const asset of manifest){const destination=path.join(out,asset.name),cache=path.join('node_modules/.cache/getup-pro',asset.name);let bytes;try{bytes=await readFile(cache);}catch{try{bytes=await readFile(destination);}catch{}}if(!bytes||createHash('sha256').update(bytes).digest('hex')!==asset.sha256){const response=await fetch(asset.url);if(!response.ok)throw Error(`Asset download failed: ${asset.name} (${response.status})`);bytes=Buffer.from(await response.arrayBuffer());if(createHash('sha256').update(bytes).digest('hex')!==asset.sha256)throw Error(`Asset integrity mismatch: ${asset.name}`);}await writeFile(cache,bytes);if(bytes.length>20000000){await writeFile(destination+'.part1',bytes.subarray(0,16000000));await writeFile(destination+'.part2',bytes.subarray(16000000));await unlink(destination).catch(()=>{});}else await writeFile(destination,bytes);}
await mkdir(`${out}/licenses`,{recursive:true});
for(const pkg of ['three','dxf-viewer','earcut','loglevel','opentype.js']){for(const name of await readdir(`node_modules/${pkg}`)){if(/^(LICENSE|COPYING)/i.test(name))await copyFile(`node_modules/${pkg}/${name}`,`${out}/licenses/${pkg}-${name}`);}}
await copyFile('THIRD_PARTY_NOTICES.md','dist/THIRD_PARTY_NOTICES.md');await copyFile('LICENSE','dist/LICENSE');
console.log('Built local OBJ, DXF and DWG viewers, font, licenses and corresponding-source archives.');
