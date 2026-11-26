# Incorporar una herramienta

1. Añade un registro en `src/app/core/catalog.ts` con identificador, etiqueta y descripción en español e inglés, categoría, icono, palabras clave, versión, tipos y sensibilidad. Añade el nombre del icono a `scripts/copy-icons.mjs` si es nuevo.
2. Implementa una definición en el módulo de dominio de `src/app/tools`. Declara las opciones, los ejemplos y los textos de ayuda. Usa `ToolError` para mensajes localizados. La definición recibe solo la entrada, las opciones y un `AbortSignal`. Registra una nueva categoría en el cargador diferido si procede.
3. Mantén entradas y resultados en memoria. Usa un worker para operaciones costosas. Limita la entrada y el tiempo de procesamiento. Si la operación admite descarga, añade el nombre del archivo a la definición.
4. Añade pruebas de valores esperados, entradas inválidas y límites. Para una interacción nueva, cubre también la ruta de usuario en Playwright y comprueba el build de Pages.
5. Actualiza la documentación y el changelog. El registro alimenta la búsqueda, el dashboard, la navegación y los favoritos.

La compatibilidad declarada en el registro describe el contrato de transformación para el futuro motor de workflows. El editor de workflows se incorpora en la Fase 4.
