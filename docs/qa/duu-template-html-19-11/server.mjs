import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {dirname,extname,resolve,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=dirname(fileURLToPath(import.meta.url));
const allowed=new Set(['previa.html','arte.html','arte.css','assets/produto-referencia.jpg','assets/logo.png','assets/oswald.ttf','assets/archivo.woff2','Duu-Gomes-template-HTML.png']);
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.jpg':'image/jpeg','.png':'image/png','.ttf':'font/ttf','.woff2':'font/woff2'};
createServer(async(req,res)=>{
 try{
  const path=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname).replace(/^\//,'')||'previa.html';
  if(!allowed.has(path)){res.writeHead(404);res.end();return;}
  const file=resolve(root,path);
  if(!file.startsWith(root+sep)){res.writeHead(404);res.end();return;}
  const bytes=await readFile(file);
  res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Cache-Control':'no-store','Content-Security-Policy':"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self'; font-src 'self'; frame-src 'self'; connect-src 'none'; form-action 'none'; base-uri 'none'"});
  res.end(bytes);
 }catch{res.writeHead(404);res.end();}
}).listen(3072,'127.0.0.1',()=>console.log('Previa local Duu: http://127.0.0.1:3072/previa.html'));
