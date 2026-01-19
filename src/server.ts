import 'reflect-metadata';
import app from './app';
import { config } from './config/env';
import { initializeDatabase } from './config/database';
import { onboardingReminderJob } from './jobs/onboarding-reminder.job';

const startServer = async () => {
  try {
    // Initialize database connection
    await initializeDatabase();

    // Start cron job for onboarding reminders
    onboardingReminderJob.start();

    // Start Express server
    app.listen(config.port, () => {
      console.log('=================================');
      console.log(`🚀 Server running on port ${config.port}`);
      console.log(`📝 Environment: ${config.nodeEnv}`);
      console.log(`🌐 API URL: http://localhost:${config.port}`);
      console.log('=================================');
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();