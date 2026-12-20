const itemForm = document.querySelector("#item-form");
const itemStatus = document.querySelector("#item-status");
const itemsStatus = document.querySelector("#items-status");
const requestsStatus = document.querySelector("#requests-status");
const adminItems = document.querySelector("#admin-items");
const adminRequests = document.querySelector("#admin-requests");

async function requestJson(url, options) {
  const response = await fetch(url, options);
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error || "Не удалось выполнить запрос.");
  }
  return result;
}

function showStatus(element, message, isError) {
  element.textContent = message;
  element.classList.toggle("form-error", isError);
}

async function loadItems() {
  showStatus(itemsStatus, "Загружаем компьютеры...", false);
  adminItems.textContent = "";

  try {
    const items = await requestJson("/api/items");
    showStatus(itemsStatus, items.length ? "" : "Компьютеров пока нет.", false);

    items.forEach((item) => {
      const card = document.createElement("article");
      card.className = "admin-item";

      const details = document.createElement("div");
      const title = document.createElement("h3");
      title.textContent = item.name;
      const description = document.createElement("p");
      description.textContent = item.category + " · " + item.price + " ₸/час · " +
        item.cpu + " · " + item.gpu + " · " + item.monitor;
      details.append(title, description);

      const removeButton = document.createElement("button");
      removeButton.className = "btn btn-danger";
      removeButton.type = "button";
      removeButton.dataset.deleteId = item.id;
      removeButton.textContent = "Удалить";

      card.append(details, removeButton);
      adminItems.append(card);
    });
  } catch (error) {
    showStatus(itemsStatus, error.message, true);
  }
}

async function loadRequests() {
  showStatus(requestsStatus, "Загружаем бронирования...", false);
  adminRequests.textContent = "";

  try {
    const requests = await requestJson("/api/requests");
    showStatus(requestsStatus, requests.length ? "" : "Бронирований пока нет.", false);

    requests.forEach((booking) => {
      const row = document.createElement("tr");
      const values = [
        booking.name,
        booking.phone,
        booking.request_date + " " + String(booking.start_time).slice(0, 5),
        booking.seat,
        booking.pack,
        booking.student ? "Да" : "Нет"
      ];

      values.forEach((value) => {
        const cell = document.createElement("td");
        cell.textContent = value;
        row.append(cell);
      });
      adminRequests.append(row);
    });
  } catch (error) {
    showStatus(requestsStatus, error.message, true);
  }
}

itemForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  showStatus(itemStatus, "", false);

  const formData = new FormData(itemForm);
  const item = Object.fromEntries(formData.entries());
  item.price = Number(item.price);

  try {
    const createdItem = await requestJson("/api/items", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(item)
    });
    itemForm.reset();
    showStatus(itemStatus, createdItem.name + " добавлен.", false);
    await loadItems();
  } catch (error) {
    showStatus(itemStatus, error.message, true);
  }
});

adminItems.addEventListener("click", async (event) => {
  const button = event.target.closest("[data-delete-id]");
  if (!button || !window.confirm("Удалить этот компьютер из каталога?")) {
    return;
  }

  button.disabled = true;
  try {
    await requestJson("/api/items/" + button.dataset.deleteId, { method: "DELETE" });
    await loadItems();
  } catch (error) {
    button.disabled = false;
    showStatus(itemsStatus, error.message, true);
  }
});

loadItems();
loadRequests();
