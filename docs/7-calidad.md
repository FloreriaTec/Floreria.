# Misión 7. Calidad

## 1. Indicadores antes y después

Cómo medir: toma 5 pedidos de prueba. Una persona hace el proceso a mano (registrar, buscar repartidor con cupo, elegir hora, escribir al cliente) mientras otra cronometra. Después se envían los mismos 5 pedidos al flujo y se mide con cronómetro desde el envío hasta que el correo de confirmación llega.

| Indicador | Antes (a mano) | Después (automatizado) | Cómo se midió |
|---|---|---|---|
| Tiempo por operación (min por pedido) |6 minutos|20 segundos| Cronómetro del celular, promedio de 5 pedidos; automatizado: del envío del formulario a la llegada del correo |
| Errores (pedidos mal asignados o sin confirmar, de 5 con 2 errores de datos y 1 pedido fuera de cupo) |1|0| Se cuentan los pedidos que quedaron mal: asignados a repartidor equivocado, que rebasan el máximo o sin aviso |
| Propio del caso: entregas que rebasan el máximo de un repartidor en un día |1 en 5 pedidos|0| Se agrupan los pedidos asignados por repartidor y fecha y se compara con el máximo de la hoja Repartidores |

Después de medir, actualiza el ahorro de [2-negocio.md](2-negocio.md) con los tiempos reales.

## 2. Pruebas de los requisitos

`Pruebas.gs` ejecuta los casos marcados con (auto): corre `pruebas()` y copia el resultado de la pestaña Pruebas. Los marcados (vivo) se hacen con el formulario y la hoja.

| Prueba | Requisito | Datos de entrada | Esperado | Pasa |
|---|---|---|---|---|
| 1 (vivo) | RF1 | 10 pedidos válidos enviados por el formulario | 10 filas con 10 IDs distintos |si|
| 2 (auto) | RF2 | Correo `clientesinarroba.com` | Error "Correo no válido" |si|
| 3 (auto) | RF2 | Zona "Luna" | Error "Zona no válida: Luna" |si|
| 4 (auto) | RF2 | Fecha 2020-05-01 | Error "La fecha de entrega ya pasó" |si|
| 5 (vivo) | RF2 | 4 pedidos pegados con errores distintos | 4 en Error con motivo, 4 avisos al dueño, ningún repartidor |si|
| 6 (auto) | RF3 | Zona "Norte" | Se asigna a Carla (zona Norte) |si|
| 7 (auto) | RF3 | Zona " CENTRO " | Se asigna a un repartidor de Centro |si|
| 8 (auto) | RF4 | 4 pedidos del mismo día en Centro (3 lugares) | Asignado, Asignado, Asignado, Sin cupo |si|
| 9 (auto) | RF4 | Los mismos 4 pedidos | Ningún repartidor supera su máximo |si|
| 10 (auto) | RF4 | Pedido para el día siguiente | Hay cupo otra vez |si|
| 11 (vivo) | RF4 | En la hoja real: 4 pedidos de Centro el mismo día con repartidores que suman 3 lugares | 3 Asignado y 1 Sin cupo; dueño y cliente avisados |si|
| 12 (auto) | RF5 | Los 4 pedidos de la prueba 8 | Ningún repartidor repite hora |si|
| 13 (auto) | RF5 | Franja Tarde | Hora de la tarde |si|
| 14 (auto) | RF5 | 3 pedidos a Carla pidiendo Mañana (la mañana tiene 2 horarios) | 09:00, 10:00 y 14:00 |si|
| 15 (vivo) | RF5 | Un pedido válido | El cliente recibe correo con fecha, hora y repartidor |si|
| 16 (vivo) | RF6 | 3 pedidos cambiados a Entregado | En máximo 5 min llegan 3 correos con liga; la columna de solicitud se llena; no se repiten al volver a correr |si|
| 17 (vivo) | RF7 | 3 respuestas al formulario de calificación (una con ID inexistente) | 2 notas guardadas en su fila y la del ID inexistente ignorada |si|
| 18 (auto) | RF8 | Conjunto de 6 pedidos conocido | 4 recibidos hoy, 3 programadas, 2 entregadas, 1 próxima, 1 sin cupo, 1 error, promedio 4.5 |si|
| 19 (vivo) | RF8 | Ejecutar `reporteDiario` con los pedidos de la demo | Las cifras del correo coinciden con el conteo a mano |si|
| 20 (vivo) | RNF1 | Computadoras del equipo apagadas; un pedido por el formulario | Se procesa y llegan los correos |si|
| 21 (vivo) | RNF2 | 5 pedidos, cronómetro | Todos con estado en máximo 5 min |si|
| 22 (vivo) | RNF3 | Cambiar el máximo de un repartidor en la hoja y enviar un pedido | El nuevo máximo se respeta sin tocar el código |si|

## 3. Revisión de código

Cada integrante revisa lo que hizo el otro; si trabajas solo, intercambia la revisión con otro equipo. Lo que encuentren se corrige y se anota el commit. Marca Sí o No con archivo y línea reales.

| Revisión | Sí / No | Dónde (archivo y línea) | Commit de la corrección |
|---|---|---|---|
| Hay lógica repetida en dos o más lugares |si|Principal.gs líneas 94 y 326: la misma expresión claveFecha(parsearFecha(f[COL.FECHA - 1]) new Date(0)). La validación de correo no se repite: solo está en Logica.gs línea 59 (correoValido)|Sin corrección: son dos líneas iguales de bajo riesgo; se puede mover a una función claveDeCelda|Sin corrección: son dos líneas iguales de bajo riesgo; se puede mover a una función claveDeCelda|
| Hay archivos o código que no se usan |si|Principal.gs, constantes COL.TELEFONO y COL.COMENTARIO: describen columnas de la hoja pero ninguna función las usa. Todas las funciones se llaman al menos una vez|Sin corrección: documentan el orden de las columnas|
| Las versiones del archivo coinciden con la ficha del stack |No hay diferencia|flujo/appsscript.json: runtimeVersion V8, igual que la ficha de 5-herramientas.md. La versión de clasp y Node se anotó a mano en la ficha|No hay que corregir|
| Hay páginas web, HTML o archivos de interfaz que el proyecto no pide |No|No hay|No hay que corregir |
| Hay contraseñas o datos fijos escritos dentro del código |No|datos fijos no hay|No hay que corregir |

