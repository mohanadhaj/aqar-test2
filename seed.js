require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Property = require('./models/Property');
const Chat = require('./models/Chat');

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ متصل بقاعدة البيانات');

    await User.deleteMany();
    await Property.deleteMany();
    await Chat.deleteMany();
    console.log('🗑️ تم مسح البيانات القديمة');

    const hash = await bcrypt.hash('123456', 12);

    const users = await User.insertMany([
      { name: 'مدير النظام', phone: '0500000001', password: hash, role: 'admin', city: 'sakaka', isActive: true, isVerified: true },
      { name: 'مساعد الإدارة', phone: '0500000002', password: hash, role: 'assistant', city: 'sakaka', isActive: true, isVerified: true },
      { name: 'أحمد المطيري', phone: '0551234567', password: hash, role: 'user', city: 'sakaka', isActive: true, isVerified: true },
      { name: 'فهد العنزي', phone: '0559876543', password: hash, role: 'user', city: 'sakaka', isActive: true, isVerified: true },
      { name: 'عبدالله الشمري', phone: '0543216789', password: hash, role: 'user', city: 'dumat', isActive: true, isVerified: true },
      { name: 'سعود الرويلي', phone: '0567891234', password: hash, role: 'user', city: 'tabarjal', isActive: true, isVerified: false },
      { name: 'محمد الحربي', phone: '0578654321', password: hash, role: 'user', city: 'sakaka', isActive: true, isVerified: true },
    ]);
    console.log(`👥 ${users.length} مستخدمين`);

    const [admin, assist, ahmad, fahd, abdullah, saud, mohammed] = users;

    const props = await Property.insertMany([
      { title: 'فيلا فاخرة في حي الروابي', description: 'فيلا فاخرة بتصميم عصري مع حديقة واسعة ومسبح خاص وتشطيب سوبر ديلوكس. الفيلا دورين وملحق.', city: 'sakaka', type: 'villa', listing: 'sale', price: 1500000, area: 450, rooms: 6, bathrooms: 4, images: ['https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800'], owner: ahmad._id, ownerName: 'أحمد المطيري', ownerPhone: '0551234567', views: 342, featured: true, approved: true },
      { title: 'شقة مفروشة للإيجار الشهري', description: 'شقة مفروشة بالكامل في موقع مميز قريبة من الخدمات مع إطلالة رائعة.', city: 'sakaka', type: 'apartment', listing: 'rent', price: 2500, area: 150, rooms: 3, bathrooms: 2, images: ['https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800'], owner: fahd._id, ownerName: 'فهد العنزي', ownerPhone: '0559876543', views: 189, featured: false, approved: true },
      { title: 'أرض سكنية في مخطط الأمير', description: 'أرض سكنية موقع استراتيجي مع جميع الخدمات.', city: 'dumat', type: 'land', listing: 'sale', price: 350000, area: 625, rooms: 0, bathrooms: 0, images: ['https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800'], owner: abdullah._id, ownerName: 'عبدالله الشمري', ownerPhone: '0543216789', views: 256, featured: true, approved: true },
      { title: 'محل تجاري على الشارع العام', description: 'محل بموقع مميز مناسب لجميع الأنشطة التجارية.', city: 'qurayat', type: 'commercial', listing: 'rent', price: 5000, area: 80, rooms: 1, bathrooms: 1, images: ['https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800'], owner: ahmad._id, ownerName: 'أحمد المطيري', ownerPhone: '0551234567', views: 98, featured: false, approved: true },
      { title: 'مزرعة منتجة مع بئر ارتوازي', description: 'مزرعة منتجة مع بئر ارتوازي وأشجار نخيل وزيتون.', city: 'tabarjal', type: 'farm', listing: 'sale', price: 800000, area: 10000, rooms: 2, bathrooms: 1, images: ['https://images.unsplash.com/photo-1500076656116-558758c991c1?w=800'], owner: saud._id, ownerName: 'سعود الرويلي', ownerPhone: '0567891234', views: 175, featured: true, approved: true },
      { title: 'عمارة سكنية ١٢ شقة', description: 'عمارة ١٢ شقة مؤجرة بالكامل. دخل سنوي ممتاز.', city: 'sakaka', type: 'building', listing: 'sale', price: 3200000, area: 900, rooms: 36, bathrooms: 24, images: ['https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800'], owner: mohammed._id, ownerName: 'محمد الحربي', ownerPhone: '0578654321', views: 412, featured: false, approved: true },
      { title: 'فيلا دوبلكس في الورود', description: 'فيلا دوبلكس حديثة.', city: 'qurayat', type: 'villa', listing: 'sale', price: 1200000, area: 380, rooms: 5, bathrooms: 3, images: ['https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800'], owner: fahd._id, ownerName: 'فهد العنزي', ownerPhone: '0559876543', views: 88, featured: false, approved: true },
      { title: 'استديو مفروش للإيجار', description: 'استديو مفروش بالكامل.', city: 'sakaka', type: 'apartment', listing: 'rent', price: 1200, area: 45, rooms: 1, bathrooms: 1, images: ['https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800'], owner: ahmad._id, ownerName: 'أحمد المطيري', ownerPhone: '0551234567', views: 67, featured: false, approved: true },
      // معلقة
      { title: 'شقة جديدة بانتظار الموافقة', description: 'شقة بتشطيب ممتاز.', city: 'swair', type: 'apartment', listing: 'rent', price: 3000, area: 120, rooms: 2, bathrooms: 1, images: ['https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800'], owner: fahd._id, ownerName: 'فهد العنزي', ownerPhone: '0559876543', views: 0, featured: false, approved: false },
      { title: 'أرض تجارية بانتظار الموافقة', description: 'أرض تجارية على شارع رئيسي.', city: 'abu-ajram', type: 'land', listing: 'sale', price: 500000, area: 800, rooms: 0, bathrooms: 0, images: ['https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800'], owner: mohammed._id, ownerName: 'محمد الحربي', ownerPhone: '0578654321', views: 0, featured: false, approved: false },
    ]);
    console.log(`🏠 ${props.length} عقارات`);

    await Chat.create({
      property: props[0]._id,
      participants: [fahd._id, ahmad._id],
      messages: [
        { user: fahd._id, userName: 'فهد العنزي', text: 'السلام عليكم، هل السعر قابل للتفاوض؟', isOwner: false },
        { user: ahmad._id, userName: 'أحمد المطيري', text: 'وعليكم السلام، نعم يوجد مجال بسيط', isOwner: true },
      ],
      lastMessage: new Date()
    });

    console.log(`
╔═══════════════════════════════════════════════╗
║          ✅ تم تعبئة البيانات بنجاح!         ║
║───────────────────────────────────────────────║
║  👑 مدير: 0500000001 / 123456               ║
║  🤝 مساعد: 0500000002 / 123456             ║
║  👤 مستخدم: 0551234567 / 123456            ║
║  🏠 عقارات: ${props.length} (${props.filter(p => p.approved).length} معتمد + ${props.filter(p => !p.approved).length} معلق)        ║
╚═══════════════════════════════════════════════╝`);
    process.exit(0);
  } catch (e) { console.error('❌', e.message); process.exit(1); }
};
seed();
