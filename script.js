 
// =====================================
// TUBASTE MEDIA - WEBSITE JAVASCRIPT
// =====================================

document.addEventListener("DOMContentLoaded", function () {

  const languageSwitcher = document.getElementById("languageSwitcher");

  // Set current year
  const yearElement = document.getElementById("year");

  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }

  // Language translations
  function changeLanguage(language) {

    document.querySelectorAll("[data-en][data-sw]").forEach(function (element) {

      const translation = element.getAttribute("data-" + language);

      if (translation !== null) {
        element.textContent = translation;
      }

    });

    document.documentElement.lang = language;

    document.title = language === "sw"
      ? "Tubaste Media | Mtayarishaji wa Multimedia"
      : "Tubaste Media | Multimedia Producer";

    if (languageSwitcher) {
      languageSwitcher.value = language;
    }

    // Remember visitor's language
    try {
      localStorage.setItem("tubasteLanguage", language);
    } catch (error) {
      // Language still works if storage is unavailable
    }
  }

  // Load saved language
  let savedLanguage = "en";

  try {
    savedLanguage = localStorage.getItem("tubasteLanguage") || "en";
  } catch (error) {
    savedLanguage = "en";
  }

  if (savedLanguage !== "en" && savedLanguage !== "sw") {
    savedLanguage = "en";
  }

  changeLanguage(savedLanguage);

  // Listen for language changes
  if (languageSwitcher) {
    languageSwitcher.addEventListener("change", function () {
      changeLanguage(this.value);
    });
  }

});
