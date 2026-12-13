# Misión 6. Prueba de funcionamiento

## Diagrama del flujo

```mermaid
flowchart TD
    A(["1. Llega un pedido: formulario de Google o fila nueva en la hoja"]) --> B["2. Registrar en la hoja Pedidos con ID único"]
    B --> C{"3. ¿Datos válidos? correo, zona, fecha, franja"}
    C -- No --> X["6. Estado Error con motivo: avisar al dueño y al cliente"]
    C -- Sí --> D{"4. ¿Hay repartidor activo de la zona con cupo ese día y hora libre?"}
    D -- No --> Y["6. Estado Sin cupo: avisar al dueño y al cliente"]
    D -- Sí --> E["4. Asignar al que lleva menos entregas ese día y elegir hora libre"]
    E --> F["5. Estado Asignado: correo al cliente con hora y correo al repartidor"]
    F --> G(["7. El repartidor marca Entregado en la hoja"])
    G --> H["8. Correo al cliente con liga de calificación ya con el ID"]
    H --> I["9. El cliente califica: se guarda en la fila del pedido"]
    I --> J(["10. A las 20:00: reporte diario al dueño"])
    X --> J
    Y --> J
```

| Paso | Qué ocurre | Dónde está en el código |
|---|---|---|
| 1 | Se envía el formulario (disparador inmediato) o aparece una fila nueva (la revisión de cada 5 min la toma) | `alRecibirPedido`, `procesarPendientes` |
| 2 | Se pone el ID (`P-0001`…) y la fecha de recepción | `procesarFila` |
| 3 | Se revisan correo, zona, fecha, franja y datos obligatorios | `validarPedido` |
| 4 | Se descartan repartidores sin lugar ese día, se prueba la franja pedida y luego las demás | `asignar` |
| 5 | Se escribe repartidor, hora y estado y se mandan los correos | `procesarFila`, `enviar` |
| 6 | Se guarda el motivo y se avisa | `cerrarSinAsignar` |
| 7 | La persona que reparte cambia el Estado a Entregado | (acción humana en la hoja) |
| 8 | La revisión de 5 min detecta el Entregado y manda la liga | `solicitarCalificacion` |
| 9 | El formulario de calificación dispara el guardado | `alRecibirCalificacion` |
| 10 | Disparador diario a las 20:00 | `reporteDiario`, `resumenDelDia` |

**Regla de oro:** los disparadores son el formulario, la hora y el cambio de estado; nadie le escribe a un bot. Los pasos 1 a 6 no requieren ninguna intervención humana. Solo el paso 7 (confirmar que la flor llegó) lo hace una persona, porque el sistema no puede saberlo solo.

## Archivos del flujo (`/flujo`)

| Archivo | Para qué sirve |
|---|---|
| `appsscript.json` | Archivo de versiones: fija el runtime V8 y la zona horaria |
| `Logica.gs` | Reglas de negocio: validar, asignar, respetar el máximo, cifras del reporte |
| `Principal.gs` | Disparadores y pasos que usan Sheets, Forms y el correo |
| `Instalacion.gs` | Se corre una vez: crea la hoja, los dos formularios y los disparadores |
| `Pruebas.gs` | Casos de prueba de las reglas; `pruebas()` escribe el resultado en una pestaña |

## Cómo instalarlo (una sola vez, unos 10 minutos)

1. Abre [script.google.com](https://script.google.com) con la cuenta de Google de la florería (la de pruebas del equipo) y crea un proyecto nuevo.
2. Crea cuatro archivos de script con los nombres `Logica`, `Principal`, `Instalacion` y `Pruebas` y pega el contenido de cada `.gs` de la carpeta `flujo`. En Configuración del proyecto activa "Mostrar el archivo de manifiesto appsscript.json" y pega el contenido de `appsscript.json`.
3. Elige la función `instalar` y pulsa Ejecutar. Acepta los permisos (Hojas de cálculo, Formularios, Correo y Disparadores).
4. En el registro de ejecución aparece la liga de la hoja y la del formulario de pedidos. También quedan en la pestaña Config.
5. Para la demostración usa exclusivamente identidades, teléfonos y correos ficticios controlados por el equipo. Oculta la cuenta de Google y cualquier correo personal en capturas y video.
6. Ejecuta `pruebas` una vez: la pestaña Pruebas debe mostrar todo en "Sí".

**Para guardar el código en GitHub con clasp** (así el repositorio tiene la versión que corre):

```
npm install -g @google/clasp
clasp login
clasp clone <ID_DEL_SCRIPT> --rootDir flujo
git add flujo
git commit -m "Actualiza el flujo exportado desde Apps Script"
git push
```

`.clasp.json` y `.clasprc.json` están en `.gitignore` porque guardan credenciales. Después de cada cambio en el editor: `clasp pull`, commit y push.

## Prueba de funcionamiento y video (2 minutos)

Prepara los datos de prueba del docente (formulario o filas pegadas en Pedidos) y haz el video así:

1. Muestra la hoja Pedidos vacía y las computadoras sin ningún programa corriendo.
2. Envía los pedidos por el formulario (o pega las filas). No toques nada más.
3. Muestra cómo cada fila recibe repartidor, hora y estado; el pedido que rebasa el máximo queda como Sin cupo; los que traen errores quedan con su motivo.
4. Muestra los correos recibidos (cliente, repartidor, dueño).
5. Cambia un pedido a Entregado, espera la revisión de 5 min (o ejecuta `procesarPendientes`) y muestra el correo con la liga de calificación y la nota guardada tras responderla.
6. Comprueba el reporte programado en el historial de ejecuciones y muestra el correo recibido. Una ejecución manual sirve solo como prueba aislada, no como evidencia de automatización programada.

Antes de la demo: confirma con el docente cómo te entregará los datos (formulario o filas) y comprueba que las fechas de sus pedidos no hayan pasado, porque la fecha pasada se rechaza como error. Usa una hoja y formularios de prueba separados de cualquier operación real. No compartas credenciales ni datos personales en evidencias.
