import dotenv from 'dotenv';

dotenv.config({ path: 'server/.env' });

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 4000),
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET || 'local-secret',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  cookieName: process.env.COOKIE_NAME || 'cake_elmira_session',
  cookieSecure: process.env.COOKIE_SECURE === 'true',
  trustProxy: process.env.TRUST_PROXY === 'true',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  otpTtlMinutes: Number(process.env.OTP_TTL_MINUTES || 2),
  otpMaxAttempts: Number(process.env.OTP_MAX_ATTEMPTS || 5),
  otpDevCode: process.env.OTP_DEV_CODE || '123456',
  isDevelopment: (process.env.NODE_ENV || 'development') === 'development',
};
