// SPDX-License-Identifier: GPL-3.0-only
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {OBJLoader} from 'three/addons/loaders/OBJLoader.js';
import {DxfViewer} from 'dxf-viewer';

export async function openDxf(container,blob,{onStatus,onWarning,onReady}){
  const worker=new Worker(new URL('./dxf-worker.js',import.meta.url),{type:'module'});
  const viewer=new DxfViewer(container,{autoResize:true,clearColor:new THREE.Color(0x151c26),blackWhiteInversion:true,retainParsedDxf:true,antialias:true});
  const canvas=viewer.GetCanvas();canvas.setAttribute('aria-label','2D CAD drawing. Drag to pan, scroll to zoom. Use the view controls for keyboard operation.');canvas.tabIndex=0;
  viewer.Subscribe('message',e=>onWarning(e.message));
  const url=URL.createObjectURL(blob);let timer;
  try{
    await Promise.race([viewer.Load({url,fonts:[new URL('./NotoSans-Regular.ttf',import.meta.url).href],workerFactory:()=>worker,progressCbk:phase=>onStatus(({font:'Loading drawing font…',fetch:'Reading drawing…',parse:'Parsing drawing entities…',prepare:'Preparing drawing geometry…'})[phase]||'Loading drawing…')}),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Drawing preparation exceeded 45 seconds. Try a smaller drawing or simplify the CAD export.')),45000);})]);
    const bounds=viewer.GetBounds();if(!bounds)throw Error('No renderable model-space geometry was found in this drawing. Paper layouts, Xrefs or unsupported entities may need a simplified DXF export.');
    const layers=[...viewer.GetLayers()],dxf=viewer.GetDxf();
    onReady({entities:dxf?.entities?.length||0,layers:layers.length});
    const fit=()=>{viewer.SetSize(Math.max(container.clientWidth,1),Math.max(container.clientHeight,1));const b=viewer.GetBounds(),o=viewer.GetOrigin();if(b)viewer.FitView(b.minX-o.x,b.maxX-o.x,b.minY-o.y,b.maxY-o.y,.15);viewer.Render();};
    const zoom=factor=>{const c=viewer.GetCamera();viewer.SetView({x:c.position.x,y:c.position.y},(c.right-c.left)/c.zoom*factor);viewer.Render();};
    const pan=(dx,dy)=>{const c=viewer.GetCamera(),w=(c.right-c.left)/c.zoom;viewer.SetView({x:c.position.x+dx*w*.12,y:c.position.y+dy*w*.12},w);viewer.Render();};
    canvas.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','f','F'].includes(e.key)){e.preventDefault();if(e.key==='f'||e.key==='F')fit();else if(e.key==='+'||e.key==='=')zoom(.8);else if(e.key==='-')zoom(1.25);else pan(e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0,e.key==='ArrowDown'?-1:e.key==='ArrowUp'?1:0);}});
    return {fit,zoom,pan,layers,toggleLayer:(name,show)=>viewer.ShowLayer(name,show),background:light=>viewer.SetClearColor(light?0xffffff:0x151c26),destroy:()=>{worker.terminate();viewer.Destroy();}};
  }catch(e){worker.terminate();viewer.Destroy();throw e;}finally{clearTimeout(timer);URL.revokeObjectURL(url);}
}

export async function openObj(container,text,{onReady}){
  const scene=new THREE.Scene();scene.background=new THREE.Color(0x151c26);
  const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.outputColorSpace=THREE.SRGBColorSpace;container.append(renderer.domElement);
  const camera=new THREE.PerspectiveCamera(45,1,.01,10000);const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;
  let object;try{object=new OBJLoader().parse(text);}catch(error){renderer.dispose();renderer.forceContextLoss();controls.dispose();renderer.domElement.remove();throw Error('This OBJ could not be parsed. Export a polygon mesh as Wavefront OBJ and try again.');}const meshes=[];let vertices=0,triangles=0;
  object.traverse(child=>{if(child.geometry){const count=child.geometry.getAttribute('position')?.count||0;vertices+=count;if(child.isMesh){triangles+=(child.geometry.index?.count||count)/3;meshes.push(child);const old=Array.isArray(child.material)?child.material:[child.material];old.forEach(m=>m?.dispose());if(!child.geometry.getAttribute('normal'))child.geometry.computeVertexNormals();child.material=new THREE.MeshStandardMaterial({color:0xcbd8e4,roughness:.62,metalness:.08,side:THREE.DoubleSide,vertexColors:!!child.geometry.getAttribute('color')});}}});
  if(!vertices){renderer.dispose();controls.dispose();renderer.domElement.remove();throw Error('This OBJ has no renderable geometry. Export a polygon mesh as a Wavefront OBJ and try again.');}
  const box=new THREE.Box3().setFromObject(object);if(box.isEmpty()||![box.min.x,box.min.y,box.min.z,box.max.x,box.max.y,box.max.z].every(Number.isFinite)){renderer.dispose();controls.dispose();renderer.domElement.remove();throw Error('The OBJ contains invalid geometry or coordinates.');}
  const center=box.getCenter(new THREE.Vector3());object.position.sub(center);const root=new THREE.Group();root.add(object);scene.add(root);
  scene.add(new THREE.HemisphereLight(0xddeeff,0x52606d,2.3));const key=new THREE.DirectionalLight(0xffffff,3.3);key.position.set(3,5,4);scene.add(key);const fill=new THREE.DirectionalLight(0xb9d5ff,1.5);fill.position.set(-4,2,-3);scene.add(fill);
  let grid=null,radius=1,stopped=false,frame;
  const directions={perspective:new THREE.Vector3(1,.75,1),top:new THREE.Vector3(0,1,.001),front:new THREE.Vector3(0,0,1),right:new THREE.Vector3(1,0,0)};
  const fit=(view='perspective')=>{const b=new THREE.Box3().setFromObject(root),sphere=b.getBoundingSphere(new THREE.Sphere());radius=Math.max(sphere.radius,.01);const distance=radius/Math.sin(THREE.MathUtils.degToRad(camera.fov/2))/Math.min(1,camera.aspect)*1.15;camera.near=Math.max(radius/10000,.000001);camera.far=Math.max(distance*100,radius*1000);camera.up.set(0,1,0);camera.position.copy(directions[view]||directions.perspective).normalize().multiplyScalar(distance).add(sphere.center);controls.target.copy(sphere.center);controls.minDistance=radius*.015;controls.maxDistance=radius*100;camera.updateProjectionMatrix();controls.update();};
  const resize=()=>{const w=Math.max(container.clientWidth,1),h=Math.max(container.clientHeight,1);renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();};
  const observer=new ResizeObserver(resize);observer.observe(container);resize();fit();
  const draw=()=>{if(stopped)return;controls.update();renderer.render(scene,camera);frame=requestAnimationFrame(draw);};draw();
  const canvas=renderer.domElement;canvas.tabIndex=0;canvas.setAttribute('aria-label','3D OBJ model. Drag to rotate, right-drag to pan and scroll to zoom. Use view buttons for keyboard operation.');
  const zoom=factor=>{camera.position.sub(controls.target).multiplyScalar(factor).add(controls.target);controls.update();};
  const pan=(dx,dy)=>{const distance=camera.position.distanceTo(controls.target)*.08;const right=new THREE.Vector3().setFromMatrixColumn(camera.matrix,0),up=new THREE.Vector3().setFromMatrixColumn(camera.matrix,1);const delta=right.multiplyScalar(dx*distance).add(up.multiplyScalar(dy*distance));camera.position.add(delta);controls.target.add(delta);controls.update();};
  canvas.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','f','F'].includes(e.key)){e.preventDefault();if(e.key==='f'||e.key==='F')fit();else if(e.key==='+'||e.key==='=')zoom(.8);else if(e.key==='-')zoom(1.25);else pan(e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0,e.key==='ArrowDown'?-1:e.key==='ArrowUp'?1:0);}});
  onReady({vertices,triangles:Math.round(triangles),meshes:meshes.length});
  return {fit,zoom,pan,layers:[],wireframe:enabled=>meshes.forEach(m=>m.material.wireframe=enabled),background:light=>{scene.background.set(light?0xf0f3f6:0x151c26);},up:axis=>{root.rotation.x=axis==='z'?-Math.PI/2:0;fit();},grid:show=>{if(show&&!grid){grid=new THREE.GridHelper(radius*3,20,0x68798b,0x364451);grid.position.y=new THREE.Box3().setFromObject(root).min.y;scene.add(grid);}if(grid)grid.visible=show;},destroy:()=>{stopped=true;cancelAnimationFrame(frame);observer.disconnect();controls.dispose();scene.traverse(c=>{c.geometry?.dispose();const materials=Array.isArray(c.material)?c.material:[c.material];materials.forEach(m=>m?.dispose());});renderer.dispose();renderer.forceContextLoss();canvas.remove();}};
}
