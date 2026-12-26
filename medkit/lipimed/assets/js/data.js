(function (root) {
  "use strict";

  root.LipiMedData = {
    clinicalVersion: "0.8.0",
    clinicalReview: "26-12-2026",
    references: {
      sec2025: "SEC. Actualización 2025 de la Guía ESC 2019 sobre el manejo de las dislipemias.",
      esc2025: "ESC/EAS. 2025 Focused Update of the 2019 ESC/EAS Guidelines for the management of dyslipidaemias. doi:10.1093/eurheartj/ehaf190.",
      cima: "AEMPS/CIMA. Fichas técnicas vigentes de los medicamentos citados."
    },
    interactionDrugs: [
      {id:"amiodarona", label:"Amiodarona"}, {id:"claritromicina", label:"Claritromicina"},
      {id:"ciclosporina", label:"Ciclosporina"}, {id:"gemfibrozilo", label:"Gemfibrozilo"},
      {id:"cumarinas", label:"Anticoagulantes cumarínicos (p. ej., acenocumarol o warfarina)"},
      {id:"glecaprevir", label:"Glecaprevir/pibrentasvir"}, {id:"colestiramina", label:"Colestiramina"},
      {id:"itraconazol", label:"Itraconazol"}, {id:"boceprevir", label:"Boceprevir"}, {id:"diltiazem", label:"Diltiazem"},
      {id:"simva40", label:"Simvastatina concomitante hasta 40 mg/día"}, {id:"simvaover40", label:"Simvastatina concomitante >40 mg/día"},
      {id:"fusidico", label:"Ácido fusídico sistémico"}, {id:"colchicina", label:"Colchicina"}, {id:"rifampicina", label:"Rifampicina"},
      {id:"antiacidos", label:"Antiácidos con aluminio y magnesio"}, {id:"pomelo", label:"Zumo de pomelo"}
    ],
    interactionRules: [
      {ingredient:"Simvastatina", drug:"amiodarona", severity:"ajuste", maxDose:20, advice:"No superar 20 mg/día de simvastatina; valorar riesgo muscular.", source:"https://cima.aemps.es/cima/dochtml/ft/64249/FT_64249.html"},
      {ingredient:"Simvastatina", drug:"claritromicina", severity:"contraindicada", advice:"No administrar conjuntamente. Si el antibiótico es imprescindible, revisar la suspensión temporal de simvastatina y la ficha técnica.", source:"https://cima.aemps.es/cima/dochtml/ft/64249/FT_64249.html"},
      {ingredient:"Simvastatina", drug:"itraconazol", severity:"contraindicada", advice:"No administrar conjuntamente. Si el antifúngico es imprescindible, revisar la suspensión temporal de simvastatina.", source:"https://cima.aemps.es/cima/dochtml/ft/64249/FT_64249.html"},
      {ingredient:"Simvastatina", drug:"boceprevir", severity:"contraindicada", advice:"No administrar conjuntamente por riesgo de miopatía.", source:"https://cima.aemps.es/cima/dochtml/ft/64249/FT_64249.html"},
      {ingredient:"Simvastatina", drug:"diltiazem", severity:"ajuste", maxDose:20, advice:"No superar 20 mg/día de simvastatina durante la asociación.", source:"https://cima.aemps.es/cima/dochtml/ft/64249/FT_64249.html"},
      {ingredient:"Simvastatina", drug:"fusidico", severity:"grave", advice:"La ficha indica suspender simvastatina durante el tratamiento sistémico y revisar el intervalo antes de reintroducirla.", source:"https://cima.aemps.es/cima/dochtml/ft/64249/FT_64249.html"},
      {ingredient:"Simvastatina", drug:"colchicina", severity:"moderada", advice:"Vigilar síntomas musculares, en especial si hay insuficiencia renal.", source:"https://cima.aemps.es/cima/dochtml/ft/64249/FT_64249.html"},
      {ingredient:"Simvastatina", drug:"rifampicina", severity:"moderada", advice:"Puede disminuir la eficacia de simvastatina; valorar alternativas y control clínico.", source:"https://cima.aemps.es/cima/dochtml/ft/64249/FT_64249.html"},
      {ingredient:"Simvastatina", drug:"ciclosporina", severity:"contraindicada", advice:"No administrar conjuntamente por riesgo de miopatía y rabdomiólisis.", source:"https://cima.aemps.es/cima/dochtml/ft/64249/FT_64249.html"},
      {ingredient:"Simvastatina", drug:"gemfibrozilo", severity:"contraindicada", advice:"No administrar conjuntamente por riesgo de miopatía y rabdomiólisis.", source:"https://cima.aemps.es/cima/dochtml/ft/64249/FT_64249.html"},
      {ingredient:"Simvastatina", drug:"pomelo", severity:"grave", advice:"Evitar el consumo de zumo de pomelo durante el tratamiento con simvastatina.", source:"https://cima.aemps.es/cima/dochtml/ft/64249/FT_64249.html"},
      {ingredient:"Rosuvastatina", drug:"ciclosporina", severity:"contraindicada", advice:"No administrar conjuntamente; aumenta la exposición a rosuvastatina.", source:"https://cima.aemps.es/cima/dochtml/ft/77697/FT_77697.html"},
      {ingredient:"Rosuvastatina", drug:"gemfibrozilo", severity:"grave", maxDose:20, advice:"No se recomienda la combinación; rosuvastatina 40 mg está contraindicada con fibratos. Revise alternativas y ficha técnica.", source:"https://cima.aemps.es/cima/dochtml/ft/77697/FT_77697.html"},
      {ingredient:"Rosuvastatina", drug:"cumarinas", severity:"moderada", advice:"Controlar el INR al iniciar, modificar o suspender rosuvastatina.", source:"https://cima.aemps.es/cima/dochtml/ft/77697/FT_77697.html"},
      {ingredient:"Simvastatina", drug:"cumarinas", severity:"moderada", advice:"Controlar el INR antes del inicio y tras cambios de dosis o suspensión.", source:"https://cima.aemps.es/cima/dochtml/ft/64249/FT_64249.html"},
      {ingredient:"Atorvastatina", drug:"glecaprevir", severity:"contraindicada", advice:"No administrar atorvastatina con glecaprevir/pibrentasvir.", source:"https://cima.aemps.es/cima/dochtml/ft/76512/FichaTecnica_76512.html"},
      {ingredient:"Atorvastatina", drug:"claritromicina", severity:"grave", advice:"Considerar alternativas; si la asociación es necesaria, revisar la dosis y vigilar toxicidad muscular según ficha técnica.", source:"https://cima.aemps.es/cima/dochtml/ft/76512/FichaTecnica_76512.html"},
      {ingredient:"Atorvastatina", drug:"itraconazol", severity:"grave", advice:"Evitar si es posible; si se necesita la asociación, revisar dosis y vigilar toxicidad muscular.", source:"https://cima.aemps.es/cima/dochtml/ft/76512/FichaTecnica_76512.html"},
      {ingredient:"Atorvastatina", drug:"boceprevir", severity:"ajuste", maxDose:20, advice:"No superar 20 mg/día de atorvastatina; iniciar con dosis inferior y monitorizar.", source:"https://cima.aemps.es/cima/dochtml/ft/76512/FichaTecnica_76512.html"},
      {ingredient:"Atorvastatina", drug:"amiodarona", severity:"moderada", advice:"Considerar una dosis máxima menor y seguimiento clínico por riesgo de toxicidad muscular.", source:"https://cima.aemps.es/cima/dochtml/ft/76512/FichaTecnica_76512.html"},
      {ingredient:"Atorvastatina", drug:"pomelo", severity:"moderada", advice:"Evitar cantidades importantes de zumo de pomelo; revisar la ficha técnica.", source:"https://cima.aemps.es/cima/dochtml/ft/76512/FichaTecnica_76512.html"},
      {ingredient:"Atorvastatina", drug:"gemfibrozilo", severity:"moderada", advice:"Valorar alternativas y vigilar toxicidad muscular; revisar dosis inicial según ficha técnica.", source:"https://cima.aemps.es/cima/dochtml/ft/76512/FichaTecnica_76512.html"},
      {ingredient:"Ácido bempedoico", drug:"gemfibrozilo", severity:"moderada", advice:"Vigilar triglicéridos y cHDL a las cuatro semanas y periódicamente durante el uso con fibratos.", source:"https://cima.aemps.es/cima/dochtml/ft/1201425002/FT_1201425002.html"},
      {ingredient:"Ácido bempedoico", drug:"simva40", severity:"ajuste", advice:"Limitar simvastatina habitualmente a 20 mg/día; hasta 40 mg solo en los supuestos excepcionales descritos en la ficha. Vigilar síntomas musculares.", source:"https://cima.aemps.es/cima/dochtml/ft/1201425002/FT_1201425002.html"},
      {ingredient:"Ácido bempedoico", drug:"simvaover40", severity:"contraindicada", advice:"No administrar ácido bempedoico con simvastatina a dosis superiores a 40 mg/día.", source:"https://cima.aemps.es/cima/dochtml/ft/1201425002/FT_1201425002.html"},
      {ingredient:"Ezetimiba", drug:"colestiramina", severity:"ajuste", advice:"Administrar ezetimiba al menos 2 horas antes o 4 horas después del secuestrante.", source:"https://cima.aemps.es/cima/dochtml/ft/91394/FT_91394.html"},
      {ingredient:"Ezetimiba", drug:"antiacidos", severity:"sin-relevancia", advice:"El estudio no encontró un efecto clínicamente relevante sobre la biodisponibilidad de ezetimiba.", source:"https://cima.aemps.es/cima/dochtml/ft/91394/FT_91394.html"},
      {ingredient:"Rosuvastatina", drug:"antiacidos", severity:"ajuste", advice:"La ficha indica menor reducción de la exposición si el antiácido se toma 2 horas después de rosuvastatina; relevancia clínica no establecida.", source:"https://cima.aemps.es/cima/dochtml/ft/77697/FT_77697.html"},
      {ingredient:"Ezetimiba", drug:"ciclosporina", severity:"moderada", advice:"Extremar precaución y monitorizar las concentraciones de ciclosporina.", source:"https://cima.aemps.es/cima/dochtml/ft/91394/FT_91394.html"},
      {ingredient:"Ezetimiba", drug:"cumarinas", severity:"moderada", advice:"Vigilar el INR al añadir ezetimiba a un anticoagulante cumarínico.", source:"https://cima.aemps.es/cima/dochtml/ft/91394/FT_91394.html"}
    ],
    strategyCatalog: [
      {
        id: "low-statin", title: "Estatina de baja intensidad", short: "EBI", reduction: 24,
        options: [
          { name:"Pravastatina", dose:"10 mg por vía oral cada 24 h", reduction:20, url:"https://cima.aemps.es/cima/publico/lista.html?principioActivo=pravastatina" },
          { name:"Pravastatina", dose:"20 mg por vía oral cada 24 h", reduction:24, url:"https://cima.aemps.es/cima/publico/lista.html?principioActivo=pravastatina" },
          { name:"Simvastatina", dose:"10 mg por vía oral cada 24 h", reduction:27, url:"https://cima.aemps.es/cima/publico/lista.html?principioActivo=simvastatina" }
        ]
      },
      {
        id: "moderate-statin",
        title: "Estatina de intensidad moderada",
        short: "EMI",
        reduction: 30,
        source: "esc2025",
        options: [
          { name:"Simvastatina", dose:"20 mg por vía oral cada 24 h", reduction:32, url:"https://cima.aemps.es/cima/publico/lista.html?principioActivo=simvastatina" },
          { name:"Atorvastatina", dose:"10 mg por vía oral cada 24 h", reduction:37, url:"https://cima.aemps.es/cima/dochtml/ft/76512/FichaTecnica_76512.html" },
          { name:"Simvastatina", dose:"40 mg por vía oral cada 24 h", reduction:37, url:"https://cima.aemps.es/cima/publico/lista.html?principioActivo=simvastatina" },
          { name:"Atorvastatina", dose:"20 mg por vía oral cada 24 h", reduction:43, url:"https://cima.aemps.es/cima/dochtml/ft/76512/FichaTecnica_76512.html" },
          { name:"Rosuvastatina", dose:"5 mg por vía oral cada 24 h", reduction:38, url:"https://cima.aemps.es/cima/publico/lista.html?principioActivo=rosuvastatina" },
          { name:"Rosuvastatina", dose:"10 mg por vía oral cada 24 h", reduction:43, url:"https://cima.aemps.es/cima/publico/lista.html?principioActivo=rosuvastatina" }
        ]
      },
      {
        id: "high-statin",
        title: "Estatina de alta intensidad",
        short: "EAI",
        reduction: 50,
        source: "esc2025",
        options: [
          { name:"Atorvastatina", dose:"40 mg por vía oral cada 24 h", reduction:49, url:"https://cima.aemps.es/cima/dochtml/ft/76512/FichaTecnica_76512.html" },
          { name:"Atorvastatina", dose:"80 mg por vía oral cada 24 h", reduction:55, url:"https://cima.aemps.es/cima/dochtml/ft/76512/FichaTecnica_76512.html" },
          { name:"Rosuvastatina", dose:"20 mg por vía oral cada 24 h", reduction:48, url:"https://cima.aemps.es/cima/publico/lista.html?principioActivo=rosuvastatina" },
          { name:"Rosuvastatina", dose:"40 mg por vía oral cada 24 h", reduction:53, url:"https://cima.aemps.es/cima/publico/lista.html?principioActivo=rosuvastatina" }
        ]
      },
      {
        id: "ezetimibe",
        title: "Ezetimiba",
        short: "EZE",
        reduction: 20,
        source: "esc2025",
        options: [
          { name: "Ezetimiba", dose: "10 mg por vía oral cada 24 h", url: "https://cima.aemps.es/cima/dochtml/ft/91394/FT_91394.html" }
        ]
      },
      {
        id: "bempedoic",
        title: "Ácido bempedoico",
        short: "AB",
        reduction: 23,
        source: "esc2025",
        warnings: ["Revisar antecedentes de hiperuricemia o gota y la ficha técnica vigente."],
        options: [
          { name: "Ácido bempedoico", dose: "180 mg por vía oral cada 24 h", url: "https://cima.aemps.es/cima/dochtml/ft/1201425002/FT_1201425002.html" }
        ]
      },
      {
        id: "low-statin-ezetimibe", title: "Estatina de baja intensidad + ezetimiba", short: "EBI + EZE", reduction: 39,
        options: [
          {name:"Pravastatina + ezetimiba",dose:"10 mg + 10 mg por vía oral cada 24 h",reduction:36,combined:true,url:"https://cima.aemps.es/cima/dochtml/ft/91394/FT_91394.html"},
          {name:"Pravastatina + ezetimiba",dose:"20 mg + 10 mg por vía oral cada 24 h",reduction:39.2,combined:true,url:"https://cima.aemps.es/cima/dochtml/ft/91394/FT_91394.html"},
          {name:"Simvastatina + ezetimiba",dose:"10 mg + 10 mg por vía oral cada 24 h",reduction:41.6,combined:true,url:"https://cima.aemps.es/cima/dochtml/ft/91394/FT_91394.html"}
        ]
      },
      {
        id: "moderate-statin-ezetimibe", title: "Estatina de intensidad moderada + ezetimiba", short: "EMI + EZE", reduction: 49,
        options: [
          {name:"Simvastatina + ezetimiba",dose:"20 mg + 10 mg por vía oral cada 24 h",reduction:45.6,combined:true,url:"https://cima.aemps.es/cima/dochtml/ft/91394/FT_91394.html"},
          {name:"Atorvastatina + ezetimiba",dose:"10 mg + 10 mg por vía oral cada 24 h",reduction:49.6,combined:true,url:"https://cima.aemps.es/cima/dochtml/ft/91394/FT_91394.html"},
          {name:"Atorvastatina + ezetimiba",dose:"20 mg + 10 mg por vía oral cada 24 h",reduction:54.4,combined:true,url:"https://cima.aemps.es/cima/dochtml/ft/91394/FT_91394.html"}
        ]
      },
      {
        id: "ezetimibe-bempedoic",
        title: "Ezetimiba + ácido bempedoico",
        short: "EZE + AB",
        reduction: 38,
        source: "esc2025",
        warnings: ["Confirmar la idoneidad individual y contraindicaciones de ambos componentes."],
        options: [
          { name: "Ezetimiba + ácido bempedoico", dose: "10 mg + 180 mg por vía oral cada 24 h", url: "https://cima.aemps.es/cima/dochtml/ft/1201424002/FT_1201424002.html" }
        ]
      },
      {
        id: "high-statin-ezetimibe",
        title: "Estatina de alta intensidad + ezetimiba",
        short: "EAI + EZE",
        reduction: 60,
        source: "esc2025",
        options: [
          {name:"Atorvastatina + ezetimiba",dose:"40 mg + 10 mg por vía oral cada 24 h",reduction:59.2,combined:true,url:"https://cima.aemps.es/cima/dochtml/ft/91394/FT_91394.html"},
          {name:"Atorvastatina + ezetimiba",dose:"80 mg + 10 mg por vía oral cada 24 h",reduction:64,combined:true,url:"https://cima.aemps.es/cima/dochtml/ft/91394/FT_91394.html"},
          {name:"Rosuvastatina + ezetimiba",dose:"20 mg + 10 mg por vía oral cada 24 h",reduction:58.4,combined:true,url:"https://cima.aemps.es/cima/dochtml/ft/91394/FT_91394.html"},
          {name:"Rosuvastatina + ezetimiba",dose:"40 mg + 10 mg por vía oral cada 24 h",reduction:62.4,combined:true,url:"https://cima.aemps.es/cima/dochtml/ft/91394/FT_91394.html"}
        ]
      },
      {
        id: "pcsk9",
        title: "Anticuerpo monoclonal anti-PCSK9",
        short: "PCSK9 mAb",
        reduction: 60,
        source: "esc2025",
        warnings: ["La selección, indicación, visado/financiación y circuito asistencial se deben verificar localmente."],
        options: [
          { name: "Evolocumab", dose: "140 mg subcutáneo cada 2 semanas o 420 mg una vez al mes", url: "https://cima.aemps.es/cima/dochtml/ft/1151016002/FT_1151016002.html" }
        ]
      }
    ]
  };

  // Interacciones resumidas de las secciones 4.3–4.5 de las fichas enlazadas.
  // La severidad es una clasificación editorial; no implica una clasificación oficial de AEMPS.
  var d = root.LipiMedData;
  var sources = {
    prav: "https://cima.aemps.es/cima/dochtml/ft/69792/FichaTecnica_69792.html",
    pravInr: "https://cima.aemps.es/cima/dochtml/ft/81468/FT_81468.html",
    simva: "https://cima.aemps.es/cima/dochtml/ft/64249/FT_64249.html",
    ator: "https://cima.aemps.es/cima/dochtml/ft/76512/FichaTecnica_76512.html",
    rosu: "https://cima.aemps.es/cima/dochtml/ft/77697/FT_77697.html",
    eze: "https://cima.aemps.es/cima/dochtml/ft/91394/FT_91394.html",
    bemp: "https://cima.aemps.es/cima/dochtml/ft/1201425002/FT_1201425002.html",
    evo: "https://cima.aemps.es/cima/dochtml/ft/1151016002/FT_1151016002.html"
  };
  [
    ["ketoconazol","Ketoconazol"], ["posaconazol","Posaconazol"], ["voriconazol","Voriconazol"],
    ["eritromicina","Eritromicina"], ["telitromicina","Telitromicina"], ["proteasa-vih","Algunos inhibidores de la proteasa del VIH"],
    ["telaprevir","Telaprevir"], ["nefazodona","Nefazodona"], ["cobicistat","Medicamentos que contienen cobicistat"], ["danazol","Danazol"],
    ["amlodipino","Amlodipino"], ["verapamilo","Verapamilo"], ["elbasvir-grazoprevir","Elbasvir/grazoprevir"], ["letermovir","Letermovir"],
    ["fenofibrato","Fenofibrato"], ["otros-fibratos","Otros fibratos, excepto fenofibrato y gemfibrozilo"], ["niacina","Niacina a dosis hipolipemiantes (≥1 g/día)"],
    ["fluconazol","Fluconazol"], ["ribociclib","Ribociclib"], ["palbociclib","Palbociclib"], ["daptomicina","Daptomicina"],
    ["lomitapida","Lomitapida"], ["ticagrelor","Ticagrelor"], ["digoxina","Digoxina"], ["colestipol","Colestipol"],
    ["hiperico","Hierba de San Juan"], ["efavirenz","Efavirenz"], ["anticonceptivos","Anticonceptivos orales"],
    ["sofos-velpa-voxi","Sofosbuvir/velpatasvir/voxilaprevir"], ["atazanavir-ritonavir","Atazanavir/ritonavir"],
    ["inhibidores-transporte","Darolutamida, regorafenib, roxadustat o momelotinib"],
    ["clopidogrel","Clopidogrel"], ["leflunomida","Leflunomida o teriflunomida"], ["probenecid","Probenecid"],
    ["metformina","Metformina"], ["ezetimiba","Ezetimiba"], ["estatinas","Estatinas concomitantes"], ["estatinas-no-simva","Atorvastatina, pravastatina o rosuvastatina concomitante"],
    ["oatp-sustratos","Bosentán, fimasartán, asunaprevir, glecaprevir, grazoprevir o voxilaprevir"],
    ["otros-eze","Dapsona, dextrometorfano, glipizida, tolbutamida, midazolam o cimetidina"]
  ].forEach(function (item) { d.interactionDrugs.push({id:item[0], label:item[1]}); });
  function add(ingredient, drug, severity, advice, source, maxDose, limitSeverity) {
    var entry = {ingredient:ingredient, drug:drug, severity:severity, advice:advice, source:sources[source]};
    if (maxDose) entry.maxDose = maxDose;
    if (limitSeverity) entry.limitSeverity = limitSeverity;
    d.interactionRules.push(entry);
  }
  ["ketoconazol","posaconazol","voriconazol","eritromicina","telitromicina","proteasa-vih","telaprevir","nefazodona","cobicistat","danazol"].forEach(function (id) {
    add("Simvastatina", id, "contraindicada", "No administrar conjuntamente por riesgo de miopatía; si es imprescindible el inhibidor, revisar suspensión temporal y ficha técnica.", "simva");
  });
  ["amlodipino","verapamilo","elbasvir-grazoprevir"].forEach(function (id) { add("Simvastatina", id, "ajuste", "No superar 20 mg/día de simvastatina; revisar riesgo muscular y ficha técnica.", "simva", 20); });
  add("Simvastatina","otros-fibratos","ajuste","No superar 10 mg/día de simvastatina; revisar riesgo de miopatía.","simva",10);
  add("Simvastatina","fenofibrato","moderada","Ambos pueden producir miopatía; valorar beneficio y vigilancia clínica.","simva");
  add("Simvastatina","niacina","moderada","Riesgo muscular; en pacientes asiáticos la ficha desaconseja la asociación a dosis hipolipemiantes.","simva");
  ["fluconazol","ribociclib","palbociclib","daptomicina"].forEach(function (id) { add("Simvastatina",id,"grave","Riesgo de miopatía o rabdomiólisis; revisar alternativas y la recomendación específica de la ficha técnica.","simva"); });
  add("Simvastatina","lomitapida","ajuste","En hipercolesterolemia familiar homocigótica, no superar 40 mg/día de simvastatina.","simva");
  add("Simvastatina","ticagrelor","ajuste","No se recomiendan dosis de simvastatina superiores a 40 mg/día.","simva");

  ["ketoconazol","posaconazol","voriconazol","telitromicina","ciclosporina"].forEach(function (id) { add("Atorvastatina",id,"grave","Evitar si es posible; si es imprescindible, revisar dosis y monitorizar toxicidad muscular según ficha técnica.","ator"); });
  add("Atorvastatina","proteasa-vih","ajuste","El efecto y las recomendaciones varían según el antiviral y su combinación; consultar la tabla de la ficha y vigilar toxicidad muscular.","ator");
  ["eritromicina","diltiazem","verapamilo","fluconazol","colchicina","daptomicina"].forEach(function (id) { add("Atorvastatina",id,"moderada","Valorar riesgo muscular, dosis y seguimiento clínico según la ficha técnica.","ator"); });
  ["fenofibrato","otros-fibratos"].forEach(function (id) { add("Atorvastatina",id,"moderada","Si no puede evitarse la asociación, utilizar la dosis más baja posible de atorvastatina y vigilar toxicidad muscular.","ator"); });
  add("Atorvastatina","fusidico","grave","Si se precisa ácido fusídico sistémico, suspender la estatina durante el tratamiento y revisar la reintroducción.","ator");
  add("Atorvastatina","rifampicina","ajuste","Si no puede evitarse la asociación, administrar simultáneamente y monitorizar eficacia.","ator");
  add("Atorvastatina","cumarinas","moderada","Controlar tiempo de protrombina o INR al inicio, cambio de dosis y suspensión.","ator");
  add("Atorvastatina","digoxina","moderada","Monitorizar al paciente por el ligero aumento de exposición a digoxina.","ator");
  add("Atorvastatina","ezetimiba","moderada","La ficha recomienda monitorización clínica por el posible aumento del riesgo de acontecimientos musculares.","ator");
  add("Atorvastatina","anticonceptivos","moderada","En el estudio aumentó la exposición a noretindrona y etinilestradiol; revisar la ficha y las circunstancias individuales.","ator");
  add("Atorvastatina","antiacidos","leve","La ficha describe menor exposición a atorvastatina con hidróxidos de aluminio y magnesio, sin recomendación específica.","ator");
  ["hiperico","efavirenz"].forEach(function (id) { add("Atorvastatina",id,"moderada","Puede reducir la concentración de atorvastatina; valorar seguimiento de eficacia.","ator"); });
  ["letermovir","elbasvir-grazoprevir"].forEach(function (id) { add("Atorvastatina",id,"ajuste","No superar 20 mg/día de atorvastatina; revisar la asociación concreta y la ficha técnica.","ator",20); });
  add("Atorvastatina","colestipol","leve","La concentración de atorvastatina disminuyó; la ficha describe mayor efecto lipídico con la combinación.","ator");

  add("Pravastatina","fusidico","grave","Si se necesita ácido fusídico sistémico, suspender pravastatina durante el tratamiento y revisar el intervalo de reintroducción.","prav");
  ["gemfibrozilo","fenofibrato","otros-fibratos"].forEach(function (id) { add("Pravastatina",id,"grave","Evitar generalmente la combinación; si es necesaria, controlar síntomas musculares y CK.","prav"); });
  ["colestiramina","colestipol"].forEach(function (id) { add("Pravastatina",id,"ajuste","Administrar pravastatina una hora antes o al menos cuatro horas después de la resina, según ficha.","prav"); });
  add("Pravastatina","ciclosporina","ajuste","La exposición aumenta; la ficha recomienda iniciar con 20 mg/día y ajustar con vigilancia clínica y bioquímica.","prav");
  ["claritromicina","eritromicina"].forEach(function (id) { add("Pravastatina",id,"moderada","Precaución especial y vigilancia de síntomas musculares.","prav"); });
  add("Pravastatina","cumarinas","moderada","Puede variar el INR al iniciar o cambiar dosis; vigilar según ficha técnica del producto.","pravInr");
  add("Pravastatina","antiacidos","sin-relevancia","La ficha no observó diferencias significativas en biodisponibilidad en el estudio con el antiácido una hora antes de pravastatina.","prav");

  add("Rosuvastatina","sofos-velpa-voxi","contraindicada","No administrar conjuntamente por el aumento de exposición y riesgo muscular.","rosu");
  add("Rosuvastatina","fenofibrato","moderada","Puede haber riesgo muscular; rosuvastatina 40 mg está contraindicada con fibratos.","rosu",20,"contraindicada");
  add("Rosuvastatina","otros-fibratos","moderada","Aumenta el riesgo muscular; rosuvastatina 40 mg está contraindicada con fibratos.","rosu",20,"contraindicada");
  add("Rosuvastatina","fusidico","grave","Si se precisa ácido fusídico sistémico, suspender la estatina y revisar el intervalo de reintroducción.","rosu");
  add("Rosuvastatina","atazanavir-ritonavir","ajuste","La ficha pone como ejemplo una dosis máxima de rosuvastatina de 10 mg/día; confirmar la pauta concreta.","rosu",10);
  ["glecaprevir","elbasvir-grazoprevir","inhibidores-transporte","proteasa-vih","clopidogrel","leflunomida","ticagrelor"].forEach(function (id) { add("Rosuvastatina",id,"ajuste","Puede aumentar la exposición y el riesgo muscular; revisar dosis inicial, límite y seguimiento específicos en la ficha.","rosu"); });
  add("Rosuvastatina","niacina","moderada","Las dosis hipolipemiantes pueden aumentar el riesgo de miopatía; valorar vigilancia.","rosu");
  add("Rosuvastatina","ezetimiba","moderada","No se puede descartar interacción farmacodinámica en forma de reacciones adversas; vigilar tolerancia muscular.","rosu");
  add("Rosuvastatina","eritromicina","moderada","Puede disminuir la exposición a rosuvastatina; valorar relevancia clínica y seguimiento.","rosu");
  var gem = d.interactionRules.find(function (rule) { return rule.ingredient === "Rosuvastatina" && rule.drug === "gemfibrozilo"; });
  if (gem) gem.limitSeverity = "contraindicada";

  ["fenofibrato","gemfibrozilo"].forEach(function (id) { add("Ezetimiba",id,"moderada","La seguridad con fibratos no está establecida; valorar riesgo biliar y revisar la ficha.","eze"); });
  add("Ezetimiba","estatinas","moderada","No se observaron interacciones farmacocinéticas importantes; valorar el riesgo muscular y la ficha de la estatina asociada.","eze");
  ["digoxina","otros-eze"].forEach(function (id) { add("Ezetimiba",id,"sin-relevancia","El estudio citado no observó un efecto farmacocinético clínicamente importante para los fármacos indicados.","eze"); });
  add("Ezetimiba","anticonceptivos","sin-relevancia","El estudio citado no observó un efecto farmacocinético clínicamente importante con etinilestradiol y levonorgestrel.","eze");

  add("Ácido bempedoico","fenofibrato","moderada","Vigilar triglicéridos y cHDL a las cuatro semanas y periódicamente durante la asociación con fibratos.","bemp");
  add("Ácido bempedoico","estatinas-no-simva","moderada","Puede aumentar la exposición de estas estatinas; vigilar toxicidad muscular y revisar dosis.","bemp");
  add("Ácido bempedoico","oatp-sustratos","moderada","Puede aumentar la concentración de estos sustratos; revisar la ficha de ambos tratamientos.","bemp");
  add("Ácido bempedoico","probenecid","sin-relevancia","La ficha no considera clínicamente significativos los cambios observados ni modifica la posología.","bemp");
  add("Ácido bempedoico","ezetimiba","sin-relevancia","La ficha no considera clínicamente significativos los cambios observados ni modifica la posología.","bemp");
  add("Ácido bempedoico","metformina","sin-relevancia","La ficha no observó un efecto farmacocinético ni farmacodinámico en el estudio citado.","bemp");
  add("Ácido bempedoico","anticonceptivos","sin-relevancia","La ficha no observó un efecto farmacocinético en el estudio con noretisterona y etinilestradiol.","bemp");
  add("Evolocumab","estatinas","sin-relevancia","En los ensayos, el cambio de aclaramiento no afectó al efecto lipídico; no se exige ajustar la dosis de estatina por esa asociación.","evo");
  d.interactionRules.push({ingredient:"Inclisirán",drug:"estatinas",severity:"sin-relevancia",advice:"Con datos limitados, la ficha no espera interacciones clínicamente significativas con estatinas.",source:"https://cima.aemps.es/cima/dochtml/ft/1201494001/FT_1201494001.html"});
  ["estatinas","ezetimiba","fenofibrato"].forEach(function(id) { d.interactionRules.push({ingredient:"Alirocumab",drug:id,severity:"sin-relevancia",advice:"La ficha describe menor exposición a alirocumab; la reducción de cLDL se mantiene durante el intervalo al administrarlo cada dos semanas.",source:"https://cima.aemps.es/cima/dochtml/ft/1151031002/FT_1151031002.html"}); });
})(typeof window !== "undefined" ? window : globalThis);
