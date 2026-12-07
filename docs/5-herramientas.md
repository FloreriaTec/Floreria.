# Misión 5. Las herramientas

## 1. Comparación de 3 opciones

Calificación de 1 a 5 por el peso del criterio. Las tres opciones salen del catálogo de la práctica (Zapier se descartó antes de calificar: solo da 100 tareas al mes y flujos de 2 pasos, y este flujo necesita más pasos por pedido).

- **A.** Google Apps Script + Google Forms + Google Sheets + correo de Google
- **B.** Make
- **C.** n8n Cloud (versión de prueba)

| Criterio | Peso | A | B | C |
|---|---|---|---|---|
| Cumple la restricción del caso (máximo de entregas por repartidor y día) | 3 | 5 → 15 | 3 → 9 | 4 → 12 |
| Corre en la nube, sin mi computadora encendida | 3 | 5 → 15 | 5 → 15 | 5 → 15 |
| Tiene el disparador que necesito (formulario, hora) | 3 | 5 → 15 | 3 → 9 | 4 → 12 |
| La sabemos usar o aprender en el tiempo del proyecto | 2 | 4 → 8 | 4 → 8 | 3 → 6 |
| Es gratis o su versión de prueba alcanza | 1 | 5 → 5 | 3 → 3 | 2 → 2 |
| Se puede exportar y guardar en el repositorio | 1 | 4 → 4 | 4 → 4 | 4 → 4 |
| **Criterio propio:** cada pedido ejecuta varios pasos (validar, contar, asignar, 2 correos) sin gastar créditos por paso | 2 | 5 → 10 | 2 → 4 | 3 → 6 |
| **Total ponderado (máximo 75)** | | **72** | **52** | **57** |

**Por qué se calificó así**

- *Restricción.* En Apps Script contar las entregas de cada repartidor por fecha y elegir al que lleva menos es una función de pocas líneas. En Make o n8n se arma con varios módulos de búsqueda, agregación y filtro, y es más difícil de probar.
- *Disparador.* Un Google Form dispara el script en el momento en que se envía. En Make, el módulo de respuestas de Google Forms revisa cada cierto tiempo y el plan gratuito tiene un horario mínimo de 15 minutos, lo que choca con el RNF2 (procesar en máximo 5 min).
- *Gratis.* Apps Script no cobra por paso (hay cuotas: 100 correos al día, 6 min por ejecución). Make da 1,000 créditos al mes y cada paso gasta uno. n8n Cloud es de prueba por 14 días.
- *Saber usar.* Se calificó con 4 para A y B y 3 para C. **Ajústalo a tu experiencia real** antes de la defensa: tienes que poder justificar cada número.

## 2. Ficha del stack

Cada fila es una pieza que está en el proyecto. Las versiones se verifican en tu equipo o en la herramienta antes de entregar.

| Pieza | Tipo | Versión exacta | Qué hace en mi proyecto | Qué otra opción descarté y por qué |
|---|---|---|---|---|
| JavaScript en Google Apps Script (runtime V8) | lenguaje de programación | Runtime V8, fijado en `flujo/appsscript.json` | Escribe las reglas (validar, asignar, contar entregas) y los pasos del flujo | Python con GitHub Actions: horario mínimo de 5 min con posibles retrasos y habría que conectarlo a Sheets por API |
| Google Apps Script | servicio o API | Servicio de Google, sin versión propia; la que corre la fija el runtime V8 | Ejecuta el código en la nube de Google y programa los disparadores | Make: limita los pasos por créditos y revisa el formulario cada 15 min |
| Google Forms | herramienta sin código | Servicio de Google, sin versión propia (consultado en dic-2026) | Es el disparador: el cliente envía el pedido y el cliente califica la entrega | Página web propia: la práctica prohíbe HTML e interfaz |
| Google Sheets | servicio o API | Servicio de Google, sin versión propia (consultado en dic-2026) | Guarda pedidos, repartidores, franjas y configuración; el dueño lo consulta sin instalar nada | CSV o SQLite en el repositorio: no se actualizan solos desde la nube sin hacer commits |
| Servicio de correo de Apps Script (`MailApp`) | servicio o API | Servicio de Google, sin versión propia | Envía confirmaciones, avisos, solicitudes de calificación y el reporte | Telegram: el cliente de una florería no tiene por qué tener un bot; el correo ya lo usan todos |
| clasp | servicio o API | *Completar con `clasp --version`* (se instala con Node.js: *completar con `node --version`*) | Cliente de línea de comandos de la API de Apps Script: baja y sube el código para guardarlo en GitHub | Copiar y pegar el código a mano: se desactualiza el repositorio |
| GitHub | servicio o API | Servicio web; el repositorio es `FloreriaTec/Floreria` | Guarda el código, los documentos, el tablero y los commits | GitLab: la práctica pide GitHub |

> **Antes de entregar:** corre `clasp --version` y `node --version` en tu terminal y pega los números en la fila de clasp. No los copies de internet.
>
> Cada archivo del repositorio está en esta ficha: los `.gs` y `appsscript.json` son JavaScript en Apps Script; los `.md` son documentación.

## 3. Decisiones de diseño

| Decisión | Opciones | Elegimos | Consecuencia |
|---|---|---|---|
| Dónde guardar los datos | Google Sheets, CSV en el repositorio, SQLite | Google Sheets | El dueño ve y corrige pedidos sin instalar nada y los cambios de repartidores o máximos no requieren tocar código; no sirve si los pedidos crecen a decenas de miles de filas |
| Cómo se dispara el proceso | Solo el formulario, solo un horario cada 5 min, formulario más revisión cada 5 min | Formulario más revisión cada 5 min | El pedido del formulario se procesa al instante; si alguien pega filas a mano o marca una entrega, se procesa en máximo 5 min; cuesta 288 ejecuciones diarias de la revisión, dentro de la cuota de 90 min/día |
| Qué hacer cuando no hay cupo | Mandarlo a un repartidor de otra zona, moverlo de fecha solo, marcarlo Sin cupo y avisar | Marcarlo Sin cupo y avisar al dueño y al cliente | Nunca se rompe el máximo de entregas ni se promete una hora falsa; a cambio, una persona decide qué hacer con ese pedido |
| Dónde validar los datos | En el formulario (campos obligatorios), en el sistema | En el sistema | También se detectan errores de filas pegadas a mano y de datos que no pasaron por el formulario; el formulario queda sin campos obligatorios a propósito |

## 4. Reglas de construcción

- **Un lenguaje:** JavaScript. Los documentos son Markdown.
- **Versiones fijadas:** `flujo/appsscript.json` fija el runtime V8, igual que la ficha.
- **Lógica sin repetir:** las reglas viven una sola vez en `Logica.gs` y las usan los dos caminos (formulario y hoja).
- **Sin páginas web:** no hay HTML ni interfaz.
- **En la nube y en GitHub:** el código corre en Apps Script y se exporta con `clasp pull` a `/flujo` en cada cambio.
- **Sin secretos en el código:** el proyecto no usa contraseñas ni claves; los identificadores de la hoja y los formularios están en las propiedades del script (no en el repositorio) y `.clasp.json` y `.clasprc.json` están en `.gitignore`.
- **Nada que no se pueda explicar:** `Pruebas.gs` existe para comprobar los requisitos (Misión 7); `Instalacion.gs` crea la hoja, los formularios y los disparadores una sola vez.
