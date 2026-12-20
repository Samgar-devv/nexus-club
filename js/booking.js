const bookingForm = document.querySelector("#booking-form");

if (bookingForm) {
  const dateInput = document.querySelector("#date");
  const successMessage = document.querySelector("#form-success");
  const phoneInput = document.querySelector("#phone");
  const submitButton = bookingForm.querySelector('button[type="submit"]');

  const today = new Date();
  const todayValue = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
  ].join("-");

  dateInput.min = todayValue;
  dateInput.value = todayValue;

  phoneInput.addEventListener("input", () => {
    const digits = phoneInput.value.replace(/\D/g, "");
    const localDigits = digits.startsWith("7") && digits.length > 10
      ? digits.slice(1, 11)
      : digits.slice(0, 10);
    let formatted = "+7";

    if (localDigits.length > 0) formatted += " " + localDigits.slice(0, 3);
    if (localDigits.length > 3) formatted += " " + localDigits.slice(3, 6);
    if (localDigits.length > 6) formatted += " " + localDigits.slice(6, 8);
    if (localDigits.length > 8) formatted += " " + localDigits.slice(8, 10);
    phoneInput.value = formatted;
  });

  function showError(input, message) {
    let error = input.parentElement.querySelector(".field-error");
    if (!error) {
      error = document.createElement("p");
      error.className = "field-error";
      input.parentElement.append(error);
    }
    error.textContent = message;
  }

  function clearErrors() {
    bookingForm.querySelectorAll(".field-error").forEach((error) => {
      error.textContent = "";
    });
  }

  bookingForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearErrors();
    successMessage.textContent = "";
    successMessage.classList.remove("form-error");

    const nameInput = document.querySelector("#name");
    const date = document.querySelector("#date");
    const time = document.querySelector("#time");
    const seat = document.querySelector('input[name="seat"]:checked');
    let isValid = true;

    if (nameInput.value.trim().length < 2) {
      showError(nameInput, "Введите имя (не менее двух символов).");
      isValid = false;
    }

    if (!/^\+7\s?\d{3}\s?\d{3}\s?\d{2}\s?\d{2}$/.test(phoneInput.value.trim())) {
      showError(phoneInput, "Введите телефон в формате +7 700 000 00 00.");
      isValid = false;
    }

    if (!date.value) {
      showError(date, "Выберите дату.");
      isValid = false;
    } else if (date.value < todayValue) {
      showError(date, "Выберите сегодняшнюю дату или более позднюю.");
      isValid = false;
    }

    if (!time.value) {
      showError(time, "Выберите время начала.");
      isValid = false;
    }

    if (!seat) {
      const hall = document.querySelector(".hall");
      let seatError = hall.querySelector(".field-error");
      if (!seatError) {
        seatError = document.createElement("p");
        seatError.className = "field-error";
        hall.append(seatError);
      }
      seatError.textContent = "Выберите свободное место.";
      isValid = false;
    }

    if (!isValid) {
      return;
    }

    submitButton.disabled = true;
    try {
      const response = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: nameInput.value.trim(),
          phone: phoneInput.value.trim(),
          date: date.value,
          time: time.value,
          seat: seat.value,
          pack: document.querySelector("#pack").value,
          student: document.querySelector('input[name="student"]').checked
        })
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Не удалось сохранить бронирование.");
      }

      successMessage.textContent = "Бронь сохранена! Мы ждём вас в клубе.";
      bookingForm.reset();
      dateInput.min = todayValue;
      dateInput.value = todayValue;
    } catch (error) {
      successMessage.textContent = error.message || "Не удалось отправить бронирование.";
      successMessage.classList.add("form-error");
    } finally {
      submitButton.disabled = false;
    }
  });
}
