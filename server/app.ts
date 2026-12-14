import express from 'express';
import dotenv from 'dotenv';

import authRoutes from './src/routes/auth.routes.js';
import campaignsRoutes from './src/routes/campaigns.routes.js';
import creatorsRoutes from './src/routes/creators.routes.js';
import adminRoutes from './src/routes/admin.routes.js';
import collaborationsRoutes from './src/routes/collaborations.routes.js';
import legalRoutes from './src/routes/legal.routes.js';
import { registerCreator } from './src/controllers/creators.controller.js';
import { errorHandler } from './src/middleware/error.middleware.js';

dotenv.config();

const app = express();

app.use(express.json());

// API B2B Routes
app.use('/api/auth', authRoutes);
app.use('/api/campaigns', campaignsRoutes);
app.use('/api/creators', creatorsRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/collaborations', collaborationsRoutes);
app.use('/api/legal', legalRoutes);
app.post('/api/register-creator', registerCreator);

app.use(errorHandler);

export default app;
