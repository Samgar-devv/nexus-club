const burger = document.querySelector("#burger");
const nav = document.querySelector("#nav");
const themeButton = document.querySelector("#theme-button");

if (burger && nav) {
  burger.addEventListener("click", () => {
    nav.classList.toggle("open");
    const isOpen = nav.classList.contains("open");
    burger.setAttribute("aria-expanded", String(isOpen));
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      burger.setAttribute("aria-expanded", "false");
    });
  });
}

if (themeButton) {
  const savedTheme = localStorage.getItem("theme");
  if (savedTheme === "light") {
    document.body.classList.add("light");
  }

  function updateThemeButton() {
    const isLight = document.body.classList.contains("light");
    themeButton.textContent = isLight ? "Тёмная тема" : "Светлая тема";
  }

  themeButton.addEventListener("click", () => {
    document.body.classList.toggle("light");
    const theme = document.body.classList.contains("light") ? "light" : "dark";
    localStorage.setItem("theme", theme);
    updateThemeButton();
  });

  updateThemeButton();
}
