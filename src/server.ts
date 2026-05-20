import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import * as Sentry from '@sentry/node';
import path from 'path';
import { log } from './logger';
import { DoraMetrics } from './types';

import cors from 'cors';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());

Sentry.init({
  dsn: process.env.SENTRY_DSN || '',
  environment: process.env.NODE_ENV || 'development',
  tracesSampleRate: 1.0,
});

app.use(Sentry.Handlers.requestHandler());
app.use(Sentry.Handlers.tracingHandler());

app.use(express.static(path.join(__dirname, '../public')));

app.use((req: Request, _res: Response, next: NextFunction) => {
  log('info', 'incoming_request', { method: req.method, url: req.url });
  next();
});

app.get('/health', (_req: Request, res: Response) => {
  log('info', 'health_check_ok');
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/api/metrics', (_req: Request, res: Response) => {
  const metrics: DoraMetrics = {
    deploymentFrequency: { value: 'Multiple per day', level: 'elite' },
    leadTimeForChanges: { value: '< 1 hour', level: 'elite' },
    changeFailureRate: { value: '5%', level: 'elite' },
    fdrt: { value: '< 1 hour', level: 'elite' },
    measuredAt: new Date().toISOString()
  };
  log('info', 'metrics_served', metrics);
  res.json(metrics);
});

app.get('/crash', (_req: Request, _res: Response) => {
  log('warn', 'crash_endpoint_triggered');
  throw new Error("Intentional Crash - DORA Demo");
});

app.get('/api/recover', (_req: Request, res: Response) => {
  log('info', 'service_recovered', { fdrt_seconds: 42 });
  res.json({
    status: 'recovered',
    fdrt_sec: 42,
    message: 'Service restored. FDRT: 42 seconds'
  });
});

app.use(Sentry.Handlers.errorHandler());

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  log('error', 'unhandled_error', { message: err.message, stack: err.stack });
  res.status(500).json({ error: err.message });
});

app.listen(PORT, () => {
  log('info', 'server_started', { port: PORT });
});
