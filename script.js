/* ============================================================
   SCRIPT.JS — shared by ALL pages
   1. Mobile menu open/close
   2. Footer year (auto-fill)
   3. Language switcher (Google Translate hidden in background)
   4. Gallery filters and photo viewer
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

    // Restore saved language once Google's hidden combo box is ready
    const saved = localStorage.getItem("site_lang");
    if (saved && saved !== "en") {
      select.value = saved;
      waitForComboAndApply(saved);
    }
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
    .goog-te-banner-frame.skiptranslate,
    .VIpgJd-ZVi9od-ORHb-OEVmcd,
    .VIpgJd-ZVi9od-aZ2wEe-wOHMyf,
    #goog-gt-tt,
    .goog-te-balloon-frame,
    .goog-logo-link,
    .goog-te-gadget,
    .goog-te-spinner-pos {
      display: none !important;
    }
    html, body {
      top: 0 !important;
      position: static !important;
    }
    .goog-text-highlight {
      background-color: transparent !important;
      box-shadow: none !important;
    }
  `;
  document.head.appendChild(style);

  // When visitor changes the dropdown
  select.addEventListener("change", () => {
    const lang = select.value;
    localStorage.setItem("site_lang", lang);
    applyLanguage(lang);
  });

  function waitForComboAndApply(lang, tries = 0) {
    const combo = document.querySelector(".goog-te-combo");
    if (combo) {
      applyLanguage(lang);
    } else if (tries < 20) {
      setTimeout(() => waitForComboAndApply(lang, tries + 1), 250);
    }
  }

  function applyLanguage(lang) {
    const combo = document.querySelector(".goog-te-combo");

    if (lang === "en") {
      document.cookie = "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/";
      document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=${location.hostname}`;
      if (combo) {
        combo.value = "en";
        combo.dispatchEvent(new Event("change"));
      }
      return;
    }

    document.cookie = `googtrans=/en/${lang}; path=/`;
    document.cookie = `googtrans=/en/${lang}; path=/; domain=${location.hostname}`;

    if (combo) {
      combo.value = lang;
      combo.dispatchEvent(new Event("change"));
    }
  }
})();


/* ===== 4. GALLERY FILTERS AND PHOTO VIEWER ===== */
document.addEventListener("DOMContentLoaded", () => {
  const enquiryForm = document.getElementById("projectEnquiryForm");
  const enquiryStatus = document.getElementById("projectEnquiryStatus");

  if (enquiryForm && enquiryStatus) {
    enquiryForm.addEventListener("submit", async (event) => {
      event.preventDefault();

      const submitButton = enquiryForm.querySelector('button[type="submit"]');
      const originalLabel = submitButton.textContent;
      submitButton.disabled = true;
      submitButton.textContent = "Sending...";
      enquiryStatus.textContent = "";

      try {
        const response = await fetch(enquiryForm.action, {
          method: "POST",
          body: new FormData(enquiryForm),
          headers: { Accept: "application/json" },
        });

        if (!response.ok) {
          throw new Error("The form could not be submitted.");
        }

        enquiryForm.reset();
        enquiryStatus.textContent =
          "Thanks — your project enquiry has been sent.";
      } catch (error) {
        enquiryStatus.textContent =
          "Sorry, the message could not be sent. Please email us directly.";
      } finally {
        submitButton.disabled = false;
        submitButton.textContent = originalLabel;
      }
    });
  }

  const modalElement = document.getElementById("photoViewerModal");
  if (!modalElement) return; // Skip on pages without the gallery

  const galleryItems = Array.from(document.querySelectorAll(".gallery-item"));
  const filterButtons = document.querySelectorAll(".filter-btn");
  const viewerModal = new bootstrap.Modal(modalElement);

  const viewerImg = document.getElementById("viewerImg");
  const viewerTitle = document.getElementById("viewerTitle");
  const viewerDesc = document.getElementById("viewerDesc");
  const photoCount = document.getElementById("photoCount");

  let visibleCards = [];
  let currentIndex = 0;

  function updateVisibleCards() {
    visibleCards = galleryItems
      .filter((item) => !item.hidden)
      .map((item) => item.querySelector(".phone-photo-card"));

    if (photoCount) {
      photoCount.textContent = `Showing ${visibleCards.length} ${
        visibleCards.length === 1 ? "photo" : "photos"
      }`;
    }
  }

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

  function openPhoto(card) {
    updateVisibleCards();
    currentIndex = visibleCards.indexOf(card);

    if (currentIndex === -1) return;

    showPhoto(currentIndex);
    viewerModal.show();
  }

  document.querySelectorAll(".phone-photo-card").forEach((card) => {
    card.addEventListener("click", () => openPhoto(card));
  });

  const nextBtn = document.getElementById("nextPhotoBtn");
  const prevBtn = document.getElementById("prevPhotoBtn");

  if (nextBtn) {
    nextBtn.addEventListener("click", () => showPhoto(currentIndex + 1));
  }

  if (prevBtn) {
    prevBtn.addEventListener("click", () => showPhoto(currentIndex - 1));
  }

  document.addEventListener("keydown", (event) => {
    if (!modalElement.classList.contains("show")) return;

    if (event.key === "ArrowRight") showPhoto(currentIndex + 1);
    if (event.key === "ArrowLeft") showPhoto(currentIndex - 1);
  });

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

  updateVisibleCards();
});
