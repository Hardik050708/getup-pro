// SPDX-License-Identifier: GPL-3.0-only
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {OBJLoader} from 'three/addons/loaders/OBJLoader.js';
import {Box3} from 'three';
import DxfParser from './node_modules/dxf-viewer/src/parser/DxfParser.js';
import {LibreDwg} from '@mlightcad/libredwg-web';
const root=fileURLToPath(new URL('./',import.meta.url));process.chdir(root);
const model=new OBJLoader().parse(fs.readFileSync('dist/samples/studio.obj','utf8'));
const box=new Box3().setFromObject(model);assert.equal(box.min.x,-4);assert.equal(box.max.x,4);assert.ok(box.max.y>2.7);assert.equal(model.children.filter(c=>c.isMesh).length,9);
const parser=new DxfParser(),dxf=parser.parseSync(fs.readFileSync('dist/samples/studio.dxf','utf8'));
assert.equal(dxf.entities.length,7);assert.equal(dxf.entities.filter(e=>e.type==='TEXT').length,2);assert.ok(dxf.tables.layer.layers.Walls);
const lib=await LibreDwg.create(path.resolve('node_modules/@mlightcad/libredwg-web/wasm').replaceAll('\\','/'));
for(const name of ['sample-Line-2000.dwg','fixture-Line-2007.dwg']){const file=fs.readFileSync('dist/viewer-assets/'+name);const bytes=lib.dwg_write_dxf(file.buffer.slice(file.byteOffset,file.byteOffset+file.byteLength));assert.ok(bytes?.length>100);const drawing=parser.parseSync(new TextDecoder().decode(bytes));assert.ok(drawing.entities.some(e=>e.type==='LINE'));console.log(`Verified ${name}: local DWG to DXF conversion, LINE geometry retained.`);}
for(const asset of JSON.parse(fs.readFileSync('viewer-src/assets.json'))){let bytes;if(asset.name==='libredwg-source-v0.9.11.tar.gz')bytes=Buffer.concat([fs.readFileSync('dist/viewer-assets/'+asset.name+'.part1'),fs.readFileSync('dist/viewer-assets/'+asset.name+'.part2')]);else bytes=fs.readFileSync('dist/viewer-assets/'+asset.name);assert.equal(createHash('sha256').update(bytes).digest('hex'),asset.sha256,asset.name);}
assert.equal(JSON.parse(fs.readFileSync('package.json')).license,'GPL-3.0-only');
console.log('Passed: sample OBJ geometry/bounds, DXF entities/layers/text, two DWG versions and distributed asset/source integrity.');
