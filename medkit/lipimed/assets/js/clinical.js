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

  function recordedRisk(data) {
    var method = { documented:"Categoría previa documentada", historic:"Clasificación histórica previa al tratamiento", manual:"Clasificación profesional" }[data.riskMethod];
    var reason = String(data.riskJustification || "").trim();
    if (method && targets[data.recordedRisk] && (data.riskMethod === "manual" || reason)) {
      var result = classification(data.recordedRisk, method + (reason ? ": " + reason : " indicada por el profesional") + ".", "Primaria");
      result.source = method + " · requiere verificación clínica";
      return result;
    }
    return {category:null, label:"Requiere valoración", reason:"No consta una categoría fiable. Revise antecedentes o documente una clasificación previa o profesional; no se recalcula SCORE2 con lípidos bajo tratamiento.", prevention:"Primaria", source:"SEC / ESC-EAS 2025", needsScore:false};
  }

  function classifyRiskByRules(data) {
    var egfr = isYes(data.ckdConfirmed) ? number(data.egfr) : null;
    var untreatedLdl = number(data.ldlBaseline);
    var untreatedTc = number(data.totalCholesterolUntreated);
    var sbp = number(data.sbp);
    var duration = number(data.diabetesDuration);
    var majorFactors = number(data.diabetesMajorFactors) || 0;
    var manualScore = data.currentTreatment === "treated" ? null : number(data.manualScore);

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
      if (data.currentTreatment === "treated") return recordedRisk(data);
      if (!isYes(data.diabetesTargetOrganDamage) && (data.diabetesType === "type2" || (number(data.age) !== null && number(data.age) >= 70))) return { category:null, label:"Pendiente de estimación", reason:"Valore el riesgo mediante el modelo apropiado si cumple sus criterios.", prevention:"Primaria", source:"SEC / ESC", needsScore:true };
      return { category: null, label: "Requiere valoración", reason: "La información disponible no permite clasificar con una regla clínica automática. Revise las guías y establezca la categoría de riesgo.", prevention: "Primaria", source: "SEC 2025 / ESC-EAS 2025", needsScore: false };
    }
    if (egfr !== null && egfr >= 30 && egfr < 60) return classification("high", "ERC moderada: TFGe 30–59 mL/min/1,73 m².");
    if ((untreatedLdl !== null && untreatedLdl >= 190) || (untreatedTc !== null && untreatedTc > 310) || (sbp !== null && sbp >= 180)) return classification("high", "Factor de riesgo individual marcadamente elevado sin tratar (cLDL ≥190 mg/dL, colesterol total >310 mg/dL o PA ≥180/110 mmHg).");
    if (data.currentTreatment === "treated") return recordedRisk(data);
    if (isYes(data.ckdConfirmed)) return { category: null, label: "Requiere valoración", reason: "La ERC confirmada con TFGe ≥60 no puede clasificarse con las reglas disponibles; revise albuminuria y criterios clínicos. SCORE2 no está indicado en esta situación.", prevention: "Primaria", source: "SEC 2025 / ESC-EAS 2025", needsScore: false };
    if (manualScore !== null) return classification(scoreCategory(manualScore), "Categoría derivada de " + (data.scoreModel || "SCORE2/SCORE2-OP") + ": " + manualScore.toFixed(1) + "%.");
    return { category: null, label: "Pendiente de SCORE2", reason: "No se identifica una categoría clínica directa. Introduzca un SCORE2/SCORE2-OP ya calculado con una herramienta validada o complete la valoración clínica.", prevention: "Primaria", source: "SEC 2025 / ESC-EAS 2025", needsScore: true };
  }

  function classifyRisk(data) {
    var direct = classifyRiskByRules(data);
    if (data.currentTreatment !== "treated" || !["manual", "documented", "historic"].includes(data.riskMethod)) return direct;
    var professional = recordedRisk(data);
    var ranks = {low:1, moderate:2, high:3, veryHigh:4, extreme:5};
    if (professional.category && (!direct.category || ranks[professional.category] > ranks[direct.category])) {
      if (direct.category) professional.reason += " El criterio clínico directo establece al menos riesgo " + direct.label.toLowerCase() + ".";
      if (direct.prevention === "Secundaria") professional.prevention = "Secundaria";
      return professional;
    }
    return direct;
  }

  function ldlAssessment(data, risk) {
    var current = number(data.ldlCurrent);
    if (!risk || !risk.category || current === null || current <= 0) return null;
    var target = targets[risk.category];
    var baseline = number(data.ldlBaseline);
    if (baseline === null && data.currentTreatment === "none") baseline = current;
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

  function statinIntensity(name, dose) {
    dose = number(dose);
    var doses = { Pravastatina:{10:"EBI",20:"EBI",40:"EMI"}, Simvastatina:{10:"EBI",20:"EMI",40:"EMI"}, Atorvastatina:{10:"EMI",20:"EMI",40:"EAI",80:"EAI"}, Rosuvastatina:{5:"EMI",10:"EMI",20:"EAI",40:"EAI"} };
    return doses[name] && doses[name][dose] || null;
  }

  function responseAssessment(data, assessment) {
    if (!assessment) return "No evaluable sin objetivo individual.";
    if (data.currentTreatment !== "treated") return "Sin tratamiento hipolipemiante actual.";
    if (assessment.achieved) return "Objetivo absoluto y porcentual alcanzados.";
    if (assessment.absoluteGoal && assessment.baselineGoal === null) return "Objetivo absoluto alcanzado; reducción desde el basal no verificable.";
    if (data.adherence === "no") return "Adherencia insuficiente declarada: explore barreras y revise antes de atribuir falta de respuesta al fármaco.";
    if (data.treatmentStable !== "yes") return "Tiempo desde el ajuste insuficiente o desconocido: valore control analítico y contexto clínico.";
    var intensity = statinIntensity(data.currentStatin, data.currentStatinDose);
    var alone = intensity && !isYes(data.currentEzetimibe) && !isYes(data.currentBempedoic) && (!data.currentPcsk9 || data.currentPcsk9 === "none") && !isYes(data.currentInclisiran) && !isYes(data.currentOther);
    if (alone && data.adherence === "yes" && assessment.baselineReduction !== null && assessment.baselineReduction < {EBI:20,EMI:30,EAI:50}[intensity]) return "Reducción inferior a la habitual para la intensidad declarada; revise adherencia, causas secundarias, dosis y analítica. No implica por sí sola fracaso farmacológico.";
    return (assessment.baselineReduction !== null && assessment.baselineReduction > 0 ? "Respuesta parcial y fuera de objetivo. " : "Fuera de objetivo. ") + "Revise adherencia, causas secundarias, interacciones y tolerancia antes de modificar el tratamiento.";
  }

  function initialIndication(data, risk, assessment) {
    if (!risk || !assessment || data.currentTreatment !== "none") return null;
    if (risk.prevention === "Secundaria") return "Prevención secundaria: valore tratamiento según el contexto y la guía; el objetivo no sustituye la indicación individual.";
    var ldl = assessment.current, cat = risk.category;
    if ((cat === "veryHigh" && ldl >= 70) || (cat === "high" && ldl >= 100)) return "La SEC recomienda tratamiento farmacológico si persiste tras optimizar medidas no farmacológicas (clase I, evidencia A).";
    if ((cat === "veryHigh" && ldl >= 55) || (cat === "high" && ldl >= 70) || (cat === "moderate" && ldl >= 100 && ldl < 190) || (cat === "low" && ldl >= 116 && ldl < 190)) return "La SEC propone considerar tratamiento farmacológico si persiste tras optimizar medidas no farmacológicas (clase IIa, evidencia A).";
    return "Fuera de los umbrales de inicio contemplados aquí: individualice la indicación y las medidas no farmacológicas; no se inicia un fármaco solo por no alcanzar el objetivo.";
  }

  function currentRegimen(data) {
    if (data.currentTreatment !== "treated") return [];
    var list = [], pc = {evo140:"Evolocumab 140 mg cada 2 semanas",evo420:"Evolocumab 420 mg cada mes",ali75:"Alirocumab 75 mg cada 2 semanas",ali150:"Alirocumab 150 mg cada 2 semanas",ali300:"Alirocumab 300 mg cada 4 semanas",other:String(data.currentPcsk9Other || "Anticuerpo anti-PCSK9: régimen por confirmar")};
    if (data.currentStatin && data.currentStatin !== "none") list.push(data.currentStatin === "other" ? String(data.currentStatinOther || "Otra estatina") + " " + (number(data.currentStatinOtherDose) === null ? "dosis no indicada" : data.currentStatinOtherDose + " mg por toma") + " · " + String(data.currentStatinOtherFrequency || "frecuencia no indicada") : data.currentStatin + " " + data.currentStatinDose + " mg / 24 h (" + (statinIntensity(data.currentStatin, data.currentStatinDose) || "intensidad no evaluable") + ")");
    if (isYes(data.currentEzetimibe)) list.push("Ezetimiba 10 mg / 24 h");
    if (isYes(data.currentBempedoic)) list.push("Ácido bempedoico 180 mg / 24 h");
    if (pc[data.currentPcsk9]) list.push(pc[data.currentPcsk9]);
    if (isYes(data.currentInclisiran)) list.push("Inclisirán 284 mg: inicio, 3 meses y después cada 6 meses");
    if (isYes(data.currentOther)) list.push(String(data.currentOtherText || "Otro hipolipemiante: posología por confirmar"));
    return list;
  }

  function treatedStrategies(data, assessment, catalog) {
    if (data.currentTreatment !== "treated" || !assessment) return [];
    var plans = [], current = currentRegimen(data), statin = data.currentStatin && data.currentStatin !== "none";
    var onPcsk9 = data.currentPcsk9 && data.currentPcsk9 !== "none";
    var unknown = isYes(data.currentOther) || data.currentStatin === "other" || data.currentPcsk9 === "other";
    var statinBlocked = ["pregnancy","breastfeeding","activeLiverDisease","statinHypersensitivity","activeMyopathy"].some(function(k){return isYes(data[k]);}) || data.statinTolerance === "complete";
    var context = "Compruebe indicación, adherencia, tratamientos previos, interacciones, función renal y hepática, financiación y ficha técnica.";
    function add(id, title, action, options, note, blocked) {
      var reasons = [];
      if (blocked && id === "add-ezetimibe") { if (isYes(data.ezetimibeHypersensitivity)) reasons.push("hipersensibilidad a ezetimiba"); if (isYes(data.breastfeeding)) reasons.push("lactancia"); }
      if (blocked && id === "add-bempedoic") { if (isYes(data.bempedoicHypersensitivity)) reasons.push("hipersensibilidad a ácido bempedoico"); if (isYes(data.pregnancy)) reasons.push("embarazo"); if (data.currentStatin === "Simvastatina" && number(data.currentStatinDose) > 40) reasons.push("simvastatina >40 mg/día"); }
      if (blocked && id === "add-pcsk9") reasons.push("hipersensibilidad al anticuerpo anti-PCSK9");
      if (blocked && id === "add-inclisiran") reasons.push("hipersensibilidad a inclisirán");
      plans.push({id:id,title:title,action:action,options:options,warning:(reasons.length ? ["Contraindicación declarada: " + reasons.join(", ") + "."] : []).concat([note || context]),blocked:!!blocked});
    }
    function option(name,dose,url,operation,extra) { return Object.assign({name:name,dose:dose,url:url,operation:operation},extra || {}); }
    var currentStatinReason = statin && data.currentStatin !== "other" ? medicationBlockReason(data,{name:data.currentStatin,dose:String(data.currentStatinDose)}) : null;
    if (statin && statinBlocked) currentStatinReason = "Se ha declarado una contraindicación o intolerancia completa a estatinas mientras figura una estatina en el tratamiento actual.";
    if (currentStatinReason) {
      add("review-contraindication", "Revisar el tratamiento actual", "Revisar", [option("Tratamiento actual", current.join(" + "), "", "revisar")], currentStatinReason + " Conciliar y valorar el tratamiento antes de proponer intensificación.");
      add("specialist", "Valorar derivación especializada", "Revisar", [option("Tratamiento actual", current.join(" + "), "", "revisar")], "Revise contraindicación, tolerancia y alternativas individualmente.");
      return plans;
    }
    if (assessment.absoluteGoal && assessment.baselineGoal !== false) {
      add("maintain", "Mantener y revisar", "Mantener", [option("Tratamiento actual", current.join(" + "), "", "mantener")], assessment.baselineGoal === null ? "Objetivo absoluto alcanzado; no puede comprobarse la reducción porcentual sin cLDL basal." : "Objetivo alcanzado; individualice el seguimiento y revise tolerancia.");
      return plans;
    }
    if (unknown) {
      add("specialist", "Conciliar tratamiento y valorar derivación", "Revisar", [option("Tratamiento actual", current.join(" + "), "", "mantener")], "Hay un tratamiento no caracterizado: confirme componentes y dosis para evitar duplicidades antes de proponer modificaciones.");
      return plans;
    }
    var statinOptions = catalog.filter(function(s){return ["low-statin","moderate-statin","high-statin"].includes(s.id);}).reduce(function(a,s){return a.concat(s.options);}, []);
    var currentOption = statinOptions.find(function(o){return o.name === data.currentStatin && parseFloat(o.dose) === number(data.currentStatinDose);});
    // Las potencias son medias poblacionales, no una estimación del basal del paciente.
    var currentReduction = currentOption ? currentOption.reduction : data.currentStatin === "Pravastatina" && number(data.currentStatinDose) === 40 ? 29 : null;
    var simpleBackground = !isYes(data.currentBempedoic) && !onPcsk9 && !isYes(data.currentInclisiran);
    function statinProjection(o, operation) {
      var reduction = null;
      if (simpleBackground && typeof o.reduction === "number") {
        if (!statin && operation === "añadir") reduction = o.reduction;
        else if (currentReduction !== null && o.reduction >= currentReduction) reduction = (1 - (1 - o.reduction / 100) / (1 - currentReduction / 100)) * 100;
      }
      var reason = statin && currentReduction !== null && o.reduction < currentReduction ? "Al cambiar a una estatina de menor potencia el cLDL podría aumentar; no se muestra una reducción adicional." : "La reducción adicional no se puede estimar para esta combinación.";
      return Object.assign({},o,{operation:operation,incrementalReduction:reduction,projectionReason:reason});
    }
    var simulationNote = "Simulación hipotética basada en medias: presupone adherencia, estabilidad y respuesta proporcional; la respuesta individual puede diferir. No se aplica de nuevo al cLDL actual el efecto de la dosis previa. ";
    var higherSameStatin = statinOptions.filter(function(o){return o.name === data.currentStatin && parseFloat(o.dose) > number(data.currentStatinDose);});
    if (statin && !statinBlocked && data.maxTolerated === "no") {
      var stronger = higherSameStatin.map(function(o){return statinProjection(o,"incrementar");});
      if (stronger.length) add("increase-statin", "Incrementar la dosis de la estatina", "Incrementar", stronger, "Sustituye la dosis actual, no se añade otra estatina. " + (data.statinTolerance === "partial" ? "Intolerancia parcial: confirme que la nueva dosis sea tolerable. " : "") + context);
    }
    var currentIntensity = statinIntensity(data.currentStatin, data.currentStatinDose);
    var intensityRank = {EBI:1, EMI:2, EAI:3};
    if (statin && !statinBlocked && currentIntensity && higherSameStatin.length && (!data.maxTolerated || data.maxTolerated === "unknown")) {
      add("review-statin-dose", "Valorar si puede aumentarse la dosis actual", "Incrementar", higherSameStatin.map(function(o){return statinProjection(o,"incrementar");}), "No se conoce si la dosis actual es la máxima tolerada. Revise margen de ajuste, interacciones y tolerancia antes de modificarla. ");
    }
    if (statin && !statinBlocked && currentIntensity) {
      var higherIntensityOptions = statinOptions.filter(function(o) {
        var proposedIntensity = statinIntensity(o.name, parseFloat(o.dose));
        return o.name !== data.currentStatin && proposedIntensity && intensityRank[proposedIntensity] > intensityRank[currentIntensity];
      }).map(function(o){return statinProjection(o,"sustituir");});
      if (higherIntensityOptions.length) add("switch-stronger-statin", "Valorar otra estatina de mayor intensidad", "Sustituir", higherIntensityOptions, "Sustituye la estatina actual; no se toman ambas. Revise antes si puede ajustarse la dosis actual y valore tolerancia, contraindicaciones e interacciones. " + context);
    }
    var currentInteraction = statin && ((root.LipiMedData && root.LipiMedData.interactionRules) || []).some(function(rule){return rule.ingredient === data.currentStatin && (data.interactingDrugs || []).includes(rule.drug);});
    if (!statinBlocked && (data.statinTolerance === "partial" || currentInteraction || (!statin && data.statinTolerance !== "unknown"))) {
      var switchOptions = statinOptions.filter(function(o){return o.name !== data.currentStatin && !(higherIntensityOptions || []).some(function(h){return h.name === o.name && h.dose === o.dose;});}).map(function(o){return statinProjection(o,statin ? "sustituir" : "añadir");});
      if (switchOptions.length) add("switch-statin", statin ? "Valorar cambio de estatina" : "Valorar una estatina tolerable", statin ? "Sustituir" : "Añadir", switchOptions, "Revise tratamientos probados y tolerancia. Para un cambio a menor potencia no se muestra reducción adicional. " + context);
    }
    if (!isYes(data.currentEzetimibe)) {
      var ezeBlocked = isYes(data.ezetimibeHypersensitivity) || isYes(data.breastfeeding);
      var canEstimate = statin && data.currentStatin !== "other" && simpleBackground;
      add("add-ezetimibe", "Valorar añadir ezetimiba", "Añadir", [option("Ezetimiba","10 mg por vía oral cada 24 h","https://cima.aemps.es/cima/dochtml/ft/91394/FT_91394.html","añadir",{incrementalReduction:canEstimate ? 23 : null})], (isYes(data.ezetimibeLiver) ? "No recomendada en insuficiencia hepática moderada o grave. " : "") + (isYes(data.pregnancy) ? "Embarazo: consulte la ficha y valore el balance beneficio-riesgo. " : "") + "En combinación con estatina se muestra, cuando procede, una media orientativa de reducción adicional; respuesta individual variable. " + context, ezeBlocked);
    }
    if (!isYes(data.currentBempedoic)) {
      var bempBlocked = isYes(data.bempedoicHypersensitivity) || isYes(data.pregnancy) || (data.currentStatin === "Simvastatina" && number(data.currentStatinDose) > 40);
      var bempNote = "Valore su indicación según riesgo, estatina tolerada y ficha técnica. ";
      if (data.currentStatin === "Simvastatina") bempNote += "Con simvastatina la ficha limita habitualmente a 20 mg/día; 40 mg solo en los supuestos excepcionales descritos. ";
      if (isYes(data.gout)) bempNote += "Precaución por gota o hiperuricemia. ";
      if (isYes(data.breastfeeding)) bempNote += "Lactancia: valore beneficio-riesgo según ficha técnica. ";
      add("add-bempedoic", "Valorar ácido bempedoico", "Añadir", [option("Ácido bempedoico","180 mg por vía oral cada 24 h","https://cima.aemps.es/cima/dochtml/ft/1201425002/FT_1201425002.html","añadir",{incrementalReduction:statin && !onPcsk9 && !isYes(data.currentInclisiran) ? 18 : (!statin && ["partial","complete"].includes(data.statinTolerance) && isYes(data.currentEzetimibe) && !onPcsk9 && !isYes(data.currentInclisiran) ? 23.5 : null)})], bempNote + context, bempBlocked);
    }
    if (!onPcsk9 && !isYes(data.currentInclisiran)) {
      add("add-pcsk9", "Valorar anticuerpo anti-PCSK9", "Añadir", [option("Evolocumab","140 mg subcutáneo cada 2 semanas","https://cima.aemps.es/cima/dochtml/ft/1151016002/FT_1151016002.html","añadir",{incrementalReduction:statin && !isYes(data.currentBempedoic) ? 59 : null}),option("Evolocumab","420 mg subcutáneo una vez al mes","https://cima.aemps.es/cima/dochtml/ft/1151016002/FT_1151016002.html","añadir",{incrementalReduction:statin && !isYes(data.currentBempedoic) ? 59 : null}),option("Alirocumab","75 mg subcutáneo cada 2 semanas","https://cima.aemps.es/cima/dochtml/ft/1151031002/FT_1151031002.html","añadir",{incrementalReduction:statin && !isYes(data.currentBempedoic) ? 47 : null}),option("Alirocumab","150 mg subcutáneo cada 2 semanas","https://cima.aemps.es/cima/dochtml/ft/1151031002/FT_1151031002.html","añadir",{incrementalReduction:statin && !isYes(data.currentBempedoic) ? 63 : null}),option("Alirocumab","300 mg subcutáneo cada 4 semanas","https://cima.aemps.es/cima/dochtml/ft/1151031002/FT_1151031002.html","añadir",{incrementalReduction:statin && !isYes(data.currentBempedoic) ? 55 : null})], (isYes(data.pregnancy) || isYes(data.breastfeeding) ? "Embarazo o lactancia: valore necesidad y riesgo con la ficha técnica. " : "") + "Revise criterios clínicos, autorización y financiación. Las cifras son medias de estudios y varían entre pacientes y pautas. " + context, isYes(data.pcsk9Hypersensitivity));
      add("add-inclisiran", "Valorar inclisirán", "Añadir", [option("Inclisirán","284 mg subcutáneo al inicio, a los 3 meses y después cada 6 meses","https://cima.aemps.es/cima/dochtml/ft/1201494001/FT_1201494001.html","añadir",{incrementalReduction:statin && !isYes(data.currentBempedoic) ? 50 : null})], (isYes(data.pregnancy) ? "Es preferible evitarlo en el embarazo. " : "") + (isYes(data.breastfeeding) ? "Lactancia: valore la interrupción de lactancia o tratamiento según beneficio-riesgo. " : "") + "Confirme indicación, seguridad individual, evidencia de resultados cardiovasculares y financiación. Las cifras son medias de estudios. " + context, isYes(data.inclisiranHypersensitivity));
    }
    add("specialist", "Valorar derivación especializada", "Revisar", [option("Tratamiento actual", current.join(" + "), "", "mantener")], "Especialmente ante intolerancia compleja, sospecha de hipercolesterolemia familiar, interacciones o persistencia fuera de objetivo pese a tratamiento optimizado.");
    plans.forEach(function (plan) {
      if (plan.options.some(function(o){return typeof o.incrementalReduction === "number";})) plan.warning.unshift(simulationNote + "Si la adherencia o el tiempo desde el ajuste son insuficientes, la simulación no permite predecir la respuesta individual.");
      if (["incrementar","sustituir","añadir"].includes(plan.action.toLowerCase()) && (data.adherence !== "yes" || data.treatmentStable !== "yes")) plan.warning.unshift("Antes de intensificar, revise adherencia y tiempo desde el ajuste; individualice el momento en contextos agudos como síndrome coronario agudo.");
      plan.options = plan.options.map(function (item) {
        var blocked = plan.blocked || (item.operation !== "mantener" && medicationBlocked(data,item));
        return Object.assign({},item,{blocked:blocked});
      });
      if (plan.options.some(function(o){return /statina/.test(o.name);}) && ["olderAge","renalModerate","renalSevere","hypothyroidism","alcoholExcess","inheritedMuscle","myopathyHistory","priorLiverDisease"].some(function(key){return isYes(data[key]);})) plan.warning.push("Precaución: factores predisponentes declarados; revise dosis, función renal y tolerancia de la estatina concreta.");
      if (isYes(data.currentBempedoic) && plan.options.some(function(o){return o.name === "Simvastatina";})) plan.warning.push("Con ácido bempedoico la dosis de simvastatina se limita habitualmente a 20 mg al día; 40 mg solo en los supuestos excepcionales de la ficha técnica.");
      if (plan.options.length && plan.options.every(function(o){return o.blocked;})) { plan.blocked = true; if (!plan.warning.some(function(w){return w.indexOf("Contraindicación") === 0;})) plan.warning.push(plan.options.map(function(o){return medicationBlockReason(data,o);}).filter(Boolean).join(" ")); }
    });
    return plans;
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

  function knownConcomitantIds(data) {
    if (data.currentTreatment !== "treated") return [];
    var ids = [];
    if (data.currentStatin && data.currentStatin !== "none") {
      ids.push("estatinas");
      if (data.currentStatin === "Simvastatina") ids.push(number(data.currentStatinDose) > 40 ? "simvaover40" : "simva40");
      if (["Atorvastatina", "Pravastatina", "Rosuvastatina"].includes(data.currentStatin)) ids.push("estatinas-no-simva");
    }
    if (isYes(data.currentEzetimibe)) ids.push("ezetimiba");
    return ids;
  }
  function medicationBlockReason(data, medication) {
    var name = medication.name;
    if (data.specificStatinHypersensitivity && name.indexOf(data.specificStatinHypersensitivity) >= 0) return "Hipersensibilidad declarada a " + data.specificStatinHypersensitivity + ".";
    if (isYes(data.currentBempedoic) && name.indexOf("Simvastatina") >= 0 && parseFloat(medication.dose) > 40) return "Simvastatina >40 mg/día está contraindicada con ácido bempedoico.";
    if (isYes(data.glecaprevir) && name.indexOf("Atorvastatina") >= 0) return "Atorvastatina está contraindicada con glecaprevir/pibrentasvir.";
    if (name.indexOf("Rosuvastatina") >= 0) {
      if (isYes(data.renalSevere)) return "Rosuvastatina contraindicada con aclaramiento de creatinina <30 mL/min.";
      var dose = parseFloat(medication.dose);
      if (dose === 40 && ["renalModerate", "renalSevere", "hypothyroidism", "alcoholExcess", "inheritedMuscle", "myopathyHistory"].some(function (key) { return isYes(data[key]); })) return "Rosuvastatina 40 mg: situación predisponente declarada en la ficha técnica.";
    }
    var rules = (root.LipiMedData && root.LipiMedData.interactionRules) || [];
    var selectedDrugs = (data.interactingDrugs || []).concat(knownConcomitantIds(data));
    var match = rules.find(function (rule) {
      if (!selectedDrugs.includes(rule.drug) || name.toLowerCase().indexOf(rule.ingredient.toLowerCase()) < 0) return false;
      return rule.severity === "contraindicada" || (rule.maxDose && parseFloat(medication.dose) > rule.maxDose);
    });
    if (match) {
      var drug = ((root.LipiMedData && root.LipiMedData.interactionDrugs) || []).find(function(item){return item.id === match.drug;});
      return "Interacción con " + (drug ? drug.label : match.drug) + ": " + match.advice;
    }
    return null;
  }
  function medicationBlocked(data, medication) { return !!medicationBlockReason(data, medication); }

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
      if (blocked) {
        var reasons = [];
        if (statinStrategy && statinContraindicated) [ ["pregnancy","embarazo"], ["breastfeeding","lactancia"], ["activeLiverDisease","hepatopatía activa o transaminasas elevadas"], ["statinHypersensitivity","hipersensibilidad a estatinas"], ["activeMyopathy","miopatía activa"] ].forEach(function(pair){if(isYes(data[pair[0]])) reasons.push(pair[1]);});
        if (includesEzetimibe && isYes(data.ezetimibeHypersensitivity)) reasons.push("hipersensibilidad a ezetimiba");
        if (includesEzetimibe && isYes(data.breastfeeding)) reasons.push("lactancia");
        if (includesBempedoic && isYes(data.bempedoicHypersensitivity)) reasons.push("hipersensibilidad a ácido bempedoico");
        if (includesBempedoic && isYes(data.pregnancy)) reasons.push("embarazo");
        if (strategy.id === "pcsk9" && isYes(data.pcsk9Hypersensitivity)) reasons.push("hipersensibilidad al anticuerpo anti-PCSK9");
        warning.push("Contraindicación o situación para no iniciar declarada: " + reasons.join(", ") + ".");
      }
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
      if (!blocked && !eligible.length) { blocked = true; warning.push("No hay posologías disponibles: " + strategy.options.map(function(option){return medicationBlockReason(data,option);}).filter(Boolean).join(" ")); }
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

  var api = { targets: targets, classifyRisk: classifyRisk, ldlAssessment: ldlAssessment, availableStrategies: availableStrategies, medicationBlocked: medicationBlocked, medicationBlockReason:medicationBlockReason, knownConcomitantIds:knownConcomitantIds, reachesLdlTarget: reachesLdlTarget, projectedLdl: projectedLdl, reductionBand: reductionBand, score2: score2, score2op: score2op, score2diabetes: score2diabetes, calculateEgfr2021: calculateEgfr2021, egfrCategory: egfrCategory, statinIntensity:statinIntensity, responseAssessment:responseAssessment, initialIndication:initialIndication, currentRegimen:currentRegimen, treatedStrategies:treatedStrategies };
  root.LipiMedClinical = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
