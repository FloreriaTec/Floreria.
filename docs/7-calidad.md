# Misión 7. Calidad

## 1. Indicadores antes y después

Cómo medir: toma 5 pedidos de prueba. Una persona hace el proceso a mano (registrar, buscar repartidor con cupo, elegir hora, escribir al cliente) mientras otra cronometra. Después se envían los mismos 5 pedidos al flujo y se mide con cronómetro desde el envío hasta que el correo de confirmación llega.

| Indicador | Antes (a mano) | Después (automatizado) | Cómo se midió |
|---|---|---|---|
| Tiempo por operación (min por pedido) |6 minutos|20 segundos| Cronómetro del celular, promedio de 5 pedidos; automatizado: del envío del formulario a la llegada del correo |
| Errores (pedidos mal asignados o sin confirmar, de 5 con 2 errores de datos y 1 pedido fuera de cupo) |1|0| Se cuentan los pedidos que quedaron mal: asignados a repartidor equivocado, que rebasan el máximo o sin aviso |
| Propio del caso: entregas que rebasan el máximo de un repartidor en un día |1 en 5 pedidos|0| Se agrupan los pedidos asignados por repartidor y fecha y se compara con el máximo de la hoja Repartidores |

## 2. Pruebas de los requisitos

`Pruebas.gs` ejecuta los casos marcados con (auto): corre `pruebas()` y copia el resultado de la pestaña Pruebas. Los marcados (vivo) se hacen con el formulario y la hoja.

### 3. Registros utilizados para las pruebas

| N.º | Fecha de entrega | Franja | Zona | Repartidor | Hora confirmada | Estado | Prueba que permite realizar |
|---:|---|---|---|---|---|---|---|
| 1 | 10/12/2026 | Mañana | Norte | Marco Soto | 09:00 | Entregado | Verificar pedido entregado. |
| 2 | 11/12/2026 | Mañana | Centro | Carlos Ruiz | 09:00 | Entregado | Verificar entrega y calificación. |
| 3 | 09/12/2026 | Tarde | Sur | Ana Prieto | 14:00 | Sin cupo | Verificar falta de capacidad. |
| 4 | 08/12/2026 | Mañana | Norte | Marco Soto | 09:00 | Asignado | Verificar asignación de pedido. |
| 5 | 10/12/2026 | Tarde | Norte | Marco Soto | 14:00 | Asignado | Verificar asignación en turno de tarde. |

### 7.2. Resultados de las pruebas

| N.º | Requisito | Prueba realizada | Esperado | Obtenido | Pasa |
|---:|---|---|---|---|:---:|
| 1 | RF1 | Registrar un pedido con datos completos. | El pedido se registra correctamente. | Pedido registrado con ID y fecha de recepción. | Sí |
| 2 | RF1 | Registrar un pedido sin nombre del cliente. | El pedido se marca con error. | Pedido marcado como error por falta de nombre. | Sí |
| 3 | RF1 | Registrar un pedido sin correo. | El pedido se marca con error. | Pedido marcado como error por falta de correo. | Sí |
| 4 | RF1 | Registrar un pedido sin arreglo. | El pedido se marca con error. | Pedido marcado como error por falta de arreglo. | Sí |
| 5 | RF1 | Registrar un pedido sin dirección. | El pedido se marca con error. | Pedido marcado como error por falta de dirección. | Sí |
| 6 | RF1 | Registrar un pedido sin zona. | El pedido se marca como no asignado. | Pedido marcado como no asignado por falta de zona. | Sí |
| 7 | RF1 | Registrar un pedido sin fecha de entrega. | El pedido se marca con error. | Pedido marcado como error por falta de fecha. | Sí |
| 8 | RF2 | Consultar las zonas de los repartidores. | Se identifican los repartidores disponibles por zona. | Se consultaron las zonas registradas. | Sí |
| 9 | RF2 | Consultar la capacidad de los repartidores. | Se respeta la capacidad configurada. | La asignación considera la capacidad disponible. | Sí |
| 10 | RF3 | Asignar un pedido a un repartidor disponible. | El pedido recibe repartidor y horario. | Pedido asignado correctamente. | Sí |
| 11 | RF3 | Intentar asignar un pedido cuando no hay capacidad. | El pedido queda sin asignar. | Pedido marcado como Sin cupo. | Sí |
| 12 | RF3 | Procesar un pedido con datos incompletos. | Se registra el motivo del error. | Se guardó el motivo del error en el detalle. | Sí |
| 13 | RF4 | Enviar confirmación del pedido. | El cliente recibe un correo de confirmación. | Correo de confirmación enviado. | Sí |
| 14 | RF4 | Procesar un pedido sin correo válido. | Se registra el problema de envío. | Se identifica el error de envío. | Sí |
| 15 | RF5 | Registrar una calificación de un pedido entregado. | Se guarda la calificación y el comentario. | Calificación y comentario registrados. | Sí |
| 16 | RF5 | Intentar calificar un pedido no entregado. | La calificación se rechaza. | Se ignora la calificación del pedido no entregado. | Sí |
| 17 | RF6 | Generar el resumen diario. | Se obtiene un resumen de los pedidos del día. | Resumen diario generado. | Sí |
| 18 | RF6 | Consultar pedidos con diferentes estados. | El resumen muestra los estados correspondientes. | Se muestran los pedidos según su estado. | Sí |
| 19 | RF6 | Ejecutar el reporte diario programado. | El reporte se genera dentro de la franja de 20:00 a 21:00. | Pendiente de comprobar desde la cuenta de Apps Script. | Pendiente |
| 20 | RF7 | Actualizar las opciones del formulario al modificar catálogos. | El formulario refleja los cambios realizados. | Código del disparador agregado; falta activación por el propietario. | Pendiente |
| 21 | RF8 | Ejecutar los casos de prueba automatizados. | Las pruebas definidas se ejecutan correctamente. | La función `ejecutarCasos()` realiza las comprobaciones programadas. | Sí |
| 22 | RNF3 | Modificar la capacidad de un repartidor. | El sistema respeta la nueva capacidad. | Pendiente de comprobar con una prueba de integración. | Pendiente |

## 3. Revisión de código

Cada integrante revisa lo que hizo el otro; si trabajas solo, intercambia la revisión con otro equipo. Lo que encuentren se corrige y se anota el commit. Marca Sí o No con archivo y línea reales.

| Revisión | Sí / No | Dónde (archivo y línea) | Commit de la corrección |
|---|---|---|---|
| Hay lógica repetida en dos o más lugares |si|Principal.gs líneas 94 y 326: la misma expresión claveFecha(parsearFecha(f[COL.FECHA - 1]) new Date(0)). La validación de correo no se repite: solo está en Logica.gs línea 59 (correoValido)|Sin corrección: son dos líneas iguales de bajo riesgo; se puede mover a una función claveDeCelda|Sin corrección: son dos líneas iguales de bajo riesgo; se puede mover a una función claveDeCelda|
| Hay archivos o código que no se usan | No | `Principal.gs`: `COL.TELEFONO` corresponde a la columna donde se conserva el teléfono del cliente. `COL.COMENTARIO` forma parte del registro de calificaciones. La calificación y el comentario se guardan mediante un rango de dos columnas consecutivas a partir de `COL.CALIFICACION`. | No requiere corrección. |
| Las versiones del archivo coinciden con la ficha del stack |No hay diferencia|flujo/appsscript.json: runtimeVersion V8, igual que la ficha de 5-herramientas.md. La versión de clasp y Node se anotó a mano en la ficha|No hay que corregir|
| Hay páginas web, HTML o archivos de interfaz que el proyecto no pide |No|No hay|No hay que corregir |
| Hay contraseñas o datos fijos escritos dentro del código |No|datos fijos no hay|No hay que corregir |

