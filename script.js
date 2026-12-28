/* ============================================================
   SCRIPT.JS — shared by ALL pages
   1. Mobile menu open/close
   2. Footer year (auto-fill)
   3. Language switcher (Google Translate hidden in background)
   ============================================================ */


/* ===== 1. MOBILE MENU TOGGLE ===== */
const navToggle = document.getElementById("navToggle");
const navLinks  = document.getElementById("navLinks");

if (navToggle && navLinks) {
  navToggle.addEventListener("click", () => {
    navLinks.classList.toggle("open");
  });
}


/* ===== 2. FOOTER YEAR ===== */
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();


/* ===== 3. LANGUAGE SWITCHER ===== */
(function initTranslate() {
  const select = document.getElementById("langSwitch");
  if (!select) return;

  // Hidden box Google needs
  const holder = document.createElement("div");
  holder.id = "google_translate_element";
  holder.style.display = "none";
  document.body.appendChild(holder);

  // Google calls this when ready
  window.googleTranslateElementInit = function () {
    new google.translate.TranslateElement(
      { pageLanguage: "en", autoDisplay: false },
      "google_translate_element"
    );
  };

  // Load Google Translate script
  const script = document.createElement("script");
  script.src =
    "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
  script.async = true;
  document.body.appendChild(script);

  // Hide Google's bar / logo / popup
  const style = document.createElement("style");
  style.textContent = `
    .goog-te-banner-frame,
    .skiptranslate,
    #goog-gt-tt,
    .goog-te-balloon-frame,
    .goog-logo-link,
    .goog-te-gadget {
      display: none !important;
    }
    body { top: 0 !important; }
  `;
  document.head.appendChild(style);

  // Restore saved language
  const saved = localStorage.getItem("site_lang");
  if (saved && saved !== "en") {
    select.value = saved;
    setTimeout(() => applyLanguage(saved), 800);
  }

  // When visitor changes the dropdown
  select.addEventListener("change", () => {
    const lang = select.value;
    localStorage.setItem("site_lang", lang);
    applyLanguage(lang);
  });

  function applyLanguage(lang) {
    if (lang === "en") {
      document.cookie = "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/";
      location.reload();
      return;
    }
    document.cookie = `googtrans=/en/${lang}; path=/`;
    document.cookie = `googtrans=/en/${lang}; path=/; domain=${location.hostname}`;
    location.reload();
  }
})();


// Gallery filters and photo viewer

document.addEventListener("DOMContentLoaded", () => {
  const galleryItems = Array.from(document.querySelectorAll(".gallery-item"));
  const filterButtons = document.querySelectorAll(".filter-btn");

  const modalElement = document.getElementById("photoViewerModal");
  const viewerModal = new bootstrap.Modal(modalElement);

  const viewerImg = document.getElementById("viewerImg");
  const viewerTitle = document.getElementById("viewerTitle");
  const viewerDesc = document.getElementById("viewerDesc");
  const photoCount = document.getElementById("photoCount");

  let visibleCards = [];
  let currentIndex = 0;

  // Get photos that are currently visible
  function updateVisibleCards() {
    visibleCards = galleryItems
      .filter((item) => !item.hidden)
      .map((item) => item.querySelector(".phone-photo-card"));

    photoCount.textContent = `Showing ${visibleCards.length} ${
      visibleCards.length === 1 ? "photo" : "photos"
    }`;
  }

  // Put the selected photo and details in the viewer
  function showPhoto(index) {
    if (visibleCards.length === 0) return;

    currentIndex = (index + visibleCards.length) % visibleCards.length;

    const card = visibleCards[currentIndex];
    const image = card.querySelector("img");

    viewerImg.src = image.src;
    viewerImg.alt = image.alt;
    viewerTitle.textContent =
      `${card.dataset.title} (${currentIndex + 1} of ${visibleCards.length})`;
    viewerDesc.textContent = card.dataset.desc || "";
  }

  // Open the viewer for a selected photo
  function openPhoto(card) {
    updateVisibleCards();
    currentIndex = visibleCards.indexOf(card);

    if (currentIndex === -1) return;

    showPhoto(currentIndex);
    viewerModal.show();
  }

  // Let visitors open a photo by clicking it
  document.querySelectorAll(".phone-photo-card").forEach((card) => {
    card.addEventListener("click", () => openPhoto(card));
  });

  // Show the next photo
  document.getElementById("nextPhotoBtn").addEventListener("click", () => {
    showPhoto(currentIndex + 1);
  });

  // Show the previous photo
  document.getElementById("prevPhotoBtn").addEventListener("click", () => {
    showPhoto(currentIndex - 1);
  });

  // Use arrow keys to move through photos while the viewer is open
  document.addEventListener("keydown", (event) => {
    if (!modalElement.classList.contains("show")) return;

    if (event.key === "ArrowRight") showPhoto(currentIndex + 1);
    if (event.key === "ArrowLeft") showPhoto(currentIndex - 1);
  });

  // Filter photos by category
  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const selectedFilter = button.dataset.filter;

      filterButtons.forEach((filterButton) => {
        const isSelected = filterButton === button;

        filterButton.classList.toggle("btn-dark", isSelected);
        filterButton.classList.toggle("active", isSelected);
        filterButton.classList.toggle("btn-outline-dark", !isSelected);
        filterButton.setAttribute("aria-pressed", String(isSelected));
      });

      galleryItems.forEach((item) => {
        const category = item.dataset.category;
        item.hidden = selectedFilter !== "all" && category !== selectedFilter;
      });

      updateVisibleCards();
    });
  });

  // Set the correct photo count when the page first opens
  updateVisibleCards();
});