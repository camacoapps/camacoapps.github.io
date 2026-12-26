# LipiMed — referencias clínicas y alcance

**Versión clínica:** 0.8.0
**Última revisión documental:** 26 de diciembre de 2026  
**Ámbito:** apoyo a la decisión clínica para profesionales sanitarios. El contenido no sustituye el juicio clínico, las guías vigentes, la indicación autorizada ni la ficha técnica individual.

## Jerarquía de fuentes

1. **Sociedad Española de Cardiología (SEC).** [Actualización 2025 de la Guía ESC 2019 sobre el manejo de las dislipemias](https://secardiologia.es/images/2024/Gu%C3%ADas/Guia-ESC-2025-actualizacio%CC%81n-manejo-dislipemias.pdf). Es la fuente prioritaria de clasificación, objetivos y orientación terapéutica de esta versión.
2. **ESC/EAS.** [2025 Focused Update of the 2019 ESC/EAS Guidelines for the management of dyslipidaemias](https://doi.org/10.1093/eurheartj/ehaf190). Complementa la fuente SEC y documenta las reducciones medias de cLDL de las estrategias activas.
3. **ESC/EAS.** [2019 ESC/EAS Guidelines for the management of dyslipidaemias](https://doi.org/10.1093/eurheartj/ehz455). Referencia de intensidades de estatinas y estrategia escalonada.
4. **ESC.** [SCORE2 y SCORE2-OP](https://www.escardio.org/guidelines/practice-tools/cvd-prevention-toolbox/score2-and-score2-op-calculators/). Documentación del rango y población diana de los modelos.
5. **AEMPS/CIMA.** Fichas técnicas enlazadas desde cada alternativa farmacológica. Las fichas se consultaron para las posologías y advertencias mostradas; se debe revisar la ficha vigente concreta antes de prescribir.
6. Inker LA, et al. [New Creatinine- and Cystatin C–Based Equations to Estimate GFR without Race](https://doi.org/10.1056/NEJMoa2102953). *N Engl J Med*. 2021;385:1737-1749. Ecuación CKD-EPI 2021 creatinina, sin coeficiente racial.
7. SEC. [Guía ESC 2023 sobre ECV y diabetes](https://secardiologia.es/images/2024/Gu%C3%ADas/Gui%CC%81a_ESC_2023_ECV_y_Diabetes.pdf). Umbrales de SCORE2-Diabetes; estudio original [DOI 10.1093/eurheartj/ehad260](https://doi.org/10.1093/eurheartj/ehad260).
8. SCORE2-OP Working Group. [SCORE2-OP, European Heart Journal 2021](https://doi.org/10.1093/eurheartj/ehab312). Modelo para personas mayores.
9. Law MR et al. [Quantifying effect of statins on LDL cholesterol](https://doi.org/10.1136/bmj.326.7404.1423). BMJ 2003. Medias de reducción por molécula y dosis, no respuesta individual. Consulte siempre la ficha técnica CIMA del producto y la indicación concreta.
10. [Guía ESC / EASD 2019 sobre diabetes y enfermedad cardiovascular](https://doi.org/10.1093/eurheartj/ehz486), tabla 7: edad, hipertensión, dislipemia, tabaquismo y obesidad como factores mayores. La guía no especifica en esa tabla un umbral de edad; la calculadora solicita valoración profesional sin asignarlo automáticamente.
11. ESC. [State-of-the-art lipid-lowering for secondary prevention](https://www.escardio.org/communities/councils/cardiology-practice/scientific-documents-and-publications/ejournal/volume-19/state-of-the-art-lipid-lowering-for-secondary-prevention-focus-on-drug-therapy/): reducción adicional media aproximada del 23% al añadir ezetimiba a estatina. Es una media de estudios, no una predicción individual.
12. CIMA: [inclisirán](https://cima.aemps.es/cima/dochtml/ft/1201494001/FT_1201494001.html), [alirocumab](https://cima.aemps.es/cima/dochtml/ft/1151031002/FT_1151031002.html), [ezetimiba](https://cima.aemps.es/cima/dochtml/ft/91394/FT_91394.html) y [ácido bempedoico](https://cima.aemps.es/cima/dochtml/ft/1201425002/FT_1201425002.html): indicaciones, posología y seguridad. [SEC / ESC 2024, síndromes coronarios crónicos](https://secardiologia.es/images/2023/Gu%C3%ADas/Final_GPC_ESC_2024_SCC.pdf): segundo evento vascular en dos años bajo estatina máxima tolerada.
13. [Declaración científica de la National Lipid Association sobre intolerancia a estatinas](https://www.lipid.org/resource/nla-scientific-statement-on-statin-intolerance-a-new-definition-and-key-considerations-for-ascvd-risk-reduction-in-the-statin-intolerant-patient/): definición complementaria de intolerancia parcial y completa y antecedentes de estatinas probadas.

## Reglas clínicas activas

### Clasificación cardiovascular directa

Las reglas de `assets/js/clinical.js` se asocian a la tabla de categorías de riesgo de la actualización SEC 2025:

- ECVA clínica o documentada por imagen: riesgo muy alto; si hay enfermedad polivascular o eventos vasculares recurrentes con tratamiento basado en estatina a dosis máxima tolerada, riesgo extremo.
- En ERC confirmada, TFGe <30 mL/min/1,73 m²: riesgo muy alto; TFGe 30–59: riesgo alto. Una TFGe aislada no establece por sí sola el diagnóstico de ERC.
- Hipercolesterolemia familiar: riesgo alto; con ECVA u otro factor mayor, riesgo muy alto.
- Diabetes: reglas directas de la tabla SEC 2025 para daño de órgano diana (microalbuminuria, retinopatía o neuropatía), al menos tres factores mayores, DM1 de inicio precoz y larga duración, duración ≥10 años/factor adicional, y subgrupo de corta duración sin otros factores. Un factor mayor ya incluido en el recuento también cumple el criterio de factor adicional para riesgo alto; no debe declararse dos veces. Pueden declararse otros factores no incluidos en el recuento según valoración clínica. La guía ESC/EASD 2019 cita la edad como factor mayor sin fijar un corte para ese recuento; las edades de <35 años para DM1 y <50 años para DM2 son parte de los criterios de riesgo moderado y no un corte del factor edad. La guía ESC de diabetes de 2023 define además daño de órgano diana grave con criterios diferentes de función renal, albuminuria y microangiopatía.
- Factor individual marcadamente elevado: cLDL basal sin tratamiento ≥190 mg/dL, colesterol total sin tratamiento >310 mg/dL o PA ≥180/110 mmHg: riesgo alto. No se usa un valor lipídico obtenido tras iniciar tratamiento para reclasificar el riesgo.
- SCORE2 y SCORE2-OP en personas sin diabetes: bajo <2%, moderado ≥2 a <10%, alto ≥10 a <20%, muy alto ≥20%. Estos son los umbrales de dislipemias, no los umbrales por edad de la guía de prevención. SCORE2-Diabetes usa <5%, 5–<10%, 10–<20% y ≥20% como propone la guía de diabetes de 2023. Cuando coexiste un criterio clínico directo de riesgo más alto, este prevalece. En diabetes, SCORE2-OP se muestra como estimación complementaria y no asigna automáticamente una categoría de riesgo lipídico.

Las reglas se aplican de manera jerárquica. El resultado presenta siempre el motivo determinante y no muestra un porcentaje ficticio cuando la clasificación es clínica directa.

La respuesta sobre tratamiento se solicita antes de la estratificación. En pacientes tratados no se habilitan SCORE2, SCORE2-OP ni SCORE2-Diabetes sobre datos actuales y se ignora cualquier resultado previo de la calculadora. Si no existe clasificación directa, el profesional puede seleccionar una categoría conocida sin introducir referencias: se identifica como categoría indicada por el profesional, no como una estimación calculada. Si no se conoce, se mantienen sin determinar la categoría y el objetivo hasta completar la valoración.

La revisión rápida permite revisar edad, sexo, tabaquismo, presión arterial sistólica y ECVA, junto con los antecedentes ya introducidos de diabetes, ERC e hipercolesterolemia familiar. Muestra una recomendación preliminar al introducir los datos y, al aplicarla, actualiza el selector cuando existe una categoría basada en criterios directos. Aplica exclusivamente las reglas directas ya existentes, por ejemplo ECVA o presión sistólica ≥180 mmHg; no es SCORE ni calcula un porcentaje o una categoría mediante una combinación no validada de edad, sexo y tabaquismo. Si los datos no bastan, no se asigna automáticamente una categoría. Una categoría profesional previa superior al criterio clínico mínimo se conserva; no se permite seleccionar una inferior al mínimo directo. Si se introduce ECVA en esta revisión, se recuerda completar los antecedentes de enfermedad polivascular y eventos recurrentes. No se recomienda suspender la medicación para recalcular el riesgo.

### Objetivos de cLDL

Objetivos implementados desde la figura de objetivos de la actualización SEC 2025:

| Categoría | Objetivo absoluto | Requisito basal implementado |
| --- | --- | --- |
| Bajo | <116 mg/dL | No |
| Moderado | <100 mg/dL | No |
| Alto | <70 mg/dL | reducción ≥50% desde basal si se conoce |
| Muy alto | <55 mg/dL | reducción ≥50% desde basal si se conoce |
| Extremo | <40 mg/dL | reducción ≥50% desde basal si se conoce |

La aplicación respeta el carácter estricto de «<». La reducción adicional se calcula como `max(0, ((cLDL actual − objetivo efectivo) / cLDL actual) × 100)`, donde el objetivo efectivo es el menor del umbral absoluto y el 50% del basal cuando se exige esa reducción y se conoce el basal. Si se desconoce el cLDL basal, no se afirma que se cumpla el requisito de reducción desde basal.

### Estrategias y estimaciones

Las reducciones medias mostradas son las de la figura farmacológica de la actualización SEC/ESC 2025: estatina de intensidad moderada ≈30%, estatina de alta intensidad ≈50%, ezetimiba ≈20%, ácido bempedoico ≈23%, ezetimiba + ácido bempedoico ≈38%, estatina de alta intensidad + ezetimiba ≈60% y anticuerpo anti-PCSK9 ≈60%.

En personas sin tratamiento, la proyección inicial utiliza el cLDL actual como valor no tratado si no se introduce un basal independiente. La indicación farmacológica se diferencia del objetivo, con los umbrales de prevención primaria de SEC 2025 y la condición de optimizar las medidas no farmacológicas. En prevención secundaria y situaciones especiales es necesaria la valoración individual. Las posologías se habilitan después de confirmar la revisión de seguridad.

En pacientes tratados se registran estatina y dosis, ezetimiba, ácido bempedoico, anticuerpo anti-PCSK9, inclisirán y otro tratamiento declarado; se solicitan adherencia, tiempo desde ajuste, tolerancia y dosis máxima tolerada. El selector de anticuerpo anti-PCSK9 comienza en «No recibe» y debe modificarse si el paciente sí lo recibe. La selección de estrategias considera el régimen, evita duplicar ezetimiba o tratamientos dirigidos a PCSK9 y distingue mantener, revisar, incrementar, sustituir y añadir. Cuando procede, presenta primero la posibilidad de aumentar la dosis de la misma estatina y después el cambio a otra de mayor intensidad, antes de la opción de añadir ezetimiba; ello no impone una secuencia rígida ni sustituye la individualización o el tratamiento temprano combinado en situaciones agudas. Si no se conoce la dosis máxima tolerada, propone revisarla. Los medicamentos no caracterizados detienen las propuestas automáticas de adición hasta su conciliación. La confirmación del objetivo absoluto con basal desconocido no implica confirmar la reducción ≥50% desde basal. La respuesta por debajo de lo habitual para la intensidad se señala solo con estatina conocida en monoterapia, adherencia declarada, periodo de evaluación suficiente y basal conocido; no se interpreta como fracaso farmacológico.

La dosis de cualquier estatina actual es obligatoria. Las opciones estructuradas corresponden a pautas diarias; para otra pauta o principio activo se solicita el nombre y la dosis por toma, y se puede indicar la frecuencia. Si esta no se aporta, el resumen la señala como no indicada y no presupone que sea diaria.

En pacientes ya tratados, las simulaciones son escenarios hipotéticos calculados sobre el cLDL actual. Para aumentar o cambiar una estatina conocida se usan las medias por dosis de Law et al. y la razón de efectos residuales: `LDL simulado = LDL actual × (1 − reducción media nueva) / (1 − reducción media actual)`. Esto presupone que el resultado actual refleja una respuesta estable y adherente y que los efectos del tratamiento concomitante permanecen constantes; no recupera ni calcula un basal real ni es una predicción individual validada. Para cambios a menor potencia o combinaciones insuficientemente caracterizadas no se muestra reducción adicional. Se utilizan además medias orientativas para añadir ezetimiba a estatina (23%), bempedoico a estatina (18%) y, en intolerancia a estatinas con ezetimiba, bempedoico (23,5% observado en CLEAR Tranquility); véase [CLEAR Tranquility](https://pubmed.ncbi.nlm.nih.gov/29910030/). Al añadir a estatina, los porcentajes orientativos son evolocumab 59%, alirocumab 75/150 mg cada dos semanas 47%/63%, alirocumab 300 mg mensual 55% e inclisirán 50%. Las cifras de alirocumab proceden de análisis en momentos y poblaciones distintos de la [ficha CIMA](https://cima.aemps.es/cima/dochtml/ft/1151031008/FT_1151031008.html); las de [evolocumab](https://www.nejm.org/doi/full/10.1056/NEJMoa1615664) e [inclisirán](https://www.nejm.org/doi/full/10.1056/NEJMoa1912387) son medias de ensayos. No son resultados garantizados y no se extrapolan a todas las combinaciones. Si se desconoce el basal, no se afirma cumplir la reducción del 50%. El control habitual tras inicio o intensificación se sitúa a las 4–6 semanas, individualizando fármaco y contexto; la estrategia del síndrome coronario agudo no debe retrasarse automáticamente.

Para estatinas individuales se utilizan las medias por dosis de Law et al. (2003), mientras que las cifras de grupo son representativas y no necesariamente iguales a cada dosis. Para las combinaciones con ezetimiba se calcula una simulación `100 × (1 − (1 − reducción_estatina/100) × (1 − 0,20))`. No es una medición ni una predicción validada de la respuesta individual; la respuesta y la interacción reales pueden diferir. El color de las barras indica si la media simulada rebasa el umbral, no una probabilidad de éxito.

En estrategias iniciales, la barra de grupo utiliza la mayor reducción media de las posologías no bloqueadas; se contabilizan solo las no bloqueadas. Las opciones restringidas se muestran deshabilitadas con el motivo incorporado. En pacientes tratados solo se colorea una simulación si existe una reducción incremental incorporada; para las demás no se asigna cumplimiento estimado. Esta selección no equivale a una evaluación integral de seguridad ni de idoneidad individual.

### Calculadora de TFGe

Se implementa CKD-EPI 2021 basada en creatinina: `142 × min(Scr/κ,1)^α × max(Scr/κ,1)^−1.200 × 0.9938^edad × 1.012 [si mujer]`. Se limita a adultos y muestra la categoría G como información auxiliar. No diagnostica ERC con una determinación única.

La TFGe numérica, edad, sexo, presión sistólica y colesterol total sin tratar se comparten entre los campos que recogen el mismo dato y pueden modificarse en cualquiera de ellos. El intervalo de filtrado se actualiza al introducir una TFGe numérica y se comprueba que no haya contradicciones antes de avanzar. Cambiar datos invalida el resultado previo de riesgo, que debe volver a calcularse.

### Seguridad e interacciones

Las contraindicaciones declaradas bloquean únicamente los grupos y dosis contemplados por las reglas implementadas; el resto no debe interpretarse como una relación de tratamientos seguros. La miopatía activa se trata de forma conservadora como motivo para no iniciar estatinas hasta su valoración. Algunas situaciones declaradas bloquean rosuvastatina de 40 mg y la insuficiencia renal grave declarada bloquea todas sus dosis; la ficha usa aclaramiento de creatinina, que no se identifica automáticamente con la TFGe. Véanse las fichas CIMA de [rosuvastatina](https://cima.aemps.es/cima/dochtml/ft/77697/FT_77697.html), [simvastatina](https://cima.aemps.es/cima/dochtml/ft/64249/FT_64249.html) y [atorvastatina](https://cima.aemps.es/cima/dochtml/ft/76512/FichaTecnica_76512.html).

El comprobador de cada posología incluye una selección limitada de pares descritos en fichas AEMPS/CIMA. En combinaciones se presentan las fichas de sus componentes; también debe consultarse la ficha de la combinación concreta. Los niveles de colores son una presentación orientativa de esas recomendaciones, no una clasificación oficial de AEMPS. No cubre todos los medicamentos, dosis, formulaciones ni combinaciones; que un par no aparezca no implica que sea seguro. Una interacción marcada como contraindicada, o una dosis que supera el límite recogido, oculta la posología afectada. La evaluación clínica y la revisión de las fichas vigentes y de una base completa siguen siendo necesarias. La ficha de [ezetimiba](https://cima.aemps.es/cima/dochtml/ft/91394/FT_91394.html) respalda la separación de colestiramina y la vigilancia con cumarínicos y ciclosporina; la de [ácido bempedoico](https://cima.aemps.es/cima/dochtml/ft/1201425002/FT_1201425002.html) recoge precauciones con fibratos. La ficha de [evolocumab](https://cima.aemps.es/cima/dochtml/ft/1151016002/FT_1151016002.html) señala las limitaciones de los estudios de interacción.

## Inclusión, exclusión y límites

- Los datos se mantienen únicamente en memoria de la pestaña. No hay identificadores de pacientes, registro, analítica ni transmisión a terceros.
- SCORE2 se calcula para edades de 40–69 años sin diabetes y SCORE2-OP para 70–89 años con o sin diabetes, sin tratamiento hipolipemiante actual, ECVA ni ERC confirmada ni otros trastornos excluyentes. El modelo original SCORE2-OP incorpora el término diabetes y su interacción con la edad. La actualización SEC / ESC-EAS 2025 reserva la estratificación mediante SCORE2-OP para personas aparentemente sanas sin diabetes: por ello, cuando hay diabetes, la estimación de SCORE2-OP se presenta de forma complementaria y no sustituye ni reduce la categoría determinada por los criterios clínicos de dislipemias. Las pruebas incluyen ejemplos publicados y casos con y sin diabetes para ambos sexos.
- SCORE2-Diabetes se calcula únicamente en DM2 entre 40 y 69 años, sin ECVA ni daño de órgano diana declarado, con TFGe ≥60 y sin ERC confirmada. Es una selección conservadora; se introducen HbA1c en mmol/mol y edad al diagnóstico. No se usa para DM1 ni para DM2 a partir de 70 años. Las pruebas incluyen ejemplos publicados para ambos sexos. La clasificación derivada no reduce una categoría de riesgo establecida por criterios directos.
- Las fórmulas se cotejaron con las publicaciones originales, su documentación y [RiskScorescvd](https://github.com/dvicencio/RiskScorescvd), licencia MIT; no se ha copiado código de ese proyecto. **No existe validación clínica independiente de esta implementación.**
- No se calcula cLDL, no-HDL, IMC ni aclaramiento de creatinina; estos módulos permanecen fuera del flujo clínico hasta validación.
- El checklist de seguridad es mínimo: no sustituye revisión de interacciones, ajuste renal/hepático, contraindicaciones de cada principio activo, indicación, visado/financiación ni conciliación terapéutica.
- No se determinan automáticamente tratamientos ni se evalúa la aptitud de una persona para recibir un medicamento. Las estrategias son comparativas y orientativas.
- Las cifras de reducción son medias poblacionales, no estimaciones individualizadas de eficacia.
- La lista estructurada de estatinas y posologías no es exhaustiva; otros tratamientos requieren conciliación manual. Las simulaciones de cambios y adiciones se limitan a los escenarios descritos anteriormente y no están validadas para un paciente individual. La conciliación de tratamientos previos, los ajustes de función renal/hepática y la evaluación de interacciones siguen siendo parciales: no convierten una opción mostrada en una prescripción segura ni sustituyen la revisión de la ficha vigente. El motor y las decisiones clínicas requieren validación clínica independiente antes de su uso asistencial.

## Pendiente antes de ampliar el motor clínico

1. Validación clínica independiente, revisión de condiciones de uso y ampliación de casos de referencia y límites para SCORE2, SCORE2-OP y SCORE2-Diabetes.
2. Revisión por especialista de las definiciones operativas de factores de riesgo mayores en diabetes y los modificadores de riesgo.
3. Base farmacológica completa, con revisión fecha a fecha de todas las fichas CIMA, ajustes por función renal/hepática, interacciones y circuitos de financiación aplicables en España.
4. Validación clínica prospectiva y revisión regulatoria antes de ampliar recomendaciones individualizadas o presentar la herramienta como producto sanitario.

## Pruebas técnicas

Los escenarios deterministas de reglas y cálculos se prueban mediante `node tests/clinical.test.js`, `node tests/treatment.test.js` y `node tests/ui-flow.test.js`. Estas pruebas verifican software; no constituyen una validación clínica independiente.
