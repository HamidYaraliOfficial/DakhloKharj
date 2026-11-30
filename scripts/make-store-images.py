"""ساخت تصاویر استوری 16:9 (1600x900) از خود اپ (شبیه‌سازی Chromium با داده‌ی نمونهٔ خیالی). اجرا: python3 scripts/make-store-images.py <outdir>"""
import sys, os, json, base64
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tests'))
from e2e_helpers import *
ROOTD = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOTD, 'build', 'store')
demo = open(os.path.join(ROOTD, 'build', 'demo-data.json'), encoding='utf-8').read()
FONT = base64.b64encode(open(os.path.join(ROOTD, 'web', 'fonts', 'Vazirmatn-Bold.woff2'), 'rb').read()).decode()
FONTR = base64.b64encode(open(os.path.join(ROOTD, 'web', 'fonts', 'Vazirmatn-Regular.woff2'), 'rb').read()).decode()
SCENES = [
 ('01_home', 'خانه', 'موجودی کل، درآمد و هزینه در یک نگاه', 'Your whole financial picture', 'Balance, income and spending at a glance'),
 ('02_add', 'add', 'ثبت تراکنش در چند ثانیه', 'Add a transaction in seconds', 'Smart categories, Jalali dates, recurring items'),
 ('03_tx', 'تراکنش‌ها', 'جست‌وجو، فیلتر و مرتب‌سازی', 'Search, filter and sort', 'Everything you spent, grouped by day'),
 ('04_budget', 'بودجه', 'بودجه‌بندی با هشدار پیش از عبور از سقف', 'Budgets that warn you early', 'Weekly, monthly, yearly or custom limits'),
 ('05_reports', 'گزارش‌ها', 'گزارش‌های تعاملی از داده‌های واقعی شما', 'Interactive reports', 'Charts built only from your own data'),
 ('06_debts', 'debts', 'بدهی و طلب با تاریخچهٔ پرداخت', 'Debts and receivables', 'Partial payments tracked against real accounts'),
 ('07_installments', 'insts', 'مدیریت اقساط و سررسیدها', 'Installments under control', 'Never miss a due date'),
 ('08_goals', 'goals', 'اهداف پس‌انداز با نمودار رشد', 'Savings goals', 'Watch your progress grow'),
 ('09_calendar_dark', 'cal', 'تقویم مالی شمسی و حالت تاریک', 'Jalali financial calendar, dark mode', 'Fully offline, private by design'),
]
def page_html(img, title, sub, lang, idx):
    rtl = lang == 'fa'
    side, other = ('right', 'left') if rtl else ('left', 'right')
    return f"""<!doctype html><html dir="ltr" style="overflow:hidden"><meta charset=utf-8><style>
@font-face{{font-family:V;font-weight:700;src:url(data:font/woff2;base64,{FONT})}}@font-face{{font-family:V;font-weight:400;src:url(data:font/woff2;base64,{FONTR})}}
*{{box-sizing:border-box}}html,body{{margin:0;width:1600px;height:900px;overflow:hidden}}
.stage{{position:relative;width:1600px;height:900px;overflow:hidden;font-family:V,sans-serif;background:linear-gradient(135deg,#155EEF 0%,#103B8C 60%,#0B2A66 100%);color:#fff}}
.c1{{position:absolute;width:700px;height:700px;border-radius:50%;background:rgba(255,255,255,.06);{other}:-220px;top:-260px}}.c2{{position:absolute;width:500px;height:500px;border-radius:50%;background:rgba(255,255,255,.05);{other}:120px;bottom:-250px}}
.txt{{position:absolute;top:0;bottom:0;{side}:110px;width:720px;display:flex;flex-direction:column;justify-content:center;direction:{'rtl' if rtl else 'ltr'};text-align:{'right' if rtl else 'left'}}}
h1{{font-size:{'64' if rtl else '58'}px;line-height:1.4;margin:0 0 22px;font-weight:700}}p{{font-size:30px;margin:0;opacity:.85;font-weight:400;line-height:1.6}}
.brand{{font-size:28px;opacity:.9;margin-bottom:34px;font-weight:700}}
.phone{{position:absolute;{other}:170px;top:50px;width:396px;height:800px;border-radius:56px;background:#0A0F1C;padding:14px;box-shadow:0 40px 90px rgba(0,0,0,.45)}}
.phone img{{width:100%;height:100%;border-radius:44px;object-fit:cover;object-position:top;display:block}}
</style><div class=stage><div class=c1></div><div class=c2></div>
<div class=txt><div class=brand>{'دخل‌وخرج' if rtl else 'DakhloKharj'}</div><h1>{title}</h1><p>{'کاملاً آفلاین • بدون ثبت‌نام • اطلاعات فقط روی گوشی شما' if rtl else sub}</p></div>
<div class=phone><img src="data:image/png;base64,{img}"></div></div></html>"""

def capture(p, dark, steps):
    d = json.loads(demo)
    if dark: d['settings']['theme'] = 'dark'
    b, ctx, page, st = start(p, 393, 851, ["localStorage.getItem('dk.data.v1')||localStorage.setItem('dk.data.v1'," + json.dumps(json.dumps(d)) + ")"])
    page.goto(ORIGIN + '/index.html'); page.wait_for_timeout(1000)
    steps(page); page.wait_for_timeout(500)
    png = page.screenshot(); b.close(); return base64.b64encode(png).decode()

with sync_playwright() as p:
    shots = {}
    T = lambda page, t: page.get_by_text(t, exact=True).first.click()
    def home(page): page.wait_for_timeout(300)
    def add(page):
        page.click('.fab'); page.wait_for_timeout(300); page.locator('.amount-in').fill('185000'); page.get_by_placeholder('عنوان').fill('ناهار با دوستان'); page.wait_for_timeout(500)
    def tx(page): T(page, 'تراکنش‌ها'); page.wait_for_timeout(400)
    def budget(page): T(page, 'بودجه'); page.wait_for_timeout(500)
    def reports(page): T(page, 'گزارش‌ها'); page.wait_for_timeout(300); page.evaluate("document.querySelector('.main').scrollTop=330"); page.wait_for_timeout(400)
    def more(name):
        def f(page): T(page, 'بیشتر'); page.wait_for_timeout(250); T(page, name); page.wait_for_timeout(500)
        return f
    def cal(page): T(page, 'بیشتر'); page.wait_for_timeout(250); T(page, 'تقویم مالی'); page.wait_for_timeout(500)
    fn = {'خانه': home, 'add': add, 'تراکنش‌ها': tx, 'بودجه': budget, 'گزارش‌ها': reports, 'debts': more('بدهی و طلب'), 'insts': more('اقساط'), 'goals': more('اهداف پس‌انداز'), 'cal': cal}
    for (name, key, fa_t, en_t, en_s) in SCENES:
        shots[name] = capture(p, name.endswith('dark'), fn[key])
    b = p.chromium.launch(); ctx = b.new_context(viewport={'width': 1600, 'height': 900}); pg = ctx.new_page()
    for lang in ('fa', 'en'):
        os.makedirs(os.path.join(OUT, lang), exist_ok=True)
        for i, (name, key, fa_t, en_t, en_s) in enumerate(SCENES):
            pg.set_content(page_html(shots[name], fa_t if lang == 'fa' else en_t, en_s, lang, i)); pg.wait_for_timeout(250)
            pg.screenshot(path=os.path.join(OUT, lang, f'{name}_{lang}.png'))
    b.close(); print('done', OUT)
