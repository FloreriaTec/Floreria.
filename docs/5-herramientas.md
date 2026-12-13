# Misión 5. Las herramientas

## 1. Comparación de 3 opciones

Se calificaron tres alternativas con una escala de 1 a 5, considerando el peso de cada criterio. Zapier se descartó antes de la evaluación porque su plan gratuito permite 100 tareas al mes y flujos de dos pasos, mientras que el proceso de cada pedido requiere más operaciones.

- **A.** Google Apps Script + Google Forms + Google Sheets + correo de Google.
- **B.** Make.
- **C.** n8n Cloud (versión de prueba).

| Criterio | Peso | A | B | C |
|---|---:|---:|---:|---:|
| Cumple la restricción de entregas máximas por repartidor y día | 3 | 5 → 15 | 3 → 9 | 4 → 12 |
| Funciona en la nube sin mantener una computadora encendida | 3 | 5 → 15 | 5 → 15 | 5 → 15 |
| Cuenta con los disparadores necesarios (formulario y horario) | 3 | 5 → 15 | 3 → 9 | 4 → 12 |
| Facilidad de uso y aprendizaje durante el proyecto | 2 | 4 → 8 | 4 → 8 | 3 → 6 |
| Disponibilidad de un plan gratuito o de prueba suficiente | 1 | 5 → 5 | 3 → 3 | 2 → 2 |
| Permite exportar y guardar el proyecto en el repositorio | 1 | 4 → 4 | 4 → 4 | 4 → 4 |
| **Criterio propio:** permite ejecutar varios pasos por pedido sin consumir créditos por cada operación | 2 | 5 → 10 | 2 → 4 | 3 → 6 |
| **Total ponderado (máximo 75)** | | **72** | **52** | **57** |

### Justificación de la selección

- **Restricción de entregas:** Google Apps Script permite contar las entregas de cada repartidor por fecha y seleccionar uno que tenga capacidad disponible. En Make y n8n se necesitan varios módulos para realizar búsquedas, agregaciones y filtros.
- **Disparadores:** Google Forms permite ejecutar una función cuando se recibe una respuesta. Make y otras plataformas dependen de sus mecanismos de consulta y de los intervalos disponibles en sus planes.
- **Costo:** Apps Script no cobra por cada paso ejecutado, aunque sí tiene límites de uso y cuotas. Make utiliza créditos y n8n Cloud ofrece un periodo de prueba.
- **Facilidad de uso:** se consideró la experiencia y el aprendizaje necesarios para implementar y mantener cada alternativa durante el desarrollo del proyecto.

La alternativa seleccionada fue **Google Apps Script**, porque obtuvo la mayor puntuación y permite integrar formularios, hojas de cálculo, correos y automatizaciones dentro del mismo entorno.

## 2. Ficha del stack tecnológico

| Pieza | Tipo | Versión | Función en el proyecto | Alternativa descartada y motivo |
|---|---|---|---|---|
| JavaScript (runtime V8) | Lenguaje de programación | Runtime V8, configurado en `flujo/appsscript.json` | Implementa las reglas de validación, asignación y control de entregas. | Python con GitHub Actions: requiere integrar servicios mediante API y configurar la ejecución programada. |
| Google Apps Script | Servicio de Google | Servicio en la nube, sin número de versión propio | Ejecuta el código y administra los disparadores automáticos. | Make: consume créditos por las operaciones realizadas. |
| Google Forms | Herramienta de formularios | Servicio de Google, sin número de versión propio | Recibe los pedidos de los clientes y las calificaciones de las entregas. | Página web propia: no corresponde al alcance de la práctica. |
| Google Sheets | Servicio de hojas de cálculo | Servicio de Google, sin número de versión propio | Almacena pedidos, repartidores, franjas horarias y configuración. | CSV o SQLite: no ofrecen la misma actualización compartida en la nube sin implementar mecanismos adicionales. |
| MailApp | Servicio de correo de Apps Script | Servicio integrado de Google | Envía confirmaciones, notificaciones, solicitudes de calificación y reportes. | Telegram: requiere que los usuarios utilicen un bot y no todos los clientes cuentan con él. |
| clasp | Herramienta de línea de comandos | Versión instalada: pendiente de verificar con `clasp --version`. | Permite descargar y subir el código de Apps Script para mantenerlo en GitHub. | Copiar y pegar código manualmente: puede provocar diferencias entre el proyecto y el repositorio. |
| Node.js | Entorno de ejecución | Versión instalada: pendiente de verificar con `node --version`. | Permite ejecutar herramientas como clasp en el equipo de desarrollo. | No aplica; es un requisito para utilizar clasp. |
| GitHub | Plataforma de alojamiento de código | Servicio web, sin número de versión propio | Almacena el código fuente, la documentación y el historial de cambios. | GitLab: se eligió GitHub porque es la plataforma utilizada para el repositorio del proyecto. |

## 3. Decisiones de diseño

| Decisión | Opciones consideradas | Opción elegida | Consecuencia |
|---|---|---|---|
| Almacenamiento de datos | Google Sheets, CSV en el repositorio o SQLite | Google Sheets | El dueño puede consultar y modificar los pedidos y los catálogos sin instalar programas. |
| Ejecución del proceso | Solo formulario, revisión cada cinco minutos o ambos mecanismos | Formulario y revisión cada cinco minutos | Los pedidos recibidos mediante el formulario se procesan al recibirse; la revisión periódica permite atender cambios realizados directamente en la hoja. |
| Pedidos sin capacidad | Asignar a otra zona, cambiar automáticamente la fecha o marcar Sin cupo | Marcar Sin cupo y avisar | Se respeta la capacidad de los repartidores y se evita prometer una entrega que no puede garantizarse. |
| Validación de datos | Validar únicamente en el formulario o validar también en el sistema | Validación en el sistema | Se detectan errores tanto en pedidos recibidos por formulario como en registros agregados manualmente. |

## 4. Reglas de construcción

- **Un lenguaje de programación:** se utiliza JavaScript para desarrollar la lógica de automatización. La documentación se mantiene en Markdown.
- **Configuración del entorno:** el archivo `flujo/appsscript.json` establece el runtime V8.
- **Lógica centralizada:** las reglas de negocio se mantienen en `Logica.gs` para evitar duplicar su implementación.
- **Sin interfaz web propia:** el proyecto utiliza Google Forms y Google Sheets para la captura y consulta de información.
- **Ejecución en la nube:** el código se ejecuta en Google Apps Script y se mantiene respaldado en GitHub.
- **Control de versiones:** se utiliza GitHub para conservar los cambios y el historial del desarrollo.
- **Protección de información:** las credenciales y los identificadores de los formularios y de la hoja de cálculo se almacenan en las propiedades del proyecto, no directamente en el código del repositorio. Los archivos `.clasp.json` y `.clasprc.json` están excluidos mediante `.gitignore`.
- **Pruebas:** `Pruebas.gs` contiene los casos de prueba automatizados para comprobar parte de los requisitos.
- **Instalación:** `Instalacion.gs` contiene las funciones necesarias para preparar las hojas, formularios y disparadores del sistema.
