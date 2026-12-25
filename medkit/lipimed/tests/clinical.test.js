"use strict";

const assert = require("assert");
const clinical = require("../assets/js/clinical.js");
require("../assets/js/data.js");

function category(data) { return clinical.classifyRisk(data).category; }

assert.equal(category({ ascvd: "yes" }), "veryHigh");
assert.equal(category({ ascvd: "yes", polyvascular: "yes" }), "extreme");
assert.equal(category({ egfr: 29 }), null);
assert.equal(category({ ckdConfirmed: "yes", egfr: 29 }), "veryHigh");
assert.equal(category({ ckdConfirmed: "yes", egfr: 30 }), "high");
assert.equal(category({ ldlCurrent: 190 }), null);
assert.equal(category({ ldlBaseline: 190 }), "high");
assert.equal(category({ manualScore: 1.9 }), "low");
assert.equal(category({ manualScore: 2 }), "moderate");
assert.equal(category({ manualScore: 10 }), "high");
assert.equal(category({ manualScore: 20 }), "veryHigh");
assert.equal(category({ diabetesType: "type2", age: 48, diabetesDuration: 5, diabetesTargetOrganDamage: "no", diabetesAdditionalRisk: "no", diabetesMajorFactors:0 }), "moderate");
const diabetesShort = {diabetesType:"type2", age:48, diabetesDuration:5, diabetesTargetOrganDamage:"no", diabetesAdditionalRisk:"no"};
assert.equal(category({...diabetesShort, diabetesMajorFactors:1}), "high");
assert.equal(category({...diabetesShort, diabetesMajorFactors:2}), "high");
assert.equal(category({...diabetesShort, diabetesMajorFactors:3}), "veryHigh");
assert.equal(category({...diabetesShort, diabetesMajorFactors:0, diabetesAdditionalRisk:"yes"}), "high");

let risk = clinical.classifyRisk({ ldlCurrent: 150, manualScore: 10 });
let assessment = clinical.ldlAssessment({ ldlCurrent: 150, ldlBaseline: 300 }, risk);
assert.equal(assessment.target, 70);
assert.equal(Math.round(assessment.additionalReduction), 53);
assert.equal(assessment.achieved, false);

risk = clinical.classifyRisk({ ascvd: "yes" });
assessment = clinical.ldlAssessment({ ldlCurrent: 54, ldlBaseline: 120 }, risk);
assert.equal(assessment.target, 55);
assert.equal(assessment.achieved, true);

assert.equal(clinical.calculateEgfr2021(1, 50, "female"), 69);
assert.equal(clinical.egfrCategory(59), "G3a");
assert.equal(clinical.egfrCategory(29), "G4");
assert.equal(clinical.reductionBand(0), "reduction-yellow");
assert.equal(clinical.reductionBand(19.99), "reduction-yellow");
assert.equal(clinical.reductionBand(20), "reduction-orange");
assert.equal(clinical.reductionBand(50), "reduction-orange");
assert.equal(clinical.reductionBand(50.01), "reduction-red");
// Published SCORE2 worked example: 50-year-old man in a low-risk region, smoker,
// SBP 140 mmHg, total cholesterol 6.3 and HDL 1.4 mmol/L: 6.3%.
assert.equal(Math.round(clinical.score2({ age:50, sex:"male", smoker:"yes", sbp:140, tc:6.3*38.67, hdl:1.4*38.67, region:"low" }) * 10) / 10, 6.3);
assert.equal(clinical.score2({ age:70, sex:"male", smoker:"yes", sbp:140, tc:240, hdl:50, region:"low" }), null);
// Published SCORE2-OP illustration: age 75, smoker, SBP 140, total cholesterol
// 4.5 mmol/L, HDL 1.4 mmol/L, low-risk region: men 16%, women 14%.
for (const [sex, expected] of [["male",16],["female",14]]) {
  const score = clinical.score2op({ age:75, sex, smoker:"yes", diabetes:"no", sbp:140, tc:4.5*38.67, hdl:1.4*38.67, region:"low" });
  assert.equal(Math.round(score), expected);
}
const opVectors = { male: {low:16,moderate:21,high:24,veryHigh:37}, female: {low:14,moderate:18,high:28,veryHigh:44} };
for (const [sex, regions] of Object.entries(opVectors)) for (const [region, expected] of Object.entries(regions)) {
  const score = clinical.score2op({ age:75, sex, smoker:"yes", diabetes:"no", sbp:140, tc:4.5*38.67, hdl:1.4*38.67, region });
  assert.equal(Math.round(score), expected, sex + " " + region);
}
assert.equal(clinical.score2op({ age:69, sex:"male", smoker:"yes", diabetes:"no", sbp:140, tc:200, hdl:50, region:"low" }), null);
assert.equal(clinical.score2op({ age:75, sex:"male", smoker:"yes", sbp:140, tc:200, hdl:50, region:"low" }), null);
// Original SCORE2-OP coefficients include a diabetes term and interaction with age.
for (const [sex, expected] of [["male",24.16338636],["female",23.85562069]]) {
  const score = clinical.score2op({ age:75, sex, smoker:"yes", diabetes:"yes", sbp:140, tc:4.5*38.67, hdl:1.4*38.67, region:"low" });
  assert.ok(Math.abs(score - expected) < 0.000001);
}
// SCORE2-Diabetes publication illustration, low-risk region, favourable profile.
for (const [sex,expected] of [["male",8.4],["female",6.1]]) {
  const score = clinical.score2diabetes({age:60,diagnosisAge:60,hba1c:50,egfr:90,sex,smoker:"no",sbp:140,tc:5.5*38.67,hdl:1.3*38.67,region:"low"});
  assert.equal(Math.round(score*10)/10,expected);
}
const diabetesVectors = {
  low: {male:[8.4,12.9],female:[6.1,9.8]},
  moderate: {male:[11.0,17.2],female:[7.6,12.7]},
  high: {male:[12.5,21.0],female:[11.1,20.4]},
  veryHigh: {male:[20.3,31.2],female:[20.6,34.0]}
};
for (const [region, sexes] of Object.entries(diabetesVectors)) for (const [sex, expected] of Object.entries(sexes)) {
  for (const [i, values] of [[60,50,90],[50,70,60]].entries()) {
    const result = clinical.score2diabetes({age:60,diagnosisAge:values[0],hba1c:values[1],egfr:values[2],sex,smoker:"no",sbp:140,tc:5.5*38.67,hdl:1.3*38.67,region});
    assert.ok(Math.abs(result - expected[i]) < 0.15, `${region} ${sex} ${i}: ${result}`);
  }
}
assert.equal(clinical.score2diabetes({age:70,diagnosisAge:50,hba1c:50,egfr:90,sex:"male",smoker:"no",sbp:140,tc:200,hdl:50,region:"low"}), null);
assert.equal(category({diabetesType:"type2",diabetesTargetOrganDamage:"no",scoreModel:"SCORE2-Diabetes",manualScore:7}), "moderate");
assert.equal(category({diabetesType:"type2",diabetesTargetOrganDamage:"no",diabetesDuration:12,scoreModel:"SCORE2-Diabetes",manualScore:4}), "high");
assert.equal(category({diabetesType:"type2",diabetesTargetOrganDamage:"no",diabetesDuration:12,scoreModel:"SCORE2-Diabetes",manualScore:21}), "veryHigh");
assert.equal(category({diabetesType:"type2",diabetesTargetOrganDamage:"no",diabetesDuration:12,scoreModel:"SCORE2-OP",manualScore:2}), "high");
assert.equal(category({diabetesType:"type2",diabetesTargetOrganDamage:"no",ckdConfirmed:"yes",egfr:40}), "high");
assert.equal(clinical.calculateEgfr2021(0, 50, "female"), null);
let unknownBaseline = clinical.ldlAssessment({ ldlCurrent:54 }, clinical.classifyRisk({ ascvd:"yes" }));
assert.equal(unknownBaseline.achieved, false);
assert.equal(unknownBaseline.status, "no verificable por basal desconocido");

const options = clinical.availableStrategies(
  { pregnancy: "yes", currentTreatment: "none" },
  assessment,
  global.LipiMedData.strategyCatalog
);
assert.equal(options.find(option => option.id === "high-statin").blocked, true);
assert.equal(options.find(option => option.id === "pcsk9").expected, 22);
const strategies = global.LipiMedData.strategyCatalog;
const intensive = strategies.find(strategy => strategy.id === "high-statin");
assert.ok(intensive.options.find(option => option.name === "Atorvastatina" && option.dose.startsWith("80")).reduction > intensive.options.find(option => option.name === "Atorvastatina" && option.dose.startsWith("40")).reduction);
assert.equal(strategies.find(strategy => strategy.id === "low-statin-ezetimibe").options[0].reduction, 36);

const caseModerate = {current:150, target:100, effectiveTarget:100};
const simulated = data => clinical.availableStrategies(data, caseModerate, strategies).find(s => s.id === "moderate-statin");
const mixedDoses = simulated({currentTreatment:"none"});
assert.equal(mixedDoses.simulationReduction, 43);
assert.equal(mixedDoses.reachesTarget, true);
assert.equal(mixedDoses.reachingDoseCount, 5);
assert.equal(mixedDoses.eligibleDoseCount, 6);
const interaction = simulated({currentTreatment:"none", glecaprevir:"yes"});
assert.equal(interaction.eligibleDoseCount, 4);
assert.equal(interaction.reachingDoseCount, 3);
assert.equal(simulated({currentTreatment:"statin"}).reachesTarget, null);
assert.equal(simulated({currentTreatment:"none", pregnancy:"yes"}).reachesTarget, null);
const strict = clinical.availableStrategies({currentTreatment:"none"}, {current:150,target:102,effectiveTarget:102}, strategies).find(s => s.id === "moderate-statin");
assert.equal(strict.reachingDoseCount, 5); // Simvastatina 20 mg estima 102: el objetivo es estrictamente inferior.
const effective = clinical.availableStrategies({currentTreatment:"none"}, {current:150,target:100,effectiveTarget:90}, strategies).find(s => s.id === "moderate-statin");
assert.equal(effective.reachingDoseCount, 2);
const noneReach = clinical.availableStrategies({currentTreatment:"none"}, {current:150,target:80,effectiveTarget:80}, strategies).find(s => s.id === "moderate-statin");
assert.equal(noneReach.reachesTarget, false);
const restrictedCatalog = [{id:"moderate-statin", reduction:30, options:[
  {name:"Simvastatina", reduction:32}, {name:"Atorvastatina", reduction:37}
]}];
const restricted = clinical.availableStrategies({currentTreatment:"none",glecaprevir:"yes"}, caseModerate, restrictedCatalog)[0];
assert.equal(restricted.eligibleDoseCount, 1);
assert.equal(restricted.reachesTarget, false);
assert.equal(restricted.simulationReduction, 32);
assert.equal(clinical.reachesLdlTarget({current:150,target:102,effectiveTarget:102}, 32), false);
assert.equal(clinical.reachesLdlTarget({current:150,target:100,effectiveTarget:90}, 40), true);

const bySafety = data => clinical.availableStrategies({currentTreatment:"none", ...data}, caseModerate, strategies);
assert.equal(bySafety({activeMyopathy:true}).find(s => s.id === "moderate-statin").blocked, true);
assert.equal(bySafety({breastfeeding:true}).find(s => s.id === "ezetimibe").blocked, true);
assert.equal(bySafety({pregnancy:true}).find(s => s.id === "bempedoic").blocked, true);
assert.equal(bySafety({olderAge:true}).find(s => s.id === "moderate-statin").blocked, false);
assert.ok(bySafety({olderAge:true}).find(s => s.id === "moderate-statin").warning.some(w => w.includes("Precaución")));
assert.equal(clinical.medicationBlocked({hypothyroidism:true},{name:"Rosuvastatina",dose:"40 mg"}), true);
assert.equal(clinical.medicationBlocked({hypothyroidism:true},{name:"Rosuvastatina",dose:"20 mg"}), false);
assert.equal(clinical.medicationBlocked({renalSevere:true},{name:"Rosuvastatina",dose:"5 mg"}), true);
assert.equal(clinical.medicationBlocked({interactingDrugs:["claritromicina"]},{name:"Simvastatina",dose:"20 mg"}), true);
assert.equal(clinical.medicationBlocked({interactingDrugs:["amiodarona"]},{name:"Simvastatina",dose:"40 mg"}), true);
assert.equal(clinical.medicationBlocked({interactingDrugs:["amiodarona"]},{name:"Simvastatina",dose:"20 mg"}), false);
assert.equal(clinical.medicationBlocked({interactingDrugs:["claritromicina"]},{name:"Rosuvastatina",dose:"10 mg"}), false); // No evaluada no significa ausencia de interacción.
assert.equal(clinical.medicationBlocked({interactingDrugs:["simvaover40"]},{name:"Ezetimiba + ácido bempedoico",dose:"10 mg + 180 mg"}), true);
assert.equal(clinical.medicationBlocked({interactingDrugs:["simva40"]},{name:"Ácido bempedoico",dose:"180 mg"}), false);

console.log("clinical.test.js: all assertions passed");
