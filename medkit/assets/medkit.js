(function () {
  var tools = [
    {
      name: "LipiMed",
      category: "CARDIOVASCULAR",
      description: "Estratificación cardiovascular, objetivo de cLDL y orientación terapéutica con reglas trazables.",
      href: "./lipimed/",
      icon: "./lipimed/assets/icon.svg"
    }
  ];
  var grid = document.getElementById("tool-grid");
  grid.innerHTML = tools.map(function (tool) {
    return '<a class="tool-card" href="' + tool.href + '"><img class="tool-icon" src="' + tool.icon + '" alt=""><span class="tool-category">' + tool.category + '</span><h3>' + tool.name + '</h3><p>' + tool.description + '</p><span class="tool-open">Abrir herramienta</span></a>';
  }).join("");
  document.getElementById("year").textContent = String(new Date().getFullYear());
  var themeButton = document.getElementById("theme-toggle");
  function setTheme(theme) { document.documentElement.dataset.theme = theme; themeButton.setAttribute("aria-label", theme === "dark" ? "Usar tema claro" : "Usar tema oscuro"); try { localStorage.setItem("camaco-medkit-theme", theme); } catch (e) {} }
  var savedTheme; try { savedTheme = localStorage.getItem("camaco-medkit-theme"); } catch (e) {}
  setTheme(savedTheme || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
  themeButton.addEventListener("click", function () { setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"); });
  if ("serviceWorker" in navigator) { window.addEventListener("load", function () { navigator.serviceWorker.register("./sw.js").catch(function () {}); }); }
})();
