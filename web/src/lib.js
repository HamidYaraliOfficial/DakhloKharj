// توابع کمکی گزارش/نمودار مشترک بین صفحه‌ها
import { S, dg, money, dateStr } from './ctx.js';
import * as J from './jalali.js';

export const RANGES = [{ v: 'week', l: 'هفته جاری' }, { v: 'month', l: 'ماه جاری' }, { v: '3m', l: 'سه ماه' }, { v: '6m', l: 'شش ماه' }, { v: 'year', l: 'سال جاری' }];

/** بازهٔ [from,to] یک گزینهٔ زمانی */
export function rangeOf(r, now) {
  const t = now || J.today(), cal = S.cal;
  if (r === 'week') { const s = J.startOfWeek(t); return [s, J.addDays(s, 6)]; }
  if (r === 'month') return J.monthRange(t, cal);
  if (r === '3m') return [J.monthRange(J.addMonths(t, -2, cal), cal)[0], J.monthRange(t, cal)[1]];
  if (r === '6m') return [J.monthRange(J.addMonths(t, -5, cal), cal)[0], J.monthRange(t, cal)[1]];
  return J.yearRange(t, cal);
}
/** بازهٔ قبلی هم‌طول */
export function prevRange(from, to) {
  const n = J.diffDays(to, from) + 1; return [J.addDays(from, -n), J.addDays(from, -1)];
}
const shortM = m => (m.length > 5 ? m.slice(0, 4) : m);

/** سطل‌های نمودار جریان مالی */
export function flowBuckets(r, accId, now) {
  const [from, to] = rangeOf(r, now), cal = S.cal, out = [];
  const mk = (f, t, label, title) => { const x = S.totals(f, t, accId); out.push({ label, a: x.income, b: x.expense, tip: title + ' — درآمد: ' + money(x.income) + ' | هزینه: ' + money(x.expense) }); };
  if (r === 'week') {
    for (let i = 0; i < 7; i++) { const d = J.addDays(from, i); mk(d, d, J.WD_SHORT[i], J.WEEKDAYS[i] + ' ' + dateStr(d)); }
  } else if (r === 'month') {
    let s = from, n = 1; while (s <= to) { const e = J.addDays(s, 6) > to ? to : J.addDays(s, 6); mk(s, e, dg(n), 'هفتهٔ ' + dg(n) + ' (' + dateStr(s) + ' تا ' + dateStr(e) + ')'); s = J.addDays(e, 1); n++; }
  } else {
    let s = from; const names = J.monthNames(cal);
    while (s <= to) { const [f, e] = J.monthRange(s, cal), p = J.parts(s, cal); mk(f, e, shortM(names[p.m - 1]), names[p.m - 1] + ' ' + dg(p.y)); s = J.addDays(e, 1); }
  }
  return out;
}
/** روند موجودی: مانده‌ی کل حساب‌ها در پایان هر روز/ماه (دقیق از تراکنش‌ها) */
export function balanceTrend(r, accId, now) {
  const t = now || J.today(); const [from0, to0] = rangeOf(r, t), cal = S.cal;
  const accs = S.d.accounts.filter(a => !a.archived && (!accId || a.id === accId));
  const ids = new Set(accs.map(a => a.id));
  const opening = accs.reduce((s, a) => s + a.opening, 0);
  const delta = (from, to) => { let b = 0; for (const x of S.d.txs) { if (x.date < from || x.date > to) continue; if (x.type === 'income' && ids.has(x.acc)) b += x.amount; else if (x.type === 'expense' && ids.has(x.acc)) b -= x.amount; else if (x.type === 'transfer') { if (ids.has(x.to)) b += x.amount; if (ids.has(x.acc)) b -= x.amount; } } return b; };
  const before = (d) => opening + delta('0000-01-01', J.addDays(d, -1));
  const pts = []; const to = to0 > t ? t : to0;
  const monthly = r !== 'week' && r !== 'month';
  if (!monthly) { let run = before(from0); for (let d = from0; d <= to; d = J.addDays(d, 1)) { run += delta(d, d); const p = J.parts(d, cal); pts.push({ label: dg(p.d), v: run, tip: dateStr(d) + ' — موجودی: ' + money(run) }); } }
  else { let s = from0; const names = J.monthNames(cal); while (s <= to) { const [f, e] = J.monthRange(s, cal); const v = opening + delta('0000-01-01', e > t ? t : e); const p = J.parts(s, cal); pts.push({ label: shortM(names[p.m - 1]), v, tip: names[p.m - 1] + ' ' + dg(p.y) + ' — موجودی پایان دوره: ' + money(v) }); s = J.addDays(e, 1); } }
  return pts;
}
export const catColor = id => { const c = S.cat(id); return c ? c.color : '#98A2B3'; };
export const catIcon = id => { const c = S.cat(id); return c ? c.icon : '•'; };
export function txVisual(t) {
  if (t.type === 'transfer') return { icon: '⇄', color: '#155EEF' };
  if (t.src === 'debt') return { icon: '🤝', color: '#667085' };
  if (t.src === 'inst') return { icon: '🧾', color: '#667085' };
  if (t.src === 'fee') return { icon: '🏦', color: '#667085' };
  return { icon: catIcon(t.cat), color: catColor(t.cat) };
}
export function txTitle(t) {
  if (t.title) return t.title;
  if (t.type === 'transfer') return 'انتقال بین حساب‌ها';
  return S.catName(t.cat);
}
