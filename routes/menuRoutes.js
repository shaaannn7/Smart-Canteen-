const express = require('express');
const router = express.Router();
const asyncHandler = require('../middlewares/asyncHandler');
const upload = require('../middlewares/upload');
const { validateObjectId } = require('../middlewares/validate');
const menuController = require('../controllers/menuController');

// GET  /api/menu            — List all menu items
router.get('/', asyncHandler(menuController.getAllMenuItems));

// POST /api/menu            — Add a new menu item (with image)
router.post('/', upload.single('image'), asyncHandler(menuController.addMenuItem));

// PUT  /api/menu/:id        — Edit an existing menu item
router.put('/:id', validateObjectId, asyncHandler(menuController.editMenuItem));

// DELETE /api/menu/:id      — Remove a menu item
router.delete('/:id', validateObjectId, asyncHandler(menuController.deleteMenuItem));

// POST /api/menu/:id/stock  — Toggle in-stock status
router.post('/:id/stock', validateObjectId, asyncHandler(menuController.toggleStock));

// POST /api/menu/:id/flash-sale — Toggle flash sale
router.post('/:id/flash-sale', validateObjectId, asyncHandler(menuController.toggleFlashSale));

module.exports = router;
