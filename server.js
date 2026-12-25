// Serves public/ and forwards bot and judge prompts to the Claude API.
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, 'public');
const KEY = process.env.ANTHROPIC_API_KEY;
const MODEL = process.env.MODEL || 'claude-sonnet-5-6';
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript' };

async function ask(req, res) {
  const reply = (code, body) => {
    res.writeHead(code, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(body));
  };
  try {
    let raw = '';
    for await (const chunk of req) {
      raw += chunk;
      if (raw.length > 100000) return reply(413, { error: 'Request too large' });
    }
    if (!KEY) return reply(500, { error: 'ANTHROPIC_API_KEY is not set' });
    const { prompt } = JSON.parse(raw);
    const api = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({ model: MODEL, max_tokens: 4000, messages: [{ role: 'user', content: prompt }] }),
    });
    const data = await api.json();
    if (!api.ok) return reply(api.status, { error: data.error?.message || 'API error' });
    reply(200, { text: data.content.filter(b => b.type === 'text').map(b => b.text).join('') });
  } catch (e) {
    reply(500, { error: e.message });
  }
}

http.createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/api/ask') return ask(req, res);
  const url = req.url.split('?')[0];
  const file = path.join(ROOT, url === '/' ? 'index.html' : url);
  if (!file.startsWith(ROOT + path.sep)) return res.writeHead(403).end();
  fs.readFile(file, (err, body) => {
    if (err) return res.writeHead(404).end('Not found');
    res.writeHead(200, { 'Content-Type': (TYPES[path.extname(file)] || 'application/octet-stream') + '; charset=utf-8' });
    res.end(body);
  });
}).listen(process.env.PORT || 3000, '127.0.0.1', () => console.log('Open http://localhost:' + (process.env.PORT || 3000)));
