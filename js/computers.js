const computerList = document.querySelector("#computer-list");
const computerSearch = document.querySelector("#computer-search");
const computerEmpty = document.querySelector("#computer-empty");
const computerLoading = document.querySelector("#computer-loading");
const computerError = document.querySelector("#computer-error");
const computerRetry = document.querySelector("#computer-retry");
const computerSort = document.querySelector("#computer-sort");
const filterButtons = document.querySelectorAll(".filter-button");
let selectedCategory = "all";
let computerItems = [];

function renderCards(items) {
  computerList.textContent = "";

  items.forEach((item) => {
    const card = document.createElement("article");
    card.className = "computer-card";

    const title = document.createElement("h3");
    title.textContent = item.name;

    const category = document.createElement("span");
    category.className = "tag";
    category.textContent = item.category;

    const specs = document.createElement("p");
    specs.textContent = item.cpu + " · " + item.gpu + " · " + item.monitor;

    const price = document.createElement("strong");
    price.textContent = item.price + " ₸/час";

    card.append(category, title, specs, price);
    computerList.append(card);
  });

  computerEmpty.hidden = items.length !== 0;
}

function showCards() {
  const searchText = computerSearch.value.toLowerCase().trim();
  let result = computerItems.filter((item) => {
    const matchesCategory = selectedCategory === "all" || item.category === selectedCategory;
    const text = item.name + " " + item.category + " " + item.cpu + " " + item.gpu + " " + item.monitor;
    return matchesCategory && text.toLowerCase().includes(searchText);
  });

  if (computerSort.value === "price-asc") {
    result = result.sort((a, b) => a.price - b.price);
  } else if (computerSort.value === "price-desc") {
    result = result.sort((a, b) => b.price - a.price);
  } else if (computerSort.value === "name-asc") {
    result = result.sort((a, b) => a.name.localeCompare(b.name));
  }

  renderCards(result);
}

async function loadCards() {
  computerLoading.hidden = false;
  computerError.hidden = true;
  computerRetry.hidden = true;
  computerEmpty.hidden = true;
  computerList.textContent = "";

  try {
    const response = await fetch("/api/items");
    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.error || "Не удалось загрузить компьютеры.");
    }

    computerItems = result;
    computerLoading.hidden = true;
    showCards();
  } catch (error) {
    computerLoading.hidden = true;
    computerError.textContent = error.message || "Не удалось загрузить компьютеры.";
    computerError.hidden = false;
    computerRetry.hidden = false;
  }
}

computerSearch.addEventListener("input", showCards);
computerSort.addEventListener("change", showCards);
computerRetry.addEventListener("click", loadCards);

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    selectedCategory = button.dataset.category;
    filterButtons.forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    showCards();
  });
});

loadCards();
