# دخل‌وخرج — DakhloKharj

**مدیریت مالی شخصی و خانوادگی، کاملاً آفلاین، برای اندروید**
*Premium offline personal-finance manager for Android (Persian / RTL first).*

> کنترل امروز، امنیت مالی فردا — *Take Control of Your Money*

**سازنده / Author:** حمید یارعلی — **Hamid Yarali**
**نام بسته / Package:** `com.hamidyarali.dakhlokharj` • **نسخه / Version:** 1.0.0 (versionCode 10000)
**اندروید / Requires:** Android 7.0+ (minSdk 24) • targetSdk 34 • **مجوزها / Permissions:** هیچ / none

---

## ✨ امکانات (نسخهٔ ۱٫۰٫۰)

| بخش | توضیح |
|---|---|
| **داشبورد** | موجودی کل، درآمد/هزینهٔ ماه و مقایسه با ماه قبل، نمودار جریان مالی (هفته/ماه/۳/۶ ماه/سال)، روند موجودی، نمودار دونات دسته‌ها، بودجه، یادآوری‌ها، مخفی‌کردن مبالغ |
| **تراکنش‌ها** | ثبت سریع درآمد/هزینه/انتقال، تاریخ شمسی، ساعت، برچسب، یادداشت، پیشنهاد دستهٔ هوشمند (محلی)، تراکنش تکرارشونده، جست‌وجو، فیلتر (تاریخ/مبلغ/حساب/دسته/نوع)، مرتب‌سازی، انتخاب چندتایی و حذف/تغییر دستهٔ گروهی، بازگردانی (Undo) |
| **حساب‌ها** | بانک، کارت، نقد، کیف پول، پس‌انداز، سرمایه‌گذاری، دلاری/ارزی، سفارشی؛ انتقال وجه (نه درآمد، نه هزینه) با کارمزد جداگانه؛ بایگانی و حذف کنترل‌شده |
| **بدهی و طلب** | پرداخت/دریافت بخشی با ثبت جریان واقعی پول روی حساب، مانده، وضعیت (در انتظار/معوق/تسویه)، تاریخچه، جست‌وجو و فیلتر |
| **اقساط** | برنامهٔ اقساط (ماهانه/هفتگی/سالانه)، پرداخت هماهنگ با تراکنش، وضعیت (نزدیک سررسید/امروز/معوق)، خلاصهٔ ماه |
| **بودجه** | هفتگی/ماهانه/سالانه/سفارشی، برای هر دسته، درصد هشدار قابل تنظیم، گزارش عبور از سقف |
| **اهداف پس‌انداز** | واریز، درصد پیشرفت، نمودار رشد؛ واریز بین دو حساب به‌صورت «انتقال» ثبت می‌شود |
| **گزارش‌ها** | هزینه، درآمد، جریان نقدی، بدهی/طلب؛ فیلتر بازه/حساب/دسته؛ نمودارهای تعاملی؛ هزینه‌های غیرمعمول (آماری) |
| **تقویم مالی** | تقویم شمسی با رویدادها و سررسیدها و خلاصهٔ هر روز |
| **حریم خصوصی** | بدون اینترنت و ثبت‌نام؛ قفل برنامه با PIN (هش SHA-256 با salt)؛ مخفی‌کردن از Recents (FLAG_SECURE)؛ پشتیبان رمزگذاری‌شده AES‑256‑GCM |
| **پشتیبان** | JSON، JSON رمزگذاری‌شده، CSV (باز شدن در Excel)، بازیابی با تأیید — با Storage Access Framework (بدون مجوز) |
| **تنظیمات** | روشن/تاریک/سیستم، تومان/ریال/واحد سفارشی، اعشار، ارقام فارسی/انگلیسی، تقویم شمسی/میلادی |

همهٔ مبالغ به‌صورت **عدد صحیح ریال** ذخیره می‌شوند (بدون خطای ممیز شناور)؛ تغییر واحد فقط نمایش را عوض می‌کند.

## 🏗 معماری

برنامه به‌صورت وب (HTML/CSS/JS خالص) نوشته شده و داخل یک پوستهٔ WebView اندروید (یک Activity) بسته‌بندی می‌شود. محتوا از `assets/www` و از آدرس مجازی `https://appassets.androidplatform.net/` سرو می‌شود (زمینهٔ امن HTTPS، بدون شبکه؛ هر درخواست خارجی مسدود است).

```
Source/
├─ web/                 # خود برنامه (ES modules → باندل با esbuild)
│  ├─ src/              # store.js (منطق مالی)، jalali.js، money.js، pages*.js، charts.js، ui.js، main.js
│  ├─ boot.js           # ES5: polyfillها + صفحهٔ وضعیت/خطای بارگذاری برای WebView قدیمی
│  ├─ css/app.css, fonts/ (Vazirmatn, OFL)
├─ android/             # پروژهٔ Android Studio/Gradle (پوستهٔ WebView: MainActivity.java)
├─ scripts/             # build-web.mjs, build-apk.mjs (بدون Gradle), make-keystore.mjs, ابزار تصاویر استوری
├─ tests/               # تست واحد Node + تست E2E (Playwright)
└─ .github/workflows/   # android.yml (GitHub Actions: APK + AAB)
```

**سازگاری WebView قدیمی:** باندل با `target=chrome61` (ES2018، با `es-check` تأیید می‌شود)، `boot.js` بدون هیچ ES6+ و بدون flex-gap/inset/aspect-ratio در CSS؛ حداقل هدف Chrome/WebView 64.

## 🚀 ساخت

### الف) ساخت سریع APK بدون Gradle (آفلاین)
پیش‌نیاز: Node 18+، JDK 11+، Android build-tools (`aapt`, `zipalign`, `apksigner`, `dx` یا `d8`) و `android.jar` سطح ۳۴.
```bash
npm ci
npm test                                   # تست واحد منطق مالی و تقویم
node scripts/make-keystore.mjs             # فقط یک‌بار: کلید ریلیز اختصاصی → ../Keystore/
ANDROID_HOME=/path/to/sdk node scripts/build-apk.mjs     # یا: ANDROID_JAR=/path/android.jar
# خروجی: dist/dakhlokharj-1.0.0-release.apk (+ .sha256 و CERTIFICATE.txt)
```
اسکریپت اگر امضا با کلید دیباگ باشد، v2 نباشد، مجوزی وجود داشته باشد یا `debuggable` باشد، **بیلد را شکست‌خورده** حساب می‌کند.

روی Ubuntu می‌توانید ابزارها را این‌طور نصب کنید: `sudo apt install openjdk-21-jdk-headless aapt apksigner zipalign dalvik-exchange` و `android.jar` را از SDK بگیرید.

### ب) Android Studio / Gradle (APK + AAB)
```bash
npm ci && npm run build:web
# سپس پوشهٔ android/ را در Android Studio باز کنید، یا:
gradle -p android :app:assembleRelease :app:bundleRelease     # Gradle 8.9 + AGP 8.7.3 + JDK 17
```
بدون کلید ریلیز، خروجی ریلیز ساخته نمی‌شود (fallback به debug وجود ندارد).

### ج) GitHub Actions
Secrets: `ANDROID_KEYSTORE_BASE64`، `ANDROID_KEYSTORE_PASSWORD`، `ANDROID_KEY_ALIAS`، `ANDROID_KEY_PASSWORD`.
```bash
base64 -w0 dakhlokharj-release.jks          # PowerShell: [Convert]::ToBase64String([IO.File]::ReadAllBytes("x.jks"))
```
اجرا: `workflow_dispatch` یا push تگ `v*`.

## 🧪 تست
```bash
npm test                                   # ۱۶ تست واحد (منطق مالی، تقویم شمسی با ۴۰۷ نمونهٔ مرجع، پشتیبان، …)
npm run build:web && npm run check:es      # باندل + بررسی ES2018
pip install playwright && playwright install chromium
python3 tests/e2e.py                       # جریان کامل برنامه در Chromium با شبیه‌سازی گوشی
python3 tests/e2e_extra.py                 # موتور قدیمی، صفحهٔ خطا، گوشی کوچک، تقویم میلادی
```

## 🔐 کلید امضا
- هر اپ باید کلید مخصوص خودش را داشته باشد؛ کلید دیباگ (`CN=Android Debug`) در کافه‌بازار پذیرفته نمی‌شود.
- **همان کلید** برای همهٔ آپدیت‌ها لازم است؛ گم‌شدنش یعنی دیگر نمی‌توانید آپدیت بدهید. چند نسخهٔ پشتیبان امن بگیرید.
- `*.jks` و `keystore.properties` در `.gitignore` هستند؛ هرگز آن‌ها را کامیت نکنید.

## ⚠️ محدودیت‌های نسخهٔ ۱٫۰٫۰ (صادقانه)
- روی **گوشی یا شبیه‌ساز واقعی اندروید اجرا نشده**؛ تست‌ها در Chromium (با آدرس مجازی و شبیه‌سازی گوشی) انجام شده‌اند. لطفاً پیش از انتشار روی یک گوشی واقعی نصب و آزمایش کنید.
- معماری نسخهٔ فعلی **WebView** است، نه Kotlin/Jetpack Compose/Room/Hilt.
- **اعلان سیستم‌عامل (Notification/WorkManager)** ندارد (نیازمند مجوز)؛ یادآوری‌ها داخل برنامه نمایش داده می‌شوند.
- **قفل بیومتریک** ندارد؛ فقط PIN چهار رقمی (بازیابی ندارد).
- **خروجی PDF/Excel(.xlsx)** و **پیوست تصویر رسید/تصویر هدف** ندارد؛ CSV برای Excel پشتیبانی می‌شود.
- AAB فقط از مسیر Gradle (workflow) ساخته می‌شود؛ در محیط ساخت این نسخه اجرا نشد.
- ذخیره‌سازی در `localStorage` (چند مگابایت)؛ برای حجم بسیار بالای داده (ده‌ها هزار تراکنش) مناسب نیست.
- کلید ریلیز در یک **محیط ابری** ساخته شد؛ اگر می‌خواهید فقط روی کامپیوتر خودتان ساخته شود، `make-keystore.mjs` را روی سیستم خودتان اجرا کنید و با آن APK را دوباره بسازید (قبل از اولین انتشار).

## 📄 مجوز
MIT © 2026 Hamid Yarali — فونت وزیرمتن تحت SIL OFL 1.1 (`web/fonts/OFL.txt`).
