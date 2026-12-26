"use strict";

const assert = require("assert");
const clinical = require("../assets/js/clinical.js");
require("../assets/js/data.js");
const catalog = globalThis.LipiMedData.strategyCatalog;
const base = {currentTreatment:"treated",ascvd:"yes",ldlCurrent:150,ldlBaseline:200,currentStatin:"Atorvastatina",currentStatinDose:"10",currentPcsk9:"none",adherence:"yes",treatmentStable:"yes",statinTolerance:"none",maxTolerated:"no"};
function plans(data) { return clinical.treatedStrategies(data, clinical.ldlAssessment(data, clinical.classifyRisk(data)), catalog); }
function ids(data) { return plans(data).map(p => p.id); }
function get(data,id) { return plans(data).find(p => p.id === id); }

assert.equal(clinical.statinIntensity("Pravastatina",10),"EBI");
assert.equal(clinical.statinIntensity("Atorvastatina",10),"EMI");
assert.equal(clinical.statinIntensity("Atorvastatina",40),"EAI");
assert.equal(clinical.statinIntensity("Atorvastatina",123),null);
assert.equal(clinical.classifyRisk({currentTreatment:"treated",manualScore:99,diabetesType:"none"}).category,null);
assert.equal(clinical.classifyRisk({currentTreatment:"treated",manualScore:99,diabetesType:"none",riskMethod:"historic",recordedRisk:"moderate",riskJustification:"SCORE2 previo documentado"}).category,"moderate");
assert.equal(clinical.classifyRisk({currentTreatment:"treated",riskMethod:"manual",recordedRisk:"high",riskJustification:""}).category,null);
assert.equal(clinical.classifyRisk({...base,riskMethod:"manual",recordedRisk:"low",riskJustification:"otra categoría"}).category,"veryHigh");
assert.equal(clinical.classifyRisk({...base,polyvascular:"yes"}).category,"extreme");
assert.equal(clinical.classifyRisk({...base,recurrentEventMaxTherapy:"yes"}).category,"extreme");

let a = clinical.ldlAssessment(base,clinical.classifyRisk(base));
assert.equal(a.baselineReduction,25);
assert.equal(a.absoluteGoal,false);
assert.match(clinical.responseAssessment(base,a),/inferior a la habitual/);
assert(ids({...base,currentStatin:"Pravastatina",currentStatinDose:"10"}).includes("increase-statin"));
assert(ids(base).includes("increase-statin"));
assert(ids({...base,currentStatinDose:"40"}).includes("increase-statin"));
assert(!ids({...base,maxTolerated:"yes"}).includes("increase-statin"));
assert(ids({...base,statinTolerance:"partial"}).includes("switch-statin"));
assert(!ids({...base,currentStatin:"none",statinTolerance:"complete",currentEzetimibe:true}).includes("switch-statin"));
assert(!ids({...base,currentEzetimibe:true}).includes("add-ezetimibe"));
assert(!ids({...base,currentPcsk9:"evo140"}).includes("add-pcsk9"));
assert(!ids({...base,currentInclisiran:true}).includes("add-pcsk9"));
assert(ids({...base,adherence:"no"}).includes("adherence"));
assert(ids({...base,treatmentStable:"no"}).includes("followup"));
assert(ids({...base,currentOther:true,currentOtherText:"tratamiento pendiente de conciliación"}).includes("specialist"));
assert(!ids({...base,currentOther:true}).includes("add-ezetimibe"));
assert.equal(get(base,"add-ezetimibe").options[0].incrementalReduction,23);
assert.equal(get({...base,adherence:"unknown"},"add-ezetimibe").options[0].incrementalReduction,null);
assert.equal(get({...base,currentBempedoic:true},"add-ezetimibe").options[0].incrementalReduction,null);
assert.equal(get({...base,ezetimibeHypersensitivity:true},"add-ezetimibe").blocked,true);
assert.match(get({...base,ezetimibeHypersensitivity:true},"add-ezetimibe").warning.join(" "),/hipersensibilidad a ezetimiba/);
assert.equal(get({...base,inclisiranHypersensitivity:true},"add-inclisiran").blocked,true);
assert(clinical.knownConcomitantIds({...base,currentEzetimibe:true}).includes("ezetimiba"));
assert(clinical.knownConcomitantIds({...base,currentStatin:"Simvastatina",currentStatinDose:"20"}).includes("simva40"));
assert.match(clinical.medicationBlockReason({...base,currentBempedoic:true},{name:"Simvastatina",dose:"80 mg"}),/contraindicada/);
assert.equal(clinical.medicationBlockReason({specificStatinHypersensitivity:"Atorvastatina"},{name:"Rosuvastatina",dose:"10 mg"}),null);
assert.match(clinical.medicationBlockReason({specificStatinHypersensitivity:"Atorvastatina"},{name:"Atorvastatina",dose:"10 mg"}),/Hipersensibilidad/);
assert.deepEqual(ids({...base,activeLiverDisease:true}),["review-contraindication","specialist"]);
const unknownBaseline = {...base,ldlBaseline:"",ldlCurrent:40};
a = clinical.ldlAssessment(unknownBaseline,clinical.classifyRisk(unknownBaseline));
assert.equal(a.baselineGoal,null);
assert.equal(a.achieved,false);
assert.equal(ids(unknownBaseline)[0],"maintain");
assert.equal(ids({...base,ldlCurrent:45})[0],"maintain");
const untreated = {currentTreatment:"none",ascvd:"no",ldlCurrent:150};
assert.equal(clinical.ldlAssessment(untreated,{category:"moderate"}).baseline,150);
assert.match(clinical.initialIndication(untreated,{category:"moderate",prevention:"Primaria"},clinical.ldlAssessment(untreated,{category:"moderate"})),/considerar/);
console.log("treatment.test.js: clasificación, respuesta y estrategias por tratamiento verificados");
