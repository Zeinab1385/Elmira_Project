import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

const categories = [
  {
    name: 'کیک‌ها',
    slug: 'cakes',
    description: 'تک‌نفره و خانوادگی',
    emoji: '🍰',
    color: 'from-orange-100 to-orange-200',
    accent: '#f97316',
  },
  {
    name: 'بیسکوییت‌ها',
    slug: 'biscuits',
    description: 'مناسب پذیرایی',
    emoji: '🍪',
    color: 'from-amber-100 to-yellow-200',
    accent: '#f59e0b',
  },
  {
    name: 'محصولات شیرینی',
    slug: 'sweets',
    description: 'میان‌وعده خوشمزه',
    emoji: '🧁',
    color: 'from-pink-100 to-rose-200',
    accent: '#ec4899',
  },
  {
    name: 'پرفروش‌ها',
    slug: 'all',
    description: 'انتخاب محبوب مشتریان',
    emoji: '🔥',
    color: 'from-amber-50 to-orange-100',
    accent: '#f97316',
  },
  {
    name: 'خرید فروشگاهی',
    slug: 'all',
    description: 'برای پخش و عرضه',
    emoji: '🛒',
    color: 'from-green-100 to-emerald-200',
    accent: '#10b981',
  },
];

export default function CategoryShowcase() {
  return (
    <section className="py-16 md:py-24 bg-muted/40">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-10"
        >
          <span className="inline-block bg-accent/10 text-accent text-xs font-heading font-bold px-3 py-1 rounded-full mb-3">
            🛍 خرید سریع بر اساس دسته‌بندی
          </span>
          <h2 className="font-display text-3xl md:text-4xl font-bold">محصول مورد علاقه‌ات را سریع پیدا کن</h2>
          <p className="font-body text-muted-foreground mt-3">کیک، بیسکوییت و شیرینی‌های المیرا برای هر سلیقه و هر لحظه.</p>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {categories.map((cat, index) => (
            <motion.div
              key={`${cat.slug}-${cat.name}`}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.08 }}
            >
              <Link to={`/collection?category=${cat.slug}`} className="group block">
                <div className={`aspect-square bg-gradient-to-br ${cat.color} rounded-2xl flex flex-col items-center justify-center p-4 transition-all duration-300 group-hover:scale-105 group-hover:shadow-xl`} style={{ boxShadow: `0 0 0 0 ${cat.accent}` }}>
                  <span className="text-4xl md:text-5xl mb-2 group-hover:scale-110 transition-transform duration-300 inline-block">{cat.emoji}</span>
                  <span className="font-heading font-bold text-sm md:text-base text-foreground">{cat.name}</span>
                  <span className="font-body text-xs text-muted-foreground mt-0.5">{cat.description}</span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
