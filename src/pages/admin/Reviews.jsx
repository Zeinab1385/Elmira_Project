import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { MessageSquareReply, Star } from 'lucide-react';
import { adminReviewsApi } from '@/api/adminReviewsApi';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const statusLabel = { pending: 'در انتظار', published: 'منتشر شده', hidden: 'مخفی' };

export default function AdminReviews() {
  const qc = useQueryClient();
  const [selected, setSelected] = useState(null);
  const [reply, setReply] = useState('');
  const { data, isLoading } = useQuery({ queryKey: ['admin-reviews'], queryFn: () => adminReviewsApi.list() });
  const reviews = data?.reviews || [];
  const changeStatus = useMutation({ mutationFn: ({ id, status }) => adminReviewsApi.update(id, { status }), onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-reviews'] }) });
  const sendReply = useMutation({ mutationFn: () => adminReviewsApi.reply(selected.id, { body: reply }), onSuccess: () => { setReply(''); qc.invalidateQueries({ queryKey: ['admin-reviews'] }); setSelected(null); } });

  return <div className="space-y-6"><div><h2 className="font-heading text-3xl font-bold">نظرات مشتریان</h2><p className="text-muted-foreground">بررسی، انتشار و پاسخ حرفه‌ای به بازخورد مشتریان</p></div>
    <Card className="rounded-3xl shadow-lg"><CardContent className="p-6"><Table><TableHeader><TableRow><TableHead className="text-right">محصول</TableHead><TableHead className="text-right">مشتری</TableHead><TableHead className="text-right">امتیاز</TableHead><TableHead className="text-right">نظر</TableHead><TableHead className="text-right">وضعیت</TableHead><TableHead className="text-right">عملیات</TableHead></TableRow></TableHeader><TableBody>{isLoading && <TableRow><TableCell colSpan={6}>در حال بارگذاری...</TableCell></TableRow>}{reviews.map(r => <TableRow key={r.id}><TableCell>{r.product?.name}</TableCell><TableCell><b>{r.customer?.name}</b><p className="text-xs text-muted-foreground" dir="ltr">{r.customer?.phone}</p></TableCell><TableCell><span className="inline-flex items-center gap-1"><Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />{r.rating}</span></TableCell><TableCell><p className="max-w-xs truncate">{r.body}</p>{r.replies?.length > 0 && <p className="mt-1 text-xs text-primary">{r.replies.length} پاسخ ثبت شده</p>}</TableCell><TableCell><Badge variant={r.status === 'published' ? 'default' : 'secondary'}>{statusLabel[r.status]}</Badge></TableCell><TableCell><div className="flex flex-wrap gap-2"><Button size="sm" variant="outline" onClick={() => { setSelected(r); setReply(''); }}><MessageSquareReply className="h-4 w-4" /></Button><Button size="sm" variant="outline" onClick={() => changeStatus.mutate({ id: r.id, status: 'published' })}>انتشار</Button><Button size="sm" variant="outline" onClick={() => changeStatus.mutate({ id: r.id, status: 'hidden' })}>مخفی</Button></div></TableCell></TableRow>)}</TableBody></Table></CardContent></Card>
    <Dialog open={!!selected} onOpenChange={(v) => !v && setSelected(null)}><DialogContent dir="rtl" className="max-w-2xl"><DialogHeader><DialogTitle>جزئیات و پاسخ به نظر</DialogTitle></DialogHeader>{selected && <div className="space-y-4"><div className="rounded-2xl bg-muted/50 p-4"><p className="mb-2 font-bold">{selected.title || selected.product?.name}</p><p className="leading-7">{selected.body}</p></div><div className="space-y-3">{selected.replies?.map(item => <div key={item.id} className="rounded-2xl border p-3"><p className="text-xs text-muted-foreground">پاسخ {item.admin?.name}</p><p>{item.body}</p></div>)}</div><Textarea value={reply} onChange={e => setReply(e.target.value)} placeholder="پاسخ ادمین را بنویسید..." /><Button disabled={!reply.trim() || sendReply.isPending} onClick={() => sendReply.mutate()}>ثبت پاسخ</Button></div>}</DialogContent></Dialog>
  </div>;
}
