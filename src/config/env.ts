import dotenv from 'dotenv';

dotenv.config();

interface EnvConfig {
  port: number;
  nodeEnv: string;
  database: {
    host: string;
    port: number;
    username: string;
    password: string;
    database: string;
  };
  jwt: {
    secret: string;
    expiry: string;
  };
  cron: {
    schedule: string;
  };
}

const getEnvVariable = (key: string, defaultValue?: string): string => {
  const value = process.env[key] || defaultValue;
  if (!value) {
    throw new Error(`Environment variable ${key} is required but not set`);
  }
  return value;
};

export const config: EnvConfig = {
  port: parseInt(getEnvVariable('PORT', '3000'), 10),
  nodeEnv: getEnvVariable('NODE_ENV', 'development'),
  database: {
    host: getEnvVariable('DB_HOST', 'localhost'),
    port: parseInt(getEnvVariable('DB_PORT', '5432'), 10),
    username: getEnvVariable('DB_USERNAME', 'postgres'),
    password: getEnvVariable('DB_PASSWORD', 'postgres'),
    database: getEnvVariable('DB_DATABASE', 'complaint_management'),
  },
  jwt: {
    secret: getEnvVariable('JWT_SECRET'),
    expiry: getEnvVariable('JWT_EXPIRY', '24h'),
  },
  cron: {
    schedule: getEnvVariable('CRON_SCHEDULE', '*/10 * * * *'),
  },
};