(function () {
  "use strict";

  const CART_KEY = "nexus_cart";

  const grid = document.getElementById("product-grid");
  const searchInput = document.getElementById("search-input");
  const addBtn = document.getElementById("add-product-btn");
  const badge = document.getElementById("cart-badge");
  const searchCount = document.getElementById("search-count");
  const emptyState = document.getElementById("empty-state");
  const emptyQuery = document.getElementById("empty-query");
  const splash = document.getElementById("splash");

  let allProducts = [];
  let sampleIndex  = 0;

  function loadCart() {
    try { return JSON.parse(localStorage.getItem(CART_KEY)) || {}; }
    catch(e) { return {}; }
  }

  function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }

  function cartCount() {
    const cart = loadCart();
    return Object.values(cart).reduce(function(s, item){ return s + item.qty; }, 0);
  }

  function addToCart(title, price, img) {
    const cart = loadCart();
    if (cart[title]) {
      cart[title].qty += 1;
    } else {
      cart[title] = { title, price, img, qty: 1 };
    }
    saveCart(cart);
  }

  function removeFromCart(title) {
    const cart = loadCart();
    delete cart[title];
    saveCart(cart);
  }

  function updateBadge() {
    if (!badge) return;
    const n = cartCount();
    badge.textContent = n;
    badge.classList.toggle("visible", n > 0);
  }

  function syncCardsToCart() {
    const cart = loadCart();
    grid.querySelectorAll(".product-card").forEach(function(card) {
      const title = card.getAttribute("data-title");
      const btn   = card.querySelector(".btn-cart");
      if (cart[title]) {
        card.classList.add("in-cart");
        btn.textContent = "Added";
        btn.classList.add("added");
      }
    });
  }

  if (splash) {
    setTimeout(function () {
      splash.classList.add("fade-out");
      setTimeout(function () { splash.remove(); }, 550);
    }, 2000);
  }

  grid.addEventListener("click", function (e) {
    const btn = e.target.closest(".btn-cart");
    if (!btn) return;
    const card  = btn.closest(".product-card");
    const title = card.getAttribute("data-title");
    const price = card.getAttribute("data-price");
    const img   = card.getAttribute("data-img");
    const cart  = loadCart();
    const isAdded = !!cart[title];

    if (isAdded) {
      removeFromCart(title);
      btn.textContent = "Add to Cart";
      btn.classList.remove("added");
      card.classList.remove("in-cart");
      showToast(title + " removed from cart", "");
    } else {
      addToCart(title, price, img);
      btn.textContent = "Added";
      btn.classList.add("added");
      card.classList.add("in-cart");
      showToast(title + " added to cart! 🛍️", "success");
    }
    updateBadge();
  });

  var searchTimer;
  searchInput.addEventListener("input", function () {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(function () { runFilter(); }, 180);
  });

  function runFilter() {
    const q = searchInput.value.toLowerCase().trim();
    const cards = grid.querySelectorAll(".product-card");
    let visible = 0;
    cards.forEach(function (card) {
      const match = card.getAttribute("data-title").toLowerCase().includes(q);
      card.classList.toggle("hidden", !match);
      if (match) visible++;
    });

    const isEmpty = visible === 0 && q.length > 0;
    if (emptyState)  emptyState.classList.toggle("hidden", !isEmpty);
    if (emptyQuery)  emptyQuery.textContent = q;

    if (searchCount) {
      searchCount.textContent = q.length
        ? visible + " product" + (visible !== 1 ? "s" : "") + " found"
        : "";
    }
  }

  addBtn.addEventListener("click", function () {
    const pool = allProducts.filter(function (p) { return !p.featured; });
    if (!pool.length) return;
    const p    = pool[sampleIndex % pool.length];
    sampleIndex++;
    const card = createCard(p);
    grid.appendChild(card);
    runFilter();
    const cart = loadCart();
    if (cart[p.title]) {
      const btn = card.querySelector(".btn-cart");
      btn.textContent = "Added";
      btn.classList.add("added");
      card.classList.add("in-cart");
    }
    showToast(p.title + " added to product list!", "success");
  });

  function createCard({ title, price, description, image }) {
    const card = document.createElement("div");
    card.className = "product-card";
    card.setAttribute("role", "listitem");
    card.setAttribute("data-title", title);
    const priceFormatted = parseFloat(price).toFixed(2);
    card.setAttribute("data-price", priceFormatted);
    card.setAttribute("data-img", image);
    card.innerHTML = `
      <img class="product-card__image" loading="lazy" src="${image}" alt="${title}" />
      <div class="product-card__body">
        <h2 class="product-card__title">${title}</h2>
        <p class="product-card__description">${description}</p>
        <span class="product-card__price">$${parseFloat(price).toFixed(2)}</span>
        <button class="btn btn-cart" aria-label="Add ${title} to cart">Add to Cart</button>
      </div>`;
    card.style.cssText += "opacity:0;transform:translateY(14px);transition:opacity .35s,transform .35s";
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        card.style.opacity = "1";
        card.style.transform = "translateY(0)";
      });
    });
    return card;
  }

  function showToast(msg, type) {
    const container = document.getElementById("toast-container");
    if (!container) return;
    const t = document.createElement("div");
    t.className = "toast" + (type ? " " + type : "");
    t.textContent = msg;
    container.appendChild(t);
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { t.classList.add("show"); });
    });
    setTimeout(function () {
      t.classList.remove("show");
      setTimeout(function () { t.remove(); }, 300);
    }, 2800);
  }

  function init() {
    fetch("./products.json")
      .then(function (res) { return res.json(); })
      .then(function (products) {
        allProducts = products;
        products
          .filter(function (p) { return p.featured; })
          .forEach(function (p) {
            const card = createCard(p);
            card.style.cssText = "";
            grid.appendChild(card);
          });
        updateBadge();
        syncCardsToCart();
      })
      .catch(function (err) {
        console.error("[NexusStore] Could not load products.json:", err);
      });
  }

  init();

})();