(function () {
  "use strict";

  const badge = document.querySelector("[data-notification-count]");
  if (!badge) return;

  const toast = document.querySelector("[data-notification-toast]");
  const enable = document.querySelector("[data-enable-notifications]");
  let lastId = Number(badge.dataset.latestId || 0);
  let primed = false;
  let toastTimer;

  function showAlert(item) {
    if (!item) return;
    if (toast) {
      toast.textContent = item.message;
      toast.hidden = false;
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => { toast.hidden = true; }, 9000);
    }
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification("New Milano Pizza order", { body: item.message });
    }
  }

  async function poll() {
    try {
      const response = await fetch("/admin/api/notifications", { cache: "no-store" });
      if (!response.ok) return;
      const data = await response.json();
      if (!primed) {
        primed = true;
        lastId = data.latestId || 0;
      }
      badge.hidden = !data.unread;
      badge.textContent = String(data.unread);
      if (data.latestId > lastId && data.unread > 0) showAlert(data.items[0]);
      lastId = data.latestId || lastId;
    } catch (error) {
      return;
    }
  }

  if (enable && "Notification" in window) {
    enable.addEventListener("click", async () => {
      const permission = await Notification.requestPermission();
      enable.textContent = permission === "granted" ? "Desktop alerts enabled" : "Desktop alerts blocked";
      enable.disabled = permission !== "default";
    });
  }

  poll();
  setInterval(poll, 10000);
})();
