(function () {
  "use strict";

  const CART_KEY = "nexus_cart";
  const SHIPPING = 5.99;

  const cartItemsList = document.getElementById("cart-items-list");
  const cartEmpty = document.getElementById("cart-empty");
  const badge = document.getElementById("cart-badge");
  const summarySubtotal = document.getElementById("summary-subtotal");
  const summaryShipping = document.getElementById("summary-shipping");
  const summaryTotal = document.getElementById("summary-total");
  const btnPay = document.getElementById("btn-pay");
  const modalBackdrop = document.getElementById("modal-backdrop");
  const modalIcon = document.getElementById("modal-icon");
  const modalTitle = document.getElementById("modal-title");
  const modalBody = document.getElementById("modal-body");
  const modalClose = document.getElementById("modal-close");
  const copyPix = document.getElementById("copy-pix");

  function loadCart() {
    try { return JSON.parse(localStorage.getItem(CART_KEY)) || {}; }
    catch(e) { return {}; }
  }
  function saveCart(cart) { localStorage.setItem(CART_KEY, JSON.stringify(cart)); }

  function renderCart() {
    const cart  = loadCart();
    const items = Object.values(cart);
    cartItemsList.innerHTML = "";

    if (items.length === 0) {
      cartEmpty.classList.remove("hidden");
      btnPay.disabled = true;
      updateSummary(0);
      if (badge) { badge.textContent = ""; badge.classList.remove("visible"); }
      return;
    }

    cartEmpty.classList.add("hidden");
    btnPay.disabled = false;

    items.forEach(function (item) {
      const div = document.createElement("div");
      div.className = "cart-item";
      div.setAttribute("data-title", item.title);
      div.innerHTML = `
        <img class="cart-item__img" src="${item.img}" alt="${item.title}" loading="lazy"/>
        <div class="cart-item__info">
          <p class="cart-item__title">${item.title}</p>
          <p class="cart-item__price" id="price-${slug(item.title)}">$${(parseFloat(item.price) * item.qty).toFixed(2)}</p>
          <div class="qty-control">
            <button class="qty-btn" data-action="dec" data-title="${item.title}" aria-label="Decrease quantity">−</button>
            <span class="qty-value" id="qty-${slug(item.title)}">${item.qty}</span>
            <button class="qty-btn" data-action="inc" data-title="${item.title}" aria-label="Increase quantity">+</button>
          </div>
        </div>
        <button class="cart-item__remove" data-title="${item.title}" aria-label="Remove ${item.title}">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
            <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
            <path d="M10 11v6"/><path d="M14 11v6"/>
          </svg>
        </button>`;
      cartItemsList.appendChild(div);
    });

    const sub = items.reduce(function(s, i) { return s + parseFloat(i.price) * i.qty; }, 0);
    updateSummary(sub);

    const count = items.reduce(function(s,i){ return s + i.qty; }, 0);
    if (badge) { badge.textContent = count; badge.classList.toggle("visible", count > 0); }
  }

  function slug(str) { return str.replace(/\s+/g,"_").toLowerCase(); }

  function updateSummary(sub) {
    const ship  = sub > 0 ? SHIPPING : 0;
    const total = sub + ship;
    if (summarySubtotal) summarySubtotal.textContent = "$" + sub.toFixed(2);
    if (summaryShipping) summaryShipping.textContent  = ship > 0 ? "$" + ship.toFixed(2) : "Free";
    if (summaryTotal) summaryTotal.textContent = "$" + total.toFixed(2);
  }

  cartItemsList.addEventListener("click", function(e) {
    const removeBtn = e.target.closest(".cart-item__remove");
    if (removeBtn) {
      const title = removeBtn.getAttribute("data-title");
      const cart  = loadCart();
      delete cart[title];
      saveCart(cart);
      renderCart();
      showToast(title + " removed", "");
      return;
    }
    const qtyBtn = e.target.closest(".qty-btn");
    if (qtyBtn) {
      const title  = qtyBtn.getAttribute("data-title");
      const action = qtyBtn.getAttribute("data-action");
      const cart   = loadCart();
      if (!cart[title]) return;
      if (action === "inc") {
        cart[title].qty += 1;
      } else {
        cart[title].qty -= 1;
        if (cart[title].qty <= 0) { delete cart[title]; saveCart(cart); renderCart(); return; }
      }
      saveCart(cart);
      renderCart();
    }
  });

  document.querySelectorAll(".payment-tab").forEach(function(tab) {
    tab.addEventListener("click", function() {
      document.querySelectorAll(".payment-tab").forEach(function(t) {
        t.classList.remove("active"); t.setAttribute("aria-selected","false");
      });
      document.querySelectorAll(".payment-form-panel").forEach(function(p) {
        p.classList.remove("active");
      });
      tab.classList.add("active");
      tab.setAttribute("aria-selected","true");
      document.getElementById("panel-" + tab.getAttribute("data-tab")).classList.add("active");
    });
  });

  const cardNumberInput = document.getElementById("card-number");
  const cardBrand = document.getElementById("card-brand");
  if (cardNumberInput) {
    cardNumberInput.addEventListener("input", function() {
      let v = this.value.replace(/\D/g,"").slice(0,16);
      this.value = v.replace(/(.{4})/g,"$1 ").trim();
      const brands = { "4":"Visa", "5":"MC", "3":"Amex", "6":"Elo" };
      cardBrand.textContent = brands[v[0]] || "💳";
    });
  }

  const expiryInput = document.getElementById("card-expiry");
  if (expiryInput) {
    expiryInput.addEventListener("input", function() {
      let v = this.value.replace(/\D/g,"");
      if (v.length >= 3) v = v.slice(0,2) + "/" + v.slice(2,4);
      this.value = v;
    });
  }

  function clearErrors() {
    document.querySelectorAll(".field-error").forEach(function(el){ el.textContent=""; });
    document.querySelectorAll(".form-control").forEach(function(el){ el.classList.remove("error"); });
  }

  function setError(fieldId, errId, msg) {
    const field = document.getElementById(fieldId);
    const err = document.getElementById(errId);
    if (field) field.classList.add("error");
    if (err) err.textContent = msg;
    return false;
  }

  function validateCard() {
    clearErrors();
    let valid = true;
    const num = (document.getElementById("card-number").value || "").replace(/\s/g,"");
    const name = (document.getElementById("card-name").value   || "").trim();
    const exp = (document.getElementById("card-expiry").value || "").trim();
    const cvv = (document.getElementById("card-cvv").value    || "").trim();

    if (num.length < 13) valid = setError("card-number","err-card-number","Enter a valid card number.");
    if (!name)           valid = setError("card-name","err-card-name","Cardholder name is required.");
    if (!/^\d{2}\/\d{2}$/.test(exp)) valid = setError("card-expiry","err-card-expiry","Use MM/YY format.");
    if (cvv.length < 3)  valid = setError("card-cvv","err-card-cvv","CVV must be 3-4 digits.");
    return valid;
  }

  if (btnPay) {
    btnPay.addEventListener("click", function() {
      const activeTab = document.querySelector(".payment-tab.active");
      const method    = activeTab ? activeTab.getAttribute("data-tab") : "card";

      if (method === "card" && !validateCard()) return;

      btnPay.disabled = true;
      btnPay.textContent = "Processing…";

      setTimeout(function() {
        btnPay.disabled = false;
        btnPay.textContent = "Confirm Payment";

        const success = Math.random() > 0.15;
        if (success) {
          localStorage.removeItem(CART_KEY);
          openModal("success",
            "Payment Confirmed! 🎉",
            "Your order has been placed successfully. You'll receive a confirmation email shortly.");
        } else {
          openModal("error",
            "Payment Failed",
            "We couldn't process your payment. Please check your details and try again.");
        }
      }, 1800);
    });
  }

  function openModal(type, title, body) {
    const icons = { success: "✓", error: "✕" };
    modalIcon.className  = "modal__icon " + type;
    modalIcon.textContent = icons[type];
    modalTitle.textContent = title;
    modalBody.textContent  = body;
    modalBackdrop.classList.add("open");
    modalClose.focus();
  }

  if (modalClose) {
    modalClose.addEventListener("click", function() {
      modalBackdrop.classList.remove("open");
      if (loadCart() && Object.keys(loadCart()).length === 0) {
        window.location.href = "index.html";
      }
    });
  }

  if (modalBackdrop) {
    modalBackdrop.addEventListener("click", function(e) {
      if (e.target === modalBackdrop) modalBackdrop.classList.remove("open");
    });
  }

  if (copyPix) {
    copyPix.addEventListener("click", function() {
      const code = document.getElementById("pix-code").textContent;
      navigator.clipboard.writeText(code).then(function() {
        showToast("Pix code copied!", "success");
      }).catch(function() {
        showToast("Could not copy automatically.", "");
      });
    });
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

  renderCart();

})();