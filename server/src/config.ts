import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Resolve from this file so server/.env loads regardless of the process working directory.
const serverDirectory = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(serverDirectory, '../.env') });

export const config = {
  port: parseInt(process.env.PORT || '5000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd: process.env.NODE_ENV === 'production',
  appTimezone: process.env.APP_TIMEZONE || 'Asia/Riyadh',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  sessionCookieName: 'it_hub_sid',
  // Sliding expiry: 8 hours
  sessionSlidingDurationMs: 8 * 60 * 60 * 1000,
  // Absolute max duration: 24 hours
  sessionAbsoluteDurationMs: 24 * 60 * 60 * 1000,
  storageRootPath: process.env.STORAGE_ROOT_PATH || path.resolve(process.cwd(), '../storage'),
};
