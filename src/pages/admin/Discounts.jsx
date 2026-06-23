import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Search } from 'lucide-react';
import { adminDiscountsApi } from '@/api/adminDiscountsApi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const empty = { code: '', label: '', type: 'percent', value: '', account_type: '', active: true, starts_at: '', expires_at: '', max_redemptions: '', per_user_limit: '' };

export default function AdminDiscounts() {
  const qc = useQueryClient();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const { data, isLoading } = useQuery({ queryKey: ['admin-discounts'], queryFn: () => adminDiscountsApi.list() });
  const discounts = (data?.discounts || []).filter(d => `${d.code} ${d.label}`.toLowerCase().includes(q.toLowerCase()));
  const save = useMutation({ mutationFn: (payload) => editing ? adminDiscountsApi.update(editing.id, payload) : adminDiscountsApi.create(payload), onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-discounts'] }); close(); }, onError: e => setError(e.message) });
  const toggle = useMutation({ mutationFn: (d) => adminDiscountsApi.toggle(d.id, { active: !d.active }), onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-discounts'] }) });
  const close = () => { setOpen(false); setEditing(null); setForm(empty); setError(''); };
  const edit = (d) => { setOpen(true); setEditing(d); setForm({ ...d, starts_at: d.starts_at?.slice?.(0,10) || '', expires_at: d.expires_at?.slice?.(0,10) || '' }); };
  const submit = (e) => { e.preventDefault(); save.mutate({ ...form, value: Number(form.value), max_redemptions: form.max_redemptions || null, per_user_limit: form.per_user_limit || null }); };

  return <div className="space-y-6"><div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between"><div><h2 className="font-heading text-3xl font-bold">کدهای تخفیف</h2><p className="text-muted-foreground">ساخت و مدیریت کمپین‌های تخفیف</p></div><Button onClick={() => { setOpen(true); setForm(empty); }} className="gap-2 rounded-2xl"><Plus className="h-4 w-4" /> کد جدید</Button></div>
    <Card className="rounded-3xl shadow-lg"><CardHeader><div className="flex items-center gap-3"><Search className="h-4 w-4 text-muted-foreground" /><Input value={q} onChange={e => setQ(e.target.value)} placeholder="جستجوی کد یا عنوان..." /></div></CardHeader><CardContent><Table><TableHeader><TableRow><TableHead className="text-right">کد</TableHead><TableHead className="text-right">عنوان</TableHead><TableHead className="text-right">مقدار</TableHead><TableHead className="text-right">هدف</TableHead><TableHead className="text-right">وضعیت</TableHead><TableHead className="text-right">عملیات</TableHead></TableRow></TableHeader><TableBody>{isLoading && <TableRow><TableCell colSpan={6}>در حال بارگذاری...</TableCell></TableRow>}{discounts.map(d => <TableRow key={d.id}><TableCell dir="ltr" className="font-bold">{d.code}</TableCell><TableCell>{d.label}</TableCell><TableCell>{d.type === 'percent' ? `${d.value}%` : `${Number(d.value).toLocaleString('fa-IR')} تومان`}</TableCell><TableCell>{d.account_type || 'همه/عمومی'}</TableCell><TableCell><Badge variant={d.active ? 'default' : 'secondary'}>{d.active ? 'فعال' : 'خاموش'}</Badge></TableCell><TableCell><div className="flex gap-2"><Button size="sm" variant="outline" onClick={() => edit(d)}>ویرایش</Button><Button size="sm" variant="outline" onClick={() => toggle.mutate(d)}>{d.active ? 'خاموش' : 'فعال'}</Button></div></TableCell></TableRow>)}</TableBody></Table></CardContent></Card>
    <Dialog open={open} onOpenChange={(v) => !v && close()}><DialogContent dir="rtl"><DialogHeader><DialogTitle>{editing ? 'ویرایش تخفیف' : 'کد تخفیف جدید'}</DialogTitle></DialogHeader><form onSubmit={submit} className="grid gap-4 md:grid-cols-2">{error && <div className="md:col-span-2 rounded-2xl bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}<div><Label>کد</Label><Input dir="ltr" value={form.code || ''} onChange={e => setForm({...form, code:e.target.value})} /></div><div><Label>عنوان</Label><Input value={form.label || ''} onChange={e => setForm({...form, label:e.target.value})} /></div><div><Label>نوع</Label><select className="w-full rounded-md border bg-background px-3 py-2" value={form.type} onChange={e => setForm({...form, type:e.target.value})}><option value="percent">درصدی</option><option value="fixed">مبلغ ثابت</option></select></div><div><Label>مقدار</Label><Input type="number" value={form.value || ''} onChange={e => setForm({...form, value:e.target.value})} /></div><div><Label>نوع حساب</Label><select className="w-full rounded-md border bg-background px-3 py-2" value={form.account_type || ''} onChange={e => setForm({...form, account_type:e.target.value})}><option value="">همه</option><option value="regular">مشتری عادی</option><option value="wholesale">عمده</option></select></div><div><Label>حد هر کاربر</Label><Input type="number" value={form.per_user_limit || ''} onChange={e => setForm({...form, per_user_limit:e.target.value})} /></div><div><Label>شروع</Label><Input type="date" value={form.starts_at || ''} onChange={e => setForm({...form, starts_at:e.target.value})} /></div><div><Label>پایان</Label><Input type="date" value={form.expires_at || ''} onChange={e => setForm({...form, expires_at:e.target.value})} /></div><label className="flex items-center gap-2"><input type="checkbox" checked={!!form.active} onChange={e => setForm({...form, active:e.target.checked})} /> فعال</label><div className="md:col-span-2 flex justify-end gap-2"><Button type="button" variant="outline" onClick={close}>انصراف</Button><Button disabled={save.isPending}>ذخیره</Button></div></form></DialogContent></Dialog></div>;
}
