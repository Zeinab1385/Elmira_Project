import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, Star, Eye, EyeOff, Upload, CheckCircle2, X } from 'lucide-react';
import { adminProductsApi } from '@/api/adminProductsApi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const emptyProduct = { slug: '', name: '', category: 'cakes', price: '', stock_quantity: 0, min_order_quantity: 1, units_per_box: '', weight_label: '', short_description: '', description: '', image_url: '', gallery_urls: [], ingredients: [], is_featured: false, is_available: true, uploaded_images: [], main_image_index: 0 };
const categories = [['cakes', 'کیک‌ها'], ['biscuits', 'بیسکوییت‌ها'], ['sweets', 'شیرینی‌ها']];

export default function AdminProducts() {
  const queryClient = useQueryClient();
  const [q, setQ] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyProduct);
  const [error, setError] = useState('');
  const { data, isLoading } = useQuery({ queryKey: ['admin-products'], queryFn: () => adminProductsApi.list() });
  const products = data?.products || [];
  const filtered = useMemo(() => products.filter(p => `${p.name} ${p.slug}`.toLowerCase().includes(q.toLowerCase())), [products, q]);

  const save = useMutation({
    mutationFn: (payload) => editing ? adminProductsApi.update(editing.id, payload) : adminProductsApi.create(payload),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin-products'] }); closeDialog(); },
    onError: (err) => setError(err.message),
  });
  const status = useMutation({ mutationFn: ({ id, data }) => adminProductsApi.updateStatus(id, data), onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-products'] }) });

  const openCreate = () => { setDialogOpen(true); setEditing(null); setForm(emptyProduct); setError(''); };
  const openEdit = (product) => { setDialogOpen(true); setEditing(product); setForm(product); setError(''); };
  const closeDialog = () => { setDialogOpen(false); setEditing(null); setForm(emptyProduct); setError(''); };
  const set = (key, value) => setForm(prev => ({ ...prev, [key]: value }));
  const imageItems = form.uploaded_images?.length
    ? form.uploaded_images
    : (Array.isArray(form.gallery_urls) ? form.gallery_urls : []).map((url) => ({ preview: url, existing: true }));
  const handleImageFiles = async (files) => {
    const selected = Array.from(files || []).slice(0, 4);
    if (!selected.length) return;
    const images = await Promise.all(selected.map(file => new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve({ name: file.name, type: file.type, data: reader.result, preview: reader.result });
      reader.onerror = reject;
      reader.readAsDataURL(file);
    })));
    setForm(prev => ({ ...prev, uploaded_images: images, main_image_index: 0 }));
  };
  const removeImage = (index) => setForm(prev => {
    const images = [...(prev.uploaded_images || [])];
    images.splice(index, 1);
    return { ...prev, uploaded_images: images, main_image_index: Math.min(prev.main_image_index || 0, Math.max(images.length - 1, 0)) };
  });
  const submit = (e) => {
    e.preventDefault();
    const gallery = form.uploaded_images?.length ? [] : (Array.isArray(form.gallery_urls) ? form.gallery_urls : String(form.gallery_urls || '').split('\n').filter(Boolean));
    const imageUrl = form.uploaded_images?.length ? form.image_url : (gallery[form.main_image_index || 0] || form.image_url || '');
    save.mutate({ ...form, image_url: imageUrl, gallery_urls: gallery, ingredients: Array.isArray(form.ingredients) ? form.ingredients : String(form.ingredients || '').split('\n').filter(Boolean), price: Number(form.price), stock_quantity: Number(form.stock_quantity || 0), min_order_quantity: Number(form.min_order_quantity || 1) });
  };

  return <div className="space-y-6">
    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div><h2 className="font-heading text-3xl font-bold">مدیریت محصولات</h2><p className="text-muted-foreground">افزودن، ویرایش و کنترل نمایش محصولات فروشگاه</p></div>
      <Button onClick={openCreate} className="gap-2 rounded-2xl"><Plus className="h-4 w-4" /> محصول جدید</Button>
    </div>
    <Card className="rounded-3xl shadow-lg"><CardHeader><div className="flex items-center gap-3"><Search className="h-4 w-4 text-muted-foreground" /><Input value={q} onChange={e => setQ(e.target.value)} placeholder="جستجو در نام یا اسلاگ..." /></div></CardHeader><CardContent>
      <Table><TableHeader><TableRow><TableHead className="text-right">محصول</TableHead><TableHead className="text-right">دسته</TableHead><TableHead className="text-right">قیمت</TableHead><TableHead className="text-right">موجودی</TableHead><TableHead className="text-right">وضعیت</TableHead><TableHead className="text-right">عملیات</TableHead></TableRow></TableHeader><TableBody>
        {isLoading && <TableRow><TableCell colSpan={5}>در حال بارگذاری...</TableCell></TableRow>}
        {filtered.map(product => <TableRow key={product.id}>
          <TableCell><div className="flex items-center gap-3"><img src={product.image_url || '/placeholder.svg'} className="h-12 w-12 rounded-2xl object-cover" /><div><b>{product.name}</b><p className="text-xs text-muted-foreground" dir="ltr">{product.slug}</p></div></div></TableCell>
          <TableCell>{categories.find(c => c[0] === product.category)?.[1] || product.category}</TableCell>
          <TableCell>{Number(product.price).toLocaleString('fa-IR')} تومان</TableCell>
          <TableCell><Badge variant={Number(product.stock_quantity || 0) > 0 ? 'outline' : 'destructive'}>{Number(product.stock_quantity || 0).toLocaleString('fa-IR')} عدد</Badge></TableCell>
          <TableCell><div className="flex gap-2"><Badge variant={product.is_available && Number(product.stock_quantity || 0) > 0 ? 'default' : 'secondary'}>{product.is_available && Number(product.stock_quantity || 0) > 0 ? 'موجود' : 'ناموجود'}</Badge>{product.is_featured && <Badge variant="outline">پرفروش</Badge>}</div></TableCell>
          <TableCell><div className="flex flex-wrap gap-2"><Button size="sm" variant="outline" onClick={() => openEdit(product)}>ویرایش</Button><Button size="sm" variant="outline" onClick={() => status.mutate({ id: product.id, data: { is_available: !product.is_available } })}>{product.is_available ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</Button><Button size="sm" variant="outline" onClick={() => status.mutate({ id: product.id, data: { is_featured: !product.is_featured } })}><Star className="h-4 w-4" /></Button></div></TableCell>
        </TableRow>)}
      </TableBody></Table>
    </CardContent></Card>

    <Dialog open={dialogOpen} onOpenChange={(open) => !open && closeDialog()}><DialogContent className="max-h-[90vh] max-w-3xl overflow-auto" dir="rtl"><DialogHeader><DialogTitle>{editing ? 'ویرایش محصول' : 'محصول جدید'}</DialogTitle></DialogHeader>
      <form onSubmit={submit} className="grid gap-4 md:grid-cols-2">
        {error && <div className="md:col-span-2 rounded-2xl bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}
        <div><Label>نام</Label><Input value={form.name || ''} onChange={e => set('name', e.target.value)} /></div>
        <div><Label>اسلاگ</Label><Input dir="ltr" value={form.slug || ''} onChange={e => set('slug', e.target.value)} /></div>
        <div><Label>دسته</Label><select className="w-full rounded-md border bg-background px-3 py-2" value={form.category || 'cakes'} onChange={e => set('category', e.target.value)}>{categories.map(c => <option key={c[0]} value={c[0]}>{c[1]}</option>)}</select></div>
        <div><Label>قیمت</Label><Input type="number" value={form.price || ''} onChange={e => set('price', e.target.value)} /></div>
        <div><Label>موجودی انبار</Label><Input type="number" min="0" value={form.stock_quantity ?? 0} onChange={e => set('stock_quantity', e.target.value)} /></div>
        <div><Label>حداقل تعداد سفارش</Label><Input type="number" min="1" value={form.min_order_quantity ?? 1} onChange={e => set('min_order_quantity', e.target.value)} /></div>
        <div><Label>تعداد در کارتون / بسته</Label><Input value={form.units_per_box || ''} onChange={e => set('units_per_box', e.target.value)} placeholder="مثلاً ۲۴ عدد در کارتون" /></div>
        <div><Label>وزن محصول</Label><Input value={form.weight_label || ''} onChange={e => set('weight_label', e.target.value)} placeholder="مثلاً ۴۵ گرم برای هر عدد" /></div>
        <div className="md:col-span-2"><Label>توضیح کوتاه</Label><Input value={form.short_description || ''} onChange={e => set('short_description', e.target.value)} /></div>
        <div className="md:col-span-2"><Label>توضیحات</Label><Textarea value={form.description || ''} onChange={e => set('description', e.target.value)} /></div>
        <div className="md:col-span-2 space-y-3 rounded-3xl border bg-muted/30 p-4">
          <div>
            <Label>تصاویر محصول</Label>
            <p className="mt-1 text-xs text-muted-foreground">حداکثر ۴ تصویر انتخاب کن. یکی از تصویرها را به عنوان تصویر اصلی بزن.</p>
          </div>
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-3xl border border-dashed bg-background p-6 text-center transition hover:border-primary hover:bg-primary/5">
            <Upload className="mb-2 h-8 w-8 text-primary" />
            <span className="font-medium">انتخاب عکس از گوشی یا کامپیوتر</span>
            <span className="mt-1 text-xs text-muted-foreground">JPG، PNG، WEBP — حداکثر ۴ عکس</span>
            <input type="file" accept="image/*" multiple className="hidden" onChange={e => handleImageFiles(e.target.files)} />
          </label>
          {imageItems.length > 0 && <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
            {imageItems.slice(0, 4).map((image, index) => {
              const isMain = (form.main_image_index || 0) === index || (!form.uploaded_images?.length && (image.preview === form.image_url));
              return <div key={`${image.preview}-${index}`} className={`relative overflow-hidden rounded-2xl border bg-background p-2 ${isMain ? 'border-primary ring-2 ring-primary/30' : ''}`}>
                <img src={image.preview} className="h-28 w-full rounded-xl object-cover" />
                <div className="mt-2 flex items-center justify-between gap-2">
                  <Button type="button" size="sm" variant={isMain ? 'default' : 'outline'} onClick={() => { set('main_image_index', index); if (!form.uploaded_images?.length) set('image_url', image.preview); }} className="h-8 flex-1 text-xs">
                    {isMain ? <CheckCircle2 className="ml-1 h-3 w-3" /> : null}
                    اصلی
                  </Button>
                  {form.uploaded_images?.length > 0 && <Button type="button" size="sm" variant="outline" onClick={() => removeImage(index)} className="h-8 w-8 p-0"><X className="h-3 w-3" /></Button>}
                </div>
              </div>;
            })}
          </div>}
        </div>
        <div><Label>مواد تشکیل‌دهنده، هر خط یک مورد</Label><Textarea value={Array.isArray(form.ingredients) ? form.ingredients.join('\n') : form.ingredients || ''} onChange={e => set('ingredients', e.target.value)} /></div>
        <div><Label>مناسب برای</Label><Input value={form.serves || ''} onChange={e => set('serves', e.target.value)} /></div>
        <div><Label>زمان آماده‌سازی</Label><Input value={form.preparation_time || ''} onChange={e => set('preparation_time', e.target.value)} /></div>
        <label className="flex items-center gap-2"><input type="checkbox" checked={!!form.is_available} onChange={e => set('is_available', e.target.checked)} /> فعال</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={!!form.is_featured} onChange={e => set('is_featured', e.target.checked)} /> پرفروش</label>
        <div className="md:col-span-2 flex justify-end gap-2"><Button type="button" variant="outline" onClick={closeDialog}>انصراف</Button><Button disabled={save.isPending}>{save.isPending ? 'در حال ذخیره...' : 'ذخیره'}</Button></div>
      </form>
    </DialogContent></Dialog>
  </div>;
}
