const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");

const root = __dirname;
const publicCopy = "/tmp/milano-admin-test-public";
const dbFile = "/tmp/milano-admin-test.sqlite";
const socket = "/tmp/milano-admin-test.sock";

fs.rmSync(publicCopy, { recursive: true, force: true });
fs.rmSync(dbFile, { force: true });
fs.rmSync(socket, { force: true });
fs.cpSync("/home/bsris/milano-pizza", publicCopy, { recursive: true });

process.env.MILANO_PUBLIC_DIR = publicCopy;
process.env.ADMIN_DB_FILE = dbFile;
process.env.ADMIN_SOCKET = socket;
process.env.ADMIN_PASSWORD = "testpass";
process.env.BREVO_API_KEY = "xkeysib-test";
process.env.BREVO_SENDER_EMAIL = "orders@milanopizza.test";
process.env.BREVO_SENDER_NAME = "Milano Pizza";
process.env.BREVO_REPLY_TO_EMAIL = "hello@milanopizza.test";

const app = require("./app");
const db = require("./db");
const { deleteExpiredOrders } = require("./order-cleanup");

const brevoCalls = [];
global.fetch = async (url, options) => {
  brevoCalls.push({ url, options });
  return { ok: true, status: 202 };
};

function request(method, urlPath, body, cookie, json, extraHeaders) {
  return new Promise((resolve, reject) => {
    const payload = body ? (json ? JSON.stringify(body) : new URLSearchParams(body).toString()) : "";
    const headers = Object.assign({}, extraHeaders || {});
    if (payload) {
      headers["content-type"] = json ? "application/json" : "application/x-www-form-urlencoded";
      headers["content-length"] = Buffer.byteLength(payload);
    }
    if (cookie) headers.cookie = cookie;
    const req = http.request({ socketPath: socket, method, path: urlPath, headers }, (res) => {
      const chunks = [];
      res.on("data", (chunk) => chunks.push(chunk));
      res.on("end", () => {
        resolve({
          status: res.statusCode,
          headers: res.headers,
          location: res.headers.location || "",
          setCookie: res.headers["set-cookie"] ? res.headers["set-cookie"][0] : "",
          cors: res.headers["access-control-allow-origin"] || "",
          body: Buffer.concat(chunks).toString()
        });
      });
    });
    req.on("error", reject);
    if (payload) req.write(payload);
    req.end();
  });
}

function csrf(html) {
  const match = String(html).match(/name="_csrf" value="([^"]+)"/);
  return match ? match[1] : "";
}

function check(name, condition) {
  if (!condition) throw new Error("FAILED: " + name);
  console.log("ok - " + name);
}

function orderPayloadTemplate() {
  return {
    reference: "MP-9001",
    customerName: "Alex Taylor",
    customerPhone: "07700 900123",
    customerEmail: "alex@example.com",
    address: "8 Grove Road",
    postcode: "E3 5AX",
    notes: "No onion",
    payment: "card",
    service: "Delivery",
    eta: "45–60 min",
    total: 16.99,
    createdAt: new Date().toISOString(),
    items: [{
      id: "margherita",
      name: "Margherita",
      qty: 2,
      price: 8.49,
      lineTotal: 16.98,
      options: {
        kind: "pizza",
        toppings: [{ id: "extra-cheese", name: "Extra cheese", price: 1 }],
        note: "No onion, BBQ sauce instead"
      }
    }]
  };
}

(async () => {
  const server = app.listen(socket);
  await new Promise((resolve) => server.once("listening", resolve));

  const unauth = await request("GET", "/admin");
  check("admin redirects when not logged in", unauth.status === 302 && unauth.location === "/admin/login");

  const loginPage = await request("GET", "/admin/login");
  check("login page renders", loginPage.status === 200 && loginPage.body.includes("Admin login"));

  const badLogin = await request("POST", "/admin/login", { password: "wrong" });
  check("wrong password rejected", badLogin.status === 401 && badLogin.body.includes("Incorrect password"));

  const goodLogin = await request("POST", "/admin/login", { password: "testpass" });
  const cookie = goodLogin.setCookie.split(";")[0];
  check("correct password logs in", goodLogin.status === 302 && goodLogin.location === "/admin" && cookie.startsWith("admin_session="));

  const secureLogin = await request("POST", "/admin/login", { password: "testpass" }, null, false, {
    "x-forwarded-for": "203.0.113.45",
    "x-forwarded-proto": "https"
  });
  check("login cookie is Secure over HTTPS", secureLogin.setCookie.includes("; Secure"));

  const rateLimitIp = "203.0.113.44";
  for (let i = 0; i < 8; i += 1) {
    await request("POST", "/admin/login", { password: "wrong" }, null, false, { "x-forwarded-for": rateLimitIp });
  }
  const rateLimitedLogin = await request("POST", "/admin/login", { password: "testpass" }, null, false, {
    "x-forwarded-for": rateLimitIp
  });
  check("login is rate limited after repeated failures", rateLimitedLogin.status === 429);

  const dashboard = await request("GET", "/admin", null, cookie);
  check("dashboard renders", dashboard.status === 200 && dashboard.body.includes("Dashboard"));
  check("dashboard has security headers",
    dashboard.headers["x-content-type-options"] === "nosniff" &&
    dashboard.headers["x-frame-options"] === "DENY" &&
    String(dashboard.headers["content-security-policy"] || "").includes("default-src 'self'"));
  check("dashboard includes CSRF token", !!csrf(dashboard.body));

  const menu = await request("GET", "/admin/menu", null, cookie);
  check("menu list renders", menu.status === 200 && menu.body.includes("Margherita"));
  const menuCsrf = csrf(menu.body);

  const editPage = await request("GET", "/admin/menu/margherita", null, cookie);
  check("edit form renders", editPage.status === 200 && editPage.body.includes("Edit item"));
  check("edit form has delivery and collection prices",
    editPage.body.includes('name="priceDelivery"') && editPage.body.includes('name="priceCollection"'));
  const editCsrf = csrf(editPage.body);

  const saveNoCsrf = await request("POST", "/admin/menu/margherita", {
    name: "Test Margherita", desc: "Test description", priceDelivery: "4.25", priceCollection: "3.75", img: "margherita.jpg"
  }, cookie);
  check("edit rejects missing CSRF", saveNoCsrf.status === 403);

  const save = await request("POST", "/admin/menu/margherita", {
    _csrf: editCsrf,
    name: "Test Margherita",
    desc: "Test description",
    price: "4.25",
    priceDelivery: "4.25",
    priceCollection: "3.75",
    img: "margherita.jpg",
    tags: "Veggie, Spicy",
    popular: "on",
    available: "on"
  }, cookie);
  check("edit saves", save.status === 302 && save.location === "/admin/menu?saved=1");

  const publish = await request("POST", "/admin/publish", { _csrf: menuCsrf }, cookie);
  check("publish redirects", publish.status === 302 && publish.location === "/admin?published=1");

  const published = fs.readFileSync(path.join(publicCopy, "js", "menu-data.js"), "utf8");
  check("publish writes public menu", published.includes("Test Margherita") && published.includes("4.25"));
  check("published menu includes both prices",
    published.includes('"priceDelivery": 4.25') && published.includes('"priceCollection": 3.75'));
  check("published menu includes configurable options",
    published.includes('"id": "extra-cheese"') &&
    published.includes('"id": "meal-for-2"') &&
    published.includes('"id": "jumbo-platter"'));

  const customerApp = fs.readFileSync(path.join(publicCopy, "js", "app.js"), "utf8");
  check("customer app has customise controls",
    customerApp.includes("openCustomise") &&
    customerApp.includes("data-topping-id") &&
    customerApp.includes("data-deal-pizza") &&
    customerApp.includes('name="burger-note"'));

  const sw = fs.readFileSync(path.join(publicCopy, "sw.js"), "utf8");
  check("publish bumps service worker cache", sw.includes("milano-runtime-v3"));

  const unavailable = await request("POST", "/admin/menu/hawaiian/availability", { available: "0", _csrf: menuCsrf }, cookie);
  check("marking item unavailable redirects", unavailable.status === 302 &&
    unavailable.location === "/admin/menu?availability=1");

  const unavailableMenu = fs.readFileSync(path.join(publicCopy, "js", "menu-data.js"), "utf8");
  check("unavailable item is published with flag", unavailableMenu.includes('"id": "hawaiian"') &&
    /"id": "hawaiian"[\s\S]{0,300}"available": false/.test(unavailableMenu));

  const blockedOrder = await request("POST", "/api/orders", Object.assign({}, orderPayloadTemplate(), {
    reference: "MP-BLOCKED",
    items: [{ id: "hawaiian", name: "Hawaiian", qty: 1, price: 3.5, lineTotal: 3.5 }]
  }), null, true);
  check("unavailable item cannot be ordered", blockedOrder.status === 409);

  const availableAgain = await request("POST", "/admin/menu/hawaiian/availability", { available: "1", _csrf: menuCsrf }, cookie);
  check("item can be marked available again", availableAgain.status === 302);

  const deleted = await request("POST", "/admin/menu/turkey-ham-mushroom/delete", { _csrf: menuCsrf }, cookie);
  check("deleting item redirects", deleted.status === 302 && deleted.location === "/admin/menu?deleted=1");

  const afterDelete = fs.readFileSync(path.join(publicCopy, "js", "menu-data.js"), "utf8");
  check("deleted item removed from customer menu", !afterDelete.includes('"id": "turkey-ham-mushroom"'));

  const emptyOrders = await request("GET", "/admin/orders", null, cookie);
  check("orders page renders empty state", emptyOrders.status === 200 &&
    emptyOrders.body.includes("No current orders") && emptyOrders.body.includes("No previous orders yet"));

  const orderPayload = orderPayloadTemplate();
  const badOrigin = await request("POST", "/api/orders", orderPayload, null, true, { origin: "https://evil.example" });
  check("order rejects bad origin", badOrigin.status === 403);

  const created = await request("POST", "/api/orders", orderPayload, null, true, { origin: "https://milano-pizza.uk" });
  check("customer order is posted to admin", created.status === 201 &&
    created.body.includes('"ok":true') && created.cors === "https://milano-pizza.uk");

  const brevoCall = brevoCalls.find((call) => call.url === "https://api.brevo.com/v3/smtp/email");
  const brevoBody = brevoCall ? JSON.parse(brevoCall.options.body) : {};
  check("order sends Brevo confirmation email", !!brevoCall &&
    brevoCall.options.headers["api-key"] === "xkeysib-test" &&
    brevoBody.sender.email === "orders@milanopizza.test" &&
    brevoBody.to[0].email === "alex@example.com" &&
    brevoBody.replyTo.email === "hello@milanopizza.test" &&
    brevoBody.subject.includes("MP-9001") &&
    brevoBody.htmlContent.includes("MP-9001") &&
    brevoBody.htmlContent.includes("£16.99") &&
    brevoBody.htmlContent.includes("Margherita") &&
    brevoBody.htmlContent.includes("Extra cheese") &&
    brevoBody.htmlContent.includes("No onion, BBQ sauce instead"));
  check("order response reports emailed confirmation", created.body.includes('"emailSent":true'));
  check("no automated text sender is wired", !fs.existsSync(path.join(root, "sms.js")) &&
    !fs.readFileSync(path.join(root, "app.js"), "utf8").includes("sendOrderSms"));

  const alerts = await request("GET", "/admin/api/notifications", null, cookie);
  const alertData = JSON.parse(alerts.body);
  check("new order creates unread admin alert", alerts.status === 200 &&
    alertData.unread === 1 && alertData.items[0].message.includes("MP-9001"));

  const alertsPage = await request("GET", "/admin/notifications", null, cookie);
  check("admin alerts page renders", alertsPage.status === 200 &&
    alertsPage.body.includes("New order MP-9001") && alertsPage.body.includes("Order alerts"));

  const alertsPageForCsrf = await request("GET", "/admin/notifications", null, cookie);
  const readAlerts = await request("POST", "/admin/notifications/read", { _csrf: csrf(alertsPageForCsrf.body) }, cookie);
  const clearedAlerts = await request("GET", "/admin/api/notifications", null, cookie);
  check("alerts can be marked as read", readAlerts.status === 302 &&
    JSON.parse(clearedAlerts.body).unread === 0);

  const currentOrders = await request("GET", "/admin/orders", null, cookie);
  check("order appears in current list", currentOrders.status === 200 &&
    currentOrders.body.includes("MP-9001") && currentOrders.body.includes("Alex Taylor"));

  const detail = await request("GET", "/admin/orders/1", null, cookie);
  check("order detail shows full details", detail.status === 200 &&
    detail.body.includes("Alex Taylor") && detail.body.includes("Margherita") &&
    detail.body.includes("No onion") && detail.body.includes("£16.99") &&
    detail.body.includes("Extra cheese") &&
    detail.body.includes("No onion, BBQ sauce instead"));

  const detailForCsrf = await request("GET", "/admin/orders/1", null, cookie);
  const statusUpdate = await request("POST", "/admin/orders/1/status", { status: "completed", _csrf: csrf(detailForCsrf.body) }, cookie);
  check("status can be updated", statusUpdate.status === 302 &&
    statusUpdate.location === "/admin/orders/1?updated=1");

  const previousOrders = await request("GET", "/admin/orders", null, cookie);
  check("completed order moves to previous", previousOrders.status === 200 &&
    previousOrders.body.includes("MP-9001") && previousOrders.body.includes("badge-completed"));

  const dealPayload = {
    reference: "MP-DEAL",
    customerName: "Deal Customer",
    customerPhone: "07700 900456",
    customerEmail: "deal@example.com",
    address: "8 Grove Road",
    postcode: "E3 5AX",
    notes: "",
    payment: "card",
    service: "Collection",
    eta: "15 min",
    total: 22.99,
    createdAt: new Date().toISOString(),
    items: [{
      id: "meal-for-2",
      name: "Meal For 2",
      qty: 1,
      price: 22.99,
      unitPrice: 22.99,
      lineTotal: 22.99,
      options: {
        kind: "deal",
        pizzas: [{ id: "margherita", name: "Margherita", size: "Large" }],
        selections: [{ label: "Drink", value: "Coke Zero" }],
        included: ["Chips", "Garlic bread"]
      }
    }]
  };
  const realDealFetch = global.fetch;
  global.fetch = async () => ({ ok: true });
  const dealCreated = await request("POST", "/api/orders", dealPayload, null, true);
  await new Promise((resolve) => setImmediate(resolve));
  global.fetch = realDealFetch;
  check("configured deal order is accepted", dealCreated.status === 201);

  const dealDetail = await request("GET", "/admin/orders/2", null, cookie);
  check("deal choices appear in admin order detail", dealDetail.status === 200 &&
    dealDetail.body.includes("Large Margherita") &&
    dealDetail.body.includes("Drink: Coke Zero") &&
    dealDetail.body.includes("Included: Chips, Garlic bread"));

  const oldTime = new Date(Date.now() - 25 * 60 * 60 * 1000).toISOString();
  const insertOld = db.prepare(
    "INSERT INTO orders (ref, status, created_at, updated_at, data) VALUES (?, ?, ?, ?, ?)"
  );
  const oldCompleted = insertOld.run("MP-OLD1", "completed", oldTime, oldTime,
    JSON.stringify({ reference: "MP-OLD1", customer: {}, items: [] }));
  insertOld.run("MP-OLD2", "cancelled", oldTime, oldTime,
    JSON.stringify({ reference: "MP-OLD2", customer: {}, items: [] }));
  db.prepare("INSERT INTO notifications (order_id, message, created_at) VALUES (?, ?, ?)")
    .run(oldCompleted.lastInsertRowid, "Old order alert", oldTime);

  const removed = deleteExpiredOrders();
  const refs = db.prepare("SELECT ref FROM orders").all().map((row) => row.ref);
  const oldAlerts = db.prepare("SELECT COUNT(*) AS count FROM notifications WHERE message = 'Old order alert'").get().count;
  check("orders older than 24 hours are deleted", removed === 2 &&
    refs.includes("MP-9001") && !refs.includes("MP-OLD1") && !refs.includes("MP-OLD2"));
  check("alerts for deleted orders are removed", oldAlerts === 0);

  const dashboardForCsrf = await request("GET", "/admin", null, cookie);
  const logout = await request("POST", "/admin/logout", { _csrf: csrf(dashboardForCsrf.body) }, cookie);
  check("logout redirects", logout.status === 302 && logout.location === "/admin/login");

  const afterLogout = await request("GET", "/admin", null, cookie);
  check("session invalid after logout", afterLogout.status === 302 && afterLogout.location === "/admin/login");

  server.close();
  fs.rmSync(socket, { force: true });
  console.log("ALL ADMIN TESTS PASSED");
})().catch((error) => {
  console.error("ADMIN TEST FAILED", error);
  process.exit(1);
});
