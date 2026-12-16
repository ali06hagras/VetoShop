const loginTab = document.querySelector("#login-tab");
const registerTab = document.querySelector("#register-tab");
const loginForm = document.querySelector("#login-form");
const registerForm = document.querySelector("#register-form");
const welcomeMessage = document.querySelector("#welcome-message");
const tabs = document.querySelector("#tabs");
const toggleButtons = document.querySelectorAll(".toggle-password");

function isDigits(text) {
  for (let i = 0; i < text.length; i++) {
    if (text[i] < "0" || text[i] > "9") {
      return false;
    }
  }
  return true;
}

function showError(id, message) {
  document.querySelector("#" + id).textContent = message;
}

function showWelcome(name) {
  loginForm.style.display = "none";
  registerForm.style.display = "none";
  tabs.style.display = "none";
  welcomeMessage.textContent = "Welcome, " + name + "!";
  welcomeMessage.style.display = "block";
}

loginTab.addEventListener("click", function () {
  loginTab.classList.add("active");
  registerTab.classList.remove("active");
  loginForm.style.display = "block";
  registerForm.style.display = "none";
});

registerTab.addEventListener("click", function () {
  registerTab.classList.add("active");
  loginTab.classList.remove("active");
  registerForm.style.display = "block";
  loginForm.style.display = "none";
});

toggleButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    const input = document.querySelector("#" + button.getAttribute("data-target"));

    if (input.type === "password") {
      input.type = "text";
      button.textContent = "Hide";
    } else {
      input.type = "password";
      button.textContent = "Show";
    }
  });
});

loginForm.addEventListener("submit", function (event) {
  event.preventDefault();
  let isValid = true;

  const email = document.querySelector("#login-email").value.trim();
  const password = document.querySelector("#login-password").value;

  if (!email.includes("@")) {
    showError("login-email-error", "Please enter a valid email with @.");
    isValid = false;
  } else {
    showError("login-email-error", "");
  }

  if (password === "") {
    showError("login-password-error", "Please enter your password.");
    isValid = false;
  } else if (password.length < 8) {
    showError("login-password-error", "Password must be at least 8 characters.");
    isValid = false;
  } else {
    showError("login-password-error", "");
  }

  if (isValid) {
    showWelcome(email.split("@")[0]);
  }
});

registerForm.addEventListener("submit", function (event) {
  event.preventDefault();
  let isValid = true;

  const name = document.querySelector("#register-name").value.trim();
  const email = document.querySelector("#register-email").value.trim();
  const phone = document.querySelector("#register-phone").value.trim();
  const password = document.querySelector("#register-password").value;
  const confirmPassword = document.querySelector("#register-confirm").value;

  if (name === "") {
    showError("register-name-error", "Please enter your full name.");
    isValid = false;
  } else {
    showError("register-name-error", "");
  }

  if (!email.includes("@")) {
    showError("register-email-error", "Please enter a valid email with @.");
    isValid = false;
  } else {
    showError("register-email-error", "");
  }

  if (phone.length !== 11 || phone.slice(0, 2) !== "01" || !isDigits(phone)) {
    showError("register-phone-error", "Phone must be 11 digits and start with 01.");
    isValid = false;
  } else {
    showError("register-phone-error", "");
  }

  if (password.length < 8) {
    showError("register-password-error", "Password must be at least 8 characters.");
    isValid = false;
  } else {
    showError("register-password-error", "");
  }

  if (confirmPassword === "") {
    showError("register-confirm-error", "Please repeat the password.");
    isValid = false;
  } else if (confirmPassword !== password) {
    showError("register-confirm-error", "Passwords do not match.");
    isValid = false;
  } else {
    showError("register-confirm-error", "");
  }

  if (isValid) {
    showWelcome(name);
  }
});
