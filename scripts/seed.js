require('dotenv').config();
const mongoose = require('mongoose');
const MenuItem = require('../backend/models/MenuItem');
const Order = require('../backend/models/Order');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/smartcanteen';

// --- SEEDING LOGIC ---
// Connects to MongoDB and inserts initial dummy food items for testing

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

    const dummyItems = [
        // SNACKS
        { name: "Crispy Samosa", price: 15, category: "Snacks", rating: 4.8, prepTime: "5 mins", tags: ["Bestseller", "Quick"], image_url: "/uploads/crispy_samosa.png" },
        { name: "Indori Poha", price: 25, category: "Snacks", rating: 4.6, prepTime: "5 mins", tags: ["Healthy", "Quick"], image_url: "/uploads/indori_poha.png" },
        { name: "Masala Vada Pav", price: 20, category: "Snacks", rating: 4.7, prepTime: "3 mins", tags: ["Bestseller", "Spicy"], image_url: "/uploads/masala_vada_pav.png" },
        { name: "Bombay Sandwich", price: 45, category: "Snacks", rating: 4.4, prepTime: "8 mins", tags: ["Classic"], image_url: "/uploads/bombay_sandwich.png" },
        { name: "Classic Fries", price: 50, category: "Snacks", rating: 4.2, prepTime: "10 mins", tags: ["Kids Favorite"], image_url: "/uploads/classic_fries.png" },
        { name: "Masala Tea", price: 10, category: "Snacks", rating: 4.9, prepTime: "2 mins", tags: ["Essential"], image_url: "/uploads/masala_tea.png" },

        // MEALS
        { name: "Standard Veg Thali", price: 90, category: "Meals", rating: 4.5, prepTime: "15 mins", tags: ["Full Meal"], image_url: "/uploads/veg_thali.png" },
        { name: "Dal Khichdi", price: 60, category: "Meals", rating: 4.7, prepTime: "12 mins", tags: ["Light", "Healthy"], image_url: "/uploads/dal_khichdi.png" },
        { name: "Paneer Rice Bowl", price: 100, category: "Meals", rating: 4.6, prepTime: "15 mins", tags: ["Protein Rich"], image_url: "/uploads/paneer_rice_bowl.png" },
        { name: "Rajma Chawal", price: 75, category: "Meals", rating: 4.8, prepTime: "10 mins", tags: ["Bestseller", "Comfort"], image_url: "/uploads/rajma_chawal.png" },
        { name: "Chole Bhature", price: 80, category: "Meals", rating: 4.7, prepTime: "15 mins", tags: ["Hearty"], image_url: "/uploads/chole_bhature.png" },
        { name: "Egg Curry Meal", price: 90, category: "Meals", rating: 4.4, prepTime: "15 mins", tags: ["Protein Plus"], image_url: "/uploads/egg_curry_meal.png" },

        // FAST FOOD
        { name: "Cheesy Veg Burger", price: 55, category: "Fast Food", rating: 4.3, prepTime: "10 mins", tags: ["Popular"], image_url: "/uploads/cheesy_veg_burger.png" },
        { name: "Personal Veg Pizza", price: 99, category: "Fast Food", rating: 4.5, prepTime: "20 mins", tags: ["Treat"], image_url: "/uploads/veg_pizza.png" },
        { name: "Veg Hakka Noodles", price: 70, category: "Fast Food", rating: 4.4, prepTime: "12 mins", tags: ["Quick"], image_url: "/uploads/veg_hakka_noodles.png" },
        { name: "Steamed Momos (6pc)", price: 40, category: "Fast Food", rating: 4.6, prepTime: "8 mins", tags: ["Light Snack"], image_url: "/uploads/steamed_momos.png" },
        { name: "Schezwan Roll", price: 60, category: "Fast Food", rating: 4.2, prepTime: "10 mins", tags: ["Spicy"], image_url: "/uploads/schezwan_roll.png" },
        { name: "Creamy White Pasta", price: 85, category: "Fast Food", rating: 4.3, prepTime: "15 mins", tags: ["Cheesy"], image_url: "/uploads/veg_hakka_noodles.png" },

        // HEALTHY
        { name: "Fresh Fruit Bowl", price: 50, category: "Healthy", rating: 4.8, prepTime: "5 mins", tags: ["Vitamins", "Fresh"], image_url: "/uploads/veg_thali.png" },
        { name: "Sprout Salad", price: 35, category: "Healthy", rating: 4.6, prepTime: "5 mins", tags: ["High Protein"], image_url: "/uploads/indori_poha.png" },
        { name: "Oats with Berries", price: 40, category: "Healthy", rating: 4.5, prepTime: "7 mins", tags: ["Fiber Rich"], image_url: "/uploads/paneer_rice_bowl.png" },
        { name: "Grilled Veggie Platter", price: 70, category: "Healthy", rating: 4.4, prepTime: "15 mins", tags: ["Keto Friendly"], image_url: "/uploads/veg_pizza.png" },
        { name: "Mixed Veg Clear Soup", price: 40, category: "Healthy", rating: 4.7, prepTime: "10 mins", tags: ["Low Calorie"], image_url: "/uploads/dal_khichdi.png" },
        { name: "Lemon Green Tea", price: 20, category: "Healthy", rating: 4.5, prepTime: "2 mins", tags: ["Antioxidant"], image_url: "/uploads/masala_tea.png" },

        // DRINKS
        { name: "Cold Coffee", price: 40, category: "Drinks", rating: 4.6, prepTime: "5 mins", tags: ["Refreshing"], image_url: "/uploads/masala_tea.png" },
        { name: "Mango Lassi", price: 35, category: "Drinks", rating: 4.8, prepTime: "5 mins", tags: ["Traditional"], image_url: "/uploads/masala_tea.png" },
        { name: "Fresh Lime Soda", price: 30, category: "Drinks", rating: 4.7, prepTime: "3 mins", tags: ["Quick"], image_url: "/uploads/masala_tea.png" },
        { name: "Iced Oreo Shake", price: 65, category: "Drinks", rating: 4.4, prepTime: "8 mins", tags: ["Sweet Treat"], image_url: "/uploads/masala_tea.png" },
        { name: "Masala Coke", price: 25, category: "Drinks", rating: 4.5, prepTime: "2 mins", tags: ["Tangy"], image_url: "/uploads/masala_tea.png" },
        { name: "Spiced Buttermilk", price: 15, category: "Drinks", rating: 4.9, prepTime: "2 mins", tags: ["Probiotic"], image_url: "/uploads/masala_tea.png" },

        // COMBO MEALS
        { name: "Burger & Fries Combo", price: 90, category: "Combo Meals", rating: 4.6, prepTime: "12 mins", tags: ["Value Deal"], image_url: "/uploads/cheesy_veg_burger.png" },
        { name: "Thali with Lassi", price: 100, category: "Combo Meals", rating: 4.8, prepTime: "15 mins", tags: ["Best Seller"], image_url: "/uploads/veg_thali.png" },
        { name: "Pizza & Drink Combo", price: 100, category: "Combo Meals", rating: 4.5, prepTime: "20 mins", tags: ["Party Pack"], image_url: "/uploads/veg_pizza.png" },
        { name: "Indo-Chinese Combo", price: 95, category: "Combo Meals", rating: 4.4, prepTime: "15 mins", tags: ["Exotic"], image_url: "/uploads/veg_hakka_noodles.png" },
        { name: "Sandwich & Coffee", price: 75, category: "Combo Meals", rating: 4.7, prepTime: "10 mins", tags: ["Breakfast Deal"], image_url: "/uploads/bombay_sandwich.png" }
    ];

    await MenuItem.insertMany(dummyItems);
    console.log("Database seeded successfully with dummy menu items.");
    
    mongoose.connection.close();
  })
  .catch(err => console.error('MongoDB connection error:', err));
