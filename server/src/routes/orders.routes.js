import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { createOrder, listOrdersForUser, serializeOrder } from '../services/order.service.js';

export const ordersRouter = Router();

ordersRouter.get('/', requireAuth, async (req, res, next) => {
  try {
    res.json({ orders: await listOrdersForUser(req.user.id) });
  } catch (err) { next(err); }
});

ordersRouter.post('/', requireAuth, async (req, res, next) => {
  try {
    const order = await createOrder({ user: req.user, payload: req.body });
    res.json({ order: serializeOrder(order) });
  } catch (err) { next(err); }
});
