const STORAGE_KEYS = {
  currentUser: 'cake_elmira_current_user',
  users: 'cake_elmira_users',
  pendingOtp: 'cake_elmira_pending_otp',
  orders: 'cake_elmira_orders',
};

const isBrowser = typeof window !== 'undefined';

const readJson = (key, fallback) => {
  if (!isBrowser) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const writeJson = (key, value) => {
  if (!isBrowser) return;
  window.localStorage.setItem(key, JSON.stringify(value));
};

const readSessionJson = (key, fallback) => {
  if (!isBrowser) return fallback;
  try {
    const raw = window.sessionStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const writeSessionJson = (key, value) => {
  if (!isBrowser) return;
  window.sessionStorage.setItem(key, JSON.stringify(value));
};

export const normalizeIranPhone = (phone = '') => {
  const digits = String(phone).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g, '');
  if (digits.startsWith('98') && digits.length === 12) return `0${digits.slice(2)}`;
  if (digits.startsWith('9') && digits.length === 10) return `0${digits}`;
  return digits;
};

export const isValidIranMobile = (phone) => /^09\d{9}$/.test(normalizeIranPhone(phone));

export const getUsers = () => readJson(STORAGE_KEYS.users, []);

export const saveUsers = (users) => writeJson(STORAGE_KEYS.users, users);

export const findUserByPhone = (phone) => {
  const normalized = normalizeIranPhone(phone);
  return getUsers().find(user => user.phone === normalized) || null;
};

export const saveUser = (user) => {
  const users = getUsers();
  const index = users.findIndex(item => item.id === user.id || item.phone === user.phone);
  if (index >= 0) {
    users[index] = user;
  } else {
    users.push(user);
  }
  saveUsers(users);
  return user;
};

export const getCurrentUser = () => readJson(STORAGE_KEYS.currentUser, null);

export const setCurrentUser = (user) => writeJson(STORAGE_KEYS.currentUser, user);

export const clearCurrentUser = () => {
  if (!isBrowser) return;
  window.localStorage.removeItem(STORAGE_KEYS.currentUser);
};

export const createPendingOtp = (phone, purpose = 'register', userData = null) => {
  const normalized = normalizeIranPhone(phone);
  const code = '123456';
  const pending = {
    phone: normalized,
    code,
    purpose,
    userData,
    attempts: 0,
    expiresAt: Date.now() + 2 * 60 * 1000,
  };
  writeSessionJson(STORAGE_KEYS.pendingOtp, pending);
  return pending;
};

export const getPendingOtp = () => readSessionJson(STORAGE_KEYS.pendingOtp, null);

export const clearPendingOtp = () => {
  if (!isBrowser) return;
  window.sessionStorage.removeItem(STORAGE_KEYS.pendingOtp);
};

export const verifyPendingOtp = ({ phone, otpCode }) => {
  const pending = getPendingOtp();
  const normalized = normalizeIranPhone(phone);

  if (!pending || pending.phone !== normalized) {
    return { ok: false, message: 'کد تأیید معتبر نیست. لطفاً دوباره درخواست کد بدهید.' };
  }

  if (Date.now() > pending.expiresAt) {
    clearPendingOtp();
    return { ok: false, message: 'کد تأیید منقضی شده است. لطفاً کد جدید دریافت کنید.' };
  }

  if (pending.attempts >= 5) {
    clearPendingOtp();
    return { ok: false, message: 'تعداد تلاش‌ها بیش از حد مجاز است. لطفاً کد جدید دریافت کنید.' };
  }

  if (String(otpCode) !== pending.code) {
    pending.attempts += 1;
    writeSessionJson(STORAGE_KEYS.pendingOtp, pending);
    return { ok: false, message: 'کد وارد شده اشتباه است.' };
  }

  return { ok: true, pending };
};

const createDiscount = (code, label, type, value, accountType = 'regular') => ({
  code,
  label,
  type,
  value,
  accountType,
  expiresAt: null,
});

export const getDefaultDiscounts = (accountType) => {
  if (accountType === 'wholesale') {
    return [createDiscount('OMDE15', '۱۵٪ تخفیف ویژه خریداران عمده و فروشگاهی', 'percent', 15, 'wholesale')];
  }
  return [createDiscount('ELMIRA10', '۱۰٪ تخفیف خوش‌آمدگویی', 'percent', 10, 'regular')];
};

export const getDiscountByCode = (code, user) => {
  const normalized = String(code || '').trim().toUpperCase();
  if (!normalized) return null;

  const globalCodes = [
    createDiscount('ELMIRA10', '۱۰٪ تخفیف خوش‌آمدگویی', 'percent', 10, 'regular'),
    createDiscount('OMDE15', '۱۵٪ تخفیف ویژه عمده', 'percent', 15, 'wholesale'),
    createDiscount('CAKE50', '۵۰ هزار تومان تخفیف خرید', 'fixed', 50000, 'regular'),
  ];

  const personalCodes = user?.specialDiscounts || [];
  const discount = [...personalCodes, ...globalCodes].find(item => item.code.toUpperCase() === normalized);
  if (!discount) return null;
  if (discount.accountType === 'wholesale' && user?.accountType !== 'wholesale') return null;
  return discount;
};

export const calculateDiscountAmount = (subtotal, discount) => {
  if (!discount || subtotal <= 0) return 0;
  if (discount.type === 'percent') return Math.round((subtotal * discount.value) / 100);
  if (discount.type === 'fixed') return Math.min(subtotal, discount.value);
  return 0;
};

export const getOrders = () => readJson(STORAGE_KEYS.orders, []);

export const saveLocalOrder = (order) => {
  const orders = getOrders();
  orders.unshift(order);
  writeJson(STORAGE_KEYS.orders, orders);
  return order;
};

export const getOrdersForUser = (userId) => getOrders().filter(order => order.userId === userId);

export const createLocalId = (prefix) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export const formatPersianDate = (date) => {
  if (!date) return '—';
  return new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(date));
};
