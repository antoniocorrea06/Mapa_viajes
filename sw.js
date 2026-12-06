// Service worker mínimo para que el móvil permita instalar la web como app.
// No guarda nada en caché: siempre carga la versión más reciente de la página.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));
self.addEventListener("fetch", () => {});
