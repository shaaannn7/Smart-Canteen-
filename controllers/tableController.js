const Order = require('../models/Order');

/**
 * GET /api/tables
 * 
 * Returns status of all tables based on active orders.
 * A table is 'Occupied' if it has a 'Pending' or 'Preparing' order.
 */
async function getTableStatuses(req, res) {
  // Define total number of tables (matching frontend)
  const totalTables = 10;
  
  // Find tables with active orders
  const activeOrders = await Order.find({
    order_status: { $in: ['Pending', 'Preparing'] }
  }).distinct('table_number');

  const tables = [];
  for (let i = 1; i <= totalTables; i++) {
    const tableId = i.toString();
    tables.push({
      id: tableId,
      status: activeOrders.includes(tableId) ? 'occupied' : 'available'
    });
  }

  res.json(tables);
}

module.exports = { getTableStatuses };
