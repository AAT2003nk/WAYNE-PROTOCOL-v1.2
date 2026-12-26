# Nutrition Protocol · metodología y límites (RC9)

## Qué resuelve

No existe una cifra diaria universal a partir de una edad o de un peso. Una estimación del gasto se distingue de una indicación de ingesta. El objetivo deportivo, el gasto de ejercicio, el trabajo, la recuperación, la disponibilidad energética, la salud y los cambios de peso requieren interpretación individual. La app registra datos y facilita una revisión; no prescribe una dieta ni compensa ejercicio con alimentos.

## Referencia energética

1. **Reposo:** versión redondeada de la ecuación de Mifflin–St Jeor (peso real, altura, edad, coeficiente fisiológico). La investigación de 1990 obtuvo la ecuación en adultos de 19–78 años; esta implementación usa ese intervalo de forma conservadora. La estimación se presenta aproximada a centenas de kcal/día, no como medición.
2. **Actividad:** escenarios de PAL inspirados en los valores poblacionales de EFSA (1,4, 1,6, 1,8 y 2,0). El usuario selecciona actividad de todo el día, no frecuencia/intensidad de sesiones. Los intervalos son escenarios ilustrativos que se redondean hacia fuera; no son intervalos estadísticos ni límites de ingesta, y el gasto real puede quedar fuera.
3. **Ámbito:** como decisión conservadora del producto, no se produce una cifra automática en menores, edades fuera de la muestra, contexto clínico desconocido/especial, IMC fuera de 18,5–29,9 o carga física muy elevada. El IMC solo se usa como criterio interno de incertidumbre para esta función, no como diagnóstico ni puntuación; esto no significa que la ecuación de reposo sea inválida para todas las personas con obesidad. En particular, una revisión sistemática en adultos con sobrepeso/obesidad observó error de reposo superior al 10 % en aproximadamente una cuarta parte de las personas evaluadas con Mifflin y no identificó predicciones del gasto total suficientemente precisas. La calorimetría indirecta mide gasto en reposo y puede aportar una base más sólida cuando es indicada por un profesional; no mide por sí sola el gasto de todo el día.
4. **Sin dieta automática:** no se resta un porcentaje ni se aplica una cantidad fija, no hay cálculo de ingesta objetivo, fecha de llegada a un peso, déficit diario, conversión de pasos a calorías ni ajustes automáticos de macros. Tampoco se utiliza el metabolismo basal como mínimo universal de ingesta.

La pantalla de notas profesionales permite guardar indicaciones ya acordadas o resultados medidos y una fecha de revisión, sin convertir esos números en límites, recompensas ni instrucciones. No verifica que el contenido provenga de un profesional. Una evaluación clínica individual sigue siendo necesaria cuando corresponde. El software no calcula disponibilidad energética ni diagnostica REDs; no dispone de datos válidos suficientes para ello.

## Datos observados, no supuestos

- El valor cero válido es distinto de un valor desconocido. Se muestra la suma de kcal presentes, no la ingesta total si faltan comidas o nutrientes.
- Un alimento nuevo incluye el origen (dato manual/BASIC, etiqueta por ración u Open Food Facts). Una etiqueta introducida o un dato de comunidad no equivale a una validación independiente. Comprueba el envase y la unidad antes de registrar.
- El resumen de 14 días describe días con alguna entrada y número de entradas que tienen kcal, sin deducir días completos, adherencia, metabolismo o grasa perdida.
- La variación de peso se calcula entre las medianas de dos ventanas locales consecutivas de siete días, solo si existen al menos dos fechas distintas en cada una. Usa el último dato de cada fecha, no presupone pesajes no realizados y no aconseja frecuencia ni recortes. La variación de peso no es una medición de composición corporal; factores como líquidos y glucógeno pueden influir.
- La meta automática de RC8 o anterior se conserva archivada en la copia de datos como `profile.previousEstimate`; no se reactiva aunque previamente estuviera confirmada. Se mantiene la misma clave de almacenamiento, el perfil, las comidas, macros y el resto de datos. El selector antiguo de actividad se deja sin definir porque los niveles previos se basaban en frecuencia de entrenamiento.

## Evidencia consultada

- Mifflin MD et al. (1990). *A new predictive equation for resting energy expenditure in healthy individuals*. American Journal of Clinical Nutrition 51(2), 241–247. [PubMed 2305711](https://pubmed.ncbi.nlm.nih.gov/2305711/).
- Madden AM, Mulrooney HM, Shah S (2016). *Estimation of energy expenditure using prediction equations in overweight and obese adults: a systematic review*. [PubMed 26923904](https://pubmed.ncbi.nlm.nih.gov/26923904/).
- Academy of Nutrition and Dietetics. [Adult weight management: Assess energy needs](https://www.andeal.org/template.cfm?highlight=AWM+assessment&home=1&key=4341&template=guide_summary). Prioriza medir el gasto en reposo por calorimetría indirecta cuando se dispone de ella.
- EFSA NDA Panel (2013). *Scientific Opinion on Dietary Reference Values for energy*. [DOI 10.2903/j.efsa.2013.3005](https://doi.org/10.2903/j.efsa.2013.3005). Referencias de energía poblacionales y actividad física.
- NIDDK/National Institutes of Health. [About the Body Weight Planner](https://www.niddk.nih.gov/health-information/weight-management/body-weight-planner). Las estimaciones de cambio ponderal dependen del contexto y no sustituyen orientación médica; el presente proyecto no implementa ni reproduce ese modelo.
- NICE NG246 (2025). [Physical activity and diet](https://www.nice.org.uk/guidance/ng246/chapter/Physical-activity-and-diet). Enfoque individual, balance nutricional, apoyo y seguimiento; las intervenciones muy restrictivas requieren evaluación y supervisión apropiada.
- Mountjoy M et al. (2023). [Consenso IOC sobre deficiencia energética relativa en el deporte](https://bjsm.bmj.com/content/57/17/1073). La baja disponibilidad energética puede afectar la salud, la recuperación y el rendimiento en ambos sexos.

## Validación pendiente

El cálculo informativo no es un modelo clínicamente validado. Los criterios de bloqueo, redondeo y ventanas semanales son decisiones de diseño conservadoras. Antes de vender planes de nutrición, revisar con un dietista-nutricionista y un equipo sanitario cualificado el ámbito, las contraindicaciones, la seguridad, la privacidad y la evaluación clínica del producto. Las pruebas automatizadas verifican casos de cálculo, exclusiones, entradas faltantes, migración, registro y regresiones; no equivalen a certificación médica ni pruebas clínicas.
