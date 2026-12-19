<div align="center">
  <img src="icon.svg" width="112" alt="Emblema de Wayne Protocol">
  <h1>WAYNE PROTOCOL</h1>
  <p><strong>Every rep. Every habit. Every step. Progress.</strong></p>
  <p>Entrenamiento, nutrición y disciplina personal en una sola aplicación web.</p>
  <img src="https://img.shields.io/badge/version-2.4_RC4-00bfa5" alt="Versión 2.4 RC4">
  <img src="https://img.shields.io/badge/platform-Web%20%2F%20PWA-263238" alt="Plataforma web PWA">
  <img src="https://img.shields.io/badge/license-Proprietary-555555" alt="Licencia propietaria">
</div>

## El proyecto

Wayne Protocol convierte el registro cotidiano en un sistema de progreso personal. Su objetivo es reducir el tiempo dedicado a organizar entrenamientos, hábitos y comidas, sin perder el detalle de cada kilogramo, repetición y serie.

La aplicación está diseñada para la web, con una interfaz adaptable a móvil y escritorio. Actualmente no existe una aplicación nativa ni un compromiso de publicación en Android o iOS.

## Funcionalidades

| Módulo | Capacidades |
| --- | --- |
| Entrenamiento | Series, cargas, repeticiones, rutinas, récords y guías de ejercicios. |
| Muscle Protocol | XP y rangos por grupo muscular según las series registradas. No mide hipertrofia real. |
| Nutrición | Registro de comidas, macros, packs, hidratación y estimaciones energéticas orientativas. |
| Hábitos | Protocolos diarios, rachas y temporizador de concentración. |
| Pasos | Registro manual y objetivo diario. Sin acceso automático a sensores. |
| Feedback | Sonidos opcionales, confirmaciones visuales y animaciones de XP. |
| Winter Arc | Modo Caballero Oscuro, centrado en ejercicio y nutrición. |
| Perfil | Onboarding, guía rápida, preferencias y copias de seguridad locales. |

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
| `progress.js` | Guía rápida y progresión muscular. |
| `guides.js` | Guías locales y consultas de ejercicios. |
| `feedback.js` | Feedback audiovisual y temporizador. |
| `icons.js` | Iconografía SVG dinámica. |
| `sw.js`, `manifest.json` | Capacidades PWA y caché. |

## Privacidad y seguridad

Los registros personales se almacenan localmente. Las consultas de alimentos y ejercicios utilizan Open Food Facts y wger; las fuentes y el lector de códigos de barras pueden requerir recursos externos. No existe sincronización de cuentas activa. Las copias exportadas pueden contener información personal y deben protegerse.

El proyecto incorpora CSP y validaciones de importación. La revisión de seguridad, accesibilidad y cumplimiento legal sigue pendiente de una auditoría completa. Las estimaciones nutricionales no sustituyen asesoramiento profesional.

## Estado y próximos pasos

La versión 2.4 RC4 es una candidata a lanzamiento. Las prioridades son estabilidad, accesibilidad, pruebas en Safari y Chromium, revisión de servicios externos y pulido de Muscle Protocol. La distribución se centra en la web.

Consulta [CHANGELOG.md](CHANGELOG.md) para el historial de cambios y [LICENCE.MD](LICENCE.MD) para las condiciones de uso. El código visible no implica una licencia de código abierto.

---

**Wayne Protocol · Qartz Studios**
