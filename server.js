require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const fs = require('fs');
const cors = require('cors');
const multer = require('multer');
const mongoose = require('mongoose');

const PORT = process.env.PORT || 3005;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/smartcanteen';
const BASE_URL = process.env.BASE_URL || `http://localhost:${PORT}`;
const UPLOAD_DIR = path.join(__dirname, 'public', 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// --- APP & SOCKET CONFIGURATION ---
const app = express();
const server = http.createServer(app);
// Initialize real-time communication via Socket.io
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// --- GLOBAL SYSTEM STATE ---
let kitchenStatus = 'Normal'; // 'Normal' or 'Busy'

// --- IMAGE UPLOAD SETUP ---
// Using Multer to store food images in the 'public/uploads' folder
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, UPLOAD_DIR);
  },
  filename: function (req, file, cb) {
    // Save files with a unique name based on timestamp
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: function (req, file, cb) {
    const allowed = ['.png', '.jpg', '.jpeg', '.gif'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (!allowed.includes(ext)) {
      return cb(new Error('Only image files are allowed')); 
    }
    cb(null, true);
  }
});

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

function formatMenuItem(item) {
  return {
    id: item._id,
    name: item.name,
    price: item.price,
    category: item.category,
    image_url: item.image_url,
    in_stock: item.in_stock ? 1 : 0,
    is_flash_sale: item.is_flash_sale || false,
    flash_sale_price: item.flash_sale_price || null
  };
}

// --- DATABASE CONNECTION ---
// Connecting to MongoDB using environment variables
mongoose.connect(MONGO_URI)
  .then(() => {
    console.log(`Connected to MongoDB at ${MONGO_URI}`);
    server.listen(PORT, () => {
      console.log(`Server running on ${BASE_URL}`);
    });
  })
  .catch(err => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });

// --- DATA SCHEMAS (Mongoose) ---

// Food Menu Schema
const menuItemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  category: { type: String, required: true },
  image_url: { type: String },
  in_stock: { type: Boolean, default: true },
  is_flash_sale: { type: Boolean, default: false },
  flash_sale_price: { type: Number }
});
const MenuItem = mongoose.model('MenuItem', menuItemSchema);

// Individual item within an order
const orderItemSchema = new mongoose.Schema({
  menu_item_id: { type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem', required: true },
  name: String, 
  price: Number,
  quantity: { type: Number, required: true }
});

// Full Order Schema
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

// --- MIDDLEWARE ---
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// --- API ROUTES ---

// 1. GET: Fetch all menu items for the student app
app.get('/api/menu', async (req, res) => {
    try {
        const items = await MenuItem.find();
        const formattedItems = items.map(formatMenuItem);
        res.json(formattedItems);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 1.1 GET: Fetch system status (Kitchen load, etc.)
app.get('/api/status', (req, res) => {
    res.json({ kitchen_status: kitchenStatus });
});

// 1.5 POST: Add a new food item (Admin Dashboard)
app.post('/api/menu', upload.single('image'), async (req, res) => {
    try {
        const { name, price, category } = req.body;
        const parsedPrice = parseFloat(price);

        if (!name || Number.isNaN(parsedPrice) || !category) {
            return res.status(400).json({ error: "Missing or invalid required fields" });
        }

        const image_url = req.file ? `${BASE_URL}/uploads/${req.file.filename}` : null;

        const newItem = new MenuItem({ name, price: parsedPrice, category, image_url });
        await newItem.save();
        
        const formattedItem = formatMenuItem(newItem);
        io.emit('menu_item_added', formattedItem);
        res.status(201).json({ success: true, item: formattedItem });
    } catch (err) {
        console.error("Insert error:", err);
        res.status(500).json({ error: err.message });
    }
});

// 2. POST: Submit a new customer order
app.post('/api/orders', async (req, res) => {
    try {
        const { table_number, items, payment_method } = req.body;
        
        if (!table_number || !Array.isArray(items) || items.length === 0 || !payment_method) {
            return res.status(400).json({ error: "Missing required fields" });
        }

        for (const item of items) {
            if (!item || !isValidObjectId(item.menu_item_id) || !Number.isFinite(item.quantity) || item.quantity <= 0 || !Number.isFinite(item.price)) {
                return res.status(400).json({ error: "Invalid order item data" });
            }
        }

        const total_price = items.reduce((sum, item) => sum + (Number(item.price) * Number(item.quantity)), 0);
        const payment_status = payment_method === 'Online' ? 'Paid' : 'Pending';
        
        const populatedItems = [];
        for (const item of items) {
            const menuDoc = await MenuItem.findById(item.menu_item_id);
            if (!menuDoc) {
                return res.status(404).json({ error: `Menu item not found: ${item.menu_item_id}` });
            }
            populatedItems.push({
                menu_item_id: item.menu_item_id,
                name: menuDoc.name,
                price: Number(item.price),
                quantity: Number(item.quantity)
            });
        }

        const newOrder = new Order({
            table_number,
            total_price,
            payment_method,
            payment_status,
            order_status: 'Pending',
            items: populatedItems
        });

        await newOrder.save();

        const formattedOrder = {
            id: newOrder._id,
            table_number: newOrder.table_number,
            total_price: newOrder.total_price,
            payment_method: newOrder.payment_method,
            payment_status: newOrder.payment_status,
            order_status: newOrder.order_status,
            items: newOrder.items
        };

        io.emit('new_order', formattedOrder);
        res.status(201).json({ success: true, order_id: newOrder._id });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 3. GET: Fetch all orders for the Admin Dashboard
app.get('/api/orders', async (req, res) => {
    try {
        const orders = await Order.find().sort({ created_at: -1 });
        const formattedOrders = orders.map(o => ({
            id: o._id,
            table_number: o.table_number,
            total_price: o.total_price,
            payment_method: o.payment_method,
            payment_status: o.payment_status,
            order_status: o.order_status,
            created_at: o.created_at,
            items: o.items.map(i => ({
                name: i.name,
                quantity: i.quantity,
                price: i.price
            }))
        }));
        res.json(formattedOrders);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 4. POST: Update order status (Mark as 'Ready' or 'Preparing')
app.post('/api/orders/:id/status', async (req, res) => {
    try {
        const { id } = req.params;
        const { order_status, payment_status } = req.body;
        
        if (!isValidObjectId(id)) {
            return res.status(400).json({ error: "Invalid order ID" });
        }

        const updates = {};
        if (order_status) updates.order_status = order_status;
        if (payment_status) updates.payment_status = payment_status;

        if (Object.keys(updates).length === 0) return res.status(400).json({ error: "No fields to update" });

        const updated = await Order.findByIdAndUpdate(id, updates, { new: true });
        if (!updated) {
            return res.status(404).json({ error: "Order not found" });
        }
        
        io.emit('order_updated', { id, order_status, payment_status });
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 5. POST: Update menu item availability (Mark as out of stock)
app.post('/api/menu/:id/stock', async (req, res) => {
    try {
        const { id } = req.params;
        const { in_stock } = req.body;

        if (!isValidObjectId(id)) {
            return res.status(400).json({ error: "Invalid menu item ID" });
        }

        const updated = await MenuItem.findByIdAndUpdate(id, { in_stock: in_stock ? true : false }, { new: true });
        if (!updated) {
            return res.status(404).json({ error: "Menu item not found" });
        }

        io.emit('menu_updated', { id, in_stock: updated.in_stock ? 1 : 0 });
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 5.1 POST: Toggle Flash Sale for a menu item
app.post('/api/menu/:id/flash-sale', async (req, res) => {
    try {
        const { id } = req.params;
        const { is_flash_sale, flash_sale_price } = req.body;

        if (!isValidObjectId(id)) {
            return res.status(400).json({ error: "Invalid menu item ID" });
        }

        const updated = await MenuItem.findByIdAndUpdate(id, { is_flash_sale: !!is_flash_sale, flash_sale_price }, { new: true });
        if (!updated) {
            return res.status(404).json({ error: "Menu item not found" });
        }

        io.emit('flash_sale_updated', { id, is_flash_sale: updated.is_flash_sale, flash_sale_price: updated.flash_sale_price });
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 6. PUT: Edit a menu item (name, price, category)
app.put('/api/menu/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { name, price, category } = req.body;

        if (!isValidObjectId(id)) {
            return res.status(400).json({ error: "Invalid menu item ID" });
        }

        const parsedPrice = price !== undefined ? parseFloat(price) : undefined;
        if (!name || !category || (price !== undefined && Number.isNaN(parsedPrice))) {
            return res.status(400).json({ error: "Missing or invalid fields" });
        }

        const updated = await MenuItem.findByIdAndUpdate(id, { name, price: parsedPrice, category }, { new: true });
        if (!updated) {
            return res.status(404).json({ error: "Menu item not found" });
        }

        res.json({ success: true, item: formatMenuItem(updated) });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 7. DELETE: Remove a menu item
app.delete('/api/menu/:id', async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidObjectId(id)) {
            return res.status(400).json({ error: "Invalid menu item ID" });
        }

        const deleted = await MenuItem.findByIdAndDelete(id);
        if (!deleted) {
            return res.status(404).json({ error: "Menu item not found" });
        }

        io.emit('menu_item_removed', id);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Admin frontend is now provided by the ui-system project.
app.get('/admin', (req, res) => {
    res.status(404).send('Admin frontend is not served from this server. Run the ui-system frontend at http://localhost:3000/admin');
});

// Root static page is deprecated because the Next.js ui-system frontend provides the UI.
app.get('/', (req, res) => {
    res.status(404).send('API server only. Run the ui-system frontend at http://localhost:3000');
});

io.on('connection', (socket) => {
    console.log('A user connected:', socket.id);
    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
    });
});


