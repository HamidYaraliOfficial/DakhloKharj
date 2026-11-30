import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as J from '../web/src/jalali.js';
import { Store } from '../web/src/store.js';
import { parseAmount, formatAmount, UNITS, toEnDigits } from '../web/src/money.js';

const mem = () => { const m = {}; return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = v; } }; };
const mk = () => { const s = new Store(mem()); s.ensureDefaultCategories(); return s; };

test('تبدیل شمسی با ۴۰۷ نمونهٔ مرجع (jdatetime)', () => {
  const ref = JSON.parse(fs.readFileSync(new URL('./jalali_ref.json', import.meta.url)));
  for (const [g, jy, jm, jd] of ref) {
    const j = J.toJ(g);
    assert.deepEqual([j.jy, j.jm, j.jd], [jy, jm, jd], g);
    assert.equal(J.fromJ(jy, jm, jd), g);
  }
});
test('طول ماه و کبیسه', () => {
  assert.equal(J.jMonthLen(1403, 12), 30); // کبیسه
  assert.equal(J.jMonthLen(1404, 12), 29);
  assert.equal(J.jMonthLen(1405, 6), 31);
  assert.equal(J.jMonthLen(1405, 7), 30);
});
test('روز هفته و اول هفته (شنبه)', () => {
  assert.equal(J.weekdayIdx('2026-11-21'), 0); // شنبه
  assert.equal(J.startOfWeek('2026-11-24'), '2026-11-21');
});
test('ارقام و مبلغ', () => {
  assert.equal(toEnDigits('۱۲٬۳۴۵'), '12,345');
  assert.equal(parseAmount('۱۲۳٬۴۵۶', UNITS.toman, 0), 1234560);
  assert.equal(parseAmount('1000', UNITS.rial, 0), 1000);
  assert.equal(parseAmount('12.5', UNITS.toman, 1), 125);
  assert.equal(parseAmount('0.1', UNITS.toman, 1), 1);
  assert.equal(parseAmount('abc', UNITS.toman, 0), null);
  assert.equal(parseAmount('-5', UNITS.toman, 0), null);
  assert.equal(parseAmount('99999999999999999999', UNITS.toman, 0), null); // Overflow
  assert.equal(formatAmount(1234560, UNITS.toman, { digits: 'en' }), '123,456');
  assert.equal(formatAmount(1234560, UNITS.rial, { digits: 'en' }), '1,234,560');
  assert.equal(formatAmount(-50, UNITS.rial, { digits: 'en' }), '−50');
});

test('درآمد/هزینه موجودی را تغییر می‌دهد؛ ویرایش و حذف اصلاح می‌کند', () => {
  const s = mk();
  const a = s.addAccount({ name: 'ملی', opening: 1000000 });
  const inc = s.addTx({ type: 'income', amount: 500000, acc: a.id, date: '2026-11-10' });
  const exp = s.addTx({ type: 'expense', amount: 200000, acc: a.id, date: '2026-11-11', cat: 'ce0' });
  assert.equal(s.balance(a.id), 1300000);
  s.updateTx(exp.id, { amount: 300000 });
  assert.equal(s.balance(a.id), 1200000);
  s.deleteTx(inc.id);
  assert.equal(s.balance(a.id), 700000);
});
test('اعتبارسنجی تراکنش', () => {
  const s = mk(); const a = s.addAccount({ name: 'x' });
  assert.throws(() => s.addTx({ type: 'expense', amount: 0, acc: a.id }));
  assert.throws(() => s.addTx({ type: 'expense', amount: -5, acc: a.id }));
  assert.throws(() => s.addTx({ type: 'expense', amount: 1.5, acc: a.id }));
  assert.throws(() => s.addTx({ type: 'expense', amount: 5, acc: null }));
  assert.throws(() => s.addTx({ type: 'expense', amount: 5, acc: a.id, date: '2026-13-40' }));
});
test('انتقال: درآمد/هزینه نیست، کارمزد جدا ثبت می‌شود', () => {
  const s = mk();
  const a = s.addAccount({ name: 'A', opening: 1000 }), b = s.addAccount({ name: 'B', opening: 0 });
  s.addTx({ type: 'transfer', amount: 400, acc: a.id, to: b.id, date: '2026-11-10', fee: 10 });
  assert.equal(s.balance(a.id), 590); assert.equal(s.balance(b.id), 400);
  assert.equal(s.totalBalance(), 990); // فقط کارمزد کم شده
  const t = s.totals('2026-11-01', '2026-11-30');
  assert.equal(t.income, 0); assert.equal(t.expense, 10); // فقط کارمزد
  assert.throws(() => s.addTx({ type: 'transfer', amount: 1, acc: a.id, to: a.id }));
  const tr = s.d.txs.find(x => x.type === 'transfer'); s.deleteTx(tr.id);
  assert.equal(s.balance(a.id), 1000); assert.equal(s.d.txs.length, 0); // کارمزد هم پاک شد
});
test('بدهی: پرداخت بخشی یک‌بار خروج پول؛ مانده و حذف', () => {
  const s = mk(); const a = s.addAccount({ name: 'A', opening: 1000 });
  const d = s.addDebt({ party: 'علی', total: 600, due: '2026-12-01' });
  s.payDebt(d.id, { amount: 200, acc: a.id, date: '2026-11-20' });
  assert.equal(s.balance(a.id), 800); assert.equal(s.debtRemaining(d), 400);
  assert.throws(() => s.payDebt(d.id, { amount: 500, acc: a.id }));
  assert.equal(s.totals('2026-11-01', '2026-11-30').expense, 0); // هزینهٔ عملیاتی نیست
  assert.equal(s.cashflow('2026-11-01', '2026-11-30').out, 200);
  s.deleteTx(d.payments[0].txId);
  assert.equal(d.payments.length, 0); assert.equal(s.balance(a.id), 1000);
  s.payDebt(d.id, { amount: 600, acc: a.id, date: '2026-11-20' });
  assert.equal(s.debtStatus(d, '2026-11-24'), 'settled');
});
test('طلب: دریافت یک‌بار ورود پول؛ وضعیت معوق', () => {
  const s = mk(); const a = s.addAccount({ name: 'A', opening: 0 });
  const c = s.addDebt({ kind: 'credit', party: 'رضا', total: 1000, due: '2026-11-01' });
  assert.equal(s.debtStatus(c, '2026-11-24'), 'overdue');
  s.payDebt(c.id, { amount: 300, acc: a.id });
  assert.equal(s.balance(a.id), 300); assert.equal(s.debtRemaining(c), 700);
  assert.throws(() => s.payDebt(c.id, { amount: 10, acc: null }));
});
test('اقساط: برنامه، پرداخت هماهنگ با تراکنش، پرداخت دوباره ممنوع', () => {
  const s = mk(); const a = s.addAccount({ name: 'A', opening: 10000 });
  const i = s.addInstallment({ name: 'لپ‌تاپ', count: 4, amount: 1000, first: '2026-11-20', acc: a.id });
  const sch = s.instSchedule(i, '2026-11-24');
  assert.equal(sch[0].status, 'overdue'); assert.equal(sch[1].due, J.addMonths('2026-11-20', 1, 'jalali'));
  s.payInstallment(i.id, 1, {});
  assert.equal(s.balance(a.id), 9000); assert.equal(s.instSchedule(i, '2026-11-24')[0].status, 'paid');
  assert.throws(() => s.payInstallment(i.id, 1, {}));
  s.deleteTx(i.paid[0].txId); assert.equal(i.paid.length, 0); assert.equal(s.balance(a.id), 10000);
});
test('بودجه: مصرف، سطح هشدار، عبور از سقف', () => {
  const s = mk(); const a = s.addAccount({ name: 'A', opening: 0 });
  const b = s.addBudget({ cat: 'ce0', amount: 1000, period: 'month', warn: 80 });
  s.addTx({ type: 'expense', amount: 700, acc: a.id, cat: 'ce0', date: '2026-11-22' });
  assert.equal(s.budgetStatus(b, '2026-11-24').level, 'ok');
  s.addTx({ type: 'expense', amount: 150, acc: a.id, cat: 'ce0', date: '2026-11-23' });
  assert.equal(s.budgetStatus(b, '2026-11-24').level, 'near');
  s.addTx({ type: 'expense', amount: 200, acc: a.id, cat: 'ce0', date: '2026-11-24' });
  const st = s.budgetStatus(b, '2026-11-24'); assert.equal(st.level, 'over'); assert.equal(st.left, -50);
  s.addTx({ type: 'expense', amount: 999, acc: a.id, cat: 'ce1', date: '2026-11-24' }); // دستهٔ دیگر
  assert.equal(s.budgetStatus(b, '2026-11-24').spent, 1050);
  s.addTx({ type: 'expense', amount: 5000, acc: a.id, cat: 'ce0', date: '2026-11-10' }); // آبان؛ خارج از بازه
  assert.equal(s.budgetStatus(b, '2026-11-24').spent, 1050);
  assert.throws(() => s.addBudget({ cat: 'ce0', amount: 5, period: 'month' })); // تکراری
});
test('هدف پس‌انداز: انتقال، نه درآمد', () => {
  const s = mk(); const a = s.addAccount({ name: 'A', opening: 1000 }), sv = s.addAccount({ name: 'S', type: 'saving' });
  const g = s.addGoal({ title: 'سفر', target: 5000 });
  s.contribute(g.id, { amount: 300, from: a.id, to: sv.id, date: '2026-11-10' });
  assert.equal(s.goalSaved(g), 300); assert.equal(s.balance(sv.id), 300); assert.equal(s.balance(a.id), 700);
  assert.equal(s.totals('2026-11-01', '2026-11-30').income, 0);
  assert.throws(() => s.contribute(g.id, { amount: 5, from: a.id }));
  s.deleteTx(g.contribs[0].txId); assert.equal(g.contribs.length, 0); assert.equal(s.balance(a.id), 1000);
});
test('تکرارشونده: بدون ثبت چندباره', () => {
  const s = mk(); const a = s.addAccount({ name: 'A', opening: 0 });
  s.addRecurring({ type: 'expense', title: 'اجاره', amount: 100, acc: a.id, period: 'monthly', start: '2026-08-15' });
  const n1 = s.runRecurring('2026-11-24'); assert.equal(n1, 4);
  const n2 = s.runRecurring('2026-11-24'); assert.equal(n2, 0);
  const n3 = s.runRecurring('2026-11-30'); assert.equal(n3, 0);
  assert.equal(s.d.txs.length, 4); assert.equal(s.balance(a.id), -400);
  s.runRecurring('2026-12-20'); assert.equal(s.d.txs.length, 5);
});
test('حذف حساب دارای تراکنش ممنوع؛ حساب خالی حذف می‌شود', () => {
  const s = mk(); const a = s.addAccount({ name: 'A' }), b = s.addAccount({ name: 'B' });
  s.addTx({ type: 'income', amount: 5, acc: a.id });
  assert.throws(() => s.deleteAccount(a.id)); s.deleteAccount(b.id); assert.equal(s.d.accounts.length, 1);
});
test('پشتیبان: صادرات/ورود و اعتبارسنجی', () => {
  const s = mk(); const a = s.addAccount({ name: 'A', opening: 10 }); s.addTx({ type: 'income', amount: 5, acc: a.id });
  const json = s.exportJSON();
  const s2 = mk(); s2.importJSON(json);
  assert.equal(s2.balance(a.id), 15);
  assert.throws(() => s2.importJSON('{"app":"X"}'));
  assert.throws(() => s2.importJSON('not json'));
  const bad = JSON.parse(json); bad.data.txs[0].amount = 'x';
  assert.throws(() => s2.importJSON(JSON.stringify(bad)));
  assert.ok(s.toCSV().includes('amount_rial'));
});
test('یادآوری‌ها و پیشنهاد دسته', () => {
  const s = mk(); const a = s.addAccount({ name: 'A', opening: 0 });
  s.addDebt({ party: 'احمد', total: 10, due: '2026-11-25' });
  s.addInstallment({ name: 'وام', count: 2, amount: 5, first: '2026-11-20', acc: a.id });
  const r = s.reminders('2026-11-24'); assert.ok(r.length >= 2);
  s.addTx({ type: 'expense', amount: 5, acc: a.id, title: 'نان', cat: 'ce0' });
  assert.equal(s.suggestCategory('نان', 'expense'), 'ce0');
});
