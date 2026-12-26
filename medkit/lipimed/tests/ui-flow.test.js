"use strict";

// Comprobaciones de estado de la interfaz con un DOM simulado; no sustituyen
// las pruebas visuales ni la validación clínica independiente.
const assert = require("assert");
const fs = require("fs");
const vm = require("vm");
const path = require("path");
const clinical = require("../assets/js/clinical.js");
require("../assets/js/data.js");

const elements = {};
const handlers = {};
let chosenFactors = [];
let reducedMotion = false;
const scrollEvents = [];
function element(id) {
  if (!elements[id]) elements[id] = {
    id, innerHTML:"", textContent:"", dataset:{}, attrs:{}, listeners:{}, hidden:false, style:{},
    classList:{ values:new Set(), add(v){this.values.add(v);}, remove(v){this.values.delete(v);}, toggle(v){this.values.has(v)?this.values.delete(v):this.values.add(v);}, contains(v){return this.values.has(v);} },
    setAttribute(key, value) { this.attrs[key] = value; },
    removeAttribute(key) { delete this.attrs[key]; },
    addEventListener(key, listener) { this.listeners[key] = listener; },
    querySelector(selector) {
      if (id === "modal" && selector === '[data-field="calc-sex"]') return element("calc-sex");
      if (id === "app-content" && selector === '[data-action="calculate-score"]') return this.innerHTML.includes('data-action="calculate-score"') ? element("score-submit") : null;
      const match = selector.match(/^\[data-field="([^"]+)"\]$/);
      return id === "app-content" && match && this.innerHTML.includes('data-field="' + match[1] + '"') ? element("field:" + match[1]) : null;
    },
    querySelectorAll(selector) { return selector === 'input[name="major-factor"]:checked' ? chosenFactors.map(value => ({value})) : []; },
    focus() {this.focused = true;}, scrollIntoView() {this.scrolledIntoView = true;}, closest() {return element("wrapper:" + id);}, showModal() { this.open = true; }, close() { this.open = false; },
    parentElement:{classList:{toggle(){},contains(){return false;}}}
  };
  return elements[id];
}
const document = {
  documentElement:{dataset:{}}, getElementById:element,
  querySelector() { return element("action-bar"); },
  addEventListener(name, fn) { handlers[name] = fn; }
};
const window = {LipiMedClinical:clinical, LipiMedData:global.LipiMedData, location:{hash:""}, matchMedia(query){return {matches:query === "(prefers-reduced-motion: reduce)" && reducedMotion};}, scrollTo(options){scrollEvents.push(options);}, addEventListener(){}};
const context = {window,document,navigator:{},history:{replaceState(){},pushState(){}},localStorage:{getItem(){return null;},setItem(){}},console};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,"../assets/js/app.js"),"utf8"),context);
function action(name, data = {}) { handlers.click({target:{closest(){return {dataset:{action:name,...data}};}}}); }
function field(name, value, type = "text") { handlers.input({target:{dataset:{field:name}, value, type, checked:value === true}}); }
function next() { element("next-button").listeners.click(); }
function content() { return element("app-content").innerHTML; }

action("start");
element("step-menu-button").listeners.click();
assert.equal(element("steps-rail").classList.contains("is-open"), true);
element("close-steps").listeners.click();
assert.equal(element("steps-rail").classList.contains("is-open"), false);
element("step-menu-button").listeners.click();
handlers.keydown({key:"Escape"});
assert.equal(element("steps-rail").classList.contains("is-open"), false);
field("ldlCurrent","150");
field("currentTreatment","none");
field("ldlBaseline","120");
field("sbp","135");
field("totalCholesterolUntreated","175");
next();
field("ascvd","no");
field("diabetesType","type2");
field("age","75");
field("diabetesDuration","4");
field("diabetesTargetOrganDamage","no");
field("diabetesAdditionalRisk","no");
field("ckdConfirmed","no");
field("familialHypercholesterolemia","no");
action("open-egfr");
element("calc-creatinine").value = "1";
element("calc-age").value = "75";
element("calc-sex").value = "male";
action("calculate-egfr");
action("close-modal");
assert.ok(content().includes('value="' + clinical.calculateEgfr2021(1,75,"male") + '"'));
field("egfr","90");
action("open-info",{topic:"organ-damage"});
assert.ok(element("modal").innerHTML.includes("microalbuminuria"));
action("close-modal");
action("open-major-factors");
assert.ok(element("modal").innerHTML.includes("no establece una edad concreta"));
assert.ok(element("modal").innerHTML.includes("no definen por sí solos"));
chosenFactors = ["hypertension","dyslipidemia"];
action("apply-major-factors");
assert.match(content(), /data-field="diabetesMajorFactors"[^>]*value="2"/);
action("open-info",{topic:"additional-risk"});
assert.ok(element("modal").innerHTML.includes("No es necesario volver a declararlos"));
action("close-modal");
next();
assert.ok(content().includes("Calculadora SCORE2-OP"));
assert.match(content(), /data-field="scoreSbp"[^>]*value="135"/);
assert.match(content(), /data-field="scoreTc"[^>]*value="175"/);
assert.match(content(), /data-field="scoreEgfr"[^>]*value="90"/);
assert.match(content(), /id="score-diabetes-fields"[^>]*hidden/);
assert.ok(!content().includes("<details"));
field("scoreAge","69");
assert.equal(element("score-title").textContent, "Calculadora SCORE2-Diabetes");
assert.equal(element("score-diabetes-fields").hidden, false);
field("scoreEgfr","88");
field("scoreAge","75");
assert.equal(element("score-title").textContent, "Calculadora SCORE2-OP");
assert.equal(element("score-diabetes-fields").hidden, true);
action("open-info",{topic:"regions"});
assert.ok(element("modal").innerHTML.includes("España"));
action("close-modal");
field("scoreSex","male");
field("scoreSmoker","yes");
field("scoreSbp","140");
field("scoreTc",String(4.5*38.67));
field("scoreHdl",String(1.4*38.67));
action("go-step",{step:"1"});
assert.match(content(), /data-field="egfr"[^>]*value="88"/);
assert.match(content(), /data-field="age"[^>]*value="75"/);
field("egfr","87");
action("go-step",{step:"0"});
assert.match(content(), /data-field="sbp"[^>]*value="140"/);
assert.ok(content().includes('value="' + String(4.5*38.67) + '"'));
action("go-step",{step:"1"});
action("go-step",{step:"2"});
assert.match(content(), /data-field="scoreEgfr"[^>]*value="87"/);
next();
assert.ok(content().includes("ldl-bands"));
action("go-step",{step:"2"});
assert.ok(content().includes("SCORE2-OP: <strong>24.2%"));
assert.ok(content().includes("estimación es complementaria"));
next();
assert.ok(content().includes("ldl-bands"));
for (const threshold of ["&lt;40", "&lt;55", "&lt;70", "&lt;100", "&lt;116"]) assert.ok(content().includes(threshold));
assert.ok(content().includes("ldl-marker-goal"));
assert.ok(content().includes("ldl-marker-current"));
assert.ok(content().includes("ldl-band-selected"));
assert.ok(content().includes("Alto &lt;70 <strong>· Objetivo del paciente"));
assert.ok(content().includes("ldl-marker-effective"));
assert.ok(content().includes("Umbral efectivo ≤60.0 mg/dL"));
assert.ok(content().includes("Objetivo &lt;70"));
assert.ok(content().includes("Actual 150.0"));
assert.ok(content().includes("reduction-red"));
assert.ok(content().includes('lipid-circle risk-low'));
next();
field("currentTreatment","none");
field("safetyReviewed",true,"checkbox");
const beforeOrientation = scrollEvents.length;
next();
assert.equal(scrollEvents.length, beforeOrientation + 1);
assert.equal(scrollEvents.at(-1).top, 0);
assert.equal(scrollEvents.at(-1).behavior, "smooth");
assert.ok(content().indexOf("Estatinas") < content().indexOf("Ezetimiba"));
assert.ok(content().indexOf("Combinaciones con estatinas") < content().indexOf("Otras alternativas"));
action("select-strategy",{id:"low-statin"});
assert.equal(scrollEvents.at(-1).behavior, "smooth");
assert.ok(content().includes("bar-axis"));
assert.ok(content().includes("Objetivo ≤60.0"));
assert.ok(content().includes("bar-target"));
assert.ok(content().includes("LDL estimado ≈"));
action("select-dose",{index:"0"});
assert.ok(content().includes("Resumen clínico"));
assert.ok(content().includes("bar-axis"));
assert.ok(content().includes("0</strong> mg/dL"));
reducedMotion = true;
action("back-doses");
assert.equal(scrollEvents.at(-1).behavior, "auto");

// Un mismo grupo contiene posologías por encima y por debajo del umbral.
action("confirm-reset");
action("start");
next();
assert.equal(element("field:ldlCurrent").attrs["aria-invalid"], "true");
assert.equal(element("field:ldlCurrent").scrolledIntoView, true);
field("ldlCurrent","150");
field("currentTreatment","none");
next();
field("ascvd","no");
field("diabetesType","none");
field("ckdConfirmed","no");
field("familialHypercholesterolemia","no");
next();
next();
assert.equal(element("field:scoreAge").attrs["aria-invalid"], "true");
assert.ok(element("action-message").textContent.includes("campos señalados"));
field("scoreAge","50");
field("scoreSex","male");
field("scoreSmoker","yes");
field("scoreSbp","140");
field("scoreTc",String(6.3*38.67));
field("scoreHdl",String(1.4*38.67));
next();
assert.ok(content().includes("Objetivo &lt;100"));
next();
field("currentTreatment","none");
field("safetyReviewed",true,"checkbox");
next();
const group = content().split('<article class="bar-row').find(row => row.includes("Estatina de intensidad moderada</strong>"));
assert.ok(group.includes("bar-success"));
assert.ok(group.includes("5 de 6 posologías no bloqueadas alcanzan"));
assert.ok(group.includes("LDL estimado ≈85.5"));
assert.ok(group.includes("Objetivo &lt;100"));
action("select-strategy",{id:"moderate-statin"});
const doseRows = content().split('<article class="bar-row');
const simva20 = doseRows.find(row => row.includes("Simvastatina</h4><p>20 mg"));
const ator10 = doseRows.find(row => row.includes("Atorvastatina</h4><p>10 mg"));
assert.ok(simva20.includes("bar-fail") && simva20.includes("LDL estimado ≈102.0"));
assert.ok(ator10.includes("bar-success") && ator10.includes("LDL estimado ≈94.5"));
assert.ok(simva20.includes("Objetivo &lt;100") && ator10.includes("Objetivo &lt;100"));
assert.ok(simva20.indexOf("Seleccionar posología") < simva20.indexOf(">Interacciones</button>"));
assert.ok(ator10.includes('data-action="open-interactions" data-index="1"'));
action("open-interactions",{index:"0"});
assert.ok(element("modal").innerHTML.includes("<h2>Interacciones</h2>"));
assert.ok(!element("modal").innerHTML.includes("No evaluada"));
assert.ok(element("modal").innerHTML.includes("Simvastatina · Contraindicada"));
assert.ok(!element("modal").innerHTML.includes("Atorvastatina ·"));
assert.ok(element("modal").innerHTML.includes("Contraindicada"));
assert.ok(element("modal").innerHTML.indexOf("interaction-contraindicada") < element("modal").innerHTML.indexOf("interaction-grave"));
assert.ok(element("modal").innerHTML.indexOf("interaction-grave") < element("modal").innerHTML.indexOf("interaction-ajuste"));
assert.ok(element("modal").innerHTML.indexOf("interaction-ajuste") < element("modal").innerHTML.indexOf("interaction-moderada"));
handlers.change({target:{dataset:{interactionDrug:"claritromicina"},checked:true,hasAttribute(){return false;}}});
action("apply-interactions");
assert.ok(content().includes("Simvastatina</h4>"));
assert.ok(content().includes("Interacción con Claritromicina"));
assert.ok(content().includes("Atorvastatina</h4>"));
assert.ok(content().includes("Precaución."));
action("open-interactions",{index:"1"});
assert.ok(element("modal").innerHTML.includes("Atorvastatina · Grave"));
assert.ok(!element("modal").innerHTML.includes("Simvastatina ·"));
assert.ok(!element("modal").innerHTML.includes('data-interaction-option'));
action("close-modal");
action("back-strategies");
action("select-strategy",{id:"moderate-statin-ezetimibe"});
action("open-interactions",{index:"1"});
assert.ok(element("modal").innerHTML.includes("Atorvastatina ·"));
assert.ok(element("modal").innerHTML.includes("Ezetimiba ·"));
assert.ok(element("modal").innerHTML.indexOf("interaction-grave") < element("modal").innerHTML.indexOf("interaction-moderada"));
action("close-modal");
action("back-strategies");
action("select-strategy",{id:"pcsk9"});
action("open-interactions",{index:"0"});
assert.ok(element("modal").innerHTML.includes("La ficha de evolocumab recoge datos limitados"));
assert.ok(element("modal").innerHTML.includes("Evolocumab · Sin interacción relevante"));
action("close-modal");
action("go-step",{step:"4"});
action("open-info",{topic:"liver"});
assert.ok(element("modal").innerHTML.includes("límite superior de la normalidad"));
action("close-modal");
field("activeLiverDisease",true,"checkbox");
field("safetyReviewed",true,"checkbox");
next();
assert.ok(content().includes("Estatina de intensidad moderada</strong>"));
assert.ok(content().includes("Contraindicada"));
assert.ok(content().includes("Ezetimiba</strong>"));
action("go-step",{step:"4"});
field("activeLiverDisease",false,"checkbox");
field("olderAge",true,"checkbox");
field("safetyReviewed",true,"checkbox");
next();
assert.ok(content().includes("Estatina de intensidad moderada</strong>"));
assert.ok(content().includes("factores predisponentes"));

// Paciente ya tratado: SCORE2 no aparece; la adición se calcula sobre el LDL actual.
action("confirm-reset"); action("start");
field("currentTreatment","treated");
assert.match(content(), /data-field="currentPcsk9"[^>]*>.*value="none" selected>No recibe/);
field("currentStatin","Atorvastatina"); field("ldlCurrent","150");
assert.match(content(), /data-field="currentStatinDose" required/);
next();
assert.equal(element("field:currentStatinDose").attrs["aria-invalid"], "true");
assert.ok(element("action-message").textContent.includes("Seleccione la dosis de estatina"));
field("currentStatinDose","10");
field("adherence","yes"); field("treatmentStable","yes"); field("statinTolerance","none"); field("maxTolerated","no");
for (const [topic, snippet] of [
  ["adherence", "dosis y frecuencia acordadas"],
  ["treatment-stable", "4–6 semanas"],
  ["statin-tolerance", "Intolerancia parcial"],
  ["max-tolerated", "mayor dosis que el paciente puede recibir"]
]) {
  assert.ok(content().includes('data-topic="' + topic + '"'));
  action("open-info",{topic});
  assert.ok(element("modal").innerHTML.includes(snippet));
  action("close-modal");
}
assert.match(content(), /data-field="currentStatinDose"[^>]*>.*value="10" selected/);
field("ldlCurrent","150"); field("ldlBaseline","200"); next();
field("ascvd","yes");
assert.ok(content().includes('data-topic="polyvascular"'));
action("open-info",{topic:"polyvascular"}); assert.ok(element("modal").innerHTML.includes("dos o más territorios")); action("close-modal");
action("open-info",{topic:"recurrent-events"}); assert.ok(element("modal").innerHTML.includes("dos años")); action("close-modal");
next();
assert.ok(content().includes("Riesgo muy alto"));
assert.ok(!content().includes("Calculadora SCORE2"));
next(); next();
field("safetyReviewed",true,"checkbox"); next();
assert.ok(content().includes("Atorvastatina 10 mg / 24 h"));
assert.ok(content().includes("añadir ezetimiba"));
assert.ok(content().includes("LDL estimado ≈115.5"));
assert.ok(content().indexOf("Incrementar la dosis de la estatina") < content().indexOf("Valorar otra estatina de mayor intensidad"));
assert.ok(content().indexOf("Valorar otra estatina de mayor intensidad") < content().indexOf("añadir ezetimiba"));
action("select-strategy",{id:"switch-stronger-statin"});
assert.ok(content().includes("Rosuvastatina"));
assert.ok(content().includes("Actuación: <strong>sustituir</strong>"));
action("select-dose",{index:"0"});
assert.match(content(), /Tratamiento final propuesto:<\/strong> Rosuvastatina/);
action("back-doses"); action("back-strategies");
action("select-strategy",{id:"add-ezetimibe"});
assert.ok(content().includes("Actuación: <strong>añadir</strong>"));
action("open-interactions",{index:"0"});
assert.ok(element("modal").innerHTML.includes("Estatinas concomitantes · tratamiento actual"));
action("close-modal");
action("select-dose",{index:"0"});
assert.ok(content().includes("Tratamiento final propuesto"));
assert.ok(content().includes("Atorvastatina 10 mg / 24 h"));
assert.ok(content().includes("Ezetimiba · 10 mg"));
assert.ok(content().includes("115.5 mg/dL"));
action("go-step",{step:"0"});
field("currentEzetimibe",true,"checkbox");
action("go-step",{step:"1"}); action("go-step",{step:"2"}); action("go-step",{step:"3"}); action("go-step",{step:"4"});
field("safetyReviewed",true,"checkbox"); next();
assert.ok(!content().includes("añadir ezetimiba"));

// La dosis previa se sustituye y la simulación solo añade el efecto incremental.
action("confirm-reset"); action("start");
field("currentTreatment","treated"); field("currentStatin","Simvastatina"); field("currentStatinDose","10");
field("ldlCurrent","150"); field("adherence","unknown"); field("treatmentStable","unknown"); field("maxTolerated","unknown"); next();
field("ascvd","no"); field("diabetesType","none"); field("ckdConfirmed","no"); field("familialHypercholesterolemia","no"); next();
field("recordedRisk","moderate"); next(); next();
field("safetyReviewed",true,"checkbox"); next();
assert.ok(content().includes("Recordatorios"));
assert.ok(!content().includes('data-id="adherence"'));
assert.ok(!content().includes('data-id="followup"'));
assert.ok(content().includes("Valorar si puede aumentarse la dosis actual"));
const switchCard = content().match(/<article class="bar-row therapy-[\s\S]*?Valorar otra estatina de mayor intensidad[\s\S]*?<\/article>/);
assert(switchCard && switchCard[0].includes("Podría alcanzar el umbral"));
action("select-strategy",{id:"review-statin-dose"});
assert.ok(content().includes("20 mg por vía oral cada 24 h"));
assert.ok(content().includes("LDL estimado ≈139.7"));
assert.ok(content().includes("Simulación hipotética"));
action("select-dose",{index:"0"});
assert.ok(content().includes("139.7 mg/dL (simulación orientativa)"));
assert.ok(content().includes("Simvastatina · 20 mg"));
assert.ok(!content().includes("Tratamiento final propuesto:</strong> Simvastatina 10 mg"));

// Sin antecedentes determinantes, se solicita solo una categoría conocida.
action("confirm-reset"); action("start");
field("currentTreatment","treated"); field("currentStatin","none"); field("currentPcsk9","none");
field("currentEzetimibe",true,"checkbox"); field("ldlCurrent","120"); next();
field("ascvd","no"); field("diabetesType","none"); field("ckdConfirmed","no"); field("familialHypercholesterolemia","no"); next();
assert.ok(!content().includes("Calculadora SCORE2"));
assert.ok(content().includes("Categoría de riesgo"));
assert.ok(!content().includes("Origen de la clasificación"));
assert.ok(!content().includes("Fundamento o referencia clínica"));
field("recordedRisk","unknown"); next();
assert.ok(element("action-message").textContent.includes("Seleccione la categoría de riesgo"));
action("open-quick-risk");
assert.ok(element("modal").innerHTML.includes("no calcula un porcentaje de riesgo"));
element("quick-age").value = "56"; element("quick-sex").value = "female"; element("quick-smoker").value = "yes";
element("quick-sbp").value = "130"; element("quick-ascvd").value = "no";
handlers.input({target:{id:"quick-sbp",dataset:{}}});
assert.ok(element("quick-risk-output").innerHTML.includes("No se puede recomendar una categoría"));
action("apply-quick-risk");
assert.ok(content().includes("Edad: 56 años"));
assert.ok(content().includes("Tabaquismo: sí"));
assert.ok(content().includes("por sí solos no determinan"));
assert.ok(!content().includes("Calculadora SCORE2"));
next(); assert.ok(element("action-message").textContent.includes("Seleccione la categoría de riesgo"));
field("recordedRisk","high"); next();
assert.ok(content().includes("Objetivo individual de cLDL"));
action("go-step",{step:"2"}); action("open-quick-risk");
element("quick-age").value = "56"; element("quick-sex").value = "female"; element("quick-smoker").value = "yes";
element("quick-sbp").value = "185"; element("quick-ascvd").value = "no";
handlers.input({target:{id:"quick-sbp",dataset:{}}});
assert.ok(element("quick-risk-output").innerHTML.includes("Recomendación: riesgo alto"));
action("apply-quick-risk");
assert.ok(content().includes("Riesgo alto"));
assert.ok(content().includes("PAS: 185 mmHg"));
assert.match(content(), /value="high" selected/);
assert.match(content(), /value="moderate" disabled/);
field("recordedRisk","low");
assert.match(content(), /value="high" selected/);
field("recordedRisk","veryHigh");
assert.ok(content().includes("Riesgo muy alto"));
action("open-quick-risk");
element("quick-age").value = "56"; element("quick-sex").value = "female"; element("quick-smoker").value = "yes";
element("quick-sbp").value = "185"; element("quick-ascvd").value = "no";
action("apply-quick-risk");
assert.match(content(), /value="veryHigh" selected/);
assert.ok(content().includes("al menos riesgo alto"));
action("open-quick-risk");
element("quick-age").value = "56"; element("quick-sex").value = "female"; element("quick-smoker").value = "yes";
element("quick-sbp").value = "130"; element("quick-ascvd").value = "yes";
action("apply-quick-risk");
assert.ok(content().includes("Riesgo muy alto"));
assert.match(content(), /value="veryHigh" selected/);
assert.ok(content().includes("eventos recurrentes con estatina máxima tolerada"));
action("open-quick-risk");
element("quick-age").value = "56"; element("quick-sex").value = "female"; element("quick-smoker").value = "yes";
element("quick-sbp").value = "130"; element("quick-ascvd").value = "no";
action("apply-quick-risk");
assert.ok(content().includes("Los datos no permiten recomendar una categoría"));
assert.ok(!content().includes('value="veryHigh" selected'));
next(); assert.ok(element("action-message").textContent.includes("Seleccione la categoría de riesgo"));

// Una estatina no incluida también necesita nombre y dosis positiva.
action("confirm-reset"); action("start");
field("currentTreatment","treated"); field("currentStatin","other"); field("ldlCurrent","150");
field("currentStatinOther","Pitavastatina"); next();
assert.equal(element("field:currentStatinOtherDose").attrs["aria-invalid"], "true");
assert.ok(element("action-message").textContent.includes("dosis de estatina mayor que cero"));
field("currentStatinOtherDose","0"); next();
assert.ok(element("action-message").textContent.includes("dosis de estatina mayor que cero"));
field("currentStatinOtherDose","2"); field("currentStatinOtherFrequency","cada 24 h"); next();
assert.ok(content().includes("Antecedentes cardiovasculares"));
console.log("ui-flow.test.js: all assertions passed");
