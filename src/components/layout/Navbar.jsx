import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShoppingBag, Menu, X, Search, Zap, UserCircle } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/lib/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { totalItems, setIsCartOpen } = useCart();
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setMobileOpen(false), [location]);

  const submitSearch = (event) => {
    event?.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    setSearchOpen(false);
    navigate(`/collection?q=${encodeURIComponent(q)}`);
  };

  const navLinks = [
    { label: 'همه محصولات', path: '/collection' },
    { label: 'کیک‌ها', path: '/collection?category=cakes' },
    { label: 'بیسکوییت‌ها', path: '/collection?category=biscuits' },
    { label: 'محصولات شیرینی', path: '/collection?category=sweets' },
    { label: '🔥 پرفروش‌ها', path: '/collection?category=bestseller' },
  ];

  return (
    <>
      <div className="bg-primary text-primary-foreground text-center py-2 px-4 text-xs font-body font-medium tracking-wide z-50 relative">
        <div className="flex items-center justify-center gap-2">
          <Zap className="w-3 h-3 fill-current" />
          کیک و بیسکوییت المیرا؛ شیرینی لحظه‌های شما با طعمی آشنا و دوست‌داشتنی
          <Zap className="w-3 h-3 fill-current" />
        </div>
      </div>

      <motion.header
        className={`sticky top-0 left-0 right-0 z-40 transition-all duration-500 ${
          scrolled
            ? 'bg-background/95 backdrop-blur-xl shadow-sm border-b border-border py-3'
            : 'bg-background/95 backdrop-blur-xl border-b border-border py-4'
        }`}
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="max-w-7xl mx-auto px-4 md:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 shrink-0">
            <div className="relative">
              <button
                onClick={() => setCategoryOpen(open => !open)}
                className="w-11 h-11 rounded-2xl border border-border bg-background hover:bg-muted hover:border-primary/50 transition-all flex items-center justify-center shadow-sm"
                aria-label="دسته‌بندی محصولات"
              >
                {categoryOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>

              <AnimatePresence>
                {categoryOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.96 }}
                    transition={{ duration: 0.2 }}
                    className="absolute right-0 top-14 w-64 bg-background border border-border rounded-2xl shadow-2xl p-3 z-50"
                  >
                    <p className="font-heading text-sm font-bold text-foreground px-3 py-2">دسته‌بندی محصولات</p>
                    <div className="space-y-1">
                      {navLinks.slice(0, 4).map(link => (
                        <Link
                          key={link.path}
                          to={link.path}
                          onClick={() => setCategoryOpen(false)}
                          className="flex items-center justify-between rounded-xl px-3 py-3 font-body text-sm text-muted-foreground hover:bg-muted hover:text-primary transition-colors"
                        >
                          <span>{link.label}</span>
                          <span className="text-primary">←</span>
                        </Link>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <Link to="/" className="flex items-center gap-3">
              <img src="/elmira-logo.svg" alt="Cake Elmira" className="h-14 w-auto object-contain" />
              <span className="hidden md:block font-heading text-sm font-bold text-foreground">کیک و بیسکوییت المیرا</span>
            </Link>
          </div>

          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map(link => (
              <Link
                key={link.path}
                to={link.path}
                className="font-body text-sm font-medium px-4 py-2 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-all duration-200"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1 md:gap-2">
            <form onSubmit={submitSearch} className="hidden md:flex items-center rounded-full border border-border bg-background px-3 py-1.5 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/10">
              <Search className="w-4 h-4 text-muted-foreground" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="جستجوی محصول..."
                className="w-36 bg-transparent px-2 text-sm outline-none placeholder:text-muted-foreground lg:w-48"
              />
            </form>

            <Link
              to={isAuthenticated ? '/account' : '/login'}
              className="hidden md:flex items-center gap-2 px-4 py-2 rounded-full border border-border hover:border-primary hover:text-primary transition-colors font-body text-sm"
            >
              <UserCircle className="w-4 h-4" />
              {isAuthenticated ? (user?.firstName || 'حساب من') : 'ورود / عضویت'}
            </Link>

            <button
              onClick={() => setIsCartOpen(true)}
              className="relative flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-full font-body text-sm font-medium hover:bg-primary/90 transition-colors"
              aria-label="باز کردن سبد خرید"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden md:inline">سبد خرید</span>
              {totalItems > 0 && (
                <motion.span
                  key={totalItems}
                  initial={{ scale: 0.5 }}
                  animate={{ scale: 1 }}
                  className="w-5 h-5 bg-secondary text-secondary-foreground text-[10px] font-bold rounded-full flex items-center justify-center"
                >
                  {totalItems.toLocaleString('fa-IR')}
                </motion.span>
              )}
            </button>

            <button
              className="lg:hidden p-2.5 rounded-full hover:bg-muted transition-colors"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="منوی موبایل"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.nav
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="lg:hidden bg-background border-t border-border overflow-hidden"
            >
              <div className="px-6 py-4 flex flex-col gap-1">
                <form onSubmit={submitSearch} className="mb-3 flex items-center rounded-2xl border bg-muted/40 px-3 py-2">
                  <Search className="w-4 h-4 text-muted-foreground" />
                  <input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="جستجوی محصول..." className="flex-1 bg-transparent px-2 outline-none" />
                </form>
                {navLinks.map(link => (
                  <Link
                    key={link.path}
                    to={link.path}
                    className="font-body text-base font-medium px-3 py-3 rounded-xl text-foreground hover:bg-muted transition-colors"
                  >
                    {link.label}
                  </Link>
                ))}
                <Link
                  to={isAuthenticated ? '/account' : '/login'}
                  className="font-body text-base font-medium px-3 py-3 rounded-xl text-primary bg-primary/10 hover:bg-primary/15 transition-colors"
                >
                  {isAuthenticated ? 'حساب کاربری من' : 'ورود / عضویت'}
                </Link>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </motion.header>
    </>
  );
}
