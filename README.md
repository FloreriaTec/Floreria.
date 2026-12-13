# 🌸 FloraFlow
### Sistema de automatización para la gestión de pedidos y entregas de una florería

## 1. Descripción del proyecto

FloraFlow es un sistema de automatización de procesos de negocio desarrollado para mejorar la gestión de pedidos y entregas de una florería.

Su propósito es reducir las actividades manuales mediante un flujo automatizado que permita registrar pedidos, asignar repartidores de acuerdo con su zona y disponibilidad, controlar la capacidad de entrega y mantener informados a los clientes.

El sistema utiliza herramientas de Google Workspace y Google Apps Script para ejecutar los procesos en la nube.

## 2. Problemática

La administración manual de pedidos puede ocasionar diferentes dificultades:

- Asignación incorrecta de repartidores.
- Sobrecarga de entregas por repartidor.
- Problemas para organizar fechas y horarios.
- Retrasos en las confirmaciones a los clientes.
- Falta de seguimiento de los pedidos.
- Dificultad para recopilar y consultar las calificaciones del servicio.

FloraFlow busca atender estas situaciones mediante reglas de negocio y procesos automatizados que faciliten la organización de las entregas.

## 3. Objetivo general

Desarrollar un sistema de automatización que permita recibir y validar pedidos, asignar repartidores según su zona y disponibilidad, controlar su capacidad diaria, confirmar los horarios de entrega y solicitar calificaciones una vez que el pedido haya sido entregado.

## 4. Alcance del proyecto

El sistema contempla los siguientes procesos:

1. Registro de pedidos mediante un formulario.
2. Validación de la información recibida.
3. Identificación de la zona de entrega.
4. Consulta de disponibilidad de repartidores.
5. Asignación automática de pedidos respetando la capacidad diaria.
6. Confirmación de fecha y hora de entrega al cliente.
7. Registro del estado de los pedidos.
8. Solicitud de calificaciones después de completar la entrega.
9. Reintento de notificaciones que no pudieron enviarse.
10. Generación y envío de reportes para el encargado.

## 5. Tecnologías utilizadas

| Tecnología | Utilización |
|---|---|
| Google Apps Script | Ejecución de procesos y automatizaciones |
| JavaScript | Lenguaje de programación |
| Google Sheets | Almacenamiento y administración de información |
| Google Forms | Registro de pedidos y calificaciones |
| Gmail | Envío de notificaciones y reportes |
| GitHub | Control de versiones y documentación |
| Mermaid | Elaboración de diagramas de flujo |

## 6. Organización del equipo

**Integrante 1:** David Israel Alonzo Contreras

**Integrante 2:** Ximena Zepeda Ruiz

Ambos integrantes participan en las actividades de análisis, desarrollo, pruebas y documentación del proyecto.

## 7. Organización del repositorio

El repositorio se organiza de la siguiente manera:

- `docs/`: documentación de las etapas y actividades del proyecto.
- `flujo/`: archivos de código y configuración del sistema de automatización.
  - `Instalacion.gs`: configuración inicial y creación de disparadores.
  - `Logica.gs`: funciones de apoyo para los procesos del sistema.
  - `Principal.gs`: procesamiento de pedidos y ejecución del flujo principal.
  - `Pruebas.gs`: pruebas de las funciones del sistema.
  - `appsscript.json`: configuración del proyecto de Google Apps Script.
  - `README.md`: instrucciones relacionadas con el flujo de automatización.

## 8. Recursos del proyecto

- **Video de evidencias:** [Consultar video](https://drive.google.com/file/d/1RkGktHBBjGK91bpaVjTv2VQYkQ_jlm9J/view?usp=sharing)
- **Formulario de pedidos:** [Abrir formulario](https://docs.google.com/forms/d/e/1FAIpQLSfPX1RbhmORqEpS4jCVEbZVNfyMCyhEOlCPAfwH1lQHDA1vQQ/viewform)
- **Hoja de cálculo:** [Consultar hoja de cálculo](https://docs.google.com/spreadsheets/d/1dtxhwGsnrHvYRHG-eabTNRO6xT3swK_LElG3S76gzWE/edit)

## 9. Estado del proyecto

El proyecto cuenta con el desarrollo de los principales procesos de automatización y su documentación en el repositorio.

## 10. Proyecto integrador

**Proyecto:** Automatización de un proceso de negocio.

**Caso seleccionado:** Florería.

**Nombre del sistema:** FloraFlow.
