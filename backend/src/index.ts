import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import caseRoutes from './routes/caseRoutes';
import taskRoutes from './routes/taskRoutes';
import Case from './models/Case';
import Task from './models/Task';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Routes
app.use('/api', caseRoutes);
app.use('/api', taskRoutes);

// Test route
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Cascade delete: When a case is deleted, delete all its tasks
// This is a Mongoose middleware that runs before delete
import './models/Case'; // Ensure the model is loaded with middleware

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI!)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.log('MongoDB error:', err));

// Central Error Handler Middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('[Diagnostic Log]:', err);
  res.status(err.status || 500).json({
    error: { message: err.message || "Internal server error" }
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Backend running on port ${PORT}`);
});