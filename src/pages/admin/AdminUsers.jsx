import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { adminUsersApi } from '@/api/adminUsersApi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const empty = { firstName: '', lastName: '', phone: '', email: '', password: '', role: 'ADMIN' };

export default function AdminUsers() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const { data, isLoading } = useQuery({ queryKey: ['admin-users'], queryFn: () => adminUsersApi.list() });
  const admins = data?.admins || [];
  const create = useMutation({ mutationFn: adminUsersApi.create, onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-users'] }); setOpen(false); setForm(empty); }, onError: e => setError(e.message) });
  const role = useMutation({ mutationFn: ({ id, role }) => adminUsersApi.updateRole(id, { role }), onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-users'] }), onError: e => alert(e.message) });
  const activation = useMutation({ mutationFn: ({ id, adminActive }) => adminUsersApi.updateActivation(id, { adminActive }), onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-users'] }), onError: e => alert(e.message) });

  const submit = (e) => { e.preventDefault(); setError(''); create.mutate(form); };

  return <div className="space-y-6"><div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between"><div><h2 className="font-heading text-3xl font-bold">مدیریت ادمین‌ها</h2><p className="text-muted-foreground">ساخت ادمین جدید، ارتقا به سوپر ادمین و کنترل دسترسی‌ها</p></div><Button onClick={() => setOpen(true)} className="gap-2 rounded-2xl"><Plus className="h-4 w-4" /> ادمین جدید</Button></div>
    <Card className="rounded-3xl shadow-lg"><CardContent className="p-6"><Table><TableHeader><TableRow><TableHead className="text-right">نام</TableHead><TableHead className="text-right">شماره</TableHead><TableHead className="text-right">نقش</TableHead><TableHead className="text-right">وضعیت</TableHead><TableHead className="text-right">عملیات</TableHead></TableRow></TableHeader><TableBody>{isLoading && <TableRow><TableCell colSpan={5}>در حال بارگذاری...</TableCell></TableRow>}{admins.map(a => <TableRow key={a.id}><TableCell>{a.name}</TableCell><TableCell dir="ltr">{a.phone}</TableCell><TableCell><Badge variant={a.role === 'SUPER_ADMIN' ? 'default' : 'secondary'}>{a.role === 'SUPER_ADMIN' ? 'سوپر ادمین' : 'ادمین'}</Badge></TableCell><TableCell>{a.admin_active ? 'فعال' : 'غیرفعال'}</TableCell><TableCell><div className="flex flex-wrap gap-2"><Button size="sm" variant="outline" onClick={() => role.mutate({ id: a.id, role: a.role === 'SUPER_ADMIN' ? 'ADMIN' : 'SUPER_ADMIN' })}>{a.role === 'SUPER_ADMIN' ? 'تبدیل به ادمین' : 'ارتقا به سوپر'}</Button><Button size="sm" variant="outline" onClick={() => activation.mutate({ id: a.id, adminActive: !a.admin_active })}>{a.admin_active ? 'غیرفعال' : 'فعال'}</Button></div></TableCell></TableRow>)}</TableBody></Table></CardContent></Card>
    <Dialog open={open} onOpenChange={(v) => !v && setOpen(false)}><DialogContent dir="rtl"><DialogHeader><DialogTitle>ساخت ادمین جدید</DialogTitle></DialogHeader><form onSubmit={submit} className="grid gap-4 md:grid-cols-2">{error && <div className="md:col-span-2 rounded-2xl bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}<div><Label>نام</Label><Input value={form.firstName} onChange={e => setForm({...form, firstName:e.target.value})} /></div><div><Label>نام خانوادگی</Label><Input value={form.lastName} onChange={e => setForm({...form, lastName:e.target.value})} /></div><div><Label>موبایل</Label><Input dir="ltr" value={form.phone} onChange={e => setForm({...form, phone:e.target.value})} /></div><div><Label>ایمیل</Label><Input dir="ltr" value={form.email} onChange={e => setForm({...form, email:e.target.value})} /></div><div><Label>رمز عبور اولیه</Label><Input type="password" value={form.password} onChange={e => setForm({...form, password:e.target.value})} /></div><div><Label>نقش</Label><select className="w-full rounded-md border bg-background px-3 py-2" value={form.role} onChange={e => setForm({...form, role:e.target.value})}><option value="ADMIN">ادمین</option><option value="SUPER_ADMIN">سوپر ادمین</option></select></div><div className="md:col-span-2 flex justify-end gap-2"><Button type="button" variant="outline" onClick={() => setOpen(false)}>انصراف</Button><Button disabled={create.isPending}>ساخت ادمین</Button></div></form></DialogContent></Dialog>
  </div>;
}
