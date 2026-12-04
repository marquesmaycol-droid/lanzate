import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

import authRoutes from './src/routes/auth.routes.js';
import campaignsRoutes from './src/routes/campaigns.routes.js';
import creatorsRoutes from './src/routes/creators.routes.js';
import adminRoutes from './src/routes/admin.routes.js';
import { registerCreator } from './src/controllers/creators.controller.js';
import { errorHandler } from './src/middleware/error.middleware.js';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());

// API B2B Routes
app.use('/api/auth', authRoutes);
app.use('/api/campaigns', campaignsRoutes);
app.use('/api/creators', creatorsRoutes);
app.use('/api/admin', adminRoutes);
app.post('/api/register-creator', registerCreator);

app.use(errorHandler);

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();