import { S, dg, dateStr, dayName } from './ctx.js';
import { h, icon, clear, sheets, closeTopSheet, toast } from './ui.js';
import * as J from './jalali.js';
import { homePage, txPage, openAddTx } from './pages1.js';
import { budgetPage, reportsPage } from './pages2.js';
import { openReminders } from './pages3.js';
import { morePage, openSettings, showOnboarding, showLock, isLocked } from './pages4.js';

if (window.__bootStage) window.__bootStage('main.js');
const TABS = { home: 'خانه', tx: 'تراکنش‌ها', budget: 'بودجه', reports: 'گزارش‌ها', more: 'بیشتر' };
let tab = 'home', mainEl, topEl, navEl, fabEl, booted = false;
const app = document.getElementById('app');

function resolveTheme() { const t = S.s.theme; if (t === 'dark' || t === 'light') return t; return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'; }
export function applyAll() {
  const th = resolveTheme(); document.documentElement.setAttribute('data-theme', th);
  const bg = th === 'dark' ? '#111827' : '#FFFFFF';
  try { if (window.AndroidBridge) { window.AndroidBridge.setBars(bg, th !== 'dark'); window.AndroidBridge.setSecure(!!S.s.secure); } } catch (e) { /* ignore */ }
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.setAttribute('content', bg);
  if (booted) refresh();
}
const nav = { go(n) { if (n === 'reminders') openReminders(); }, tab: t => switchTab(t), applyAll };

function build() {
  clear(app);
  topEl = h('div', { class: 'top' }); mainEl = h('div', { class: 'main' });
  const mk = (id, ic) => h('button', { 'data-tab': id, onclick: () => switchTab(id) }, icon(ic), h('span', null, TABS[id]));
  navEl = h('div', { class: 'nav' }, mk('home', 'home'), mk('tx', 'list'), h('div', { class: 'gap' }), mk('budget', 'pie'), mk('reports', 'chart'), mk('more', 'more'));
  fabEl = h('button', { class: 'fab', 'aria-label': 'افزودن تراکنش', onclick: () => openAddTx({}) }, icon('plus'));
  app.appendChild(topEl); app.appendChild(mainEl); app.appendChild(navEl); app.appendChild(fabEl);
}
function header() {
  clear(topEl);
  if (tab === 'home') {
    const n = S.reminders().length;
    topEl.appendChild(h('div', null, h('h1', null, 'سلام' + (S.s.name ? ' ' + S.s.name : '') + ' 👋'), h('div', { class: 'small muted' }, dayName(J.today()) + ' ' + dateStr(J.today()))));
    topEl.appendChild(h('div', { class: 'hstack', style: '--g:8px' },
      h('button', { class: 'icon-btn', style: { position: 'relative' }, 'aria-label': 'یادآوری‌ها', onclick: openReminders }, icon('bell'), n ? h('span', { style: { position: 'absolute', top: '-4px', left: '-4px', background: 'var(--bad)', color: '#fff', borderRadius: '99px', fontSize: '10px', minWidth: '17px', height: '17px', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 4px' } }, dg(n)) : null),
      h('button', { class: 'icon-btn', 'aria-label': 'تنظیمات', onclick: () => openSettings(applyAll) }, icon('gear'))));
  } else topEl.appendChild(h('h1', null, TABS[tab]));
}
function refresh() {
  if (!mainEl) return;
  const st = mainEl.scrollTop;
  header();
  navEl.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.getAttribute('data-tab') === tab));
  const page = tab === 'home' ? homePage(nav) : tab === 'tx' ? txPage(nav) : tab === 'budget' ? budgetPage() : tab === 'reports' ? reportsPage() : morePage(nav);
  clear(mainEl); mainEl.appendChild(page); mainEl.scrollTop = st;
}
function switchTab(t) { tab = t; if (mainEl) mainEl.scrollTop = 0; refresh(); }

// دکمهٔ Back اندروید: 'exit' | 'game' | 'menu' | 'busy'
window.__ic = {
  back() {
    if (!booted || isLocked()) return 'busy';
    if (closeTopSheet()) return 'game';
    if (tab !== 'home') { switchTab('home'); return 'menu'; }
    return 'exit';
  },
  saved(ok) { toast(ok ? 'فایل ذخیره شد' : 'ذخیرهٔ فایل ناموفق بود'); }
};

function onHide() { S.save(); if (S.s.lock.on && !isLocked()) { showLock(); } }
window.addEventListener('pagehide', onHide);
document.addEventListener('visibilitychange', () => { if (document.hidden || document.visibilityState === 'hidden') onHide(); else { S.runRecurring(); refresh(); } });
if (window.matchMedia) { try { window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (S.s.theme === 'system') applyAll(); }); } catch (e) { /* قدیمی */ } }

function start() {
  if (window.__bootStage) window.__bootStage('render');
  build(); booted = true; S.runRecurring(); applyAll(); refresh();
  S.onChange(() => { refresh(); });
  if (window.__bootDone) window.__bootDone();
  if (!S.s.onboarded) showOnboarding(() => { applyAll(); refresh(); });
  else if (S.s.lock.on) showLock();
  if (!window.localStorage) toast('ذخیره‌سازی محلی در دسترس نیست؛ اطلاعات پس از بستن برنامه حفظ نمی‌شود.');
}
try { start(); } catch (e) { if (window.__bootStage) window.__bootStage('start-failed'); throw e; }
