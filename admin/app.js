const express = require("express");
const path = require("node:path");
const crypto = require("node:crypto");
const config = require("./config");
const db = require("./db");
const store = require("./menu-store");
const { sendOrderEmail } = require("./email");

const app = express();
const sessions = new Map();
const ORDER_RATE_WINDOW_MS = 15 * 60 * 1000;
const ORDER_RATE_LIMIT = 15;
const LOGIN_RATE_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_RATE_LIMIT = 8;
const orderRate = new Map();
const loginRate = new Map();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.disable("x-powered-by");
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "same-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  res.setHeader("Content-Security-Policy",
    "default-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; object-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'");
  if (req.secure || req.headers["x-forwarded-proto"] === "https") {
    res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  }
  next();
});
app.use("/api/orders", (req, res, next) => {
  const origin = String(req.headers.origin || "");
  const allowed = new Set([String(process.env.MILANO_ORIGIN || "").trim(), "https://milano-pizza.uk"].filter(Boolean));
  if (origin && allowed.has(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  if (req.method === "OPTIONS") return res.sendStatus(origin && !allowed.has(origin) ? 403 : 204);
  if (origin && !allowed.has(origin)) return res.status(403).json({ ok: false, error: "Origin not allowed." });
  next();
});
app.use(express.json({ limit: "256kb" }));
app.use(express.urlencoded({ extended: false }));
app.use("/admin.css", express.static(path.join(__dirname, "public", "admin.css")));
app.use("/admin.js", express.static(path.join(__dirname, "public", "admin.js")));

function readCookie(req, name) {
  const raw = req.headers.cookie || "";
  for (const part of raw.split(";")) {
    const pieces = part.trim().split("=");
    if (pieces.shift() === name) return decodeURIComponent(pieces.join("="));
  }
  return "";
}

function getSession(req) {
  const id = readCookie(req, "admin_session");
  if (!id) return null;
  const session = sessions.get(id);
  if (!session) return null;
  if (session.expires < Date.now()) {
    sessions.delete(id);
    return null;
  }
  return { id, session };
}

function csrfToken(req) {
  const current = getSession(req);
  if (!current) return "";
  if (!current.session.csrf) {
    current.session.csrf = crypto.randomUUID();
    sessions.set(current.id, current.session);
  }
  return current.session.csrf;
}

function requireAdmin(req, res, next) {
  const current = getSession(req);
  if (!current) return res.redirect("/admin/login");
  req.adminSession = current;
  res.locals.csrfToken = csrfToken(req);
  res.locals.notificationCount = db.prepare("SELECT COUNT(*) AS count FROM notifications WHERE read_at IS NULL").get().count;
  res.locals.notificationLatestId = db.prepare("SELECT COALESCE(MAX(id), 0) AS id FROM notifications").get().id;
  next();
}

function verifyCsrf(req, res, next) {
  const current = getSession(req);
  const token = String(req.body._csrf || req.headers["x-csrf-token"] || "");
  if (!current || !current.session.csrf || !token) return res.status(403).send("Invalid CSRF token");
  const expected = Buffer.from(current.session.csrf);
  const supplied = Buffer.from(token);
  if (expected.length !== supplied.length || !crypto.timingSafeEqual(expected, supplied)) {
    return res.status(403).send("Invalid CSRF token");
  }
  next();
}

function clientIp(req) {
  return String(req.headers["x-forwarded-for"] || req.ip || req.socket.remoteAddress || "unknown").split(",")[0].trim();
}

function isRateLimited(map, key, limit, windowMs) {
  const now = Date.now();
  const entry = map.get(key);
  if (!entry || entry.reset < now) {
    map.set(key, { count: 1, reset: now + windowMs });
    return false;
  }
  entry.count += 1;
  return entry.count > limit;
}

function rateLimitOrder(req, res, next) {
  if (isRateLimited(orderRate, clientIp(req), ORDER_RATE_LIMIT, ORDER_RATE_WINDOW_MS)) {
    return res.status(429).json({ ok: false, error: "Too many order attempts. Please try again later." });
  }
  next();
}

function matchesPassword(value) {
  const supplied = Buffer.from(String(value));
  const expected = Buffer.from(String(config.password));
  if (!config.password || supplied.length !== expected.length) return false;
  return crypto.timingSafeEqual(supplied, expected);
}

function sessionCookie(req, value, maxAge) {
  const secure = req.secure || req.headers["x-forwarded-proto"] === "https" ? "; Secure" : "";
  return "admin_session=" + value + "; HttpOnly; SameSite=Strict; Path=/admin; Max-Age=" + maxAge + secure;
}

function stats() {
  const data = store.getData();
  const orders = db.prepare("SELECT COUNT(*) AS count FROM orders").get().count;
  const current = db.prepare("SELECT COUNT(*) AS count FROM orders WHERE status IN ('new', 'preparing')").get().count;
  return {
    categories: data.categories.length,
    items: data.categories.reduce((sum, category) => sum + category.items.length, 0),
    deals: (data.categories.find((category) => category.id === "deals") || { items: [] }).items.length,
    orders,
    current,
    published: store.isPublished()
  };
}

function availableMenuIds() {
  const data = store.getData();
  const ids = new Set();
  data.categories.forEach((category) => {
    category.items.forEach((item) => {
      if (item.available !== false) ids.add(String(item.id));
    });
  });
  return ids;
}

function orderFromRow(row) {
  return Object.assign(JSON.parse(row.data), {
    dbId: row.id,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  });
}

function splitOrders() {
  const rows = db.prepare("SELECT * FROM orders ORDER BY created_at DESC").all();
  const current = [];
  const previous = [];
  for (const row of rows) {
    const order = orderFromRow(row);
    if (order.status === "new" || order.status === "preparing") current.push(order);
    else previous.push(order);
  }
  return { current, previous };
}

function money(value) {
  return "£" + Number(value).toFixed(2);
}

function cleanTags(value) {
  return String(value || "")
    .split(",")
    .map((tag) => tag.trim())
    .filter((tag) => tag === "Veggie" || tag === "Spicy");
}

function cleanOrderOptions(value) {
  if (!value || typeof value !== "object") return undefined;
  const result = { kind: String(value.kind || "item").slice(0, 20) };
  if (Array.isArray(value.toppings)) {
    result.toppings = value.toppings.slice(0, 20).map((topping) => ({
      id: String(topping.id || "").slice(0, 80),
      name: String(topping.name || "").slice(0, 120),
      price: Number(topping.price) || 0
    }));
  }
  if (typeof value.note === "string") {
    result.note = value.note.trim().slice(0, 500);
  }
  if (Array.isArray(value.pizzas)) {
    result.pizzas = value.pizzas.slice(0, 6).map((pizza) => ({
      id: String(pizza.id || "").slice(0, 80),
      name: String(pizza.name || "").slice(0, 160),
      size: String(pizza.size || "").slice(0, 30)
    }));
  }
  if (Array.isArray(value.selections)) {
    result.selections = value.selections.slice(0, 20).map((selection) => ({
      label: String(selection.label || "").slice(0, 80),
      value: String(selection.value || "").slice(0, 160)
    }));
  }
  if (Array.isArray(value.included)) {
    result.included = value.included.slice(0, 20).map((label) => String(label).slice(0, 120));
  }
  return result;
}

function validImage(value) {
  return value === "" || /^[A-Za-z0-9_.-]+$/.test(value);
}

app.post("/api/orders", rateLimitOrder, async (req, res) => {
  const body = req.body || {};
  const reference = String(body.reference || body.ref || "").trim();
  const total = Number(body.total);
  const items = Array.isArray(body.items) ? body.items : [];

  if (!reference || reference.length > 60 || !Number.isFinite(total) || total < 0 || !items.length) {
    return res.status(400).json({ ok: false, error: "Invalid order payload." });
  }

  const availableIds = availableMenuIds();
  if (items.some((item) => !availableIds.has(String(item.id || "")))) {
    return res.status(409).json({ ok: false, error: "One or more items are no longer available." });
  }

  const createdAt = String(body.createdAt || new Date().toISOString());
  const cleanItems = items.slice(0, 100).map((item) => ({
    id: String(item.id || "").slice(0, 80),
    name: String(item.name || "").slice(0, 160),
    qty: Math.max(1, Math.min(99, Number(item.qty) || 1)),
    price: Number(item.price) || 0,
    unitPrice: Number(item.unitPrice || item.price) || 0,
    lineTotal: Number(item.lineTotal || item.price * (Number(item.qty) || 1)) || 0,
    options: cleanOrderOptions(item.options)
  }));
  const data = {
    reference,
    customer: {
      name: String(body.customerName || body.name || "").trim().slice(0, 120),
      phone: String(body.customerPhone || body.phone || "").trim().slice(0, 60),
      email: String(body.customerEmail || body.email || "").trim().slice(0, 160),
      address: String(body.address || "").trim().slice(0, 240),
      postcode: String(body.postcode || "").trim().slice(0, 20),
      notes: String(body.notes || "").trim().slice(0, 800)
    },
    service: String(body.service || "Collection").trim().slice(0, 40),
    eta: String(body.eta || "").trim().slice(0, 40),
    payment: String(body.payment || "Demo — no payment taken").trim().slice(0, 120),
    total: Math.round(total * 100) / 100,
    items: cleanItems
  };

  const existing = db.prepare("SELECT id FROM orders WHERE ref = ?").get(reference);
  if (existing) return res.status(200).json({ ok: true, id: existing.id, ref: reference, duplicate: true });

  const result = db.prepare(
    "INSERT INTO orders (ref, status, created_at, updated_at, data) VALUES (?, 'new', ?, ?, ?)"
  ).run(reference, createdAt, createdAt, JSON.stringify(data));
  const orderId = Number(result.lastInsertRowid);
  const now = new Date().toISOString();
  const message = "New order " + reference + " — " + money(data.total) +
    " (" + data.service + ") from " + (data.customer.name || "a customer");
  db.prepare(
    "INSERT INTO notifications (order_id, message, created_at) VALUES (?, ?, ?)"
  ).run(orderId, message, now);

  const emailSent = await sendOrderEmail(data);
  return res.status(201).json({ ok: true, id: orderId, ref: reference, emailSent });
});

app.get("/", (req, res) => res.redirect("/admin"));

app.get("/admin/login", (req, res) => {
  if (getSession(req)) return res.redirect("/admin");
  res.render("login", { title: "Admin login", error: null, passwordConfigured: !!config.password });
});

app.post("/admin/login", (req, res) => {
  if (!config.password) {
    return res.status(503).render("login", { title: "Admin login", error: "Admin password is not configured.", passwordConfigured: false });
  }
  const ip = clientIp(req);
  if (isRateLimited(loginRate, ip, LOGIN_RATE_LIMIT, LOGIN_RATE_WINDOW_MS)) {
    return res.status(429).render("login", {
      title: "Admin login",
      error: "Too many failed login attempts. Please try again later.",
      passwordConfigured: true
    });
  }
  if (!matchesPassword(req.body.password || "")) {
    return res.status(401).render("login", { title: "Admin login", error: "Incorrect password.", passwordConfigured: true });
  }
  loginRate.delete(ip);
  const id = crypto.randomUUID();
  sessions.set(id, { expires: Date.now() + config.sessionTtl, csrf: crypto.randomUUID() });
  res.setHeader("Set-Cookie", sessionCookie(req, id, Math.floor(config.sessionTtl / 1000)));
  res.redirect("/admin");
});

app.post("/admin/logout", requireAdmin, verifyCsrf, (req, res) => {
  sessions.delete(req.adminSession.id);
  res.setHeader("Set-Cookie", sessionCookie(req, "", 0));
  res.redirect("/admin/login");
});

app.get("/admin", requireAdmin, (req, res) => {
  res.render("dashboard", {
    title: "Dashboard",
    stats: stats(),
    published: req.query.published === "1"
  });
});

app.get("/admin/menu", requireAdmin, (req, res) => {
  const data = store.getData();
  res.render("menu", {
    title: "Menu",
    categories: data.categories,
    saved: req.query.saved === "1",
    deleted: req.query.deleted === "1",
    availability: req.query.availability === "1"
  });
});

app.get("/admin/menu/:id", requireAdmin, (req, res) => {
  const found = store.findItem(req.params.id);
  if (!found) return res.status(404).send("Menu item not found");
  res.render("menu-edit", {
    title: "Edit " + found.item.name,
    category: found.category,
    item: found.item,
    error: null
  });
});

app.post("/admin/menu/:id", requireAdmin, verifyCsrf, (req, res) => {
  const found = store.findItem(req.params.id);
  if (!found) return res.status(404).send("Menu item not found");

  const name = String(req.body.name || "").trim();
  const desc = String(req.body.desc || "").trim();
  const rawDelivery = req.body.priceDelivery === undefined || req.body.priceDelivery === "" ? req.body.price : req.body.priceDelivery;
  const rawCollection = req.body.priceCollection === undefined || req.body.priceCollection === "" ? req.body.price : req.body.priceCollection;
  const priceDelivery = Number(rawDelivery);
  const priceCollection = Number(rawCollection);
  const img = String(req.body.img || "").trim();
  const available = req.body.available === "on";
  const wasAvailable = found.item.available !== false;
  const error = [];

  if (!name || name.length > 120) error.push("Name is required and must be 120 characters or fewer.");
  if (!desc || desc.length > 400) error.push("Description is required and must be 400 characters or fewer.");
  if (!Number.isFinite(priceDelivery) || priceDelivery < 0 || priceDelivery > 10000) error.push("Delivery price must be between 0 and 10000.");
  if (!Number.isFinite(priceCollection) || priceCollection < 0 || priceCollection > 10000) error.push("Collection price must be between 0 and 10000.");
  if (!validImage(img)) error.push("Image must be a filename without a path.");

  if (error.length) {
    return res.status(400).render("menu-edit", {
      title: "Edit " + found.item.name,
      category: found.category,
      item: Object.assign({}, found.item, {
        name,
        desc,
        price: rawDelivery,
        priceDelivery: rawDelivery,
        priceCollection: rawCollection,
        img,
        tags: cleanTags(req.body.tags),
        popular: req.body.popular === "on",
        available
      }),
      error: error.join(" ")
    });
  }

  found.item.name = name;
  found.item.desc = desc;
  found.item.priceDelivery = Math.round(priceDelivery * 100) / 100;
  found.item.priceCollection = Math.round(priceCollection * 100) / 100;
  found.item.price = found.item.priceDelivery;
  found.item.img = img;
  found.item.tags = cleanTags(req.body.tags);
  if (found.item.tags.length === 0) delete found.item.tags;
  if (req.body.popular === "on") found.item.popular = true;
  else delete found.item.popular;
  found.item.available = available;

  store.saveData(found.data);
  if (wasAvailable !== available) store.publish();
  res.redirect("/admin/menu?saved=1");
});

app.post("/admin/menu/:id/availability", requireAdmin, verifyCsrf, (req, res) => {
  const found = store.findItem(req.params.id);
  if (!found) return res.status(404).send("Menu item not found");
  found.item.available = req.body.available !== "0" && req.body.available !== "false";
  store.saveData(found.data);
  store.publish();
  res.redirect("/admin/menu?availability=1");
});

app.post("/admin/menu/:id/delete", requireAdmin, verifyCsrf, (req, res) => {
  const found = store.findItem(req.params.id);
  if (!found) return res.status(404).send("Menu item not found");
  const index = found.category.items.indexOf(found.item);
  if (index === -1) return res.status(404).send("Menu item not found");
  found.category.items.splice(index, 1);
  store.saveData(found.data);
  store.publish();
  res.redirect("/admin/menu?deleted=1");
});

app.post("/admin/publish", requireAdmin, verifyCsrf, (req, res) => {
  store.publish();
  res.redirect("/admin?published=1");
});

app.get("/admin/api/notifications", requireAdmin, (req, res) => {
  const unread = db.prepare("SELECT COUNT(*) AS count FROM notifications WHERE read_at IS NULL").get().count;
  const items = db.prepare(
    "SELECT id, order_id, message, created_at, read_at FROM notifications ORDER BY id DESC LIMIT 8"
  ).all();
  res.json({ unread, latestId: items.length ? items[0].id : 0, items });
});

app.get("/admin/notifications", requireAdmin, (req, res) => {
  const items = db.prepare("SELECT * FROM notifications ORDER BY id DESC LIMIT 50").all();
  res.render("notifications", {
    title: "Order alerts",
    items,
    marked: req.query.marked === "1"
  });
});

app.post("/admin/notifications/read", requireAdmin, verifyCsrf, (req, res) => {
  db.prepare("UPDATE notifications SET read_at = ? WHERE read_at IS NULL").run(new Date().toISOString());
  res.redirect("/admin/notifications?marked=1");
});

app.get("/admin/orders", requireAdmin, (req, res) => {
  const split = splitOrders();
  res.render("orders", {
    title: "Orders",
    current: split.current,
    previous: split.previous,
    updated: req.query.updated === "1",
    money
  });
});

app.get("/admin/orders/:id", requireAdmin, (req, res) => {
  const row = db.prepare("SELECT * FROM orders WHERE id = ?").get(req.params.id);
  if (!row) return res.status(404).send("Order not found");
  res.render("order-detail", {
    title: "Order " + row.ref,
    order: orderFromRow(row),
    updated: req.query.updated === "1",
    money
  });
});

app.post("/admin/orders/:id/status", requireAdmin, verifyCsrf, (req, res) => {
  const status = String(req.body.status || "");
  if (!["new", "preparing", "completed", "cancelled"].includes(status)) {
    return res.status(400).send("Invalid status");
  }
  db.prepare("UPDATE orders SET status = ?, updated_at = ? WHERE id = ?").run(
    status,
    new Date().toISOString(),
    req.params.id
  );
  res.redirect("/admin/orders/" + req.params.id + "?updated=1");
});

app.use((req, res) => res.status(404).send("Not found"));

module.exports = app;
