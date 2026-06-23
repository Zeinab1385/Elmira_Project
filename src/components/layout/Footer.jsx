import React from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Twitter, Facebook, ArrowRight } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-foreground text-background mt-24">
      <div className="border-b border-background/10">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div>
              <h3 className="font-display text-2xl md:text-3xl font-bold mb-2">از محصولات جدید المیرا باخبر شوید</h3>
              <p className="font-body text-background/70 text-sm">برای دریافت خبر محصولات، پیشنهادهای فروشگاهی و معرفی طعم‌های جدید ایمیل خود را وارد کنید.</p>
            </div>
            <div className="flex gap-2">
              <input
                type="email"
                placeholder="ایمیل شما"
                className="flex-1 px-4 py-3 bg-background/10 border border-background/20 rounded-full font-body text-sm text-background placeholder-background/50 focus:outline-none focus:border-primary"
              />
              <button className="bg-primary text-primary-foreground px-6 py-3 rounded-full font-heading font-bold text-sm hover:bg-primary/90 transition-colors flex items-center gap-2 shrink-0">
                ثبت <ArrowRight className="w-4 h-4 rotate-180" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
          <div className="col-span-2 md:col-span-1">
            <img src="/elmira-logo.svg" alt="Cake Elmira" className="h-20 w-auto mb-3" />
            <h3 className="font-heading text-xl font-bold mb-3">کیک و بیسکوییت المیرا</h3>
            <p className="font-body text-sm text-background/60 leading-relaxed max-w-xs">
              تولیدکننده انواع کیک، بیسکوییت و محصولات شیرینی بسته‌بندی‌شده برای خانواده‌ها و فروشگاه‌های ایرانی.
            </p>
            <div className="flex gap-3 mt-4">
              {[Instagram, Twitter, Facebook].map((SocialIcon, i) => (
                <button key={i} className="w-9 h-9 bg-background/10 hover:bg-primary rounded-full flex items-center justify-center transition-colors">
                  <SocialIcon className="w-4 h-4" />
                </button>
              ))}
            </div>
          </div>

          {[
            {
              title: 'فروشگاه',
              links: [
                { label: 'همه محصولات', path: '/collection' },
                { label: 'کیک‌ها', path: '/collection?category=cakes' },
                { label: 'بیسکوییت‌ها', path: '/collection?category=biscuits' },
                { label: 'محصولات شیرینی', path: '/collection?category=sweets' },
              ],
            },
            {
              title: 'درباره المیرا',
              links: [
                { label: 'معرفی برند', path: '/' },
                { label: 'کیفیت تولید', path: '/' },
                { label: 'همکاری فروشگاهی', path: '/' },
                { label: 'محصولات جدید', path: '/collection' },
              ],
            },
            {
              title: 'پشتیبانی',
              links: [
                { label: 'تماس با ما', path: '/' },
                { label: 'سوالات متداول', path: '/' },
                { label: 'اطلاعات محصول', path: '/collection' },
                { label: 'ثبت سفارش', path: '/collection' },
              ],
            },
          ].map(col => (
            <div key={col.title}>
              <h4 className="font-heading font-bold text-sm mb-4 text-background/90">{col.title}</h4>
              <div className="flex flex-col gap-2.5">
                {col.links.map(link => (
                  <Link key={link.label} to={link.path} className="font-body text-sm text-background/60 hover:text-primary transition-colors">
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-background/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="font-body text-xs text-background/40">
            © {new Date().getFullYear()} کیک و بیسکوییت المیرا. تمامی حقوق محفوظ است.
          </p>
          <p className="font-body text-xs text-background/40">طراحی شده برای معرفی و فروش محصولات المیرا</p>
        </div>
      </div>
    </footer>
  );
}
