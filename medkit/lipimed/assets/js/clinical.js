(function (root) {
  "use strict";

  var targets = {
    low: { label: "Bajo", ldl: 116, baselineReduction: null },
    moderate: { label: "Moderado", ldl: 100, baselineReduction: null },
    high: { label: "Alto", ldl: 70, baselineReduction: 50 },
    veryHigh: { label: "Muy alto", ldl: 55, baselineReduction: 50 },
    extreme: { label: "Extremo", ldl: 40, baselineReduction: 50 }
  };

  function number(value) {
    if (value === "" || value === null || typeof value === "undefined") return null;
    var parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }

  function isYes(value) { return value === true || value === "yes" || value === "true"; }

  function classification(category, reason, prevention) {
    return { category: category, label: targets[category].label, reason: reason, prevention: prevention || "Primaria", source: "SEC 2025 / ESC-EAS 2025", needsScore: false };
  }

  function scoreCategory(score) {
    if (score < 2) return "low";
    if (score < 10) return "moderate";
    if (score < 20) return "high";
    return "veryHigh";
  }

  function classifyRisk(data) {
    var egfr = isYes(data.ckdConfirmed) ? number(data.egfr) : null;
    var untreatedLdl = number(data.ldlBaseline);
    var untreatedTc = number(data.totalCholesterolUntreated);
    var sbp = number(data.sbp);
    var duration = number(data.diabetesDuration);
    var majorFactors = number(data.diabetesMajorFactors) || 0;
    var manualScore = number(data.manualScore);

    if (isYes(data.ascvd)) {
      if (isYes(data.polyvascular) || isYes(data.recurrentEventMaxTherapy)) return classification("extreme", "ECVA con enfermedad polivascular o eventos vasculares recurrentes bajo tratamiento basado en estatina a dosis máxima tolerada.", "Secundaria");
      return classification("veryHigh", "Enfermedad cardiovascular aterosclerótica clínica o documentada por imagen.", "Secundaria");
    }
    if (egfr !== null && egfr < 30) return classification("veryHigh", "ERC grave: TFGe <30 mL/min/1,73 m².");
    if (isYes(data.familialHypercholesterolemia)) {
      if (isYes(data.fhMajorRiskFactor)) return classification("veryHigh", "Hipercolesterolemia familiar con otro factor de riesgo mayor.");
      return classification("high", "Hipercolesterolemia familiar sin otros factores de riesgo mayores declarados.");
    }
    if (data.diabetesType && data.diabetesType !== "none") {
      if (isYes(data.diabetesTargetOrganDamage) || majorFactors >= 3 || (data.diabetesType === "type1" && duration !== null && duration > 20 && isYes(data.earlyOnsetType1))) return classification("veryHigh", "Diabetes con daño de órgano diana, ≥3 factores de riesgo mayores o DM1 precoz de larga duración.");
      if (data.diabetesType === "type2" && manualScore !== null && data.scoreModel === "SCORE2-Diabetes" && manualScore >= 20) return classification("veryHigh", "SCORE2-Diabetes a 10 años: " + manualScore.toFixed(1) + "% (guía ESC de diabetes de 2023).");
      if (egfr !== null && egfr >= 30 && egfr < 60) return classification("high", "ERC confirmada con TFGe de 30–59 mL/min/1,73 m².");
      if ((untreatedLdl !== null && untreatedLdl >= 190) || (untreatedTc !== null && untreatedTc > 310) || (sbp !== null && sbp >= 180)) return classification("high", "Factor de riesgo individual marcadamente elevado.");
      if ((duration !== null && duration >= 10) || majorFactors >= 1 || isYes(data.diabetesAdditionalRisk)) return classification("high", "Diabetes de ≥10 años de evolución o con al menos otro factor de riesgo cardiovascular.");
      var age = number(data.age);
      if (data.diabetesType === "type2" && manualScore !== null && data.scoreModel === "SCORE2-Diabetes" && manualScore >= 10) return classification("high", "SCORE2-Diabetes a 10 años: " + manualScore.toFixed(1) + "% (guía ESC de diabetes de 2023).");
      if (duration !== null && duration < 10 && data.diabetesTargetOrganDamage === "no" && data.diabetesAdditionalRisk === "no" && number(data.diabetesMajorFactors) === 0 && ((data.diabetesType === "type1" && age !== null && age < 35) || (data.diabetesType === "type2" && age !== null && age < 50))) return classification("moderate", "Diabetes de corta duración sin otros factores de riesgo declarados, dentro del grupo etario definido por la guía.");
      if (data.diabetesType === "type2" && manualScore !== null && data.scoreModel === "SCORE2-Diabetes") return classification(manualScore < 5 ? "low" : manualScore < 10 ? "moderate" : manualScore < 20 ? "high" : "veryHigh", "SCORE2-Diabetes a 10 años: " + manualScore.toFixed(1) + "%. Umbrales de la guía ESC de diabetes de 2023.");
      if (!isYes(data.diabetesTargetOrganDamage) && (data.diabetesType === "type2" || (number(data.age) !== null && number(data.age) >= 70))) return { category:null, label:"Pendiente de estimación", reason:"Valore el riesgo mediante el modelo apropiado si cumple sus criterios.", prevention:"Primaria", source:"SEC / ESC", needsScore:true };
      return { category: null, label: "Requiere valoración", reason: "La información disponible no permite clasificar con una regla clínica automática. Revise las guías y establezca la categoría de riesgo.", prevention: "Primaria", source: "SEC 2025 / ESC-EAS 2025", needsScore: false };
    }
    if (egfr !== null && egfr >= 30 && egfr < 60) return classification("high", "ERC moderada: TFGe 30–59 mL/min/1,73 m².");
    if ((untreatedLdl !== null && untreatedLdl >= 190) || (untreatedTc !== null && untreatedTc > 310) || (sbp !== null && sbp >= 180)) return classification("high", "Factor de riesgo individual marcadamente elevado sin tratar (cLDL ≥190 mg/dL, colesterol total >310 mg/dL o PA ≥180/110 mmHg).");
    if (isYes(data.ckdConfirmed)) return { category: null, label: "Requiere valoración", reason: "La ERC confirmada con TFGe ≥60 no puede clasificarse con las reglas disponibles; revise albuminuria y criterios clínicos. SCORE2 no está indicado en esta situación.", prevention: "Primaria", source: "SEC 2025 / ESC-EAS 2025", needsScore: false };
    if (manualScore !== null) return classification(scoreCategory(manualScore), "Categoría derivada de " + (data.scoreModel || "SCORE2/SCORE2-OP") + ": " + manualScore.toFixed(1) + "%.");
    return { category: null, label: "Pendiente de SCORE2", reason: "No se identifica una categoría clínica directa. Introduzca un SCORE2/SCORE2-OP ya calculado con una herramienta validada o complete la valoración clínica.", prevention: "Primaria", source: "SEC 2025 / ESC-EAS 2025", needsScore: true };
  }

  function ldlAssessment(data, risk) {
    var current = number(data.ldlCurrent);
    if (!risk || !risk.category || current === null || current <= 0) return null;
    var target = targets[risk.category];
    var baseline = number(data.ldlBaseline);
    var effectiveTarget = target.baselineReduction !== null && baseline !== null && baseline > 0 ? Math.min(target.ldl, baseline * (1 - target.baselineReduction / 100)) : target.ldl;
    var reductionNeeded = Math.max(0, ((current - effectiveTarget) / current) * 100);
    var absoluteReduction = Math.max(0, current - effectiveTarget);
    var baselineReduction = baseline !== null && baseline > 0 ? ((baseline - current) / baseline) * 100 : null;
    var absoluteGoal = current < target.ldl;
    var baselineGoal = target.baselineReduction === null ? true : baselineReduction !== null ? baselineReduction >= target.baselineReduction : null;
    return {
      current: current,
      baseline: baseline,
      target: target.ldl,
      effectiveTarget: effectiveTarget,
      targetText: "<" + target.ldl + " mg/dL",
      absoluteReduction: absoluteReduction,
      additionalReduction: reductionNeeded,
      baselineReduction: baselineReduction,
      baselineRequirement: target.baselineReduction,
      absoluteGoal: absoluteGoal,
      baselineGoal: baselineGoal,
      achieved: absoluteGoal && baselineGoal === true,
      status: absoluteGoal && baselineGoal === null ? "no verificable por basal desconocido" : absoluteGoal && baselineGoal === true ? "en objetivo" : "fuera de objetivo"
    };
  }

  function projectedLdl(current, percentage) {
    return Math.round(current * (1 - percentage / 100));
  }
  function reductionBand(percentage) {
    var value = number(percentage);
    if (value === null || value < 0) return null;
    return value < 20 ? "reduction-yellow" : value <= 50 ? "reduction-orange" : "reduction-red";
  }

  // SCORE2 40–69 años; coeficientes publicados, recalibración por región y sexo.
  function score2(input) {
    var age = number(input.age), sbp = number(input.sbp), tc = number(input.tc), hdl = number(input.hdl);
    var sex = input.sex, smoker = input.smoker, region = input.region;
    if (!Number.isInteger(age) || age < 40 || age > 69 || sbp === null || sbp <= 0 || tc === null || tc <= 0 || hdl === null || hdl <= 0 || hdl >= tc || !["male", "female"].includes(sex) || !["yes", "no"].includes(smoker)) return null;
    var scales = { low: { male: [-0.5699, 0.7476], female: [-0.738, 0.7019] }, moderate: { male: [-0.1565, 0.8009], female: [-0.3143, 0.7701] }, high: { male: [0.3207, 0.936], female: [0.571, 0.9369] }, veryHigh: { male: [0.5836, 0.8294], female: [0.9412, 0.8329] } };
    if (!scales[region]) return null;
    var a = (age - 60) / 5, p = (sbp - 120) / 20, t = tc / 38.67 - 6, h = (hdl / 38.67 - 1.3) / 0.5, s = smoker === "yes" ? 1 : 0;
    var x = sex === "male" ? 0.3742*a + 0.6012*s + 0.2777*p + 0.1458*t - 0.2698*h - 0.0755*a*s - 0.0255*a*p - 0.0281*a*t + 0.0426*a*h : 0.4648*a + 0.7744*s + 0.3131*p + 0.1002*t - 0.2606*h - 0.1088*a*s - 0.0277*a*p - 0.0226*a*t + 0.0613*a*h;
    var baseline = sex === "male" ? 0.9605 : 0.9776;
    var logHazard = Math.log(-Math.log(baseline)) + x;
    var scale = scales[region][sex];
    return 100 * (1 - Math.exp(-Math.exp(scale[0] + scale[1] * logHazard)));
  }

  function score2op(input) {
    var age=number(input.age), sbp=number(input.sbp), tc=number(input.tc), hdl=number(input.hdl), sex=input.sex, smoker=input.smoker, region=input.region, diabetes=input.diabetes;
    var scales={low:{male:[-0.343484,1.193038],female:[-0.516054,1.007238]},moderate:{male:[0.005320,1.248514],female:[-0.101044,1.099621]},high:{male:[0.084305,1.151902],female:[0.375720,1.089031]},veryHigh:{male:[0.045959,0.703625],female:[0.379293,0.691530]}};
    if (!Number.isInteger(age)||age<70||age>89||sbp===null||sbp<=0||tc===null||tc<=0||hdl===null||hdl<=0||hdl>=tc||!["male","female"].includes(sex)||!["yes","no"].includes(smoker)||!["yes","no"].includes(diabetes)||!scales[region]) return null;
    var a=age-73,p=sbp-150,t=tc/38.67-6,h=hdl/38.67-1.4,s=smoker==="yes"?1:0,d=diabetes==="yes"?1:0;
    var x=sex==="male" ? .0633767915*a+.4245248910*d-.0173654217*d*a+.3523957899*s-.0247205945*s*a+.0094362177*p-.0004794522*a*p+.0849594156*t+.0073336663*a*t-.3563571842*h+.0091317857*a*h-.09285225 : .0789191229*a+.6009874438*d-.0106909701*d*a+.4921147010*s-.0255496313*s*a+.0101993091*p-.0004404728*a*p+.0604939598*t-.0009121461*a*t-.3040280248*h+.0153779923*a*h-.2287676;
    var baseline=sex==="male"?.75764702:.80821241, scale=scales[region][sex];
    return 100*(1-Math.exp(-Math.exp(scale[0]+scale[1]*(Math.log(-Math.log(baseline))+x))));
  }

  // SCORE2-Diabetes: modelo para DM2; HbA1c en mmol/mol.
  function score2diabetes(input) {
    var age=number(input.age),dx=number(input.diagnosisAge),hba=number(input.hba1c),egfr=number(input.egfr),sbp=number(input.sbp),tc=number(input.tc),hdl=number(input.hdl),sex=input.sex,smoker=input.smoker,region=input.region;
    var scales={low:{male:[-.5699,.7476],female:[-.738,.7019]},moderate:{male:[-.1565,.8009],female:[-.3143,.7701]},high:{male:[.3207,.936],female:[.571,.9369]},veryHigh:{male:[.5836,.8294],female:[.9412,.8329]}};
    if (!Number.isInteger(age)||age<40||age>69||dx===null||dx<0||dx>age||hba===null||hba<=0||egfr===null||egfr<=0||sbp===null||sbp<=0||tc===null||tc<=0||hdl===null||hdl<=0||hdl>=tc||!["male","female"].includes(sex)||!["yes","no"].includes(smoker)||!scales[region]) return null;
    var a=(age-60)/5,p=(sbp-120)/20,t=tc/38.67-6,h=(hdl/38.67-1.3)/.5,s=smoker==="yes"?1:0,d=(dx-50)/5,g=(hba-31)/9.34,e=(Math.log(egfr)-4.5)/.15;
    var x=sex==="male" ? .5368*a+.4774*s+.1322*p+.6457+.1102*t-.1087*h-.0672*a*s-.0268*a*p-.0983*a-.0181*a*t+.0095*a*h-.0998*d+.0955*g-.0591*e+.0058*e*e-.0134*g*a+.0115*e*a : .6624*a+.6139*s+.1421*p+.8096+.1127*t-.1568*h-.1122*a*s-.0167*a*p-.1272*a-.0200*a*t+.0186*a*h-.1180*d+.1173*g-.0640*e+.0062*e*e-.0196*g*a+.0169*e*a;
    var baseline=sex==="male"?.9605:.9776, scale=scales[region][sex];
    return 100*(1-Math.exp(-Math.exp(scale[0]+scale[1]*(Math.log(-Math.log(baseline))+x))));
  }

  function medicationBlocked(data, medication) {
    var name = medication.name;
    if (isYes(data.glecaprevir) && name.indexOf("Atorvastatina") >= 0) return true;
    if (name.indexOf("Rosuvastatina") >= 0) {
      if (isYes(data.renalSevere)) return true;
      var dose = parseFloat(medication.dose);
      if (dose === 40 && ["renalModerate", "renalSevere", "hypothyroidism", "alcoholExcess", "inheritedMuscle", "myopathyHistory"].some(function (key) { return isYes(data[key]); })) return true;
    }
    var rules = (root.LipiMedData && root.LipiMedData.interactionRules) || [];
    var selectedDrugs = data.interactingDrugs || [];
    if (rules.some(function (rule) {
      if (!selectedDrugs.includes(rule.drug) || name.toLowerCase().indexOf(rule.ingredient.toLowerCase()) < 0) return false;
      return rule.severity === "contraindicada" || (rule.maxDose && parseFloat(medication.dose) > rule.maxDose);
    })) return true;
    return false;
  }

  function reachesLdlTarget(assessment, reduction) {
    var estimate = assessment.current * (1 - reduction / 100);
    var tolerance = 1e-10 * Math.max(1, Math.abs(estimate), Math.abs(assessment.target), Math.abs(assessment.effectiveTarget));
    return estimate < assessment.target - tolerance && estimate <= assessment.effectiveTarget + tolerance;
  }

  function availableStrategies(data, assessment, catalog) {
    if (!assessment) return [];
    var statinContraindicated = isYes(data.pregnancy) || isYes(data.breastfeeding) || isYes(data.activeLiverDisease) || isYes(data.statinHypersensitivity) || isYes(data.activeMyopathy);
    var statinCaution = ["statinIntolerance", "myopathyHistory", "olderAge", "renalModerate", "renalSevere", "hypothyroidism", "alcoholExcess", "inheritedMuscle", "priorLiverDisease"].some(function (key) { return isYes(data[key]); });
    var canSimulate = data.currentTreatment === "none";
    return catalog.map(function (strategy) {
      var statinStrategy = strategy.id.indexOf("statin") >= 0;
      var includesEzetimibe = strategy.id.indexOf("ezetimibe") >= 0;
      var includesBempedoic = strategy.id.indexOf("bempedoic") >= 0;
      var blocked = (statinStrategy && statinContraindicated) || (includesEzetimibe && (isYes(data.ezetimibeHypersensitivity) || isYes(data.breastfeeding))) || (includesBempedoic && (isYes(data.bempedoicHypersensitivity) || isYes(data.pregnancy))) || (strategy.id === "pcsk9" && isYes(data.pcsk9Hypersensitivity));
      var warning = [];
      if (blocked) warning.push("Contraindicación declarada: revise la ficha técnica de cada componente.");
      if (statinStrategy && statinCaution && !blocked) warning.push("Precaución: se han señalado factores predisponentes. Revise la estatina, la dosis, la función renal y la necesidad de controles según su ficha técnica.");
      if (statinStrategy && isYes(data.glecaprevir)) warning.push("Atorvastatina contraindicada con glecaprevir/pibrentasvir; revise interacciones de cada alternativa.");
      if (strategy.id.indexOf("bempedoic") >= 0 && isYes(data.gout)) warning.push("Precaución: antecedente de hiperuricemia o gota declarado.");
      if (includesEzetimibe && isYes(data.ezetimibeLiver)) warning.push("Ezetimiba: no se recomienda con insuficiencia hepática moderada o grave.");
      if (includesEzetimibe && isYes(data.pregnancy)) warning.push("Embarazo: ezetimiba en monoterapia requiere valoración estricta según ficha técnica.");
      if (includesBempedoic && isYes(data.breastfeeding)) warning.push("Lactancia: valore individualmente beneficio y riesgo según la ficha técnica.");
      if (strategy.id === "pcsk9" && (isYes(data.pregnancy) || isYes(data.breastfeeding))) warning.push("Embarazo o lactancia: evolocumab requiere valoración individual de necesidad, beneficio y riesgo según ficha técnica.");
      if (strategy.id === "pcsk9" && isYes(data.activeLiverDisease)) warning.push("Enfermedad hepática: revise la función hepática y la ficha técnica de evolocumab.");
      if ((data.interactingDrugs || []).length) warning.push("Medicación concomitante indicada: revise las interacciones por fármaco y dosis antes de seleccionar.");
      if (strategy.warnings) warning = warning.concat(strategy.warnings);
      var eligible = blocked ? [] : strategy.options.filter(function (option) { return !medicationBlocked(data, option); });
      if (!blocked && !eligible.length) { blocked = true; warning.push("No hay posologías disponibles con las contraindicaciones declaradas."); }
      var doseReductions = eligible.map(function (option) { return typeof option.reduction === "number" ? option.reduction : strategy.reduction; });
      var strongest = doseReductions.length ? Math.max.apply(null, doseReductions) : null;
      var expectedRaw = canSimulate && strongest !== null ? assessment.current * (1 - strongest / 100) : null;
      var reaching = canSimulate ? doseReductions.filter(function (reduction) { return reachesLdlTarget(assessment, reduction); }).length : null;
      return Object.assign({}, strategy, {
        blocked: blocked,
        warning: warning,
        simulationReduction: strongest,
        eligibleDoseCount: eligible.length,
        reachingDoseCount: reaching,
        expected: expectedRaw === null ? null : Math.round(expectedRaw),
        reachesTarget: expectedRaw === null ? null : reaching > 0
      });
    });
  }

  function calculateEgfr2021(creatinineMgDl, age, sex) {
    var cr = number(creatinineMgDl);
    var years = number(age);
    if (cr === null || cr <= 0 || years === null || years < 18 || !["male", "female"].includes(sex)) return null;
    var female = sex === "female";
    var k = female ? 0.7 : 0.9;
    var alpha = female ? -0.241 : -0.302;
    var result = 142 * Math.min(cr / k, 1) ** alpha * Math.max(cr / k, 1) ** -1.2 * 0.9938 ** years * (female ? 1.012 : 1);
    return Math.round(result);
  }

  function egfrCategory(egfr) {
    if (egfr >= 90) return "G1";
    if (egfr >= 60) return "G2";
    if (egfr >= 45) return "G3a";
    if (egfr >= 30) return "G3b";
    if (egfr >= 15) return "G4";
    return "G5";
  }

  var api = { targets: targets, classifyRisk: classifyRisk, ldlAssessment: ldlAssessment, availableStrategies: availableStrategies, medicationBlocked: medicationBlocked, reachesLdlTarget: reachesLdlTarget, projectedLdl: projectedLdl, reductionBand: reductionBand, score2: score2, score2op: score2op, score2diabetes: score2diabetes, calculateEgfr2021: calculateEgfr2021, egfrCategory: egfrCategory };
  root.LipiMedClinical = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
