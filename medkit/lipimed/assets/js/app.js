(function () {
  "use strict";

  var clinical = window.LipiMedClinical;
  var catalog = window.LipiMedData.strategyCatalog;
  var root = document.getElementById("app-content");
  var stepsList = document.getElementById("steps-list");
  var nextButton = document.getElementById("next-button");
  var backButton = document.getElementById("back-button");
  var stepKicker = document.getElementById("step-kicker");
  var actionMessage = document.getElementById("action-message");
  var compactStepsButton = document.getElementById("step-menu-button");
  var stepsRail = document.getElementById("steps-rail");
  var modal = document.getElementById("modal");
  var steps = [
    { title: "Perfil lipídico", kicker: "01 · PERFIL LIPÍDICO" },
    { title: "Antecedentes", kicker: "02 · CONTEXTO CLÍNICO" },
    { title: "Riesgo CV", kicker: "03 · ESTRATIFICACIÓN" },
    { title: "Objetivo cLDL", kicker: "04 · RESULTADO" },
    { title: "Contraindicaciones", kicker: "05 · SEGURIDAD" },
    { title: "Opciones", kicker: "06 · ORIENTACIÓN" }
  ];
  var state = { step: -1, data: { diabetesType: "", currentTreatment: "unknown", currentPcsk9:"none", scoreRegion: "low", egfrBand:"ge60" }, selectedStrategy: null };
  var openUsageOnLoad = window.location.hash === "#uso";

  function yes(value) { return value === "yes" || value === true || value === "true"; }
  function number(value) { var parsed = Number(value); return value === "" || value === null || typeof value === "undefined" || !Number.isFinite(parsed) ? null : parsed; }
  function escaped(value) { return String(value === undefined || value === null ? "" : value).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function value(name) { return escaped(state.data[name]); }
  function checked(name, option) { return state.data[name] === option ? " checked" : ""; }
  function selected(name, option) { return state.data[name] === option ? " selected" : ""; }
  var riskRanks = {low:1, moderate:2, high:3, veryHigh:4, extreme:5};
  function risk() { return clinical.classifyRisk(state.data); }
  function assessment() { return clinical.ldlAssessment(state.data, risk()); }
  function treatmentSafetyComplete() {
    return state.data.safetyReviewed === true;
  }
  function safetyCheck(name, label) { return '<label class="safety-checkbox"><input type="checkbox" data-field="' + name + '"' + (state.data[name] ? ' checked' : '') + '><span>' + label + '</span></label>'; }
  function infoButton(topic, label) { return '<button class="info-button" type="button" data-action="open-info" data-topic="' + topic + '" aria-label="Información: ' + label + '" title="' + label + '">i</button>'; }
  function title(text, description) { return '<div class="screen-heading"><h1 id="screen-title">' + text + '</h1><p>' + description + '</p></div>'; }
  function selectField(name, label, options, hint, required) {
    return '<label class="field"><span>' + label + (required ? ' <b aria-label="obligatorio">*</b>' : '') + '</span><select data-field="' + name + '"' + (required ? ' required' : '') + '><option value="">Seleccionar…</option>' + options.map(function (item) { return '<option value="' + item[0] + '"' + selected(name, item[0]) + '>' + item[1] + '</option>'; }).join("") + '</select>' + (hint ? '<small class="field-hint">' + hint + '</small>' : "") + '</label>';
  }
  function selectFieldWithInfo(name, label, options, topic) {
    return '<div class="field-with-info">' + selectField(name, label, options) + infoButton(topic, label) + '</div>';
  }
  function numberField(name, label, unit, hint, required) {
    return '<label class="field"><span>' + label + (required ? ' <b aria-label="obligatorio">*</b>' : '') + '</span><span class="input-with-unit"><input data-field="' + name + '" inputmode="decimal" type="number" min="0" step="any" value="' + value(name) + '"' + (required ? ' required' : '') + '><span class="input-unit">' + unit + '</span></span>' + (hint ? '<small class="field-hint">' + hint + '</small>' : "") + '</label>';
  }
  function radio(name, option, heading, detail) {
    return '<label class="choice"><input type="radio" name="' + name + '" data-field="' + name + '" value="' + option + '"' + checked(name, option) + '><span><strong>' + heading + '</strong>' + (detail ? '<small>' + detail + '</small>' : '') + '</span></label>';
  }
  function selectSafety(name, label, detail) {
    return '<label class="switch-row"><span><p>' + label + '</p>' + (detail ? '<small>' + detail + '</small>' : '') + '</span><select data-field="' + name + '" aria-label="' + label + '"><option value=""' + selected(name, "") + '>Sin valorar</option><option value="no"' + selected(name, "no") + '>No</option><option value="yes"' + selected(name, "yes") + '>Sí</option><option value="na"' + selected(name, "na") + '>No aplica</option></select></label>';
  }

  function renderHistory() {
    var diabetes = state.data.diabetesType;
    var hasAscVD = yes(state.data.ascvd);
    return title("Antecedentes cardiovasculares", "Identifique los antecedentes que determinan la categoría de riesgo.") +
      '<section class="card"><h2>Enfermedad cardiovascular aterosclerótica ' + infoButton("ascvd", "Enfermedad cardiovascular aterosclerótica") + '</h2><p class="card-muted">Incluye enfermedad clínica o documentada por imagen de alto riesgo.</p><div class="choice-grid">' + radio("ascvd", "yes", "Sí, existe ECVA", "Prevención secundaria") + radio("ascvd", "no", "No conocida", "Continuar la valoración") + '</div>' +
      (hasAscVD ? '<div class="form-grid" style="margin-top:1rem"><div>' + selectField("polyvascular", "¿Enfermedad polivascular?", [["no", "No"], ["yes", "Sí"]]) + infoButton("polyvascular", "Enfermedad polivascular") + '</div><div>' + selectField("recurrentEventMaxTherapy", "¿Eventos recurrentes con estatina máxima tolerada?", [["no", "No"], ["yes", "Sí"]]) + infoButton("recurrent-events", "Eventos recurrentes con estatina máxima tolerada") + '</div></div>' : "") + '</section>' +
      '<section class="card"><h2>Condiciones que definen riesgo</h2><div class="form-grid">' + selectField("diabetesType", "Diabetes mellitus", [["none", "No"], ["type1", "Tipo 1"], ["type2", "Tipo 2"]]) + selectField("familialHypercholesterolemia", "Hipercolesterolemia familiar", [["no", "No conocida"], ["yes", "Sí / diagnóstico establecido"]]) + selectField("ckdConfirmed", "Enfermedad renal crónica confirmada", [["no", "No conocida"], ["yes", "Sí"]]) + selectField("egfrBand", "Filtrado glomerular estimado", [["ge60", "≥60 mL/min/1,73 m²"], ["less60", "<60 mL/min/1,73 m²"], ["unknown", "Desconocido"]], "Confirme el intervalo. Una TFGe aislada no diagnostica ERC.") + numberField("egfr", "TFGe numérica, si se conoce", "mL/min/1,73 m²", "Necesaria para SCORE2-Diabetes o ERC confirmada.") + '<div class="field"><span>Función renal</span><button class="mini-action" type="button" data-action="open-egfr">⌁ Calcular TFGe (CKD-EPI 2021)</button></div></div>' +
      (diabetes && diabetes !== "none" ? diabetesFields() : "") +
      (yes(state.data.familialHypercholesterolemia) ? '<div class="form-grid" style="margin-top:1rem">' + selectField("fhMajorRiskFactor", "¿Otro factor de riesgo mayor?", [["no", "No declarado"], ["yes", "Sí"]], "Se utiliza solo para la clasificación de riesgo.") + '</div>' : "") + '</section>' +
      '<aside class="clinical-note"><span aria-hidden="true">i</span><p>La ECVA, la ERC, la diabetes y la hipercolesterolemia familiar pueden determinar directamente la categoría de riesgo.</p></aside>';
  }
  function diabetesFields() {
    return '<div class="form-grid" style="margin-top:1rem"><div class="field">' + numberField("age", "Edad", "años", "Necesaria para la regla de diabetes de corta duración.") + '</div>' + numberField("diabetesDuration", "Duración de la diabetes", "años") + '<div>' + selectField("diabetesTargetOrganDamage", "Daño de órgano diana", [["no", "No declarado"], ["yes", "Sí"]]) + infoButton("organ-damage", "Daño de órgano diana en diabetes") + '</div><div>' + numberField("diabetesMajorFactors", "Factores de riesgo mayores", "n.º", "Introduzca 0–3 o más si se han valorado. Un factor marcado también se considera en el criterio de riesgo alto.") + '<button class="mini-action" type="button" data-action="open-major-factors">Calcular factores</button></div><div>' + selectField("diabetesAdditionalRisk", "¿Otros factores de riesgo no incluidos en el recuento?", [["no", "No declarado"], ["yes", "Sí"]]) + infoButton("additional-risk", "Otros factores de riesgo") + '</div>' + (state.data.diabetesType === "type1" ? selectField("earlyOnsetType1", "DM1 de inicio precoz", [["no", "No"], ["yes", "Sí"]]) : "") + '</div>';
  }
  function renderLipids() {
    var treated = state.data.currentTreatment === "treated";
    var doses = {Pravastatina:[10,20,40],Simvastatina:[10,20,40],Atorvastatina:[10,20,40,80],Rosuvastatina:[5,10,20,40]};
    var statin = state.data.currentStatin;
    var regimen = treated ? '<section class="card"><h2>Tratamiento actual</h2><p class="card-muted">Marque los principios activos que recibe; indique cada componente de las combinaciones.</p><div class="form-grid">' + selectField("currentStatin", "Estatina actual", [["none","No recibe estatina"],["Pravastatina","Pravastatina"],["Simvastatina","Simvastatina"],["Atorvastatina","Atorvastatina"],["Rosuvastatina","Rosuvastatina"],["other","Otra estatina"]]) + (doses[statin] ? selectField("currentStatinDose", "Dosis diaria de " + statin, doses[statin].map(function(n) { return [String(n), n + " mg / 24 h · " + clinical.statinIntensity(statin,n)]; }), "Si la pauta no es diaria, seleccione «Otra estatina» y especifique la frecuencia.", true) : statin === "other" ? '<label class="field"><span>Nombre de la estatina <b aria-label="obligatorio">*</b></span><input type="text" data-field="currentStatinOther" value="' + value("currentStatinOther") + '" required></label>' + numberField("currentStatinOtherDose", "Dosis por toma", "mg", "Indique la dosis que recibe en cada toma.", true) + '<label class="field"><span>Frecuencia de administración</span><input type="text" data-field="currentStatinOtherFrequency" value="' + value("currentStatinOtherFrequency") + '" placeholder="Por ejemplo, cada 24 h"></label>' : '') + selectField("currentPcsk9", "Anticuerpo anti-PCSK9", [["none","No recibe"],["evo140","Evolocumab 140 mg cada 2 semanas"],["evo420","Evolocumab 420 mg una vez al mes"],["ali75","Alirocumab 75 mg cada 2 semanas"],["ali150","Alirocumab 150 mg cada 2 semanas"],["ali300","Alirocumab 300 mg cada 4 semanas"],["other","Otro régimen / desconocido"]]) + '</div>' + (state.data.currentPcsk9 === "other" ? '<label class="field"><span>Anticuerpo anti-PCSK9 y posología</span><input type="text" data-field="currentPcsk9Other" value="' + value("currentPcsk9Other") + '"></label>' : '') + safetyCheck("currentEzetimibe", "Ezetimiba 10 mg / 24 h") + safetyCheck("currentBempedoic", "Ácido bempedoico 180 mg / 24 h") + safetyCheck("currentInclisiran", "Inclisirán 284 mg: inicio, 3 meses y después cada 6 meses") + safetyCheck("currentOther", "Otro hipolipemiante o dosis no recogida") + (yes(state.data.currentOther) ? '<label class="field"><span>Especifique tratamiento y posología</span><input type="text" data-field="currentOtherText" value="' + value("currentOtherText") + '"></label>' : '') + '<div class="form-grid" style="margin-top:1rem">' + selectFieldWithInfo("adherence", "¿Adherencia adecuada?", [["yes","Sí"],["no","No"],["unknown","Desconocida"]], "adherence") + selectFieldWithInfo("treatmentStable", "¿Han transcurrido al menos 4–6 semanas desde el inicio o ajuste?", [["yes","Sí"],["no","No"],["unknown","Desconocido"]], "treatment-stable") + selectFieldWithInfo("statinTolerance", "Tolerancia a estatinas", [["none","Sin intolerancia conocida"],["partial","Intolerancia parcial"],["complete","Intolerancia completa"],["unknown","No valorada"]], "statin-tolerance") + (statin && statin !== "none" ? selectFieldWithInfo("maxTolerated", "¿Estatina a dosis máxima tolerada?", [["yes","Sí"],["no","No"],["unknown","No valorada"]], "max-tolerated") : '') + '</div>' + (state.data.maxTolerated === "yes" || ["partial","complete"].includes(state.data.statinTolerance) ? '<label class="field" style="margin-top:1rem"><span>Motivo o tratamientos probados, si se conoce</span><input type="text" data-field="statinLimitReason" value="' + value("statinLimitReason") + '"></label>' : '') + '</section>' : '';
    return title("Perfil lipídico esencial", "Introduzca los valores y el tratamiento actual para orientar la valoración.") +
      '<section class="card"><h2>¿Recibe actualmente tratamiento hipolipemiante?</h2><div class="choice-grid">' + radio("currentTreatment", "none", "No", "Sin tratamiento hipolipemiante actual") + radio("currentTreatment", "treated", "Sí", "Indicar fármacos y posología") + '</div></section>' + regimen +
      '<section class="card">' + (treated ? safetyCheck("baselineUnknown", "Se desconoce el cLDL basal previo al tratamiento") : '') + '<div class="form-grid">' + numberField("ldlCurrent", "cLDL actual", "mg/dL", "Valor medido o informado por el laboratorio.", true) + (treated && yes(state.data.baselineUnknown) ? '<p class="field-hint">No se puede verificar la reducción porcentual desde el basal.</p>' : numberField("ldlBaseline", "cLDL basal sin tratamiento", "mg/dL", treated ? "Opcional. Déjelo vacío si se desconoce." : "Opcional; si no se indica se usa el valor actual sin tratamiento.")) + numberField("totalCholesterolUntreated", "Colesterol total sin tratamiento", "mg/dL", "Opcional. Solo se usa si puede definir riesgo alto.") + numberField("sbp", "Presión arterial sistólica", "mmHg", "Solo se usa si puede definir riesgo alto.") + '</div></section>' +
      '<aside class="clinical-note"><span aria-hidden="true">i</span><p>Si el paciente recibe tratamiento hipolipemiante, no se empleará este valor para recalcular SCORE2. La guía desaconseja reclasificar el riesgo con lípidos posteriores al tratamiento.</p></aside>';
  }
  function renderRisk() {
    var result = risk();
    var content = title("Estratificación cardiovascular", "Valore el riesgo a 10 años y los antecedentes que determinan la categoría cardiovascular.");
    var treated = state.data.currentTreatment === "treated";
    var hasEstimate = !treated && number(state.data.manualScore) !== null && state.data.scoreModel;
    var opWithDiabetes = state.data.scoreModel === "SCORE2-OP" && ["type1", "type2"].includes(state.data.diabetesType);
    if (result.category || hasEstimate) content += '<div id="score-result">' + (result.category ? riskResultCard(result) : '') + (hasEstimate ? '<div class="clinical-note"><span aria-hidden="true">i</span><p>' + escaped(state.data.scoreModel) + ': <strong>' + number(state.data.manualScore).toFixed(1) + '%</strong> de riesgo cardiovascular a 10 años.' + (opWithDiabetes ? ' En diabetes esta estimación es complementaria: la clasificación clínica y las guías específicas prevalecen.' : '') + '</p></div>' : '') + '</div>';
    var diabetic = ["type1", "type2"].includes(state.data.diabetesType);
    var mayEstimate = diabetic && state.data.ascvd === "no" && state.data.ckdConfirmed === "no" && state.data.familialHypercholesterolemia === "no" && state.data.diabetesTargetOrganDamage === "no" && (number(state.data.diabetesMajorFactors) || 0) < 3;
    if (treated && state.quickRiskReviewed) {
      var quickSummary = [];
      if (number(state.data.age) !== null) quickSummary.push("Edad: " + state.data.age + " años");
      if (state.data.quickSex) quickSummary.push("Sexo: " + (state.data.quickSex === "female" ? "mujer" : "hombre"));
      if (state.data.quickSmoker) quickSummary.push("Tabaquismo: " + (state.data.quickSmoker === "yes" ? "sí" : "no"));
      if (number(state.data.sbp) !== null) quickSummary.push("PAS: " + state.data.sbp + " mmHg");
      if (quickSummary.length) content += '<section class="card"><h2>Datos de la revisión rápida</h2><p>' + quickSummary.map(escaped).join(' · ') + '</p><p class="field-hint">La edad, el sexo y el tabaquismo por sí solos no determinan aquí una categoría ni un porcentaje.</p><button class="mini-action" data-action="open-quick-risk" type="button">Editar datos</button></section>';
      if (state.data.ascvd === "yes" && (!state.data.polyvascular || !state.data.recurrentEventMaxTherapy)) content += '<aside class="clinical-note warning-note"><span aria-hidden="true">!</span><p>Revise en antecedentes si existe enfermedad polivascular o eventos recurrentes con estatina máxima tolerada.</p><button class="mini-action" data-action="back-history" type="button">Revisar antecedentes</button></aside>';
    }
    var directRisk = treated ? clinical.classifyRisk(Object.assign({}, state.data, {riskMethod:"", recordedRisk:""})) : null;
    if (treated && (state.quickRiskReviewed || !directRisk.category)) {
      var riskOptions = [["unknown","No la conozco"],["low","Bajo"],["moderate","Moderado"],["high","Alto"],["veryHigh","Muy alto"],["extreme","Extremo"]];
      var riskChoice = '<label class="field"><span>Categoría de riesgo</span><select data-field="recordedRisk"><option value="">Seleccionar…</option>' + riskOptions.map(function(item) { var belowMinimum = directRisk.category && (!riskRanks[item[0]] || riskRanks[item[0]] < riskRanks[directRisk.category]); return '<option value="' + item[0] + '"' + selected("recordedRisk",item[0]) + (belowMinimum ? ' disabled' : '') + '>' + item[1] + '</option>'; }).join("") + '</select></label>';
      var retainedHigherRisk = directRisk.category && riskRanks[state.data.recordedRisk] > riskRanks[directRisk.category] && state.data.riskMethod !== "clinical";
      var recommendationText = directRisk.category ? 'La revisión recomienda al menos <strong>riesgo ' + escaped(directRisk.label.toLowerCase()) + '</strong> por criterios clínicos. ' + (retainedHigherRisk ? 'Se conserva la categoría superior indicada por el profesional.' : 'La selección se ha actualizado; puede indicar una categoría superior si corresponde.') : 'Los datos no permiten recomendar una categoría. Si conoce la categoría del paciente, puede seleccionarla.';
      content += '<section class="card"><h2>Riesgo cardiovascular</h2><p class="card-muted">' + recommendationText + '</p><button class="mini-action" data-action="open-quick-risk" type="button">Revisión rápida del riesgo</button><div class="form-grid" style="margin-top:1rem">' + riskChoice + '</div><p class="field-hint">La revisión rápida aplica solo criterios clínicos reconocidos; no estima un porcentaje. No se calcula SCORE2 con los lípidos actuales bajo tratamiento.</p></section>';
    }
    if (!treated && (result.needsScore || state.data.scoreModel || state.calculatorOpen || mayEstimate)) {
      var isDiabetes = state.data.diabetesType === "type2";
      var scoreAge = number(state.data.scoreAge);
      var modelName = scoreAge !== null && scoreAge >= 70 ? "SCORE2-OP" : isDiabetes ? "SCORE2-Diabetes" : state.data.diabetesType === "type1" ? "SCORE2 no indicado" : "SCORE2";
      var extraFields = isDiabetes ? '<div id="score-diabetes-fields" class="form-grid field-wide"' + (scoreAge !== null && scoreAge >= 70 ? ' hidden' : '') + '>' + numberField("scoreDiagnosisAge", "Edad al diagnóstico de diabetes", "años") + numberField("scoreHba1c", "HbA1c", "mmol/mol") + numberField("scoreEgfr", "TFGe numérica", "mL/min/1,73 m²") + '</div>' : "";
      content += '<section class="card"><h2 id="score-title">Calculadora ' + modelName + '</h2><p class="card-muted">Use valores de colesterol previos al tratamiento hipolipemiante.</p><div class="form-grid">' + numberField("scoreAge", "Edad", "años") + selectField("scoreSex", "Sexo", [["female", "Mujer"], ["male", "Hombre"]]) + selectField("scoreSmoker", "Tabaquismo actual", [["no", "No"], ["yes", "Sí"]]) + numberField("scoreSbp", "Presión arterial sistólica", "mmHg") + numberField("scoreTc", "Colesterol total sin tratar", "mg/dL") + numberField("scoreHdl", "cHDL sin tratar", "mg/dL") + '<div>' + selectField("scoreRegion", "País / región cardiovascular", [["low", "Baja · España"], ["moderate", "Moderada"], ["high", "Alta"], ["veryHigh", "Muy alta"]]) + infoButton("regions", "Países por región de riesgo") + '</div>' + extraFields + '</div><button class="button button-primary score-submit" type="button" data-action="calculate-score">Calcular / recalcular</button><p id="score-error" class="strategy-warning" role="status"></p></section>';
    } else if (!result.category && !treated) {
      content += '<section class="card"><h2>Clasificación no automatizable</h2><p>' + result.reason + '</p><button class="mini-action" type="button" data-action="back-history">Revisar antecedentes</button></section>';
    }
    content += '<div class="info-link">' + infoButton("risk-references", "Referencias y criterios de aplicación") + '<span>Referencias y criterios de aplicación</span></div>';
    return content;
  }
  function riskResultCard(result) {
    var cls = result.label;
    return '<section class="result-hero"><div><p>' + escaped(result.prevention) + ' · Clasificación clínica</p><h1>Riesgo ' + escaped(cls.toLowerCase()) + '</h1><p>' + escaped(result.reason) + '</p></div><div class="risk-badge risk-' + result.category + '" role="img" aria-label="Riesgo ' + escaped(result.label) + '"></div></section><section class="card"><h2>Fundamento</h2><p>' + escaped(result.reason) + '</p><p class="field-hint">Fuente: ' + escaped(result.source) + '.</p></section>';
  }
  function ldlRuler(ldl) {
    var upper = Math.max(130, Math.ceil(ldl.current / 10) * 10, Math.ceil(ldl.target / 10) * 10);
    var limits = [40, 55, 70, 100, 116, upper];
    var labels = ["Extremo", "Muy alto", "Alto", "Moderado", "Bajo"];
    var previous = 0;
    var segments = limits.map(function (limit) {
      var width = (limit - previous) / upper * 100;
      previous = limit;
      return '<span class="ldl-band' + (limit === ldl.target ? ' ldl-band-selected' : '') + '" style="width:' + width + '%"></span>';
    }).join("");
    var goal = ldl.effectiveTarget;
    var goalPosition = ldl.target / upper * 100;
    var currentPosition = ldl.current / upper * 100;
    var extra = goal < ldl.target;
    var markerPosition = function (position) { return 'left:clamp(4px, ' + position + '%, calc(100% - 4px))'; };
    var labelPosition = function (position) { return 'left:clamp(4.5rem, ' + position + '%, calc(100% - 4.5rem))'; };
    var legend = labels.map(function (label, index) {
      var selected = limits[index] === ldl.target;
      return '<span class="ldl-goal-item ldl-goal-' + index + (selected ? ' is-patient-goal' : '') + '"><i aria-hidden="true"></i>' + label + ' &lt;' + limits[index] + (selected ? ' <strong>· Objetivo del paciente</strong>' : '') + '</span>';
    }).join("");
    return '<section class="card"><h2>Lectura visual</h2><p class="card-muted">Objetivos de cLDL por categoría de riesgo cardiovascular (SEC / ESC-EAS).</p><div class="ldl-ruler" role="img" aria-label="cLDL actual ' + ldl.current + ' mg/dL; objetivo absoluto inferior a ' + ldl.target + ' mg/dL' + (extra ? '; umbral adicional hasta ' + goal.toFixed(1) + ' mg/dL' : '') + '"><div class="ldl-ruler-label-row"><span class="ldl-ruler-label ldl-label-goal" style="' + labelPosition(goalPosition) + '">Objetivo &lt;' + ldl.target + '</span></div><div class="ldl-bands">' + segments + '<span class="ldl-marker ldl-marker-goal" style="' + markerPosition(goalPosition) + '"></span>' + (extra ? '<span class="ldl-marker ldl-marker-effective" style="' + markerPosition(goal / upper * 100) + '"></span>' : '') + '<span class="ldl-marker ldl-marker-current" style="' + markerPosition(currentPosition) + '"></span></div><div class="ldl-ruler-label-row"><span class="ldl-ruler-label ldl-label-current" style="' + labelPosition(currentPosition) + '">Actual ' + ldl.current.toFixed(1) + '</span></div><div class="ldl-axis"><span>0</span><span>' + upper + ' mg/dL</span></div></div><div class="ldl-marker-legend"><span><i class="marker-key marker-goal"></i> Objetivo ' + escaped(ldl.targetText) + '</span>' + (extra ? '<span><i class="marker-key marker-effective"></i> Umbral efectivo ≤' + goal.toFixed(1) + ' mg/dL</span>' : '') + '<span><i class="marker-key marker-current"></i> Actual ' + ldl.current.toFixed(1) + ' mg/dL</span></div><div class="ldl-goal-legend">' + legend + '</div><p class="field-hint">Los valores son objetivos según la categoría de riesgo, no intervalos diagnósticos. El umbral efectivo también considera la reducción desde el basal cuando se conoce.</p>' + (ldl.current === ldl.target ? '<aside class="clinical-note warning-note"><span aria-hidden="true">!</span><p>El objetivo es estrictamente inferior al umbral; el valor actual coincide con él.</p></aside>' : '') + (ldl.baselineRequirement !== null && ldl.baselineReduction === null ? '<aside class="clinical-note warning-note"><span aria-hidden="true">!</span><p>No se puede confirmar la reducción ≥' + ldl.baselineRequirement + '% porque el cLDL basal sin tratamiento es desconocido.</p></aside>' : '') + '</section>';
  }
  function renderTarget() {
    var result = risk();
    var ldl = assessment();
    if (!result.category || !ldl) return title("Objetivo de cLDL", "Falta información para mostrar un objetivo fiable.") + '<section class="empty-state"><strong>Complete la clasificación de riesgo y el cLDL actual.</strong><p>El objetivo y las reducciones solo se presentan cuando ambos datos están disponibles.</p><button class="mini-action" data-action="go-risk" type="button">Ir a riesgo cardiovascular</button></section>';
    var statusClass = clinical.reductionBand(ldl.additionalReduction);
    var baselineText = ldl.baselineReduction === null ? "Basal desconocido" : Math.round(ldl.baselineReduction) + "% desde basal";
    var baselineRequirement = ldl.baselineRequirement === null ? "No aplicable" : "≥" + ldl.baselineRequirement + "% desde basal";
    return title("Objetivo individual de cLDL", "El objetivo absoluto y, cuando corresponde, la reducción respecto al basal se muestran por separado.") +
      '<section class="card lipid-comparison"><div class="lipid-circle ' + (ldl.achieved ? "risk-low" : ldl.absoluteGoal && ldl.baselineGoal === null ? "risk-moderate" : "risk-high") + '"><span>cLDL actual</span><strong>' + ldl.current.toFixed(0) + '</strong><small>mg/dL</small></div><span class="lipid-arrow" aria-hidden="true">→</span><div class="lipid-circle risk-low"><span>Objetivo</span><strong>&lt;' + ldl.target + '</strong><small>mg/dL</small></div><div class="lipid-status"><strong>' + (ldl.achieved ? "En objetivo" : ldl.absoluteGoal && ldl.baselineGoal === null ? "Requisito basal no verificable" : "Fuera de objetivo") + '</strong><p>' + (ldl.effectiveTarget < ldl.target ? 'Umbral adicional por reducción basal: ≤' + ldl.effectiveTarget.toFixed(1) + ' mg/dL.' : 'Objetivo según riesgo ' + result.label.toLowerCase() + '.') + '</p></div></section>' +
      '<section class="summary-grid"><article class="stat-card"><span class="stat-label">cLDL actual</span><strong>' + ldl.current.toFixed(0) + '</strong><small>mg/dL</small></article><article class="stat-card ' + statusClass + '"><span class="stat-label">Reducción adicional</span><strong>≈' + ldl.additionalReduction.toFixed(1) + '%</strong><small>' + Math.round(ldl.absoluteReduction) + ' mg/dL hasta el umbral</small></article><article class="stat-card"><span class="stat-label">Desde cLDL basal</span><strong>' + baselineText + '</strong><small>Requisito: ' + baselineRequirement + '</small></article></section>' +
      ldlRuler(ldl);
  }
  function renderSafety() {
    var hasContraindication = ["pregnancy","breastfeeding","activeLiverDisease","statinHypersensitivity","activeMyopathy","glecaprevir","ezetimibeHypersensitivity","bempedoicHypersensitivity","pcsk9Hypersensitivity","inclisiranHypersensitivity"].some(function(k){return yes(state.data[k]);}) || (!!state.data.specificStatinHypersensitivity && state.data.specificStatinHypersensitivity !== "none");
    return title("Tratamiento y contraindicaciones", "Marque las situaciones presentes y revise las fichas técnicas de los tratamientos considerados.") +
      '<section class="card"><h2>Estatinas · contraindicaciones y precauciones</h2><h3>Contraindicaciones y situaciones para no iniciar</h3><p class="field-hint">La ficha técnica depende del principio activo. La miopatía activa requiere valoración antes de iniciar o reanudar una estatina.</p>' + safetyCheck("pregnancy", "Embarazo") + safetyCheck("breastfeeding", "Lactancia") + '<div class="safety-info-row">' + safetyCheck("activeLiverDisease", "Hepatopatía activa o elevaciones persistentes inexplicadas de transaminasas >3× LSN") + infoButton("liver", "Hepatopatía y transaminasas") + '</div>' + safetyCheck("statinHypersensitivity", "Hipersensibilidad conocida a las estatinas") + safetyCheck("activeMyopathy", "Miopatía activa o rabdomiólisis en curso") + safetyCheck("glecaprevir", "Glecaprevir/pibrentasvir: contraindicación de atorvastatina") + '<h3>Precauciones y factores predisponentes</h3><p class="field-hint">Requieren valoración individual. Algunas situaciones contraindican dosis concretas de rosuvastatina.</p>' + safetyCheck("olderAge", "Edad avanzada (por ejemplo, ≥65 años)") + safetyCheck("renalModerate", "Insuficiencia renal: aclaramiento de creatinina <60 mL/min") + safetyCheck("renalSevere", "Insuficiencia renal grave: aclaramiento de creatinina <30 mL/min") + safetyCheck("hypothyroidism", "Hipotiroidismo") + safetyCheck("alcoholExcess", "Consumo excesivo de alcohol o alcoholismo") + safetyCheck("inheritedMuscle", "Antecedentes personales o familiares de enfermedad muscular hereditaria") + safetyCheck("priorLiverDisease", "Antecedentes de enfermedad hepática") + safetyCheck("statinIntolerance", "Intolerancia previa a estatinas") + safetyCheck("myopathyHistory", "Toxicidad muscular previa con estatina o fibrato") + '</section>' +
      '<section class="card"><h2>Hipersensibilidad específica</h2><p class="field-hint">Si la reacción corresponde a una estatina concreta, selecciónela sin marcar necesariamente hipersensibilidad a toda la clase.</p>' + selectField("specificStatinHypersensitivity", "Estatina implicada", [["none","Ninguna conocida"],["Pravastatina","Pravastatina"],["Simvastatina","Simvastatina"],["Atorvastatina","Atorvastatina"],["Rosuvastatina","Rosuvastatina"]]) + '</section>' +
      '<section class="card"><h2>Otros hipolipemiantes</h2><h3>Contraindicaciones relevantes</h3>' + safetyCheck("ezetimibeHypersensitivity", "Hipersensibilidad a ezetimiba") + safetyCheck("bempedoicHypersensitivity", "Hipersensibilidad a ácido bempedoico") + safetyCheck("pcsk9Hypersensitivity", "Hipersensibilidad al anticuerpo anti-PCSK9") + safetyCheck("inclisiranHypersensitivity", "Hipersensibilidad a inclisirán") + '<h3>Precauciones</h3>' + safetyCheck("gout", "Hiperuricemia o gota (ácido bempedoico)") + safetyCheck("ezetimibeLiver", "Insuficiencia hepática moderada o grave (ezetimiba)") + '</section>' +
      '<section class="card">' + (hasContraindication ? '<p>Se han indicado contraindicaciones; las alternativas afectadas se restringirán según la información disponible.</p>' + safetyCheck("safetyReviewed", "He revisado también las demás condiciones y la medicación concomitante") : safetyCheck("safetyReviewed", "No presenta contraindicaciones") + '<p class="field-hint">Confirme tras revisar las condiciones relevantes.</p>') + '</section>';
  }
  function graph(item, ldl) {
    var required = ldl.effectiveTarget <= ldl.current ? Math.min(100, Math.max(0, ldl.additionalReduction)) : null;
    var marker = required === null ? '' : '<span class="bar-target" style="left:clamp(2px, ' + required + '%, calc(100% - 2px))" aria-hidden="true"></span>';
    var goalText = ldl.effectiveTarget < ldl.target ? '≤' + ldl.effectiveTarget.toFixed(1) : '&lt;' + ldl.target;
    var labelPosition = function (position) { return 'left:clamp(5.5rem, ' + position + '%, calc(100% - 5.5rem))'; };
    var axis = '<div class="bar-axis"><span>Actual <strong>' + ldl.current.toFixed(1) + '</strong></span><span><strong>0</strong> mg/dL</span></div>';
    var goalLabel = '<div class="bar-label-row">' + (required === null ? '<span class="bar-offscale">Objetivo ' + goalText + ' · fuera de escala</span>' : '<span class="bar-value-label bar-goal-label" style="' + labelPosition(required) + '"><i></i> Objetivo ' + goalText + '</span>') + '</div>';
    var goalExplanation = ldl.effectiveTarget < ldl.target ? ' Objetivo absoluto &lt;' + ldl.target + ' mg/dL; la marca señala el umbral más estricto por reducción basal.' : '';
    var chartLabel = 'cLDL actual ' + ldl.current + ' mg/dL, objetivo ' + ldl.targetText + (ldl.effectiveTarget < ldl.target ? ', umbral efectivo ' + ldl.effectiveTarget.toFixed(1) + ' mg/dL' : '');
    var incremental = typeof item.incrementalReduction === "number";
    if (item.blocked || (state.data.currentTreatment !== "none" && !incremental)) return '<div class="dose-chart">' + axis + goalLabel + '<div class="bar-track" role="img" aria-label="' + escaped(chartLabel) + '">' + marker + '</div><p class="bar-caption">' + (item.blocked ? 'Opción no disponible por las contraindicaciones declaradas.' : escaped(item.projectionReason || 'La reducción adicional con el tratamiento actual no es estimable con precisión.')) + goalExplanation + '</p></div>';
    var reduction = incremental ? item.incrementalReduction : item.reduction;
    var predicted = ldl.current * (1 - reduction / 100);
    var reaches = clinical.reachesLdlTarget(ldl, reduction);
    var position = Math.max(0, Math.min(100, reduction));
    return '<div class="dose-chart">' + axis + goalLabel + '<div class="bar-track" role="img" aria-label="' + escaped(chartLabel + ', cLDL estimado ' + predicted.toFixed(1) + ' mg/dL') + '"><div class="bar-fill ' + (reaches ? 'bar-success' : 'bar-fail') + '" style="width:' + position + '%"></div>' + marker + '<span class="bar-estimate" style="left:clamp(2px, ' + position + '%, calc(100% - 2px))" aria-hidden="true"></span></div><div class="bar-label-row"><span class="bar-value-label bar-estimate-label" style="' + labelPosition(position) + '"><i></i> LDL estimado ≈' + predicted.toFixed(1) + '</span></div><p class="bar-caption">≈' + (Math.round(reduction * 10) / 10) + '% de reducción ' + (incremental ? 'adicional' : '') + ' · ' + (reaches ? 'alcanza el umbral estimado' : 'no alcanza el umbral estimado') + (ldl.baselineRequirement !== null && ldl.baseline === null ? '; reducción basal no verificable' : '') + goalExplanation + '</p></div>';
  }
  function strategyTier(item) {
    if (["low-statin", "moderate-statin", "high-statin"].includes(item.id)) return 0;
    if (item.id === "ezetimibe") return 1;
    if (["low-statin-ezetimibe", "moderate-statin-ezetimibe", "high-statin-ezetimibe"].includes(item.id)) return 2;
    return 3;
  }
  function renderOptions() {
    var ldl = assessment();
    if (!ldl) return title("Estrategias terapéuticas", "Se requiere un objetivo de cLDL para comparar las opciones.") + '<section class="empty-state"><strong>Complete antes el perfil lipídico y el riesgo cardiovascular.</strong></section>';
    if (state.data.currentTreatment === "treated") return renderTreatedOptions(ldl);
    var safetyReady = treatmentSafetyComplete();
    var strategies = clinical.availableStrategies(state.data, ldl, catalog).sort(function(a,b){return strategyTier(a) - strategyTier(b) || a.reduction - b.reduction;});
    if (state.selectedStrategy && !strategies.some(function (item) { return item.id === state.selectedStrategy; })) { state.selectedStrategy = null; state.selectedDose = null; }
    var content = title("Estrategias para discutir", "Las reducciones son estimaciones medias según el fármaco y la dosis. No son una prescripción ni predicen la respuesta individual.") + '<aside class="clinical-note"><span aria-hidden="true">i</span><p>' + escaped(clinical.initialIndication(state.data, risk(), ldl)) + '</p></aside>';
    content += '<section class="card"><div class="form-grid"><div><h2>Necesidad calculada</h2><p class="strategy-metric">' + Math.round(ldl.additionalReduction) + '%</p><p class="card-muted">Reducción adicional hasta el objetivo <strong>' + ldl.targetText + '</strong>.</p></div><div><h2>Situación de partida</h2><p class="card-muted">' + (state.data.currentTreatment === "none" ? "Sin tratamiento declarado: se puede mostrar una proyección orientativa sobre el cLDL actual." : "Con tratamiento declarado: no se recalcula una reducción adicional sin caracterizar régimen, dosis, adherencia y respuesta.") + '</p></div></div></section>';
    var lastTier = -1, tierTitles = ["Estatinas", "Ezetimiba", "Combinaciones con estatinas", "Otras alternativas"];
    content += '<section class="strategy-list">' + strategies.map(function (item) {
      var tier = strategyTier(item); var heading = tier !== lastTier ? '<h2 class="strategy-tier">' + tierTitles[tier] + '</h2>' : ''; lastTier = tier;
      var selectedClass = state.selectedStrategy === item.id ? " is-selected" : "";
      var disabled = item.blocked || !safetyReady ? " disabled" : "";
      var reaches = item.blocked ? "Grupo bloqueado" : item.reachesTarget === null ? "La reducción adicional no es estimable con el tratamiento actual." : item.reachesTarget ? item.reachingDoseCount + ' de ' + item.eligibleDoseCount + ' posologías no bloqueadas alcanzan el umbral estimado.' : 'Ninguna de las ' + item.eligibleDoseCount + ' posologías no bloqueadas alcanza el umbral estimado.';
      var reductionText = item.simulationReduction === null ? "No disponible" : '≈' + item.simulationReduction + '%';
      return heading + '<article class="bar-row' + selectedClass + '"><div class="bar-header"><strong>' + item.title + '</strong><span>' + reductionText + '</span></div><p class="strategy-meta">Mayor reducción media inicial entre las posologías no bloqueadas.</p>' + graph({ reduction:item.simulationReduction, blocked:item.blocked }, ldl) + '<p class="strategy-meta">' + reaches + '</p>' + (item.warning.length ? '<aside class="clinical-note warning-note strategy-alert" role="note"><span aria-hidden="true">!</span><p><strong>Precaución.</strong> ' + item.warning.join(" ") + '</p></aside>' : "") + '<button class="button button-secondary" type="button" data-action="select-strategy" data-id="' + item.id + '"' + disabled + '>' + (item.blocked ? "Contraindicada" : !safetyReady ? "Revisar seguridad" : "Ver posologías →") + '</button></article>';
    }).join("") + '</section>';
    if (!strategies.length) content += '<section class="card"><p>No se muestran opciones con los datos de seguridad indicados. Revise las contraindicaciones y valore alternativas individualmente.</p></section>';
    if (!safetyReady) content += '<aside class="clinical-note warning-note" style="margin-top:1rem"><span aria-hidden="true">!</span><p>La información de seguridad está incompleta. Complete el paso anterior antes de habilitar una alternativa con posología.</p></aside>';
    if (state.selectedStrategy) { var selectedItem = strategies.filter(function (item) { return item.id === state.selectedStrategy; })[0]; if (Number.isInteger(state.selectedDose) && selectedItem && selectedItem.options[state.selectedDose]) return title("Resumen clínico", "Revise los datos y la alternativa seleccionada.") + '<button class="mini-action" data-action="back-doses" type="button">← Cambiar posología</button>' + renderClinicalSummary(selectedItem, ldl, selectedItem.options[state.selectedDose]); return title("Posologías", "Revise la ficha técnica y las circunstancias individuales antes de prescribir.") + '<button class="mini-action" data-action="back-strategies" type="button">← Volver a estrategias</button>' + strategyDetail(selectedItem, ldl); }
    return content;
  }
  function renderTreatedOptions(ldl) {
    var plans = clinical.treatedStrategies(state.data, ldl, catalog);
    var item = plans.find(function(plan){return plan.id === state.selectedStrategy;});
    if (state.selectedStrategy && !item) { state.selectedStrategy = null; state.selectedDose = null; }
    var current = clinical.currentRegimen(state.data);
    var reminders = [];
    if (state.data.adherence !== "yes") reminders.push("Revise la adherencia y las posibles barreras antes de interpretar la respuesta.");
    if (state.data.treatmentStable !== "yes") reminders.push("Revise el tiempo desde el último ajuste y la analítica: el control habitual es a las 4–6 semanas; en un síndrome coronario agudo puede individualizarse la intensificación precoz.");
    var reminderBlock = reminders.length ? '<aside class="clinical-note warning-note"><span aria-hidden="true">!</span><p><strong>Recordatorios</strong><br>' + reminders.map(escaped).join("<br>") + '</p></aside>' : "";
    var initial = '<aside class="clinical-note warning-note"><span aria-hidden="true">!</span><p>Las estrategias para pacientes ya tratados están pendientes de validación clínica independiente. Revise las guías, el tratamiento completo y las fichas antes de decidir.</p></aside><section class="card"><h2>Tratamiento actual</h2><p>' + current.map(escaped).join(' · ') + '</p><p><strong>Respuesta:</strong> ' + escaped(clinical.responseAssessment(state.data, ldl)) + '</p><p class="field-hint">La respuesta y la seguridad se deben revisar individualmente. No se repite el efecto de un tratamiento ya activo.</p></section>' + reminderBlock;
    if (item && Number.isInteger(state.selectedDose) && item.options[state.selectedDose] && !item.options[state.selectedDose].blocked && !item.blocked) {
      var chosen = item.options[state.selectedDose];
      var finalRegimen = current.slice();
      if (chosen.operation === "revisar") finalRegimen = ["Pendiente de conciliación y valoración clínica"];
      if (["incrementar","sustituir"].includes(chosen.operation)) finalRegimen = finalRegimen.filter(function(line){return line.indexOf(state.data.currentStatin + " ") !== 0;});
      if (!["mantener", "revisar"].includes(chosen.operation)) finalRegimen.push(chosen.name + " · " + chosen.dose);
      var expected = typeof chosen.incrementalReduction === "number" ? (ldl.current * (1 - chosen.incrementalReduction / 100)).toFixed(1) + " mg/dL (simulación orientativa)" : "No cuantificable con precisión";
      var expectedTotal = typeof chosen.incrementalReduction === "number" && ldl.baseline !== null ? ((1 - ldl.current * (1 - chosen.incrementalReduction / 100) / ldl.baseline) * 100).toFixed(1) + "% (estimación desde el basal)" : "No cuantificable";
      var text = "LipiMed · resumen para revisión profesional\nRiesgo: " + risk().label + ". " + risk().reason + "\ncLDL basal: " + (ldl.baseline === null ? "desconocido" : ldl.baseline + " mg/dL") + "; actual: " + ldl.current + " mg/dL; objetivo: " + ldl.targetText + ".\nReducción desde basal: " + (ldl.baselineReduction === null ? "no verificable" : ldl.baselineReduction.toFixed(1) + "%") + "; reducción adicional: " + ldl.additionalReduction.toFixed(1) + "%.\nObjetivo absoluto: " + (ldl.absoluteGoal ? "alcanzado" : "no alcanzado") + "; requisito porcentual basal: " + (ldl.baselineGoal === null ? "no verificable" : ldl.baselineGoal ? "cumplido o no aplicable" : "no cumplido") + ".\nTratamiento actual: " + current.join(" + ") + ".\nActuación: " + item.action + "; " + chosen.name + " " + chosen.dose + ".\nTratamiento resultante propuesto: " + finalRegimen.join(" + ") + ".\ncLDL esperado: " + expected + "; reducción total esperada: " + expectedTotal + ".\nSeguimiento: revisar eficacia y tolerancia; control analítico habitual 4–6 semanas tras ajuste, individualizar según tratamiento y contexto. " + item.warning.join(" ");
      return title("Resumen clínico", "Revise la propuesta y las limitaciones antes de cualquier decisión.") + '<button class="mini-action" data-action="back-doses" type="button">← Cambiar posología</button><section class="card" style="margin-top:1rem"><h2>' + escaped(item.action) + '</h2><p><strong>Riesgo:</strong> ' + escaped(risk().label + " · " + risk().reason) + '</p><p><strong>cLDL basal:</strong> ' + (ldl.baseline === null ? 'desconocido' : ldl.baseline.toFixed(1) + ' mg/dL') + ' · <strong>actual:</strong> ' + ldl.current.toFixed(1) + ' mg/dL · <strong>objetivo:</strong> ' + escaped(ldl.targetText) + '</p><p><strong>Reducción conseguida:</strong> ' + (ldl.baselineReduction === null ? 'no verificable' : ldl.baselineReduction.toFixed(1) + '%') + ' · <strong>adicional necesaria:</strong> ' + ldl.additionalReduction.toFixed(1) + '%</p><p><strong>Objetivo absoluto:</strong> ' + (ldl.absoluteGoal ? 'alcanzado' : 'no alcanzado') + ' · <strong>requisito desde basal:</strong> ' + (ldl.baselineGoal === null ? 'no verificable' : ldl.baselineGoal ? 'cumplido o no aplicable' : 'no cumplido') + '</p><p><strong>Tratamiento previo:</strong> ' + current.map(escaped).join(' · ') + '</p><p><strong>Modificación:</strong> ' + escaped(item.action + " " + chosen.name + " · " + chosen.dose) + '</p><p><strong>Tratamiento final propuesto:</strong> ' + finalRegimen.map(escaped).join(' · ') + '</p><p><strong>cLDL esperado:</strong> ' + escaped(expected) + ' · <strong>reducción total esperada:</strong> ' + escaped(expectedTotal) + '</p>' + graph(chosen,ldl) + '<p><strong>Seguimiento:</strong> valorar eficacia, tolerancia y control analítico habitual a las 4–6 semanas tras el ajuste, individualizado según fármaco y contexto.</p><p class="field-hint">' + escaped(item.warning.join(" ")) + '</p><p>' + (chosen.url ? '<a href="' + escaped(chosen.url) + '" target="_blank" rel="noopener">Ficha AEMPS/CIMA ↗</a> · ' : '') + '<a href="https://secardiologia.es/images/2024/Gu%C3%ADas/Guia-ESC-2025-actualizacio%CC%81n-manejo-dislipemias.pdf" target="_blank" rel="noopener">Guía SEC / ESC-EAS 2025 ↗</a></p><button class="button button-secondary copy-button" type="button" data-action="copy-summary" data-summary="' + escaped(text) + '">Copiar resumen para HCE</button></section>';
    }
    if (item && !item.blocked) {
      return title("Posologías", "La actuación propuesta se diferencia del tratamiento que se mantiene.") + '<button class="mini-action" data-action="back-strategies" type="button">← Volver a estrategias</button>' + initial + '<section class="card"><h2>' + escaped(item.action + " · " + item.title) + '</h2><p class="field-hint">' + escaped(item.warning.join(" ")) + '</p>' + item.options.map(function(option,index) {
        var reason = option.blocked ? clinical.medicationBlockReason(state.data,option) || "Contraindicación declarada para esta alternativa." : "";
        return '<article class="bar-row"><div class="medication-row"><div><h4>' + escaped(option.name) + '</h4><p>' + escaped(option.dose) + '</p></div>' + (option.url ? '<a href="' + escaped(option.url) + '" target="_blank" rel="noopener">Ficha CIMA ↗</a>' : '') + '</div><p class="strategy-meta">Actuación: <strong>' + escaped(option.operation) + '</strong>' + (option.operation === "revisar" ? ' · tratamiento final pendiente de valoración.' : ' · resto del tratamiento: mantener, salvo valoración clínica.') + '</p>' + graph(option,ldl) + (reason ? '<aside class="clinical-note danger-note"><span>!</span><p>' + escaped(reason) + '</p></aside>' : '') + '<div class="dose-actions"><button class="button button-secondary" data-action="select-dose" data-index="' + index + '" type="button"' + (option.blocked ? ' disabled' : '') + '>Seleccionar posología</button>' + (option.url ? '<button class="button interaction-dose-button" data-action="open-interactions" data-index="' + index + '" type="button">Interacciones</button>' : '') + '</div></article>';
      }).join("") + '</section>';
    }
    return title("Estrategias para discutir", "Opciones orientativas según el tratamiento real y la respuesta declarada.") + initial + '<section class="strategy-list">' + plans.map(function(plan){
      var estimable = plan.options.filter(function(o){return !o.blocked && typeof o.incrementalReduction === "number";});
      var single = estimable.length ? estimable.reduce(function(best,o){return o.incrementalReduction > best.incrementalReduction ? o : best;}) : (plan.options.length === 1 ? plan.options[0] : {});
      var comparison = estimable.length > 1 ? '<p class="strategy-meta">Mejor simulación de las posologías calculables: ' + estimable.filter(function(o){return clinical.reachesLdlTarget(ldl,o.incrementalReduction);}).length + ' de ' + estimable.length + ' podrían alcanzar el umbral estimado.</p>' : "";
      var stateClass = plan.blocked ? "contraindicated" : typeof single.incrementalReduction === "number" ? (clinical.reachesLdlTarget(ldl,single.incrementalReduction) ? "sufficient" : "caution") : "unknown";
      var stateLabel = {contraindicated:"Contraindicada", sufficient:"Podría alcanzar el umbral", caution:"Podría ser insuficiente", unknown:"Efecto no cuantificable"}[stateClass];
      return '<article class="bar-row therapy-' + stateClass + '"><div class="bar-header"><strong>' + escaped(plan.title) + '</strong><span>' + escaped(plan.action) + '</span></div><p><span class="therapy-status">' + stateLabel + '</span></p><p class="strategy-meta">Actual: ' + current.map(escaped).join(' · ') + '</p><aside class="clinical-note ' + (plan.blocked ? 'danger-note' : 'warning-note') + '"><span aria-hidden="true">!</span><p>' + escaped(plan.warning.join(" ")) + '</p></aside>' + graph(Object.assign({},single,{blocked:plan.blocked}),ldl) + comparison + '<button class="button button-secondary" type="button" data-action="select-strategy" data-id="' + plan.id + '"' + (plan.blocked || !treatmentSafetyComplete() ? ' disabled' : '') + '>' + (plan.blocked ? 'Contraindicada' : !treatmentSafetyComplete() ? 'Revisar seguridad' : 'Ver propuesta →') + '</button></article>';
    }).join("") + '</section>';
  }
  function strategyDetail(item, ldl) {
    if (!item) return "";
    var details = '<section class="card" style="margin-top:1rem"><h2>' + item.title + '</h2><p class="card-muted">Opciones de principio activo y posología recogidas en las fuentes indicadas. Confirme indicación, ajuste, interacciones, financiación y ficha técnica antes de prescribir.</p>' + (item.warning.length ? '<aside class="clinical-note warning-note strategy-alert" role="note"><span aria-hidden="true">!</span><p><strong>Precaución.</strong> ' + item.warning.join(" ") + '</p></aside>' : '') + '<div class="medication-list">';
    details += item.options.map(function (medication,index) { return {medication:medication,index:index}; }).sort(function(a,b){return (a.medication.reduction === undefined ? item.reduction : a.medication.reduction) - (b.medication.reduction === undefined ? item.reduction : b.medication.reduction);}).map(function (entry) { var medication = entry.medication; var reduction = medication.reduction === undefined ? item.reduction : medication.reduction; var reason = clinical.medicationBlockReason(state.data,medication); return '<article class="bar-row"><div class="medication-row"><div><h4>' + medication.name + '</h4><p>' + medication.dose + '</p></div><a href="' + medication.url + '" target="_blank" rel="noopener">Ficha CIMA ↗</a></div>' + graph({ reduction:reduction, blocked:!!reason }, ldl) + (reason ? '<aside class="clinical-note danger-note"><span>!</span><p>' + escaped(reason) + '</p></aside>' : '') + (medication.combined ? '<p class="field-hint">Combinación: simulación multiplicativa con reducción media del 20% por ezetimiba.</p>' : '') + '<div class="dose-actions"><button class="button button-secondary" data-action="select-dose" data-index="' + entry.index + '" type="button"' + (reason ? ' disabled' : '') + '>Seleccionar posología</button><button class="button interaction-dose-button" data-action="open-interactions" data-index="' + entry.index + '" type="button" aria-label="Interacciones de ' + escaped(medication.name + ' ' + medication.dose) + '"' + (reason ? ' disabled' : '') + '>Interacciones</button></div></article>'; }).join("");
    details += '</div><aside class="clinical-note warning-note" style="margin-top:1rem"><span aria-hidden="true">!</span><p>Las reducciones mostradas son medias estimadas para cada posología. La respuesta individual, la adherencia y el tratamiento previo pueden diferir. No se suman porcentajes de forma aritmética.</p></aside></section>';
    return details;
  }
  function renderClinicalSummary(item, ldl, medication) {
    var result = risk();
    var copyText = "LipiMed · resumen para revisión profesional\n" +
      "Prevención: " + result.prevention + ". Riesgo cardiovascular: " + result.label + ".\n" +
      "Fundamento: " + result.reason + "\n" +
      "cLDL actual: " + ldl.current + " mg/dL. Objetivo: " + ldl.targetText + ". Reducción adicional: " + Math.round(ldl.additionalReduction) + "%.\n" +
      "Estrategia consultada: " + item.title + ". " + medication.name + ": " + medication.dose + ".\n" +
      "Requiere validación individual de indicación, seguridad, interacciones, posología y ficha técnica vigente.";
    return '<section class="card" style="margin-top:1rem"><h2>Resumen clínico</h2><div class="form-grid"><p><strong>Riesgo</strong><br><span class="card-muted">' + result.label + ' · ' + result.prevention + '</span></p><p><strong>cLDL</strong><br><span class="card-muted">' + ldl.current + ' mg/dL → objetivo ' + ldl.targetText + '</span></p><p><strong>Posología seleccionada</strong><br><span class="card-muted">' + medication.name + ' · ' + medication.dose + '</span></p><p><strong>Seguimiento</strong><br><span class="card-muted">Monitorizar eficacia/tolerancia y ajustar según guía y ficha técnica.</span></p></div>' + graph({reduction:medication.reduction === undefined ? item.reduction : medication.reduction}, ldl) + '<button class="button button-secondary copy-button" type="button" data-action="copy-summary" data-summary="' + escaped(copyText) + '">Copiar resumen para HCE</button></section>';
  }

  function render() {
    var screen = [renderLipids, renderHistory, renderRisk, renderTarget, renderSafety, renderOptions][state.step];
    root.innerHTML = state.step === -1 ? '<section class="card intro-card"><img class="intro-icon" src="./assets/icon.svg" alt=""><p class="eyebrow">CARDIOVASCULAR · USO PROFESIONAL</p><h1 id="screen-title">LipiMed</h1><p>Una herramienta de apoyo para valorar el riesgo cardiovascular, establecer el objetivo de cLDL y comparar estrategias hipolipemiantes según las características clínicas del paciente.</p><button class="button button-primary" type="button" data-action="start">Comenzar →</button></section>' : screen();
    stepKicker.textContent = state.step === -1 ? "VALORACIÓN CLÍNICA" : steps[state.step].kicker;
    compactStepsButton.textContent = state.step === -1 ? "Introducción" : "Paso " + (state.step + 1) + " de " + steps.length;
    var progress = document.getElementById("mobile-progress");
    var progressValue = state.step < 0 ? 0 : state.step + 1;
    progress.setAttribute("aria-valuenow", String(progressValue));
    progress.setAttribute("aria-valuetext", state.step < 0 ? "Introducción" : "Paso " + progressValue + " de " + steps.length + ": " + steps[state.step].title);
    document.getElementById("mobile-progress-fill").style.width = (progressValue / steps.length * 100) + "%";
    stepsList.innerHTML = steps.map(function (item, index) { return '<li class="step-item' + (index === state.step ? " is-active" : index < state.step ? " is-complete" : "") + '"><button type="button" data-action="go-step" data-step="' + index + '">' + item.title + '</button></li>'; }).join("");
    backButton.disabled = state.step === -1;
    nextButton.textContent = state.step === steps.length - 1 ? "Finalizar" : "Continuar →";
    nextButton.disabled = false;
    actionMessage.textContent = state.step === 0 ? "* cLDL actual obligatorio" : "";
    document.title = "MEDKIT - LipiMed";
    document.querySelector('.action-bar').hidden = state.step === -1;
  }
  function showScreen() {
    closeSteps();
    render();
    root.focus({ preventScroll: true });
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, left: 0, behavior: reduceMotion ? "auto" : "smooth" });
  }
  function closeSteps() { stepsRail.classList.remove("is-open"); compactStepsButton.setAttribute("aria-expanded", "false"); }
  function invalidFields(message, fields) {
    actionMessage.textContent = message;
    var first = null;
    fields.forEach(function (name) {
      var field = root.querySelector('[data-field="' + name + '"]');
      if (!field) return;
      field.setAttribute("aria-invalid", "true");
      var wrapper = field.closest(".field, .choice, .choice-grid");
      if (wrapper) wrapper.classList.add("field-invalid");
      if (!first) first = field;
    });
    if (first) {
      first.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
      first.focus({ preventScroll: true });
    }
    return false;
  }
  function calculateScore(showError) {
    var d = state.data, diabetic = ["type1", "type2"].includes(d.diabetesType), age = number(d.scoreAge);
    if (d.currentTreatment !== "none") { d.manualScore = ""; d.scoreModel = ""; if (showError) invalidFields("SCORE2 no se calcula durante el tratamiento hipolipemiante.", []); return false; }
    var model = age !== null && age >= 70 ? "SCORE2-OP" : d.diabetesType === "type2" ? "SCORE2-Diabetes" : "SCORE2";
    var missing = [];
    if (!Number.isInteger(age) || age < 40 || age > 89 || (d.diabetesType === "type1" && age < 70)) missing.push("scoreAge");
    if (!["male", "female"].includes(d.scoreSex)) missing.push("scoreSex");
    if (!["yes", "no"].includes(d.scoreSmoker)) missing.push("scoreSmoker");
    if (number(d.scoreSbp) === null || number(d.scoreSbp) <= 0 || number(d.scoreSbp) >= 180) missing.push("scoreSbp");
    if (number(d.scoreTc) === null || number(d.scoreTc) <= 0 || number(d.scoreTc) > 310) missing.push("scoreTc");
    if (number(d.scoreHdl) === null || number(d.scoreHdl) <= 0 || number(d.scoreHdl) >= number(d.scoreTc)) missing.push("scoreHdl");
    if (!["low", "moderate", "high", "veryHigh"].includes(d.scoreRegion)) missing.push("scoreRegion");
    if (model === "SCORE2-Diabetes") {
      if (number(d.scoreDiagnosisAge) === null || number(d.scoreDiagnosisAge) < 0 || number(d.scoreDiagnosisAge) > age) missing.push("scoreDiagnosisAge");
      if (number(d.scoreHba1c) === null || number(d.scoreHba1c) <= 0) missing.push("scoreHba1c");
      if (number(d.scoreEgfr) === null || number(d.scoreEgfr) < 60) missing.push("scoreEgfr");
    }
    var applicable = d.ascvd === "no" && ["none", "type1", "type2"].includes(d.diabetesType) && d.familialHypercholesterolemia === "no" && d.ckdConfirmed === "no" && d.egfrBand === "ge60" && !(number(d.egfr) !== null && number(d.egfr) < 60) && (!diabetic || d.diabetesTargetOrganDamage === "no");
    var args = { age:d.scoreAge, sex:d.scoreSex, smoker:d.scoreSmoker, sbp:d.scoreSbp, tc:d.scoreTc, hdl:d.scoreHdl, region:d.scoreRegion, diabetes:diabetic ? "yes" : "no", diagnosisAge:d.scoreDiagnosisAge, hba1c:d.scoreHba1c, egfr:d.scoreEgfr };
    var score = missing.length || !applicable ? null : model === "SCORE2-OP" ? clinical.score2op(args) : model === "SCORE2-Diabetes" ? clinical.score2diabetes(args) : d.diabetesType === "none" ? clinical.score2(args) : null;
    if (score === null) {
      if (showError) {
        var message = missing.length ? "Revise los campos señalados para calcular " + model + "." : "El modelo no es aplicable con los antecedentes indicados; revise la clasificación clínica.";
        var error = document.getElementById("score-error"); if (error) error.textContent = message;
        invalidFields(message, missing);
      }
      return false;
    }
    d.manualScore = score; d.scoreModel = model; state.calculatorOpen = true;
    return true;
  }
  function isStepValid(index) {
    if (index === 0 && (number(state.data.ldlCurrent) === null || number(state.data.ldlCurrent) <= 0)) return invalidFields("Introduzca un cLDL actual mayor que cero.", ["ldlCurrent"]);
    if (index === 0 && !["none", "treated"].includes(state.data.currentTreatment)) return invalidFields("Indique si recibe tratamiento hipolipemiante.", ["currentTreatment"]);
    if (index === 0 && state.data.currentTreatment === "treated") {
      var d = state.data;
      if (!d.currentStatin || !d.currentPcsk9) return invalidFields("Indique la estatina y si recibe un anticuerpo anti-PCSK9.", [!d.currentStatin ? "currentStatin" : "", !d.currentPcsk9 ? "currentPcsk9" : ""]);
      if (d.currentStatin !== "none" && d.currentStatin !== "other" && !clinical.statinIntensity(d.currentStatin, d.currentStatinDose)) return invalidFields("Seleccione la dosis de estatina.", ["currentStatinDose"]);
      if (d.currentStatin === "other" && !String(d.currentStatinOther || "").trim()) return invalidFields("Indique el nombre de la estatina.", ["currentStatinOther"]);
      if (d.currentStatin === "other" && (number(d.currentStatinOtherDose) === null || number(d.currentStatinOtherDose) <= 0)) return invalidFields("Introduzca una dosis de estatina mayor que cero.", ["currentStatinOtherDose"]);
      if (d.currentPcsk9 === "other" && !String(d.currentPcsk9Other || "").trim()) return invalidFields("Especifique el anticuerpo anti-PCSK9 y su posología, o indique si se desconoce.", ["currentPcsk9Other"]);
      if (yes(d.currentOther) && !String(d.currentOtherText || "").trim()) return invalidFields("Especifique el otro fármaco y su posología, o indique si se desconoce.", ["currentOtherText"]);
      if (d.currentStatin === "none" && d.currentPcsk9 === "none" && !["currentEzetimibe","currentBempedoic","currentInclisiran","currentOther"].some(function (key) { return yes(d[key]); })) return invalidFields("Seleccione al menos un tratamiento actual o indique que no recibe tratamiento.", ["currentTreatment"]);
      if (d.currentPcsk9 !== "none" && yes(d.currentInclisiran)) return invalidFields("Revise la posible duplicidad del tratamiento dirigido a PCSK9; si está en transición, especifique el régimen actual.", ["currentPcsk9", "currentInclisiran"]);
      if (d.currentStatin !== "none" && d.statinTolerance === "complete") return invalidFields("Revise la intolerancia completa y la estatina actual indicadas.", ["statinTolerance", "currentStatin"]);
    }
    if (index === 0) {
      var invalidLipids = ["ldlBaseline", "totalCholesterolUntreated", "sbp"].filter(function (key) { var n = number(state.data[key]); return n !== null && n <= 0; });
      if (invalidLipids.length) return invalidFields("Revise los valores señalados: deben ser mayores que cero o dejarse vacíos.", invalidLipids);
    }
    var egfr = number(state.data.egfr);
    var historyAge = number(state.data.age);
    if (index === 1 && historyAge !== null && (!Number.isInteger(historyAge) || historyAge <= 0)) return invalidFields("Introduzca una edad válida en años completos.", ["age"]);
    if (index === 1 && egfr !== null && (egfr <= 0 || state.data.egfrBand !== (egfr >= 60 ? "ge60" : "less60"))) return invalidFields("Revise la TFGe y el intervalo de filtrado seleccionado.", ["egfr", "egfrBand"]);
    if (index === 1 && state.data.ascvd !== "yes" && (state.data.ascvd !== "no" || !["none", "type1", "type2"].includes(state.data.diabetesType) || !["yes", "no"].includes(state.data.ckdConfirmed) || !["yes", "no"].includes(state.data.familialHypercholesterolemia))) return invalidFields("Complete los antecedentes de ECVA, diabetes, ERC e hipercolesterolemia familiar.", [state.data.ascvd !== "no" ? "ascvd" : "", !state.data.diabetesType ? "diabetesType" : "", !state.data.ckdConfirmed ? "ckdConfirmed" : "", !state.data.familialHypercholesterolemia ? "familialHypercholesterolemia" : ""]);
    if (index === 1 && state.data.ckdConfirmed === "yes" && number(state.data.egfr) === null && state.data.ascvd !== "yes") return invalidFields("Introduzca la TFGe en la ERC confirmada.", ["egfr"]);
    if (index === 1 && state.data.ascvd !== "yes" && ["type1","type2"].includes(state.data.diabetesType) && (number(state.data.diabetesDuration) === null || number(state.data.diabetesDuration) < 0 || !["yes","no"].includes(state.data.diabetesTargetOrganDamage) || !["yes","no"].includes(state.data.diabetesAdditionalRisk) || number(state.data.diabetesMajorFactors) === null || !Number.isInteger(number(state.data.diabetesMajorFactors)) || number(state.data.diabetesMajorFactors) < 0)) return invalidFields("Complete los datos de diabetes señalados.", [number(state.data.diabetesDuration) === null || number(state.data.diabetesDuration) < 0 ? "diabetesDuration" : "", !state.data.diabetesTargetOrganDamage ? "diabetesTargetOrganDamage" : "", !state.data.diabetesAdditionalRisk ? "diabetesAdditionalRisk" : "", !Number.isInteger(number(state.data.diabetesMajorFactors)) || number(state.data.diabetesMajorFactors) === null || number(state.data.diabetesMajorFactors) < 0 ? "diabetesMajorFactors" : ""]);
    if (index === 2 && state.data.currentTreatment !== "treated" && number(state.data.manualScore) === null) {
      var existingCategory = risk().category;
      var coreFieldsPresent = ["scoreAge", "scoreSex", "scoreSmoker", "scoreSbp", "scoreTc", "scoreHdl"].every(function (key) { return state.data[key] !== "" && state.data[key] !== undefined; });
      var attemptedScore = !!root.querySelector('[data-action="calculate-score"]') && (state.scoreEdited === true || coreFieldsPresent);
      if ((!existingCategory || attemptedScore) && !calculateScore(true)) return false;
    }
    if (index === 2 && !risk().category) return invalidFields("Seleccione la categoría de riesgo si la conoce o revise los antecedentes antes de continuar.", state.data.currentTreatment === "treated" ? ["recordedRisk"] : []);
    if (index === 4 && !treatmentSafetyComplete()) return invalidFields("Confirme la revisión de seguridad.", ["safetyReviewed"]);
    return true;
  }
  function move(next) {
    if (next && !isStepValid(state.step)) return;
    if (!next && state.step === -1) return;
    if (!next && state.step === 5 && Number.isInteger(state.selectedDose)) { state.selectedDose = null; showScreen(); return; }
    if (!next && state.step === 5 && state.selectedStrategy) { state.selectedStrategy = null; showScreen(); return; }
    if (next && state.step === steps.length - 1) { openUsage(false, "Caso finalizado. Puede iniciar un nuevo caso cuando haya revisado el resumen."); return; }
    state.step += next ? 1 : -1;
    if (state.step === 2 && number(state.data.scoreAge) === null && number(state.data.age) !== null) state.data.scoreAge = state.data.age;
    try { history.pushState({ lipiStep: state.step }, "", "#paso-" + (state.step + 1)); } catch (error) {}
    showScreen();
  }
  function updateField(target) {
    var name = target.dataset.field;
    if (!name) return;
    if (target.removeAttribute) target.removeAttribute("aria-invalid");
    var invalidWrapper = target.closest ? target.closest(".field, .choice, .choice-grid") : null;
    if (invalidWrapper) invalidWrapper.classList.remove("field-invalid");
    actionMessage.textContent = "";
    var previousValue = state.data[name];
    state.data[name] = target.type === "checkbox" ? target.checked : target.value;
    if (name === "ascvd" && previousValue !== target.value) { state.data.polyvascular = ""; state.data.recurrentEventMaxTherapy = ""; }
    if (name === "recordedRisk") {
      var minimumRisk = clinical.classifyRisk(Object.assign({}, state.data, {riskMethod:"", recordedRisk:""}));
      if (minimumRisk.category && (!riskRanks[target.value] || riskRanks[target.value] < riskRanks[minimumRisk.category])) { state.data.recordedRisk = minimumRisk.category; state.data.riskMethod = "clinical"; }
      else state.data.riskMethod = target.value === "unknown" || !target.value ? "" : "manual";
      state.data.riskJustification = "";
    }
    if (name === "currentStatin" && previousValue !== target.value) { state.data.currentStatinDose = ""; state.data.currentStatinOther = ""; state.data.currentStatinOtherDose = ""; state.data.currentStatinOtherFrequency = ""; }
    if (name === "baselineUnknown" && target.checked) state.data.ldlBaseline = "";
    var linkedFields = { age:"scoreAge", scoreAge:"age", egfr:"scoreEgfr", scoreEgfr:"egfr", sbp:"scoreSbp", scoreSbp:"sbp", totalCholesterolUntreated:"scoreTc", scoreTc:"totalCholesterolUntreated", scoreSex:"calc-sex", "calc-sex":"scoreSex" };
    if (linkedFields[name]) state.data[linkedFields[name]] = target.value;
    if (name === "egfr" || name === "scoreEgfr") {
      var measured = number(target.value);
      if (measured !== null && measured > 0) {
        state.data.egfrBand = measured >= 60 ? "ge60" : "less60";
        var bandSelector = root.querySelector('[data-field="egfrBand"]');
        if (bandSelector) bandSelector.value = state.data.egfrBand;
      }
    }
    if (state.step === 2 && name.indexOf("score") === 0 && name !== "scoreModel") { state.scoreEdited = true; state.data.manualScore = ""; state.calculatorOpen = true; var oldResult = document.getElementById("score-result"); if (oldResult) oldResult.hidden = true; var scoreAge = number(state.data.scoreAge); var heading = document.getElementById("score-title"); if (heading) heading.textContent = "Calculadora " + (scoreAge !== null && scoreAge >= 70 ? "SCORE2-OP" : state.data.diabetesType === "type2" ? "SCORE2-Diabetes" : state.data.diabetesType === "type1" ? "SCORE2 no indicado" : "SCORE2"); var extra = document.getElementById("score-diabetes-fields"); if (extra) extra.hidden = scoreAge !== null && scoreAge >= 70; }
    if (state.step === 2 && ["riskMethod","recordedRisk","riskJustification"].includes(name)) { state.selectedStrategy = null; state.selectedDose = null; }
    if (state.step === 1 && name === "diabetesMajorFactors") delete state.data.majorFactorSelections;
    if (state.step < 2) { state.scoreEdited = false; state.data.manualScore = ""; state.data.scoreModel = ""; state.calculatorOpen = false; state.selectedStrategy = null; state.selectedDose = null; if (state.data.riskMethod === "clinical") { state.data.recordedRisk = ""; state.data.riskMethod = ""; state.quickRiskReviewed = false; } }
    if (state.step === 4 && name !== "safetyReviewed") { state.data.safetyReviewed = false; state.selectedStrategy = null; var confirmation = root.querySelector('[data-field="safetyReviewed"]'); if (confirmation) confirmation.checked = false; }
    if (["diabetesType", "ascvd", "familialHypercholesterolemia", "currentTreatment", "currentStatin", "currentPcsk9", "currentOther", "baselineUnknown", "statinTolerance", "maxTolerated", "riskMethod", "recordedRisk", "specificStatinHypersensitivity"].includes(name)) render();
  }
  function openModal(markup) { modal.removeAttribute("aria-label"); modal.innerHTML = markup; if (!modal.open) modal.showModal(); }
  function closeModal() { modal.close(); }
  var interactionLabels = { "sin-relevancia":"Sin interacción relevante", "leve":"Leve", "moderada":"Moderada", "ajuste":"Requiere ajuste", "grave":"Grave", "contraindicada":"Contraindicada", "no-evaluada":"No evaluada" };
  function openInteractions() {
    var interactionCatalog = state.data.currentTreatment === "treated" ? clinical.treatedStrategies(state.data, assessment(), catalog) : catalog;
    var strategy = interactionCatalog.find(function (item) { return item.id === state.selectedStrategy; });
    if (!strategy) return;
    var chosen = strategy.options[state.interactionOption];
    if (!chosen || chosen.blocked || clinical.medicationBlocked(state.data, chosen)) return;
    var ingredients = ["Pravastatina", "Simvastatina", "Atorvastatina", "Rosuvastatina", "Ezetimiba", "Ácido bempedoico", "Evolocumab", "Alirocumab", "Inclisirán"].filter(function (name) { return chosen.name.toLowerCase().indexOf(name.toLowerCase()) >= 0; });
    var rank = { "contraindicada":0, "grave":1, "ajuste":2, "moderada":3, "leve":4, "sin-relevancia":5 };
    var reports = window.LipiMedData.interactionRules.filter(function (rule) { return ingredients.includes(rule.ingredient); }).map(function (rule) {
      var drug = window.LipiMedData.interactionDrugs.find(function (item) { return item.id === rule.drug; });
      var overLimit = rule.maxDose && parseFloat(chosen.dose) > rule.maxDose;
      return { rule:rule, drug:drug, severity:overLimit ? (rule.limitSeverity || "grave") : rule.severity, overLimit:overLimit };
    }).filter(function (report) { return !!report.drug; }).sort(function (a,b) { return rank[a.severity] - rank[b.severity] || a.drug.label.localeCompare(b.drug.label, "es"); });
    var rows = reports.map(function (report) {
      var rule = report.rule, note = rule.advice + (report.overLimit ? " La posología seleccionada supera el límite indicado." : "");
      var alreadyIncluded = (report.drug.id === "ezetimiba" && ingredients.includes("Ezetimiba")) || (report.drug.id === "estatinas" && ingredients.some(function (name) { return name.indexOf("statina") >= 0; }));
      var alreadyCurrent = clinical.knownConcomitantIds(state.data).includes(report.drug.id);
      var drugLabel = alreadyIncluded || alreadyCurrent ? '<p><strong>' + escaped(report.drug.label) + (alreadyIncluded ? ' · incluida en la combinación' : ' · tratamiento actual') + '</strong></p>' : '<label class="safety-checkbox"><input type="checkbox" data-interaction-drug="' + report.drug.id + '"' + ((state.interactionDraft || []).includes(report.drug.id) ? ' checked' : '') + '><span><strong>' + escaped(report.drug.label) + '</strong></span></label>';
      return '<section class="interaction-row">' + drugLabel + '<div class="interaction-result interaction-' + report.severity + '"><strong>' + escaped(rule.ingredient) + ' · ' + interactionLabels[report.severity] + '</strong><p><strong>Actuación:</strong> ' + escaped(note) + '</p><a href="' + rule.source + '" target="_blank" rel="noopener">Ficha AEMPS/CIMA ↗</a></div></section>';
    }).join("");
    var evoNote = ingredients.includes("Evolocumab") ? '<p>La ficha de evolocumab recoge datos limitados de interacción y no describe estudios farmacocinéticos o farmacodinámicos con hipolipemiantes distintos de estatinas y ezetimiba. <a href="https://cima.aemps.es/cima/dochtml/ft/1151016002/FT_1151016002.html" target="_blank" rel="noopener">Consultar ficha ↗</a></p>' : '';
    openModal('<div class="modal-body"><button class="modal-close" type="button" data-action="close-modal" aria-label="Cerrar">×</button><h2>Interacciones</h2><p><strong>' + escaped(chosen.name) + '</strong><br>' + escaped(chosen.dose) + '</p><p>Interacciones recogidas de las fichas técnicas para esta posología, ordenadas por gravedad. Marque los medicamentos concomitantes; se tendrán en cuenta en todo el caso.</p><p>La relación es parcial y la clasificación es orientativa. Consulte siempre la ficha técnica vigente y una fuente completa de interacciones.</p>' + (ingredients.length > 1 ? '<p>La información procede de las fichas de los componentes; revise también la ficha de la combinación utilizada.</p>' : '') + evoNote + '<div class="interaction-list">' + (rows || '<p>No hay interacciones incorporadas para esta posología. Consulte su ficha técnica.</p>') + '</div><div class="modal-actions"><button class="button button-secondary" type="button" data-action="clear-interactions">Limpiar todas las marcas</button><button class="button button-secondary" type="button" data-action="close-modal">Cancelar</button><button class="button button-primary" type="button" data-action="apply-interactions">Aplicar al caso</button></div></div>');
    modal.setAttribute("aria-label", "Interacciones farmacológicas");
  }
  var informationTopics = {
    "adherence": {
      title: "Adherencia al tratamiento",
      body: '<p>La adherencia describe si el paciente toma o recibe su tratamiento <strong>con la dosis y frecuencia acordadas</strong>.</p><p>Pregunte de forma abierta por olvidos, interrupciones, efectos adversos, dificultades de acceso o administración y cambios recientes. <strong>Sí</strong> indica una adherencia valorada como adecuada; seleccione <strong>Desconocida</strong> si no dispone de información suficiente.</p><p>Una cifra de cLDL fuera de objetivo no demuestra por sí sola falta de adherencia. La respuesta debe interpretarse junto con la pauta y la situación clínica.</p><p><a href="https://secardiologia.es/images/2024/Gu%C3%ADas/Guia-ESC-2025-actualizacio%CC%81n-manejo-dislipemias.pdf" target="_blank" rel="noopener">Actualización SEC / ESC-EAS 2025 ↗</a></p>'
    },
    "treatment-stable": {
      title: "Tiempo desde el inicio o ajuste",
      body: '<p>Indique el tiempo transcurrido desde que se inició o modificó la pauta hipolipemiante que se está evaluando.</p><p>La guía recomienda habitualmente comprobar el cLDL a las <strong>4–6 semanas</strong> del inicio o la intensificación. Seleccione <strong>Sí</strong> si ha transcurrido al menos ese intervalo de evaluación y la analítica corresponde a la pauta actual; use <strong>Desconocido</strong> si no puede confirmarlo.</p><p>El momento adecuado puede variar según el fármaco y el contexto. En un síndrome coronario agudo puede estar indicada una intensificación temprana sin esperar a completar ese plazo.</p><p><a href="https://secardiologia.es/images/2024/Gu%C3%ADas/Guia-ESC-2025-actualizacio%CC%81n-manejo-dislipemias.pdf" target="_blank" rel="noopener">Actualización SEC / ESC-EAS 2025 ↗</a></p>'
    },
    "statin-tolerance": {
      title: "Tolerancia a las estatinas",
      body: '<p><strong>Sin intolerancia conocida:</strong> no consta una limitación por efectos adversos.</p><p><strong>Intolerancia parcial:</strong> se tolera alguna pauta de estatina, pero no la intensidad necesaria para el objetivo individual. <strong>Intolerancia completa:</strong> no se tolera ninguna dosis de estatina con efecto hipolipemiante.</p><p>La valoración incluye la relación temporal de los síntomas con la medicación, posibles causas o interacciones y los tratamientos probados. La definición de la National Lipid Association exige, para clasificar formalmente la intolerancia, haber probado al menos dos estatinas, una de ellas a la dosis diaria mínima aprobada, cuando sea apropiado y seguro. Una contraindicación no obliga a reexponer al paciente. Si no está valorada, seleccione esa opción.</p><p><a href="https://www.lipid.org/resource/nla-scientific-statement-on-statin-intolerance-a-new-definition-and-key-considerations-for-ascvd-risk-reduction-in-the-statin-intolerant-patient/" target="_blank" rel="noopener">Declaración científica NLA sobre intolerancia ↗</a></p>'
    },
    "max-tolerated": {
      title: "Dosis máxima tolerada de estatina",
      body: '<p>Es la <strong>mayor dosis que el paciente puede recibir y tolerar</strong> tras valorar efectos adversos, interacciones, función renal y hepática y ficha técnica. Puede ser menor que la dosis máxima autorizada.</p><p>Seleccione <strong>Sí</strong> si la pauta actual se ha valorado como la máxima tolerada; <strong>No</strong> si, según la valoración clínica, existe margen para aumentar la dosis. Si no se ha establecido, seleccione <strong>No valorada</strong>.</p><p>El objetivo y la elección de ajustes o combinaciones deben individualizarse; esta respuesta no implica que deba aumentarse la dosis.</p><p><a href="https://secardiologia.es/images/2024/Gu%C3%ADas/Guia-ESC-2025-actualizacio%CC%81n-manejo-dislipemias.pdf" target="_blank" rel="noopener">Actualización SEC / ESC-EAS 2025 ↗</a></p>'
    },
    "polyvascular": {
      title: "Enfermedad arterial polivascular",
      body: '<p>Se refiere a enfermedad aterosclerótica en <strong>dos o más territorios arteriales</strong>, por ejemplo enfermedad coronaria y arterial periférica; también puede afectar a territorios carotídeos o cerebrovasculares.</p><p>La actualización SEC / ESC-EAS 2025 identifica la enfermedad arterial polivascular como una situación de riesgo especialmente elevado. Confirme que las lesiones corresponden a enfermedad aterosclerótica y valore el contexto clínico.</p><p><a href="https://secardiologia.es/images/2024/Gu%C3%ADas/Guia-ESC-2025-actualizacio%CC%81n-manejo-dislipemias.pdf" target="_blank" rel="noopener">Actualización SEC / ESC-EAS 2025 ↗</a></p>'
    },
    "recurrent-events": {
      title: "Eventos recurrentes con estatina máxima tolerada",
      body: '<p>Se refiere a nuevos eventos vasculares ateroscleróticos en una persona con ECVA pese a recibir un tratamiento basado en la <strong>dosis máxima de estatina que tolera</strong>; esta puede ser menor que la dosis máxima autorizada.</p><p>La actualización SEC / ESC-EAS 2025 destaca estos casos por su riesgo especialmente elevado. La guía de síndromes coronarios crónicos de 2024 señala que, ante un segundo evento dentro de los dos años mientras recibe ese tratamiento, puede considerarse un objetivo de cLDL &lt;40 mg/dL. Confirme los eventos, las fechas, el tratamiento y la tolerancia; no presuponga adherencia ni causalidad.</p><p><a href="https://secardiologia.es/images/2024/Gu%C3%ADas/Guia-ESC-2025-actualizacio%CC%81n-manejo-dislipemias.pdf" target="_blank" rel="noopener">SEC / ESC-EAS 2025 ↗</a> · <a href="https://secardiologia.es/images/2023/Gu%C3%ADas/Final_GPC_ESC_2024_SCC.pdf" target="_blank" rel="noopener">SEC / ESC 2024 ↗</a></p>'
    },
    "liver": {
      title: "Hepatopatía y transaminasas",
      body: '<p>LSN significa <strong>límite superior de la normalidad</strong> del laboratorio. Una elevación persistente e inexplicada de ALT o AST superior a tres veces ese límite, o una hepatopatía activa, figura como contraindicación en fichas técnicas de estatinas.</p><p>Una elevación aislada o menor no equivale por sí sola a este criterio. Valore la causa y la persistencia, y consulte la ficha del fármaco concreto y las pruebas hepáticas pertinentes.</p><p><a href="https://cima.aemps.es/cima/dochtml/ft/76512/FichaTecnica_76512.html" target="_blank" rel="noopener">AEMPS / CIMA · atorvastatina, secciones 4.3 y 4.4 ↗</a></p>'
    },
    "ascvd": {
      title: "Enfermedad cardiovascular aterosclerótica",
      body: '<p>Incluye síndrome coronario agudo o infarto previos, angina, revascularización coronaria o arterial, ictus isquémico o AIT aterosclerótico y enfermedad arterial periférica.</p><p>También comprende aterosclerosis inequívoca en imagen predictora de eventos, como placa significativa. Diferencie estos hallazgos de los modificadores de riesgo subclínicos.</p><p><a href="https://secardiologia.es/images/2024/Gu%C3%ADas/Guia-ESC-2025-actualizacio%CC%81n-manejo-dislipemias.pdf" target="_blank" rel="noopener">Actualización SEC / ESC-EAS 2025 ↗</a></p>'
    },
    "organ-damage": {
      title: "Daño de órgano diana en diabetes",
      body: '<p>En la clasificación de dislipemias SEC / ESC-EAS 2025, el daño de órgano diana comprende <strong>microalbuminuria, retinopatía o neuropatía</strong>. Su presencia modifica la categoría de riesgo.</p><p>La guía ESC de diabetes de 2023 utiliza además una definición específica de <strong>daño grave</strong>: TFGe &lt;45 mL/min/1,73 m²; TFGe 45–59 con albuminuria; o microangiopatía en al menos tres localizaciones. Son criterios distintos que deben interpretarse en su contexto.</p><p><a href="https://secardiologia.es/images/2024/Gu%C3%ADas/Guia-ESC-2025-actualizacio%CC%81n-manejo-dislipemias.pdf" target="_blank" rel="noopener">SEC / ESC-EAS 2025 ↗</a> · <a href="https://secardiologia.es/images/2024/Gu%C3%ADas/Gui%CC%81a_ESC_2023_ECV_y_Diabetes.pdf" target="_blank" rel="noopener">SEC / ESC diabetes 2023 ↗</a></p>'
    },
    "additional-risk": {
      title: "Otros factores de riesgo",
      body: '<p>Los factores ya incluidos en el recuento —edad valorada clínicamente, hipertensión, dislipemia, tabaquismo y obesidad— se consideran automáticamente. No es necesario volver a declararlos aquí.</p><p>Indique aquí solo otros factores cardiovasculares que considere relevantes y que no figuren en el recuento, por ejemplo antecedentes familiares de enfermedad cardiovascular prematura. Su interpretación requiere valoración clínica individual.</p><p>Un factor puede cumplir el criterio de riesgo alto; tres o más factores mayores cumplen el criterio de riesgo muy alto. La guía no exige que sean factores diferentes para aplicar cada umbral.</p><p><a href="https://secardiologia.es/images/2024/Gu%C3%ADas/Guia-ESC-2025-actualizacio%CC%81n-manejo-dislipemias.pdf" target="_blank" rel="noopener">Actualización SEC / ESC-EAS 2025 ↗</a></p>'
    },
    "regions": {
      title: "Países por región de riesgo",
      body: '<p><strong>Bajo (&lt;100):</strong> Bélgica, Dinamarca, España, Francia, Israel, Luxemburgo, Noruega, Países Bajos, Reino Unido y Suiza.</p><p><strong>Moderado (100 a &lt;150):</strong> Alemania, Austria, Chipre, Eslovenia, Finlandia, Grecia, Irlanda, Islandia, Italia, Malta, Portugal, San Marino y Suecia.</p><p><strong>Alto (150 a &lt;300):</strong> Albania, Bosnia y Herzegovina, Croacia, Eslovaquia, Estonia, Hungría, Kazajistán, Polonia, República Checa y Turquía.</p><p><strong>Muy alto (≥300):</strong> Argelia, Armenia, Azerbaiyán, Bielorrusia, Bulgaria, Egipto, Georgia, Kirguistán, Letonia, Líbano, Libia, Lituania, Macedonia del Norte, Marruecos, Moldavia, Montenegro, Rumanía, Rusia, Serbia, Siria, Túnez, Ucrania y Uzbekistán.</p><p>Las cifras expresan la mortalidad cardiovascular estandarizada por edad por 100.000 habitantes en la clasificación usada por la guía.</p><p><a href="https://academic.oup.com/eurheartj/article/42/34/3227/6358713" target="_blank" rel="noopener">Guía ESC de prevención 2021 ↗</a></p>'
    },
    "risk-references": {
      title: "Referencias y criterios de aplicación",
      body: '<p>La clasificación lipídica se basa en la actualización SEC 2025 de la guía ESC / EAS. El resultado debe interpretarse junto a los modificadores de riesgo y la situación clínica individual.</p><p>En diabetes, los criterios de clasificación directa pueden determinar un riesgo más alto que la estimación de SCORE2-OP.</p><p><a href="https://secardiologia.es/images/2024/Gu%C3%ADas/Guia-ESC-2025-actualizacio%CC%81n-manejo-dislipemias.pdf" target="_blank" rel="noopener">Actualización SEC / ESC-EAS 2025 ↗</a></p>'
    }
  };
  function openInfo(topic) {
    var info = informationTopics[topic];
    if (!info) return;
    openModal('<div class="modal-body"><button class="modal-close" type="button" data-action="close-modal" aria-label="Cerrar">×</button><h2>' + info.title + '</h2>' + info.body + '<div class="modal-actions"><button class="button button-secondary" type="button" data-action="close-modal">Cerrar</button></div></div>');
    modal.setAttribute("aria-label", info.title);
  }
  function openQuickRisk() {
    if (state.data.currentTreatment !== "treated") return;
    var d = state.data;
    function quickSelect(id, label, options, current) {
      return '<label class="field"><span>' + label + '</span><select id="' + id + '"><option value="">No consta</option>' + options.map(function(item){return '<option value="' + item[0] + '"' + (current === item[0] ? ' selected' : '') + '>' + item[1] + '</option>';}).join("") + '</select></label>';
    }
    openModal('<div class="modal-body"><button class="modal-close" type="button" data-action="close-modal" aria-label="Cerrar">×</button><h2>Revisión rápida del riesgo</h2><p>Compruebe los datos disponibles. La revisión identifica criterios clínicos directos; <strong>no calcula un porcentaje de riesgo</strong>.</p><div class="form-grid"><label class="field"><span>Edad</span><span class="input-with-unit"><input id="quick-age" type="number" min="1" step="1" inputmode="numeric" value="' + escaped(d.age) + '"><span class="input-unit">años</span></span></label>' + quickSelect("quick-sex", "Sexo", [["female","Mujer"],["male","Hombre"]], d.quickSex || d.scoreSex) + quickSelect("quick-smoker", "Tabaquismo actual", [["yes","Sí"],["no","No"]], d.quickSmoker || d.scoreSmoker) + '<label class="field"><span>Presión arterial sistólica</span><span class="input-with-unit"><input id="quick-sbp" type="number" min="1" step="any" inputmode="decimal" value="' + escaped(d.sbp) + '"><span class="input-unit">mmHg</span></span></label>' + quickSelect("quick-ascvd", "¿Enfermedad cardiovascular aterosclerótica?", [["yes","Sí"],["no","No conocida"]], d.ascvd) + '</div><p>Se consideran también los antecedentes ya introducidos de diabetes, enfermedad renal e hipercolesterolemia familiar. La edad, el sexo y el tabaquismo por sí solos no asignan una categoría.</p><div id="quick-risk-output" class="clinical-note" role="status" aria-live="polite"></div><p id="quick-risk-error" class="strategy-warning" role="alert"></p><div class="modal-actions"><button class="button button-secondary" type="button" data-action="close-modal">Cancelar</button><button class="button button-primary" type="button" data-action="apply-quick-risk">Aplicar recomendación</button></div></div>');
    modal.setAttribute("aria-label", "Revisión rápida del riesgo cardiovascular");
    previewQuickRisk();
  }
  function quickRiskInputs() {
    var age = (document.getElementById("quick-age").value || "").trim();
    var sbp = (document.getElementById("quick-sbp").value || "").trim();
    var sex = document.getElementById("quick-sex").value || "";
    var smoker = document.getElementById("quick-smoker").value || "";
    var ascvd = document.getElementById("quick-ascvd").value || "";
    var ageNumber = number(age), sbpNumber = number(sbp);
    if ((age && (ageNumber === null || !Number.isInteger(ageNumber) || ageNumber <= 0)) || (sbp && (sbpNumber === null || sbpNumber <= 0)) || !["yes","no"].includes(ascvd) || !["", "male", "female"].includes(sex) || !["", "yes", "no"].includes(smoker)) return null;
    var updated = Object.assign({}, state.data, {age:age, sbp:sbp, ascvd:ascvd, riskMethod:"", recordedRisk:"", riskJustification:"", manualScore:"", scoreModel:""});
    if (state.data.ascvd !== ascvd) { updated.polyvascular = ""; updated.recurrentEventMaxTherapy = ""; }
    return {age:age, sbp:sbp, sex:sex, smoker:smoker, ascvd:ascvd, recommendation:clinical.classifyRisk(updated)};
  }
  function previewQuickRisk() {
    var output = document.getElementById("quick-risk-output");
    if (!output) return;
    var inputs = quickRiskInputs();
    if (!inputs) { output.innerHTML = '<span aria-hidden="true">i</span><p>Complete o revise los datos para valorar el riesgo.</p>'; return; }
    var recommendation = inputs.recommendation;
    var higherAlreadySelected = recommendation.category && ["manual","documented","historic"].includes(state.data.riskMethod) && riskRanks[state.data.recordedRisk] > riskRanks[recommendation.category];
    output.innerHTML = recommendation.category ? '<span aria-hidden="true">i</span><p><strong>Recomendación: riesgo ' + escaped(recommendation.label.toLowerCase()) + ' como mínimo.</strong> ' + escaped(recommendation.reason) + (higherAlreadySelected ? ' Al aplicar, se conservará la categoría superior indicada por el profesional.' : ' Al aplicar, se actualizará la selección.') + '</p>' : '<span aria-hidden="true">i</span><p><strong>No se puede recomendar una categoría automáticamente.</strong> Revise los antecedentes o seleccione una categoría conocida después de aplicar los datos.</p>';
  }
  function applyQuickRisk() {
    var inputs = quickRiskInputs();
    if (!inputs) {
      document.getElementById("quick-risk-error").textContent = "Revise la edad, la presión arterial y el antecedente cardiovascular.";
      return;
    }
    var d = state.data;
    var oldCategory = d.recordedRisk, oldMethod = d.riskMethod;
    var keepProfessional = ["manual","documented","historic"].includes(oldMethod) && riskRanks[oldCategory] && (!inputs.recommendation.category || riskRanks[oldCategory] > riskRanks[inputs.recommendation.category]);
    if (d.ascvd !== inputs.ascvd) { d.polyvascular = ""; d.recurrentEventMaxTherapy = ""; }
    d.ascvd = inputs.ascvd;
    d.age = d.scoreAge = inputs.age;
    d.sbp = d.scoreSbp = inputs.sbp;
    d.quickSex = inputs.sex;
    d.quickSmoker = inputs.smoker;
    if (!keepProfessional) { d.recordedRisk = inputs.recommendation.category || ""; d.riskMethod = inputs.recommendation.category ? "clinical" : ""; d.riskJustification = ""; }
    d.manualScore = ""; d.scoreModel = ""; state.calculatorOpen = false;
    state.quickRiskReviewed = true; state.selectedStrategy = null; state.selectedDose = null;
    closeModal(); render();
  }
  var majorFactorOptions = [
    ["age", "Edad avanzada, según valoración clínica (sin corte definido para este recuento)"],
    ["hypertension", "Hipertensión arterial"],
    ["dyslipidemia", "Dislipemia"],
    ["smoking", "Tabaquismo"],
    ["obesity", "Obesidad"]
  ];
  function openMajorFactors() {
    var saved = state.data.majorFactorSelections || [];
    var choices = majorFactorOptions.map(function (entry) { return '<label class="safety-checkbox"><input type="checkbox" name="major-factor" value="' + entry[0] + '"' + (saved.includes(entry[0]) ? ' checked' : '') + '><span>' + entry[1] + '</span></label>'; }).join("");
    openModal('<div class="modal-body"><button class="modal-close" type="button" data-action="close-modal" aria-label="Cerrar">×</button><h2>Factores de riesgo mayores</h2><p>Marque los factores presentes. El riesgo cardiovascular aumenta con la edad, pero la guía ESC / EASD 2019 no establece una edad concreta para contarla entre estos factores; valore su relevancia individualmente.</p><p>La guía menciona DM1 &lt;35 años y DM2 &lt;50 años entre las condiciones de riesgo moderado cuando la diabetes dura menos de 10 años y no hay otros factores. Esos límites no definen por sí solos el factor edad de este recuento.</p>' + choices + '<p><a href="https://doi.org/10.1093/eurheartj/ehz486" target="_blank" rel="noopener">Guía ESC / EASD 2019 ↗</a></p><div class="modal-actions"><button class="button button-secondary" type="button" data-action="close-modal">Cancelar</button><button class="button button-primary" type="button" data-action="apply-major-factors">Aplicar recuento</button></div></div>');
    modal.setAttribute("aria-label", "Factores de riesgo mayores");
  }
  function openUsage(includeMessage, message) {
    openModal('<div class="modal-body"><button class="modal-close" type="button" data-action="close-modal" aria-label="Cerrar">×</button><h2>Uso profesional y fuentes</h2>' + (message ? '<aside class="clinical-note"><span aria-hidden="true">✓</span><p>' + message + '</p></aside>' : "") + '<p>LipiMed es una herramienta personal de apoyo a la decisión clínica destinada exclusivamente a profesionales sanitarios. No sustituye el juicio clínico, las guías, la indicación autorizada ni la ficha técnica vigente.</p><h3>Referencias de esta versión</h3><ol class="reference-list"><li><a href="https://secardiologia.es/images/2024/Gu%C3%ADas/Guia-ESC-2025-actualizacio%CC%81n-manejo-dislipemias.pdf" target="_blank" rel="noopener">SEC · Actualización 2025 de la Guía ESC 2019 sobre el manejo de las dislipemias ↗</a> — fuente prioritaria de reglas clínicas.</li><li><a href="https://academic.oup.com/eurheartj/article/41/1/111/5556353" target="_blank" rel="noopener">ESC/EAS 2019 Guidelines ↗</a> y <a href="https://doi.org/10.1093/eurheartj/ehaf190" target="_blank" rel="noopener">Focused Update 2025 ↗</a> — complemento europeo.</li><li><a href="https://doi.org/10.1136/bmj.326.7404.1423" target="_blank" rel="noopener">Law et al. · Reducción media por estatina y dosis ↗</a>. Las simulaciones de cambio son aproximaciones poblacionales.</li><li><a href="https://cima.aemps.es" target="_blank" rel="noopener">AEMPS/CIMA ↗</a> — fichas técnicas y posologías enlazadas en cada alternativa.</li></ol><p class="field-hint">Versión clínica ' + window.LipiMedData.clinicalVersion + ' · última revisión documental ' + window.LipiMedData.clinicalReview + '.</p></div>');
    modal.querySelector(".modal-body").insertAdjacentHTML("beforeend", '<p><a href="../politica-de-uso/" target="_blank" rel="noopener">Política de uso de MedKit</a> · <a href="../contacto/" target="_blank" rel="noopener">Contacto</a></p>');
  }
  function openReset() { openModal('<div class="modal-body"><button class="modal-close" type="button" data-action="close-modal" aria-label="Cerrar">×</button><h2>¿Iniciar un caso nuevo?</h2><p>Se borrarán los datos del caso actual.</p><div class="modal-actions"><button class="button button-secondary" type="button" data-action="close-modal">Cancelar</button><button class="button button-primary" type="button" data-action="confirm-reset">Sí, borrar caso</button></div></div>'); }
  function openEgfr() {
    openModal('<div class="modal-body"><button class="modal-close" type="button" data-action="close-modal" aria-label="Cerrar">×</button><h2>Calcular TFGe</h2><p>CKD-EPI 2021 para personas adultas, sin coeficiente racial. No permite diagnosticar ERC con una determinación aislada.</p><div class="form-grid"><label class="field"><span>Creatinina sérica</span><span class="input-with-unit"><input id="calc-creatinine" inputmode="decimal" type="number" step="any" min="0" value="' + value("calculatorCreatinine") + '"><span class="input-unit">mg/dL</span></span></label><label class="field"><span>Edad</span><span class="input-with-unit"><input id="calc-age" inputmode="numeric" type="number" min="18" value="' + value("age") + '"><span class="input-unit">años</span></span></label>' + selectField("calc-sex", "Sexo para ecuación", [["female", "Femenino"], ["male", "Masculino"]]) + '</div><div id="egfr-output" class="clinical-note" style="margin-top:1rem"><span aria-hidden="true">i</span><p>Introduzca los datos y calcule.</p></div><div class="modal-actions"><button class="button button-secondary" type="button" data-action="close-modal">Cerrar</button><button class="button button-primary" type="button" data-action="calculate-egfr">Calcular y trasladar</button></div></div>');
  }
  function calculateEgfr() {
    var cr = document.getElementById("calc-creatinine").value;
    var age = document.getElementById("calc-age").value;
    var sex = modal.querySelector('[data-field="calc-sex"]').value;
    var result = clinical.calculateEgfr2021(cr, age, sex);
    var output = document.getElementById("egfr-output");
    if (result === null) { output.innerHTML = '<span aria-hidden="true">!</span><p>Revise creatinina, edad y sexo.</p>'; return; }
    output.innerHTML = '<span aria-hidden="true">✓</span><p><strong>TFGe estimada: ' + result + ' mL/min/1,73 m² · ' + clinical.egfrCategory(result) + '.</strong> Revise el contexto clínico antes de trasladar el resultado.</p>';
    state.data.egfr = state.data.scoreEgfr = String(result);
    state.data.egfrBand = result >= 60 ? "ge60" : "less60";
    state.data.age = state.data.scoreAge = age;
    state.data["calc-sex"] = state.data.scoreSex = sex;
    state.data.calculatorCreatinine = cr;
    state.data.manualScore = ""; state.data.scoreModel = ""; state.calculatorOpen = false;
    state.selectedStrategy = null; state.selectedDose = null;
  }
  function copySummary(text) {
    if (!text) return;
    var done = function () { actionMessage.textContent = "Resumen copiado al portapapeles. Revíselo antes de incorporarlo a la HCE."; };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done).catch(function () { actionMessage.textContent = "No se pudo acceder al portapapeles."; });
    else { actionMessage.textContent = "El portapapeles requiere un contexto seguro (HTTPS)."; }
  }

  document.addEventListener("input", function (event) { if (/^quick-(age|sex|smoker|sbp|ascvd)$/.test(event.target.id || "")) previewQuickRisk(); if (event.target.dataset.field) updateField(event.target); });
  document.addEventListener("change", function (event) {
    if (/^quick-(age|sex|smoker|sbp|ascvd)$/.test(event.target.id || "")) previewQuickRisk();
    if (event.target.dataset.interactionDrug) { var id = event.target.dataset.interactionDrug; state.interactionDraft = (state.interactionDraft || []).filter(function (value) { return value !== id; }); if (event.target.checked) state.interactionDraft.push(id); modal.querySelectorAll('[data-interaction-drug]').forEach(function (input) { if (input.dataset.interactionDrug === id) input.checked = event.target.checked; }); return; }
    if (event.target.dataset.field) { updateField(event.target); if (state.step === 4 && event.target.type === "checkbox" && event.target.dataset.field !== "safetyReviewed") render(); }
  });
  document.addEventListener("click", function (event) {
    var actionTarget = event.target.closest("[data-action]");
    if (!actionTarget) return;
    var action = actionTarget.dataset.action;
    if (action === "go-step") { var index = Number(actionTarget.dataset.step); if (index <= state.step || (index === state.step + 1 && isStepValid(state.step))) { state.step = index; try { history.pushState({ lipiStep: state.step }, "", "#paso-" + (state.step + 1)); } catch (error) {} showScreen(); } }
    if (action === "open-info") openInfo(actionTarget.dataset.topic);
    if (action === "open-quick-risk") openQuickRisk();
    if (action === "apply-quick-risk") applyQuickRisk();
    if (action === "open-interactions") { state.interactionDraft = (state.data.interactingDrugs || []).slice(); state.interactionOption = Number(actionTarget.dataset.index); openInteractions(); }
    if (action === "clear-interactions") { state.interactionDraft = []; openInteractions(); }
    if (action === "apply-interactions") { state.data.interactingDrugs = (state.interactionDraft || []).slice(); state.selectedDose = null; closeModal(); showScreen(); }
    if (action === "open-major-factors") openMajorFactors();
    if (action === "apply-major-factors") { var chosen = Array.from(modal.querySelectorAll('input[name="major-factor"]:checked')).map(function (input) { return input.value; }); state.data.majorFactorSelections = chosen; state.data.diabetesMajorFactors = String(chosen.length); state.data.manualScore = ""; state.data.scoreModel = ""; state.calculatorOpen = false; state.selectedStrategy = null; state.selectedDose = null; closeModal(); render(); }
    if (action === "open-egfr") openEgfr();
    if (action === "calculate-egfr") calculateEgfr();
    if (action === "refresh-risk") { var manual = number(state.data.manualScore); if (manual === null || manual < 0 || manual > 100) { state.data.manualScore = ""; document.getElementById("score-error").textContent = "Introduzca un porcentaje entre 0 y 100."; } else render(); }
    if (action === "calculate-score" && calculateScore(true)) render();
    if (action === "start") { state.step = 0; history.pushState({ lipiStep: 0 }, "", "#paso-1"); showScreen(); }
    if (action === "back-history") { state.step = 1; try { history.pushState({ lipiStep: state.step }, "", "#paso-2"); } catch (error) {} showScreen(); }
    if (action === "go-risk") { state.step = 2; try { history.pushState({ lipiStep: state.step }, "", "#paso-3"); } catch (error) {} showScreen(); }
    if (action === "select-strategy") { state.selectedStrategy = actionTarget.dataset.id; state.selectedDose = null; showScreen(); }
    if (action === "select-dose") { state.selectedDose = Number(actionTarget.dataset.index); showScreen(); }
    if (action === "back-doses") { state.selectedDose = null; showScreen(); }
    if (action === "back-strategies") { state.selectedStrategy = null; state.selectedDose = null; showScreen(); }
    if (action === "copy-summary") copySummary(actionTarget.dataset.summary);
    if (action === "close-modal") { closeModal(); if (state.step === 1) render(); }
    if (action === "confirm-reset") { state = { step: -1, data: { diabetesType: "", currentTreatment: "unknown", currentPcsk9:"none", scoreRegion: "low", egfrBand:"ge60" }, selectedStrategy: null }; closeModal(); showScreen(); }
  });
  nextButton.addEventListener("click", function () { move(true); });
  backButton.addEventListener("click", function () { move(false); });
  var themeButton = document.getElementById("theme-toggle");
  function setTheme(theme) {
    document.documentElement.dataset.theme = theme;
    var label = theme === "dark" ? "Modo claro" : "Modo oscuro";
    document.getElementById("theme-label").textContent = label;
    themeButton.setAttribute("aria-label", "Activar " + label.toLowerCase());
    themeButton.setAttribute("title", "Activar " + label.toLowerCase());
    try { localStorage.setItem("camaco-medkit-theme", theme); } catch (e) {}
  }
  themeButton.addEventListener("click", function () { setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"); });
  document.getElementById("usage-button").addEventListener("click", function () { openUsage(true); });
  document.getElementById("reset-button").addEventListener("click", openReset);
  compactStepsButton.addEventListener("click", function () { stepsRail.classList.toggle("is-open"); compactStepsButton.setAttribute("aria-expanded", stepsRail.classList.contains("is-open") ? "true" : "false"); });
  document.getElementById("close-steps").addEventListener("click", function () { closeSteps(); compactStepsButton.focus(); });
  document.addEventListener("keydown", function (event) { if (event.key === "Escape" && stepsRail.classList.contains("is-open")) { closeSteps(); compactStepsButton.focus(); } });
  window.addEventListener("popstate", function (event) { if (event.state && Number.isInteger(event.state.lipiStep)) { state.step = event.state.lipiStep; showScreen(); } });
  var savedTheme; try { savedTheme = localStorage.getItem("camaco-medkit-theme"); } catch (e) {}
  setTheme(savedTheme || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
  try { history.replaceState({ lipiStep: state.step }, "", "#paso-1"); } catch (error) {}
  render();
  if (openUsageOnLoad) openUsage(true);
})();
