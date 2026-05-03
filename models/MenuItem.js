const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  category: { type: String, required: true },
  image_url: { type: String },
  in_stock: { type: Number, default: 1 }, // Using 1/0 for easier state management
  is_flash_sale: { type: Boolean, default: false },
  flash_sale_price: { type: Number },
  rating: { type: Number, default: 4.5 },
  prepTime: { type: String, default: '15 mins' },
  tags: [{ type: String }]
});

module.exports = mongoose.model('MenuItem', menuItemSchema);
