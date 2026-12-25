# LipiMed — referencias clínicas y alcance

**Versión clínica:** 0.6.0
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

La proyección de cLDL se presenta únicamente cuando se declara que no hay tratamiento actual. Nunca suma porcentajes de fármacos y no intenta atribuir una reducción completa a un tratamiento ya activo. Las posologías son enlaces a AEMPS/CIMA y se habilitan solo después de completar el checklist mínimo de seguridad.

Para estatinas individuales se utilizan las medias por dosis de Law et al. (2003), mientras que las cifras de grupo son representativas y no necesariamente iguales a cada dosis. Para las combinaciones con ezetimiba se calcula una simulación `100 × (1 − (1 − reducción_estatina/100) × (1 − 0,20))`. No es una medición ni una predicción validada de la respuesta individual; la respuesta y la interacción reales pueden diferir. El color de las barras indica si la media simulada rebasa el umbral, no una probabilidad de éxito.

En la vista de grupos, la barra utiliza la mayor reducción media de las posologías no bloqueadas por las contraindicaciones declaradas. El grupo aparece en verde si al menos una de esas posologías alcanza el umbral en la simulación; el recuento indica cuántas lo alcanzan. La vista por posología usa su propia reducción y la misma comparación estricta. Se excluyen del recuento las opciones de atorvastatina cuando se declara glecaprevir/pibrentasvir y los grupos bloqueados por las contraindicaciones contempladas. Esta selección no equivale a una evaluación integral de seguridad ni de idoneidad individual. Si el tratamiento actual impide estimar la reducción adicional, no se asigna un resultado de cumplimiento.

### Calculadora de TFGe

Se implementa CKD-EPI 2021 basada en creatinina: `142 × min(Scr/κ,1)^α × max(Scr/κ,1)^−1.200 × 0.9938^edad × 1.012 [si mujer]`. Se limita a adultos y muestra la categoría G como información auxiliar. No diagnostica ERC con una determinación única.

La TFGe numérica, edad, sexo, presión sistólica y colesterol total sin tratar se comparten entre los campos que recogen el mismo dato y pueden modificarse en cualquiera de ellos. El intervalo de filtrado se actualiza al introducir una TFGe numérica y se comprueba que no haya contradicciones antes de avanzar. Cambiar datos invalida el resultado previo de riesgo, que debe volver a calcularse.

### Seguridad e interacciones

Las contraindicaciones declaradas bloquean únicamente los grupos y dosis contemplados por las reglas implementadas; el resto no debe interpretarse como una relación de tratamientos seguros. La miopatía activa se trata de forma conservadora como motivo para no iniciar estatinas hasta su valoración. Algunas situaciones declaradas bloquean rosuvastatina de 40 mg y la insuficiencia renal grave declarada bloquea todas sus dosis; la ficha usa aclaramiento de creatinina, que no se identifica automáticamente con la TFGe. Véanse las fichas CIMA de [rosuvastatina](https://cima.aemps.es/cima/dochtml/ft/77697/FT_77697.html), [simvastatina](https://cima.aemps.es/cima/dochtml/ft/64249/FT_64249.html) y [atorvastatina](https://cima.aemps.es/cima/dochtml/ft/76512/FichaTecnica_76512.html).

El comprobador de cada posología incluye una selección limitada de pares descritos en fichas AEMPS/CIMA. En combinaciones se presentan las fichas de sus componentes; también debe consultarse la ficha de la combinación concreta. Los niveles de colores son una presentación orientativa de esas recomendaciones, no una clasificación oficial de AEMPS. No cubre todos los medicamentos, dosis, formulaciones ni combinaciones; que un par no aparezca no implica que sea seguro. Una interacción marcada como contraindicada, o una dosis que supera el límite recogido, oculta la posología afectada. La evaluación clínica y la revisión de las fichas vigentes y de una base completa siguen siendo necesarias. La ficha de [ezetimiba](https://cima.aemps.es/cima/dochtml/ft/91394/FT_91394.html) respalda la separación de colestiramina y la vigilancia con cumarínicos y ciclosporina; la de [ácido bempedoico](https://cima.aemps.es/cima/dochtml/ft/1201425002/FT_1201425002.html) recoge precauciones con fibratos. La ficha de [evolocumab](https://cima.aemps.es/cima/dochtml/ft/1151016002/FT_1151016002.html) señala las limitaciones de los estudios de interacción.

## Inclusión, exclusión y límites

- Los datos se mantienen únicamente en memoria de la pestaña. No hay identificadores de pacientes, registro, analítica ni transmisión a terceros.
- SCORE2 se calcula para edades de 40–69 años sin diabetes y SCORE2-OP para 70–89 años con o sin diabetes, sin ECVA ni ERC confirmada ni otros trastornos excluyentes. El modelo original SCORE2-OP incorpora el término diabetes y su interacción con la edad. La actualización SEC / ESC-EAS 2025 reserva la estratificación mediante SCORE2-OP para personas aparentemente sanas sin diabetes: por ello, cuando hay diabetes, la estimación de SCORE2-OP se presenta de forma complementaria y no sustituye ni reduce la categoría determinada por los criterios clínicos de dislipemias. Se utilizan lípidos previos a tratamiento. Las pruebas incluyen ejemplos publicados y casos con y sin diabetes para ambos sexos.
- SCORE2-Diabetes se calcula únicamente en DM2 entre 40 y 69 años, sin ECVA ni daño de órgano diana declarado, con TFGe ≥60 y sin ERC confirmada. Es una selección conservadora; se introducen HbA1c en mmol/mol y edad al diagnóstico. No se usa para DM1 ni para DM2 a partir de 70 años. Las pruebas incluyen ejemplos publicados para ambos sexos. La clasificación derivada no reduce una categoría de riesgo establecida por criterios directos.
- Las fórmulas se cotejaron con las publicaciones originales, su documentación y [RiskScorescvd](https://github.com/dvicencio/RiskScorescvd), licencia MIT; no se ha copiado código de ese proyecto. **No existe validación clínica independiente de esta implementación.**
- No se calcula cLDL, no-HDL, IMC ni aclaramiento de creatinina; estos módulos permanecen fuera del flujo clínico hasta validación.
- El checklist de seguridad es mínimo: no sustituye revisión de interacciones, ajuste renal/hepático, contraindicaciones de cada principio activo, indicación, visado/financiación ni conciliación terapéutica.
- No se determinan automáticamente tratamientos ni se evalúa la aptitud de una persona para recibir un medicamento. Las estrategias son comparativas y orientativas.
- Las cifras de reducción son medias poblacionales, no estimaciones individualizadas de eficacia.

## Pendiente antes de ampliar el motor clínico

1. Validación clínica independiente, revisión de condiciones de uso y ampliación de casos de referencia y límites para SCORE2, SCORE2-OP y SCORE2-Diabetes.
2. Revisión por especialista de las definiciones operativas de factores de riesgo mayores en diabetes y los modificadores de riesgo.
3. Base farmacológica completa, con revisión fecha a fecha de todas las fichas CIMA, ajustes por función renal/hepática, interacciones y circuitos de financiación aplicables en España.
4. Validación clínica prospectiva y revisión regulatoria antes de ampliar recomendaciones individualizadas o presentar la herramienta como producto sanitario.

## Pruebas técnicas

Los escenarios deterministas de reglas y cálculos se prueban mediante `node tests/clinical.test.js`. Estas pruebas verifican software; no constituyen una validación clínica independiente.
