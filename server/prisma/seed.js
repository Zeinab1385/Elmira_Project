import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const products = [
  { slug: 'orange-cake', name: 'کیک پرتقالی المیرا', shortDescription: 'کیک نرم با طعم پرتقال، مناسب میان‌وعده روزانه', description: 'کیک پرتقالی المیرا با بافت نرم و عطر دلنشین پرتقال، انتخابی خوش‌طعم برای مدرسه، محل کار و کنار چای است.', price: 18000, category: 'cakes', imageUrl: '/products/pistachio-rose-milk-cake.svg', ingredients: ['آرد گندم', 'تخم مرغ', 'روغن گیاهی', 'شکر', 'طعم‌دهنده پرتقال'], isFeatured: true, stockQuantity: 42, minOrderQuantity: 1, unitsPerBox: '۲۴ عدد در کارتون', weightLabel: '۴۵ گرم برای هر عدد', serves: 'یک عدد کیک بسته‌بندی', preparationTime: 'تولید روزانه' },
  { slug: 'cocoa-cake', name: 'کیک کاکائویی المیرا', shortDescription: 'کیک کاکائویی خوش‌عطر با بسته‌بندی تک‌نفره', description: 'کیک کاکائویی المیرا برای دوست‌داران طعم شکلات و کاکائو تولید شده؛ نرم، خوش‌خوراک و مناسب مصرف روزانه.', price: 18000, category: 'cakes', imageUrl: '/products/dark-chocolate-opera-slice.svg', ingredients: ['آرد گندم', 'پودر کاکائو', 'تخم مرغ', 'شکر', 'روغن گیاهی'], isFeatured: true, stockQuantity: 36, minOrderQuantity: 1, unitsPerBox: '۲۴ عدد در کارتون', weightLabel: '۴۵ گرم برای هر عدد', serves: 'یک عدد کیک بسته‌بندی', preparationTime: 'تولید روزانه' },
  { slug: 'banana-cake', name: 'کیک موزی المیرا', shortDescription: 'کیک لطیف با طعم موز برای میان‌وعده', description: 'کیک موزی المیرا با عطر ملایم موز و بافت سبک، یک گزینه مناسب برای کودکان، خانواده و پذیرایی ساده است.', price: 18000, category: 'cakes', imageUrl: '/products/citrus-vanilla-tartlets.svg', ingredients: ['آرد گندم', 'تخم مرغ', 'شکر', 'روغن گیاهی', 'طعم‌دهنده موز'], isFeatured: false, stockQuantity: 18, minOrderQuantity: 1, unitsPerBox: '۱۲ عدد در بسته', weightLabel: '۹۰۰ گرم برای هر بسته', serves: 'یک عدد کیک بسته‌بندی', preparationTime: 'تولید روزانه' },
  { slug: 'twin-orange-cake', name: 'کیک دوقلو پرتقالی', shortDescription: 'بسته دوقلو با طعم پرتقال، مناسب اشتراک‌گذاری', description: 'کیک دوقلو پرتقالی المیرا با بسته‌بندی کاربردی و طعم دلپذیر، برای مصرف خانوادگی یا همراه داشتن در طول روز مناسب است.', price: 25000, category: 'cakes', imageUrl: '/products/premium-celebration-gift-box.svg', ingredients: ['آرد گندم', 'تخم مرغ', 'شکر', 'روغن گیاهی', 'طعم‌دهنده پرتقال'], isFeatured: true, stockQuantity: 36, minOrderQuantity: 1, unitsPerBox: '۲۴ عدد در کارتون', weightLabel: '۴۵ گرم برای هر عدد', serves: 'بسته دوقلو', preparationTime: 'تولید روزانه' },
  { slug: 'transparent-orange-biscuit', name: 'بیسکوییت جعبه‌ای شفاف طعم پرتقال', shortDescription: 'بیسکوییت بسته‌بندی شفاف، وزن ۹۰۰ گرم', description: 'بیسکوییت جعبه‌ای شفاف المیرا با طعم پرتقال، مناسب پذیرایی، خانواده و مصرف روزانه در کنار چای و نوشیدنی گرم.', price: 145000, category: 'biscuits', imageUrl: '/products/salted-caramel-cookie-box.svg', ingredients: ['آرد گندم', 'شکر', 'روغن گیاهی', 'طعم‌دهنده پرتقال', 'وانیل'], isFeatured: true, stockQuantity: 36, minOrderQuantity: 1, unitsPerBox: '۲۴ عدد در کارتون', weightLabel: '۴۵ گرم برای هر عدد', serves: 'وزن ۹۰۰ گرم', preparationTime: 'بسته‌بندی کارخانه‌ای' },
  { slug: 'transparent-banana-biscuit', name: 'بیسکوییت جعبه‌ای شفاف طعم موز', shortDescription: 'بیسکوییت خانوادگی با طعم موز، وزن ۹۰۰ گرم', description: 'بیسکوییت موزی المیرا با طعم ملایم و بسته‌بندی شفاف، گزینه‌ای مناسب برای فروشگاه‌ها و مصرف خانوادگی است.', price: 145000, category: 'biscuits', imageUrl: '/products/macaron-signature-selection.svg', ingredients: ['آرد گندم', 'شکر', 'روغن گیاهی', 'طعم‌دهنده موز', 'وانیل'], isFeatured: false, stockQuantity: 18, minOrderQuantity: 1, unitsPerBox: '۱۲ عدد در بسته', weightLabel: '۹۰۰ گرم برای هر بسته', serves: 'وزن ۹۰۰ گرم', preparationTime: 'بسته‌بندی کارخانه‌ای' },
  { slug: 'transparent-coconut-biscuit', name: 'بیسکوییت جعبه‌ای شفاف طعم نارگیل', shortDescription: 'بیسکوییت نارگیلی مناسب پذیرایی', description: 'بیسکوییت نارگیلی المیرا با رایحه خوش نارگیل و بسته‌بندی شفاف، برای پذیرایی و فروشگاهی مناسب است.', price: 145000, category: 'biscuits', imageUrl: '/products/saffron-cardamom-baklava.svg', ingredients: ['آرد گندم', 'شکر', 'پودر نارگیل', 'روغن گیاهی', 'وانیل'], isFeatured: false, stockQuantity: 18, minOrderQuantity: 1, unitsPerBox: '۱۲ عدد در بسته', weightLabel: '۹۰۰ گرم برای هر بسته', serves: 'وزن ۹۰۰ گرم', preparationTime: 'بسته‌بندی کارخانه‌ای' },
  { slug: 'vanilla-cocoa-snack-cake', name: 'کیک وانیلی کاکائویی', shortDescription: 'کیک اسنکی با طعم وانیل و کاکائو', description: 'کیک وانیلی کاکائویی المیرا با ترکیب طعم وانیل و کاکائو، مناسب میان‌وعده سریع و خوشمزه برای همه سنین است.', price: 22000, category: 'sweets', imageUrl: '/products/velvet-berry-bento-cake.svg', ingredients: ['آرد گندم', 'کاکائو', 'وانیل', 'شکر', 'تخم مرغ'], isFeatured: false, stockQuantity: 18, minOrderQuantity: 1, unitsPerBox: '۱۲ عدد در بسته', weightLabel: '۹۰۰ گرم برای هر بسته', serves: 'یک بسته اسنکی', preparationTime: 'تولید روزانه' },
];

const discounts = [
  { code: 'ELMIRA10', label: '۱۰٪ تخفیف خوش‌آمدگویی', type: 'percent', value: 10, accountType: 'regular' },
  { code: 'OMDE15', label: '۱۵٪ تخفیف ویژه عمده', type: 'percent', value: 15, accountType: 'wholesale' },
  { code: 'CAKE50', label: '۵۰ هزار تومان تخفیف خرید', type: 'fixed', value: 50000, accountType: 'regular' },
];

async function seedSuperAdmin() {
  const phone = process.env.SUPER_ADMIN_PHONE || '09120000000';
  const password = process.env.SUPER_ADMIN_PASSWORD || 'Admin123456';
  const passwordHash = await bcrypt.hash(password, 10);

  await prisma.user.upsert({
    where: { phone },
    update: {
      role: 'SUPER_ADMIN',
      adminActive: true,
      phoneVerified: true,
      passwordHash,
    },
    create: {
      firstName: 'سوپر',
      lastName: 'ادمین',
      phone,
      email: process.env.SUPER_ADMIN_EMAIL || 'admin@cake-elmira.local',
      passwordHash,
      phoneVerified: true,
      role: 'SUPER_ADMIN',
      adminActive: true,
      approvalStatus: 'approved',
    },
  });

  return { phone, password };
}

async function seedReviews() {
  const user = await prisma.user.findFirst({ where: { role: 'CUSTOMER', phoneVerified: true } });
  const product = await prisma.product.findUnique({ where: { slug: 'orange-cake' } });
  const admin = await prisma.user.findFirst({ where: { role: 'SUPER_ADMIN' } });
  if (!user || !product || !admin) return;

  const review = await prisma.productReview.upsert({
    where: { id: 'seed-review-orange-cake' },
    update: {},
    create: {
      id: 'seed-review-orange-cake',
      productId: product.id,
      userId: user.id,
      rating: 5,
      title: 'خیلی تازه و خوش‌عطر',
      body: 'کیک پرتقالی خیلی نرم بود و برای پذیرایی عالی شد.',
      status: 'published',
    },
  });

  await prisma.reviewReply.upsert({
    where: { id: 'seed-reply-orange-cake' },
    update: {},
    create: {
      id: 'seed-reply-orange-cake',
      reviewId: review.id,
      adminId: admin.id,
      body: 'نوش جان، خوشحالیم که از طعم کیک راضی بودید.',
    },
  });
}

async function main() {
  for (const product of products) {
    await prisma.product.upsert({ where: { slug: product.slug }, update: product, create: product });
  }
  for (const discount of discounts) {
    await prisma.discountCode.upsert({ where: { code: discount.code }, update: discount, create: discount });
  }
  const admin = await seedSuperAdmin();
  await seedReviews();
  console.log(`Seed completed. Super admin: ${admin.phone} / ${admin.password}`);
}

main().finally(async () => prisma.$disconnect());
