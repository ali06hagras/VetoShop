const cartButton = document.querySelector("#cart-button");
const cartCount = document.querySelector("#cart-count");
let cart = [];

function loadCart() {
  try {
    const saved = localStorage.getItem("veto-cart");
    if (saved) {
      cart = JSON.parse(saved);
    }
  } catch (err) {
    cart = [];
  }
}

function saveCart() {
  try {
    localStorage.setItem("veto-cart", JSON.stringify(cart));
  } catch (err) {
    // Ignore storage errors in private mode
  }
}

function formatPrice(number) {
  return Number(number).toLocaleString("en-US") + " EGP";
}

loadCart();

const cartOverlay = document.createElement("div");
cartOverlay.className = "cart-overlay";
cartOverlay.hidden = true;

const cartPanel = document.createElement("aside");
cartPanel.className = "cart-panel";
cartPanel.hidden = true;
cartPanel.innerHTML =
  '<div class="cart-head"><h2>Your Cart</h2><button class="cart-close" id="cart-close" type="button" aria-label="Close cart">✕</button></div>' +
  '<div id="cart-items"></div>' +
  '<div id="cart-checkout">' +
  '<div class="cart-total"><span>Total</span><strong id="cart-total">0 EGP</strong></div>' +
  '<form id="checkout-form" novalidate>' +
  '<div class="form-field"><label for="checkout-name">Your name</label><input type="text" id="checkout-name" placeholder="Full name"><p class="error-message" id="checkout-name-error"></p></div>' +
  '<div class="form-field"><label for="checkout-phone">Phone number</label><input type="text" id="checkout-phone" placeholder="01xxxxxxxxx"><p class="error-message" id="checkout-phone-error"></p></div>' +
  '<div class="form-field"><label for="checkout-address">Address</label><input type="text" id="checkout-address" placeholder="Street, area, Alexandria"><p class="error-message" id="checkout-address-error"></p></div>' +
  '<button class="btn btn-black submit-button" type="submit">Place Order</button>' +
  '</form>' +
  '</div>' +
  '<div class="confirmation" id="checkout-confirmation"></div>';

document.body.appendChild(cartOverlay);
document.body.appendChild(cartPanel);

const cartItems = document.querySelector("#cart-items");
const cartCheckout = document.querySelector("#cart-checkout");
const cartTotal = document.querySelector("#cart-total");
const checkoutForm = document.querySelector("#checkout-form");
const checkoutConfirmation = document.querySelector("#checkout-confirmation");

function isDigits(text) {
  for (let i = 0; i < text.length; i++) {
    if (text[i] < "0" || text[i] > "9") {
      return false;
    }
  }
  return true;
}

function openCart() {
  cartOverlay.hidden = false;
  cartPanel.hidden = false;
  renderCart();
}

function closeCart() {
  cartOverlay.hidden = true;
  cartPanel.hidden = true;
}

function findItem(id) {
  for (let i = 0; i < cart.length; i++) {
    if (cart[i].id === id) {
      return cart[i];
    }
  }
  return null;
}

function addToCart(item) {
  const existing = findItem(item.id);

  if (existing) {
    if (!item.single) {
      existing.qty = existing.qty + 1;
    }
  } else {
    cart.push({ id: item.id, name: item.name, price: item.price, image: item.image, single: item.single, qty: 1 });
  }

  saveCart();
  updateCount();
}

function changeQty(id, change) {
  const item = findItem(id);
  if (!item) {
    return;
  }

  item.qty = item.qty + change;
  if (item.qty < 1) {
    removeItem(id);
    return;
  }

  saveCart();
  renderCart();
}

function removeItem(id) {
  cart = cart.filter(function (item) {
    return item.id !== id;
  });
  saveCart();
  renderCart();
}

function getTotal() {
  let total = 0;
  cart.forEach(function (item) {
    total = total + item.price * item.qty;
  });
  return total;
}

function updateCount() {
  let count = 0;
  cart.forEach(function (item) {
    count = count + item.qty;
  });
  cartCount.textContent = count;
  cartCount.style.display = count === 0 ? "none" : "block";
}

function makeButton(text, onClick, className) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = text;
  if (className) {
    button.className = className;
  }
  button.addEventListener("click", onClick);
  return button;
}

function renderCart() {
  cartItems.innerHTML = "";
  updateCount();

  if (cart.length === 0) {
    const empty = document.createElement("p");
    empty.className = "cart-empty";
    empty.textContent = checkoutConfirmation.style.display === "block" ? "" : "Your cart is empty.";
    cartItems.appendChild(empty);
    cartCheckout.style.display = "none";
    return;
  }

  cartCheckout.style.display = "block";
  checkoutConfirmation.style.display = "none";

  cart.forEach(function (item) {
    const row = document.createElement("div");
    row.className = "cart-item";

    const image = document.createElement("img");
    image.src = item.image;
    image.alt = item.name;

    const info = document.createElement("div");
    info.className = "cart-item-info";

    const name = document.createElement("p");
    name.className = "cart-item-name";
    name.textContent = item.name;

    const itemPrice = document.createElement("p");
    itemPrice.className = "cart-item-price";
    itemPrice.textContent = formatPrice(item.price);

    info.appendChild(name);
    info.appendChild(itemPrice);
    row.appendChild(image);
    row.appendChild(info);

    if (item.single) {
      row.appendChild(makeButton("Remove", function () {
        removeItem(item.id);
      }, "cart-remove"));
    } else {
      const qty = document.createElement("div");
      qty.className = "cart-qty";
      const amount = document.createElement("span");
      amount.textContent = item.qty;
      qty.appendChild(makeButton("-", function () {
        changeQty(item.id, -1);
      }));
      qty.appendChild(amount);
      qty.appendChild(makeButton("+", function () {
        changeQty(item.id, 1);
      }));
      row.appendChild(qty);
    }

    cartItems.appendChild(row);
  });

  cartTotal.textContent = formatPrice(getTotal());
}

function showCheckoutError(id, message) {
  document.querySelector("#" + id).textContent = message;
}

function validateCheckout() {
  let isValid = true;
  const name = document.querySelector("#checkout-name").value.trim();
  const phone = document.querySelector("#checkout-phone").value.trim();
  const address = document.querySelector("#checkout-address").value.trim();

  if (name === "") {
    showCheckoutError("checkout-name-error", "Please enter your name.");
    isValid = false;
  } else {
    showCheckoutError("checkout-name-error", "");
  }

  if (phone.length !== 11 || phone.slice(0, 2) !== "01" || !isDigits(phone)) {
    showCheckoutError("checkout-phone-error", "Phone must be 11 digits and start with 01.");
    isValid = false;
  } else {
    showCheckoutError("checkout-phone-error", "");
  }

  if (address === "") {
    showCheckoutError("checkout-address-error", "Please enter your address.");
    isValid = false;
  } else {
    showCheckoutError("checkout-address-error", "");
  }

  return isValid;
}

checkoutForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  if (!validateCheckout() || cart.length === 0) {
    return;
  }

  const customerName = document.querySelector("#checkout-name").value.trim();
  const phone = document.querySelector("#checkout-phone").value.trim();
  const address = document.querySelector("#checkout-address").value.trim();
  const items = cart.map(function (item) {
    return {
      itemId: item.id,
      name: item.name,
      price: item.price,
      qty: item.qty,
    };
  });

  try {
    const savedOrder = await apiRequest("/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName: customerName,
        phone: phone,
        address: address,
        items: items,
      }),
    });

    checkoutConfirmation.textContent =
      "Thank you " +
      savedOrder.customerName +
      "! Your order of " +
      formatPrice(savedOrder.total) +
      " is saved (Ref #" +
      savedOrder._id.slice(-6) +
      "). We will call you to confirm delivery.";
    cart = [];
    saveCart();
    checkoutForm.reset();
    cartItems.innerHTML = "";
    cartCheckout.style.display = "none";
    checkoutConfirmation.style.display = "block";
    updateCount();
  } catch (err) {
    showCheckoutError("checkout-address-error", err.message);
  }
});

cartButton.addEventListener("click", function () {
  checkoutConfirmation.style.display = "none";
  openCart();
});

cartOverlay.addEventListener("click", closeCart);
document.querySelector("#cart-close").addEventListener("click", closeCart);

document.addEventListener("keydown", function (event) {
  if (event.key === "Escape") {
    closeCart();
  }
});

updateCount();
