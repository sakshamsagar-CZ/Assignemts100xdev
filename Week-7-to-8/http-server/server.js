import http from 'node:http';
import { pathToFileURL } from 'node:url';

const todos = [];
let nextId = 1;

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

  if (req.method === 'GET' && url.pathname === '/') {
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Hello World');
  }
  if (req.method === 'GET' && url.pathname === '/todos') return sendJson(res, 200, todos);
  if (req.method === 'GET' && url.pathname === '/todo') {
    const id = Number(url.searchParams.get('id'));
    const todo = Number.isInteger(id) && id > 0 ? todos.find(item => item.id === id) : undefined;
    return todo ? sendJson(res, 200, todo) : sendJson(res, 404, { error: 'Todo not found' });
  }
  if (req.method === 'DELETE' && url.pathname === '/todo') {
    const id = Number(url.searchParams.get('id'));
    const index = Number.isInteger(id) && id > 0 ? todos.findIndex(item => item.id === id) : -1;
    if (index === -1) return sendJson(res, 404, { error: 'Todo not found' });
    todos.splice(index, 1);
    return sendJson(res, 200, { message: 'Todo deleted successfully' });
  }
  if (req.method === 'POST' && url.pathname === '/create/todo') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        const data = JSON.parse(body || '{}');
        if (typeof data.title !== 'string' || typeof data.description !== 'string') {
          return sendJson(res, 400, { error: 'title and description are required' });
        }
        todos.push({ id: nextId++, title: data.title, description: data.description });
        return sendJson(res, 200, todos);
      } catch {
        return sendJson(res, 400, { error: 'Invalid JSON body' });
      }
    });
    return;
  }
  return sendJson(res, 404, { error: 'Route not found' });
});

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT) || 3000;
  server.listen(port, () => console.log(`HTTP server listening on ${port}`));
}

export default server;
