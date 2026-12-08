# Invitación de Nora y Chloe

Sitio estático listo para GitHub Pages. Sube el contenido de esta carpeta a la raíz del repositorio.

## Archivos

- `index.html`: estructura y pantalla de carga.
- `site.css`: estilos del sobre, portada, familia, eventos y formulario.
- `galeria.css` y `galeria.js`: álbum con tres marcos fijos, transición por desvanecimiento y adornos que se acomodan al entrar en pantalla.
- `datos.js`: nombres, fecha, horarios, fotografías, música y URL de confirmación.
- `app.js`: apertura del sobre, contenido, mapas, música y cuenta regresiva.
- `carga.js`: preparación inicial de imágenes y fuentes.
- `confirmacion.js`: lectura del invitado y respuesta SI/NO.
- `Confirmacion-AppsScript.gs`: código del servidor de confirmaciones.
- `assets/`: fotografías, ilustraciones y música utilizadas por esta versión.

## Configuración actual

Domingo 20 de diciembre de 2026. Ceremonia a las 12:00 y recepción a las 15:00, en Loreto, Zacatecas. El conteo termina en cero.

El álbum muestra siete fotos válidas en grupos de tres. Los marcos permanecen fijos; las fotos se desvanecen durante 1.4 segundos y aparecen durante 1.8 segundos, con 6.5 segundos de pausa. En celular son cuadradas; en computadora, rectangulares. El tamaño se adapta para mostrar todo el conjunto en una pantalla.

La foto del abrazo no se incluye: la copia disponible estaba dañada. Puede añadirse nuevamente en `datos.js` cuando se disponga del original.

Los enlaces personalizados usan `?n=Nombre_del_invitado`. El nombre debe coincidir con la columna A. La respuesta se guarda en B (SI/NO) y el mensaje en C. No se necesita volver a desplegar Apps Script por esta limpieza.

Para cambiar la canción, modifica `musica` en `datos.js`. Inicia al abrir el sobre y se controla con el icono de sonido.
