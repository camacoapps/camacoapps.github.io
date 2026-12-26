"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const root = path.join(__dirname, "..");
const origin = "https://camacoapps.github.io";
const handlers = {};
const saved = new Map();
let claimed = false, downloaded;
const cache = {
  async addAll(items) {
    downloaded = items;
    for (const item of items) {
      const local = path.resolve(root, item.endsWith("/") ? item + "index.html" : item);
      assert(fs.existsSync(local), `Recurso inexistente: ${item}`);
      const key = new URL(item, origin + "/medkit/").pathname;
      saved.set(key, `cache:${key}`);
    }
  },
  async match(request) { return saved.get(new URL(request.url).pathname); }
};
const deleted = [];
const caches = {
  async open() { return cache; },
  async keys() { return ["camaco-medkit-v14", "camaco-medkit-v15", "unrelated-cache"]; },
  async delete(key) { deleted.push(key); }
};
const self = {location:{origin},clients:{async claim(){claimed = true;}},addEventListener(name, fn){handlers[name] = fn;}};
vm.runInNewContext(fs.readFileSync(path.join(root, "sw.js"), "utf8"), {
  self,caches,URL,Promise,fetch:async () => { throw new Error("offline"); }
});

(async function () {
  let running;
  handlers.install({waitUntil(promise){running = promise;}});
  await running;
  assert(downloaded.includes("./assets/pwa-install-prompt.js"));
  assert(downloaded.includes("./lipimed/manifest.webmanifest"));
  handlers.activate({waitUntil(promise){running = promise;}});
  await running;
  assert(claimed);
  assert.deepEqual(deleted, ["camaco-medkit-v14"]);
  async function request(url, method = "GET") {
    let response;
    handlers.fetch({request:{url,method},respondWith(promise){response = promise;}});
    return response;
  }
  assert.equal(await request(origin + "/medkit/"), "cache:/medkit/");
  assert.equal(await request(origin + "/medkit/lipimed/"), "cache:/medkit/lipimed/");
  await assert.rejects(request(origin + "/medkit/otra-app/"), /offline/, "Una ruta desconocida no debe abrir LipiMed");
  assert.equal(await request("https://example.org/other"), undefined);
  assert.equal(await request(origin + "/medkit/", "POST"), undefined);
  console.log("service-worker.test.js: recursos, ámbitos y rutas sin conexión verificados");
})().catch(error => { console.error(error); process.exitCode = 1; });
