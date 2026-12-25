(function () {
  "use strict";
  var theme;
  try { theme = localStorage.getItem("camaco-medkit-theme"); } catch (error) {}
  document.documentElement.dataset.theme = theme || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  var themeButton = document.getElementById("theme-toggle");
  function updateThemeButton() {
    if (!themeButton) return;
    var label = document.documentElement.dataset.theme === "dark" ? "Usar tema claro" : "Usar tema oscuro";
    themeButton.setAttribute("aria-label", label);
    themeButton.setAttribute("title", label);
  }
  updateThemeButton();
  if (themeButton) themeButton.addEventListener("click", function () {
    document.documentElement.dataset.theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    try { localStorage.setItem("camaco-medkit-theme", document.documentElement.dataset.theme); } catch (error) {}
    updateThemeButton();
  });
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () { navigator.serviceWorker.register("../sw.js").catch(function () {}); });
  }
})();
