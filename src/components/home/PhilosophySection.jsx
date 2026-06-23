import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const perks = [
  {
    emoji: '🏭',
    title: 'تولید استاندارد',
    desc: 'محصولات المیرا با فرآیند منظم تولید و بسته‌بندی بهداشتی آماده عرضه می‌شوند.',
  },
  {
    emoji: '🍪',
    title: 'تنوع طعم',
    desc: 'از کیک پرتقالی و کاکائویی تا بیسکوییت‌های خانوادگی؛ برای هر سلیقه یک انتخاب وجود دارد.',
  },
  {
    emoji: '🛒',
    title: 'مناسب فروشگاه',
    desc: 'ظاهر بسته‌بندی، قیمت‌گذاری و تنوع محصولات برای عرضه در فروشگاه‌ها و سوپرمارکت‌ها مناسب است.',
  },
  {
    emoji: '❤️',
    title: 'خوش‌خوراک و روزانه',
    desc: 'محصولات المیرا برای میان‌وعده، کنار چای، مدرسه، محل کار و پذیرایی ساده انتخابی کاربردی‌اند.',
  },
];

export default function PhilosophySection() {
  return (
    <section className="py-16 md:py-24">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative overflow-hidden bg-primary rounded-3xl p-8 md:p-14 mb-20 text-primary-foreground"
        >
          <div className="absolute -top-16 -right-16 w-64 h-64 bg-secondary/30 rounded-full blur-3xl" />
          <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-accent/30 rounded-full blur-3xl" />

          <div className="relative grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div>
              <span className="inline-block bg-white/20 text-white text-xs font-heading font-bold px-3 py-1 rounded-full mb-4">
                🎉 خرید بهتر، انتخاب راحت‌تر
              </span>
              <h2 className="font-display text-3xl md:text-5xl font-bold leading-tight mb-4">
                برای هر سلیقه<br />یک محصول المیرا
              </h2>
              <p className="font-body text-primary-foreground/80 text-base leading-relaxed mb-6 max-w-md">
                اگر به دنبال محصولی خوش‌طعم، اقتصادی و مناسب عرضه هستید، مجموعه کیک و بیسکوییت المیرا می‌تواند بخش جذابی از قفسه فروشگاه شما باشد.
              </p>
              <Link to="/collection" className="inline-flex items-center gap-2 bg-secondary text-secondary-foreground px-6 py-3.5 rounded-full font-heading font-bold text-sm hover:scale-[1.03] transition-transform shadow-lg">
                انتخاب محصول <ArrowRight className="w-4 h-4 rotate-180" />
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { size: 'کیک تک‌نفره', price: 'از ۱۸ هزار', tag: 'پرفروش', path: '/collection?category=cakes' },
                { size: 'بیسکوییت ۹۰۰ گرمی', price: 'خانوادگی', tag: 'پذیرایی', path: '/collection?category=biscuits' },
                { size: 'کیک دوقلو', price: 'اقتصادی', tag: 'محبوب', path: '/product/twin-orange-cake' },
                { size: 'سفارش فروشگاهی', price: 'قابل عرضه', tag: 'پخش', path: '/collection' },
              ].map(box => (
                <Link
                  key={box.size}
                  to={box.path}
                  className="bg-white/15 backdrop-blur-sm rounded-2xl p-4 border border-white/20 hover:bg-white/20 hover:border-secondary/60 hover:-translate-y-1 transition-all cursor-pointer group"
                >
                  <p className="font-body text-xs text-primary-foreground/70">{box.tag}</p>
                  <p className="font-heading font-bold text-lg mt-0.5 group-hover:text-secondary transition-colors">{box.size}</p>
                  <p className="font-heading font-bold text-secondary text-xl">{box.price}</p>
                </Link>
              ))}
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-10"
        >
          <h2 className="font-display text-3xl md:text-4xl font-bold">چرا کیک و بیسکوییت المیرا؟</h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {perks.map((perk, i) => (
            <motion.div
              key={perk.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="bg-card border border-border rounded-2xl p-6 hover:border-primary/30 hover:shadow-lg transition-all duration-300 group"
            >
              <span className="text-4xl mb-4 inline-block group-hover:scale-110 transition-transform duration-300">{perk.emoji}</span>
              <h3 className="font-heading font-bold text-base mb-2">{perk.title}</h3>
              <p className="font-body text-sm text-muted-foreground leading-relaxed">{perk.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
