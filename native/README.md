# Walk Protocol · integración móvil RC10 (Android Preview)

La raíz del proyecto sigue funcionando en GitHub Pages como PWA. Esta carpeta contiene el port Capacitor 8, los puentes nativos y el generador del proyecto Android. Para obtener una APK de pruebas, consulta [ANDROID.md](ANDROID.md). No se incluye una APK/IPA precompilada. No sustituye a la web ni necesita un servidor de Wayne Protocol.

## Para desarrolladores

Requisitos: Node.js 22+ (LTS); para Android, Android Studio compatible con Capacitor 8, SDK 36 y JDK 21; para iOS, macOS y Xcode 26+. Revisa los requisitos exactos de las herramientas instaladas en la documentación de Capacitor 8. El ID `com.qartzstudios.wayneprotocol` es provisional: decide el definitivo antes de firmar o publicar.

Desde la carpeta `native/`:

```sh
npm install
npm run setup:android
npx cap open android
```

El preparador copia **solo archivos de la app**, empaqueta el puente JS y ZXing desde dependencias locales, genera la plataforma Android si no existe, sube el mínimo a API 26, declara cámara para el escáner, desactiva Android Auto Backup y ejecuta Capacitor sync. Health Connect depende de la disponibilidad del sistema (generalmente Android 9+; integrado en Android 14+). Compila y ejecuta con Android Studio en un teléfono compatible. En Android 13 o anterior puede ser necesario instalar Health Connect. En versiones compatibles de Android 14+ el sistema dispone de conteo de pasos en el dispositivo; si no está disponible, los pasos deben proceder de una app que escriba datos en Health Connect.

En Mac:

```sh
npm install
npm run setup:ios
npx cap open ios
```

El preparador genera el proyecto con SPM y añade los textos de uso de Salud y cámara. **Paso obligatorio en Xcode:** selecciona el target App → Signing & Capabilities → equipo de firma e identificador definitivo → añade la capability **HealthKit**. No habilites acceso a historiales clínicos ni Background Delivery. Verifica que el entitlement `com.apple.developer.healthkit` sea true. La autorización se solicita al pulsar Conectar en Walk Protocol. Prueba en un iPhone real con registros de pasos.

Después de cambiar archivos web o el plugin local, ejecuta `npm run sync` (si has modificado el plugin, reinstala la dependencia local con npm si tu gestor no la enlazó). Conserva `package-lock.json` tras una instalación validada. En RC10 las plataformas generadas se recrean con el preparador y el overlay del repositorio; no edites los archivos generados como fuente principal. No subas certificados, claves, archivos con datos de usuarios ni node_modules.

## Comportamiento

- Health Connect: se consulta el total agregado `StepsRecord.COUNT_TOTAL` de cada día local mediante Health Connect; prioridad y deduplicación del sistema, no suma de teléfonos y relojes por separado.
- HealthKit: se consulta `HKStatisticsCollectionQuery` con `.cumulativeSum` y periodos diarios locales. Leer pasos es el único permiso de Salud; iOS no permite confirmar si se ha denegado la lectura, por lo que la interfaz muestra la ausencia de datos sin asumir autorización.
- Últimos 7 días, incluido hoy. Al abrir/volver a la aplicación y durante su uso cada cinco minutos se consulta de nuevo. Botón de sincronización manual. No hay lectura en segundo plano propia.
- Xiaomi/Mi Fitness: la compatibilidad depende del dispositivo, región y versión de Mi Fitness. Si la app de la pulsera exporta pasos a Health Connect (Android) o Apple Salud (iOS), y el usuario lo autoriza, Wayne Protocol lee el agregado del sistema. No usa APIs privadas de Xiaomi.
- Un valor ausente es distinto de cero. No se pierde el último dato válido ante un fallo ni se suman los datos manuales a los sincronizados. La entrada manual es una alternativa; al desvincular se eliminan las copias importadas y se conservan los registros manuales.
- Permisos revocables en los ajustes del sistema. La autorización de sincronización se vuelve a pedir en el dispositivo tras restaurar una copia. Las copias manuales pueden contener datos de salud; no se envían a ningún servidor de Wayne Protocol.
- La web no obtiene permisos de HealthKit ni Health Connect. No simula sensores ni una conexión a la plataforma.

## Estado de validación

El código web se somete a pruebas de regresión y a un puente nativo simulado para las respuestas de permisos, totales, reintentos y desconexión. **No se ha compilado ni ejecutado el código Kotlin/Swift en Android Studio/Xcode ni en un móvil real en esta entrega**. No subir a ninguna tienda sin completar la siguiente matriz, revisar dependencias y políticas de datos de salud y preparar los textos de privacidad públicos de la distribución.

| Prueba en dispositivo | Resultado esperado |
| --- | --- |
| Health Connect no instalado/desactualizado | Mensaje claro y alternativa de registro manual |
| Denegar pasos y volver a concederlos desde los ajustes | Revisar permiso y sincronizar sin reinstalar |
| Teléfono y wearable con intervalos solapados | Comparar el total con la app de salud, sin suma de dos fuentes |
| iOS no autoriza lectura / sin muestras | No aparece un cero inventado ni confirmación falsa |
| Android con permiso revocado en ajustes | Error recuperable y último dato identificado |
| Consultar a medianoche, cambio horario y zona horaria | Cada total corresponde al día local |
| Sin red y con registros de salud ya presentes | Lectura local; no depende de internet |
| Repetir sincronización con el mismo total | Mismo resultado, sin duplicar registros ni recompensa |
| Desvincular durante lectura | Ignorar la respuesta tardía; eliminar copias importadas |
| Importar copia de otro teléfono | Copia análoga, sin activar permisos automáticamente |
| Escáner, linterna, navegación, exportar/importar | Regresión en Android/iOS; no confundir con pruebas web |

## Referencias oficiales

- [Capacitor 8: entorno](https://capacitorjs.com/docs/v8/getting-started/environment-setup)
- [Capacitor 8: plugins](https://capacitorjs.com/docs/v8/plugins/creating-plugins)
- [Health Connect: pasos](https://developer.android.com/health-and-fitness/health-connect/features/steps)
- [Health Connect: agregación](https://developer.android.com/health-and-fitness/health-connect/aggregate-data)
- [HealthKit: autorización](https://developer.apple.com/documentation/healthkit/authorizing-access-to-health-data)
- [HealthKit: consultas estadísticas](https://developer.apple.com/documentation/healthkit/hkstatisticscollectionquery)

Para repetir las pruebas JavaScript desde la raíz de la entrega: `node tests/regression.cjs`. No sustituyen a la prueba real de los permisos, del puente, de los totales ni de la pantalla en dispositivos.
