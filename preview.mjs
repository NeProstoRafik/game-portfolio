import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {execFile} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const directory = path.dirname(fileURLToPath(import.meta.url));
const root = fs.existsSync(path.join(directory, 'index.html')) ? directory : path.join(directory, 'dist');
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.jpg':'image/jpeg','.png':'image/png','.gif':'image/gif','.webm':'video/webm','.mp4':'video/mp4'};
const openBrowser = process.argv.includes('--open');
let port = 4173;

if (!fs.existsSync(path.join(root, 'index.html'))) {
  console.error('index.html was not found. Extract the complete ZIP first.');
  process.exit(1);
}

const server = http.createServer((req,res) => {
  if (!['GET','HEAD'].includes(req.method)) {res.writeHead(405,{'Allow':'GET, HEAD'}).end();return;}
  let relative;
  try { relative=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/+/, ''); }
  catch {res.writeHead(400).end();return;}
  const file=path.resolve(root,relative||'index.html');
  if (!file.startsWith(root+path.sep) && file!==root) {res.writeHead(403).end();return;}
  fs.stat(file,(err,stat) => {
    if (err||!stat.isFile()){res.writeHead(404).end('Not found');return;}
    res.writeHead(200,{
      'Content-Type':types[path.extname(file)]||'application/octet-stream',
      'Content-Length':stat.size,
      'Cache-Control':'no-cache',
      'Referrer-Policy':'strict-origin-when-cross-origin'
    });
    if(req.method==='HEAD'){res.end();return;}
    fs.createReadStream(file).pipe(res);
  });
});

server.on('error',error=>{
  if (error.code==='EADDRINUSE' && port<4193) {
    port++;
    server.listen(port,'127.0.0.1');
  } else {
    console.error('Could not start the preview:',error.message);
    process.exitCode=1;
  }
});
server.on('listening',()=>{
  const url='http://127.0.0.1:'+port+'/';
  console.log('Game Portfolio: '+url);
  console.log('Keep this window open while viewing the site. Press Ctrl+C to stop.');
  if (openBrowser && process.platform==='win32') {
    // The URL is generated above from a fixed loopback host and a bounded numeric port.
    execFile('cmd.exe',['/d','/s','/c','start "" "'+url+'"'],{windowsHide:true,windowsVerbatimArguments:true},error=>{
      if(error) console.log('Open this address in your browser: '+url);
    });
  }
});
server.listen(port,'127.0.0.1');
