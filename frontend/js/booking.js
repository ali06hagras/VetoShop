const bookingForm = document.querySelector("#booking-form");
const confirmation = document.querySelector("#confirmation");
const slotButtons = document.querySelectorAll(".slot-button");
const vetSelect = document.querySelector("#vet");
const formFields = document.querySelectorAll("#booking-form input, #booking-form select, #booking-form textarea");
let selectedTime = "";

const prices = {
  "Checkup": 350,
  "Vaccination": 250,
  "Sick or injured pet": 400,
  "Follow-up visit": 200,
  "Health check for a new pet": 250,
};

function valueOrDash(text) {
  if (text === "") {
    return "-";
  }
  return text;
}

function isDigits(text) {
  for (let i = 0; i < text.length; i++) {
    if (text[i] < "0" || text[i] > "9") {
      return false;
    }
  }
  return true;
}

async function loadVetOptions() {
  if (!vetSelect) {
    return;
  }

  try {
    const vets = await apiRequest("/vets");
    vetSelect.innerHTML = '<option value="Any available vet">Any available vet</option>';
    vets.forEach(function (vet) {
      const opt = document.createElement("option");
      opt.value = vet.name;
      opt.textContent = vet.name + " - " + vet.specialty;
      vetSelect.appendChild(opt);
    });
  } catch (err) {
    // Keep default option if API is unavailable
  }
}

function updateSummary() {
  const owner = document.querySelector("#owner-name").value.trim();
  const petName = document.querySelector("#pet-name").value.trim();
  const petType = document.querySelector("#pet-type").value;
  const service = document.querySelector("#service").value;
  const vet = document.querySelector("#vet").value;
  const branch = document.querySelector("#branch").value;
  const date = document.querySelector("#date").value;

  let petText = petName;
  if (petName !== "" && petType !== "") {
    petText = petName + " (" + petType + ")";
  } else if (petName === "") {
    petText = petType;
  }

  document.querySelector("#summary-owner").textContent = valueOrDash(owner);
  document.querySelector("#summary-pet").textContent = valueOrDash(petText);
  document.querySelector("#summary-service").textContent = valueOrDash(service);
  document.querySelector("#summary-vet").textContent = vet;
  document.querySelector("#summary-branch").textContent = valueOrDash(branch);
  document.querySelector("#summary-date").textContent = valueOrDash(date);
  document.querySelector("#summary-time").textContent = valueOrDash(selectedTime);

  if (service === "") {
    document.querySelector("#summary-price").textContent = "-";
  } else {
    document.querySelector("#summary-price").textContent = prices[service] + " EGP";
  }
}

function showError(id, message) {
  document.querySelector("#" + id).textContent = message;
}

function validateForm() {
  let isValid = true;

  const owner = document.querySelector("#owner-name").value.trim();
  const phone = document.querySelector("#phone").value.trim();
  const email = document.querySelector("#email").value.trim();
  const petName = document.querySelector("#pet-name").value.trim();
  const petType = document.querySelector("#pet-type").value;
  const service = document.querySelector("#service").value;
  const branch = document.querySelector("#branch").value;
  const date = document.querySelector("#date").value;

  if (owner === "") {
    showError("owner-name-error", "Please enter your name.");
    isValid = false;
  } else {
    showError("owner-name-error", "");
  }

  if (phone.length !== 11 || phone.slice(0, 2) !== "01" || !isDigits(phone)) {
    showError("phone-error", "Phone must be 11 digits and start with 01.");
    isValid = false;
  } else {
    showError("phone-error", "");
  }

  if (!email.includes("@")) {
    showError("email-error", "Please enter a valid email with @.");
    isValid = false;
  } else {
    showError("email-error", "");
  }

  if (petName === "") {
    showError("pet-name-error", "Please enter your pet's name.");
    isValid = false;
  } else {
    showError("pet-name-error", "");
  }

  if (petType === "") {
    showError("pet-type-error", "Please choose the pet type.");
    isValid = false;
  } else {
    showError("pet-type-error", "");
  }

  if (service === "") {
    showError("service-error", "Please choose a visit type.");
    isValid = false;
  } else {
    showError("service-error", "");
  }

  if (branch === "") {
    showError("branch-error", "Please choose a branch.");
    isValid = false;
  } else {
    showError("branch-error", "");
  }

  if (date === "") {
    showError("date-error", "Please choose a date.");
    isValid = false;
  } else {
    showError("date-error", "");
  }

  if (selectedTime === "") {
    showError("time-error", "Please pick a time slot.");
    isValid = false;
  } else {
    showError("time-error", "");
  }

  return isValid;
}

formFields.forEach(function (field) {
  field.addEventListener("input", updateSummary);
  field.addEventListener("change", updateSummary);
});

slotButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    slotButtons.forEach(function (other) {
      other.classList.remove("selected");
    });
    button.classList.add("selected");
    selectedTime = button.textContent;
    updateSummary();
  });
});

bookingForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  if (!validateForm()) {
    return;
  }

  const service = document.querySelector("#service").value;
  const payload = {
    ownerName: document.querySelector("#owner-name").value.trim(),
    phone: document.querySelector("#phone").value.trim(),
    email: document.querySelector("#email").value.trim(),
    petName: document.querySelector("#pet-name").value.trim(),
    petType: document.querySelector("#pet-type").value,
    service: service,
    vet: document.querySelector("#vet").value,
    branch: document.querySelector("#branch").value,
    date: document.querySelector("#date").value,
    time: selectedTime,
    fee: prices[service] || 0,
    notes: document.querySelector("#notes").value.trim(),
  };

  try {
    const saved = await apiRequest("/appointments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    confirmation.textContent =
      "Appointment confirmed and saved (Ref #" +
      saved._id.slice(-6) +
      ")! " +
      saved.petName +
      " is booked with " +
      saved.vet +
      " at our " +
      saved.branch +
      " branch on " +
      saved.date +
      " at " +
      saved.time +
      ". We will call you on " +
      saved.phone +
      " to confirm.";
    bookingForm.style.display = "none";
    confirmation.style.display = "block";
  } catch (err) {
    showError("time-error", err.message);
  }
});

loadVetOptions();
