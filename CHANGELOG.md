# CHANGELOG — Wayne Protocol

Historial reconstruido a partir de las notas de cada versión entregadas durante el desarrollo (no hay un repositorio Git detrás, así que este documento hace de historial). Va de la v1.0 a la v2.3.

---

## v1.0 — Primer despliegue
La Batcomputadora original como PWA instalable. Sentó la base que todo lo demás fue ampliando:
- **Radar de integridad**: aro circular que se llena según el % de protocolos diarios completados.
- **Protocolos diarios**: checklist de hábitos.
- **Entrenamiento**: contador de repeticiones por ejercicio.
- **Nutrición**: control de vasos de agua y comidas "limpias" (versión muy simple, antes de los macros).
- **Bitácora**: notas de texto libre con fecha y hora, estilo diario de Alfred.
- **Racha**: días consecutivos con el 100% del protocolo cumplido.
- Instalación vía GitHub Pages + manifest/service worker para que funcionara como app instalable.

## v1.1 — Personalización y nutrición ampliada
- Protocolos diarios totalmente editables desde la app (añadir/quitar hábitos).
- Nutrición ampliada: peso actual, peso objetivo, kcal diarias y una primera calculadora orientativa según edad/peso/actividad.
- Racha de entrenamiento independiente de la de hábitos.

## v1.2 — Análisis semanal y primer tema oculto
- **Análisis semanal**: gráfico de barras Lunes-Domingo del % de cumplimiento.
- **Racha dorada**: si conseguías 4 días o más al 85%+ en una semana, la semana siguiente se activaba en dorado.
- **Tema oculto Batgirl** (primera versión, rosa/pastel): triple toque en la "E" de W.A.Y.N.E.

## v1.3 — De prototipo a app fiable
Parche grande de calidad, casi todo arreglos:
- **Bug de fecha/hora**: la app calculaba el día con hora UTC en vez de con la hora local, lo que desalineaba el cambio de día respecto a la medianoche real. Se corrigió para usar siempre el calendario local.
- Salto visual del reloj arreglado (fuente monoespaciada, sin saltos de tamaño).
- Desbordamiento de los inputs de Perfil Físico en móvil, corregido.
- Déficit calórico demasiado agresivo (se quedaba clavado en 1200 kcal): pasó a ser un % del mantenimiento con suelos de seguridad de 1600/1400 kcal.
- **Salón de la Fama**: primera versión de la galería de fotos motivacionales.
- Toda interacción pasó de `prompt()`/`confirm()`/`alert()` del navegador a modales propios con la estética de la app.
- Botón de reinicio ocultado detrás de un icono de murciélago (5 toques para revelarlo).

## v1.4 — Modo Dieta
- Nueva pantalla completa dedicada a la alimentación, accesible haciendo **swipe** desde la pantalla principal.
- Tema de color propio (ámbar/"ember"), reservando el verde para un futuro Modo Finanzas (más tarde cancelado, ver v2.x).
- La sección "Nutrición // Combustible" de la pantalla principal se eliminó, absorbida por esta nueva pantalla.

## v1.5 — Retoques de pulido
- Barra de scroll del navegador ocultada en ambas pantallas.
- Brillos del Modo Dieta que se veían azulados (heredados del teal por defecto) corregidos a blanco.
- **Copia de seguridad**: exportar/importar todos los datos a un archivo `.json`.

## v1.6 — Comida real y notificaciones (primer intento)
- **Búsqueda de alimentos** vía Open Food Facts (API pública y gratuita) para calcular kcal automáticamente.
- Sistema de permisos (notificaciones, cámara, galería) con onboarding.
- Notificaciones de Alfred/Grayson/Bruce por la mañana y por la noche (con las limitaciones honestas de una PWA sin servidor).
- **Analítica mensual**: calendario verde/rojo de adherencia a la dieta.
- El Modo Dieta cambia de color dinámicamente según la constancia reciente (verde si vas bien, rojo si llevas días sin registrar).

## v1.7 — Arreglo real de notificaciones + macros + escáner
- **Bug de notificaciones encontrado y corregido de verdad**: se pedía el permiso después de un `await`, lo que en Safari/iOS pierde la activación de usuario y bloquea el permiso en silencio. Se movió la llamada a la API nativa dentro del click síncrono.
- **Escáner de código de barras real** con ZXing (librería gratuita, funciona también en iOS) conectado a Open Food Facts.
- **Macros** (proteína/carbohidratos/grasas) por alimento y en el resumen diario.
- Calendario de adherencia también en Entrenamiento (reutilizando el motor de calendario).
- **Sistema de deshacer (5s)** en cualquier borrado, sustituyendo a los diálogos de confirmación.

## v1.8 — Tema oculto Ymir
- Segundo tema oculto: violeta neón + cian sobre fondo OLED, tarjetas muy redondeadas, tipografía Plus Jakarta Sans. Triple toque en la "Y".
- Llamado "Elite" internamente en un primer momento; renombrado a "Ymir" para evitar parecidos con nombres de otras apps.

## v2.0 (primer intento, con tropiezos)
Versión ambiciosa: API de alimentos con packs de comida, sistema de permisos completo, Bottom Hot Bar (Social/Entreno/+/Dietas/Perfil), perfil de invitado con @handle aleatorio, Motivación Personal con lightbox, gamificación de rachas estilo Duolingo, calendario con detalle al tocar un día. En el camino hubo una versión con un rediseño de Batgirl que rompió la app por completo; se descartó y se volvió a un backup funcional.

## v2.1 — Backup estable (base actual)
Versión saneada tras el incidente anterior: Bottom Hot Bar con iconos SVG propios y orden corregido (Dietas a la izquierda, coherente con la dirección del swipe), racha dorada al 70% en vez de 85%, Motivación Personal y Copia de Seguridad trasladadas a Perfil (con nuevo resumen a largo plazo), y la gran pieza de esta versión: **sesión de entrenamiento real** con series, peso, repeticiones y tick de finalizado, más **rutinas (packs de entrenamiento)** igual que los packs de comida. Tema Batgirl rediseñado también sobre la mecánica de Ymir (pastel, con el mismo pulido fluido).

## v2.2 — Temas, guía de ejercicio y Google
- Tema oculto **Spidey** con tipografía Anton (más legible) y tema **Nocturne** convertido a versión clara.
- **Guía visual del ejercicio** vía wger.de al abrir la sesión de un ejercicio.
- Vinculación con Google (Google Identity Services) preparada; corregida la comprobación del Client ID que impedía activarla.

## v2.3 — Caballero Oscuro (Winter Arc)
Nuevo modo de hiperenfoque activable desde Perfil: rutina militar con mínimo 20 min de ejercicio y comida en rango (1600 kcal ±10%) cada día; un día fallido reinicia el Arc (sin borrar datos). Tema Winter Arc, interfaz reducida a ejercicio y dieta, panel de logros por días y semanas, gamificación mínima. Ver `README.md`.

---

*A partir de aquí, ver `README.md` para el estado actual de la app.*

## v2.4 RC4
- Iconografía SVG local y README orientado al producto web y su arquitectura.
- Actualización de caché para distribuir los nuevos recursos.


## v2.4 RC5 — BASIC

- Cuatro sesiones de hipertrofia BASIC con 33 movimientos, series planificadas, edición de carga y reps reales y notas de técnicas opcionales.
- Clasificación muscular de los movimientos del bloque y cuatro grupos adicionales.
- Nueve propuestas de comidas BASIC, registro de raciones reales y packs reutilizables.
- Objetivos de macros opcionales y seguimiento de datos disponibles; sin recortes automáticos ni cambio de objetivo energético.
- Corregida la interpretación de macros desconocidos y el cálculo de macros por ración en nuevas consultas de alimentos.
- Caché PWA actualizada; datos y preferencias anteriores conservados.


## v2.4 RC6 — Nutrition Lab

- Planificador de semana tipo editable, independiente del registro de consumo.
- 16 ideas de comidas BASIC; 7 nuevas variantes inspiradas en una pauta histórica de tres comidas, sin restricciones automáticas.
- Biblioteca local de etiquetas por 100 g, 100 ml o ración declarada. Cálculo de la porción real, revisión previa, comparación por bases equivalentes y seguimiento de nutrientes adicionales.
- Open Food Facts: selección explícita de unidad y cantidad, sin mezclar bases ni convertir masa a volumen, conservación de datos ausentes.
- Resumen energético identifica registros incompletos; no presiona con un saldo de kcal cuando faltan datos.
- Winter Arc conserva modo de enfoque y registros, pero elimina el límite energético como condición del día y admite recuperación.
- Actualización de caché PWA. No se incluyen los documentos originales ni datos identificativos.


## v2.4 RC7 — Scanner & Camera

- Permisos de cámara: diagnóstico real mediante una solicitud explícita, errores diferenciados y recuperación orientada a Chrome/Android y Safari/iOS.
- Escáner adaptado a la estética del tema activo, con cámara trasera preferente, marco animado, cambio de cámara, linterna según capacidades y recuperación cuando no hay lector o conexión.
- Entrada manual EAN/UPC/GTIN, registro sin código y consulta de producto con timeout y cancelación.
- Cierre y liberación de pistas de cámara al cancelar, cambiar de cámara, consultar un código o abandonar la pantalla. Las solicitudes que terminan tarde también liberan sus pistas.
- El service worker incluye el nuevo módulo y puede servir la dependencia ZXing exacta desde caché cuando está disponible.
- Sin cambios en los datos nutricionales, rutinas, temas o perfil de RC6.


## v2.4 RC8 — Walk Protocol
- Nuevo panel de pasos en Entrenamiento: total diario, meta editable, indicador de progreso y últimos siete días.
- Conservación del registro manual y de los datos anteriores; separación entre los totales manuales y los agregados de Salud.
- Proyecto móvil Capacitor 8 con Health Connect (Kotlin) y HealthKit (Swift), lectura exclusiva de pasos, sincronización en primer plano y eliminación de datos importados al desvincular.
- Los permisos se recuperan sin reinstalar; los datos ausentes no se convierten en cero y los errores conservan el último registro con su fecha.
- Actualización del caché PWA. La integración nativa requiere compilación, firma y pruebas reales antes de publicar.


## v2.4 RC9 — Nutrition Protocol
- Eliminado el tutorial de lectura de etiquetas; se conservan captura, cálculo de raciones, biblioteca y comparación.
- Se archivan las metas energéticas antiguas sin borrar el diario. Se retiran déficit/superávit automáticos, calorías restantes y señales de exceso.
- Referencia energética opcional: gasto en reposo redondeado y escenarios explícitos de actividad; sin prescripción ni cálculo automático en perfiles fuera del ámbito.
- Guardado independiente del perfil, registro explícito del peso, pauta profesional local y revisión descriptiva de datos de 14 días.
- Diario con recuento de valores energéticos conocidos, procedencia de los registros y calendario sin penalización por ausencia de datos.
- Se conservan Walk Protocol, Muscle Protocol, BASIC, escáner, temas y proyecto móvil de RC8. El nuevo módulo se incluye en el caché y empaquetado nativo.


## v2.4 RC10 — Android Preview
- Preparación reproducible del proyecto Android a partir de Capacitor 8, con icono y configuración nativa, SDK 36 y APK de pruebas por GitHub Actions.
- Permisos reales de Android para cámara y notificaciones, acceso a ajustes de la app y Health Connect. Notificaciones opcionales al utilizar la app, sin alarmas en segundo plano.
- Copias JSON mediante el selector de documentos de Android, sin permisos generales de almacenamiento; la misma estructura que la web.
- Navegación con el botón Atrás y gestión de cámara al salir; consulta del número de compilación.
- Firma de pruebas opcional persistente mediante un secreto de GitHub, con compilaciones efímeras separadas si falta. Sin OTA ni publicación en Play.
- Se mantiene Nutrition Protocol de RC9, Muscle Protocol, temas, scanner y Walk Protocol para web. Pruebas nativas en dispositivo y compilación real pendientes de ejecutar el workflow.
