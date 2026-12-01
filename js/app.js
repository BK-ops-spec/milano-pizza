/* Milano Pizza — Mile End
   Front-end behaviour: menu, search, basket, checkout, rewards, PWA. */
(function () {
  "use strict";

  const DATA = window.MILANO;
  if (!DATA) return;

  const MENU_KEY = "milano-local-menu-v1";
  const sourceCategories = DATA.categories;
  try {
    const override = JSON.parse(localStorage.getItem(MENU_KEY) || "null");
    if (override && Array.isArray(override.categories)) {
      Object.assign(DATA, override);
      if (!DATA.categories.some((category) => category.id === "deals")) {
        const deals = sourceCategories.find((category) => category.id === "deals");
        if (deals) DATA.categories.unshift(deals);
      }
    }
  } catch (error) {}
  window.addEventListener("storage", (event) => {
    if (event.key === MENU_KEY) window.location.reload();
  });

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const money = (value) => "£" + Number(value).toFixed(2);
  const validPrice = (value) => value !== null && value !== "" && Number.isFinite(Number(value));

  function normaliseMenuPrices(data) {
    (data.categories || []).forEach((category) => {
      (category.items || []).forEach((item) => {
        if (!validPrice(item.priceDelivery)) {
          item.priceDelivery = validPrice(item.price) ? Number(item.price) : 0;
        }
        if (!validPrice(item.priceCollection)) {
          item.priceCollection = Number(item.priceDelivery);
        }
        if (!validPrice(item.price)) {
          item.price = Number(item.priceDelivery);
        }
      });
    });
  }

  normaliseMenuPrices(DATA);

  function itemPrice(item) {
    if (!item) return 0;
    const field = state.service === "collection" ? "priceCollection" : "priceDelivery";
    return Number(validPrice(item[field]) ? item[field] : item.price) || 0;
  }

  const isAvailable = (item) => item && item.available !== false;
  const DEAL_CATEGORIES = ["deals", "meal-deals", "triple-special"];
  const CAN_DRINKS = ["coke", "coke-zero", "diet-coke", "pepsi", "tango", "7up", "orange-mirinda", "strawberry-mirinda", "fanta", "dr-pepper"];
  const BOTTLE_DRINKS = CAN_DRINKS.concat(["mineral-water", "bottle-water"]);
  const ICE_CREAM = ["ben-caramel", "ben-brownie", "ben-cookie"];
  const DIPS = ["bbq-sauce", "chilli-sauce", "garlic-herb", "garlic-mayo", "sour-cream-chives", "tomato-sauce"];
  const CREATE_YOUR_OWN = { id: "create-your-own", name: "Create Your Own", toppings: 4 };
  const INCLUDED_DEAL_ITEMS = [
    { match: "stuffed crust", label: "Stuffed crust" },
    { match: "jalapeno cream cheese", label: "Jalapeño cream cheese" },
    { match: "mozzarella sticks", label: "Breaded mozzarella sticks" },
    { match: "chicken nuggets", label: "Chicken nuggets" },
    { match: "chicken strips", label: "Chicken strips" },
    { match: "potato spiral", label: "Potato spirals" },
    { match: "onion rings", label: "Onion rings" },
    { match: "garlic bread", label: "Garlic bread" },
    { match: "chocolate fudge cake", label: "Chocolate fudge cake" },
    { match: "chips", label: "Chips" }
  ];
  const ORDER_ENDPOINT = window.MILANO_ORDER_ENDPOINT || "http://127.0.0.1:3001/api/orders";
  const ORDERS_KEY = "milano-orders-v1";
  const escapeHtml = (value) =>
    String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  const isCreateYourOwn = (item) =>
    !!item && (item.id === CREATE_YOUR_OWN.id || item.name === CREATE_YOUR_OWN.name);
  const extraToppings = () =>
    (DATA.extras && DATA.extras.toppings || []).filter((entry) => entry && entry.id && entry.name);

  const imgSrc = (name) => (name ? "assets/img/" + name : "");

  function parseDealConfig(item) {
    const text = ((item.desc || "") + " " + (item.name || "")).toLowerCase();
    const sizeMatch = text.match(/\b(medium|large|super|massive)\b/);
    let pizzas = 1;
    const countMatch =
      text.match(/(?:^|[^a-z])(\d+)\s*x\s*\d*\s*"?\s*(?:medium|large|super|massive)?\s*pizzas?/) ||
      text.match(/\b(\d+)\s+(?:medium|large|super|massive)\s+pizzas?/) ||
      text.match(/\b(two|three|four)\b[^,]{0,30}pizzas?/);

    if (countMatch) {
      const word = countMatch[1];
      pizzas = word === "two" ? 2 : word === "three" ? 3 : word === "four" ? 4 : Math.max(1, Number(word) || 1);
    }
    if (!/\bpizzas?\b/.test(text)) pizzas = 0;

    const included = INCLUDED_DEAL_ITEMS
      .filter((entry) => text.includes(entry.match))
      .map((entry) => entry.label);
    const choices = [];

    if (text.includes("choice of 3 dips")) {
      choices.push({ key: "Dip", label: "Choose 3 dips", options: DIPS, multiple: 3 });
    }
    if (text.includes("ice cream")) {
      choices.push({ key: "Ice cream", label: "Choose your ice cream", options: ICE_CREAM });
    }
    if (text.includes("bottle of drink") || text.includes("bottle of soft drink")) {
      choices.push({ key: "Drink", label: "Choose your drink", options: BOTTLE_DRINKS });
    } else if (text.includes("can of soft drink") || text.includes("can of drink")) {
      choices.push({ key: "Drink", label: "Choose your drink", options: CAN_DRINKS });
    }

    return {
      size: sizeMatch ? sizeMatch[1] : "large",
      pizzas,
      included,
      choices
    };
  }

  function needsCustomise(item) {
    return !!item && (item.categoryId === "pizza" || item.categoryId === "burgers" || DEAL_CATEGORIES.includes(item.categoryId));
  }

  function optionPrice(options) {
    if (!options || !Array.isArray(options.toppings)) return 0;
    return options.toppings.reduce((sum, topping) => sum + (Number(topping.price) || 0), 0);
  }

  function optionsKey(options) {
    if (!options) return "";
    try {
      return JSON.stringify(options);
    } catch (error) {
      return "";
    }
  }

  function cartLineKey(line) {
    return line.id + "|" + optionsKey(line.options);
  }

  function lineUnitPrice(line) {
    const item = itemMap.get(line.id);
    return item ? itemPrice(item) + optionPrice(line.options) : 0;
  }

  function lineOptionsHtml(line) {
    const options = line.options;
    if (!options) return "";

    let parts = [];
    if (options.kind === "pizza") {
      parts = (options.toppings || []).map((topping) => "+" + topping.name + " " + money(topping.price));
    } else if (options.kind === "burger") {
      parts = options.note ? ["“" + options.note + "”"] : [];
    } else if (options.kind === "deal") {
      parts = (options.pizzas || []).map((pizza) => pizza.size + " " + pizza.name);
      parts = parts.concat((options.selections || []).map((selection) => selection.label + ": " + selection.value));
      parts = parts.concat(options.included || []);
    }
    if (!parts.length) return "";
    return '<span class="cart-options">' + escapeHtml(parts.join(" · ")) + "</span>";
  }

  /* ------------------------------------------------------------------------
     Data
     ------------------------------------------------------------------------ */

  const allItems = [];
  const itemMap = new Map();

  DATA.categories.forEach((category) => {
    category.items.filter(isAvailable).forEach((item) => {
      const record = Object.assign({}, item, {
        categoryId: category.id,
        categoryName: category.name,
        categoryIcon: category.icon
      });
      allItems.push(record);
      itemMap.set(item.id, record);
    });
  });

  const STORAGE_CART = "milano-cart-v1";
  const STORAGE_SERVICE = "milano-service-v1";

  const state = {
    category: "pizza",
    search: "",
    service: "delivery",
    cart: [],
    lastFocused: null,
    lastOrder: null
  };

  try {
    const savedCart = JSON.parse(localStorage.getItem(STORAGE_CART) || "[]");
    if (Array.isArray(savedCart)) {
      state.cart = savedCart
        .filter((entry) => entry && itemMap.has(entry.id) && Number(entry.qty) > 0)
        .map((entry) => ({
          id: entry.id,
          qty: Math.min(99, Math.floor(Number(entry.qty))),
          options: entry.options || null
        }));
    }
    const savedService = localStorage.getItem(STORAGE_SERVICE);
    if (savedService === "collection" || savedService === "delivery") {
      state.service = savedService;
    }
  } catch (error) {
    /* storage is optional */
  }

  const persist = () => {
    try {
      localStorage.setItem(STORAGE_CART, JSON.stringify(state.cart));
      localStorage.setItem(STORAGE_SERVICE, state.service);
    } catch (error) {
      /* storage is optional */
    }
  };

  /* ------------------------------------------------------------------------
     Markup helpers
     ------------------------------------------------------------------------ */

  function tagsHtml(item) {
    const tags = [];
    if (item.popular) tags.push('<span class="tag tag-popular">Popular</span>');
    if (item.tags && item.tags.includes("Veggie")) tags.push('<span class="tag tag-veggie">Veggie</span>');
    if (item.tags && item.tags.includes("Spicy")) tags.push('<span class="tag tag-spicy">Spicy</span>');
    return tags.length ? '<div class="menu-tags">' + tags.join("") + "</div>" : "";
  }

  function mediaHtml(item) {
    if (item.img) {
      return (
        '<img src="' + imgSrc(item.img) + '" alt="' + escapeHtml(item.name) +
        '" loading="lazy" width="500" height="312">'
      );
    }
    return (
      '<div class="menu-art"><svg class="ico" aria-hidden="true"><use href="#i-' +
      item.categoryIcon + '"></use></svg></div>'
    );
  }

  function thumbHtml(item) {
    if (item.img) {
      return '<img src="' + imgSrc(item.img) + '" alt="" loading="lazy" width="72" height="72">';
    }
    return '<span class="thumb-art"><svg class="ico" aria-hidden="true"><use href="#i-' +
      item.categoryIcon + '"></use></svg></span>';
  }

  function menuCard(item) {
    return (
      '<article class="menu-card">' +
        '<div class="menu-media">' + mediaHtml(item) + tagsHtml(item) + "</div>" +
        '<div class="menu-card-body">' +
          "<h3>" + escapeHtml(item.name) + "</h3>" +
          "<p>" + escapeHtml(item.desc) + "</p>" +
          '<div class="menu-card-foot">' +
            '<span class="menu-price">' + money(itemPrice(item)) + "</span>" +
            '<button class="menu-add" type="button" data-add="' + item.id +
              '" aria-label="Add ' + escapeHtml(item.name) + ' to basket">' +
              '<svg class="ico" aria-hidden="true"><use href="#i-plus"></use></svg>' +
            "</button>" +
          "</div>" +
        "</div>" +
      "</article>"
    );
  }

  function renderDeals() {
    const grid = $("#deal-grid");
    if (!grid) return;

    const items = allItems.filter((item) => DEAL_CATEGORIES.includes(item.categoryId));
    if (!items.length) {
      grid.innerHTML = '<p class="demo-note">No deals are running right now — check back soon.</p>';
      return;
    }

    grid.innerHTML = items
      .map((item, index) => {
        const badge = (item.tags && item.tags[0]) || (index === 0 ? "Limited offer" : "Deal");
        const kicker = (item.tags && item.tags[1]) || "Bundle and save";
        const mediaStyle = item.img
          ? ' style="background-image:url(\'' + imgSrc(item.img).replace(/'/g, "%27").replace(/"/g, "%22") + '\')"'
          : "";
        return (
          '<article class="deal-card reveal">' +
            '<div class="deal-media"' + mediaStyle + '>' + mediaHtml(item) +
              '<span class="deal-badge">' + escapeHtml(badge) + "</span>" +
              '<span class="deal-kicker">' + escapeHtml(kicker) + "</span>" +
            "</div>" +
            '<div class="deal-body">' +
              "<h3>" + escapeHtml(item.name) + "</h3>" +
              "<p>" + escapeHtml(item.desc) + "</p>" +
              '<button class="deal-add" type="button" data-add="' + item.id + '">' +
                "<span>Add for " + money(itemPrice(item)) + "</span>" +
                '<svg class="ico" aria-hidden="true"><use href="#i-plus"></use></svg>' +
              "</button>" +
            "</div>" +
          "</article>"
        );
      })
      .join("");

    observeReveals(grid);
  }

  /* ------------------------------------------------------------------------
     Favourites
     ------------------------------------------------------------------------ */

  function mostOrderedItems() {
    const counts = new Map();
    let orders = [];
    try {
      orders = JSON.parse(localStorage.getItem(ORDERS_KEY) || "[]");
    } catch (error) {
      orders = [];
    }
    if (!Array.isArray(orders)) return [];
    orders.forEach((order) => {
      (order.items || []).forEach((line) => {
        const id = line.id;
        if (!id) return;
        counts.set(id, (counts.get(id) || 0) + Math.max(1, Number(line.qty) || 1));
      });
    });
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10);
  }

  function renderFavourites() {
    const list = $("#fav-list");
    if (!list) return;

    const ranked = mostOrderedItems();
    if (!ranked.length) {
      list.innerHTML = '<p class="demo-note">No favourites yet — place an order and the most-ordered items will appear here.</p>';
      return;
    }

    list.innerHTML = ranked
      .map(([id, count]) => {
        const item = itemMap.get(id);
        if (!item) return "";
        return (
          '<article class="fav-item">' +
            '<div class="fav-thumb">' + thumbHtml(item) + "</div>" +
            '<div class="fav-info">' +
              "<h4>" + escapeHtml(item.name) + "</h4>" +
              "<p>" + escapeHtml(item.desc) + "</p>" +
              '<span class="fav-price">' + money(itemPrice(item)) + " · " + count + " ordered</span>" +
            "</div>" +
            '<button class="fav-add" type="button" data-add="' + item.id +
              '" aria-label="Add ' + escapeHtml(item.name) + ' to basket">' +
              '<svg class="ico" aria-hidden="true"><use href="#i-plus"></use></svg>' +
            "</button>" +
          "</article>"
        );
      })
      .filter(Boolean)
      .join("");
  }

  /* ------------------------------------------------------------------------
     Menu
     ------------------------------------------------------------------------ */

  function renderMenuTabs() {
    const tabs = $("#menu-tabs");
    if (!tabs) return;

    tabs.innerHTML = DATA.categories
      .map(
        (category) =>
          '<button class="menu-tab' + (category.id === state.category ? " is-active" : "") +
          '" type="button" role="tab" aria-selected="' + (category.id === state.category) +
          '" data-cat="' + category.id + '">' + escapeHtml(category.name) +
          "<small>" + allItems.filter((item) => item.categoryId === category.id).length + "</small></button>"
      )
      .join("");
  }

  function renderMenu() {
    const grid = $("#menu-grid");
    const status = $("#menu-status");
    const empty = $("#menu-empty");
    if (!grid) return;

    const query = state.search.trim();

    if (query) {
      const needle = query.toLowerCase();
      const results = allItems.filter((item) =>
        (item.name + " " + item.desc + " " + item.categoryName).toLowerCase().includes(needle)
      );

      if (status) {
        status.textContent =
          results.length + (results.length === 1 ? " result" : " results") + ' for “' + query + '”';
      }
      grid.innerHTML = results.map(menuCard).join("");
      if (empty) empty.hidden = results.length > 0;
      return;
    }

    const category = DATA.categories.find((entry) => entry.id === state.category) || DATA.categories[0];
    const items = allItems.filter((item) => item.categoryId === category.id);

    if (status) status.textContent = category.blurb + " · " + items.length + " items";
    grid.innerHTML = items.map(menuCard).join("");
    if (empty) empty.hidden = true;
  }

  function setCategory(id, options) {
    const opts = options || {};
    if (!DATA.categories.some((category) => category.id === id)) return;

    state.category = id;
    if (opts.clearSearch !== false) {
      state.search = "";
      const menuInput = $("#menu-search-input");
      if (menuInput) menuInput.value = "";
    }
    renderMenuTabs();
    renderMenu();

    const activeTab = $('.menu-tab[data-cat="' + id + '"]');
    if (activeTab) {
      activeTab.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
  }

  function setSearch(value) {
    state.search = value;
    renderMenu();
  }

  /* ------------------------------------------------------------------------
     Basket
     ------------------------------------------------------------------------ */

  const cartSubtotal = () =>
    state.cart.reduce((total, entry) => total + lineUnitPrice(entry) * entry.qty, 0);

  const cartCount = () => state.cart.reduce((total, entry) => total + entry.qty, 0);

  function addToCart(id, options) {
    const item = itemMap.get(id);
    if (!item) {
      toast("Sorry, that item is not available right now");
      return;
    }

    let cleanOptions = null;
    if (options) {
      try {
        cleanOptions = JSON.parse(JSON.stringify(options));
      } catch (error) {
        cleanOptions = null;
      }
    }
    const key = optionsKey(cleanOptions);
    const existing = state.cart.find((entry) => entry.id === id && optionsKey(entry.options) === key);
    if (existing) {
      existing.qty = Math.min(99, existing.qty + 1);
    } else {
      state.cart.push({ id: id, qty: 1, options: cleanOptions });
    }

    persist();
    renderCart();
    bumpBadge();
    toast(item.name + " added to basket");
  }

  function changeQty(key, delta) {
    const entry = state.cart.find((line) => cartLineKey(line) === key);
    if (!entry) return;

    entry.qty += delta;
    if (entry.qty <= 0) {
      state.cart = state.cart.filter((line) => cartLineKey(line) !== key);
    }
    persist();
    renderCart();
  }

  function removeFromCart(key) {
    state.cart = state.cart.filter((line) => cartLineKey(line) !== key);
    persist();
    renderCart();
  }

  function bumpBadge() {
    const badge = $("#cart-count");
    if (!badge) return;
    badge.classList.remove("bump");
    void badge.offsetWidth;
    badge.classList.add("bump");
  }

  function renderCart() {
    const count = cartCount();
    const subtotal = cartSubtotal();

    ["#cart-count", "#tab-cart-count"].forEach((selector) => {
      const badge = $(selector);
      if (!badge) return;
      badge.textContent = count > 99 ? "99+" : String(count);
      badge.classList.toggle("has-items", count > 0);
    });

    const itemsEl = $("#cart-items");
    const emptyEl = $("#cart-empty");
    const footEl = $("#cart-foot");

    if (!itemsEl) return;

    if (!state.cart.length) {
      itemsEl.innerHTML = "";
      if (emptyEl) emptyEl.hidden = false;
      if (footEl) footEl.hidden = true;
    } else {
      if (emptyEl) emptyEl.hidden = true;
      if (footEl) footEl.hidden = false;

      itemsEl.innerHTML = state.cart
        .map((entry) => {
          const item = itemMap.get(entry.id);
          if (!item) return "";
          const key = escapeHtml(cartLineKey(entry));
          return (
            '<div class="cart-item" data-id="' + item.id + '" data-key="' + key + '">' +
              '<div class="cart-thumb' + (item.img ? "" : " no-img") + '">' + thumbHtml(item) + "</div>" +
              '<div class="cart-item-info">' +
                "<h4>" + escapeHtml(item.name) + "</h4>" +
                '<span class="cart-item-cat">' + escapeHtml(item.categoryName) + "</span>" +
                '<span class="cart-item-price">' + money(lineUnitPrice(entry)) + " each</span>" +
                lineOptionsHtml(entry) +
              "</div>" +
              '<div class="cart-item-side">' +
                '<div class="qty">' +
                  '<button type="button" data-qty="-1" aria-label="Decrease ' + escapeHtml(item.name) + ' quantity">' +
                    '<svg class="ico" aria-hidden="true"><use href="#i-minus"></use></svg>' +
                  "</button>" +
                  "<b>" + entry.qty + "</b>" +
                  '<button type="button" data-qty="1" aria-label="Increase ' + escapeHtml(item.name) + ' quantity">' +
                    '<svg class="ico" aria-hidden="true"><use href="#i-plus"></use></svg>' +
                  "</button>" +
                "</div>" +
                '<button class="cart-remove" type="button" data-remove aria-label="Remove ' + escapeHtml(item.name) + ' from basket">Remove</button>' +
              "</div>" +
            "</div>"
          );
        })
        .join("");
    }

    const subtotalEl = $("#cart-subtotal");
    if (subtotalEl) subtotalEl.textContent = money(subtotal);

    renderCheckoutSummary();
  }

  function renderCheckoutSummary() {
    const itemsEl = $("#checkout-items");
    const totalEl = $("#checkout-total");
    if (!itemsEl || !totalEl) return;

    itemsEl.innerHTML = state.cart
      .map((entry) => {
        const item = itemMap.get(entry.id);
        if (!item) return "";
        return (
          '<div class="summary-item">' +
            "<span>" + entry.qty + " × " + escapeHtml(item.name) +
              "<small>" + escapeHtml(item.categoryName) + "</small>" +
              lineOptionsHtml(entry) + "</span>" +
            "<strong>" + money(lineUnitPrice(entry) * entry.qty) + "</strong>" +
          "</div>"
        );
      })
      .join("");

    totalEl.textContent = money(cartSubtotal());
  }

  /* ------------------------------------------------------------------------
     Service type
     ------------------------------------------------------------------------ */

  function setService(service, options) {
    if (service !== "delivery" && service !== "collection") return;
    state.service = service;
    persist();
    syncServiceUI();

    if (options && options.toast) {
      toast(service === "delivery" ? "Delivery selected · 45–60 min" : "Collection selected · 15 min");
    }
  }

  function syncServiceUI() {
    const isDelivery = state.service === "delivery";

    $$('.service-btn[data-service]').forEach((button) => {
      const active = button.dataset.service === state.service;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });

    const deliveryFields = $("#delivery-fields");
    if (deliveryFields) {
      deliveryFields.hidden = !isDelivery;
      $$('input[name="address"], input[name="postcode"]', deliveryFields).forEach((input) => {
        input.required = isDelivery;
      });
    }

    const eta = $("#checkout-eta");
    if (eta) eta.textContent = isDelivery ? "Delivery in 45–60 min" : "Ready for collection in 15 min";

    const note = $("#cart-note");
    if (note) {
      note.textContent = isDelivery
        ? "Delivery fee and final total confirmed at checkout."
        : "Collection orders are usually ready in 15 minutes.";
    }

    const cash = $('input[name="payment"][value="cash"]');
    if (cash) {
      cash.disabled = isDelivery;
      if (isDelivery && cash.checked) {
        const card = $('input[name="payment"][value="card"]');
        if (card) card.checked = true;
      }
    }

    renderDeals();
    renderFavourites();
    renderMenu();
    renderCart();
    renderCheckoutSummary();

    const searchInput = $("#search-modal-input");
    if (searchInput) renderSearchResults(searchInput.value);
  }

  /* ------------------------------------------------------------------------
     Overlays
     ------------------------------------------------------------------------ */

  function anyOverlayOpen() {
    return !!$(".cart-drawer.is-open") || !!$(".modal.is-open");
  }

  function syncScrollLock() {
    document.body.classList.toggle("no-scroll", anyOverlayOpen());
  }

  function openCart() {
    const drawer = $("#cart-drawer");
    const scrim = $("#scrim");
    if (!drawer) return;

    state.lastFocused = document.activeElement;
    renderCart();
    if (scrim) {
      scrim.hidden = false;
      requestAnimationFrame(() => scrim.classList.add("is-visible"));
    }
    drawer.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    syncScrollLock();

    window.setTimeout(() => {
      const close = $("#cart-close");
      if (close) close.focus();
    }, 60);
  }

  function closeCart(restoreFocus) {
    const drawer = $("#cart-drawer");
    const scrim = $("#scrim");
    if (!drawer) return;

    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    if (scrim) {
      scrim.classList.remove("is-visible");
      window.setTimeout(() => {
        if (!scrim.classList.contains("is-visible")) scrim.hidden = true;
      }, 300);
    }
    syncScrollLock();

    if (restoreFocus !== false && state.lastFocused && typeof state.lastFocused.focus === "function") {
      state.lastFocused.focus();
    }
  }

  function openModal(modal) {
    if (!modal) return;
    state.lastFocused = document.activeElement;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    syncScrollLock();

    window.setTimeout(() => {
      const focusable = $("input, button, textarea, select, a[href]", modal);
      if (focusable) focusable.focus();
    }, 80);
  }

  function closeModal(modal, restoreFocus) {
    if (!modal) return;
    if (modal.id === "customise-modal") customiseState = null;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    syncScrollLock();

    if (restoreFocus !== false && state.lastFocused && typeof state.lastFocused.focus === "function") {
      state.lastFocused.focus();
    }
  }

  function closeAllOverlays() {
    $$(".modal.is-open").forEach((modal) => closeModal(modal, false));
    closeCart(false);
  }

  /* ------------------------------------------------------------------------
     Checkout
     ------------------------------------------------------------------------ */

  function resetCheckout() {
    const form = $("#checkout-form");
    const grid = $("#checkout-grid");
    const success = $("#checkout-success");
    const error = $("#form-error");

    if (form) form.reset();
    if (grid) grid.hidden = false;
    if (success) success.hidden = true;
    if (error) {
      error.hidden = true;
      error.textContent = "";
    }
    state.lastOrder = null;
    syncServiceUI();
    renderCheckoutSummary();
  }

  function openCheckout() {
    if (!state.cart.length) {
      toast("Add something to your basket first");
      return;
    }

    closeCart(false);
    resetCheckout();
    renderCheckoutSummary();
    syncServiceUI();
    openModal($("#checkout-modal"));
  }

  let customiseState = null;

  function customiseError(message) {
    const error = $("#customise-error");
    if (error) {
      error.hidden = false;
      error.textContent = message;
    }
    toast(message);
  }

  function openCustomise(id) {
    const item = itemMap.get(id);
    if (!item) return;

    const title = $("#customise-title");
    const body = $("#customise-body");
    const error = $("#customise-error");
    if (!body) return;
    if (error) error.hidden = true;

    if (item.categoryId === "pizza") {
      customiseState = { kind: "pizza", id };
      const toppings = extraToppings();
      body.innerHTML =
        '<div class="customise-group"><h3>Extra toppings</h3>' +
        "<p>Add as many as you like. Each topping is charged on top of the " + money(itemPrice(item)) + " base price.</p>" +
        '<div class="customise-toppings">' +
          toppings.map((topping) =>
            '<div class="customise-topping"><label>' +
              '<input type="checkbox" data-topping-id="' + escapeHtml(topping.id) +
                '" data-topping-name="' + escapeHtml(topping.name) +
                '" data-topping-price="' + Number(topping.price).toFixed(2) + '">' +
              "<span>" + escapeHtml(topping.name) + "</span>" +
            "</label><strong>+" + money(topping.price) + "</strong></div>"
          ).join("") +
        "</div></div>";
    } else if (item.categoryId === "burgers") {
      customiseState = { kind: "burger", id };
      body.innerHTML =
        '<div class="customise-group"><h3>Make it your way</h3>' +
        "<p>Tell us what to leave out or swap — for example, no onion or a different sauce.</p>" +
        '<label class="field"><span>Your burger note</span>' +
          '<textarea name="burger-note" maxlength="500" rows="3" placeholder="No onion, extra BBQ sauce, no pickles…"></textarea>' +
        "</label></div>";
    } else {
      const config = parseDealConfig(item);
      customiseState = { kind: "deal", id, config };
      const pizzas = allItems.filter((entry) => entry.categoryId === "pizza");
      const toppings = extraToppings();
      const size = config.size.charAt(0).toUpperCase() + config.size.slice(1);

      let html = '<div class="customise-group"><h3>Your deal</h3><p>' + escapeHtml(item.desc) + "</p>";
      if (config.pizzas) {
        html += "<h3>Choose your " + (config.pizzas === 1 ? "pizza" : "pizzas") + "</h3>";
        for (let index = 0; index < config.pizzas; index += 1) {
          const pizzaItems = pizzas.map((entry) =>
            '<label class="pizza-choice-option">' +
              '<input type="radio" name="deal-pizza-' + index + '" data-deal-pizza value="' + escapeHtml(entry.id) + '">' +
              "<span>" + escapeHtml(entry.name) + "</span>" +
            "</label>"
          ).join("");
          const toppingItems = toppings.map((topping) =>
            '<label class="deal-topping">' +
              '<input type="checkbox" data-deal-topping data-topping-id="' + escapeHtml(topping.id) +
                '" data-topping-name="' + escapeHtml(topping.name) +
                '" value="' + escapeHtml(topping.id) + '">' +
              "<span>" + escapeHtml(topping.name) + "</span>" +
            "</label>"
          ).join("");
          html +=
            '<fieldset class="pizza-choice" data-pizza-slot="' + index + '">' +
              "<legend>Pizza " + (index + 1) + " · " + size + "</legend>" +
              '<div class="pizza-choice-list">' + pizzaItems + "</div>" +
            "</fieldset>" +
            '<div class="deal-toppings" data-create-own-slot="' + index + '" hidden>' +
              '<div class="deal-toppings-head">' +
                "<span>Choose " + CREATE_YOUR_OWN.toppings + " toppings · included</span>" +
                '<span class="deal-toppings-count" data-topping-count aria-live="polite">0 of ' + CREATE_YOUR_OWN.toppings + " selected</span>" +
              "</div>" +
              '<div class="deal-toppings-list">' + toppingItems + "</div>" +
            "</div>";
        }
      }
      html += "</div>";

      if (config.included.length) {
        html += '<div class="customise-group"><h3>Included</h3><ul>' +
          config.included.map((label) => "<li>" + escapeHtml(label) + "</li>").join("") +
          "</ul></div>";
      }

      config.choices.forEach((group) => {
        const options = group.options.map((optionId) => itemMap.get(optionId)).filter(Boolean);
        if (!options.length) return;
        const optionHtml = options.map((option) =>
          '<option value="' + escapeHtml(option.id) + '">' + escapeHtml(option.name) + "</option>"
        ).join("");
        const total = group.multiple || 1;
        let groupHtml = '<div class="customise-group"><h3>' + escapeHtml(group.label) + "</h3>";
        for (let index = 0; index < total; index += 1) {
          groupHtml +=
            '<label class="field"><span>' + escapeHtml(group.label) + (total > 1 ? " " + (index + 1) : "") + "</span>" +
              '<select data-deal-choice="' + escapeHtml(group.key) + '">' +
                '<option value="">Choose one</option>' + optionHtml +
              "</select></label>";
        }
        html += groupHtml + "</div>";
      });

      body.innerHTML = html;
    }

    if (title) title.textContent = item.name;
    syncDealToppings(body);
    updateCustomisePrice();
    openModal($("#customise-modal"));
  }

  function updateCustomisePrice() {
    const price = $("#customise-price");
    if (!price || !customiseState) return;
    const item = itemMap.get(customiseState.id);
    if (!item) return;
    let extra = 0;
    if (customiseState.kind === "pizza") {
      $$('#customise-modal input[data-topping-price]:checked').forEach((input) => {
        extra += Number(input.dataset.toppingPrice) || 0;
      });
    }
    price.textContent = money(itemPrice(item) + extra);
  }

  function syncDealToppings(root) {
    $$("[data-create-own-slot]", root).forEach((panel) => {
      const slot = panel.dataset.createOwnSlot;
      const selected = $('[data-pizza-slot="' + slot + '"] input[data-deal-pizza]:checked', root);
      const chosen = selected ? itemMap.get(selected.value) : null;
      const show = isCreateYourOwn(chosen);
      panel.hidden = !show;

      const inputs = $$("input[data-deal-topping]", panel);
      if (!show) inputs.forEach((input) => { input.checked = false; });
      const count = inputs.filter((input) => input.checked).length;
      inputs.forEach((input) => {
        input.disabled = count >= CREATE_YOUR_OWN.toppings && !input.checked;
      });

      const counter = $("[data-topping-count]", panel);
      if (counter) counter.textContent = count + " of " + CREATE_YOUR_OWN.toppings + " selected";
    });
  }

  function handleCustomiseSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!customiseState) return;

    let options = null;
    if (customiseState.kind === "pizza") {
      options = {
        kind: "pizza",
        toppings: $$('input[data-topping-id]:checked', form).map((input) => ({
          id: input.dataset.toppingId,
          name: input.dataset.toppingName,
          price: Number(input.dataset.toppingPrice) || 0
        }))
      };
    } else if (customiseState.kind === "burger") {
      const noteField = form.querySelector('[name="burger-note"]');
      options = {
        kind: "burger",
        note: String(noteField ? noteField.value : "").trim().slice(0, 500)
      };
    } else {
      const config = customiseState.config;
      const size = config.size.charAt(0).toUpperCase() + config.size.slice(1);
      const toppingSelections = [];
      let pizzaError = "";
      let toppingError = "";
      const pizzas = $$("[data-pizza-slot]", form).map((slot, index) => {
        const input = slot.querySelector("input[data-deal-pizza]:checked");
        const chosen = input ? itemMap.get(input.value) : null;
        if (!chosen) {
          pizzaError = "Choose a pizza for every slot in this deal.";
          return null;
        }

        const record = { id: chosen.id, name: chosen.name, size };
        if (isCreateYourOwn(chosen)) {
          const panel = $('[data-create-own-slot="' + index + '"]', form);
          const checked = panel ? $$("input[data-deal-topping]:checked", panel) : [];
          if (checked.length !== CREATE_YOUR_OWN.toppings) {
            toppingError = "Choose " + CREATE_YOUR_OWN.toppings + " toppings for Pizza " + (index + 1) + ".";
            return null;
          }
          const toppings = checked.map((topping) => ({
            id: topping.dataset.toppingId,
            name: topping.dataset.toppingName,
            price: 0
          }));
          record.toppings = toppings;
          toppingSelections.push({
            label: "Pizza " + (index + 1) + " toppings",
            value: toppings.map((topping) => topping.name).join(", ")
          });
        }
        return record;
      });
      if (pizzas.some((pizza) => !pizza)) {
        customiseError(pizzaError || toppingError || "Choose a pizza for every slot in this deal.");
        return;
      }

      const selections = $$('[data-deal-choice]', form).map((select) => {
        const chosen = itemMap.get(select.value);
        return chosen ? { label: select.dataset.dealChoice, value: chosen.name } : null;
      });
      if (selections.some((selection) => !selection)) {
        customiseError("Choose an option for every selection in this deal.");
        return;
      }
      options = {
        kind: "deal",
        pizzas,
        selections: selections.concat(toppingSelections),
        included: config.included.slice()
      };
    }

    const id = customiseState.id;
    closeModal($("#customise-modal"), false);
    customiseState = null;
    addToCart(id, options);
  }

  function saveLocalOrder(payload) {
    try {
      const stored = JSON.parse(localStorage.getItem(ORDERS_KEY) || "[]");
      stored.push(payload);
      localStorage.setItem(ORDERS_KEY, JSON.stringify(stored));
      return true;
    } catch (error) {
      return false;
    }
  }

  async function postOrder(payload) {
    saveLocalOrder(payload);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    try {
      const response = await fetch(ORDER_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal
      });
      const result = await response.json().catch(() => ({}));
      return { ok: response.ok, emailSent: !!result.emailSent };
    } catch (error) {
      return { ok: false, emailSent: false };
    } finally {
      clearTimeout(timeout);
    }
  }

  async function handleCheckoutSubmit(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const data = new FormData(form);
    const isDelivery = state.service === "delivery";
    const error = $("#form-error");

    const name = String(data.get("name") || "").trim();
    const phone = String(data.get("phone") || "").trim();
    const email = String(data.get("email") || "").trim();
    const address = String(data.get("address") || "").trim();
    const postcode = String(data.get("postcode") || "").trim();

    const missing = [];
    if (!name) missing.push(["name", "your name"]);
    if (!phone) missing.push(["phone", "a phone number"]);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) missing.push(["email", "a valid email address"]);
    if (isDelivery && !address) missing.push(["address", "a delivery address"]);

    if (missing.length) {
      if (error) {
        error.hidden = false;
        error.textContent = "Please add " + missing.map((entry) => entry[1]).join(", ") + ".";
      }
      const first = form.querySelector('[name="' + missing[0][0] + '"]');
      if (first) first.focus();
      return;
    }

    if (error) error.hidden = true;

    const availableCart = state.cart.filter((line) => itemMap.has(line.id));
    if (availableCart.length !== state.cart.length) {
      state.cart = availableCart;
      persist();
      renderCart();
      if (error) {
        error.hidden = false;
        error.textContent = "Some items are no longer available. Please review your basket.";
      }
      toast("Some items are no longer available");
      return;
    }

    const total = cartSubtotal();
    const reference = "MP-" + String(Math.floor(1000 + Math.random() * 9000));
    const eta = isDelivery ? "45–60 min" : "15 min";

    const payload = {
      reference,
      status: "new",
      customerName: name,
      customerPhone: phone,
      customerEmail: email,
      address,
      postcode,
      notes: String(data.get("notes") || "").trim(),
      payment: String(data.get("payment") || "card") === "cash"
        ? "Cash on collection (demo)"
        : "Card online (demo)",
      service: isDelivery ? "Delivery" : "Collection",
      eta,
      total,
      createdAt: new Date().toISOString(),
      items: state.cart.map((line) => {
        const item = itemMap.get(line.id) || {};
        const unitPrice = lineUnitPrice(line);
        return {
          id: line.id,
          name: item.name || line.id,
          qty: line.qty,
          price: unitPrice,
          unitPrice,
          lineTotal: unitPrice * line.qty,
          options: line.options || undefined
        };
      })
    };

    const submit = form.querySelector('[type="submit"]');
    if (submit) submit.disabled = true;
    const result = await postOrder(payload);
    if (submit) submit.disabled = false;

    state.lastOrder = {
      reference: reference,
      total: total,
      service: isDelivery ? "Delivery" : "Collection",
      eta: eta
    };

    const grid = $("#checkout-grid");
    const success = $("#checkout-success");
    if (grid) grid.hidden = true;
    if (success) success.hidden = false;

    const refEl = $("#order-ref");
    const serviceEl = $("#success-service");
    const etaEl = $("#success-eta");
    const totalEl = $("#success-total");
    if (refEl) refEl.textContent = reference;
    if (serviceEl) serviceEl.textContent = state.lastOrder.service;
    if (etaEl) etaEl.textContent = eta;
    if (totalEl) totalEl.textContent = money(total);

    const emailStatus = $("#email-status");
    if (emailStatus) {
      emailStatus.textContent = result.emailSent
        ? "Confirmation email sent to " + email + "."
        : "Local demo — nothing was charged.";
    }

    state.cart = [];
    persist();
    renderCart();
    renderFavourites();
    toast(result.emailSent
      ? "Order placed — confirmation email sent"
      : result.ok
        ? "Order placed — it's in the admin portal"
        : "Order placed — check the admin Orders tab");
  }

  /* ------------------------------------------------------------------------
     Search modal
     ------------------------------------------------------------------------ */

  function renderSearchResults(query) {
    const resultsEl = $("#search-results");
    if (!resultsEl) return;

    const needle = query.trim().toLowerCase();
    if (!needle) {
      resultsEl.innerHTML = '<p class="search-hint">Start typing to search the full Milano menu.</p>';
      return;
    }

    const results = allItems
      .filter((item) =>
        (item.name + " " + item.desc + " " + item.categoryName).toLowerCase().includes(needle)
      )
      .slice(0, 24);

    if (!results.length) {
      resultsEl.innerHTML =
        '<p class="search-no-results">No matches for “' + escapeHtml(query.trim()) +
        '”. Try “pizza”, “wings” or “pasta”.</p>';
      return;
    }

    resultsEl.innerHTML = results
      .map(
        (item) =>
          '<div class="search-result">' +
            '<div class="search-result-thumb' + (item.img ? "" : " no-img") + '">' + thumbHtml(item) + "</div>" +
            '<div class="search-result-info">' +
              "<h4>" + escapeHtml(item.name) + "</h4>" +
              "<span>" + escapeHtml(item.categoryName) + "</span>" +
            "</div>" +
            '<span class="search-result-price">' + money(itemPrice(item)) + "</span>" +
            '<button class="fav-add" type="button" data-add="' + item.id +
              '" aria-label="Add ' + escapeHtml(item.name) + ' to basket">' +
              '<svg class="ico" aria-hidden="true"><use href="#i-plus"></use></svg>' +
            "</button>" +
          "</div>"
      )
      .join("");
  }

  function openSearch() {
    const modal = $("#search-modal");
    const input = $("#search-modal-input");
    if (input) input.value = "";
    renderSearchResults("");
    openModal(modal);
  }

  /* ------------------------------------------------------------------------
     Toasts
     ------------------------------------------------------------------------ */

  function toast(message) {
    const stack = $("#toast-stack");
    if (!stack) return;

    while (stack.children.length >= 3) {
      stack.firstElementChild.remove();
    }

    const el = document.createElement("div");
    el.className = "toast";
    el.innerHTML =
      '<span class="toast-ico"><svg class="ico" aria-hidden="true"><use href="#i-check"></use></svg></span>' +
      "<span>" + escapeHtml(message) + "</span>";
    stack.appendChild(el);

    window.setTimeout(() => {
      el.classList.add("is-leaving");
      window.setTimeout(() => el.remove(), 320);
    }, 2800);
  }

  /* ------------------------------------------------------------------------
     Reveal on scroll
     ------------------------------------------------------------------------ */

  let revealObserver = null;

  function initRevealObserver() {
    if (!("IntersectionObserver" in window)) {
      $$(".reveal").forEach((el) => el.classList.add("is-visible"));
      return;
    }

    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );

    observeReveals(document);
  }

  function observeReveals(scope) {
    const root = scope || document;
    if (revealObserver) {
      $$(".reveal:not(.is-visible)", root).forEach((el) => revealObserver.observe(el));
    } else {
      $$(".reveal", root).forEach((el) => el.classList.add("is-visible"));
    }
  }

  /* ------------------------------------------------------------------------
     Mobile nav
     ------------------------------------------------------------------------ */

  function setNav(open) {
    const header = $("#site-header");
    const nav = $("#mobile-nav");
    const toggle = $("#nav-toggle");
    if (!header || !nav || !toggle) return;

    header.classList.toggle("nav-open", open);
    nav.setAttribute("aria-hidden", open ? "false" : "true");
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");

    const use = toggle.querySelector("use");
    if (use) use.setAttribute("href", open ? "#i-close" : "#i-menu");
  }

  function closeNav() {
    setNav(false);
  }

  function goToMenu() {
    closeNav();
    const menu = $("#menu");
    if (menu) menu.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /* ------------------------------------------------------------------------
     PWA install
     ------------------------------------------------------------------------ */

  let deferredInstallPrompt = null;

  function isStandalone() {
    return (
      window.matchMedia("(display-mode: standalone)").matches ||
      window.navigator.standalone === true
    );
  }

  function updateInstallUI() {
    const status = $("#install-status");
    const button = $("#install-app");
    if (!status) return;

    if (isStandalone()) {
      status.textContent = "Installed — open it from your home screen.";
      if (button) button.textContent = "App installed";
    }
  }

  function initInstall() {
    updateInstallUI();

    window.addEventListener("beforeinstallprompt", (event) => {
      event.preventDefault();
      deferredInstallPrompt = event;
      const status = $("#install-status");
      if (status) status.textContent = "Ready to install · free · iPhone & Android";
    });

    window.addEventListener("appinstalled", () => {
      deferredInstallPrompt = null;
      updateInstallUI();
      toast("Milano app installed — nice one");
    });

    const button = $("#install-app");
    if (button) {
      button.addEventListener("click", async () => {
        if (isStandalone()) {
          toast("You're already using the installed app");
          return;
        }

        if (deferredInstallPrompt) {
          deferredInstallPrompt.prompt();
          try {
            const choice = await deferredInstallPrompt.userChoice;
            if (choice && choice.outcome === "accepted") {
              toast("Installing the Milano app…");
            }
          } catch (error) {
            /* prompt can only be used once */
          }
          deferredInstallPrompt = null;
          return;
        }

        openModal($("#install-modal"));
      });
    }
  }

  /* ------------------------------------------------------------------------
     Events
     ------------------------------------------------------------------------ */

  function bindEvents() {
    document.addEventListener("click", (event) => {
      const addButton = event.target.closest("[data-add]");
      if (addButton) {
        event.preventDefault();
        const item = itemMap.get(addButton.dataset.add);
        if (needsCustomise(item)) openCustomise(addButton.dataset.add);
        else addToCart(addButton.dataset.add);
        return;
      }

      const qtyButton = event.target.closest("[data-qty]");
      if (qtyButton) {
        const row = qtyButton.closest(".cart-item");
        if (row) changeQty(row.dataset.key || row.dataset.id, Number(qtyButton.dataset.qty));
        return;
      }

      const removeButton = event.target.closest("[data-remove]");
      if (removeButton) {
        const row = removeButton.closest(".cart-item");
        if (row) removeFromCart(row.dataset.key || row.dataset.id);
        return;
      }

      const serviceButton = event.target.closest(".service-btn[data-service]");
      if (serviceButton) {
        setService(serviceButton.dataset.service);
        if (serviceButton.dataset.serviceJump === "menu") goToMenu();
        return;
      }

      const catButton = event.target.closest("[data-cat]");
      if (catButton) {
        setCategory(catButton.dataset.cat);
        return;
      }

      const jumpLink = event.target.closest("[data-jump-cat]");
      if (jumpLink) {
        setCategory(jumpLink.dataset.jumpCat);
        return;
      }

      if (event.target.closest("#search-open")) {
        openSearch();
        return;
      }

      if (event.target.closest("#cart-open") || event.target.closest("#tab-cart")) {
        openCart();
        return;
      }

      if (event.target.closest("#cart-close") || event.target.closest("#scrim")) {
        closeCart();
        return;
      }

      if (event.target.closest("#checkout-open")) {
        openCheckout();
        return;
      }

      if (event.target.closest("#cart-browse")) {
        closeCart();
        goToMenu();
        return;
      }

      if (event.target.closest("#nav-toggle")) {
        const header = $("#site-header");
        setNav(!header.classList.contains("nav-open"));
        return;
      }

      if (event.target.closest("#mobile-nav a")) {
        closeNav();
        return;
      }

      if (event.target.closest("[data-open-rewards]")) {
        closeNav();
        const form = $("#rewards-form");
        const success = $("#rewards-success");
        if (form) {
          form.hidden = false;
          form.reset();
        }
        if (success) success.hidden = true;
        openModal($("#rewards-modal"));
        return;
      }

      const closeButton = event.target.closest("[data-close-modal]");
      if (closeButton) {
        closeModal(closeButton.closest(".modal"));
        return;
      }

      if (event.target.classList.contains("modal")) {
        closeModal(event.target);
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        const openModals = $$(".modal.is-open");
        if (openModals.length) {
          closeModal(openModals[openModals.length - 1]);
          return;
        }
        if ($(".cart-drawer.is-open")) {
          closeCart();
          return;
        }
        const header = $("#site-header");
        if (header && header.classList.contains("nav-open")) closeNav();
        return;
      }

      if (event.key !== "Tab") return;

      const overlay = $$(".modal.is-open, .cart-drawer.is-open").pop();
      if (!overlay) return;

      const focusable = $$(
        'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
        overlay
      ).filter((el) => el.offsetParent !== null);

      if (!focusable.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });

    const menuSearch = $("#menu-search-input");
    if (menuSearch) {
      menuSearch.addEventListener("input", (event) => setSearch(event.target.value));
    }

    const clearSearch = $("#clear-search");
    if (clearSearch) {
      clearSearch.addEventListener("click", () => {
        setSearch("");
        if (menuSearch) menuSearch.value = "";
      });
    }

    const searchInput = $("#search-modal-input");
    if (searchInput) {
      searchInput.addEventListener("input", (event) => renderSearchResults(event.target.value));
    }

    const checkoutForm = $("#checkout-form");
    if (checkoutForm) {
      checkoutForm.addEventListener("submit", handleCheckoutSubmit);
    }

    const customiseForm = $("#customise-form");
    if (customiseForm) {
      customiseForm.addEventListener("submit", handleCustomiseSubmit);
    }

    const customiseModal = $("#customise-modal");
    if (customiseModal) {
      customiseModal.addEventListener("change", () => {
        updateCustomisePrice();
        syncDealToppings(customiseModal);
      });
    }

    const rewardsForm = $("#rewards-form");
    if (rewardsForm) {
      rewardsForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const name = String(new FormData(rewardsForm).get("firstname") || "").trim();
        const success = $("#rewards-success");
        rewardsForm.hidden = true;
        if (success) {
          success.hidden = false;
          const heading = success.querySelector("h3");
          if (heading) heading.textContent = name ? "You're in, " + name + "." : "You're in.";
        }
      });
    }

    const header = $("#site-header");
    if (header) {
      header.addEventListener("click", (event) => {
        if (!header.classList.contains("nav-open")) return;
        if (event.target.closest(".mobile-nav") || event.target.closest("#nav-toggle")) return;
        closeNav();
      });
    }

    window.addEventListener("resize", () => {
      if (window.innerWidth > 1024) closeNav();
    });

    window.addEventListener("scroll", updateActiveTab, { passive: true });
  }

  /* ------------------------------------------------------------------------
     Active mobile tab
     ------------------------------------------------------------------------ */

  function updateActiveTab() {
    const tabLinks = $$('.mobile-tabbar .tab-link[href^="#"]');
    if (!tabLinks.length) return;

    const offset = window.scrollY + window.innerHeight * 0.35;
    let current = "home";

    ["home", "deals", "favourites", "menu"].forEach((id) => {
      const section = document.getElementById(id);
      if (section && section.offsetTop <= offset) current = id;
    });

    tabLinks.forEach((link) => {
      link.classList.toggle("is-active", link.getAttribute("href") === "#" + current);
    });
  }

  /* ------------------------------------------------------------------------
     Service worker
     ------------------------------------------------------------------------ */

  function initServiceWorker() {
    if (!("serviceWorker" in navigator)) return;
    if (!/^https?:$/.test(window.location.protocol)) return;

    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js").catch(() => {
        /* offline support is optional */
      });
    });
  }

  /* ------------------------------------------------------------------------
     Init
     ------------------------------------------------------------------------ */

  function init() {
    renderDeals();
    renderFavourites();
    $$('a[href="#favourites"]').forEach((link) => link.addEventListener("click", renderFavourites));
    renderMenuTabs();
    renderMenu();
    renderCart();
    syncServiceUI();
    bindEvents();
    initRevealObserver();
    initInstall();
    initServiceWorker();
    updateActiveTab();

    const year = $("#year");
    if (year) year.textContent = new Date().getFullYear();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
