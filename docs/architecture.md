# Mando TV — v0.1.0

Prototipo estático sin dependencias, instalable como PWA tras publicación HTTPS. La interfaz emite comandos genéricos; DemoConnector los simula. Samsung contiene el mapa de comandos y codificador, no un transporte operativo. No se almacenan IP ni tokens en GitHub.

## Validación pendiente
- Comprobar API local con TV encendida y móvil en la misma red.
- Validar WebSocket y autorización desde iOS; si falla, evaluar puente local o aplicación nativa.
- Probar volumen, canales, encendido y accesos a aplicaciones.
- Añadir perfiles de TV y diseños independientes.

## Publicación
Settings > Pages > Deploy from a branch > main > / (root). No publicar secretos. El prototipo no controla una TV real.
