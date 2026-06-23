import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Star, Package, Truck, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '@/context/CartContext';

const TRUST_BADGES = [
  { icon: Star, text: 'طعمی آشنا برای خانواده ایرانی' },
  { icon: Truck, text: 'مناسب پخش و فروشگاهی' },
  { icon: Package, text: 'بسته‌بندی بهداشتی و استاندارد' },
  { icon: Shield, text: 'کیفیت پایدار در تولید روزانه' },
];

const BlobShape = ({ className, color }) => (
  <div className={`absolute blob ${className}`} style={{ background: color, filter: 'blur(60px)', opacity: 0.4 }} />
);

export default function HeroSection({ products }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const { addItem } = useCart();
  const featured = products.filter(p => p.is_featured).slice(0, 3);
  const active = featured[activeIdx];

  useEffect(() => {
    if (featured.length <= 1) return;
    const t = setInterval(() => setActiveIdx(i => (i + 1) % featured.length), 4000);
    return () => clearInterval(t);
  }, [featured.length]);

  return (
    <section className="relative overflow-hidden bg-background min-h-[92vh] flex flex-col justify-center">
      <BlobShape className="w-96 h-96 -top-20 -right-20" color="hsl(22,90%,52%)" />
      <BlobShape className="w-80 h-80 -bottom-10 -left-10" color="hsl(45,95%,55%)" />
      <BlobShape className="w-64 h-64 top-1/2 left-1/2" color="hsl(340,80%,58%)" />

      <div className="relative max-w-7xl mx-auto px-4 md:px-6 w-full py-12 md:py-0">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-center">
          <div className="order-2 lg:order-1">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            >
              <span className="inline-flex items-center gap-2 bg-secondary/30 text-secondary-foreground border border-secondary/50 px-3 py-1.5 rounded-full text-xs font-body font-semibold mb-6">
                🍰 Cake Elmira | کیک و بیسکوییت المیرا
              </span>
              <h1 className="font-display text-5xl md:text-6xl lg:text-7xl font-bold leading-[1.18] mb-6 text-foreground">
                <span className="block">شیرینیِ لحظه‌ها</span>
                <span className="inline-flex flex-col items-start text-primary mt-2">
                  <span>با طعم المیرا</span>
                  <svg className="mt-1 w-full h-3" viewBox="0 0 300 12" fill="none" aria-hidden="true">
                    <path d="M2 8 Q75 2 150 8 Q225 14 298 8" stroke="hsl(45,95%,55%)" strokeWidth="3" strokeLinecap="round" fill="none"/>
                  </svg>
                </span>
                <span className="block text-muted-foreground text-4xl md:text-5xl font-normal mt-3">برای خانواده ایرانی</span>
              </h1>
              <p className="font-body text-base md:text-lg text-muted-foreground leading-relaxed mb-8 max-w-lg">
                تولیدکننده انواع کیک، بیسکوییت و محصولات شیرینی بسته‌بندی‌شده؛ خوش‌طعم، تازه و مناسب فروشگاه‌ها، مدارس و مصرف روزانه.
              </p>

              <div className="flex flex-wrap gap-3 mb-10">
                <Link
                  to="/collection"
                  className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3.5 rounded-full font-body font-semibold text-sm hover:bg-primary/90 transition-all hover:scale-[1.03] active:scale-[0.97] shadow-lg shadow-primary/30"
                >
                  مشاهده محصولات <ArrowRight className="w-4 h-4 rotate-180" />
                </Link>
                <Link
                  to="/collection?category=biscuits"
                  className="inline-flex items-center gap-2 bg-background border-2 border-border text-foreground px-6 py-3.5 rounded-full font-body font-semibold text-sm hover:border-primary hover:text-primary transition-all"
                >
                  🍪 بیسکوییت‌ها
                </Link>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {TRUST_BADGES.map(({ icon: BadgeIcon, text }) => (
                  <div key={text} className="flex items-center gap-2">
                    <div className="w-7 h-7 bg-primary/10 rounded-full flex items-center justify-center shrink-0">
                      <BadgeIcon className="w-3.5 h-3.5 text-primary" />
                    </div>
                    <span className="font-body text-xs text-muted-foreground">{text}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          <div className="order-1 lg:order-2 relative flex items-center justify-center">
            <div className="absolute w-72 h-72 md:w-96 md:h-96 rounded-full border-2 border-dashed border-primary/20 animate-spin-slow" />
            <div className="absolute w-56 h-56 md:w-72 md:h-72 rounded-full bg-secondary/20" />

            <div className="relative w-64 h-64 md:w-80 md:h-80 z-10">
              <AnimatePresence mode="wait">
                {active && (
                  <motion.div
                    key={active.id}
                    initial={{ opacity: 0, scale: 0.8, rotate: -5 }}
                    animate={{ opacity: 1, scale: 1, rotate: 0 }}
                    exit={{ opacity: 0, scale: 0.8, rotate: 5 }}
                    transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                    className="w-full h-full"
                  >
                    <Link to={`/product/${active.id}`} className="block w-full h-full cursor-pointer animate-slow-rise" aria-label={`مشاهده جزئیات ${active.name}`}>
                      <img
                        src={active.image_url}
                        alt={active.name}
                        className="w-full h-full object-cover rounded-3xl shadow-2xl shadow-foreground/10 transition-transform duration-300 hover:scale-[1.03]"
                      />
                    </Link>
                  </motion.div>
                )}
                {!active && <div className="w-full h-full rounded-3xl bg-muted animate-pulse" />}
              </AnimatePresence>

              {active && (
                <motion.div
                  key={`price-${active.id}`}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                  className="absolute -left-4 top-8 bg-secondary text-secondary-foreground px-4 py-2 rounded-2xl shadow-lg font-heading font-bold text-lg -rotate-3"
                >
                  {active.price?.toLocaleString('fa-IR')} تومان
                </motion.div>
              )}

              {active && (
                <motion.div
                  key={`name-${active.id}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="absolute -bottom-4 left-4 right-4 bg-background/95 backdrop-blur-sm border border-border rounded-2xl px-4 py-3 shadow-lg"
                >
                  <Link to={`/product/${active.id}`} className="block hover:text-primary transition-colors">
                    <p className="font-heading font-bold text-sm truncate">{active.name}</p>
                  </Link>
                  <div className="flex items-center justify-between mt-1">
                    <Link to={`/product/${active.id}`} className="flex items-center gap-1" aria-label={`مشاهده جزئیات ${active.name}`}>
                      {[...Array(5)].map((_, i) => <Star key={i} className="w-3 h-3 fill-secondary text-secondary" />)}
                    </Link>
                    <button onClick={() => addItem(active)} className="text-xs font-body font-semibold text-primary hover:underline">
                      افزودن سریع +
                    </button>
                  </div>
                </motion.div>
              )}
            </div>

            {featured.length > 1 && (
              <div className="absolute bottom-0 flex gap-2 mt-8">
                {featured.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveIdx(i)}
                    className={`transition-all duration-300 rounded-full ${i === activeIdx ? 'w-6 h-2 bg-primary' : 'w-2 h-2 bg-border hover:bg-muted-foreground'}`}
                  />
                ))}
              </div>
            )}

            <motion.div
              animate={{ y: [-6, 6, -6], rotate: [0, 5, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute top-4 -right-4 bg-accent text-accent-foreground px-3 py-1.5 rounded-full text-xs font-heading font-bold shadow-lg"
            >
              ✨ پرفروش
            </motion.div>
            <motion.div
              animate={{ y: [6, -6, 6], rotate: [0, -5, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
              className="absolute bottom-8 -left-6 bg-background border-2 border-primary text-primary px-3 py-1.5 rounded-full text-xs font-heading font-bold shadow-lg"
            >
              🔥 محبوب
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
