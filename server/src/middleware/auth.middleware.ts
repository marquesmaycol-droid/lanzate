import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { getJwtSecret } from '../lib/secrets.js';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    role: string;
    email?: string;
    whatsapp?: string;
  };
}

export const requireAuth = (req: AuthRequest, res: Response, next: NextFunction) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ success: false, error: 'Token no provisto' });

  try {
    const decoded = jwt.verify(token, getJwtSecret()) as {
      id: string;
      role: string;
      email?: string;
      whatsapp?: string;
    };
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, error: 'Token inválido' });
  }
};