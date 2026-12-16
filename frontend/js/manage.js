const tabs = document.querySelectorAll(".manage-tab");
const panels = document.querySelectorAll(".manage-panel");

const petForm = document.querySelector("#pet-form");
const petFormTitle = document.querySelector("#pet-form-title");
const petSubmitBtn = document.querySelector("#pet-submit-btn");
const petCancelBtn = document.querySelector("#pet-cancel-btn");
const petStatus = document.querySelector("#pet-status");
const petRows = document.querySelector("#pet-rows");
const petFilterSelect = document.querySelector("#pet-filter-category");
const petSearchInput = document.querySelector("#pet-search");

const productForm = document.querySelector("#product-form");
const productFormTitle = document.querySelector("#product-form-title");
const productSubmitBtn = document.querySelector("#product-submit-btn");
const productCancelBtn = document.querySelector("#product-cancel-btn");
const productStatus = document.querySelector("#product-status");
const productRows = document.querySelector("#product-rows");
const productFilterSelect = document.querySelector("#product-filter-category");
const productSearchInput = document.querySelector("#product-search");

const appointmentsBody = document.querySelector("#appointments-body");
const adoptionsBody = document.querySelector("#adoptions-body");
const ordersBody = document.querySelector("#orders-body");

let editingPetId = null;
let editingProductId = null;

function showStatus(el, type, message) {
  el.className = "status-banner " + type;
  el.textContent = message;
}

function clearStatus(el) {
  el.className = "status-banner";
  el.textContent = "";
}

function switchTab(name) {
  tabs.forEach(function (tab) {
    tab.classList.toggle("active", tab.getAttribute("data-tab") === name);
  });
  panels.forEach(function (panel) {
    panel.hidden = panel.id !== "manage-" + name;
  });

  if (name === "pets") {
    loadManagePets();
  } else if (name === "products") {
    loadManageProducts();
  } else if (name === "submissions") {
    loadSubmissions();
  }
}

tabs.forEach(function (tab) {
  tab.addEventListener("click", function () {
    switchTab(tab.getAttribute("data-tab"));
  });
});

function resetPetForm() {
  editingPetId = null;
  petForm.reset();
  petFormTitle.textContent = "Add New Pet";
  petSubmitBtn.textContent = "Add Pet";
  petCancelBtn.hidden = true;
}

function startEditPet(pet) {
  editingPetId = pet._id;
  document.querySelector("#pet-name").value = pet.name;
  document.querySelector("#pet-category").value = pet.category;
  document.querySelector("#pet-listing").value = pet.listingType;
  document.querySelector("#pet-age").value = pet.age;
  document.querySelector("#pet-gender").value = pet.gender || "";
  document.querySelector("#pet-health").value = pet.health || "";
  document.querySelector("#pet-price").value = pet.price;
  document.querySelector("#pet-image").value = pet.image || "images/animals/golden-retriever.jpg";
  document.querySelector("#pet-description").value = pet.description;
  petFormTitle.textContent = "Edit Pet";
  petSubmitBtn.textContent = "Save Changes";
  petCancelBtn.hidden = false;
  clearStatus(petStatus);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

async function loadManagePets() {
  const params = new URLSearchParams();
  if (petFilterSelect.value !== "all") {
    params.set("category", petFilterSelect.value);
  }
  if (petSearchInput.value.trim() !== "") {
    params.set("search", petSearchInput.value.trim());
  }

  petRows.innerHTML = "<p>Loading pets...</p>";
  try {
    const qs = params.toString();
    const pets = await apiRequest("/pets" + (qs ? "?" + qs : ""));
    petRows.innerHTML = "";

    if (pets.length === 0) {
      petRows.innerHTML = "<p>No pets match this filter.</p>";
      return;
    }

    pets.forEach(function (pet) {
      const row = document.createElement("div");
      row.className = "manage-row";

      const img = document.createElement("img");
      img.src = pet.image || "images/animals/golden-retriever.jpg";
      img.alt = pet.name;

      const info = document.createElement("div");
      info.className = "manage-row-info";

      const title = document.createElement("h3");
      title.textContent = pet.name;

      const meta = document.createElement("p");
      meta.className = "manage-row-meta";
      meta.textContent =
        pet.category +
        " · " +
        (pet.listingType === "adopt" ? "Adopt" : "Sale") +
        " · " +
        pet.age +
        " · " +
        formatPrice(pet.price);

      info.appendChild(title);
      info.appendChild(meta);

      const actions = document.createElement("div");
      actions.className = "manage-row-actions";

      const viewLink = document.createElement("a");
      viewLink.className = "small-btn";
      viewLink.href = "details.html?type=pet&id=" + encodeURIComponent(pet._id);
      viewLink.textContent = "View";

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "small-btn";
      editBtn.textContent = "Edit";
      editBtn.addEventListener("click", function () {
        startEditPet(pet);
      });

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "small-btn delete-btn";
      delBtn.textContent = "Delete";
      delBtn.addEventListener("click", async function () {
        try {
          await apiRequest("/pets/" + encodeURIComponent(pet._id), { method: "DELETE" });
          if (editingPetId === pet._id) {
            resetPetForm();
          }
          showStatus(petStatus, "success", "Deleted " + pet.name + ".");
          loadManagePets();
        } catch (err) {
          showStatus(petStatus, "error", err.message);
        }
      });

      actions.appendChild(viewLink);
      actions.appendChild(editBtn);
      actions.appendChild(delBtn);

      row.appendChild(img);
      row.appendChild(info);
      row.appendChild(actions);
      petRows.appendChild(row);
    });
  } catch (err) {
    petRows.innerHTML = "<p>Could not load pets: " + err.message + "</p>";
  }
}

petForm.addEventListener("submit", async function (event) {
  event.preventDefault();
  clearStatus(petStatus);

  const payload = {
    name: document.querySelector("#pet-name").value.trim(),
    category: document.querySelector("#pet-category").value,
    listingType: document.querySelector("#pet-listing").value,
    age: document.querySelector("#pet-age").value.trim(),
    gender: document.querySelector("#pet-gender").value.trim(),
    health: document.querySelector("#pet-health").value.trim(),
    price: Number(document.querySelector("#pet-price").value),
    image: document.querySelector("#pet-image").value.trim(),
    description: document.querySelector("#pet-description").value.trim(),
  };

  try {
    if (editingPetId) {
      await apiRequest("/pets/" + encodeURIComponent(editingPetId), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      showStatus(petStatus, "success", "Updated " + payload.name + " successfully.");
      resetPetForm();
    } else {
      await apiRequest("/pets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      showStatus(petStatus, "success", "Added " + payload.name + " to the database.");
      petForm.reset();
    }
    loadManagePets();
  } catch (err) {
    showStatus(petStatus, "error", err.message);
  }
});

petCancelBtn.addEventListener("click", function () {
  resetPetForm();
  clearStatus(petStatus);
});

petFilterSelect.addEventListener("change", loadManagePets);
petSearchInput.addEventListener("input", loadManagePets);

function resetProductForm() {
  editingProductId = null;
  productForm.reset();
  productFormTitle.textContent = "Add New Supply";
  productSubmitBtn.textContent = "Add Supply";
  productCancelBtn.hidden = true;
}

function startEditProduct(product) {
  editingProductId = product._id;
  document.querySelector("#prod-name").value = product.name;
  document.querySelector("#prod-category").value = product.category;
  document.querySelector("#prod-pet").value = product.petType;
  document.querySelector("#prod-price").value = product.price;
  document.querySelector("#prod-image").value = product.image || "images/products/dog-food.jpg";
  document.querySelector("#prod-description").value = product.description;
  productFormTitle.textContent = "Edit Supply";
  productSubmitBtn.textContent = "Save Changes";
  productCancelBtn.hidden = false;
  clearStatus(productStatus);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

async function loadManageProducts() {
  const params = new URLSearchParams();
  if (productFilterSelect.value !== "all") {
    params.set("category", productFilterSelect.value);
  }
  if (productSearchInput.value.trim() !== "") {
    params.set("search", productSearchInput.value.trim());
  }

  productRows.innerHTML = "<p>Loading supplies...</p>";
  try {
    const qs = params.toString();
    const products = await apiRequest("/products" + (qs ? "?" + qs : ""));
    productRows.innerHTML = "";

    if (products.length === 0) {
      productRows.innerHTML = "<p>No supplies match this filter.</p>";
      return;
    }

    products.forEach(function (product) {
      const row = document.createElement("div");
      row.className = "manage-row";

      const img = document.createElement("img");
      img.src = product.image || "images/products/dog-food.jpg";
      img.alt = product.name;

      const info = document.createElement("div");
      info.className = "manage-row-info";

      const title = document.createElement("h3");
      title.textContent = product.name;

      const meta = document.createElement("p");
      meta.className = "manage-row-meta";
      meta.textContent = product.category + " · " + product.petType + " · " + formatPrice(product.price);

      info.appendChild(title);
      info.appendChild(meta);

      const actions = document.createElement("div");
      actions.className = "manage-row-actions";

      const viewLink = document.createElement("a");
      viewLink.className = "small-btn";
      viewLink.href = "details.html?type=product&id=" + encodeURIComponent(product._id);
      viewLink.textContent = "View";

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "small-btn";
      editBtn.textContent = "Edit";
      editBtn.addEventListener("click", function () {
        startEditProduct(product);
      });

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "small-btn delete-btn";
      delBtn.textContent = "Delete";
      delBtn.addEventListener("click", async function () {
        try {
          await apiRequest("/products/" + encodeURIComponent(product._id), { method: "DELETE" });
          if (editingProductId === product._id) {
            resetProductForm();
          }
          showStatus(productStatus, "success", "Deleted " + product.name + ".");
          loadManageProducts();
        } catch (err) {
          showStatus(productStatus, "error", err.message);
        }
      });

      actions.appendChild(viewLink);
      actions.appendChild(editBtn);
      actions.appendChild(delBtn);

      row.appendChild(img);
      row.appendChild(info);
      row.appendChild(actions);
      productRows.appendChild(row);
    });
  } catch (err) {
    productRows.innerHTML = "<p>Could not load supplies: " + err.message + "</p>";
  }
}

productForm.addEventListener("submit", async function (event) {
  event.preventDefault();
  clearStatus(productStatus);

  const payload = {
    name: document.querySelector("#prod-name").value.trim(),
    category: document.querySelector("#prod-category").value,
    petType: document.querySelector("#prod-pet").value.trim(),
    price: Number(document.querySelector("#prod-price").value),
    image: document.querySelector("#prod-image").value.trim(),
    description: document.querySelector("#prod-description").value.trim(),
  };

  try {
    if (editingProductId) {
      await apiRequest("/products/" + encodeURIComponent(editingProductId), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      showStatus(productStatus, "success", "Updated " + payload.name + " successfully.");
      resetProductForm();
    } else {
      await apiRequest("/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      showStatus(productStatus, "success", "Added " + payload.name + " to the database.");
      productForm.reset();
    }
    loadManageProducts();
  } catch (err) {
    showStatus(productStatus, "error", err.message);
  }
});

productCancelBtn.addEventListener("click", function () {
  resetProductForm();
  clearStatus(productStatus);
});

productFilterSelect.addEventListener("change", loadManageProducts);
productSearchInput.addEventListener("input", loadManageProducts);

function fillTable(tbody, rows, colsCount, emptyText, renderCells) {
  tbody.innerHTML = "";
  if (rows.length === 0) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = colsCount;
    td.textContent = emptyText;
    tr.appendChild(td);
    tbody.appendChild(tr);
    return;
  }

  rows.forEach(function (item) {
    const tr = document.createElement("tr");
    renderCells(item).forEach(function (text) {
      const td = document.createElement("td");
      td.textContent = text;
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  });
}

async function loadSubmissions() {
  try {
    const results = await Promise.all([
      apiRequest("/appointments"),
      apiRequest("/adoptions"),
      apiRequest("/orders"),
    ]);

    fillTable(appointmentsBody, results[0], 6, "No vet appointments booked yet.", function (a) {
      return [a.ownerName, a.petName + " (" + a.petType + ")", a.service, a.vet, a.branch, a.date + " " + a.time];
    });

    fillTable(adoptionsBody, results[1], 4, "No adoption requests submitted yet.", function (r) {
      return [r.animalName, r.applicantName, r.phone, r.homeDetails];
    });

    fillTable(ordersBody, results[2], 5, "No shop orders placed yet.", function (o) {
      const summary = (o.items || [])
        .map(function (it) {
          return it.name + " x" + it.qty;
        })
        .join(", ");
      return [o.customerName, o.phone, o.address, summary, formatPrice(o.total)];
    });
  } catch (err) {
    appointmentsBody.innerHTML = '<tr><td colspan="6">Could not load submissions.</td></tr>';
  }
}

async function initManagePage() {
  const params = new URLSearchParams(window.location.search);
  const editType = params.get("editType");
  const editId = params.get("editId");

  if (editType === "product" && editId) {
    switchTab("products");
    try {
      const product = await apiRequest("/products/" + encodeURIComponent(editId));
      startEditProduct(product);
    } catch (err) {
      showStatus(productStatus, "error", err.message);
    }
    return;
  }

  switchTab("pets");
  if (editType === "pet" && editId) {
    try {
      const pet = await apiRequest("/pets/" + encodeURIComponent(editId));
      startEditPet(pet);
    } catch (err) {
      showStatus(petStatus, "error", err.message);
    }
  }
}

initManagePage();
