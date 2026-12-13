# Misión 7. Calidad

## 1. Indicadores antes y después

**Estado de verificación:** las cifras de esta tabla (6 minutos, 20 segundos, 1 y 0) son las cifras declaradas en la versión anterior del documento. La revisión docente señaló que no se anexaron los cinco registros individuales; por tanto, quedan pendientes de reproducirse y respaldarse antes de presentarlas como mediciones verificadas.

Cómo medir: toma 5 pedidos de prueba. Una persona hace el proceso a mano (registrar, buscar repartidor con cupo, elegir hora, escribir al cliente) mientras otra cronometra. Después se envían los mismos 5 pedidos al flujo y se mide con cronómetro desde el envío hasta que el correo de confirmación llega.

| Indicador | Antes (a mano) | Después (automatizado) | Cómo se midió |
|---|---|---|---|
| Tiempo por operación (min por pedido) |6 minutos|20 segundos| Cronómetro del celular, promedio de 5 pedidos; automatizado: del envío del formulario a la llegada del correo |
| Errores (pedidos mal asignados o sin confirmar, de 5 con 2 errores de datos y 1 pedido fuera de cupo) |1|0| Se cuentan los pedidos que quedaron mal: asignados a repartidor equivocado, que rebasan el máximo o sin aviso |
| Propio del caso: entregas que rebasan el máximo de un repartidor en un día |1 en 5 pedidos|0| Se agrupan los pedidos asignados por repartidor y fecha y se compara con el máximo de la hoja Repartidores |

## 2. Pruebas de los requisitos

`Pruebas.gs` ejecuta los casos marcados con (auto): corre `pruebas()` y copia el resultado de la pestaña Pruebas. Los marcados (vivo) se hacen con el formulario y la hoja.

| Prueba | Requisito | Datos de entrada | Esperado | Obtenido | Pasa |
|---|---|---|---|---|
| 1 (vivo) | RF1 | 10 pedidos válidos enviados por el formulario | 10 filas con 10 IDs distintos |Pendiente de ejecución y evidencia|Pendiente|
| 2 (auto) | RF2 | Correo `clientesinarroba.com` | Error "Correo no válido" |Pendiente de ejecución y evidencia|Pendiente|
| 3 (auto) | RF2 | Zona "Luna" | Error "Zona no válida: Luna" |Pendiente de ejecución y evidencia|Pendiente|
| 4 (auto) | RF2 | Fecha 2020-05-01 | Error "La fecha de entrega ya pasó" |Pendiente de ejecución y evidencia|Pendiente|
| 5 (vivo) | RF2 | 4 pedidos pegados con errores distintos | 4 en Error con motivo, 4 avisos al dueño, ningún repartidor |Pendiente de ejecución y evidencia|Pendiente|
| 6 (auto) | RF3 | Zona "Norte" | Se asigna a Carla (zona Norte) |Pendiente de ejecución y evidencia|Pendiente|
| 7 (auto) | RF3 | Zona " CENTRO " | Se asigna a un repartidor de Centro |Pendiente de ejecución y evidencia|Pendiente|
| 8 (auto) | RF4 | 4 pedidos del mismo día en Centro (3 lugares) | Asignado, Asignado, Asignado, Sin cupo |Pendiente de ejecución y evidencia|Pendiente|
| 9 (auto) | RF4 | Los mismos 4 pedidos | Ningún repartidor supera su máximo |Pendiente de ejecución y evidencia|Pendiente|
| 10 (auto) | RF4 | Pedido para el día siguiente | Hay cupo otra vez |Pendiente de ejecución y evidencia|Pendiente|
| 11 (vivo) | RF4 | En la hoja real: 4 pedidos de Centro el mismo día con repartidores que suman 3 lugares | 3 Asignado y 1 Sin cupo; dueño y cliente avisados |Pendiente de ejecución y evidencia|Pendiente|
| 12 (auto) | RF5 | Los 4 pedidos de la prueba 8 | Ningún repartidor repite hora |Pendiente de ejecución y evidencia|Pendiente|
| 13 (auto) | RF5 | Franja Tarde | Hora de la tarde |Pendiente de ejecución y evidencia|Pendiente|
| 14 (auto) | RF5 | 3 pedidos a Carla pidiendo Mañana (la mañana tiene 2 horarios) | 09:00, 10:00 y 14:00 |Pendiente de ejecución y evidencia|Pendiente|
| 15 (vivo) | RF5 | Un pedido válido | El cliente recibe correo con fecha, hora y repartidor |Pendiente de ejecución y evidencia|Pendiente|
| 16 (vivo) | RF6 | 3 pedidos cambiados a Entregado | En máximo 5 min llegan 3 correos con liga; la columna de solicitud se llena; no se repiten al volver a correr |Pendiente de ejecución y evidencia|Pendiente|
| 17 (vivo) | RF7 | 3 respuestas al formulario de calificación (una con ID inexistente) | 2 notas guardadas en su fila y la del ID inexistente ignorada |Pendiente de ejecución y evidencia|Pendiente|
| 18 (auto) | RF8 | Conjunto de 6 pedidos conocido | 4 recibidos hoy, 3 programadas, 2 entregadas, 1 próxima, 1 sin cupo, 1 error, promedio 4.5 |Pendiente de ejecución y evidencia|Pendiente|
| 19 (vivo) | RF8 | Ejecutar `reporteDiario` con los pedidos de la demo | Las cifras del correo coinciden con el conteo a mano |Pendiente de ejecución y evidencia|Pendiente|
| 20 (vivo) | RNF1 | Computadoras del equipo apagadas; un pedido por el formulario | Se procesa y llegan los correos |Pendiente de ejecución y evidencia|Pendiente|
| 21 (vivo) | RNF2 | 5 pedidos, cronómetro | Todos con estado en máximo 5 min |Pendiente de ejecución y evidencia|Pendiente|
| 22 (vivo) | RNF3 | Cambiar el máximo de un repartidor en la hoja y enviar un pedido | El nuevo máximo se respeta sin tocar el código |Pendiente de ejecución y evidencia|Pendiente|

## 3. Revisión de código

Cada integrante revisa lo que hizo el otro. Los resultados de ejecución deben capturarse después de correr las pruebas en Apps Script; no se declara aprobado un caso vivo sin evidencia. La corrección de la duplicación de clave de fecha quedó en la rama correcciones-revision-profesor, en Principal.gs, mediante claveFechaDeCelda().

| Revisión | Resultado | Dónde (archivo y línea) | Commit de la corrección |
|---|---|---|---|
| Hay lógica repetida en dos o más lugares |Corregido en rama|flujo/Principal.gs: claveFechaDeCelda centraliza la conversión|Commit b1219977|
| Hay archivos o código que no se usan |Pendiente de ejecución y evidencia|Pendiente|Principal.gs, constantes COL.TELEFONO y COL.COMENTARIO: describen columnas de la hoja pero ninguna función las usa. Todas las funciones se llaman al menos una vez|Sin corrección: documentan el orden de las columnas|
| Las versiones del archivo coinciden con la ficha del stack |No hay diferencia|flujo/appsscript.json: runtimeVersion V8, igual que la ficha de 5-herramientas.md. La versión de clasp y Node queda pendiente de verificar con comandos en el equipo|No hay que corregir|
| Hay páginas web, HTML o archivos de interfaz que el proyecto no pide |No|No hay|No hay que corregir |
| Hay contraseñas o datos fijos escritos dentro del código |No|datos fijos no hay|No hay que corregir |

