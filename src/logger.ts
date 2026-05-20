import * as fs from 'fs';
import * as path from 'path';

const LOG_FILE = path.join(__dirname, '../../logs/app.log');

export function log(level: string, message: string, meta: Record<string, any> = {}) {
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...meta,
  };
  const line = JSON.stringify(entry);
  console.log(line);
  
  const logDir = path.dirname(LOG_FILE);
  if (!fs.existsSync(logDir)) {
    fs.mkdirSync(logDir, { recursive: true });
  }
  fs.appendFileSync(LOG_FILE, line + '\n');
}
