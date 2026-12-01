const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const db = require("./db");
const config = require("./config");

const menuFile = path.join(config.publicDir, "js", "menu-data.js");
const swFile = path.join(config.publicDir, "sw.js");

function normaliseMenuPrices(data) {
  if (!data) return data;
  const valid = (value) => value !== null && value !== "" && Number.isFinite(Number(value));
  (data.categories || []).forEach((category) => {
    (category.items || []).forEach((item) => {
      if (!valid(item.priceDelivery)) {
        item.priceDelivery = valid(item.price) ? Number(item.price) : 0;
      }
      if (!valid(item.priceCollection)) {
        item.priceCollection = Number(item.priceDelivery);
      }
      if (!valid(item.price)) {
        item.price = Number(item.priceDelivery);
      }
    });
  });
  return data;
}

function loadBase() {
  const code = fs.readFileSync(menuFile, "utf8");
  const sandbox = { window: {} };
  vm.runInNewContext(code, sandbox, { timeout: 2000 });
  return normaliseMenuPrices(sandbox.window.MILANO);
}

function getData() {
  const row = db.prepare("SELECT json FROM menu_data WHERE id = 1").get();
  if (row) return normaliseMenuPrices(JSON.parse(row.json));
  const data = loadBase();
  db.prepare("INSERT INTO menu_data (id, json) VALUES (1, ?)").run(JSON.stringify(data));
  return data;
}

function saveData(data) {
  db.prepare("UPDATE menu_data SET json = ? WHERE id = 1").run(JSON.stringify(data));
}

function isPublished() {
  try {
    return JSON.stringify(getData()) === JSON.stringify(loadBase());
  } catch (error) {
    return false;
  }
}

function bumpSw() {
  try {
    let source = fs.readFileSync(swFile, "utf8");
    source = source.replace(/(milano-shell-v)(\d+)/g, (match, prefix, number) => prefix + (Number(number) + 1));
    source = source.replace(/(milano-runtime-v)(\d+)/g, (match, prefix, number) => prefix + (Number(number) + 1));
    fs.writeFileSync(swFile, source);
  } catch (error) {
    return false;
  }
  return true;
}

function publish() {
  const data = getData();
  fs.mkdirSync(path.dirname(menuFile), { recursive: true });
  const temporary = menuFile + ".tmp";
  fs.writeFileSync(temporary, "window.MILANO = " + JSON.stringify(data, null, 2) + ";\n");
  fs.renameSync(temporary, menuFile);
  bumpSw();
}

function findItem(id) {
  const data = getData();
  for (const category of data.categories) {
    const item = category.items.find((entry) => entry.id === id);
    if (item) return { category, item, data };
  }
  return null;
}

module.exports = { getData, saveData, isPublished, publish, findItem, loadBase, menuFile };
