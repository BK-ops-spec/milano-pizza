const db = require("./db");
const config = require("./config");

function deleteExpiredOrders(now = Date.now()) {
  const cutoff = new Date(now - config.orderRetentionMs).toISOString();
  const result = db.prepare(
    "DELETE FROM orders WHERE status IN ('completed', 'cancelled') AND updated_at < ?"
  ).run(cutoff);
  db.prepare("DELETE FROM notifications WHERE order_id NOT IN (SELECT id FROM orders)").run();
  return result.changes;
}

function startOrderCleanup() {
  deleteExpiredOrders();
  const timer = setInterval(() => deleteExpiredOrders(), config.orderRetentionMs);
  timer.unref();
  return timer;
}

module.exports = { deleteExpiredOrders, startOrderCleanup };
