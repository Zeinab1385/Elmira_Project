import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import ProductCard from '@/components/product/ProductCard';

export default function FeaturedProducts({ products }) {
  if (!products || products.length === 0) return null;

  return (
    <section className="py-20 md:py-28">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4"
        >
          <div>
            <span className="inline-block bg-primary/10 text-primary text-xs font-heading font-bold px-3 py-1 rounded-full mb-3">
              🏆 انتخاب محبوب مشتریان
            </span>
            <h2 className="font-display text-3xl md:text-4xl font-bold">پرفروش‌های المیرا</h2>
            <p className="font-body text-muted-foreground mt-2">محصولاتی که بیشتر دیده می‌شوند، بیشتر انتخاب می‌شوند.</p>
          </div>
          <Link to="/collection" className="inline-flex items-center gap-2 font-body text-sm font-semibold text-primary hover:gap-3 transition-all">
            مشاهده همه محصولات <ArrowRight className="w-4 h-4 rotate-180" />
          </Link>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {products.slice(0, 4).map((product, index) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <ProductCard product={product} variant="standard" showBadge="bestseller" />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
