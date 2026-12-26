<div align="center">
  <img src="icon.svg" width="112" alt="Emblema de Wayne Protocol">
  <h1>WAYNE PROTOCOL</h1>
  <p><strong>Every rep. Every habit. Every step. Progress.</strong></p>
  <p>Entrenamiento, nutrición y disciplina personal en una sola aplicación web.</p>
  <img src="https://img.shields.io/badge/version-2.4_RC10-00bfa5" alt="Versión 2.4 RC10">
  <img src="https://img.shields.io/badge/platform-Web%20%2F%20PWA-263238" alt="Plataforma web PWA">
  <img src="https://img.shields.io/badge/license-Proprietary-555555" alt="Licencia propietaria">
</div>

## El proyecto

Wayne Protocol convierte el registro cotidiano en un sistema de progreso personal. Su objetivo es reducir el tiempo dedicado a organizar entrenamientos, hábitos y comidas, sin perder el detalle de cada kilogramo, repetición y serie.

La aplicación está diseñada para la web, con una interfaz adaptable a móvil y escritorio. La distribución pública sigue centrada en la web. RC10 prepara la compilación Android de pruebas y conserva la integración móvil experimental para Health Connect (Android) y HealthKit (iOS); La APK se genera con GitHub Actions o Android Studio; no se incluye un binario precompilado en esta entrega.

## Funcionalidades

| Módulo | Capacidades |
| --- | --- |
| Entrenamiento | Series, cargas, repeticiones, rutinas, récords y guías de ejercicios. Hipertrofia BASIC: 4 sesiones de un bloque de 12 semanas. |
| Muscle Protocol | XP y rangos por grupo muscular según las series registradas. No mide hipertrofia real. |
| Nutrición | Registro de comidas, objetivos de macros editables, 16 ideas BASIC, planificador semanal, etiquetas reutilizables, comparación, packs e hidratación. Escáner de productos con diagnóstico de cámara y linterna compatible. |
| Hábitos | Protocolos diarios, rachas y temporizador de concentración. |
| Walk Protocol | Objetivo editable, registro manual, historial de 7 días y puente móvil de solo lectura para Health Connect / Apple Salud (beta nativa). |
| Feedback | Sonidos opcionales, confirmaciones visuales y animaciones de XP. |
| Winter Arc | Modo Caballero Oscuro, centrado en actividad, recuperación y registro de nutrición, sin límites calóricos para completar un día. |
| Perfil | Onboarding, guía rápida, preferencias y copias de seguridad locales. |

## BASIC: planes de referencia

Las cuatro sesiones de hipertrofia se inspiran en un programa profesional histórico de 12 semanas para gimnasio y personas con experiencia. Las series previstas no suman XP; solo las series realizadas y confirmadas cuentan. La carga, el volumen y las técnicas avanzadas se ajustan a cada persona. Las 16 propuestas de comidas son plantillas flexibles, sin porciones ni reducciones energéticas automáticas. Los objetivos de macros se introducen manualmente, a partir de una pauta individual; la aplicación distingue valores ausentes de cero en los nuevos registros.

### Criterios de diseño

- [ACSM, recomendaciones de entrenamiento de fuerza (2026)](https://acsm.org/resistance-training-guidelines-update-2026/): individualizar cargas y volumen; las técnicas avanzadas son opcionales.
- [NICE NG246, enfoques dietéticos (2025)](https://www.nice.org.uk/guidance/ng246): adaptar las intervenciones y mantener el equilibrio nutricional.

Las plantillas no reproducen la pauta energética individual del documento histórico. Las nuevas fichas BASIC tienen indicaciones de ejecución locales; se conservan las ilustraciones existentes cuando corresponden al movimiento.

### Nutrición BASIC · semana y etiquetas

- **Semana tipo:** menú de siete días editable, con desayuno, comida, merienda y cena opcionales. Cargar el ejemplo no registra consumo ni cambia objetivos.
- **Ideas de comidas:** opciones de los documentos históricos, adaptadas sin gramajes fijos, sin metas restrictivas predefinidas y sin recortes automáticos.
- **Etiquetas:** captura manual por 100 g, por 100 ml o por ración del envase, cálculo según cantidad consumida, revisión previa al registro y biblioteca local para reutilizar productos. Las etiquetas por bases distintas no se comparan directamente.
- **Nutrientes:** proteína, hidratos, grasas, azúcares, saturadas, fibra, sal y energía; se distingue cero de desconocido y se informa cuando la cobertura del diario es parcial.
- **Winter Arc:** mantiene sus registros e identidad, pero la comida se considera registrada independientemente de las kcal. Puede marcarse un día de recuperación.

La captura de etiquetas se contrastó con [AESAN: información nutricional](https://aesan.gob.es/seguridad-alimentaria/informacion-alimentaria/informacion-nutricional) y el [Reglamento (UE) 1169/2011](https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX%3A32011R1169). La UI no clasifica los productos como buenos o malos mediante umbrales universales. Los datos de Open Food Facts deben comprobarse en el envase. No se convierte masa a volumen ni se mezclan bases sin datos suficientes.

### Nutrition Protocol · referencia, no prescripción

- La aplicación ya no crea objetivos calóricos automáticos ni muestra un presupuesto restante. El diario conserva los alimentos y macros, incluidos los valores desconocidos, y señala el origen de cada nuevo registro.
- En perfiles adultos dentro del ámbito conservador de cálculo, la fórmula Mifflin–St Jeor ofrece una referencia aproximada de reposo y escenarios de actividad, redondeados. No son recomendaciones de ingesta.
- Cuando faltan datos o la valoración clínica/actividad queda fuera del ámbito de la estimación, no se presenta una cifra automática.
- La pauta profesional, la fecha de revisión y las mediciones de peso explícitas se conservan localmente. El resumen de 14 días describe cobertura y, si hay mediciones suficientes, variación entre medianas semanales. No predice pérdida de grasa ni ajusta calorías.

La revisión metodológica y las decisiones conservadoras del producto están documentadas en [NUTRITION.md](NUTRITION.md).

### Escáner de productos

La cámara se solicita con una acción explícita, en contexto HTTPS, sin audio. El lector prefiere la cámara trasera, permite cambiar de dispositivo y limita la búsqueda visual a EAN/UPC de productos. La linterna se habilita únicamente cuando el dispositivo y el navegador informan compatibilidad con el control de la pista de vídeo. Las imágenes se procesan localmente; solo se consulta el código en Open Food Facts. Si no hay cámara, permiso, lector o conexión, el diario permite introducir el código o registrar el alimento sin escanear.

**Recuperación de permisos:** desde Perfil → Permisos → Cámara se puede verificar el acceso real. Si Chrome bloqueó el permiso, el diagnóstico explica cómo habilitarlo en Configuración de sitios y en los permisos de Chrome en Android. En iOS indica los ajustes de Safari. Wayne Protocol no modifica permisos del navegador ni del sistema. El diagnóstico libera la cámara al terminar; el escáner la libera al cerrar, cambiar de cámara, entrar en modo manual o consultar un producto.

Referencias: [MDN: getUserMedia](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia), [MDN: restricciones de pista](https://developer.mozilla.org/en-US/docs/Web/API/MediaTrackConstraints), [Chrome: permisos de cámara en Android](https://support.google.com/chrome/answer/2693767?co=GENIE.Platform%3DAndroid).

## Identidad visual

Cinco temas: Original, Violeta, Infamous, Nocturno y Superior. Winter Arc dispone de su propia interfaz de concentración. Los iconos de interfaz utilizan vectores SVG locales y heredan los colores del tema.

## Arquitectura

La aplicación utiliza HTML, CSS y JavaScript sin un framework de interfaz ni un backend propio. El estado se conserva en `localStorage`; el service worker proporciona caché para recursos esenciales.

| Archivo | Responsabilidad |
| --- | --- |
| `index.html` | Estructura y componentes de interfaz. |
| `style.css` | Diseño adaptable, temas y animaciones. |
| `app.js` | Estado, entrenamiento, nutrición y lógica principal. |
| `onboarding.js` | Configuración inicial y perfil. |
| `basic.js` | Plantillas BASIC, edición de series reales y seguimiento de macros. |
| `nutrition.js` | Planificador semanal, captura y comparación de etiquetas, biblioteca y cálculo de raciones. |
| `energy.js` | Estimación energética informativa, controles de ámbito, migración de metas antiguas, cobertura y tendencia descriptiva. |
| `scanner.js` | Diagnóstico de permisos, cámara, linterna, cambio de lente, lectura y entrada manual de códigos. |
| `progress.js` | Guía rápida y progresión muscular. |
| `guides.js` | Guías locales y consultas de ejercicios. |
| `feedback.js` | Feedback audiovisual y temporizador. |
| `walk.js` | Pasos, metas, historial, permisos y sincronización sin duplicación. |
| `native/` | Integración Capacitor, plugins de pasos, cámara, copia y notificaciones, y preparación de Android. |
| `.github/workflows/android.yml` | Compilación automatizada de una APK de pruebas desde el mismo commit que la web. |
| `icons.js` | Iconografía SVG dinámica. |
| `sw.js`, `manifest.json` | Capacidades PWA y caché. |

## Walk Protocol

La PWA funciona con registro manual. El puente nativo consulta los totales diarios agregados de Salud en Android/iOS, con autorización explícita y sin escribir datos de salud. La lectura se hace en primer plano; los pasos importados nunca se suman a los manuales. Las pulseras compatibles pueden aportar sus datos mediante la app de salud del sistema. Consulta [native/README.md](native/README.md) para documentación técnica y matriz de pruebas pendientes.

## Android · RC10

La web y Android comparten los mismos HTML, CSS y JavaScript. Al subir a main/master (o ejecutar manualmente el workflow), GitHub Actions ejecuta las pruebas y genera una APK de pruebas descargable en Actions → Wayne Protocol Android. La firma de pruebas estable es opcional, pero necesaria para actualizar una instalación conservando el diario; consulta [native/ANDROID.md](native/ANDROID.md) antes de instalar. No se publica automáticamente en Google Play ni se descargan binarios desde la app.

## Privacidad y seguridad

Los registros personales se almacenan localmente. Las consultas de alimentos y ejercicios utilizan Open Food Facts y wger; las fuentes y el lector de códigos de barras pueden requerir recursos externos. No existe sincronización de cuentas activa. La integración de pasos es local y opcional; las copias exportadas pueden incluir datos de salud. El permiso del sistema no se transfiere mediante backups. Las copias exportadas pueden contener información personal y deben protegerse.

El proyecto incorpora CSP y validaciones de importación. La revisión de seguridad, accesibilidad y cumplimiento legal sigue pendiente de una auditoría completa. Las estimaciones nutricionales no sustituyen asesoramiento profesional.

## Estado y próximos pasos

La versión 2.4 RC10 es una candidata a lanzamiento. Las prioridades son estabilidad, accesibilidad, pruebas en Safari y Chromium, revisión de servicios externos y pulido de Muscle Protocol. La distribución se centra en la web. El código nativo necesita compilación, firma y validación en Android/iOS antes de considerarse listo para distribución.

Consulta [CHANGELOG.md](CHANGELOG.md) para el historial de cambios y [LICENCE.MD](LICENCE.MD) para las condiciones de uso. El código visible no implica una licencia de código abierto.

---

**Wayne Protocol · Qartz Studios**
