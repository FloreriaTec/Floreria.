# Misión 3. Especificación de requisitos – FloraFlow

## 1. Introducción

FloraFlow es un sistema de automatización diseñado para gestionar los pedidos y entregas de una florería.

Esta especificación establece los requisitos funcionales y no funcionales que deberá cumplir el sistema, considerando las necesidades del negocio y las restricciones establecidas para el caso 12: Florería.

## 2. Objetivo

Definir las funcionalidades y condiciones de funcionamiento necesarias para automatizar la asignación de pedidos a repartidores por zona, respetando su capacidad diaria, confirmando los horarios de entrega y solicitando calificaciones a los clientes.

## 3. Alcance

El sistema contempla los siguientes procesos:

- Registro de pedidos con fecha de entrega.
- Validación de información de los pedidos.
- Identificación de zonas de entrega.
- Consulta de repartidores disponibles.
- Asignación automática de pedidos.
- Control del máximo de entregas diarias por repartidor.
- Determinación y confirmación de horarios.
- Registro de entregas realizadas.
- Solicitud de calificaciones a los clientes.

## 4. Requisitos funcionales

### RF1. Registro de pedidos

El sistema deberá registrar cada pedido recibido, incluyendo los datos del cliente y la fecha de entrega solicitada.

### RF2. Validación de pedidos

El sistema deberá comprobar que los pedidos contengan la información necesaria para realizar su procesamiento y asignación.

### RF3. Identificación de zona

El sistema deberá identificar la zona de entrega de cada pedido y buscar repartidores que correspondan a dicha zona.

### RF4. Asignación y control de capacidad

El sistema deberá asignar automáticamente cada pedido a un repartidor de la zona correspondiente, verificando que no supere su máximo de entregas diarias.

### RF5. Confirmación de horarios

El sistema deberá determinar una hora de entrega para cada pedido asignado y enviar la confirmación correspondiente al cliente.

### RF6. Registro de entrega y calificación

El sistema deberá registrar las entregas realizadas y solicitar una calificación al cliente después de completarse la entrega.

## 5. Requisitos no funcionales

### RNF1. Ejecución en la nube

El sistema deberá ejecutarse mediante servicios en la nube, sin depender de que las computadoras de los integrantes permanezcan encendidas.

### RNF2. Automatización autónoma

Una vez activado el proceso mediante su disparador, el sistema deberá completar las operaciones correspondientes sin intervención manual entre sus pasos.

### RNF3. Tolerancia a datos incorrectos

El sistema deberá identificar los pedidos con información incorrecta y permitir que los demás pedidos continúen procesándose sin detener todo el flujo.

## 6. Tabla de requisitos y criterios de aceptación

| ID | Requisito | Se cumple si… | Prioridad |
|---|---|---|---|
| RF1 | Registrar pedidos con datos del cliente y fecha de entrega. | Con 5 pedidos de prueba, los 5 quedan registrados correctamente. | Debe |
| RF2 | Validar la información de los pedidos. | De 5 pedidos, 3 completos continúan y 2 incompletos se identifican como inválidos. | Debe |
| RF3 | Identificar zonas y buscar repartidores correspondientes. | Con pedidos de las zonas Norte y Sur, cada uno se relaciona con un repartidor de su zona. | Debe |
| RF4 | Asignar pedidos respetando la capacidad diaria. | Un repartidor con capacidad de 3 y 3 pedidos asignados no recibe un cuarto pedido. | Debe |
| RF5 | Determinar horarios y confirmar entregas. | Al procesar 3 pedidos asignados, se registra una hora y se envía la confirmación a cada cliente. | Debe |
| RF6 | Registrar entregas y solicitar calificaciones. | Al marcar 3 pedidos como entregados, se registra su estado y se generan 3 solicitudes de calificación. | Debe |
| RNF1 | Ejecutar el proceso en la nube. | El flujo continúa funcionando sin depender de las computadoras de los integrantes. | Debe |
| RNF2 | Completar el proceso sin intervención manual. | Al activar el flujo con 5 pedidos, todas las operaciones se completan sin intervención entre pasos. | Debe |
| RNF3 | Gestionar información incorrecta sin detener todo el proceso. | Al procesar 5 pedidos, incluyendo 2 con información incorrecta, se identifican los errores y los otros 3 continúan. | Debe |

## 7. Restricción principal del caso

La restricción obligatoria del caso 12 establece que cada repartidor tiene un máximo de entregas por día.

FloraFlow deberá respetar esta condición en todas las asignaciones.

Ejemplo de datos de prueba:

| Repartidor | Zona | Capacidad diaria | Pedidos asignados |
|---|---|---:|---:|
| Repartidor A | Norte | 3 | 3 |
| Repartidor B | Norte | 4 | 2 |
| Repartidor C | Sur | 2 | 1 |

Si llega un nuevo pedido para la zona Norte, el sistema no podrá asignarlo al Repartidor A porque ya alcanzó su capacidad máxima. Deberá buscar otro repartidor disponible de esa zona.

Si ningún repartidor de la zona tiene capacidad disponible, el pedido deberá quedar pendiente de asignación.

Esta regla es indispensable para considerar resuelto el caso seleccionado.

## 8. Consideraciones para las pruebas

Las pruebas de los requisitos se realizarán utilizando datos ficticios.

Se comprobarán:

- El registro correcto de los pedidos.
- La identificación de información incompleta.
- La correspondencia entre zonas y repartidores.
- El cumplimiento de la capacidad diaria.
- El envío de confirmaciones con horarios.
- El registro de entregas y las solicitudes de calificación.
- La ejecución autónoma del proceso.
- La continuidad del flujo ante pedidos incorrectos.

Los resultados obtenidos se documentarán posteriormente en la Misión 7.

## 9. Conclusión

La especificación de requisitos establece las funcionalidades y condiciones necesarias para desarrollar FloraFlow de acuerdo con las necesidades del negocio y las características del caso 12.

Los requisitos definidos servirán como base para elaborar los diagramas de análisis, seleccionar las herramientas tecnológicas, implementar el flujo de automatización y realizar las pruebas correspondientes.

La restricción de capacidad diaria de los repartidores será una condición obligatoria durante el funcionamiento del sistema.

## 10. Estado de la misión

- 6 requisitos funcionales definidos.
- 3 requisitos no funcionales definidos.
- Criterios de aceptación establecidos.
- Restricción del caso incorporada.
- Datos de prueba propuestos.
- Validación mediante ejecución: pendiente.

---

**Proyecto integrador: Automatización de un proceso de negocio**

**Caso 12: Florería**

**Sistema: FloraFlow**
