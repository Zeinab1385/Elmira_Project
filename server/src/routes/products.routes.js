import { Router } from 'express';
import { prisma } from '../db/prisma.js';

export const productsRouter = Router();

const serializeProduct = (product) => ({
  id: product.slug,
  name: product.name,
  description: product.description,
  short_description: product.shortDescription,
  price: product.price,
  category: product.category,
  image_url: product.imageUrl,
  gallery_urls: product.galleryUrls,
  ingredients: product.ingredients,
  is_featured: product.isFeatured,
  is_available: product.isAvailable,
  stock_quantity: product.stockQuantity ?? 0,
  min_order_quantity: product.minOrderQuantity ?? 1,
  units_per_box: product.unitsPerBox || '',
  weight_label: product.weightLabel || '',
  serves: product.serves,
  preparation_time: product.preparationTime,
});

productsRouter.get('/', async (req, res, next) => {
  try {
    const where = { isAvailable: true };
    if (req.query.category) where.category = String(req.query.category);
    const products = await prisma.product.findMany({ where, orderBy: { createdAt: 'asc' } });
    res.json({ products: products.map(serializeProduct) });
  } catch (err) { next(err); }
});

productsRouter.get('/:slug', async (req, res, next) => {
  try {
    const product = await prisma.product.findUnique({ where: { slug: req.params.slug } });
    if (!product) return res.status(404).json({ message: 'محصول پیدا نشد.' });
    res.json({ product: serializeProduct(product) });
  } catch (err) { next(err); }
});
