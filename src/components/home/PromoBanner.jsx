import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, Star, Zap, Gift } from 'lucide-react';
import ProductCard from '@/components/product/ProductCard';

const tabs = [
  { label: '🏆 پرفروش‌ها', key: 'best_sellers' },
  { label: '🍰 کیک‌ها', key: 'cakes' },
  { label: '🍪 بیسکوییت‌ها', key: 'biscuits' },
];

export default function PromoBanner({ products }) {
  const [activeTab, setActiveTab] = useState('best_sellers');

  const bestSellers = products.filter(p => p.is_featured).slice(0, 4);
  const cakes = products.filter(p => p.category === 'cakes').slice(0, 4);
  const biscuits = products.filter(p => p.category === 'biscuits').slice(0, 4);

  const tabData = { best_sellers: bestSellers, cakes, biscuits };
  const displayed = tabData[activeTab] || [];
  const badgeMap = { best_sellers: 'bestseller', cakes: 'new', biscuits: 'bundle' };

  return (
    <section className="py-16 md:py-24">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="overflow-hidden bg-foreground text-background rounded-2xl py-3 mb-16">
          <div className="flex items-center gap-8 whitespace-nowrap animate-marquee">
            {Array(12).fill(null).map((_, i) => (
              <span key={i} className="flex items-center gap-3 font-heading font-semibold text-sm">
                <Star className="w-4 h-4 fill-secondary text-secondary shrink-0" />
                طعم‌های محبوب کیک و بیسکوییت المیرا
                <Zap className="w-4 h-4 fill-secondary text-secondary shrink-0" />
                مناسب فروشگاه‌ها و مصرف روزانه
                <Gift className="w-4 h-4 text-accent shrink-0" />
                انتخابی خوش‌طعم برای پذیرایی
              </span>
            ))}
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2 className="font-display text-3xl md:text-4xl font-bold">محصولات پیشنهادی امروز</h2>
            <p className="font-body text-muted-foreground mt-1">چند انتخاب خوشمزه برای شروع خرید از المیرا</p>
          </motion.div>

          <div className="flex items-center bg-muted rounded-full p-1 self-start md:self-auto flex-wrap gap-1">
            {tabs.map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`relative px-4 py-2 rounded-full font-body text-xs font-semibold transition-all duration-300 ${
                  activeTab === tab.key ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.4 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6"
          >
            {displayed.length > 0 ? displayed.map((product, i) => (
              <motion.div key={product.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>
                <ProductCard product={product} showBadge={badgeMap[activeTab]} />
              </motion.div>
            )) : (
              <div className="col-span-4 py-16 text-center">
                <p className="font-heading text-xl text-muted-foreground">محصولات این بخش به‌زودی اضافه می‌شوند.</p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        <div className="flex justify-center mt-10">
          <Link to="/collection" className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-8 py-3.5 rounded-full font-heading font-bold text-sm hover:bg-primary/90 hover:gap-3 transition-all shadow-lg shadow-primary/25">
            ورود به فروشگاه <ArrowRight className="w-4 h-4 rotate-180" />
          </Link>
        </div>
      </div>
    </section>
  );
}
