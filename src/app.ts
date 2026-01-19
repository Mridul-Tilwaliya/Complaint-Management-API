import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.routes';
import userRoutes from './routes/user.routes';
import complaintRoutes from './routes/complaint.routes';
import { errorHandler } from './middlewares/error.middleware';

const app: Application = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/', (req: Request, res: Response) => {
  res.json({
    success: true,
    message: 'Complaint Management API is running',
    version: '1.0.0',
    endpoints: {
      auth: [
        'POST /register',
        'POST /login'
      ],
      user: [
        'GET /user/details',
        'PATCH /user/onboarding-stage'
      ],
      complaints: [
        'POST /complaints',
        'GET /complaints',
        'PATCH /complaints/:id/status',
        'GET /complaints/:id/metrics'
      ]
    }
  });
});

// Routes
app.use('/', authRoutes);
app.use('/user', userRoutes);
app.use('/complaints', complaintRoutes);

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

// Error handling middleware (must be last)
app.use(errorHandler);

export default app;