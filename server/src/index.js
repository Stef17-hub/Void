import cors from 'cors';
import express from 'express';
import subscriptionsRouter from './routes/subscriptions.js';

const app = express();
const PORT = Number(process.env.PORT) || 3001;

const rawOrigins = process.env.CORS_ORIGIN ?? 'http://localhost:5173';
const allowedOrigins = rawOrigins
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      const corsError = new Error('Origen no permitido por CORS.');
      corsError.status = 403;
      callback(corsError);
    },
  }),
);

app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'void-api',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/subscriptions', subscriptionsRouter);

app.use((req, res) => {
  res.status(404).json({
    message: `Ruta no encontrada: ${req.method}${req.originalUrl}`,
  });
});

app.use((err, _req, res, _next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      message: 'El JSON enviado no tiene un formato válido.',
    });
  }

  if (
    err &&
    typeof err.status === 'number' &&
    err.status >= 400 &&
    err.status < 500
  ) {
    return res.status(err.status).json({
      message: err.message,
    });
  }

  console.error('[Void API error]:', err);
  return res.status(500).json({
    message: 'Error interno del servidor.',
  });
});

app.listen(PORT, () => {
  console.log(`Void API escuchando en http://localhost:${PORT}`);
});