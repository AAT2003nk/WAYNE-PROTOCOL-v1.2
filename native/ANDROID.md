# Wayne Protocol · Android Preview (RC10)

## Obtener la APK sin instalar Android Studio

1. Descomprime el ZIP e incorpora **todos** los archivos al repositorio, incluyendo la carpeta oculta `.github/workflows/`.
2. Conserva GitHub Pages como está. El workflow Android usa exactamente la revisión del código que has subido, sin duplicar la web.
3. En GitHub → Actions → **Wayne Protocol Android · APK de pruebas**, espera a que el workflow finalice tras un push a main/master. Si la rama es distinta, ejecútalo manualmente con Run workflow. Puede requerir activar GitHub Actions en el repositorio.
4. Abre esa ejecución → Artifacts → Wayne-Protocol-Android-* y descarga/descomprime el artefacto. Encontrarás la APK, SHA256 y el commit.
5. Tras comprobar que es tu propia compilación, envíala al Android e instálala mediante el selector de archivos del sistema. Android puede solicitar permiso para instalar apps desconocidas a la aplicación desde la que se abre; desactívalo al terminar. No la distribuyas como versión comercial.

El workflow no publica en Google Play ni cambia la configuración de GitHub Pages. **La primera compilación real está pendiente de ejecutarse:** el entorno que preparó esta entrega no contiene Android SDK ni Gradle. Si falla, revisa el log de Actions; no hay una APK falsa adjunta.

## Importante: firma y actualizaciones

Una actualización de Android conserva la instalación y su almacenamiento si coincide el identificador de paquete, la firma y se respeta el versionCode. Para pruebas repetidas, prepara una **clave de pruebas privada** antes de distribuir la APK definitiva de test.

- Sin secreto, el workflow genera una compilación debug con firma efímera, identificador `com.qartzstudios.wayneprotocol.ephemeral` y sufijo de versión `-ephemeral`. Sirve para probar por primera vez, no garantiza actualizar otra compilación efímera. No desinstales una app con datos sin exportarlos primero.
- Con secreto, el workflow en la rama por defecto reutiliza el debug keystore que controlas, firma el APK debug y usa el identificador `com.qartzstudios.wayneprotocol`. Los versionCodes de CI son 24.000.000 + número de ejecución del workflow. No cambies el identificador ni la clave para las siguientes pruebas. El ID sigue siendo provisional antes de comercializar una versión.
- El keystore debug no es una clave de distribución de Play Store. Guarda una copia privada y mantenla fuera de GitHub y del ZIP. No reutilices una clave de producción.

Si tienes Java/JDK instalado, puedes crear una clave de PRUEBAS en tu equipo:

```sh
keytool -genkeypair -v -keystore wayne-test.keystore -storetype JKS -storepass android -alias androiddebugkey -keypass android -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Wayne Protocol Test"
```

El password estándar se usa solo para el debug keystore; protege el archivo y no lo subas al repositorio. Para poner su contenido en un **secreto**, no en una variable pública:

- Windows PowerShell: `[Convert]::ToBase64String([IO.File]::ReadAllBytes((Resolve-Path .\wayne-test.keystore))) | Set-Clipboard`
- macOS/Linux: `base64 < wayne-test.keystore | tr -d '\n'` (copia el resultado en privado).
- Repositorio GitHub → Settings → Secrets and variables → Actions → New repository secret → nombre `WAYNE_DEBUG_KEYSTORE_B64`; pega ese contenido. No lo compartas por chat ni lo incluyas en un commit. Solo el workflow de compilación de la rama por defecto lo utilizará.

Para el paso a Google Play necesitarás una estrategia de firma y canal de release independientes, con las declaraciones correspondientes y la revisión de permisos de salud. Esta APK debug no se destina a esa distribución.

## Compilación local opcional

Node 22 LTS, JDK 21, Android Studio compatible con Capacitor 8 y SDK Android 36. Desde `native/`:

```sh
npm install
npm run build:android
```

El APK debug queda en `native/android/app/build/outputs/apk/debug/app-debug.apk`. `npm run setup:android` genera/sincroniza la plataforma sin compilar; después `npx cap open android` abre Android Studio. El generador usa la plantilla oficial de Capacitor y aplica el overlay de Wayne Protocol; no hay un proyecto Java/Gradle duplicado manualmente. Conserva el package-lock tras validar dependencias. El build local sin WAYNE_BUILD_NUMBER usa el código base; no se instala como actualización sobre un APK CI con código superior salvo que configures un código adecuado y mantengas la misma firma.

## Qué probar en el teléfono

- Empezar sin red: el código web y el lector de barras están dentro de la APK; consultas de productos/ejercicios y fuentes remotas requieren red cuando no están disponibles en caché.
- Onboarding, cambios de tema, diario y sesiones de entrenamiento. Cerrar y volver a abrir. Verificar que persisten los datos.
- Atrás: cierra escáner, modal, guía, hoja o sesión; desde Dietas vuelve a Entreno. En la pantalla principal minimiza. Verificar comportamiento con teclado y gestos.
- Cámara: denegar permiso, abrir ajustes, concederlo, regresar y reintentar. Probar escaneo real y linterna cuando el WebView/cámara lo permitan. El vídeo se procesa localmente.
- Walk Protocol: conectar Health Connect, denegar y conceder permiso, comparar agregado del mismo día con Health Connect. En teléfonos incompatibles se conserva registro manual. Abrir la app después de bloquearla y validar la actualización de pasos. No se solicita lectura en segundo plano.
- Notificaciones: activar desde Perfil → Permisos, recibir prueba en el sistema y desactivar. Solo se comprueban al usar/volver a la app, no hay alarmas exactas.
- Copias: exportar al selector de documentos; importar JSON exportado desde GitHub Pages y comprobar comidas, pesos, rutinas y temas; confirmar antes de sustituir. La autorización de salud se solicita de nuevo. Los datos no se comparten automáticamente entre el navegador y Android.
- Actualización: instalar una nueva APK firmada con la misma clave sobre la anterior, comprobar la versión y verificar que se conserva el diario. Exportar antes de probar.

## Límites deliberados

Sin carga remota de HTML/JS en la WebView, sin OTA, sin actualizaciones silenciosas, sin servidor ni cuentas nuevas, sin permisos generales de almacenamiento. Las actualizaciones de APK requieren instalación por el usuario durante esta fase. El contenido base de web y Android procede del mismo commit; Android solo recibe funciones nativas adicionales. Guardado local de WebView, no sincronización automática ni cifrado propio de los backups. La configuración intenta excluir datos del backup automático de Android, pero debe comprobarse en dispositivos y variantes OEM. El entorno no permitió compilar Kotlin/Java ni probar cámara/Health Connect en un dispositivo real; las pruebas JavaScript usan dobles del puente y las de preparación prueban las transformaciones de la plantilla.

## Referencias

- [Capacitor Android](https://capacitorjs.com/docs/v8/android)
- [Permisos y callbacks de plugins Android](https://capacitorjs.com/docs/v8/plugins/android)
- [App API y botón Atrás](https://capacitorjs.com/docs/v8/apis/app)
- [Selector de documentos de Android](https://developer.android.com/training/data-storage/shared/documents-files)
- [Android: notificaciones y permisos](https://developer.android.com/develop/ui/views/notifications/notification-permission)
- [Descargar artefactos en GitHub Actions](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/download-workflow-artifacts)
