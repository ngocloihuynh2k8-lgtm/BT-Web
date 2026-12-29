const menuToggle = document.getElementById("menuToggle");
const siteNav = document.getElementById("siteNav");

menuToggle.addEventListener("click", () => {
  const isOpen = siteNav.classList.toggle("is-open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

siteNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    siteNav.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

const track = document.getElementById("carouselTrack");
const slides = Array.from(track.querySelectorAll(".carousel-slide"));
const tabs = Array.from(document.querySelectorAll(".carousel-tab"));
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const dotsContainer = document.getElementById("carouselDots");
const counterEl = document.getElementById("carouselCounter");

let currentIndex = 0;
const totalSlides = slides.length;

const dots = slides.map((_, idx) => {
  const dot = document.createElement("button");
  dot.type = "button";
  dot.className = "carousel-dot";
  dot.setAttribute("aria-label", `Đi đến slide ${idx + 1}`);
  dot.addEventListener("click", () => goToSlide(idx));
  dotsContainer.appendChild(dot);
  return dot;
});

function updateCarousel() {
  track.style.transform = `translateX(-${currentIndex * 100}%)`;
  counterEl.textContent = `Slide ${currentIndex + 1} / ${totalSlides}`;

  dots.forEach((dot, idx) => {
    dot.classList.toggle("is-active", idx === currentIndex);
  });

  tabs.forEach((tab, idx) => {
    const active = idx === currentIndex;
    tab.classList.toggle("is-active", active);
    tab.setAttribute("aria-selected", String(active));
  });
}

function goToSlide(index) {
  if (index >= totalSlides) {
    currentIndex = 0; 
  } else if (index < 0) {
    currentIndex = totalSlides - 1;
  } else {
    currentIndex = index;
  }
  updateCarousel();
}

nextBtn.addEventListener("click", () => goToSlide(currentIndex + 1));
prevBtn.addEventListener("click", () => goToSlide(currentIndex - 1));
tabs.forEach((tab) => {
  tab.addEventListener("click", () => goToSlide(Number(tab.dataset.slide)));
});

if (totalSlides > 0) {
  goToSlide(1); 
}

const bookChoiceInput = document.getElementById("bookChoice");
const formSection = document.getElementById("dang-ky");

document.querySelectorAll(".select-book-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    bookChoiceInput.value = btn.dataset.book;
    saveDraft();
    formSection.scrollIntoView({ behavior: "smooth" });
    document.getElementById("name").focus({ preventScroll: true });
  });
});

const STORAGE_ORDERS_KEY = "tiemsachan_orders";
const STORAGE_DRAFT_KEY = "tiemsachan_draft";

const form = document.getElementById("contactForm");
const fullNameInput = document.getElementById("fullName");
const addressInput = document.getElementById("address");
const emailInput = document.getElementById("email");
const phoneInput = document.getElementById("phone");
const quantityInput = document.getElementById("quantity");
const noteInput = document.getElementById("note");
const formStatus = document.getElementById("formStatus");

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (err) {
    return fallback;
  }
}

function saveDraft() {
  const draft = {
    fullName: fullNameInput.value,
    address: addressInput.value,
    email: emailInput.value,
    phone: phoneInput.value,
    bookChoice: bookChoiceInput.value,
    quantity: quantityInput.value,
    note: noteInput.value,
  };
  localStorage.setItem(STORAGE_DRAFT_KEY, JSON.stringify(draft));
}

function restoreDraft() {
  const draft = readStorage(STORAGE_DRAFT_KEY, null);
  if (!draft) return;

  fullNameInput.value = draft.fullName || "";
  addressInput.value = draft.address || "";
  emailInput.value = draft.email || "";
  phoneInput.value = draft.phone || "";
  bookChoiceInput.value = draft.bookChoice || "";
  quantityInput.value = draft.quantity || "1";
  noteInput.value = draft.note || "";
}

[fullNameInput, addressInput, emailInput, phoneInput, bookChoiceInput, quantityInput, noteInput].forEach(
  (field) => {
    field.addEventListener("input", saveDraft);
    field.addEventListener("change", saveDraft);
  }
);

const errorEls = {
  fullName: document.getElementById("fullNameError"),
  address: document.getElementById("addressError"),
  email: document.getElementById("emailError"),
  phone: document.getElementById("phoneError"),
  bookChoice: document.getElementById("bookChoiceError"),
  quantity: document.getElementById("quantityError"),
};

function setFieldError(inputEl, key, message) {
  errorEls[key].textContent = message;
  inputEl.classList.toggle("is-invalid", Boolean(message));
}

function validateForm() {
  let isValid = true;
  let firstInvalid = null;

  const fail = (inputEl, key, msg) => {
    setFieldError(inputEl, key, msg);
    if (!firstInvalid) firstInvalid = inputEl;
    isValid = false;
  };

  setFieldError(fullNameInput, "fullName", "");
  setFieldError(addressInput, "address", "");
  setFieldError(emailInput, "email", "");
  setFieldError(phoneInput, "phone", "");
  setFieldError(bookChoiceInput, "bookChoice", "");
  setFieldError(quantityInput, "quantity", "");

  if (fullNameInput.value.trim().length < 2) {
    fail(fullNameInput, "fullName", "⚠ Vui lòng nhập họ tên (ít nhất 2 ký tự).");
  }

  if (addressInput.value.trim().length < 5) {
    fail(addressInput, "address", "⚠ Vui lòng nhập địa chỉ nhận sách (ít nhất 5 ký tự).");
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(emailInput.value.trim())) {
    fail(emailInput, "email", "⚠ Email chưa đúng định dạng (vd: ten@gmail.com).");
  }

  const phoneRegex = /^0\d{9}$/;
  if (!phoneRegex.test(phoneInput.value.trim())) {
    fail(phoneInput, "phone", "⚠ Vui lòng nhập đủ 10 chữ số, bắt đầu bằng 0.");
  }

  if (!bookChoiceInput.value) {
    fail(bookChoiceInput, "bookChoice", "⚠ Vui lòng chọn sách hoặc combo.");
  }

  const qty = Number(quantityInput.value);
  if (!Number.isInteger(qty) || qty < 1 || qty > 50) {
    fail(quantityInput, "quantity", "⚠ Số lượng phải là số nguyên từ 1 đến 50.");
  }

  if (firstInvalid) firstInvalid.focus();
  return isValid;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  formStatus.textContent = "";

  if (!validateForm()) return;

  const newOrder = {
    fullName: fullNameInput.value.trim(),
    address: addressInput.value.trim(),
    email: emailInput.value.trim(),
    phone: phoneInput.value.trim(),
    bookChoice: bookChoiceInput.value,
    quantity: Number(quantityInput.value),
    note: noteInput.value.trim(),
    createdAt: new Date().toLocaleString("vi-VN"),
  };

  const orders = readStorage(STORAGE_ORDERS_KEY, []);
  orders.unshift(newOrder);
  localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(orders));

  localStorage.removeItem(STORAGE_DRAFT_KEY);
  form.reset();
  quantityInput.value = "1";
  formStatus.textContent = "Đặt hàng thành công!";
});

restoreDraft();