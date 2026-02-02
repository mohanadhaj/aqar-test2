// ============================================
// عقارات الجوف - API Server v2.0
// حماية عالية + JWT + Rate Limiting + Helmet
// ============================================
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
const compression = require('compression');
const path = require('path');
require('dotenv').config();

const connectDB = require('./config/db');

connectDB();
const app = express();

// ===== حماية عالية =====
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: false
}));

// تنظيف MongoDB injection
app.use(mongoSanitize());

// ضغط الاستجابات
app.use(compression());

// CORS - نطاقات محددة فقط
const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',').map(s => s.trim())
  : ['http://localhost:3000', 'http://localhost:5173'];

app.use(cors({
  origin: function(origin, cb) {
    if (!origin || allowedOrigins.includes(origin) || process.env.NODE_ENV !== 'production') {
      cb(null, true);
    } else {
      cb(new Error('CORS غير مسموح'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV !== 'production') app.use(morgan('dev'));

// ===== Rate Limiting =====
// عام: 100 طلب / 15 دقيقة
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { success: false, message: 'طلبات كثيرة، حاول بعد 15 دقيقة' },
  standardHeaders: true,
  legacyHeaders: false
});

// تسجيل الدخول: 5 محاولات / 15 دقيقة
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { success: false, message: 'محاولات كثيرة، حاول بعد 15 دقيقة' }
});

// الإدارة: 30 طلب / دقيقة
const adminLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  message: { success: false, message: 'طلبات كثيرة' }
});

app.use('/api/', globalLimiter);
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);
app.use('/api/auth/admin-login', authLimiter);
app.use('/api/admin/', adminLimiter);

// ملفات ثابتة
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

// ===== المسارات =====
app.get('/api', (req, res) => {
  res.json({
    success: true,
    app: 'عقارات الجوف API',
    version: '2.0.0',
    security: 'JWT + Rate Limiting + Helmet + Mongo Sanitize',
    endpoints: {
      auth: 'POST /api/auth/register | /login | /admin-login | GET /me',
      properties: 'GET/POST/PUT/DELETE /api/properties',
      chats: 'GET/POST /api/chats/:propertyId',
      admin: '/api/admin/* (dashboard, properties, users)',
      stats: 'GET /api/properties/stats/summary'
    }
  });
});

app.use('/api/auth', require('./routes/auth'));
app.use('/api/properties', require('./routes/properties'));
app.use('/api/chats', require('./routes/chats'));
app.use('/api/admin', require('./routes/admin'));

// 404
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'المسار غير موجود' });
});

// Error Handler
app.use((err, req, res, next) => {
  console.error('❌', err.message);
  // لا تكشف تفاصيل الخطأ في الإنتاج
  const message = process.env.NODE_ENV === 'production'
    ? 'حدث خطأ في السيرفر'
    : err.message;
  res.status(err.statusCode || 500).json({ success: false, message });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════╗
║     🏠 عقارات الجوف - API v2.0          ║
║───────────────────────────────────────────║
║  🌐 http://localhost:${PORT}                 ║
║  🔒 Security: HIGH                       ║
║  🔧 Mode: ${(process.env.NODE_ENV || 'development').padEnd(15)}            ║
╚═══════════════════════════════════════════╝
  `);
});
