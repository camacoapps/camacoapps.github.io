# Arquitectura PWA de CAMACO MedKit

El hub y cada herramienta tienen manifiestos e identidades distintos. Sus ámbitos de manifiesto pueden estar anidados: MedKit abarca `/medkit/` y LipiMed `/medkit/lipimed/`. Un único service worker en `/medkit/sw.js` controla las páginas del hub y sus herramientas; no hay que registrar otro en cada miniapp. El ámbito del service worker no determina la identidad ni el ámbito de instalación de cada manifiesto.

Los identificadores anteriores `./` se resolvían contra el origen y coincidían. Los nuevos son `/medkit/` y `/medkit/lipimed/`. Un navegador que ya haya instalado una versión anterior puede considerarlos aplicaciones nuevas: revisar y, si procede, volver a instalarlas después del despliegue. Los identificadores nuevos deben mantenerse estables aunque cambien el nombre o la página inicial.

## Añadir una herramienta

1. Crear su directorio bajo `/medkit/` y un `manifest.webmanifest` con `id` único y estable, `start_url` y `scope` propios, `display: standalone`, colores e iconos PNG de 192 y 512 píxeles y una versión maskable. Enlazar también su Apple Touch Icon desde la página HTML.
2. Incluir `../assets/pwa-install-prompt.css` y el mismo `../assets/pwa-install-prompt.js`, mediante una etiqueta `script` con `defer` y los atributos `data-pwa-id`, `data-pwa-name` y `data-pwa-icon`. El identificador de preferencias debe ser estable y diferente del de cualquier otra herramienta; el icono se resuelve respecto a la página.
3. Añadir la entrada al hub y sus archivos estáticos a `ASSETS` en `sw.js`. Incrementar la versión de la caché en cada despliegue que cambie recursos precargados. Si es necesario instalar otra ruta de inicio, comprobar que el servidor la entrega correctamente con la barra final.
4. Probar el manifiesto, el icono, la instalación y la apertura independiente en dispositivos reales, además del comportamiento sin conexión y de actualización.

El aviso se presenta en modo navegador para iOS/iPadOS con instrucciones, o cuando el navegador ofrece `beforeinstallprompt`. «Ahora no» pospone el aviso 14 días y «No volver a mostrar» lo descarta en ese almacenamiento; cada aplicación usa una clave diferente. El almacenamiento puede estar aislado entre navegador y aplicaciones instaladas y puede ser borrado por el usuario o el sistema. El modo `standalone` o equivalente suprime el aviso, pero no permite saber si existe una instalación en otro contexto. Para instalar una miniapp independientemente desde un hub ya instalado, hay que abrir la miniapp en un navegador compatible.

Las actualizaciones del service worker esperan a que se cierren las páginas controladas antes de activarse; así no se sustituyen archivos a mitad de un caso clínico. La caché contiene únicamente recursos estáticos enumerados; las rutas desconocidas se solicitan a la red y no se redirigen a otra aplicación. La primera instalación y las actualizaciones requieren una conexión para descargar correctamente todos los recursos precargados.
