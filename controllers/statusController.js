// In-memory kitchen status — could be upgraded to Redis or DB in production
let kitchenStatus = 'Normal';

/**
 * GET /api/status — Return current kitchen status.
 */
function getStatus(req, res) {
  res.json({ kitchen_status: kitchenStatus });
}

/**
 * POST /api/status — Update kitchen status (Normal / Busy).
 */
function setStatus(req, res) {
  const { status } = req.body;
  if (status === 'Normal' || status === 'Busy') {
    kitchenStatus = status;
    if (req.io) req.io.emit('kitchen_status_updated', { kitchen_status: kitchenStatus });
    return res.json({ success: true, kitchen_status: kitchenStatus });
  }
  res.status(400).json({ error: 'Invalid status. Use "Normal" or "Busy".' });
}

module.exports = { getStatus, setStatus };
