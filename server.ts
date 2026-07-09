import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import cors from 'cors';
import http from 'http';
import { spawn } from 'child_process';
import { createServer as createViteServer } from 'vite';

const app = express();
const PORT = 3000;

app.use(cors());

// --- START DJANGO BACKEND SUBPROCESS ---
console.log('Starting Django backend subprocess on port 8001...');
const djangoProcess = spawn('python3', ['backend/manage.py', 'runserver', '127.0.0.1:8001'], {
  stdio: 'inherit'
});

djangoProcess.on('error', (err) => {
  console.error('Failed to start Django backend process:', err);
});

process.on('exit', () => {
  djangoProcess.kill();
});

// --- REVERSE PROXY MIDDLEWARE FOR DJANGO ---
const djangoProxy = (req: Request, res: Response, next: NextFunction) => {
  const targetUrl = `http://127.0.0.1:8001${req.originalUrl}`;
  const parsedUrl = new URL(targetUrl);
  
  const options = {
    hostname: parsedUrl.hostname,
    port: parsedUrl.port,
    path: parsedUrl.pathname + parsedUrl.search,
    method: req.method,
    headers: {
      ...req.headers,
      host: parsedUrl.host,
    }
  };

  const proxyReq = http.request(options, (proxyRes) => {
    res.writeHead(proxyRes.statusCode || 200, proxyRes.headers);
    proxyRes.pipe(res, { end: true });
  });

  req.pipe(proxyReq, { end: true });

  proxyReq.on('error', (err) => {
    console.error(`Django Proxy Error connecting to ${req.originalUrl}:`, err.message);
    res.status(502).json({ error: 'Django backend currently unavailable. Please wait a moment and try again.' });
  });
};

// Route API, Django Admin, and Media files to Django
app.use('/api', djangoProxy);
app.use('/admin', djangoProxy);
app.use('/media', djangoProxy);

// --- INTEGRATING VITE MIDDLEWARE OR STATIC FILES ---
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NovaCart production-ready server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
