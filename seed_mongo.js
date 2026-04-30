const mongoose = require('mongoose');

// --- DATABASE SCHEMAS ---
// These define the structure of the data stored in MongoDB

const menuItemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  category: { type: String, required: true },
  image_url: { type: String },
  in_stock: { type: Boolean, default: true }
});
const MenuItem = mongoose.model('MenuItem', menuItemSchema);

const orderItemSchema = new mongoose.Schema({
  menu_item_id: { type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem', required: true },
  name: String,
  price: Number,
  quantity: { type: Number, required: true }
});

const orderSchema = new mongoose.Schema({
  table_number: { type: String, required: true },
  total_price: { type: Number, required: true },
  payment_method: { type: String, required: true },
  payment_status: { type: String, default: 'Pending' },
  order_status: { type: String, default: 'Pending' },
  items: [orderItemSchema],
  created_at: { type: Date, default: Date.now }
});
const Order = mongoose.model('Order', orderSchema);

// --- SEEDING LOGIC ---
// Connects to MongoDB and inserts initial dummy food items for testing

mongoose.connect('mongodb://127.0.0.1:27017/smartcanteen')
  .then(async () => {
    console.log('Connected to MongoDB Compass locally');
    
    // Drop existing collections for a fresh setup
    try {
        await MenuItem.collection.drop();
        await Order.collection.drop();
    } catch (e) {
        // Ignore drop errors if collections don't exist
    }

    const dummyItems = [
        { name: "The Burger Joint", price: 299, category: "Fast Food", image_url: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=1000&auto=format&fit=crop" },
        { name: "Salad Station", price: 199, category: "Healthy", image_url: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=1000&auto=format&fit=crop" },
        { name: "Pizza Paradise", price: 149, category: "Fast Food", image_url: "https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=1000&auto=format&fit=crop" },
        { name: "Curry House", price: 449, category: "Meals", image_url: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?q=80&w=1000&auto=format&fit=crop" },
        { name: "Juice Bar", price: 99, category: "Drinks", image_url: "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?q=80&w=1000&auto=format&fit=crop" }
    ];

    await MenuItem.insertMany(dummyItems);
    console.log("Database seeded successfully with dummy menu items.");
    
    mongoose.connection.close();
  })
  .catch(err => console.error('MongoDB connection error:', err));
