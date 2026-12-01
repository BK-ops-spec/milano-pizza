const fs = require("node:fs");
const app = require("./app");
const config = require("./config");
const { startOrderCleanup } = require("./order-cleanup");

startOrderCleanup();

if (config.socket) {
  try {
    fs.unlinkSync(config.socket);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  app.listen(config.socket, () => {
    console.log("Milano admin listening on " + config.socket);
  });
} else {
  app.listen(config.port, () => {
    console.log("Milano admin listening on http://127.0.0.1:" + config.port + "/admin");
  });
}
