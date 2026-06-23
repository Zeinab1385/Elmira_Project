import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Flame } from 'lucide-react';
import { Link } from 'react-router-dom';

function useCountdown(targetSeconds) {
  const [time, setTime] = useState(targetSeconds);
  useEffect(() => {
    const t = setInterval(() => setTime(s => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, []);
  const h = String(Math.floor(time / 3600)).padStart(2, '0');
  const m = String(Math.floor((time % 3600) / 60)).padStart(2, '0');
  const s = String(time % 60).padStart(2, '0');
  return { h, m, s };
}

const TimeBlock = ({ value, label }) => (
  <div className="flex flex-col items-center">
    <div className="bg-foreground text-background font-heading font-bold text-2xl md:text-3xl w-14 h-14 md:w-16 md:h-16 rounded-xl flex items-center justify-center shadow-lg">
      {value}
    </div>
    <span className="font-body text-xs text-primary-foreground/70 mt-1 uppercase tracking-wide">{label}</span>
  </div>
);

export default function LimitedEditionBanner() {
  const { h, m, s } = useCountdown(86400 - (Math.floor(Date.now() / 1000) % 86400));

  return (
    <section className="py-6 md:py-10">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="relative overflow-hidden bg-gradient-to-r from-accent via-primary to-secondary rounded-3xl p-6 md:p-10 text-white"
        >
          <div className="absolute inset-0 opacity-10">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="absolute rounded-full border-2 border-white"
                style={{ width: `${80 + i * 60}px`, height: `${80 + i * 60}px`, top: '50%', left: '10%', transform: 'translate(-50%, -50%)' }}
              />
            ))}
          </div>

          <div className="relative grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Flame className="w-5 h-5 fill-secondary text-secondary animate-pulse" />
                <span className="font-heading font-bold text-sm bg-white/20 px-3 py-1 rounded-full">
                  پیشنهاد ویژه المیرا
                </span>
              </div>
              <h2 className="font-display text-3xl md:text-4xl font-bold leading-tight mb-3">
                بسته‌های کیک و بیسکوییت<br />برای فروشگاه و پذیرایی
              </h2>
              <p className="font-body text-white/80 text-base mb-6 max-w-md">
                اگر به‌دنبال محصولی خوش‌طعم، بسته‌بندی‌شده و قابل اعتماد برای عرضه یا مصرف روزانه هستید، محصولات المیرا انتخابی مطمئن‌اند.
              </p>
              <Link to="/collection" className="inline-flex items-center gap-2 bg-white text-foreground px-6 py-3.5 rounded-full font-heading font-bold text-sm hover:scale-[1.03] transition-transform shadow-lg">
                مشاهده محصولات <ArrowRight className="w-4 h-4 rotate-180" />
              </Link>
            </div>

            <div className="flex flex-col items-center md:items-end gap-4">
              <p className="font-body text-white/80 text-sm font-medium">⚡ فرصت معرفی پیشنهاد امروز:</p>
              <div className="flex items-center gap-3" dir="ltr">
                <TimeBlock value={h} label="ساعت" />
                <span className="font-heading font-bold text-3xl mb-4 text-white/60">:</span>
                <TimeBlock value={m} label="دقیقه" />
                <span className="font-heading font-bold text-3xl mb-4 text-white/60">:</span>
                <TimeBlock value={s} label="ثانیه" />
              </div>
              <div className="flex items-center gap-2 mt-2">
                <div className="bg-white/20 rounded-full h-2 w-40">
                  <div className="bg-white rounded-full h-2 w-2/3" />
                </div>
                <span className="font-body text-xs text-white/80 whitespace-nowrap">محبوب در سفارش‌ها</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
