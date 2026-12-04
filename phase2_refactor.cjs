const fs = require('fs');
const path = require('path');

const serverDir = path.join(__dirname, 'server');
const srcDir = path.join(serverDir, 'src');

const dirs = [
  path.join(srcDir, 'db'),
  path.join(srcDir, 'middleware'),
  path.join(srcDir, 'controllers'),
  path.join(srcDir, 'routes'),
];

dirs.forEach(d => fs.mkdirSync(d, { recursive: true }));

// 1. memoryDB.ts
fs.writeFileSync(path.join(srcDir, 'db', 'memoryDB.ts'), `
import fs from 'fs';
import path from 'path';

// @ts-ignore
const dataPath = path.join(process.cwd(), 'b2b-data.json');

let db = { users: [], profiles: [], campaigns: [], proposals: [], reviews: [] };

try {
  if (fs.existsSync(dataPath)) {
    db = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));
  } else {
    fs.writeFileSync(dataPath, JSON.stringify(db, null, 2));
  }
} catch (error) {
  console.error("Error reading database file", error);
}

export const memoryDB = {
  get: () => db,
  save: () => fs.writeFileSync(dataPath, JSON.stringify(db, null, 2))
};
`.trim());

// 2. error.middleware.ts
fs.writeFileSync(path.join(srcDir, 'middleware', 'error.middleware.ts'), `
import { Request, Response, NextFunction } from 'express';
export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ success: false, error: err.message || 'Error interno del servidor' });
};
`.trim());

// 3. auth.middleware.ts
fs.writeFileSync(path.join(srcDir, 'middleware', 'auth.middleware.ts'), `
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthRequest extends Request {
  user?: { id: string; role: string };
}

export const requireAuth = (req: AuthRequest, res: Response, next: NextFunction) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ success: false, error: 'Token no provisto' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret') as { id: string; role: string };
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, error: 'Token inválido' });
  }
};
`.trim());

// 4. auth.controller.ts
fs.writeFileSync(path.join(srcDir, 'controllers', 'auth.controller.ts'), `
import { Request, Response } from 'express';
import { memoryDB } from '../db/memoryDB.js';
import jwt from 'jsonwebtoken';

export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body;
  const db = memoryDB.get();
  
  // Dummy logic para prototipo: sin bcrypt para acelerar el ejemplo
  const user = db.users.find((u: any) => u.email === email && u.password_hash === password);
  if (!user) return res.status(401).json({ success: false, error: 'Credenciales inválidas' });

  const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET || 'secret', { expiresIn: '7d' });
  res.json({ success: true, data: { user, token } });
};
`.trim());

// 5. campaigns.controller.ts
fs.writeFileSync(path.join(srcDir, 'controllers', 'campaigns.controller.ts'), `
import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware.js';
import { memoryDB } from '../db/memoryDB.js';
import { v4 as uuidv4 } from 'uuid';

export const getAllCampaigns = (req: Request, res: Response) => {
  res.json({ success: true, data: memoryDB.get().campaigns });
};

export const createCampaign = (req: AuthRequest, res: Response) => {
  if (req.user?.role !== 'brand') return res.status(403).json({ success: false, error: 'Sólo marcas' });
  
  const newCamp = { ...req.body, id: uuidv4(), brand_id: req.user.id, status: 'open', createdAt: new Date().toISOString() };
  memoryDB.get().campaigns.push(newCamp);
  memoryDB.save();
  res.status(201).json({ success: true, data: newCamp });
};
`.trim());

// 6. routes
fs.writeFileSync(path.join(srcDir, 'routes', 'auth.routes.ts'), `
import { Router } from 'express';
import { login } from '../controllers/auth.controller.js';
const router = Router();
router.post('/login', login);
export default router;
`.trim());

fs.writeFileSync(path.join(srcDir, 'routes', 'campaigns.routes.ts'), `
import { Router } from 'express';
import { getAllCampaigns, createCampaign } from '../controllers/campaigns.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
const router = Router();
router.get('/', getAllCampaigns);
router.post('/', requireAuth, createCampaign);
export default router;
`.trim());

// 7. Rewrite server/index.ts
fs.writeFileSync(path.join(serverDir, 'index.ts'), `
import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

import authRoutes from './src/routes/auth.routes.js';
import campaignsRoutes from './src/routes/campaigns.routes.js';
import { errorHandler } from './src/middleware/error.middleware.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// API B2B Routes
app.use('/api/auth', authRoutes);
app.use('/api/campaigns', campaignsRoutes);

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
    console.log(\`Server running on http://localhost:\${PORT}\`);
  });
}

startServer();
`.trim());
