import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';

export const accountRouter = Router();

accountRouter.get('/', requireAuth, (req, res) => {
  res.json({ user: req.safeUser });
});
