const detailsContainer = document.querySelector("#details-container");
const backLink = document.querySelector("#back-link");

const adoptModal = document.querySelector("#adopt-modal");
const adoptForm = document.querySelector("#adopt-form");
const adoptConfirmation = document.querySelector("#adopt-confirmation");
const adoptTitle = document.querySelector("#adopt-title");
let adoptTarget = { name: "", id: "" };

function capitalize(word) {
  if (!word) return "";
  return word.charAt(0).toUpperCase() + word.slice(1);
}

function makeSpecRow(label, value) {
  const row = document.createElement("div");
  row.className = "spec-row";
  const left = document.createElement("span");
  left.textContent = label;
  const right = document.createElement("strong");
  right.textContent = value;
  row.appendChild(left);
  row.appendChild(right);
  return row;
}

function openAdoptModal(pet) {
  adoptTarget = { name: pet.name, id: pet._id };
  adoptTitle.textContent = "Adopt " + pet.name;
  adoptForm.style.display = "block";
  adoptConfirmation.style.display = "none";
  adoptForm.reset();
  adoptModal.hidden = false;
}

function closeAdoptModal() {
  adoptModal.hidden = true;
}

function showAdoptError(id, msg) {
  document.querySelector("#" + id).textContent = msg;
}

function isDigits(text) {
  for (let i = 0; i < text.length; i++) {
    if (text[i] < "0" || text[i] > "9") return false;
  }
  return true;
}

if (adoptForm) {
  adoptForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    const applicantName = document.querySelector("#adopt-name").value.trim();
    const phone = document.querySelector("#adopt-phone").value.trim();
    const homeDetails = document.querySelector("#adopt-home").value.trim();
    let valid = true;

    if (applicantName === "") {
      showAdoptError("adopt-name-error", "Please enter your name.");
      valid = false;
    } else {
      showAdoptError("adopt-name-error", "");
    }

    if (phone.length !== 11 || phone.slice(0, 2) !== "01" || !isDigits(phone)) {
      showAdoptError("adopt-phone-error", "Phone must be 11 digits and start with 01.");
      valid = false;
    } else {
      showAdoptError("adopt-phone-error", "");
    }

    if (homeDetails.length < 10) {
      showAdoptError("adopt-home-error", "Please tell us a little about your home.");
      valid = false;
    } else {
      showAdoptError("adopt-home-error", "");
    }

    if (!valid) return;

    try {
      const saved = await apiRequest("/adoptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          animalName: adoptTarget.name,
          animalId: adoptTarget.id,
          applicantName: applicantName,
          phone: phone,
          homeDetails: homeDetails,
        }),
      });

      adoptConfirmation.textContent =
        "Thank you " +
        saved.applicantName +
        "! Your adoption request for " +
        saved.animalName +
        " is saved (Ref #" +
        saved._id.slice(-6) +
        "). We will call you on " +
        saved.phone +
        ".";
      adoptForm.style.display = "none";
      adoptConfirmation.style.display = "block";
    } catch (err) {
      showAdoptError("adopt-home-error", err.message);
    }
  });

  document.querySelector("#adopt-close").addEventListener("click", closeAdoptModal);
  adoptModal.addEventListener("click", function (event) {
    if (event.target === adoptModal) closeAdoptModal();
  });
}

function renderItem(type, item) {
  const box = document.createElement("div");
  box.className = "details-box";

  const img = document.createElement("img");
  img.className = "details-photo";
  img.src = item.image;
  img.alt = item.name;

  const info = document.createElement("div");
  info.className = "details-info";

  const label = document.createElement("p");
  label.className = "section-label";
  label.textContent = type === "product" ? item.tag || capitalize(item.category) : capitalize(item.category);

  const heading = document.createElement("h1");
  heading.textContent = item.name;

  const price = document.createElement("p");
  price.className = "details-price";
  if (type === "pet" && item.listingType === "adopt") {
    price.textContent = "Adoption fee " + formatPrice(item.price);
  } else {
    price.textContent = formatPrice(item.price);
  }

  const desc = document.createElement("p");
  desc.className = "details-desc";
  desc.textContent = item.description;

  const specs = document.createElement("div");
  specs.className = "details-specs";

  if (type === "pet") {
    specs.appendChild(makeSpecRow("Listing", item.listingType === "adopt" ? "Adoption" : "For Sale"));
    specs.appendChild(makeSpecRow("Category", capitalize(item.category)));
    specs.appendChild(makeSpecRow("Age", item.age));
    specs.appendChild(makeSpecRow("Gender", item.gender || "-"));
    specs.appendChild(makeSpecRow("Health", item.health || "-"));
  } else {
    specs.appendChild(makeSpecRow("Category", capitalize(item.category)));
    specs.appendChild(makeSpecRow("Suitable for", capitalize(item.petType)));
    specs.appendChild(makeSpecRow("Tag", item.tag || "-"));
  }

  const actions = document.createElement("div");
  actions.className = "details-actions";

  const primaryBtn = document.createElement("button");
  primaryBtn.type = "button";
  primaryBtn.className = "btn btn-black";

  if (type === "pet" && item.listingType === "adopt") {
    primaryBtn.textContent = "Adopt " + item.name;
    primaryBtn.addEventListener("click", function () {
      openAdoptModal(item);
    });
  } else {
    primaryBtn.textContent = "Add to Cart";
    primaryBtn.addEventListener("click", function () {
      addToCart({
        id: item._id,
        name: item.name,
        price: Number(item.price),
        image: item.image,
        single: type === "pet",
      });
      primaryBtn.textContent = "Added to Cart";
      primaryBtn.classList.add("added");
      setTimeout(function () {
        primaryBtn.textContent = "Add to Cart";
        primaryBtn.classList.remove("added");
      }, 1200);
    });
  }

  const editLink = document.createElement("a");
  editLink.className = "btn btn-outline";
  editLink.href = "manage.html?editType=" + encodeURIComponent(type) + "&editId=" + encodeURIComponent(item._id);
  editLink.textContent = "Edit in Manage";

  actions.appendChild(primaryBtn);
  actions.appendChild(editLink);

  info.appendChild(label);
  info.appendChild(heading);
  info.appendChild(price);
  info.appendChild(desc);
  info.appendChild(specs);
  info.appendChild(actions);

  box.appendChild(img);
  box.appendChild(info);

  detailsContainer.innerHTML = "";
  detailsContainer.appendChild(box);
  document.title = item.name + " | Veto";
}

async function loadDetails() {
  const params = new URLSearchParams(window.location.search);
  const type = params.get("type") === "product" ? "product" : "pet";
  const id = params.get("id");

  if (backLink) {
    backLink.href = type === "product" ? "products.html" : "animals.html";
    backLink.textContent = type === "product" ? "← Back to Supplies" : "← Back to Animals";
  }

  if (!id) {
    detailsContainer.innerHTML = '<div class="details-error">No item ID was provided in the URL.</div>';
    return;
  }

  const endpoint = type === "product" ? "/products/" + encodeURIComponent(id) : "/pets/" + encodeURIComponent(id);

  try {
    const item = await apiRequest(endpoint);
    renderItem(type, item);
  } catch (err) {
    detailsContainer.innerHTML = '<div class="details-error">Could not load this item: ' + err.message + "</div>";
  }
}

loadDetails();
