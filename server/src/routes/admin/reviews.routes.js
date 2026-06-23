import { Router } from 'express';
import { prisma } from '../../db/prisma.js';
import { adminOnly } from '../../middleware/auth.js';
import { ApiError } from '../../middleware/errorHandler.js';

export const adminReviewsRouter = Router();
adminReviewsRouter.use(...adminOnly);

const serializeReply = (reply) => ({
  id: reply.id,
  body: reply.body,
  created_at: reply.createdAt,
  updated_at: reply.updatedAt,
  admin: reply.admin ? {
    id: reply.admin.id,
    name: `${reply.admin.firstName} ${reply.admin.lastName}`.trim(),
    role: reply.admin.role,
  } : null,
});

const serializeReview = (review) => ({
  id: review.id,
  rating: review.rating,
  title: review.title || '',
  body: review.body,
  status: review.status,
  created_at: review.createdAt,
  updated_at: review.updatedAt,
  product: review.product ? { id: review.product.id, slug: review.product.slug, name: review.product.name } : null,
  customer: review.user ? { id: review.user.id, name: `${review.user.firstName} ${review.user.lastName}`.trim(), phone: review.user.phone } : null,
  replies: (review.replies || []).map(serializeReply),
});

const include = {
  product: true,
  user: true,
  replies: { include: { admin: true }, orderBy: { createdAt: 'asc' } },
};

adminReviewsRouter.get('/', async (req, res, next) => {
  try {
    const where = {};
    if (req.query.status) where.status = String(req.query.status);
    if (req.query.productId) where.productId = String(req.query.productId);
    if (req.query.rating) where.rating = Number(req.query.rating);
    if (req.query.q) {
      where.OR = [
        { title: { contains: String(req.query.q), mode: 'insensitive' } },
        { body: { contains: String(req.query.q), mode: 'insensitive' } },
        { product: { name: { contains: String(req.query.q), mode: 'insensitive' } } },
        { user: { phone: { contains: String(req.query.q), mode: 'insensitive' } } },
      ];
    }
    const reviews = await prisma.productReview.findMany({ where, include, orderBy: { createdAt: 'desc' } });
    res.json({ reviews: reviews.map(serializeReview) });
  } catch (err) { next(err); }
});

adminReviewsRouter.get('/:id', async (req, res, next) => {
  try {
    const review = await prisma.productReview.findUnique({ where: { id: req.params.id }, include });
    if (!review) throw new ApiError(404, 'نظر پیدا نشد.', 'REVIEW_NOT_FOUND');
    res.json({ review: serializeReview(review) });
  } catch (err) { next(err); }
});

adminReviewsRouter.patch('/:id', async (req, res, next) => {
  try {
    const data = {};
    if (req.body.status !== undefined) {
      if (!['pending', 'published', 'hidden'].includes(req.body.status)) throw new ApiError(400, 'وضعیت نظر معتبر نیست.');
      data.status = req.body.status;
    }
    const review = await prisma.productReview.update({ where: { id: req.params.id }, data, include });
    res.json({ review: serializeReview(review) });
  } catch (err) { next(err); }
});

adminReviewsRouter.post('/:id/replies', async (req, res, next) => {
  try {
    const body = String(req.body.body || '').trim();
    if (body.length < 2) throw new ApiError(400, 'متن پاسخ الزامی است.');
    const reply = await prisma.reviewReply.create({
      data: { reviewId: req.params.id, adminId: req.user.id, body },
      include: { admin: true },
    });
    res.status(201).json({ reply: serializeReply(reply) });
  } catch (err) { next(err); }
});

adminReviewsRouter.patch('/replies/:replyId', async (req, res, next) => {
  try {
    const body = String(req.body.body || '').trim();
    if (body.length < 2) throw new ApiError(400, 'متن پاسخ الزامی است.');
    const reply = await prisma.reviewReply.update({ where: { id: req.params.replyId }, data: { body }, include: { admin: true } });
    res.json({ reply: serializeReply(reply) });
  } catch (err) { next(err); }
});

adminReviewsRouter.delete('/replies/:replyId', async (req, res, next) => {
  try {
    await prisma.reviewReply.delete({ where: { id: req.params.replyId } });
    res.json({ ok: true });
  } catch (err) { next(err); }
});
