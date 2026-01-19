import { DataSource } from 'typeorm';
import { config } from './env';
import { User } from '../entities/User';
import { Complaint } from '../entities/Complaint';
import { Notification } from '../entities/Notification';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: config.database.host,
  port: config.database.port,
  username: config.database.username,
  password: config.database.password,
  database: config.database.database,
  synchronize: true, // Auto-create tables (disable in production)
  logging: config.nodeEnv === 'development',
  entities: [User, Complaint, Notification],
  migrations: [],
  subscribers: [],
});

export const initializeDatabase = async (): Promise<void> => {
  try {
    await AppDataSource.initialize();
    console.log('✅ Database connection established successfully');
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    process.exit(1);
  }
};