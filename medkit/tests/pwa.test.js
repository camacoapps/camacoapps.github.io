"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const root = path.join(__dirname, "..");
const origin = "https://camacoapps.github.io";
const hub = JSON.parse(fs.readFileSync(path.join(root, "manifest.webmanifest"), "utf8"));
const lipi = JSON.parse(fs.readFileSync(path.join(root, "lipimed/manifest.webmanifest"), "utf8"));
for (const [manifest, base] of [[hub, "/medkit/"], [lipi, "/medkit/lipimed/"]]) {
  assert.equal(new URL(manifest.id, origin).pathname, base);
  assert.equal(new URL(manifest.start_url, origin + base + "manifest.webmanifest").pathname, base);
  assert.equal(new URL(manifest.scope, origin + base + "manifest.webmanifest").pathname, base);
  assert.equal(manifest.display, "standalone");
  assert(manifest.name && manifest.short_name && manifest.background_color && manifest.theme_color);
  for (const [size, purpose] of [[192, "any"], [512, "any"], [512, "maskable"]]) {
    const icon = manifest.icons.find(item => item.sizes === `${size}x${size}` && item.purpose === purpose);
    assert(icon, `Falta icono ${purpose} ${size} de ${base}`);
    const bytes = fs.readFileSync(path.join(root, base.slice("/medkit/".length), icon.src));
    assert.equal(bytes.readUInt32BE(16), size);
    assert.equal(bytes.readUInt32BE(20), size);
  }
  const html = fs.readFileSync(path.join(root, base.slice("/medkit/".length), "index.html"), "utf8");
  const apple = html.match(/rel="apple-touch-icon" href="([^"]+)"/);
  assert(apple);
  const icon = fs.readFileSync(path.join(root, base.slice("/medkit/".length), apple[1]));
  assert.equal(icon.readUInt32BE(16), 180);
  assert.equal(icon.readUInt32BE(20), 180);
}
assert.notEqual(hub.id, lipi.id);

const source = fs.readFileSync(path.join(root, "assets/pwa-install-prompt.js"), "utf8");
function page({id = "medkit", ua = "Android", platform = "Linux", touch = 0, standalone = false, store = {}} = {}) {
  const listeners = {}, timers = [], dialogs = [];
  const fakeWindow = {
    addEventListener(name, fn) { (listeners[name] ||= []).push(fn); },
    matchMedia(query) { return {matches:standalone && query === "(display-mode: standalone)"}; }
  };
  function makeDialog() {
    const children = {};
    return {
      open:false, listeners:{},
      setAttribute() {},
      querySelector(selector) {
        return children[selector] ||= {listeners:{}, addEventListener(name, fn){this.listeners[name] = fn;}};
      },
      addEventListener(name, fn) { this.listeners[name] = fn; },
      showModal() { this.open = true; }, close() { this.open = false; },
      click(selector) { children[selector].listeners.click(); }
    };
  }
  const document = {
    currentScript:{src:origin + "/medkit/assets/pwa-install-prompt.js", dataset:{pwaId:id,pwaName:id,pwaIcon:"icon.png"}},
    hidden:false,
    querySelector(selector) { return selector === "dialog[open]" ? dialogs.find(item => item.open) || null : null; },
    createElement() { return makeDialog(); },
    body:{appendChild(node){dialogs.push(node);}}
  };
  const navigator = {userAgent:ua,platform,maxTouchPoints:touch};
  const localStorage = {getItem(key){return store[key] || null;},setItem(key,value){store[key] = value;}};
  const context = {window:fakeWindow,document,navigator,localStorage,URL,Promise,Date,
    setTimeout(fn){timers.push(fn); return timers.length;},clearTimeout(){}};
  vm.runInNewContext(source, context);
  return {listeners, timers, dialogs, store,
    emit(name, event = {}) { (listeners[name] || []).forEach(fn => fn(event)); },
    flush() { const fn = timers.shift(); if (fn) fn(); }
  };
}

(async function () {
  const store = {};
  const iosHub = page({ua:"iPhone",store});
  iosHub.flush();
  assert.equal(iosHub.dialogs[0].open, true);
  const steps = iosHub.dialogs[0].querySelector(".pwa-install-instructions").innerHTML;
  assert.match(steps, /1\. Pulsa Compartir/);
  assert.match(steps, /2\. Añadir a pantalla de inicio/);
  assert.match(steps, /3\. Pulsa Añadir/);
  assert.equal((steps.match(/<svg /g) || []).length, 3);
  iosHub.dialogs[0].click(".pwa-install-never");
  assert.equal(iosHub.dialogs[0].open, false);
  assert.equal(page({ua:"iPhone",store}).timers.length, 0);
  const iosLipi = page({id:"lipimed",ua:"iPhone",store});
  iosLipi.flush();
  assert.equal(iosLipi.dialogs[0].open, true, "El descarte del hub no debe afectar a LipiMed");
  assert.equal(page({ua:"iPhone",standalone:true}).timers.length, 0);
  const ipad = page({ua:"Macintosh",platform:"MacIntel",touch:5});
  ipad.flush();
  assert.equal(ipad.dialogs[0].open, true);

  const android = page({id:"lipimed"});
  assert.equal(android.timers.length, 0, "No ofrecer instalación nativa sin evento");
  let prevented = false, called = false;
  android.emit("beforeinstallprompt", {preventDefault(){prevented=true;},prompt(){called=true;return Promise.resolve();},userChoice:Promise.resolve({outcome:"dismissed"})});
  assert(prevented);
  android.flush();
  android.dialogs[0].click(".pwa-install-primary");
  await Promise.resolve(); await Promise.resolve();
  assert(called);
  assert(android.store["camaco-pwa-install-v1:lipimed"]);
  const installed = page({ua:"iPhone"});
  installed.emit("appinstalled");
  installed.flush();
  assert.equal(installed.dialogs.length, 0);
  console.log("pwa.test.js: identidades, iconos, aviso y preferencias verificados");
})().catch(error => { console.error(error); process.exitCode = 1; });
