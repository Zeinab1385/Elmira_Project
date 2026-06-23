import { Router } from 'express';
import { prisma } from '../../db/prisma.js';
import { adminOnly } from '../../middleware/auth.js';
import { ApiError } from '../../middleware/errorHandler.js';

export const adminOrdersRouter = Router();
adminOrdersRouter.use(...adminOnly);

const REGISTERED_STATUSES = ['pending', 'confirmed', 'preparing', 'ready'];
const SENT_STATUSES = ['delivered'];
const REJECTED_STATUSES = ['cancelled'];
const ORDER_STATUSES = [...REGISTERED_STATUSES, ...SENT_STATUSES, ...REJECTED_STATUSES];

const statusByBucket = (bucket) => {
  if (bucket === 'registered') return { in: REGISTERED_STATUSES };
  if (bucket === 'sent') return { in: SENT_STATUSES };
  if (bucket === 'rejected') return { in: REJECTED_STATUSES };
  return undefined;
};

const serializeOrder = (order) => ({
  id: order.id,
  order_number: order.orderNumber,
  status: order.status,
  created_at: order.createdAt,
  updated_at: order.updatedAt,
  customer_name: order.customerName,
  customer_email: order.customerEmail || '',
  customer_phone: order.customerPhone,
  delivery_address: order.deliveryAddress,
  delivery_date: order.deliveryDate,
  delivery_time_slot: order.deliveryTimeSlot || '',
  notes: order.notes || '',
  subtotal_amount: order.subtotalAmount,
  discount_code: order.discountCode || '',
  discount_amount: order.discountAmount,
  total_amount: order.totalAmount,
  customer: order.user ? {
    id: order.user.id,
    first_name: order.user.firstName,
    last_name: order.user.lastName,
    name: `${order.user.firstName} ${order.user.lastName}`.trim(),
    phone: order.user.phone,
    email: order.user.email || '',
    account_type: order.user.accountType,
    approval_status: order.user.approvalStatus,
    business_name: order.user.businessName || '',
    business_type: order.user.businessType || '',
    city: order.user.city || '',
    business_address: order.user.businessAddress || '',
    cooperation_description: order.user.cooperationDescription || '',
    registered_at: order.user.registeredAt,
  } : null,
  items: (order.items || []).map(item => ({
    id: item.id,
    product_id: item.productId,
    product_name: item.productName,
    quantity: item.quantity,
    price: item.price,
    line_total: item.lineTotal,
    product: item.product ? {
      id: item.product.id,
      slug: item.product.slug,
      name: item.product.name,
      image_url: item.product.imageUrl || '',
      category: item.product.category,
    } : null,
  })),
});

const include = {
  user: true,
  items: { include: { product: true }, orderBy: { id: 'asc' } },
};

adminOrdersRouter.get('/', async (req, res, next) => {
  try {
    const where = {};
    const bucketStatus = statusByBucket(req.query.bucket);
    if (bucketStatus) where.status = bucketStatus;
    if (req.query.status && ORDER_STATUSES.includes(String(req.query.status))) where.status = String(req.query.status);
    if (req.query.q) {
      const q = String(req.query.q);
      where.OR = [
        { orderNumber: { contains: q, mode: 'insensitive' } },
        { customerName: { contains: q, mode: 'insensitive' } },
        { customerPhone: { contains: q, mode: 'insensitive' } },
        { user: { phone: { contains: q, mode: 'insensitive' } } },
      ];
    }

    const orders = await prisma.order.findMany({ where, include, orderBy: { createdAt: 'desc' } });
    const counts = {
      all: await prisma.order.count(),
      registered: await prisma.order.count({ where: { status: { in: REGISTERED_STATUSES } } }),
      sent: await prisma.order.count({ where: { status: { in: SENT_STATUSES } } }),
      rejected: await prisma.order.count({ where: { status: { in: REJECTED_STATUSES } } }),
    };
    res.json({ orders: orders.map(serializeOrder), counts });
  } catch (err) { next(err); }
});

adminOrdersRouter.get('/:id', async (req, res, next) => {
  try {
    const order = await prisma.order.findUnique({ where: { id: req.params.id }, include });
    if (!order) throw new ApiError(404, 'سفارش پیدا نشد.', 'ORDER_NOT_FOUND');
    res.json({ order: serializeOrder(order) });
  } catch (err) { next(err); }
});

adminOrdersRouter.patch('/:id/status', async (req, res, next) => {
  try {
    const status = String(req.body.status || '');
    if (!ORDER_STATUSES.includes(status)) throw new ApiError(400, 'وضعیت سفارش معتبر نیست.');
    const order = await prisma.order.update({ where: { id: req.params.id }, data: { status }, include });
    res.json({ order: serializeOrder(order) });
  } catch (err) { next(err); }
});
