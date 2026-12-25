"use strict";

const assert = require("assert");
require("../assets/js/data.js");
const data = globalThis.LipiMedData;
const knownDrugs = new Set(data.interactionDrugs.map(item => item.id));
const severities = new Set(["contraindicada", "grave", "ajuste", "moderada", "leve", "sin-relevancia"]);
const pairs = new Set();
for (const rule of data.interactionRules) {
  const key = `${rule.ingredient}|${rule.drug}`;
  assert(!pairs.has(key), `Interacción duplicada: ${key}`);
  pairs.add(key);
  assert(knownDrugs.has(rule.drug), `Fármaco desconocido: ${key}`);
  assert(severities.has(rule.severity), `Gravedad desconocida: ${key}`);
  assert(rule.advice && rule.advice.trim(), `Falta actuación: ${key}`);
  assert(/^https:\/\/cima\.aemps\.es\/cima\/dochtml\/ft\//.test(rule.source), `Falta ficha CIMA: ${key}`);
  if (rule.limitSeverity) assert(rule.maxDose && severities.has(rule.limitSeverity), `Límite inválido: ${key}`);
}
const rule = (ingredient, drug) => {
  const found = data.interactionRules.find(entry => entry.ingredient === ingredient && entry.drug === drug);
  assert(found, `Falta interacción ${ingredient} + ${drug}`);
  return found;
};
for (const ingredient of ["Pravastatina", "Simvastatina", "Atorvastatina", "Rosuvastatina", "Ezetimiba", "Ácido bempedoico", "Evolocumab"]) {
  assert(data.interactionRules.some(entry => entry.ingredient === ingredient), `Faltan datos: ${ingredient}`);
}
assert.equal(rule("Simvastatina", "claritromicina").severity, "contraindicada");
assert.equal(rule("Atorvastatina", "claritromicina").severity, "grave");
assert.equal(rule("Pravastatina", "claritromicina").severity, "moderada");
assert.equal(rule("Rosuvastatina", "ciclosporina").severity, "contraindicada");
assert.equal(rule("Rosuvastatina", "sofos-velpa-voxi").severity, "contraindicada");
assert.equal(rule("Rosuvastatina", "gemfibrozilo").limitSeverity, "contraindicada");
assert.equal(rule("Simvastatina", "amiodarona").maxDose, 20);
assert.equal(rule("Ácido bempedoico", "simvaover40").severity, "contraindicada");
assert.equal(rule("Ezetimiba", "colestiramina").severity, "ajuste");
assert.match(rule("Ezetimiba", "anticonceptivos").advice, /levonorgestrel/);
assert.match(rule("Ácido bempedoico", "anticonceptivos").advice, /noretisterona/);
assert.equal(data.interactionRules.filter(entry => entry.ingredient === "Evolocumab").length, 1);
console.log(`Interactions: ${pairs.size} fichas y pares coherentes.`);
