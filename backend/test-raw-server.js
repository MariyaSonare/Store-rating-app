const http = require('http');

// Create a super simple HTTP server
const server = http.createServer((req, res) => {
  console.log('Received request:', req.method, req.url);
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('RAW Node.js server is working! ' + new Date().toISOString());
});

// Start on port 3002
server.listen(3002, '0.0.0.0', () => {
  console.log('Raw test server running on port 3002');
});

console.log('Test raw server starting...');