import { randomUUID } from 'crypto';
import { promises as fs } from 'fs';
import path from 'path';
import { Router } from 'express';
import { prisma } from '../../db/prisma.js';
import { adminOnly } from '../../middleware/auth.js';
import { ApiError } from '../../middleware/errorHandler.js';

export const adminProductsRouter = Router();
adminProductsRouter.use(...adminOnly);

const uploadDir = path.resolve('public/uploads/products');
const allowedImageTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
const extensionByType = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

const serializeProduct = (product) => ({
  id: product.id,
  slug: product.slug,
  name: product.name,
  description: product.description || '',
  short_description: product.shortDescription || '',
  price: product.price,
  category: product.category,
  image_url: product.imageUrl || '',
  gallery_urls: product.galleryUrls || [],
  ingredients: product.ingredients || [],
  is_featured: product.isFeatured,
  is_available: product.isAvailable,
  stock_quantity: product.stockQuantity ?? 0,
  min_order_quantity: product.minOrderQuantity ?? 1,
  units_per_box: product.unitsPerBox || '',
  weight_label: product.weightLabel || '',
  serves: product.serves || '',
  preparation_time: product.preparationTime || '',
  created_at: product.createdAt,
  updated_at: product.updatedAt,
});

const toArray = (value) => Array.isArray(value)
  ? value.map(item => String(item).trim()).filter(Boolean)
  : String(value || '').split('\n').map(item => item.trim()).filter(Boolean);

const saveUploadedImages = async (images = []) => {
  if (!Array.isArray(images) || images.length === 0) return null;
  if (images.length > 4) throw new ApiError(400, 'حداکثر ۴ تصویر برای هر محصول قابل بارگذاری است.');

  await fs.mkdir(uploadDir, { recursive: true });
  const urls = [];

  for (const image of images) {
    if (!allowedImageTypes.has(image.type)) throw new ApiError(400, 'فرمت تصویر باید jpg، png، webp یا gif باشد.');
    const base64 = String(image.data || '').replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, '');
    const buffer = Buffer.from(base64, 'base64');
    if (!buffer.length) throw new ApiError(400, 'فایل تصویر معتبر نیست.');
    if (buffer.length > 3 * 1024 * 1024) throw new ApiError(400, 'حجم هر تصویر باید کمتر از ۳ مگابایت باشد.');
    const filename = `${Date.now()}-${randomUUID()}.${extensionByType[image.type]}`;
    await fs.writeFile(path.join(uploadDir, filename), buffer);
    urls.push(`/uploads/products/${filename}`);
  }

  return urls;
};

const productDataFromBody = (body, partial = false) => {
  const data = {};
  const requireField = (field, message) => {
    if (!partial && !body[field]) throw new ApiError(400, message);
  };

  requireField('slug', 'اسلاگ محصول الزامی است.');
  requireField('name', 'نام محصول الزامی است.');
  requireField('category', 'دسته‌بندی محصول الزامی است.');

  if (body.slug !== undefined) data.slug = String(body.slug).trim().toLowerCase();
  if (body.name !== undefined) data.name = String(body.name).trim();
  if (body.description !== undefined) data.description = String(body.description || '').trim() || null;
  if (body.shortDescription !== undefined || body.short_description !== undefined) data.shortDescription = String(body.shortDescription ?? body.short_description ?? '').trim() || null;
  if (body.category !== undefined) data.category = String(body.category).trim();
  if (body.imageUrl !== undefined || body.image_url !== undefined) data.imageUrl = String(body.imageUrl ?? body.image_url ?? '').trim() || null;
  if (body.galleryUrls !== undefined || body.gallery_urls !== undefined) data.galleryUrls = toArray(body.galleryUrls ?? body.gallery_urls);
  if (body.ingredients !== undefined) data.ingredients = toArray(body.ingredients);
  if (body.isFeatured !== undefined || body.is_featured !== undefined) data.isFeatured = Boolean(body.isFeatured ?? body.is_featured);
  if (body.isAvailable !== undefined || body.is_available !== undefined) data.isAvailable = Boolean(body.isAvailable ?? body.is_available);
  if (body.stockQuantity !== undefined || body.stock_quantity !== undefined) {
    const stockQuantity = Number(body.stockQuantity ?? body.stock_quantity);
    if (!Number.isFinite(stockQuantity) || stockQuantity < 0) throw new ApiError(400, 'موجودی محصول معتبر نیست.');
    data.stockQuantity = Math.round(stockQuantity);
  }
  if (body.minOrderQuantity !== undefined || body.min_order_quantity !== undefined) {
    const minOrderQuantity = Number(body.minOrderQuantity ?? body.min_order_quantity);
    if (!Number.isFinite(minOrderQuantity) || minOrderQuantity < 1) throw new ApiError(400, 'حداقل تعداد سفارش معتبر نیست.');
    data.minOrderQuantity = Math.round(minOrderQuantity);
  }
  if (body.unitsPerBox !== undefined || body.units_per_box !== undefined) data.unitsPerBox = String(body.unitsPerBox ?? body.units_per_box ?? '').trim() || null;
  if (body.weightLabel !== undefined || body.weight_label !== undefined) data.weightLabel = String(body.weightLabel ?? body.weight_label ?? '').trim() || null;
  if (body.serves !== undefined) data.serves = String(body.serves || '').trim() || null;
  if (body.preparationTime !== undefined || body.preparation_time !== undefined) data.preparationTime = String(body.preparationTime ?? body.preparation_time ?? '').trim() || null;

  if (body.price !== undefined) {
    const price = Number(body.price);
    if (!Number.isFinite(price) || price < 0) throw new ApiError(400, 'قیمت محصول معتبر نیست.');
    data.price = Math.round(price);
  } else if (!partial) {
    throw new ApiError(400, 'قیمت محصول الزامی است.');
  }

  return data;
};

adminProductsRouter.get('/', async (req, res, next) => {
  try {
    const where = {};
    if (req.query.q) {
      where.OR = [
        { name: { contains: String(req.query.q), mode: 'insensitive' } },
        { slug: { contains: String(req.query.q), mode: 'insensitive' } },
      ];
    }
    if (req.query.category) where.category = String(req.query.category);
    if (req.query.available === 'true') where.isAvailable = true;
    if (req.query.available === 'false') where.isAvailable = false;
    const products = await prisma.product.findMany({ where, orderBy: { updatedAt: 'desc' } });
    res.json({ products: products.map(serializeProduct) });
  } catch (err) { next(err); }
});

adminProductsRouter.get('/:id', async (req, res, next) => {
  try {
    const product = await prisma.product.findUnique({ where: { id: req.params.id } });
    if (!product) throw new ApiError(404, 'محصول پیدا نشد.', 'PRODUCT_NOT_FOUND');
    res.json({ product: serializeProduct(product) });
  } catch (err) { next(err); }
});

adminProductsRouter.post('/', async (req, res, next) => {
  try {
    const data = productDataFromBody(req.body);
    const uploadedUrls = await saveUploadedImages(req.body.uploaded_images);
    if (uploadedUrls) {
      data.imageUrl = uploadedUrls[0];
      data.galleryUrls = uploadedUrls;
    }
    const product = await prisma.product.create({ data });
    res.status(201).json({ product: serializeProduct(product) });
  } catch (err) { next(err); }
});

adminProductsRouter.patch('/:id', async (req, res, next) => {
  try {
    const data = productDataFromBody(req.body, true);
    const uploadedUrls = await saveUploadedImages(req.body.uploaded_images);
    if (uploadedUrls) {
      const mainIndex = Math.min(Math.max(Number(req.body.main_image_index || 0), 0), uploadedUrls.length - 1);
      data.imageUrl = uploadedUrls[mainIndex];
      data.galleryUrls = uploadedUrls;
    } else if (Array.isArray(data.galleryUrls) && data.galleryUrls.length && req.body.main_image_url) {
      data.imageUrl = String(req.body.main_image_url);
    }
    const product = await prisma.product.update({ where: { id: req.params.id }, data });
    res.json({ product: serializeProduct(product) });
  } catch (err) { next(err); }
});

adminProductsRouter.patch('/:id/status', async (req, res, next) => {
  try {
    const data = {};
    if (req.body.isAvailable !== undefined || req.body.is_available !== undefined) data.isAvailable = Boolean(req.body.isAvailable ?? req.body.is_available);
    if (req.body.isFeatured !== undefined || req.body.is_featured !== undefined) data.isFeatured = Boolean(req.body.isFeatured ?? req.body.is_featured);
    const product = await prisma.product.update({ where: { id: req.params.id }, data });
    res.json({ product: serializeProduct(product) });
  } catch (err) { next(err); }
});
