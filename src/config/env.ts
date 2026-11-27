import dotenv from 'dotenv';

dotenv.config();

const parseNumber = (value: string | undefined, fallback: number): number => {
  if (!value) return fallback;
  const parsed = Number(value);
  return Number.isNaN(parsed) ? fallback : parsed;
};

export const env = {
  PORT: parseNumber(process.env.PORT, 5000),
  DATABASE_URL: process.env.DATABASE_URL ?? '',
  JWT_SECRET: process.env.JWT_SECRET ?? 'dev_fallback_secret_change_me',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN ?? '7d',
  BCRYPT_SALT_ROUNDS: Math.min(12, Math.max(8, parseNumber(process.env.BCRYPT_SALT_ROUNDS, 10))),
  NODE_ENV: process.env.NODE_ENV ?? 'development',
};
