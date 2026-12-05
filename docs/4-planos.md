# Misión 4. Los planos – FloraFlow

## 1. Introducción

En esta misión se presenta el diseño lógico del sistema FloraFlow mediante diagramas de casos de uso, diagramas de clases y una tabla de trazabilidad.

Estos elementos permiten representar las interacciones entre los actores, las funcionalidades del sistema, su estructura interna y la relación entre los requisitos y los componentes diseñados.

## 2. Diagrama de casos de uso

### 2.1 Actores identificados

| Actor | Descripción |
|---|---|
| Cliente | Registra pedidos y proporciona calificaciones. |
| Encargado de la florería | Consulta y supervisa los pedidos y entregas. |
| Repartidor | Recibe asignaciones y reporta las entregas realizadas. |
| Formulario digital | Proporciona los pedidos al sistema. |
| Servicio de correo | Envía confirmaciones y solicitudes de calificación. |

### 2.2 Casos de uso

- Registrar pedido.
- Validar pedido.
- Identificar zona.
- Asignar repartidor.
- Controlar capacidad diaria.
- Determinar hora de entrega.
- Enviar confirmación.
- Registrar entrega.
- Solicitar calificación.
- Consultar pedidos y entregas.

### 2.3 Representación Mermaid

```mermaid
flowchart LR
    Cliente([Cliente])
    Encargado([Encargado])
    Repartidor([Repartidor])
    Forms([Formulario digital])
    Correo([Servicio de correo])

    subgraph FloraFlow["Sistema FloraFlow"]
        UC1([Registrar pedido])
        UC2([Validar pedido])
        UC3([Identificar zona])
        UC4([Asignar repartidor])
        UC5([Controlar capacidad diaria])
        UC6([Determinar hora])
        UC7([Enviar confirmación])
        UC8([Registrar entrega])
        UC9([Solicitar calificación])
        UC10([Consultar pedidos])
    end

    Cliente --> UC1
    Forms --> UC1
    UC1 --> UC2
    UC2 --> UC3
    UC3 --> UC4
    UC4 --> UC5
    UC5 --> UC6
    UC6 --> UC7
    UC7 --> Correo
    Repartidor --> UC8
    UC8 --> UC9
    UC9 --> Correo
    Cliente --> UC9
    Encargado --> UC10
    Repartidor --> UC4
    Encargado --> UC4
```

## 3. Diagrama de clases

### 3.1 Clases identificadas

**Pedido:** almacena los datos del cliente, la zona, la fecha y el estado de la entrega.

**Repartidor:** almacena la información del repartidor, su zona y capacidad diaria.

**AsignadorPedidos:** contiene la lógica para buscar repartidores, verificar disponibilidad y realizar asignaciones.

**Notificacion:** gestiona los mensajes enviados a los clientes.

**Calificacion:** almacena las evaluaciones proporcionadas por los clientes.

### 3.2 Representación Mermaid

```mermaid
classDiagram
    class Pedido {
        +String idPedido
        +String nombreCliente
        +String correoCliente
        +String direccion
        +String zona
        +Date fechaEntrega
        +String horaEntrega
        +String estado
        +registrar()
        +validar()
        +actualizarEstado()
    }

    class Repartidor {
        +String idRepartidor
        +String nombre
        +String zona
        +int capacidadDiaria
        +int entregasAsignadas
        +estaDisponible()
        +puedeRecibirPedido()
    }

    class AsignadorPedidos {
        +asignarPedido()
        +buscarPorZona()
        +verificarCapacidad()
        +determinarHora()
    }

    class Notificacion {
        +String idNotificacion
        +String destinatario
        +String tipo
        +String mensaje
        +Date fechaEnvio
        +enviarConfirmacion()
        +solicitarCalificacion()
    }

    class Calificacion {
        +String idCalificacion
        +String idPedido
        +int puntuacion
        +String comentario
        +Date fecha
        +registrarCalificacion()
    }

    Pedido "*" --> "0..1" Repartidor : asignado a
    AsignadorPedidos ..> Pedido : procesa
    AsignadorPedidos ..> Repartidor : consulta
    Pedido "1" --> "0..*" Notificacion : genera
    Pedido "1" --> "0..1" Calificacion : recibe
```

## 4. Tabla de trazabilidad

| Requisito | Caso de uso | Clase | Paso del flujo |
|---|---|---|---|
| RF1 | Registrar pedido | Pedido | 1. Recibir pedido |
| RF2 | Validar pedido | Pedido | 2. Validar información |
| RF3 | Identificar zona | Pedido, AsignadorPedidos | 3. Identificar zona |
| RF4 | Asignar repartidor y controlar capacidad | Repartidor, AsignadorPedidos | 4. Buscar repartidor y verificar capacidad |
| RF5 | Determinar hora y confirmar | Pedido, Notificacion | 5. Asignar hora y enviar confirmación |
| RF6 | Registrar entrega y solicitar calificación | Pedido, Calificacion, Notificacion | 6. Registrar entrega y solicitar evaluación |
| RNF1 | Ejecutar proceso en la nube | AsignadorPedidos | Todos los pasos |
| RNF2 | Ejecutar operaciones automáticamente | AsignadorPedidos, Pedido | Todos los pasos |
| RNF3 | Gestionar datos incorrectos | Pedido, AsignadorPedidos | 2. Validar y gestionar errores |

## 5. Relación de clases y requisitos

| Clase | Requisitos relacionados |
|---|---|
| Pedido | RF1, RF2, RF3, RF5, RF6, RNF3 |
| Repartidor | RF3, RF4 |
| AsignadorPedidos | RF3, RF4, RNF1, RNF2, RNF3 |
| Notificacion | RF5, RF6 |
| Calificacion | RF6 |

Todas las clases propuestas tienen relación con al menos un requisito del sistema.

## 6. Restricción principal del caso 12

Cada repartidor tiene un máximo de entregas por día.

El sistema deberá verificar la capacidad disponible antes de asignar un nuevo pedido.

Ejemplo:

| Repartidor | Zona | Capacidad diaria | Asignadas |
|---|---|---:|---:|
| A | Norte | 3 | 3 |
| B | Norte | 4 | 2 |
| C | Sur | 2 | 1 |

Si llega un nuevo pedido de la zona Norte, el repartidor A no podrá recibirlo porque alcanzó su capacidad máxima. El sistema podrá asignarlo al repartidor B si continúa disponible.

Si ningún repartidor de la zona tiene capacidad, el pedido quedará pendiente de asignación.

## 7. Conclusión

Los diagramas elaborados permiten representar el funcionamiento y la estructura lógica de FloraFlow.

El diagrama de casos de uso identifica los actores y las operaciones del sistema. El diagrama de clases establece los componentes necesarios para implementar las funcionalidades. Finalmente, la tabla de trazabilidad relaciona los requisitos con los casos de uso, las clases y los pasos del flujo.

Este diseño servirá como referencia para la selección de herramientas y la posterior implementación del proceso automatizado.

## 8. Estado de la misión

- Diagrama de casos de uso: elaborado.
- Diagrama de clases: elaborado.
- Tabla de trazabilidad: elaborada.
- Relación entre requisitos y clases: identificada.
- Validación mediante implementación: pendiente.

---

**Proyecto integrador: Automatización de un proceso de negocio**

**Caso 12: Florería**

**Sistema: FloraFlow**
