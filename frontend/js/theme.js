const themeButton = document.querySelector("#theme-button");

function applySavedTheme() {
  if (localStorage.getItem("veto-theme") === "dark") {
    document.body.classList.add("dark");
    if (themeButton) {
      themeButton.textContent = "☀";
    }
  }
}

function toggleTheme() {
  document.body.classList.toggle("dark");
  if (document.body.classList.contains("dark")) {
    themeButton.textContent = "☀";
    localStorage.setItem("veto-theme", "dark");
  } else {
    themeButton.textContent = "☾";
    localStorage.setItem("veto-theme", "light");
  }
}

applySavedTheme();
if (themeButton) {
  themeButton.addEventListener("click", toggleTheme);
}
