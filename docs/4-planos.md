# Misión 4. Los planos

## Casos de uso

Actores: **Cliente** y **Repartidor** (personas), **Dueño de la florería** (responsable que recibe avisos y reporte) y **Google (Forms y correo)**, el sistema externo que entrega los formularios y envía los correos.

```mermaid
flowchart LR
    Cliente([Cliente])
    Repartidor([Repartidor])
    Dueno([Dueño de la florería])
    Google([Google: Forms y correo])

    subgraph Sistema["Sistema de entregas de la florería"]
        UC1(["UC1 Registrar pedido"])
        UC2(["UC2 Validar pedido"])
        UC3(["UC3 Asignar repartidor y hora"])
        UC4(["UC4 Confirmar al cliente"])
        UC5(["UC5 Avisar excepción"])
        UC6(["UC6 Marcar entrega"])
        UC7(["UC7 Solicitar calificación"])
        UC8(["UC8 Registrar calificación"])
        UC9(["UC9 Generar reporte diario"])
    end

    Cliente --> UC1
    Cliente --> UC8
    Repartidor --> UC6
    UC1 -.->|incluye| UC2
    UC2 -.->|incluye| UC3
    UC3 -.->|incluye| UC4
    UC2 -.->|extiende: hay error| UC5
    UC3 -.->|extiende: sin cupo| UC5
    UC6 -.->|incluye| UC7
    UC4 --> Cliente
    UC4 --> Repartidor
    UC5 --> Dueno
    UC7 --> Cliente
    UC9 --> Dueno
    Google --- UC1
    Google --- UC4
    Google --- UC7
    Google --- UC8
```

| Caso de uso | Qué hace el sistema |
|---|---|
| UC1 Registrar pedido | Toma el pedido del formulario (o la fila nueva de la hoja) y le pone un ID único |
| UC2 Validar pedido | Revisa correo, zona, fecha, franja y datos obligatorios |
| UC3 Asignar repartidor y hora | Elige repartidor de la zona con lugar ese día y una hora libre |
| UC4 Confirmar al cliente | Correo al cliente con fecha, hora y repartidor; aviso al repartidor |
| UC5 Avisar excepción | Marca Error o Sin cupo y avisa al dueño (y al cliente si hay correo) |
| UC6 Marcar entrega | El repartidor cambia el Estado a Entregado |
| UC7 Solicitar calificación | Correo al cliente con la liga que ya trae el ID del pedido |
| UC8 Registrar calificación | Guarda la nota y el comentario en la fila del pedido |
| UC9 Generar reporte diario | Cuenta entregas, incidencias y promedio, y lo manda al dueño |

## Diagrama de clases

```mermaid
classDiagram
    class Pedido {
        +String id
        +String cliente
        +String correo
        +String arreglo
        +String direccion
        +String zona
        +Date fechaEntrega
        +String franja
        +String estado
        +String detalle
        +validar() String[]
    }
    class Repartidor {
        +String nombre
        +String correo
        +String zona
        +int maxEntregasDia
        +boolean activo
        +entregasEn(fecha) int
        +tieneCupo(fecha) boolean
    }
    class Franja {
        +String nombre
        +String[] horarios
        +primeraHoraLibre(repartidor, fecha) String
    }
    class Asignador {
        +asignar(pedido) Asignacion
    }
    class Asignacion {
        +boolean ok
        +Repartidor repartidor
        +String hora
        +String motivo
    }
    class Notificador {
        +enviarConfirmacion(pedido, asignacion)
        +enviarAvisoRepartidor(pedido, asignacion)
        +avisarExcepcion(pedido)
        +solicitarCalificacion(pedido)
    }
    class Calificacion {
        +String idPedido
        +int puntos
        +String comentario
        +registrar()
    }
    class ReporteDiario {
        +Date dia
        +int programadas
        +int entregadas
        +int sinCupo
        +int errores
        +float promedio
        +resumir(pedidos) ReporteDiario
        +enviar()
    }
    class Configuracion {
        +String correoDueno
        +boolean rechazarFechasPasadas
    }

    Asignador ..> Pedido : usa
    Asignador ..> Repartidor : elige
    Asignador ..> Franja : busca hora
    Asignador --> Asignacion : produce
    Notificador ..> Pedido : avisa de
    Calificacion "0..1" --> "1" Pedido : evalúa
    ReporteDiario ..> Pedido : resume
    Notificador ..> Configuracion : lee
    ReporteDiario ..> Configuracion : lee
```

**Dónde está cada clase en el código** (el flujo está hecho con funciones, no con clases de JavaScript; cada clase del plano corresponde a un grupo de funciones):

| Clase | Funciones |
|---|---|
| Pedido | `validarPedido`, `procesarFila` (Logica.gs, Principal.gs) |
| Repartidor | `leerRepartidores`, `contarEntregas` |
| Franja | `leerFranjas`, `primeraHoraLibre`, `ordenFranjas` |
| Asignador / Asignacion | `asignar` (devuelve `{ok, repartidor, hora, motivo}`) |
| Notificador | `enviar`, `avisarDueno`, `cerrarSinAsignar`, `solicitarCalificacion` |
| Calificacion | `alRecibirCalificacion` |
| ReporteDiario | `resumenDelDia`, `reporteDiario` |
| Configuracion | `leerConfig` (pestaña Config de la hoja) |

## Tabla de trazabilidad

Los pasos del flujo son los de [6-flujo.md](6-flujo.md).

| Requisito | Caso de uso | Clase | Paso del flujo |
|---|---|---|---|
| RF1 | UC1 Registrar pedido | Pedido | 1. Llega el pedido · 2. Registrar con ID |
| RF2 | UC2 Validar pedido, UC5 Avisar excepción | Pedido, Notificador, Configuracion | 3. Validar · 6. Avisar excepción |
| RF3 | UC3 Asignar repartidor y hora | Asignador, Repartidor | 4. Asignar repartidor y hora |
| RF4 | UC3 Asignar repartidor y hora, UC5 Avisar excepción | Asignador, Repartidor, Asignacion, Notificador | 4. Asignar repartidor y hora · 6. Avisar excepción |
| RF5 | UC3, UC4 Confirmar al cliente | Asignador, Franja, Asignacion, Notificador | 4. Asignar repartidor y hora · 5. Confirmar |
| RF6 | UC6 Marcar entrega, UC7 Solicitar calificación | Notificador, Pedido | 7. Marcar Entregado · 8. Solicitar calificación |
| RF7 | UC8 Registrar calificación | Calificacion | 9. Registrar calificación |
| RF8 | UC9 Generar reporte diario | ReporteDiario, Configuracion | 10. Reporte diario |
| RNF1 | Todos (corren en Google, no en una computadora del equipo) | Todas | Todos |
| RNF2 | UC1 a UC4 | Asignador, Notificador | 1 a 5 (formulario instantáneo y respaldo cada 5 min) |
| RNF3 | UC3 | Repartidor, Franja, Configuracion | 4 (los datos se leen de la hoja en cada pedido) |

Comprobación: ningún requisito queda sin caso de uso y ninguna clase queda sin requisito (Asignacion se usa en RF4 y RF5; Configuracion en RF2, RF8 y RNF3).
