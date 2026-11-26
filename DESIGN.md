---
version: alpha
name: DevKit
description: Un banco de trabajo local para tareas de desarrollo.
colors:
  background: "#0B1120"
  surface: "#1E293B"
  primary: "#6366F1"
  accent: "#22D3EE"
  text: "#F8FAFC"
typography:
  sans:
    fontFamily: "Inter, system-ui, sans-serif"
  mono:
    fontFamily: "JetBrains Mono, monospace"
rounded:
  DEFAULT: "0.75rem"
spacing:
  section-gap: "1.75rem"
  page-max: "94rem"
components:
  button: {}
  card: {}
  dialog: {}
---

# DevKit

DevKit es un banco de trabajo para desarrolladores, operaciones y datos. Español e inglés tienen la misma cobertura. La vista de escritorio prioriza accesos repetidos y la vista móvil conserva las acciones principales.

El motivo visual es una terminal con transformaciones reales en el dashboard. El índigo identifica la navegación y el cian distingue señales técnicas. El resto del espacio mantiene contrastes legibles y superficies mates. La marca usa las cinco referencias de color del usuario. `src/styles.css` es el propietario de los tokens CSS y de su adaptación a Tailwind. El tema claro ajusta las superficies y el contraste manteniendo los significados.

La barra lateral y la cabecera conservan su posición durante la navegación. La cuadrícula cambia de número de columnas con el ancho disponible. Los paneles de edición se apilan en móvil. Las superficies usan bordes finos, esquinas discretas y resaltado de foco. Las sombras se reservan para diálogos. Lucide proporciona iconos lineales y los símbolos de código se componen en JetBrains Mono. Las transiciones son breves y respetan la preferencia de movimiento reducido.

Las tarjetas enlazan a herramientas disponibles y el botón de estrella tiene una región independiente. Los mensajes conservan su ubicación durante la ejecución. Los controles nativos ofrecen selección por teclado y las etiquetas localizadas conservan el nombre visible.
