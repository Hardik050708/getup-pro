# Getup Pro — licenses and corresponding source

Getup Pro is licensed under **GPL-3.0-only**, selected by the project owner on 12 December 2026. See [LICENSE](LICENSE). Copyright 2026 Getup Pro contributors. Distributed without warranty. Third-party components retain the notices and licenses below. The viewer integration was added by Getup Pro; upstream libraries are unmodified and bundled with esbuild.

## DWG decoder: LibreDWG Web 0.9.11

GPL-3.0; MLight Lee and GNU LibreDWG contributors. [Upstream source](https://github.com/mlightcad/libredwg-web/tree/857217daa0341a87c3462b2c7fe44738fcabb469), tag v0.9.11. Its complete source snapshot includes the C library, JavaScript/TypeScript bindings, configure/CMake files and WASM build scripts. Getup Pro's worker calls its `dwg_write_dxf` API; it does not modify the decoder.

The exact corresponding-source archive is offered from this same website in two parts to fit static hosting's asset limit: [part 1](viewer-assets/libredwg-source-v0.9.11.tar.gz.part1), [part 2](viewer-assets/libredwg-source-v0.9.11.tar.gz.part2). Download both and concatenate in that order before extraction:

```sh
cat libredwg-source-v0.9.11.tar.gz.part1 libredwg-source-v0.9.11.tar.gz.part2 > libredwg-source-v0.9.11.tar.gz
tar -xzf libredwg-source-v0.9.11.tar.gz
```

PowerShell: use `cmd /c copy /b libredwg-source-v0.9.11.tar.gz.part1+libredwg-source-v0.9.11.tar.gz.part2 libredwg-source-v0.9.11.tar.gz`. Build instructions are in `bindings/javascript/README.md` and `bindings/javascript/package.json` in that archive. Its SHA256 and upstream URL are pinned in `viewer-src/assets.json` in the public repository. The app's complete integration source and build scripts are available at [Hardik050708/getup-pro](https://github.com/Hardik050708/getup-pro).

The LibreDWG snapshot's jsmn submodule is supplied separately as [jsmn-source.tar.gz](viewer-assets/jsmn-source.tar.gz), commit `85695f3d5903b1cd5b4030efe50db3b4f5f3c928` (MIT). Extract it into the snapshot's `jsmn/` directory if rebuilding with that optional dependency. The bundled WASM SHA256 matches the v0.9.11 source snapshot's checked-in WASM. `sample-Line-2000.dwg` and `fixture-Line-2007.dwg` are upstream GPL test fixtures included for validation and the sample DWG button, with provenance pinned in the asset manifest.

## DXF Viewer 1.0.51

MPL-2.0; Artyom Lebedev and contributors. [Upstream](https://github.com/vagran/dxf-viewer). Unmodified source and license are distributed as [dxf-viewer-source-1.0.51.tgz](viewer-assets/dxf-viewer-source-1.0.51.tgz); the license text is also [available separately](viewer-assets/licenses/dxf-viewer-LICENSE). MPL-covered files remain available under MPL-2.0.

## Other bundled runtime components

- Three.js 0.186.1, MIT, copyright Three.js authors — [license](viewer-assets/licenses/three-LICENSE).
- Earcut 3.x, ISC, copyright Mapbox — [license](viewer-assets/licenses/earcut-LICENSE).
- Loglevel 1.x, MIT, copyright Tim Perry — [license](viewer-assets/licenses/loglevel-LICENSE-MIT).
- OpenType.js 1.3.x, MIT, copyright Frederik De Bleser and contributors — [license](viewer-assets/licenses/opentype.js-LICENSE).
- Noto Sans Regular, SIL Open Font License 1.1, copyright Google LLC — [license](viewer-assets/OFL.txt). This font renders CAD drawing labels; the application UI uses the operating system font stack.

Exact dependency versions and integrity hashes are recorded in `package-lock.json`. Built bundle `.LEGAL.txt` files retain embedded upstream comments. Build tool esbuild is MIT-licensed and is not shipped as a runtime executable. Generated assets are rebuilt with `npm ci` followed by `npm run build:viewer`.

Samples `studio.obj` and `studio.dxf` were authored for Getup Pro and are covered by the project license. Uploaded user designs remain their owners' content; the application's code license does not transfer ownership of those files.
