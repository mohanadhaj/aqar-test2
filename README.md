# 🏠 عقارات الجوف — API v2.0

## نظام متكامل لبيع وتأجير العقارات في منطقة الجوف

---

## ⚡ التشغيل السريع

```bash
# 1. استنسخ المشروع
git clone https://github.com/YOUR_USERNAME/jouf-aqar-api.git
cd jouf-aqar-api

# 2. ثبّت المكتبات
npm install

# 3. عدّل الإعدادات
cp .env.example .env
nano .env  # عدّل MONGO_URI والمفاتيح

# 4. عبّئ البيانات
npm run seed

# 5. شغّل!
npm run dev
```

**السيرفر:** `http://localhost:5000/api`

---

## 🔒 الحماية

| الطبقة | التقنية | الوصف |
|--------|---------|-------|
| JWT مزدوج | مفتاح منفصل للمستخدمين وللإدارة | التوكن لا يعمل على القسم الآخر |
| Rate Limiting | 100 طلب/15 دقيقة عام، 5/15 دقيقة للدخول | حماية من brute force |
| Account Lock | قفل 30 دقيقة بعد 5 محاولات فاشلة | حماية كلمة المرور |
| Helmet | HTTP Security Headers | XSS, Clickjacking, MIME |
| Mongo Sanitize | تنظيف الاستعلامات | NoSQL Injection |
| CORS المحدد | نطاقات محددة فقط | منع الوصول الخارجي |
| Token Types | access, refresh, admin | كل نوع بمفتاح وصلاحية |
| Password Hash | bcrypt 12 rounds | تشفير كلمات المرور |
| Input Validation | express-validator | التحقق من كل المدخلات |
| Verification | رمز 6 أرقام + SMS | تفعيل الحساب |

---

## 📡 API Endpoints

### 🔐 Auth — المصادقة
```
POST /api/auth/register        تسجيل حساب جديد
POST /api/auth/verify           تفعيل الحساب (رمز 6 أرقام)
POST /api/auth/resend-code      إعادة إرسال رمز التحقق
POST /api/auth/login            تسجيل الدخول
POST /api/auth/admin-login      دخول الإدارة (توكن منفصل)
POST /api/auth/refresh          تجديد التوكن
POST /api/auth/forgot-password  طلب استعادة كلمة المرور
POST /api/auth/reset-password   تأكيد الاستعادة
POST /api/auth/check-phone      التحقق من الرقم
POST /api/auth/logout           تسجيل الخروج
GET  /api/auth/me               الملف الشخصي
PUT  /api/auth/me               تحديث الملف
PUT  /api/auth/password         تغيير كلمة المرور
```

### 🏠 Properties — العقارات
```
GET  /api/properties            الكل (المعتمدة)
GET  /api/properties/sale       للبيع فقط ←  أيقونة منفصلة
GET  /api/properties/rent       للإيجار فقط ← أيقونة منفصلة
GET  /api/properties/:id        تفاصيل عقار
GET  /api/properties/mine       عقاراتي
GET  /api/properties/stats/summary   إحصائيات
POST /api/properties            إضافة (يحتاج تفعيل)
PUT  /api/properties/:id        تعديل (المالك فقط)
DELETE /api/properties/:id      حذف (المالك فقط)
```

**فلاتر البحث:**
```
?city=sakaka
?type=villa
?listing=sale
?search=فيلا
?minPrice=100000&maxPrice=500000
?featured=true
?sort=price_asc|price_desc|views|newest
?page=1&limit=20
```

### 💬 Chats — المحادثات
```
GET  /api/chats/:propertyId     رسائل عقار
POST /api/chats/:propertyId     إرسال رسالة
GET  /api/chats/user/mine       محادثاتي
```

### 🛡️ Admin — الإدارة (توكن منفصل — 4 ساعات)
```
GET    /api/admin/dashboard              لوحة المعلومات
GET    /api/admin/properties             جميع العقارات
GET    /api/admin/pending                المعلقة
POST   /api/admin/properties             إضافة (معتمد مباشرة)
PUT    /api/admin/properties/:id         تعديل
PUT    /api/admin/properties/:id/approve اعتماد
PUT    /api/admin/properties/:id/reject  رفض
PUT    /api/admin/properties/:id/feature تمييز/إلغاء
DELETE /api/admin/properties/:id         حذف
GET    /api/admin/users                  المستخدمين
PUT    /api/admin/users/:id/role         تغيير صلاحية
PUT    /api/admin/users/:id/toggle       تعطيل/تفعيل
```

---

## 🔗 أمثلة الاستخدام

### تسجيل حساب:
```javascript
const res = await fetch('http://localhost:5000/api/auth/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    name: 'محمد أحمد',
    phone: '0551234567',
    password: '123456',
    city: 'sakaka'
  })
});
const data = await res.json();
// data.tokens.accessToken  ← استخدمه في الطلبات
// data.verificationCode    ← في التطوير فقط
```

### تفعيل الحساب:
```javascript
await fetch('/api/auth/verify', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer ' + accessToken
  },
  body: JSON.stringify({ code: '123456' })
});
```

### جلب عقارات البيع:
```javascript
const res = await fetch('/api/properties/sale?city=sakaka&sort=newest');
const { properties, total, pages } = await res.json();
```

### جلب عقارات الإيجار:
```javascript
const res = await fetch('/api/properties/rent?city=sakaka&maxPrice=5000');
const { properties } = await res.json();
```

### إضافة عقار:
```javascript
await fetch('/api/properties', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer ' + accessToken
  },
  body: JSON.stringify({
    title: 'فيلا جديدة', city: 'sakaka',
    type: 'villa', listing: 'sale', price: 1000000
  })
});
```

---

## 🚀 النشر على سيرفر خاص

### VPS (DigitalOcean / AWS / Hetzner)
```bash
# 1. اتصل بالسيرفر
ssh root@YOUR_IP

# 2. ثبّت المطلوب
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install -y nodejs
npm install -g pm2

# 3. ارفع المشروع
git clone https://github.com/YOUR_USERNAME/jouf-aqar-api.git
cd jouf-aqar-api && npm install

# 4. الإعدادات
cp .env.example .env && nano .env
# غيّر: MONGO_URI, JWT_SECRET, ADMIN_JWT_SECRET, NODE_ENV=production

# 5. تعبئة البيانات
npm run seed

# 6. تشغيل دائم
pm2 start server.js --name jouf-api
pm2 save && pm2 startup

# 7. Nginx reverse proxy
apt install nginx
```

### Nginx Config:
```nginx
server {
    listen 80;
    server_name api.jouf-aqar.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

### SSL (HTTPS):
```bash
apt install certbot python3-certbot-nginx
certbot --nginx -d api.jouf-aqar.com
```

---

## 📦 رفع على GitHub

```bash
cd jouf-aqar-api
git init
git add .
git commit -m "🏠 Jouf Aqar API v2.0 - Full Real Estate Platform"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/jouf-aqar-api.git
git push -u origin main
```

---

## 📁 هيكل المشروع

```
jouf-aqar-api/
├── server.js           ← نقطة البداية + حماية
├── seed.js             ← تعبئة البيانات الأولية
├── package.json        ← المكتبات
├── .env                ← الإعدادات السرية
├── .gitignore
├── config/
│   └── db.js           ← اتصال MongoDB
├── middleware/
│   └── auth.js         ← JWT + حماية مزدوجة
├── models/
│   ├── User.js         ← المستخدم (تسجيل + تحقق + قفل)
│   ├── Property.js     ← العقار
│   └── Chat.js         ← المحادثات
├── routes/
│   ├── auth.js         ← تسجيل + دخول + تحقق + استعادة
│   ├── properties.js   ← CRUD + بيع/إيجار منفصل
│   ├── chats.js        ← المحادثات
│   └── admin.js        ← إدارة منفصلة (توكن خاص)
└── public/
    └── uploads/        ← الصور
```

---

## 👤 حسابات الاختبار

| الدور | الجوال | كلمة المرور |
|-------|--------|------------|
| 👑 مدير | 0500000001 | 123456 |
| 🤝 مساعد | 0500000002 | 123456 |
| 👤 مستخدم | 0551234567 | 123456 |
