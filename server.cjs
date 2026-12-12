const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'dist');
const server=http.createServer((req,res)=>{
  let pathname;
  try{pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);}catch{res.writeHead(400).end();return;}
  const file=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
  if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
  fs.readFile(file,(error,data)=>{
    if(error){res.writeHead(404).end('Not found');return;}
    res.writeHead(200,{'Content-Type':{'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.wasm':'application/wasm','.ttf':'font/ttf','.obj':'text/plain','.dxf':'application/dxf','.dwg':'application/acad','.gz':'application/gzip','.tgz':'application/gzip','.svg':'image/svg+xml','.md':'text/plain; charset=utf-8'}[path.extname(file)]||'application/octet-stream'});res.end(data);
  });
});
server.listen(4187,'127.0.0.1',()=>console.log('Getup Pro ready at http://localhost:4187'));
