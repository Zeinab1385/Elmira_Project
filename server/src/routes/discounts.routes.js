import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { serializeDiscount, validateDiscountForUser } from '../services/discount.service.js';

export const discountsRouter = Router();

discountsRouter.post('/validate', requireAuth, async (req, res, next) => {
  try {
    const { discount, discountAmount } = await validateDiscountForUser({
      code: req.body.code,
      user: req.user,
      subtotal: Number(req.body.subtotal || 0),
    });
    res.json({ discount: serializeDiscount(discount), discountAmount });
  } catch (err) { next(err); }
});
