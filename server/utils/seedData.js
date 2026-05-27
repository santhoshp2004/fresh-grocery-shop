/**
 * Database Seeder - Fresh Grocery Shop
 * Run: node server/utils/seedData.js
 */
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Product = require('../models/Product');
const Category = require('../models/Category');

const categories = [
  { name: 'Fruits', slug: 'fruit', description: 'Fresh seasonal fruits', icon: '🍎', sortOrder: 1 },
  { name: 'Vegetables', slug: 'vegetable', description: 'Farm fresh vegetables', icon: '🥦', sortOrder: 2 },
  { name: 'Keerai', slug: 'keerai', description: 'Fresh leafy greens', icon: '🌿', sortOrder: 3 },
];

const products = [
  // Fruits
  { name: 'Fresh Mango', description: 'Sweet and juicy Alphonso mangoes, freshly harvested from local farms.', price: 120, originalPrice: 150, category: 'fruit', stock: 50, unit: 'kg', isFeatured: true, offerPercentage: 20, rating: 4.8, numReviews: 45, image: 'https://images.unsplash.com/photo-1553279768-865429fa0078?w=400&h=400&fit=crop', tags: ['seasonal', 'sweet', 'organic'] },
  { name: 'Banana', description: 'Ripe and nutritious bananas, perfect for breakfast or snacks.', price: 40, originalPrice: 50, category: 'fruit', stock: 100, unit: 'dozen', isFeatured: true, offerPercentage: 20, rating: 4.5, numReviews: 32, image: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400&h=400&fit=crop', tags: ['daily', 'nutritious'] },
  { name: 'Apple (Shimla)', description: 'Crispy and fresh Shimla apples, rich in fiber and vitamins.', price: 180, originalPrice: 220, category: 'fruit', stock: 40, unit: 'kg', isFeatured: false, offerPercentage: 18, rating: 4.6, numReviews: 28, image: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=400&h=400&fit=crop', tags: ['imported', 'crispy'] },
  { name: 'Watermelon', description: 'Juicy and refreshing watermelon, perfect for summer hydration.', price: 30, originalPrice: 40, category: 'fruit', stock: 25, unit: 'piece', isFeatured: true, offerPercentage: 25, rating: 4.7, numReviews: 55, image: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=400&h=400&fit=crop', tags: ['summer', 'hydrating'] },
  { name: 'Papaya', description: 'Fresh ripe papaya, excellent for digestion and rich in vitamins.', price: 60, originalPrice: 80, category: 'fruit', stock: 30, unit: 'piece', isFeatured: false, offerPercentage: 25, rating: 4.3, numReviews: 18, image: 'https://images.unsplash.com/photo-1526318896980-cf78c088247c?w=400&h=400&fit=crop', tags: ['tropical', 'digestive'] },
  { name: 'Grapes (Green)', description: 'Sweet and seedless green grapes, freshly imported.', price: 90, originalPrice: 110, category: 'fruit', stock: 35, unit: 'kg', isFeatured: false, offerPercentage: 18, rating: 4.4, numReviews: 22, image: 'https://images.unsplash.com/photo-1537640538966-79f369143f8f?w=400&h=400&fit=crop', tags: ['seedless', 'sweet'] },
  { name: 'Pomegranate', description: 'Ruby red pomegranates packed with antioxidants and nutrients.', price: 150, originalPrice: 180, category: 'fruit', stock: 20, unit: 'piece', isFeatured: false, offerPercentage: 17, rating: 4.9, numReviews: 38, image: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=400&h=400&fit=crop', tags: ['antioxidant', 'healthy'] },
  { name: 'Orange', description: 'Juicy Nagpur oranges, rich in Vitamin C and natural sweetness.', price: 80, originalPrice: 100, category: 'fruit', stock: 60, unit: 'kg', isFeatured: true, offerPercentage: 20, rating: 4.5, numReviews: 41, image: 'https://images.unsplash.com/photo-1547514701-42782101795e?w=400&h=400&fit=crop', tags: ['vitamin-c', 'juicy'] },

  // Vegetables
  { name: 'Tomato', description: 'Fresh red tomatoes, perfect for cooking curries, salads and chutneys.', price: 30, originalPrice: 40, category: 'vegetable', stock: 80, unit: 'kg', isFeatured: true, offerPercentage: 25, rating: 4.4, numReviews: 62, image: 'https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=400&h=400&fit=crop', tags: ['daily', 'cooking'] },
  { name: 'Onion', description: 'Fresh red onions, essential for Indian cooking. Farm fresh quality.', price: 25, originalPrice: 35, category: 'vegetable', stock: 100, unit: 'kg', isFeatured: false, offerPercentage: 29, rating: 4.2, numReviews: 48, image: 'https://images.unsplash.com/photo-1518977956812-cd3dbadaaf31?w=400&h=400&fit=crop', tags: ['essential', 'daily'] },
  { name: 'Potato', description: 'Fresh potatoes from local farms, great for all types of cooking.', price: 20, originalPrice: 28, category: 'vegetable', stock: 120, unit: 'kg', isFeatured: false, offerPercentage: 29, rating: 4.3, numReviews: 55, image: 'https://images.unsplash.com/photo-1518977676405-d4b8e4c2c5e5?w=400&h=400&fit=crop', tags: ['staple', 'versatile'] },
  { name: 'Carrot', description: 'Crunchy and sweet carrots, rich in beta-carotene and vitamins.', price: 35, originalPrice: 45, category: 'vegetable', stock: 60, unit: 'kg', isFeatured: true, offerPercentage: 22, rating: 4.6, numReviews: 33, image: 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=400&h=400&fit=crop', tags: ['healthy', 'crunchy'] },
  { name: 'Brinjal (Eggplant)', description: 'Fresh purple brinjals, perfect for curries and grilling.', price: 28, originalPrice: 38, category: 'vegetable', stock: 45, unit: 'kg', isFeatured: false, offerPercentage: 26, rating: 4.1, numReviews: 19, image: 'https://images.unsplash.com/photo-1615484477778-ca3b77940c25?w=400&h=400&fit=crop', tags: ['purple', 'curry'] },
  { name: 'Capsicum (Bell Pepper)', description: 'Colorful bell peppers, great for salads, stir-fries and stuffing.', price: 60, originalPrice: 80, category: 'vegetable', stock: 40, unit: 'kg', isFeatured: false, offerPercentage: 25, rating: 4.5, numReviews: 27, image: 'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=400&h=400&fit=crop', tags: ['colorful', 'vitamin-c'] },
  { name: 'Cauliflower', description: 'Fresh white cauliflower, perfect for curries and stir-fries.', price: 40, originalPrice: 55, category: 'vegetable', stock: 35, unit: 'piece', isFeatured: false, offerPercentage: 27, rating: 4.3, numReviews: 24, image: 'https://images.unsplash.com/photo-1568584711075-3d021a7c3ca3?w=400&h=400&fit=crop', tags: ['white', 'healthy'] },
  { name: 'Beans (French)', description: 'Tender French beans, excellent for stir-fries and salads.', price: 45, originalPrice: 60, category: 'vegetable', stock: 50, unit: 'kg', isFeatured: true, offerPercentage: 25, rating: 4.4, numReviews: 21, image: 'https://images.unsplash.com/photo-1567375698348-5d9d5ae99de0?w=400&h=400&fit=crop', tags: ['tender', 'green'] },
  { name: 'Bitter Gourd (Karela)', description: 'Fresh bitter gourd, excellent for blood sugar control and health.', price: 35, originalPrice: 45, category: 'vegetable', stock: 30, unit: 'kg', isFeatured: false, offerPercentage: 22, rating: 4.0, numReviews: 15, image: 'https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?w=400&h=400&fit=crop', tags: ['medicinal', 'diabetic-friendly'] },

  // Keerai (Leafy Greens)
  { name: 'Spinach (Palak)', description: 'Fresh tender spinach leaves, rich in iron and vitamins. Perfect for dal and curries.', price: 20, originalPrice: 28, category: 'keerai', stock: 60, unit: 'bunch', isFeatured: true, offerPercentage: 29, rating: 4.7, numReviews: 44, image: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400&h=400&fit=crop', tags: ['iron-rich', 'healthy', 'palak'] },
  { name: 'Methi (Fenugreek Leaves)', description: 'Fresh methi leaves with a slightly bitter taste, great for parathas and curries.', price: 15, originalPrice: 20, category: 'keerai', stock: 50, unit: 'bunch', isFeatured: false, offerPercentage: 25, rating: 4.5, numReviews: 31, image: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=400&h=400&fit=crop', tags: ['bitter', 'medicinal', 'methi'] },
  { name: 'Curry Leaves (Karuveppilai)', description: 'Fresh aromatic curry leaves, essential for South Indian cooking and tempering.', price: 10, originalPrice: 15, category: 'keerai', stock: 80, unit: 'bunch', isFeatured: true, offerPercentage: 33, rating: 4.8, numReviews: 67, image: 'https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?w=400&h=400&fit=crop', tags: ['aromatic', 'south-indian', 'tempering'] },
  { name: 'Coriander (Kothamalli)', description: 'Fresh green coriander leaves, perfect for garnishing and chutneys.', price: 10, originalPrice: 15, category: 'keerai', stock: 70, unit: 'bunch', isFeatured: false, offerPercentage: 33, rating: 4.6, numReviews: 52, image: 'https://images.unsplash.com/photo-1526318896980-cf78c088247c?w=400&h=400&fit=crop', tags: ['garnish', 'chutney', 'fresh'] },
  { name: 'Drumstick Leaves (Murungai Keerai)', description: 'Nutritious drumstick leaves, packed with vitamins and minerals. Great for sambar.', price: 15, originalPrice: 20, category: 'keerai', stock: 40, unit: 'bunch', isFeatured: true, offerPercentage: 25, rating: 4.9, numReviews: 38, image: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400&h=400&fit=crop', tags: ['superfood', 'sambar', 'murungai'] },
  { name: 'Amaranth (Mulai Keerai)', description: 'Fresh amaranth leaves, rich in protein and iron. Traditional South Indian green.', price: 12, originalPrice: 18, category: 'keerai', stock: 45, unit: 'bunch', isFeatured: false, offerPercentage: 33, rating: 4.4, numReviews: 22, image: 'https://images.unsplash.com/photo-1567375698348-5d9d5ae99de0?w=400&h=400&fit=crop', tags: ['protein-rich', 'traditional', 'mulai'] },
  { name: 'Agathi Keerai', description: 'Fresh agathi leaves, known for medicinal properties and used in traditional cooking.', price: 12, originalPrice: 18, category: 'keerai', stock: 30, unit: 'bunch', isFeatured: false, offerPercentage: 33, rating: 4.3, numReviews: 16, image: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400&h=400&fit=crop', tags: ['medicinal', 'traditional', 'agathi'] },
  { name: 'Ponnanganni Keerai', description: 'Fresh ponnanganni leaves, excellent for eye health and traditional medicine.', price: 15, originalPrice: 20, category: 'keerai', stock: 25, unit: 'bunch', isFeatured: false, offerPercentage: 25, rating: 4.5, numReviews: 19, image: 'https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?w=400&h=400&fit=crop', tags: ['eye-health', 'medicinal', 'ponnanganni'] },
];

const seedDatabase = async () => {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB Atlas');

    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    const DeliveryPartner = require('../models/DeliveryPartner');
    await Promise.all([
      User.deleteMany({}),
      Product.deleteMany({}),
      Category.deleteMany({}),
      DeliveryPartner.deleteMany({})
    ]);

    // Create admin user
    console.log('👤 Creating admin user...');
    const adminUser = await User.create({
      name: 'Santhosh Admin',
      email: 'admin@freshgrocery.com',
      phone: '9976017966',
      password: 'admin123',
      role: 'admin'
    });
    console.log(`✅ Admin created: ${adminUser.email} / admin123`);

    // Create test customer
    const testUser = await User.create({
      name: 'Test Customer',
      email: 'test@example.com',
      phone: '9876543211',
      password: 'test123',
      role: 'customer'
    });
    console.log(`✅ Test user created: ${testUser.email} / test123`);

    // Create test delivery partner
    const dp = await DeliveryPartner.create({
      name: 'Ravi Kumar',
      email: 'delivery@test.com',
      phone: '9876543212',
      password: 'test123',
      vehicleType: 'bike',
      vehicleNumber: 'TN 01 AB 1234',
      isApproved: true,
      isActive: true
    });
    console.log(`✅ Delivery partner created: ${dp.email} / test123`);

    // Create categories
    console.log('📂 Creating categories...');
    await Category.insertMany(categories);
    console.log(`✅ ${categories.length} categories created`);

    // Create products
    console.log('📦 Creating products...');
    await Product.insertMany(products);
    console.log(`✅ ${products.length} products created`);

    console.log('\n🎉 Database seeded successfully!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🏪 Shop: Santhosh Vegetable Shop, Perungudi, Chennai');
    console.log('📞 Phone: 9976017966');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📧 Admin Login: admin@freshgrocery.com');
    console.log('🔑 Admin Password: admin123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📧 Customer Login: test@example.com');
    console.log('🔑 Customer Password: test123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
    process.exit(1);
  }
};

seedDatabase();
