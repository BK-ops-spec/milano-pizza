const config = require("./config");

const BREVO_ENDPOINT = "https://api.brevo.com/v3/smtp/email";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function itemDetail(item) {
  const options = item.options || {};
  const parts = [];
  if (Array.isArray(options.toppings) && options.toppings.length) {
    parts.push("Extra: " + options.toppings.map((topping) => topping.name).join(", "));
  }
  if (options.note) parts.push("Note: " + options.note);
  if (Array.isArray(options.pizzas) && options.pizzas.length) {
    parts.push("Pizzas: " + options.pizzas.map((pizza) => pizza.size + " " + pizza.name).join(", "));
  }
  if (Array.isArray(options.selections) && options.selections.length) {
    parts.push("Choices: " + options.selections.map((selection) => selection.label + ": " + selection.value).join(", "));
  }
  if (Array.isArray(options.included) && options.included.length) {
    parts.push("Included: " + options.included.join(", "));
  }
  return parts.join("; ");
}

function orderEmail(order) {
  const reference = String(order.reference || "order");
  const customer = order.customer || {};
  const firstName = String(customer.name || "").trim().split(/\s+/)[0] || "there";
  const total = "£" + Number(order.total || 0).toFixed(2);
  const service = String(order.service || "Order");
  const eta = String(order.eta || "").trim();
  const serviceLine = service + (eta ? " · " + eta : "");
  const address = [customer.address, customer.postcode].filter(Boolean).join(", ");
  const lines = (order.items || []).map((item) => {
    const detail = itemDetail(item);
    return String(item.qty || 1) + " × " + String(item.name || item.id || "Item") + (detail ? " (" + detail + ")" : "");
  });
  const subject = "Milano Pizza order " + reference + " confirmed";

  const textLines = [
    "Hi " + firstName + ",",
    "",
    "Thanks for your order " + reference + ". We've got it and the kitchen is on it.",
    "",
    serviceLine,
    "Total " + total,
    "",
    "Items:"
  ].concat(lines.map((line) => "- " + line));
  if (address) textLines.push("", "Delivery to: " + address);
  textLines.push("", "Thanks,", "Milano Pizza — Mile End");

  const itemsHtml = lines.length
    ? "<ul>" + lines.map((line) => "<li>" + escapeHtml(line) + "</li>").join("") + "</ul>"
    : "";
  const htmlContent =
    '<div style="max-width:600px;margin:0 auto;font-family:Arial,Helvetica,sans-serif;color:#2b211c;">' +
      '<div style="padding:24px;border-radius:16px 16px 0 0;background:#1b1410;">' +
        '<h1 style="margin:0;color:#ff6b35;font-size:24px;">Milano Pizza</h1>' +
      "</div>" +
      '<div style="padding:24px;border:1px solid #e7ded6;border-top:0;">' +
        "<h2 style=\"margin:0 0 12px;font-size:20px;\">Order " + escapeHtml(reference) + " confirmed</h2>" +
        "<p>Hi " + escapeHtml(firstName) + ",</p>" +
        "<p>Thanks for your order. We've got it and the kitchen is on it.</p>" +
        '<p style="padding:12px;border-radius:10px;background:#f7f1ec;">' +
          escapeHtml(serviceLine) + "<br>Total <strong>" + escapeHtml(total) + "</strong>" +
        "</p>" +
        "<h3>Your items</h3>" + itemsHtml +
        (address ? "<p><strong>Delivery to:</strong> " + escapeHtml(address) + "</p>" : "") +
        "<p>Thanks,<br>Milano Pizza — Mile End</p>" +
      "</div>" +
    "</div>";

  return { subject, textContent: textLines.join("\n"), htmlContent };
}

function sendOrderEmail(order) {
  const to = String((order.customer && order.customer.email) || "").trim();
  if (!config.brevoApiKey || !config.brevoSenderEmail || !EMAIL_PATTERN.test(to)) {
    return Promise.resolve(false);
  }

  const content = orderEmail(order);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), config.brevoTimeoutMs);

  return fetch(BREVO_ENDPOINT, {
    method: "POST",
    headers: {
      "api-key": config.brevoApiKey,
      "Content-Type": "application/json",
      Accept: "application/json"
    },
    body: JSON.stringify({
      sender: { name: config.brevoSenderName, email: config.brevoSenderEmail },
      to: [{ email: to, name: String((order.customer && order.customer.name) || "").trim() }],
      replyTo: { email: config.brevoReplyToEmail || config.brevoSenderEmail },
      subject: content.subject,
      htmlContent: content.htmlContent,
      tags: ["order-confirmation"]
    }),
    signal: controller.signal
  })
    .then((response) => response.ok)
    .catch(() => false)
    .finally(() => clearTimeout(timeout));
}

module.exports = { orderEmail, sendOrderEmail };
