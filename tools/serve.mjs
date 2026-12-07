import {spawn} from 'node:child_process';
import {createReadStream} from 'node:fs';
import {stat} from 'node:fs/promises';
import {createServer} from 'node:http';
import {resolve, sep, extname} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('../web/',import.meta.url));
const mime = {'.html':'text/html; charset=utf-8','.mjs':'text/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp'};
const port = Number(process.env.PASHU_WEB_PORT ?? 4178);
const server = createServer(async (req,res) => {
  try {
    const path = decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    const file = resolve(root, '.' + (path === '/' ? '/index.html' : path));
    if (!file.startsWith(root.endsWith(sep) ? root : root + sep) || !(await stat(file)).isFile()) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, {'Content-Type':mime[extname(file)] ?? 'application/octet-stream',
      'Cache-Control':'no-cache'});
    createReadStream(file).pipe(res);
  } catch {
    res.writeHead(404).end();
  }
});
server.listen(port,'127.0.0.1',() => {
  const url = `http://127.0.0.1:${server.address().port}`;
  console.log(`Pashu Aahar · ${url} (keep this window open)`);
  if (process.argv.includes('--open') && process.platform === 'win32') {
    const opener = spawn('rundll32.exe',['url.dll,FileProtocolHandler',url],{windowsHide:true,stdio:'ignore'});
    opener.on('error',() => console.log(`Open ${url} in your browser.`));
  }
});
