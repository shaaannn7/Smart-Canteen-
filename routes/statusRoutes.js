const express = require('express');
const router = express.Router();
const statusController = require('../controllers/statusController');

// GET  /api/status — Get current kitchen status
router.get('/', statusController.getStatus);

// POST /api/status — Update kitchen status
router.post('/', statusController.setStatus);

module.exports = router;
