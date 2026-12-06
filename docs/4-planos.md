# Misión 4. Planos del sistema – FloraFlow

## 1. Introducción

Esta misión presenta los planos de análisis y diseño del sistema FloraFlow, tomando como base los requisitos funcionales y no funcionales establecidos en la Misión 3.

Se incluyen:

- Diagrama de casos de uso.
- Diagrama de clases.
- Tabla de trazabilidad entre requisitos, casos de uso, clases y pasos del proceso.

El diseño conserva la restricción principal del caso 12: cada repartidor tiene un máximo de entregas por día.

## 2. Diagrama de casos de uso

El diagrama representa los actores que interactúan con FloraFlow y las funciones que realiza el sistema para atender los requisitos.

```mermaid
flowchart LR
    Cliente([Actor: Cliente])
    Formulario([Sistema externo: Formulario digital])
    Repartidor([Actor: Repartidor])
    Correo([Sistema externo: Servicio de correo])
    Disparador([Sistema externo: Disparador del flujo])

    subgraph FloraFlow["Sistema FloraFlow"]
        UC0([UC0: Ejecutar proceso automatizado])
        UC1([UC1: Registrar pedido])
        UC2([UC2: Validar información del pedido])
        UC3([UC3: Identificar zona y buscar repartidor])
        UC4([UC4: Asignar pedido y controlar capacidad diaria])
        UC5([UC5: Determinar horario y confirmar pedido])
        UC6([UC6: Registrar entrega])
        UC7([UC7: Solicitar y registrar calificación])
        UC8([UC8: Dejar pedido pendiente de asignación])
    end

    Cliente --- UC1
    Cliente --- UC5
    Cliente --- UC7

    Formulario --- UC1
    Disparador --- UC0

    Repartidor --- UC6
    Correo --- UC5
    Correo --- UC7

    UC0 --- UC1
    UC0 --- UC2
    UC0 --- UC3
    UC0 --- UC4
    UC0 --- UC5
    UC0 --- UC6
    UC0 --- UC7

    UC2 --- UC3
    UC3 --- UC4
    UC4 --- UC5
    UC4 --- UC8
    UC6 --- UC7
```

**Descripción de los actores:**

- **Cliente:** proporciona los datos del pedido, recibe la confirmación del horario y puede proporcionar una calificación.
- **Formulario digital:** sistema externo que entrega los datos del pedido a FloraFlow.
- **Repartidor:** realiza la entrega y comunica que el pedido fue entregado.
- **Servicio de correo:** permite enviar confirmaciones y solicitudes de calificación.
- **Disparador del flujo:** activa el proceso automatizado.

**Descripción de los casos de uso:**

| Caso de uso | Función |
|---|---|
| UC0 | Ejecutar el proceso automatizado. |
| UC1 | Registrar los pedidos recibidos. |
| UC2 | Comprobar que los datos estén completos. |
| UC3 | Identificar la zona y buscar repartidores correspondientes. |
| UC4 | Asignar pedidos respetando la capacidad diaria. |
| UC5 | Determinar el horario y enviar la confirmación. |
| UC6 | Registrar que un pedido fue entregado. |
| UC7 | Solicitar y registrar la calificación del cliente. |
| UC8 | Mantener pendiente un pedido cuando no exista un repartidor disponible. |

## 3. Diagrama de clases

El siguiente diagrama presenta las clases principales, sus atributos, métodos y relaciones.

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
        +validarDatos()
        +asignarRepartidor()
        +actualizarEstado()
        +marcarEntregado()
    }

    class Repartidor {
        +String idRepartidor
        +String nombre
        +String zona
        +int capacidadDiaria
        +contarEntregas(fecha)
        +tieneCapacidad(fecha)
        +recibirPedido(pedido)
    }

    class AsignadorPedidos {
        +identificarZona(pedido)
        +buscarPorZona(zona)
        +verificarCapacidad(repartidor, fecha)
        +asignarPedido(pedido)
        +determinarHora(pedido)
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
        +Date fechaRegistro
        +registrarCalificacion()
    }

    Repartidor "0..1" <-- "0..*" Pedido : asignado a
    Pedido "1" --> "0..*" Notificacion : genera
    Pedido "1" --> "0..1" Calificacion : recibe
    AsignadorPedidos ..> Pedido : procesa
    AsignadorPedidos ..> Repartidor : consulta y asigna
```

**Descripción de las clases:**

### Pedido

Almacena la información de cada pedido, incluyendo los datos del cliente, la dirección, la zona, la fecha y el horario de entrega, además de su estado.

Sus métodos permiten registrar, validar, asignar y actualizar los pedidos.

### Repartidor

Contiene los datos de cada repartidor, su zona de trabajo y su capacidad diaria.

El método `tieneCapacidad(fecha)` comprueba si puede recibir otro pedido en la fecha correspondiente.

### AsignadorPedidos

Coordina la asignación automática de pedidos.

Busca repartidores de la zona correspondiente, verifica su capacidad y determina el horario de entrega.

### Notificacion

Administra los mensajes enviados a los clientes, incluyendo las confirmaciones y las solicitudes de calificación.

### Calificacion

Almacena la calificación proporcionada por el cliente después de completarse la entrega.

## 4. Tabla de trazabilidad

La siguiente tabla relaciona cada requisito de la Misión 3 con los casos de uso, las clases y los pasos del proceso que permiten cumplirlo.

| Requisito | Caso de uso | Clases relacionadas | Paso del proceso |
|---|---|---|---|
| RF1 | UC1 | Pedido | P1: Registrar pedido. |
| RF2 | UC2 | Pedido | P2: Validar información. |
| RF3 | UC3 | Pedido, AsignadorPedidos, Repartidor | P3: Identificar zona y buscar repartidores. |
| RF4 | UC4, UC8 | Pedido, Repartidor, AsignadorPedidos | P4: Verificar capacidad y asignar o dejar pendiente. |
| RF5 | UC5 | Pedido, AsignadorPedidos, Notificacion | P5: Determinar horario y enviar confirmación. |
| RF6 | UC6, UC7 | Pedido, Notificacion, Calificacion | P6: Registrar entrega y solicitar calificación. |
| RNF1 | UC0 | AsignadorPedidos | P0-P6: Ejecutar el proceso mediante servicios en la nube. |
| RNF2 | UC0 | AsignadorPedidos, Pedido, Notificacion | P0-P6: Completar las operaciones sin intervención manual entre pasos. |
| RNF3 | UC2, UC0 | Pedido, AsignadorPedidos | P2: Identificar pedidos incorrectos y continuar con los demás. |

## 5. Secuencia general del proceso

Los pasos siguientes muestran cómo se relacionan los requisitos con el funcionamiento de FloraFlow.

1. **P0. Activación:** el disparador inicia el flujo automatizado.
2. **P1. Registro:** el sistema recibe y registra los pedidos.
3. **P2. Validación:** comprueba que los datos estén completos. Los pedidos incorrectos se identifican y no impiden procesar los demás.
4. **P3. Identificación de zona:** determina la zona de entrega y busca repartidores correspondientes.
5. **P4. Asignación:** comprueba la capacidad diaria de cada repartidor y asigna el pedido a uno disponible.
6. **P4.1. Pendiente:** si ningún repartidor de la zona tiene capacidad, el pedido queda pendiente de asignación.
7. **P5. Confirmación:** determina la hora de entrega y envía la confirmación al cliente.
8. **P6. Entrega y calificación:** registra la entrega y genera la solicitud de calificación para el cliente.

## 6. Restricción principal del caso

FloraFlow debe comprobar la capacidad diaria antes de asignar cualquier pedido.

Por ejemplo, si un repartidor tiene una capacidad máxima de tres entregas y ya tiene tres pedidos asignados para la misma fecha, el sistema no puede asignarle otro pedido para ese día.

La comprobación debe considerar la fecha de entrega correspondiente. Si otro repartidor de la misma zona tiene capacidad disponible, el sistema podrá asignarle el pedido. Si ninguno tiene capacidad, deberá quedar pendiente de asignación.

## 7. Decisiones de diseño

1. **Separación de responsabilidades:** la clase `AsignadorPedidos` se encarga de coordinar la asignación, mientras que `Pedido` y `Repartidor` almacenan y administran sus propios datos.
2. **Control de capacidad por fecha:** la disponibilidad de cada repartidor se comprueba considerando sus pedidos asignados para la fecha de entrega solicitada.
3. **Manejo de pedidos pendientes:** cuando no existe un repartidor disponible en la zona, el pedido conserva el estado pendiente de asignación, sin incumplir la capacidad diaria.

## 8. Conclusión

Los diagramas y la tabla de trazabilidad representan la estructura y el funcionamiento previsto de FloraFlow a partir de los requisitos definidos en la Misión 3.

Cada requisito funcional está relacionado con uno o varios casos de uso, clases y pasos del proceso. Los requisitos no funcionales se reflejan en las condiciones generales de ejecución y procesamiento.

El diseño mantiene como condición obligatoria el respeto de la capacidad diaria de los repartidores y servirá como base para seleccionar las herramientas tecnológicas en la Misión 5.

## 9. Estado de la misión

- Diagrama de casos de uso elaborado.
- Diagrama de clases elaborado.
- Atributos y métodos definidos.
- Relaciones entre clases establecidas.
- Tabla de trazabilidad completada.
- Restricción de capacidad diaria incorporada.
- Validación de los diagramas: pendiente.
