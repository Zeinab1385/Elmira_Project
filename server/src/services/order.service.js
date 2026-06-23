import { nanoid } from 'nanoid';
import { prisma } from '../db/prisma.js';
import { ApiError } from '../middleware/errorHandler.js';
import { validateDiscountForUser } from './discount.service.js';

export const serializeOrder = (order) => ({
  id: order.id,
  orderNumber: order.orderNumber,
  userId: order.userId,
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
  status: order.status,
  createdAt: order.createdAt,
  items: order.items.map(item => ({
    product_id: item.productId,
    product_name: item.productName,
    quantity: item.quantity,
    price: item.price,
  })),
});

export const createOrder = async ({ user, payload }) => {
  if (!payload.items?.length) throw new ApiError(400, 'سبد خرید خالی است.', 'EMPTY_CART');

  const slugs = payload.items.map(item => item.product_id);
  const products = await prisma.product.findMany({ where: { slug: { in: slugs }, isAvailable: true } });
  const productMap = new Map(products.map(product => [product.slug, product]));

  const orderItems = payload.items.map(item => {
    const product = productMap.get(item.product_id);
    if (!product) throw new ApiError(400, 'یکی از محصولات انتخاب‌شده در دسترس نیست.', 'PRODUCT_NOT_FOUND');
    const quantity = Math.max(1, Number(item.quantity || 1));
    return {
      product,
      quantity,
      price: product.price,
      lineTotal: product.price * quantity,
    };
  });

  const subtotal = orderItems.reduce((sum, item) => sum + item.lineTotal, 0);
  const { discount, discountAmount } = await validateDiscountForUser({ code: payload.discount_code, user, subtotal });
  const total = Math.max(0, subtotal - discountAmount);

  return prisma.$transaction(async tx => {
    const order = await tx.order.create({
      data: {
        orderNumber: `ELM-${nanoid(8).toUpperCase()}`,
        userId: user.id,
        customerName: payload.customer_name,
        customerEmail: payload.customer_email || null,
        customerPhone: payload.customer_phone,
        deliveryAddress: payload.delivery_address,
        deliveryDate: payload.delivery_date ? new Date(payload.delivery_date) : null,
        deliveryTimeSlot: payload.delivery_time_slot || null,
        notes: payload.notes || null,
        subtotalAmount: subtotal,
        discountCode: discount?.code || null,
        discountAmount,
        totalAmount: total,
        items: {
          create: orderItems.map(item => ({
            productId: item.product.id,
            productName: item.product.name,
            quantity: item.quantity,
            price: item.price,
            lineTotal: item.lineTotal,
          })),
        },
      },
      include: { items: true },
    });

    if (discount) {
      await tx.discountRedemption.create({
        data: {
          discountCodeId: discount.id,
          userId: user.id,
          orderId: order.id,
          amount: discountAmount,
        },
      });
    }

    return order;
  });
};

export const listOrdersForUser = async (userId) => {
  const orders = await prisma.order.findMany({
    where: { userId },
    include: { items: true },
    orderBy: { createdAt: 'desc' },
  });
  return orders.map(serializeOrder);
};
