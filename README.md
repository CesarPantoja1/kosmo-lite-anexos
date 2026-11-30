# Anexos del componente DevOps de KOSMO Lite

Sitio estático en español para acompañar el Trabajo de Integración Curricular de César Pantoja. Abra `index.html` para consultar la portada en su equipo. Las páginas de los cuatro anexos, los archivos CSV, la búsqueda y las evidencias funcionan con rutas relativas.

## Publicación en GitHub Pages

1. Suba el **contenido** de esta carpeta a la raíz de la rama elegida del repositorio destinado a los anexos. Allí deben quedar `index.html`, `.nojekyll`, las páginas HTML y las carpetas `assets` y `datos`.
2. En **Settings → Pages**, elija **Deploy from a branch**, seleccione la rama y la carpeta **/(root)**.
3. Conserve la dirección que GitHub indique cuando termine el despliegue. Para citar desde Word, abra el anexo en esa dirección y copie el enlace junto al título del apartado.

## Contenido y mantenimiento

- `configuracion.html`, `ejecuciones.html`, `operacion.html`, `ia.html` contienen los apartados y las anclas. Los enlaces al código apuntan a una revisión fija del proyecto.
- Los CSV de `datos/` reúnen el último intento de 949 ejecuciones, 1122 trabajos de despliegue y 368 mediciones por etapa. Las horas se expresan en UTC y las duraciones en segundos. La fecha de corte es el 30 de noviembre de 2026.
- `assets/evidencia/` conserva las capturas y gráficas citadas. Las imágenes pueden abrirse desde sus fichas. Se pueden añadir nuevas figuras en el apartado correspondiente con un pie que identifique su procedencia.
- `assets/indice.js` es el índice de búsqueda. Si se cambia un título o un identificador de sección, actualice el índice y conserve enlaces permanentes en la medida de lo posible.
- La tipografía DM Sans se sirve localmente. Su licencia está en `assets/fonts/OFL.txt`.

Los enlaces de evidencia de GitHub están sujetos a los permisos y a la retención de registros del repositorio original.

