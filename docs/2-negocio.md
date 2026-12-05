# Misión 2. Análisis del negocio – FloraFlow

## 1. Introducción

FloraFlow es una propuesta de automatización de procesos de negocio enfocada en mejorar la gestión de pedidos y entregas de una florería.

El sistema busca optimizar las actividades administrativas relacionadas con la recepción de pedidos, asignación de repartidores, organización de horarios, confirmación de entregas y evaluación del servicio.

Mediante herramientas tecnológicas en la nube se pretende reducir el trabajo manual, mejorar la coordinación de las entregas y facilitar el seguimiento de los pedidos.

## 2. Descripción del negocio

La florería es un establecimiento dedicado a la venta y preparación de arreglos florales para diferentes ocasiones, como cumpleaños, aniversarios, graduaciones, celebraciones y eventos especiales.

Su operación requiere recibir pedidos, preparar productos, organizar las entregas y mantener comunicación con los clientes.

El proceso de distribución presenta una necesidad de organización, especialmente cuando existen diferentes zonas de entrega, varios repartidores y límites de capacidad diaria.

FloraFlow propone automatizar estas actividades para mejorar el funcionamiento del negocio.

## 3. Problemática identificada

La gestión manual de pedidos puede ocasionar:

- Asignaciones incorrectas de repartidores.
- Exceso de pedidos asignados a una misma persona.
- Dificultades para organizar horarios.
- Retrasos en la confirmación de entregas.
- Falta de seguimiento de los pedidos.
- Ausencia de un mecanismo organizado para conocer la satisfacción del cliente.

Estas situaciones pueden afectar la eficiencia operativa y la calidad del servicio.

## 4. Objetivo del modelo de negocio

Implementar una solución tecnológica que permita mejorar la administración de los pedidos y entregas de una florería mediante la automatización de tareas operativas, el control de disponibilidad de repartidores y la comunicación con los clientes.

## 5. Business Model Canvas

### 5.1 Segmentos de clientes

- Personas que compran arreglos florales para ocasiones especiales.
- Clientes que solicitan entregas a domicilio.
- Encargados y administradores de la florería.
- Personal responsable de la distribución de pedidos.

### 5.2 Propuesta de valor

FloraFlow proporciona una solución para organizar y automatizar el proceso de distribución de pedidos mediante:

- Registro organizado de pedidos.
- Asignación automática de repartidores según la zona.
- Control de capacidad máxima diaria.
- Organización de fechas y horarios.
- Confirmaciones automáticas para los clientes.
- Solicitudes de calificación después de las entregas.

### 5.3 Canales

- Atención presencial.
- Llamadas telefónicas.
- WhatsApp.
- Formularios digitales mediante Google Forms.
- Correo electrónico para notificaciones.

### 5.4 Relaciones con clientes

- Confirmaciones automáticas de pedidos.
- Comunicación de fecha y hora de entrega.
- Notificaciones ante problemas de disponibilidad.
- Solicitudes de calificación del servicio.
- Seguimiento de los pedidos registrados.

### 5.5 Fuentes de ingresos

- Venta de ramos y arreglos florales.
- Venta de productos para ocasiones especiales.
- Decoraciones florales para eventos.
- Servicios de entrega a domicilio, cuando correspondan.

FloraFlow funciona como una herramienta de apoyo administrativo y no como una fuente de ingresos independiente.

### 5.6 Recursos clave

- Personal de la florería.
- Repartidores.
- Inventario de flores y materiales.
- Información de clientes y pedidos.
- Google Sheets para almacenar información.
- Google Forms para recibir registros.
- Google Apps Script para automatizar procesos.
- Gmail para enviar notificaciones.

### 5.7 Actividades clave

- Recepción de pedidos.
- Preparación de arreglos florales.
- Validación de información.
- Identificación de zonas de entrega.
- Consulta de disponibilidad de repartidores.
- Asignación de horarios.
- Confirmación y registro de entregas.
- Solicitud de calificaciones.
- Elaboración de reportes.

### 5.8 Socios clave

- Proveedores de flores.
- Proveedores de materiales y empaques.
- Personal de reparto.
- Proveedores de servicios tecnológicos.

### 5.9 Estructura de costos

- Compra de flores y materiales.
- Salarios del personal.
- Gastos de transporte.
- Mantenimiento de vehículos.
- Empaques y materiales de presentación.
- Gastos operativos.
- Servicios tecnológicos utilizados en el proceso.

## 6. Propuesta de automatización

El sistema FloraFlow contempla el siguiente proceso:

1. El cliente registra su pedido mediante un formulario.
2. El sistema recibe y valida la información.
3. Se identifica la zona y fecha de entrega.
4. Se consultan los repartidores disponibles.
5. Se verifica que no se supere la capacidad máxima diaria.
6. Se asigna el repartidor y horario correspondiente.
7. Se envía una confirmación al cliente.
8. Se registra el resultado de la entrega.
9. Se solicita una calificación del servicio.
10. Se actualiza la información para generar reportes.

Cuando no existe disponibilidad, el sistema registra el pedido como pendiente y notifica la situación.

## 7. Análisis del ahorro estimado

Para evaluar el beneficio de la automatización se plantea un escenario de referencia con 200 pedidos mensuales.

Los tiempos utilizados son supuestos iniciales que deberán comprobarse mediante pruebas.

| Variable | Proceso manual | Proceso automatizado |
|---|---:|---:|
| Pedidos mensuales | 200 | 200 |
| Tiempo por pedido | 12 minutos | 4 minutos |
| Tiempo mensual | 2,400 minutos | 800 minutos |

### 7.1 Cálculo del tiempo manual

200 pedidos × 12 minutos = 2,400 minutos.

### 7.2 Cálculo del tiempo automatizado

200 pedidos × 4 minutos = 800 minutos.

### 7.3 Ahorro mensual

2,400 - 800 = 1,600 minutos.

1,600 / 60 = 26.67 horas mensuales.

### 7.4 Porcentaje de reducción del tiempo

((2,400 - 800) / 2,400) × 100 = 66.67 %.

Por lo tanto, bajo los supuestos establecidos, FloraFlow podría reducir aproximadamente un 66.67 % del tiempo administrativo considerado.

### 7.5 Beneficios esperados

- Reducción del tiempo dedicado a organizar pedidos.
- Menor riesgo de superar la capacidad diaria de los repartidores.
- Mejor organización de las zonas de entrega.
- Mayor rapidez en la comunicación con los clientes.
- Mejor seguimiento de los pedidos.
- Disponibilidad de información para evaluar el servicio.

### 7.6 Consideraciones

Los resultados anteriores son estimaciones y no representan mediciones reales.

Para determinar el ahorro económico será necesario conocer el costo por hora del personal y realizar pruebas que permitan comparar los tiempos de operación antes y después de la automatización.

## 8. Conclusión

El análisis del modelo de negocio permite identificar que la gestión de pedidos y entregas representa un proceso importante para el funcionamiento de una florería.

FloraFlow propone una solución tecnológica que permite organizar las entregas, controlar la capacidad de los repartidores y mejorar la comunicación con los clientes.

La automatización puede generar beneficios operativos al reducir las actividades manuales y facilitar el seguimiento de los pedidos.

Con su implementación se espera mejorar la eficiencia del negocio y proporcionar información útil para la toma de decisiones.

## 9. Estado de la misión

**Misión 2: Análisis del negocio**

- Modelo Business Model Canvas: desarrollado como propuesta.
- Identificación de la problemática: desarrollada.
- Propuesta de automatización: desarrollada.
- Estimación de ahorro: calculada mediante supuestos.
- Validación con datos reales: pendiente de pruebas.

---

**Proyecto integrador – Caso 12: Florería**

**Sistema: FloraFlow**
