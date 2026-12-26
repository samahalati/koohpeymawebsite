<div dir="rtl">

# سامیت تریل

فروشگاه لوازم کوهنوردی با یک روز کوهنوردی سه‌بعدی در صفحهٔ اصلی.
بک‌اند جنگو (`backend`) و فرانت Nuxt با Vue (`frontend`).

## اجرا روی کامپیوتر خودت

**پیش‌نیاز:** پایتون ۳٫۱۲ یا بالاتر و Node.js نسخهٔ ۲۲ یا بالاتر. دو پنجرهٔ ترمینال لازم داری.

**ترمینال اول، بک‌اند:**

</div>

```bash
cd backend
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements-dev.txt
python manage.py migrate
python manage.py seed              # کالاها و نوشته‌های نمونه
python manage.py createsuperuser   # مدیر فروشگاه، برای ورود به پنل
python manage.py sample_orders     # اختیاری: سفارش‌های نمونه تا داشبورد خالی نباشد
python manage.py runserver
```

<div dir="rtl">

**ترمینال دوم، فرانت:**

</div>

```bash
cd frontend
npm install
npm run dev
```

<div dir="rtl">

حالا این‌ها باز می‌شوند:

- سایت: http://localhost:3000
- پنل مدیریت: http://localhost:3000/panel (با شمارهٔ همان مدیر وارد شو)
- پنل فنی جنگو: http://localhost:8000/admin
- مستندات API: http://localhost:8000/api/docs

## اجرا با Docker

</div>

```bash
cp .env.example .env               # بعد رمزهای داخلش را عوض کن
docker compose up --build
```

<div dir="rtl">

## تست‌ها

</div>

```bash
cd backend  && pytest && ruff check .
cd frontend && npm test && npm run typecheck && npm run lint
```

<div dir="rtl">

## ساختار

| مسیر | کار |
|---|---|
| `backend/apps/catalog` | کالا، دسته، نظر، فیلتر و جستجو |
| `backend/apps/orders` | قیمت سبد، سفارش، موجودی و پرداخت (`services.py`) |
| `backend/apps/orders/payments` | درگاه‌ها؛ هر درگاه یک کلاس `PaymentGateway` است |
| `backend/apps/accounts` | ورود با موبایل |
| `backend/apps/content` | وبلاگ، خبرنامه و تماس |
| `backend/apps/panel` | API پنل مدیریت: آمار، سفارش، کالا، عکس و سه‌بعدی |
| `frontend/app/services` | تنها راه حرف زدن با فروشگاه (`ShopGateway`): یکی برای جنگو و یکی برای دموی بدون سرور |
| `frontend/app/pages/panel` و `frontend/app/panel` | صفحه‌های پنل و آماده کردن عکس‌ها در مرورگر |
| `frontend/app/three` | صحنه‌های سه‌بعدی |
| `frontend/app/components/home` | بخش‌های صفحهٔ اصلی |
| `tools/photo-to-3d` | ساختن صحنهٔ سه‌بعدی از یک عکس |

مرورگر فقط با Nuxt حرف می‌زند و Nuxt درخواست‌های `/api` و `/media` را به جنگو می‌رساند؛ پس CORS لازم نیست و کوکی‌ها روی همان دامنه می‌مانند.

## پنل مدیریت

صفحهٔ اول `/panel` کارهای امروز را نشان می‌دهد: سفارش‌هایی که باید فرستاده شوند (قدیمی‌ترین اول)، کالاهای رو به اتمام و فروش کنار دورهٔ قبل. بقیهٔ بخش‌ها سفارش‌ها، کالاها، دسته‌ها و استوری، مشتری‌ها، پیام‌ها، نظرها و وبلاگ هستند. فقط کسی که `is_staff` است وارد می‌شود. برای همکاری که مدیر کل نیست، در پنل فنی جنگو مشخص کن کدام بخش‌ها را ببیند یا عوض کند.

- `python manage.py sample_orders --remove` سفارش‌ها و پیام‌های نمونه را پاک می‌کند. کد همه‌شان با `NEMUNE` شروع می‌شود.
- `python manage.py seed` به فروشگاهی که کالا دارد دست نمی‌زند. `seed --reset` کالاهای نمونه را از نو می‌سازد.

### عکس کالا

هر عکسی را که انتخاب کنی، مرورگر پیش از فرستادن آماده می‌کند: زمینهٔ سفید یا یکدست روشن پاک می‌شود و کالا وسط یک مربع، هم‌اندازهٔ بقیه، می‌نشیند. اگر زمینه باید بماند، کلید «زمینهٔ عکس بعدی پاک نشود» را روشن کن.

### سه‌بعدی کردن کالا

در صفحهٔ ویرایش کالا، بخش «نمای سه‌بعدی»، دو راه هست:

1. **با عکس:** کالا را روی صفحهٔ گردان جلوی زمینهٔ سفید بگذار، گوشی را ثابت کن و در یک دور کامل ۲۴ تا ۳۶ عکس بگیر (از ۱۲ تا ۷۲ پذیرفته می‌شود). همه را یک‌جا انتخاب کن. ترتیب از روی نام فایل‌هاست.
2. **با مدل:** با یک برنامهٔ اسکن سه‌بعدی گوشی از کالا اسکن بگیر، خروجی GLB را (تا ۴۰ مگابایت، بدون فشرده‌سازی Draco) همان‌جا بگذار و پیش‌نمایش را ببین.

## رنگ‌ها

همهٔ رنگ‌ها در `frontend/app/assets/css/tokens.css` هستند. همان چند خط را عوض کن تا کل سایت عوض شود. فقط دو جا آن فایل را نمی‌خوانند: `theme-color` در `frontend/nuxt.config.ts` و `frontend/public/icon.svg`.

## استوری‌ها

دایره‌های بالای صفحهٔ اصلی استوری هستند. عکس و نوشتهٔ هر کدام را از پنل مدیریت، داخل همان دسته، اضافه یا عوض کن (عکس ایستادهٔ ۹ در ۱۶). استوری «سه‌بعدی‌ها» و «تخفیف‌دارها» خودکار از کالاهای فروشگاه ساخته می‌شود. دسته‌ای که عکس استوری ندارد در این ردیف نمی‌آید.

## پیش از فروش واقعی

- **درگاه پرداخت:** الان آزمایشی است. یک کلاس مثل `sandbox.py` برای درگاه خودت بنویس و مسیرش را در `PAYMENT_GATEWAY` بگذار.
- **کالاها، قیمت‌ها و هزینهٔ ارسال** نمونه‌اند. از پنل مدیریت و `.env` عوضشان کن.
- **سفارش‌های پرداخت‌نشده:** دستور `python manage.py cancel_stale_orders` را هر چند دقیقه یک بار اجرا کن تا موجودی آن‌ها برگردد.
- **HTTPS:** در `.env` مقدار `DJANGO_HTTPS=true` و دامنهٔ خودت را بگذار.

## نسخهٔ نمایشی بدون سرور

</div>

```bash
cd backend  && python manage.py export_demo ../frontend/public
cd frontend && npm run build:demo  # خروجی: frontend/.output/public
```

<div dir="rtl">

## صحنهٔ سه‌بعدی از عکس خودت

`tools/photo-to-3d` عمق عکس را حساب می‌کند، آن را به چند لایه می‌بُرد و پشت لایه‌ها را پر می‌کند. دو فایل مدل را باید خودت بگیری: Depth Anything V2 (نسخهٔ ONNX) و LaMa (نسخهٔ TorchScript).

</div>

```bash
pip install -r requirements.txt
python photo_to_3d.py lake.jpg ../../frontend/public/journey/lake --cuts .02 .18 .70 \
  --depth-model depth_anything_v2.onnx --fill-model lama.pt
```

<div dir="rtl">

عددهای `--cuts` جای برش‌ها هستند؛ صفر دورترین نقطه و یک نزدیک‌ترین است. لایه‌های صحنهٔ کمپ بعد از این مرحله کمی دستی روتوش شده‌اند.

## اسکیل‌های طراحی برای Claude Code

`ui-ux-pro-max` داخل همین ریپو است و نصب نمی‌خواهد. فهرست و نسخهٔ دقیق بقیه در `skills-lock.json` است؛ فایل‌هایشان بیش از ۱۳۰ مگابایت است و در گیت نیستند. برای نصب:

</div>

```bash
npx skills install
```

<div dir="rtl">

## منابع

- عکس‌های کوه و طبیعت: Pexels
- مدل‌ها، عکس‌های چرخان گاری و عکس بیشتر کالاها: Amazon Berkeley Objects، مجوز CC BY 4.0. پس‌زمینه حذف و حجم کم شده است.
- کفش: © 2021 Shopify، مجوز CC BY 4.0
- قمقمه: Khronos، مجوز CC0

</div>
