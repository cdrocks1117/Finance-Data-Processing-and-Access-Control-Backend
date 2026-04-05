import dotenv from 'dotenv';
dotenv.config();

const getEnvVar = (key: string, fallback?: string): string => {
  const value = process.env[key] ?? fallback;
  if (value === undefined) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
};

export const config = {
  port: Number(getEnvVar('PORT', '3000')),
  nodeEnv: getEnvVar('NODE_ENV', 'development'),
  jwtSecret: getEnvVar('JWT_SECRET', 'finance_dashboard_super_secret_key_2024'),
  jwtExpiresIn: getEnvVar('JWT_EXPIRES_IN', '7d'),
  databaseUrl: getEnvVar('DATABASE_URL', 'file:./dev.db'),
};
