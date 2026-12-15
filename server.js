const http = require('http');
const fs = require('fs');
const path = require('path');

const server = http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') { res.writeHead(200); res.end(); return; }

  if (req.url === '/' || req.url === '/index.html') {
    let html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
    res.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'});
    res.end(html);
    return;
  }

  if (req.url === '/api/chat' && req.method === 'POST') {
    let body = '';
    req.on('data', c => body += c);
    req.on('end', async () => {
      try {
        console.log('KEY EXISTS:', !!process.env.GROQ_API_KEY);
        if (!process.env.GROQ_API_KEY) {
          res.writeHead(200, {'Content-Type': 'application/json'});
          res.end(JSON.stringify({ reply: 'ERROR: GROQ_API_KEY در Render نیست. برو Environment چک کن.' }));
          return;
        }
        let { message } = JSON.parse(body);
        let r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: { 'Authorization': 'Bearer ' + process.env.GROQ_API_KEY, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: 'openai/gpt-oss-120b',
            messages: [
              { role: 'system', content: 'تو Afghan AI هستی. ساخته شده توسط نصرت از Nasrat Cyberi. به دری، پشتو و انگلیسی جواب بده.' },
              { role: 'user', content: message }
            ]
          })
        });
        let data = await r.json();
        console.log('GROQ RESPONSE:', JSON.stringify(data).slice(0,500));
        if (!data.choices) {
          res.writeHead(200, {'Content-Type': 'application/json'});
          res.end(JSON.stringify({ reply: 'GROQ ERROR: ' + (data.error?.message || JSON.stringify(data)) }));
          return;
        }
        res.writeHead(200, {'Content-Type': 'application/json'});
        res.end(JSON.stringify({ reply: data.choices[0].message.content }));
      } catch(e) {
        console.log('SERVER ERROR:', e.message);
        res.writeHead(200, {'Content-Type': 'application/json'});
        res.end(JSON.stringify({ reply: 'SERVER ERROR: ' + e.message }));
      }
    });
    return;
  }
  res.writeHead(404); res.end('Not found');
});
const PORT = process.env.PORT || 10000;
server.listen(PORT, () => console.log('Running on ' + PORT));
