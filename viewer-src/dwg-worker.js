// SPDX-License-Identifier: GPL-3.0-only
import {LibreDwg} from '@mlightcad/libredwg-web';
self.onmessage=async ({data})=>{
  try{
    self.postMessage({phase:'Loading the DWG decoder…'});
    const engine=await LibreDwg.create(new URL('./',self.location.href).href.replace(/\/$/,''));
    self.postMessage({phase:'Converting DWG geometry to DXF locally…'});
    const bytes=engine.dwg_write_dxf(data.buffer);
    if(!bytes?.byteLength)throw Error('This DWG could not be converted. It may use unsupported entities, a damaged file or an unsupported version. Export a DXF from your CAD software and try again.');
    const output=bytes.slice();
    self.postMessage({bytes:output.buffer},[output.buffer]);
  }catch(error){self.postMessage({error:error.message||'The DWG decoder could not open this drawing.'});}
};
