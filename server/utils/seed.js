
import 'dotenv/config';
import mongoose from 'mongoose';

import User from '../models/User.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import Wishlist from '../models/Wishlist.js';
import Review from '../models/Review.js';

// PRODUCT IMAGES
const productImages = {
  'Wireless Noise-Cancelling Headphones':
    'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700',

  'Smart Watch Series 5':
    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700',

  'Bluetooth Speaker Mini':
    'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=700',

  'Mechanical Gaming Keyboard':
    'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=700',

  "Men's Classic Denim Jacket":
    'https://images.unsplash.com/photo-1543076447-215ad9ba6923?w=700',

  "Women's Running Shoes":
    'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700',

  'Leather Crossbody Bag':
    'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=700',

  'Pashmina Winter Shawl':
    'https://images.unsplash.com/photo-1601924994987-69e26d50dc26?w=700',

  'Stainless Steel Cookware Set':
    'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=700',

  'Electric Kettle 1.8L':
    'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=700',

  'Memory Foam Pillow (Pair)':
    'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=700',

  'The Pragmatic Programmer':
    'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=700',

  'Atomic Habits':
    'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=700',

  'Vitamin C Face Serum':
    'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=700',

  'Yoga Mat Pro 6mm':
    'https://images.unsplash.com/photo-1592432678016-e910b452f9a2?w=700',

  'Adjustable Dumbbell Set 20kg':
    'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=700',
};

// CATEGORY IMAGES
const categoryImages = {
  Electronics:
    'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=700',

  Fashion:
    'https://images.unsplash.com/photo-1445205170230-053b83016050?w=700',

  'Home & Kitchen':
    'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=700',

  Books:
    'https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=700',

  Beauty:
    'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=700',

  Sports:
    'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=700',
};

// CATEGORIES
const categories = [
  ['Electronics', 'Phones, audio and smart gadgets'],
  ['Fashion', 'Clothing, shoes and accessories'],
  ['Home & Kitchen', 'Everything for a better home'],
  ['Books', 'Bestsellers and study guides'],
  ['Beauty', 'Skincare and personal care'],
  ['Sports', 'Fitness and outdoor gear'],
];

// PRODUCTS
// [name, category, price, discount%, stock, brand, featured, sold, description]

const products = [
  [
    'Wireless Noise-Cancelling Headphones',
    'Electronics', 7999, 25, 40, 'SonicWave', true, 120,
    '40-hour battery, active noise cancellation and plush ear cushions for all-day comfort.'
  ],
  [
    'Smart Watch Series 5',
    'Electronics', 5499, 30, 8, 'Pulse', true, 98,
    'AMOLED display, heart-rate and SpO2 tracking, GPS and 7-day battery life.'
  ],
  [
    'Bluetooth Speaker Mini',
    'Electronics', 1999, 20, 60, 'SonicWave', false, 75,
    'Pocket-sized waterproof speaker with deep bass and 12 hours of playtime.'
  ],
  [
    'Mechanical Gaming Keyboard',
    'Electronics', 3499, 15, 25, 'KeyForge', false, 52,
    'Hot-swappable switches, per-key RGB lighting and aluminium frame.'
  ],
  [
    "Men's Classic Denim Jacket",
    'Fashion', 2499, 35, 30, 'UrbanThread', true, 64,
    'Timeless mid-wash denim jacket with a comfortable regular fit.'
  ],
  [
    "Women's Running Shoes",
    'Fashion', 3299, 20, 5, 'StrideX', true, 88,
    'Lightweight breathable mesh with responsive cushioning for daily runs.'
  ],
  [
    'Leather Crossbody Bag',
    'Fashion', 2899, 10, 18, 'Kashmora', false, 41,
    'Handcrafted genuine leather bag with adjustable strap and three compartments.'
  ],
  [
    'Pashmina Winter Shawl',
    'Fashion', 4599, 15, 22, 'Kashmora', true, 110,
    'Ultra-soft hand-woven shawl inspired by Kashmiri craftsmanship.'
  ],
  [
    'Stainless Steel Cookware Set',
    'Home & Kitchen', 5999, 40, 15, 'ChefMate', true, 70,
    '5-piece induction-friendly cookware set with tempered glass lids.'
  ],
  [
    'Electric Kettle 1.8L',
    'Home & Kitchen', 1299, 25, 80, 'ChefMate', false, 135,
    'Auto shut-off stainless kettle that boils in under three minutes.'
  ],
  [
    'Memory Foam Pillow (Pair)',
    'Home & Kitchen', 1799, 30, 9, 'DreamNest', false, 47,
    'Contoured memory foam pillows that support your neck and spine.'
  ],
  [
    'The Pragmatic Programmer',
    'Books', 899, 10, 100, 'Addison-Wesley', false, 90,
    'Classic guide to becoming a better software craftsperson.'
  ],
  [
    'Atomic Habits',
    'Books', 599, 20, 150, 'Penguin', true, 200,
    'A practical framework for building good habits and breaking bad ones.'
  ],
  [
    'Vitamin C Face Serum',
    'Beauty', 799, 20, 70, 'GlowLab', false, 66,
    'Brightening serum with 15% vitamin C and hyaluronic acid.'
  ],
  [
    'Yoga Mat Pro 6mm',
    'Sports', 1499, 25, 45, 'FlexFit', false, 58,
    'Non-slip eco-friendly mat with alignment lines and carry strap.'
  ],
  [
    'Adjustable Dumbbell Set 20kg',
    'Sports', 3999, 15, 12, 'IronCore', true, 33,
    'Quick-adjust dumbbells for a complete home workout.'
  ],
];

// MAIN SEED FUNCTION
const run = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is missing from your .env file');
    }

    await mongoose.connect(process.env.MONGO_URI);

    console.log('MongoDB connected successfully');

    // WARNING: Clears existing development data
    await Promise.all([
      User.deleteMany({}),
      Category.deleteMany({}),
      Product.deleteMany({}),
      Order.deleteMany({}),
      Cart.deleteMany({}),
      Wishlist.deleteMany({}),
      Review.deleteMany({}),
    ]);

    console.log('Old data cleared');

    // CREATE USERS
    await User.create([
      {
        name: 'KashKart Admin',
        email: 'admin@kashkart.com',
        password: 'Admin@123',
        role: 'admin',
      },
      {
        name: 'Demo Customer',
        email: 'customer@kashkart.com',
        password: 'Customer@123',
        phone: '9876543210',
        address: {
          street: '12 MG Road',
          city: 'Rewari',
          state: 'Haryana',
          pincode: '123401',
          country: 'India',
        },
      },
    ]);

    console.log('Demo users created');

    // CREATE CATEGORIES
    const cats = await Category.insertMany(
      categories.map(([name, description]) => ({
        name,
        description,
        image: categoryImages[name],
      }))
    );

    const catId = Object.fromEntries(
      cats.map((category) => [category.name, category._id])
    );

    console.log('Categories created');

    // CREATE PRODUCTS
    for (const [
      name,
      category,
      price,
      discount,
      stock,
      brand,
      featured,
      sold,
      description,
    ] of products) {
      const imageUrl = productImages[name];

      if (!imageUrl) {
        console.warn(`Missing image for: ${name}`);
      }

      await Product.create({
        name,
        description,
        price,
        discountPercentage: discount,
        stock,
        brand,
        featured,
        sold,
        category: catId[category],
        lowStockThreshold: 10,
        images: imageUrl ? [{ url: imageUrl }] : [],
      });
    }

    console.log('Products created');

    console.log('\n================================');
    console.log('       KASHKART SEEDED!');
    console.log('================================');

    console.log('Admin: admin@kashkart.com / Admin@123');
    console.log('Customer: customer@kashkart.com / Customer@123');

    console.log(`${cats.length} categories created`);
    console.log(`${products.length} products created`);

  } catch (error) {
    console.error('Seeding failed:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log('MongoDB disconnected');
  }
};

run();
