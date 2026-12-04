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