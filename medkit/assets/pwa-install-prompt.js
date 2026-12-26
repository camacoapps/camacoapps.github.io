(function () {
  "use strict";

  var script = document.currentScript;
  var workerUrl = new URL("../sw.js", script.src);
  var DAY = 24 * 60 * 60 * 1000;

  function isStandalone() {
    return navigator.standalone === true || ["standalone", "fullscreen", "minimal-ui", "window-controls-overlay"].some(function (mode) {
      return window.matchMedia("(display-mode: " + mode + ")").matches;
    });
  }

  function isAppleMobile() {
    return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  }

  function PWAInstallPrompt(config) {
    this.config = config;
    this.key = "camaco-pwa-install-v1:" + config.id;
    this.event = null;
    this.dialog = null;
    this.timer = null;
    this.attempts = 0;
    this.finished = false;
    this.apple = isAppleMobile();
  }

  PWAInstallPrompt.prototype.dismissed = function () {
    try {
      var value = JSON.parse(localStorage.getItem(this.key) || "null");
      return !!value && (value.never === true || value.until > Date.now());
    } catch (error) { return false; }
  };

  PWAInstallPrompt.prototype.remember = function (never) {
    try { localStorage.setItem(this.key, JSON.stringify(never ? {never:true} : {until:Date.now() + 14 * DAY})); } catch (error) {}
  };

  PWAInstallPrompt.prototype.close = function () {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    if (this.dialog && this.dialog.open) {
      if (typeof this.dialog.close === "function") this.dialog.close();
      else this.dialog.removeAttribute("open");
    }
  };

  PWAInstallPrompt.prototype.schedule = function () {
    var self = this;
    if (self.timer || self.finished || self.dismissed() || isStandalone() || (!self.apple && !self.event)) return;
    self.timer = setTimeout(function () {
      self.timer = null;
      if (self.finished || self.dismissed() || isStandalone()) return;
      if (document.hidden || document.querySelector("dialog[open]")) {
        if (++self.attempts < 20) self.schedule();
        return;
      }
      self.show();
    }, 3000);
  };

  PWAInstallPrompt.prototype.show = function () {
    var self = this;
    if (self.finished || self.dismissed() || isStandalone() || (!self.apple && !self.event)) return;
    if (!self.dialog) {
      var dialog = document.createElement("dialog");
      dialog.className = "pwa-install";
      dialog.setAttribute("role", "dialog");
      dialog.setAttribute("aria-modal", "true");
      dialog.setAttribute("aria-labelledby", "pwa-install-title");
      dialog.setAttribute("aria-describedby", "pwa-install-description");
      dialog.innerHTML = '<div class="pwa-install-sheet"><div class="pwa-install-handle" aria-hidden="true"></div><button class="pwa-install-close" type="button" aria-label="Cerrar">×</button><div class="pwa-install-heading"><img class="pwa-install-icon" alt=""><div><p class="pwa-install-kicker">ACCESO RÁPIDO</p><h2 id="pwa-install-title"></h2></div></div><p id="pwa-install-description"></p><div class="pwa-install-instructions"></div><div class="pwa-install-actions"><button class="pwa-install-primary" type="button"></button><button class="pwa-install-later" type="button">Ahora no</button><button class="pwa-install-never" type="button">No volver a mostrar</button></div></div>';
      dialog.querySelector(".pwa-install-icon").src = self.config.icon;
      dialog.querySelector("#pwa-install-title").textContent = "Instalar " + self.config.name;
      dialog.querySelector("#pwa-install-description").textContent = "Añádela a tu pantalla de inicio para acceder fácilmente.";
      var instructions = dialog.querySelector(".pwa-install-instructions");
      var primary = dialog.querySelector(".pwa-install-primary");
      if (self.apple) {
        instructions.innerHTML = '<ol class="pwa-install-steps">' +
          '<li><span class="pwa-step-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M12 16V3m-4 4 4-4 4 4M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg></span><span><strong>1. Pulsa Compartir</strong><small>Busca este icono en la barra del navegador.</small></span></li>' +
          '<li><span class="pwa-step-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8m-4-4h8"/></svg></span><span><strong>2. Añadir a pantalla de inicio</strong><small>Desliza el menú hasta encontrar esta opción.</small></span></li>' +
          '<li><span class="pwa-step-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></svg></span><span><strong>3. Pulsa Añadir</strong><small>Encontrarás la aplicación en tu pantalla de inicio.</small></span></li></ol>' +
          '<p class="pwa-install-hint">Si no aparece la opción, abre esta página en Safari y vuelve a intentarlo.</p>';
        primary.textContent = "Entendido";
      } else {
        instructions.textContent = "Puedes instalarla desde el aviso de tu navegador.";
        primary.textContent = "Instalar";
      }
      function later() { self.remember(false); self.close(); }
      dialog.querySelector(".pwa-install-close").addEventListener("click", later);
      dialog.querySelector(".pwa-install-later").addEventListener("click", later);
      dialog.querySelector(".pwa-install-never").addEventListener("click", function () { self.remember(true); self.close(); });
      dialog.addEventListener("cancel", function (event) { event.preventDefault(); later(); });
      primary.addEventListener("click", function () {
        if (self.apple) { later(); return; }
        var prompt = self.event;
        self.event = null;
        if (!prompt) { self.close(); return; }
        self.close();
        try {
          var result = prompt.prompt();
          Promise.resolve(result).catch(function () {});
          Promise.resolve(prompt.userChoice).then(function (choice) {
            if (!choice || choice.outcome !== "accepted") self.remember(false);
          }).catch(function () {});
        } catch (error) { self.remember(false); }
      });
      document.body.appendChild(dialog);
      self.dialog = dialog;
    }
    if (!self.dialog.open) {
      if (typeof self.dialog.showModal === "function") self.dialog.showModal();
      else self.dialog.setAttribute("open", "");
    }
  };

  PWAInstallPrompt.prototype.init = function () {
    var self = this;
    window.addEventListener("beforeinstallprompt", function (event) {
      if (isStandalone() || self.dismissed() || self.finished || self.apple) return;
      event.preventDefault();
      self.event = event;
      self.schedule();
    });
    window.addEventListener("appinstalled", function () { self.finished = true; self.event = null; self.close(); });
    if (self.apple) self.schedule();
    return self;
  };

  window.PWAInstallPrompt = PWAInstallPrompt;
  if (script.dataset.pwaId && script.dataset.pwaName && script.dataset.pwaIcon) {
    new PWAInstallPrompt({id:script.dataset.pwaId, name:script.dataset.pwaName, icon:script.dataset.pwaIcon}).init();
  }
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register(workerUrl.href, {scope:new URL("./", workerUrl).pathname, updateViaCache:"none"}).catch(function () {});
    });
  }
})();
