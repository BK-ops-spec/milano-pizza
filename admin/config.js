const path = require("node:path");

module.exports = {
  port: Number(process.env.ADMIN_PORT || 3001),
  socket: process.env.ADMIN_SOCKET || "",
  password: process.env.ADMIN_PASSWORD || "",
  publicDir: process.env.MILANO_PUBLIC_DIR || "/home/bsris/milano-pizza",
  dbFile: process.env.ADMIN_DB_FILE || path.join(__dirname, "data", "admin.sqlite"),
  sessionTtl: 1000 * 60 * 60 * 8,
  orderRetentionMs: Number(process.env.ADMIN_ORDER_RETENTION_MS || 24 * 60 * 60 * 1000),
  brevoApiKey: process.env.BREVO_API_KEY || "",
  brevoSenderEmail: process.env.BREVO_SENDER_EMAIL || "",
  brevoSenderName: process.env.BREVO_SENDER_NAME || "Milano Pizza — Mile End",
  brevoReplyToEmail: process.env.BREVO_REPLY_TO_EMAIL || process.env.BREVO_SENDER_EMAIL || "",
  brevoTimeoutMs: Number(process.env.BREVO_EMAIL_TIMEOUT_MS || 5000)
};
