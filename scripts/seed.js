require('dotenv').config();
const mongoose = require('mongoose');
const MenuItem = require('../backend/models/MenuItem');
const Order = require('../backend/models/Order');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/smartcanteen';

// --- LUNA CAFE SEEDING LOGIC ---
// Connects to MongoDB and inserts Luna Cafe menu items

mongoose.connect(MONGO_URI)
  .then(async () => {
    console.log('Connected to MongoDB');
    
    // Drop existing collections for a fresh setup
    try {
        await MenuItem.collection.drop();
        await Order.collection.drop();
    } catch (e) {
        // Ignore drop errors if collections don't exist
    }

    const lunaMenuItems = [
        // ── BIRYANI ──────────────────────────────────────────────
        { name: "Veg Biryani", price: 60, category: "Biryani", rating: 4.7, prepTime: "20 mins", tags: ["Bestseller", "Filling"], image_url: "/uploads/veg_biryani.png" },
        { name: "Paneer Biryani", price: 90, category: "Biryani", rating: 4.8, prepTime: "20 mins", tags: ["Bestseller", "Protein Rich"], image_url: "/uploads/paneer_biryani.png" },

        // ── MAGGI ─────────────────────────────────────────────────
        { name: "Veg Maggi", price: 20, category: "Maggi", rating: 4.5, prepTime: "8 mins", tags: ["Quick", "Budget"], image_url: "/uploads/veg_maggi.png" },
        { name: "Cheese Paneer Maggi", price: 30, category: "Maggi", rating: 4.6, prepTime: "10 mins", tags: ["Cheesy", "Popular"], image_url: "/uploads/cheese_paneer_maggi.png" },

        // ── MANCHURIAN / STARTERS ─────────────────────────────────
        { name: "Chilli Potato", price: 90, category: "Starters", rating: 4.7, prepTime: "12 mins", tags: ["Spicy", "Popular"], image_url: "/uploads/chilli_potato.png" },
        { name: "Honey Chilli Potato", price: 99, category: "Starters", rating: 4.8, prepTime: "12 mins", tags: ["Sweet & Spicy", "Bestseller"], image_url: "/uploads/honey_chilli_potato.png" },

        // ── NOODLES ───────────────────────────────────────────────
        { name: "Veg Chowmein", price: 120, category: "Noodles", rating: 4.6, prepTime: "15 mins", tags: ["Classic", "Indo-Chinese"], image_url: "/uploads/veg_chowmein.png" },
        { name: "Schezwan Chowmein", price: 149, category: "Noodles", rating: 4.7, prepTime: "15 mins", tags: ["Spicy", "Bestseller"], image_url: "/uploads/schezwan_chowmein.png" },

        // ── ROLLS ─────────────────────────────────────────────────
        { name: "Veg Roll", price: 60, category: "Rolls", rating: 4.4, prepTime: "8 mins", tags: ["Quick", "Street Food"], image_url: "/uploads/veg_roll.png" },
        { name: "Paneer Roll", price: 80, category: "Rolls", rating: 4.6, prepTime: "10 mins", tags: ["Popular", "Protein"], image_url: "/uploads/paneer_roll.png" },
        { name: "Cheese Spring Roll", price: 90, category: "Rolls", rating: 4.5, prepTime: "10 mins", tags: ["Cheesy", "Crispy"], image_url: "/uploads/cheese_spring_roll.png" },

        // ── PATTIES ───────────────────────────────────────────────
        { name: "Aloo Patties", price: 25, category: "Patties", rating: 4.3, prepTime: "5 mins", tags: ["Quick", "Budget"], image_url: "/uploads/aloo_patties.png" },

        // ── MOMOS ─────────────────────────────────────────────────
        { name: "Steam Momos", price: 60, category: "Momos", rating: 4.7, prepTime: "15 mins", tags: ["Healthy", "Popular"], image_url: "/uploads/steam_momos.png" },
        { name: "Kurkure Momos", price: 70, category: "Momos", rating: 4.8, prepTime: "15 mins", tags: ["Crispy", "Bestseller"], image_url: "/uploads/kurkure_momos.png" },
        { name: "Paneer Momos", price: 80, category: "Momos", rating: 4.6, prepTime: "15 mins", tags: ["Protein Rich"], image_url: "/uploads/paneer_momos.png" },

        // ── BURGERS ───────────────────────────────────────────────
        { name: "Veg Burger", price: 80, category: "Burgers", rating: 4.4, prepTime: "10 mins", tags: ["Classic"], image_url: "/uploads/veg_burger.png" },
        { name: "Cheese Burger", price: 70, category: "Burgers", rating: 4.5, prepTime: "10 mins", tags: ["Cheesy", "Popular"], image_url: "/uploads/cheese_burger.png" },
        { name: "Cheese Paneer Burger", price: 90, category: "Burgers", rating: 4.7, prepTime: "12 mins", tags: ["Bestseller", "Loaded"], image_url: "/uploads/cheese_paneer_burger.png" },

        // ── SANDWICHES ────────────────────────────────────────────
        { name: "Veg Sandwich", price: 60, category: "Sandwiches", rating: 4.3, prepTime: "8 mins", tags: ["Classic", "Quick"], image_url: "/uploads/veg_sandwich.png" },
        { name: "Luna Special Sandwich", price: 150, category: "Sandwiches", rating: 4.9, prepTime: "12 mins", tags: ["Signature", "Loaded"], image_url: "/uploads/luna_special_sandwich.png" },

        // ── PIZZA ─────────────────────────────────────────────────
        { name: "Classic Margarita", price: 120, category: "Pizza", rating: 4.5, prepTime: "20 mins", tags: ["Classic", "Veg"], image_url: "/uploads/classic_margarita.png" },
        { name: "Paneer Pizza", price: 190, category: "Pizza", rating: 4.7, prepTime: "20 mins", tags: ["Popular", "Indian Fusion"], image_url: "/uploads/paneer_pizza.png" },
        { name: "Luna Special Pizza", price: 299, category: "Pizza", rating: 4.9, prepTime: "25 mins", tags: ["Signature", "Supreme", "Must Try"], image_url: "/uploads/luna_special_pizza.png" },

        // ── WRAPS ─────────────────────────────────────────────────
        { name: "Veg Wrap", price: 80, category: "Wraps", rating: 4.3, prepTime: "8 mins", tags: ["Quick", "Healthy"], image_url: "/uploads/veg_wrap.png" },
        { name: "Paneer Wrap", price: 100, category: "Wraps", rating: 4.6, prepTime: "10 mins", tags: ["Popular", "Protein"], image_url: "/uploads/paneer_wrap.png" },

        // ── GARLIC BREAD ──────────────────────────────────────────
        { name: "Cheese Garlic Bread", price: 80, category: "Garlic Bread", rating: 4.6, prepTime: "10 mins", tags: ["Cheesy", "Crispy"], image_url: "/uploads/cheese_garlic_bread.png" },

        // ── FRIES ─────────────────────────────────────────────────
        { name: "Salted Fries", price: 70, category: "Fries", rating: 4.4, prepTime: "8 mins", tags: ["Classic", "Crispy"], image_url: "/uploads/salted_fries.png" },
        { name: "Peri Peri Fries", price: 90, category: "Fries", rating: 4.7, prepTime: "8 mins", tags: ["Spicy", "Bestseller"], image_url: "/uploads/peri_peri_fries.png" },

        // ── SHAKES ────────────────────────────────────────────────
        { name: "Cold Coffee Shake", price: 70, category: "Shakes", rating: 4.6, prepTime: "5 mins", tags: ["Refreshing", "Popular"], image_url: "/uploads/cold_coffee_shake.png" },
        { name: "Chocolate Shake", price: 80, category: "Shakes", rating: 4.7, prepTime: "5 mins", tags: ["Sweet", "Creamy"], image_url: "/uploads/chocolate_shake.png" },

        // ── TEA & COFFEE ──────────────────────────────────────────
        { name: "Masala Chai", price: 8, category: "Tea & Coffee", rating: 4.8, prepTime: "3 mins", tags: ["Essential", "Hot"], image_url: "/uploads/masala_chai.png" },
        { name: "Hot Coffee", price: 30, category: "Tea & Coffee", rating: 4.5, prepTime: "3 mins", tags: ["Energising"], image_url: "/uploads/hot_coffee.png" },
    ];

    await MenuItem.insertMany(lunaMenuItems);
    console.log(`✓ Luna Cafe menu seeded successfully — ${lunaMenuItems.length} items added.`);
    await mongoose.disconnect();
  })
  .catch(err => {
    console.error('Error seeding Luna Cafe menu:', err.message);
    process.exit(1);
  });
