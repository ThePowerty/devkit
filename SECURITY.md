# Seguridad

La rama `main` recibe correcciones de seguridad durante la fase MVP. Comunica vulnerabilidades en privado mediante la pestaña **Security** del repositorio si está habilitada la notificación privada. Si esa opción no está disponible, contacta al responsable del repositorio por un canal privado antes de compartir detalles. Incluye la versión, el impacto y pasos de reproducción con datos de prueba.

DevKit mantiene las entradas de las herramientas en memoria. Retira de los informes tokens, contraseñas, claves y archivos personales. El inspector JWT no autentica firmas en esta versión. MD5 y SHA-1 se incluyen para compatibilidad heredada.
