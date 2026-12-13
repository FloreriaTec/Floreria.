# Misión 3. Requisitos

## Funcionales

| ID | Requisito | Se cumple si… | Prioridad |
|---|---|---|---|
| RF1 | El sistema registra cada pedido que llega por el formulario, con un ID único | Con 10 pedidos de prueba enviados por el formulario, la hoja Pedidos tiene 10 filas y los 10 IDs son distintos | Debe |
| RF2 | El sistema valida cada pedido y, si trae errores (correo no válido, zona inexistente, fecha pasada, datos vacíos), lo marca como Error con el motivo, avisa al dueño y no le asigna repartidor | Con 4 pedidos con errores distintos, los 4 quedan en estado Error con su motivo, el dueño recibe 4 avisos y ninguno tiene repartidor | Debe |
| RF3 | El sistema asigna cada pedido válido a un repartidor activo de la zona del pedido, sin importar mayúsculas, acentos o espacios en la zona | Con pedidos de las zonas Centro y Norte (una escrita " CENTRO "), cada uno queda con un repartidor de su propia zona | Debe |
| RF4 | **(Restricción del caso)** Ningún repartidor recibe más entregas por día que su máximo; si no queda lugar, el pedido queda como Sin cupo y se avisa al dueño y al cliente | Con repartidores de zona Centro que suman 3 lugares y 4 pedidos del mismo día: 3 quedan Asignado, el 4.º queda Sin cupo, y ningún repartidor pasa de su máximo | Debe |
| RF5 | El sistema elige una hora libre del repartidor, dentro de la franja pedida (o la otra si está llena), y confirma al cliente por correo con fecha, hora y repartidor | Cada pedido Asignado tiene hora, el cliente recibe el correo con esa hora, y un repartidor nunca tiene dos entregas a la misma hora | Debe |
| RF6 | Cuando un pedido pasa a Entregado, el sistema pide la calificación al cliente por correo con una liga que ya trae el ID del pedido | Al marcar 3 pedidos como Entregado, en máximo 5 min el cliente de cada uno recibe el correo y la hoja registra la fecha de la solicitud; no se manda dos veces | Debe |
| RF7 | El sistema guarda la calificación (1 a 5) y el comentario únicamente si el pedido correspondiente está en estado Entregado | Con 3 respuestas al formulario, solo los pedidos Entregado reciben nota; pedidos Asignado, Sin cupo, Error o con ID inexistente se ignoran | Debe |
| RF8 | Cada día a las 20:00 el dueño recibe un reporte con los pedidos recibidos hoy, las entregas programadas para hoy (entregadas y pendientes), las de los próximos días, las entregas por repartidor, el total de pedidos por estado (asignados, entregados, sin cupo, con error) y el promedio de calificación | Con un conjunto de pedidos conocido, el correo trae las cifras que se obtienen contando a mano | Debe |

## No funcionales

| ID | Requisito | Se cumple si… | Prioridad |
|---|---|---|---|
| RNF1 | **Disponibilidad:** el flujo corre en la nube, sin ninguna computadora encendida | Con las computadoras del equipo apagadas, un pedido enviado por el formulario se procesa y llegan los correos | Debe |
| RNF2 | **Rendimiento:** un pedido queda procesado (asignado o marcado) en máximo 5 minutos desde que llega | Se envían 5 pedidos y se mide con cronómetro: ninguno tarda más de 5 min en tener estado | Debe |
| RNF3 | **Mantenibilidad:** zonas, repartidores, máximos de entrega, franjas y correo del dueño se cambian en la hoja de cálculo, sin editar el código | Se cambia el máximo de un repartidor en la hoja y el siguiente pedido ya respeta el nuevo valor sin volver a publicar el código | Debe |
