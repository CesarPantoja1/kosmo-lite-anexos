# Anexos del componente DevOps de KOSMO Lite

Sitio estático en español para acompañar el Trabajo de Integración Curricular de César Pantoja. Abra `index.html` para consultar la portada en su equipo. Las páginas de los cuatro anexos, los archivos CSV, la búsqueda y las evidencias funcionan con rutas relativas.

## Publicación en GitHub Pages

1. Suba el **contenido** de esta carpeta a la raíz de la rama elegida del repositorio destinado a los anexos. Allí deben quedar `index.html`, `.nojekyll`, las páginas HTML y las carpetas `assets` y `datos`.
2. En **Settings → Pages**, elija **Deploy from a branch**, seleccione la rama y la carpeta **/(root)**.
3. Conserve la dirección que GitHub indique cuando termine el despliegue. Para citar desde Word, abra el anexo en esa dirección y copie el enlace junto al título del apartado.

## Contenido y mantenimiento

- `configuracion.html`, `ejecuciones.html`, `operacion.html`, `ia.html` contienen los apartados y las anclas. Los enlaces al código apuntan a una revisión fija del proyecto.
- Los tres CSV del historial de GitHub Actions en `datos/` reúnen el último intento de 949 ejecuciones, 1122 trabajos de despliegue y 368 mediciones por etapa. Las horas se expresan en UTC y las duraciones en segundos. La fecha de corte es el 30 de noviembre de 2026.
- `assets/evidencia/` conserva las capturas y gráficas citadas. Las imágenes pueden abrirse desde sus fichas. Se pueden añadir nuevas figuras en el apartado correspondiente con un pie que identifique su procedencia.
- `assets/indice.js` es el índice de búsqueda. Si se cambia un título o un identificador de sección, actualice el índice y conserve enlaces permanentes en la medida de lo posible.
- La tipografía DM Sans se sirve localmente. Su licencia está en `assets/fonts/OFL.txt`.

Los enlaces de evidencia de GitHub están sujetos a los permisos y a la retención de registros del repositorio original.

## Comparación de las duraciones en pruebas

El [anexo II.4](ejecuciones.html#comparacion-26) conserva las 48 instalaciones en AWS EC2 y su mediana de 89 s. El [archivo de 26 pares](datos/comparacion_26_ejecuciones.csv) se deriva de [mediciones por etapa](datos/mediciones.csv). Cada registro de `staging_build_6` se unió a su registro de `staging_deploy` mediante `id_ejecucion`, `intento` y `revision`. Las medianas de `construccion_s` e `instalacion_pruebas_s` son 100,5 y 87,5 s. Las 15 instalaciones de producción se analizaron por separado.

## Verificación del piloto

El [anexo III.5](https://cesarpantoja1.github.io/kosmo-lite-anexos/operacion.html#piloto) documenta la generación de una funcionalidad el 28 de diciembre de 2026. Las [119 lecturas](datos/monitoreo/Muestras_consolidadas.csv) abarcan de 15:29:45 a 15:59:15 en Ecuador continental (UTC−05:00). La captura de una hora en III.3 es una observación independiente. El piloto tampoco modifica el corte de las 949 ejecuciones de GitHub Actions.

Para comprobar los resultados desde la raíz del repositorio, ejecuta `python scripts/verificar_monitoreo.py` con Python 3.9 o posterior. Solo utiliza la biblioteca estándar y los archivos locales. Revisa la continuidad, las medias, los máximos, las diferencias, los tiempos de retorno, la cobertura de OpenCode y las lecturas que alimentan el gráfico. El verificador recalcula los valores a partir del consolidado. El inventario conserva las huellas de las exportaciones originales, que no se distribuyen porque incluyen identificadores internos.

- [Registro de fases](datos/monitoreo/Registro_fases.csv), [actividad de la API](datos/monitoreo/Actividad_API.csv) e [hitos de la tarea](datos/monitoreo/Hitos_primera_funcionalidad.csv) distinguen el tiempo de respuesta de la generación en segundo plano.
- [Resumen de intervalos](datos/monitoreo/Resumen_intervalos.csv) recoge los límites de las lecturas. La fila 07 incluye 40 marcas desde el segundo inicial, la fila 07s solo las 39 posteriores al inicio exacto. La fila 06 corresponde a los primeros cinco minutos. Los intervalos se solapan.
- [Comparación de cinco minutos](datos/monitoreo/Comparacion_5min.csv) utiliza 21 lecturas por período. Los 45 segundos corresponden a la media móvil de CPU de un minuto. No se observó el retorno de la RAM al umbral inicial.
- [Inventario de exportaciones](datos/monitoreo/Verificacion_exportaciones.csv) describe los 40 archivos exportados de los paneles de CPU, memoria y contenedores. Una celda vacía de OpenCode indica falta de medición.
- El gráfico de [operacion.html](operacion.html#piloto) usa la tabla de 119 lecturas del propio documento y funciona sin conexión. Al actualizar el CSV, revisa también la tabla, el texto de las conclusiones y el índice de búsqueda.
