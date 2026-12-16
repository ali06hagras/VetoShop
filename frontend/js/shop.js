const filterGroups = document.querySelectorAll(".filter-bar");
const shopTabs = document.querySelectorAll(".shop-tab");
const shopPanels = document.querySelectorAll(".shop-panel");

const saleGrid = document.querySelector("#sale-grid");
const adoptGrid = document.querySelector("#adopt-grid");
const productsGrid = document.querySelector("#products-grid");

const isAnimalsPage = Boolean(saleGrid && adoptGrid);
const isProductsPage = Boolean(productsGrid);

const activeFilters = { pet: "all", category: "all" };
let activeTab = "sale";

function capitalize(word) {
  if (!word) {
    return "";
  }
  return word.charAt(0).toUpperCase() + word.slice(1);
}

function singularCategory(cat) {
  if (cat === "dogs") return "Dog";
  if (cat === "cats") return "Cat";
  if (cat === "birds") return "Bird";
  return capitalize(cat);
}

function buildPetCard(pet) {
  const card = document.createElement("article");
  card.className = "shop-card";

  const detailUrl = "details.html?type=pet&id=" + encodeURIComponent(pet._id);

  const imgLink = document.createElement("a");
  imgLink.href = detailUrl;
  const img = document.createElement("img");
  img.src = pet.image || "images/animals/golden-retriever.jpg";
  img.alt = pet.name;
  imgLink.appendChild(img);

  const body = document.createElement("div");
  body.className = "card-body";

  const tag = document.createElement("p");
  tag.className = "card-tag";
  tag.textContent = singularCategory(pet.category);

  const title = document.createElement("h3");
  const titleLink = document.createElement("a");
  titleLink.href = detailUrl;
  titleLink.className = "card-title-link";
  titleLink.textContent = pet.name;
  title.appendChild(titleLink);

  const meta = document.createElement("p");
  meta.className = "card-meta";
  meta.textContent = [pet.age, pet.gender, pet.health].filter(Boolean).join(" · ");

  const desc = document.createElement("p");
  desc.className = "card-text";
  desc.textContent = pet.description;

  const bottom = document.createElement("div");
  bottom.className = "card-bottom";

  const price = document.createElement("p");
  if (pet.listingType === "adopt") {
    price.className = "card-price card-fee";
    price.textContent = "Adoption fee " + formatPrice(pet.price);
  } else {
    price.className = "card-price";
    price.textContent = formatPrice(pet.price);
  }

  const actions = document.createElement("div");
  actions.className = "card-actions";

  const detailsLink = document.createElement("a");
  detailsLink.href = detailUrl;
  detailsLink.className = "details-link";
  detailsLink.textContent = "Details";

  const actionButton = document.createElement("button");
  actionButton.type = "button";

  if (pet.listingType === "adopt") {
    actionButton.className = "btn btn-black adopt-button";
    actionButton.textContent = "Adopt " + pet.name;
    actionButton.addEventListener("click", function () {
      openAdopt(pet.name, pet._id);
    });
  } else {
    actionButton.className = "btn btn-black add-button";
    actionButton.textContent = "Add to Cart";
    actionButton.addEventListener("click", function () {
      addToCart({
        id: pet._id,
        name: pet.name,
        price: Number(pet.price),
        image: pet.image || "images/animals/golden-retriever.jpg",
        single: true,
      });
      actionButton.textContent = "Added";
      actionButton.classList.add("added");
      setTimeout(function () {
        actionButton.textContent = "Add to Cart";
        actionButton.classList.remove("added");
      }, 1200);
    });
  }

  actions.appendChild(detailsLink);
  actions.appendChild(actionButton);

  bottom.appendChild(price);
  bottom.appendChild(actions);

  body.appendChild(tag);
  body.appendChild(title);
  body.appendChild(meta);
  body.appendChild(desc);
  body.appendChild(bottom);

  card.appendChild(imgLink);
  card.appendChild(body);
  return card;
}

function buildProductCard(product) {
  const card = document.createElement("article");
  card.className = "shop-card";

  const detailUrl = "details.html?type=product&id=" + encodeURIComponent(product._id);

  const imgLink = document.createElement("a");
  imgLink.href = detailUrl;
  const img = document.createElement("img");
  img.src = product.image || "images/products/dog-food.jpg";
  img.alt = product.name;
  imgLink.appendChild(img);

  const body = document.createElement("div");
  body.className = "card-body";

  const tag = document.createElement("p");
  tag.className = "card-tag";
  tag.textContent = product.tag || capitalize(product.category);

  const title = document.createElement("h3");
  const titleLink = document.createElement("a");
  titleLink.href = detailUrl;
  titleLink.className = "card-title-link";
  titleLink.textContent = product.name;
  title.appendChild(titleLink);

  const desc = document.createElement("p");
  desc.className = "card-text";
  desc.textContent = product.description;

  const bottom = document.createElement("div");
  bottom.className = "card-bottom";

  const price = document.createElement("p");
  price.className = "card-price";
  price.textContent = formatPrice(product.price);

  const actions = document.createElement("div");
  actions.className = "card-actions";

  const detailsLink = document.createElement("a");
  detailsLink.href = detailUrl;
  detailsLink.className = "details-link";
  detailsLink.textContent = "Details";

  const addButton = document.createElement("button");
  addButton.type = "button";
  addButton.className = "btn btn-black add-button";
  addButton.textContent = "Add to Cart";
  addButton.addEventListener("click", function () {
    addToCart({
      id: product._id,
      name: product.name,
      price: Number(product.price),
      image: product.image || "images/products/dog-food.jpg",
      single: false,
    });
    addButton.textContent = "Added";
    addButton.classList.add("added");
    setTimeout(function () {
      addButton.textContent = "Add to Cart";
      addButton.classList.remove("added");
    }, 1200);
  });

  actions.appendChild(detailsLink);
  actions.appendChild(addButton);

  bottom.appendChild(price);
  bottom.appendChild(actions);

  body.appendChild(tag);
  body.appendChild(title);
  body.appendChild(desc);
  body.appendChild(bottom);

  card.appendChild(imgLink);
  card.appendChild(body);
  return card;
}

async function loadAnimals() {
  if (!isAnimalsPage) {
    return;
  }

  const params = new URLSearchParams();
  params.set("listingType", activeTab);
  if (activeFilters.pet !== "all") {
    params.set("category", activeFilters.pet);
  }

  const targetGrid = activeTab === "adopt" ? adoptGrid : saleGrid;
  const targetPanel = document.querySelector("#panel-" + activeTab);
  const emptyMsg = targetPanel.querySelector(".empty-message");

  targetGrid.innerHTML = '<p class="loading-message">Loading animals...</p>';
  emptyMsg.classList.remove("show");

  try {
    const pets = await apiRequest("/pets?" + params.toString());
    targetGrid.innerHTML = "";
    pets.forEach(function (pet) {
      targetGrid.appendChild(buildPetCard(pet));
    });
    emptyMsg.classList.toggle("show", pets.length === 0);
  } catch (err) {
    targetGrid.innerHTML = "";
    emptyMsg.textContent = "Could not load animals from the server.";
    emptyMsg.classList.add("show");
  }
}

async function loadProducts() {
  if (!isProductsPage) {
    return;
  }

  const params = new URLSearchParams();
  if (activeFilters.category !== "all") {
    params.set("category", activeFilters.category);
  }
  if (activeFilters.pet !== "all") {
    params.set("pet", activeFilters.pet);
  }

  const panel = document.querySelector("#panel-products");
  const emptyMsg = panel.querySelector(".empty-message");

  productsGrid.innerHTML = '<p class="loading-message">Loading supplies...</p>';
  emptyMsg.classList.remove("show");

  try {
    const qs = params.toString();
    const products = await apiRequest("/products" + (qs ? "?" + qs : ""));
    productsGrid.innerHTML = "";
    products.forEach(function (product) {
      productsGrid.appendChild(buildProductCard(product));
    });
    emptyMsg.classList.toggle("show", products.length === 0);
  } catch (err) {
    productsGrid.innerHTML = "";
    emptyMsg.textContent = "Could not load supplies from the server.";
    emptyMsg.classList.add("show");
  }
}

function refreshList() {
  if (isAnimalsPage) {
    loadAnimals();
  } else if (isProductsPage) {
    loadProducts();
  }
}

function setFilter(group, value) {
  activeFilters[group] = value;

  filterGroups.forEach(function (bar) {
    if (bar.getAttribute("data-group") === group) {
      bar.querySelectorAll(".filter-button").forEach(function (button) {
        button.classList.toggle("active", button.getAttribute("data-filter") === value);
      });
    }
  });

  refreshList();
}

filterGroups.forEach(function (bar) {
  const group = bar.getAttribute("data-group");
  bar.querySelectorAll(".filter-button").forEach(function (button) {
    button.addEventListener("click", function () {
      setFilter(group, button.getAttribute("data-filter"));
    });
  });
});

function showTab(name) {
  activeTab = name;

  shopTabs.forEach(function (tab) {
    tab.classList.toggle("active", tab.getAttribute("data-tab") === name);
  });

  shopPanels.forEach(function (panel) {
    panel.hidden = panel.id !== "panel-" + name;
  });

  refreshList();
}

shopTabs.forEach(function (tab) {
  tab.addEventListener("click", function () {
    showTab(tab.getAttribute("data-tab"));
  });
});

const adoptModal = document.querySelector("#adopt-modal");
let openAdopt = function () {};

if (adoptModal) {
  const adoptForm = document.querySelector("#adopt-form");
  const adoptConfirmation = document.querySelector("#adopt-confirmation");
  const adoptTitle = document.querySelector("#adopt-title");
  let adoptName = "";
  let adoptId = "";

  openAdopt = function (name, id) {
    adoptName = name;
    adoptId = id || "";
    adoptTitle.textContent = "Adopt " + name;
    adoptForm.style.display = "block";
    adoptConfirmation.style.display = "none";
    adoptForm.reset();
    showAdoptError("adopt-name-error", "");
    showAdoptError("adopt-phone-error", "");
    showAdoptError("adopt-home-error", "");
    adoptModal.hidden = false;
  };

  function closeAdopt() {
    adoptModal.hidden = true;
  }

  function isDigits(text) {
    for (let i = 0; i < text.length; i++) {
      if (text[i] < "0" || text[i] > "9") {
        return false;
      }
    }
    return true;
  }

  function showAdoptError(id, message) {
    document.querySelector("#" + id).textContent = message;
  }

  function validateAdopt() {
    let isValid = true;
    const name = document.querySelector("#adopt-name").value.trim();
    const phone = document.querySelector("#adopt-phone").value.trim();
    const home = document.querySelector("#adopt-home").value.trim();

    if (name === "") {
      showAdoptError("adopt-name-error", "Please enter your name.");
      isValid = false;
    } else {
      showAdoptError("adopt-name-error", "");
    }

    if (phone.length !== 11 || phone.slice(0, 2) !== "01" || !isDigits(phone)) {
      showAdoptError("adopt-phone-error", "Phone must be 11 digits and start with 01.");
      isValid = false;
    } else {
      showAdoptError("adopt-phone-error", "");
    }

    if (home.length < 10) {
      showAdoptError("adopt-home-error", "Please tell us a little about your home.");
      isValid = false;
    } else {
      showAdoptError("adopt-home-error", "");
    }

    return isValid;
  }

  adoptForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    if (!validateAdopt()) {
      return;
    }

    const applicantName = document.querySelector("#adopt-name").value.trim();
    const phone = document.querySelector("#adopt-phone").value.trim();
    const homeDetails = document.querySelector("#adopt-home").value.trim();

    try {
      const saved = await apiRequest("/adoptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          animalName: adoptName,
          animalId: adoptId,
          applicantName: applicantName,
          phone: phone,
          homeDetails: homeDetails,
        }),
      });

      adoptConfirmation.textContent =
        "Thank you " +
        saved.applicantName +
        "! Your request to adopt " +
        saved.animalName +
        " is saved (Ref #" +
        saved._id.slice(-6) +
        "). We will call you on " +
        saved.phone +
        " to arrange a meeting.";
      adoptForm.style.display = "none";
      adoptConfirmation.style.display = "block";
    } catch (err) {
      showAdoptError("adopt-home-error", err.message);
    }
  });

  document.querySelector("#adopt-close").addEventListener("click", closeAdopt);

  adoptModal.addEventListener("click", function (event) {
    if (event.target === adoptModal) {
      closeAdopt();
    }
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      closeAdopt();
    }
  });
}

function readHash() {
  const hash = window.location.hash.replace("#", "");

  if (hash === "adopt" && document.querySelector("#panel-adopt")) {
    activeTab = "adopt";
    shopTabs.forEach(function (tab) {
      tab.classList.toggle("active", tab.getAttribute("data-tab") === "adopt");
    });
    shopPanels.forEach(function (panel) {
      panel.hidden = panel.id !== "panel-adopt";
    });
  } else if (hash === "dogs" || hash === "cats" || hash === "birds") {
    activeFilters.pet = hash;
    filterGroups.forEach(function (bar) {
      if (bar.getAttribute("data-group") === "pet") {
        bar.querySelectorAll(".filter-button").forEach(function (button) {
          button.classList.toggle("active", button.getAttribute("data-filter") === hash);
        });
      }
    });
  }

  refreshList();
}

window.addEventListener("hashchange", readHash);
readHash();
