// SPDX-License-Identifier: GPL-3.0-only
const $=id=>document.getElementById(id),MAX=10*1024*1024;
let engine=null,current=null,busy=false,light=false;
const status=text=>$('load-status').textContent=text;
function notice(id,message){$(id).textContent=message||'';$(id).hidden=!message;}
function controls(enabled){for(const id of ['fit','zoom-in','zoom-out','pan-left','pan-right','pan-up','pan-down','background','download'])$(id).disabled=!enabled;}
function dbFile(id){return new Promise((resolve,reject)=>{const request=indexedDB.open('getup-pro-files',1);request.onupgradeneeded=()=>request.result.createObjectStore('files');request.onerror=()=>reject(Error('Local file storage is unavailable.'));request.onsuccess=()=>{const db=request.result,tx=db.transaction('files'),get=tx.objectStore('files').get(id);get.onsuccess=()=>resolve(get.result);get.onerror=()=>reject(get.error);tx.oncomplete=()=>db.close();};});}
async function decodeDwg(buffer){return new Promise((resolve,reject)=>{const worker=new Worker('./viewer-assets/dwg-worker.js',{type:'module'});const finish=(error,bytes)=>{clearTimeout(timer);worker.terminate();error?reject(Error(error)):resolve(new Blob([bytes]));};const timer=setTimeout(()=>finish('DWG conversion exceeded 45 seconds. Try a smaller file or export DXF.'),45000);worker.onmessage=({data})=>{if(data.phase)status(data.phase);else if(data.error)finish(data.error);else if(data.bytes)finish(null,data.bytes);};worker.onerror=()=>finish('The DWG decoder could not start. Reload the page or export DXF.');worker.postMessage({buffer},[buffer]);});}
async function openFile(blob,name){
 if(busy)return;busy=true;engine?.destroy();engine=null;current=null;controls(false);$('stats').textContent='Loading file…';$('canvas-host').replaceChildren();$('layer-panel').hidden=true;$('layer-list').replaceChildren();notice('error','');notice('warning','');$('empty-state').hidden=true;$('loading').hidden=false;status('Reading file…');$('file-input').disabled=true;for(const id of ['sample-dxf','sample-obj','sample-dwg'])$(id).disabled=true;
 for(const id of ['angle','wireframe-label','grid-label','up-axis'])$(id).hidden=true;$('wireframe').checked=false;$('grid').checked=false;$('up-axis').value='y';$('angle').value='perspective';light=false;$('background').textContent='Light background';$('background').setAttribute('aria-pressed','false');
 try{
  if(!blob?.size)throw Error('This file is empty or is unavailable in this browser.');if(blob.size>MAX)throw Error('Choose a file no larger than 10 MB.');const ext=name.split('.').pop().toLowerCase();if(!['obj','dwg','dxf'].includes(ext))throw Error('Open OBJ for 3D or DWG/DXF for 2D. Export SketchUp SKP to OBJ first.');
  $('file-name').textContent=name;$('file-info').textContent=`${ext.toUpperCase()} · ${(blob.size/1024).toFixed(1)} KB · Local preview`;
  const {openObj,openDxf}=await import('./viewer-assets/engines.js');
  if(ext==='obj'){
   status('Preparing 3D model…');engine=await openObj($('canvas-host'),await blob.text(),{onReady:info=>$('stats').textContent=`${info.meshes} meshes · ${info.vertices.toLocaleString()} vertices · ${info.triangles.toLocaleString()} triangles · Model units`});for(const id of ['angle','wireframe-label','grid-label','up-axis'])$(id).hidden=false;
  }else{
   let drawing=blob;if(ext==='dwg'){const buffer=await blob.arrayBuffer();if(!/^AC10\d\d/.test(new TextDecoder().decode(buffer.slice(0,6))))throw Error('This file does not have a recognized DWG signature. Export a valid DWG or ASCII DXF from your CAD application.');drawing=await decodeDwg(buffer);}
   else if((await blob.slice(0,24).text()).startsWith('AutoCAD Binary DXF'))throw Error('Binary DXF is not supported. Save the drawing as ASCII DXF and try again.');
   engine=await openDxf($('canvas-host'),drawing,{onStatus:status,onWarning:text=>notice('warning',text),onReady:info=>$('stats').textContent=`${info.entities.toLocaleString()} entities · ${info.layers} layers · Model units`});
   $('layer-panel').hidden=false;for(const layer of engine.layers){const label=document.createElement('label'),input=document.createElement('input'),span=document.createElement('span');input.type='checkbox';input.checked=layer.visible!==false;input.addEventListener('change',()=>engine.toggleLayer(layer.name,input.checked));span.textContent=layer.displayName||layer.name;label.append(input,span);$('layer-list').append(label);}
  }
  engine.fit();current={blob,name};controls(true);$('interaction-hint').textContent=ext==='obj'?'Drag: orbit · Right drag: pan · Scroll: zoom · F: fit':'Drag: pan · Scroll: zoom · Arrows: pan · F: fit';
 }catch(error){engine?.destroy();engine=null;$('canvas-host').replaceChildren();$('empty-state').hidden=false;$('stats').textContent='No file loaded';notice('error',error.message||'The file could not be opened. Try a simplified CAD export.');}
 finally{busy=false;$('loading').hidden=true;$('file-input').disabled=false;for(const id of ['sample-dxf','sample-obj','sample-dwg'])$(id).disabled=false;}
}
$('file-input').addEventListener('change',e=>{const file=e.target.files[0];if(file)openFile(file,file.name);e.target.value='';});
for(const ext of ['dxf','obj','dwg'])$('sample-'+ext).addEventListener('click',async()=>{try{const res=await fetch(ext==='dwg'?'viewer-assets/sample-Line-2000.dwg':`samples/studio.${ext}`);if(!res.ok)throw Error('The sample could not be loaded.');await openFile(await res.blob(),ext==='dwg'?'LibreDWG sample Line.dwg':`Getup Studio.${ext}`);}catch(e){notice('error',e.message);}});
$('fit').onclick=()=>engine?.fit($('angle').value);$('zoom-in').onclick=()=>engine?.zoom(.8);$('zoom-out').onclick=()=>engine?.zoom(1.25);
for(const [id,x,y]of [['left',-1,0],['right',1,0],['up',0,1],['down',0,-1]])$('pan-'+id).onclick=()=>engine?.pan(x,y);
$('angle').onchange=e=>engine?.fit(e.target.value);$('up-axis').onchange=e=>engine?.up(e.target.value);$('wireframe').onchange=e=>engine?.wireframe(e.target.checked);$('grid').onchange=e=>engine?.grid(e.target.checked);
$('background').onclick=()=>{light=!light;engine?.background(light);$('background').textContent=light?'Dark background':'Light background';$('background').setAttribute('aria-pressed',String(light));};
$('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await $('viewer-shell').requestFullscreen();}catch{notice('warning','Fullscreen is unavailable in this browser. You can expand the browser window instead.');}};
$('download').onclick=()=>{if(!current)return;const url=URL.createObjectURL(current.blob),a=document.createElement('a');a.href=url;a.download=current.name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
window.addEventListener('pagehide',()=>engine?.destroy());
const params=new URLSearchParams(location.search),projectId=params.get('project'),fileId=params.get('file');if(projectId)$('back-link').href=`index.html#project/${encodeURIComponent(projectId)}/design`;
if(fileId){try{const state=JSON.parse(localStorage.getItem('getup_pro_rdash_v1')||'{}'),project=state.projects?.find(p=>p.id===projectId),meta=project?.files?.find(f=>f.id===fileId),blob=await dbFile(fileId);if(!meta||!blob)throw Error('This design is not stored in this browser. Return to the project and upload it here, or open a local file.');await openFile(blob,meta.name);}catch(error){notice('error',error.message);}}
