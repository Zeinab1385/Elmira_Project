import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Star, Quote } from 'lucide-react';

const reviews = [
  {
    name: 'فروشگاه آفتاب',
    avatar: '🏪',
    stars: 5,
    text: 'محصولات المیرا ظاهر خوبی دارند، بسته‌بندی‌شان مرتب است و مشتری‌ها طعم کیک‌ها را دوست دارند.',
    product: 'کیک پرتقالی و کاکائویی',
  },
  {
    name: 'سوپرمارکت مرکزی',
    avatar: '🛒',
    stars: 5,
    text: 'بیسکوییت‌های جعبه‌ای برای پذیرایی و فروش روزانه انتخاب خوبی هستند. هم قیمت مناسب، هم کیفیت قابل قبول.',
    product: 'بیسکوییت جعبه‌ای شفاف',
  },
  {
    name: 'مشتری خانگی',
    avatar: '👨‍👩‍👧',
    stars: 5,
    text: 'برای کنار چای و میان‌وعده بچه‌ها خریدیم. طعم‌ها ساده، خوش‌خوراک و مورد پسند خانواده بود.',
    product: 'کیک موزی و پرتقالی',
  },
  {
    name: 'پخش مواد غذایی',
    avatar: '🚚',
    stars: 5,
    text: 'تنوع محصولات و بسته‌بندی برای عرضه فروشگاهی مناسب است و ظاهر محصول روی قفسه خوب دیده می‌شود.',
    product: 'محصولات کیک المیرا',
  },
  {
    name: 'کافه شیرین',
    avatar: '☕',
    stars: 5,
    text: 'کیک‌های تک‌نفره برای کنار نوشیدنی خیلی خوب جواب می‌دهند و مشتری‌ها سریع انتخابشان می‌کنند.',
    product: 'کیک تک‌نفره المیرا',
  },
  {
    name: 'مدرسه نیکان',
    avatar: '🎒',
    stars: 5,
    text: 'برای میان‌وعده بچه‌ها دنبال محصولی بسته‌بندی‌شده و خوش‌خوراک بودیم؛ کیک‌های المیرا انتخاب خوبی بود.',
    product: 'کیک موزی و پرتقالی',
  },
];

const visibleCount = 4;

export default function SocialProof() {
  const [startIndex, setStartIndex] = useState(0);

  const visibleReviews = useMemo(() => {
    return Array.from({ length: visibleCount }, (_, index) => reviews[(startIndex + index) % reviews.length]);
  }, [startIndex]);

  const goNext = () => setStartIndex(index => (index + 1) % reviews.length);
  const goPrev = () => setStartIndex(index => (index - 1 + reviews.length) % reviews.length);

  return (
    <section className="py-16 md:py-24 bg-muted/40">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <div className="flex items-center justify-center gap-1 mb-3">
            {[...Array(5)].map((_, i) => <Star key={i} className="w-5 h-5 fill-secondary text-secondary" />)}
          </div>
          <h2 className="font-display text-3xl md:text-4xl font-bold mb-2">اعتماد مشتریان، سرمایه المیراست</h2>
          <p className="font-body text-muted-foreground">محصولاتی خوش‌طعم برای فروشگاه‌ها، خانواده‌ها و پذیرایی روزانه</p>
        </motion.div>

        <div className="relative">
          <button
            onClick={goPrev}
            className="hidden md:flex absolute -right-14 top-1/2 -translate-y-1/2 z-10 w-11 h-11 rounded-full bg-background border border-border shadow-lg items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors"
            aria-label="نظر قبلی"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          <button
            onClick={goNext}
            className="hidden md:flex absolute -left-14 top-1/2 -translate-y-1/2 z-10 w-11 h-11 rounded-full bg-background border border-border shadow-lg items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors"
            aria-label="نظر بعدی"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <AnimatePresence mode="wait">
            <motion.div
              key={startIndex}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.35 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
            >
              {visibleReviews.map((review, i) => (
                <motion.div
                  key={`${review.name}-${startIndex}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }}
                  className="bg-card border border-border rounded-2xl p-5 hover:shadow-md transition-shadow"
                >
                  <Quote className="w-6 h-6 text-primary/30 mb-3" />
                  <p className="font-body text-sm text-foreground leading-relaxed mb-4">«{review.text}»</p>
                  <div className="flex items-center gap-1 mb-3">
                    {[...Array(review.stars)].map((_, i) => <Star key={i} className="w-3.5 h-3.5 fill-secondary text-secondary" />)}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{review.avatar}</span>
                    <div>
                      <p className="font-heading font-bold text-xs">{review.name}</p>
                      <p className="font-body text-xs text-muted-foreground">{review.product}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>

          <div className="flex md:hidden items-center justify-center gap-3 mt-6">
            <button onClick={goPrev} className="w-11 h-11 rounded-full bg-background border border-border flex items-center justify-center shadow-sm" aria-label="نظر قبلی">
              <ChevronRight className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-1">
              {reviews.map((_, i) => (
                <button key={i} onClick={() => setStartIndex(i)} className={`rounded-full transition-all ${i === startIndex ? 'w-6 h-2 bg-primary' : 'w-2 h-2 bg-border'}`} aria-label={`نمایش نظر ${i + 1}`} />
              ))}
            </div>
            <button onClick={goNext} className="w-11 h-11 rounded-full bg-background border border-border flex items-center justify-center shadow-sm" aria-label="نظر بعدی">
              <ChevronLeft className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
