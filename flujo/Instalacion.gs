/**
 * Instalacion.gs
 * Se ejecuta una sola vez: crea la hoja de cálculo, los dos formularios y los
 * disparadores. Los identificadores quedan en las propiedades del script, no en el código.
 *
 * Si el proyecto ya estaba instalado y solo se actualizó el código, basta con ejecutar una vez
 * registrarDisparadorCatalogos() y después verificarDisparadores().
 *
 * Los repartidores de ejemplo son ficticios y sin correo; se reemplazan en la hoja Repartidores.
 */

function instalar() {
  const props = PropertiesService.getScriptProperties();
  if (props.getProperty('ID_HOJA')) {
    console.log('Ya está instalado: ' + SpreadsheetApp.openById(props.getProperty('ID_HOJA')).getUrl());
    return;
  }
  const dueno = Session.getEffectiveUser().getEmail();

  const libro = SpreadsheetApp.create('Florería - Pedidos y entregas');
  armarPedidos(libro.getSheets()[0].setName(HOJAS.PEDIDOS));
  armarTabla(libro.insertSheet(HOJAS.REPARTIDORES),
    ['Nombre', 'Correo', 'Zona', 'Máximo de entregas por día', 'Activo'],
    [['Repartidor Centro 1', '', 'Centro', 4, 'Sí'],
     ['Repartidor Centro 2', '', 'Centro', 3, 'Sí'],
     ['Repartidor Norte 1', '', 'Norte', 5, 'Sí'],
     ['Repartidor Sur 1', '', 'Sur', 4, 'Sí']]);
  const hojaFranjas = armarTabla(libro.insertSheet(HOJAS.FRANJAS),
    ['Franja', 'Horarios de entrega (separados por coma)'],
    [['Mañana', '09:00, 10:00, 11:00, 12:00'],
     ['Tarde', '14:00, 15:00, 16:00, 17:00']]);
  hojaFranjas.getRange(2, 2, hojaFranjas.getMaxRows() - 1, 1).setNumberFormat('@');
  armarTabla(libro.insertSheet(HOJAS.CONFIG),
    ['Parámetro', 'Valor'],
    [['correo_dueno', dueno],
     ['nombre_floreria', 'Florería Tec'],
     ['rechazar_fechas_pasadas', 'Sí']]);
  props.setProperty('ID_HOJA', libro.getId());

  const formPedidos = crearFormularioPedidos();
  const formCalificacion = crearFormularioCalificacion();
  props.setProperty('ID_FORM_PEDIDOS', formPedidos.getId());
  props.setProperty('ID_FORM_CALIFICACION', formCalificacion.getId());
  actualizarOpciones();

  const config = libro.getSheetByName(HOJAS.CONFIG);
  config.getRange(config.getLastRow() + 1, 1, 2, 2).setValues([
    ['liga_formulario_pedidos', formPedidos.getPublishedUrl()],
    ['liga_hoja', libro.getUrl()]
  ]);

  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('alRecibirPedido').forForm(formPedidos).onFormSubmit().create();
  ScriptApp.newTrigger('alRecibirCalificacion').forForm(formCalificacion).onFormSubmit().create();
  ScriptApp.newTrigger('procesarPendientes').timeBased().everyMinutes(5).create();
  // Apps Script ejecuta el disparador diario en algún momento de la hora indicada (20:00 a 21:00).
  ScriptApp.newTrigger('reporteDiario').timeBased().everyDays(1).atHour(20).create();
  registrarDisparadorCatalogos();

  console.log('Hoja: ' + libro.getUrl());
  console.log('Formulario de pedidos: ' + formPedidos.getPublishedUrl());
}

/**
 * Crea el disparador que actualiza las opciones del formulario cuando se edita la hoja
 * Repartidores o Franjas. Se puede ejecutar más de una vez: reemplaza el anterior.
 */
function registrarDisparadorCatalogos() {
  const libro = abrirLibro();
  ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === 'alEditarCatalogos')
    .forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('alEditarCatalogos').forSpreadsheet(libro).onEdit().create();
  registrarBitacora(libro, 'disparador', 'Registrado alEditarCatalogos (al editar Repartidores o Franjas)');
  console.log('Disparador alEditarCatalogos registrado.');
}

/** Revisa que existan los 5 disparadores del flujo y deja el resultado en la Bitácora. */
function verificarDisparadores() {
  const esperados = [
    { funcion: 'alRecibirPedido', tipo: ScriptApp.EventType.ON_FORM_SUBMIT, origen: ScriptApp.TriggerSource.FORMS,
      cuando: 'al enviar el formulario de pedidos' },
    { funcion: 'alRecibirCalificacion', tipo: ScriptApp.EventType.ON_FORM_SUBMIT, origen: ScriptApp.TriggerSource.FORMS,
      cuando: 'al enviar el formulario de calificación' },
    { funcion: 'procesarPendientes', tipo: ScriptApp.EventType.CLOCK, origen: ScriptApp.TriggerSource.CLOCK,
      cuando: 'cada 5 minutos' },
    { funcion: 'reporteDiario', tipo: ScriptApp.EventType.CLOCK, origen: ScriptApp.TriggerSource.CLOCK,
      cuando: 'diario, entre las 20:00 y las 21:00' },
    { funcion: 'alEditarCatalogos', tipo: ScriptApp.EventType.ON_EDIT, origen: ScriptApp.TriggerSource.SPREADSHEETS,
      cuando: 'al editar Repartidores o Franjas' }
  ];
  const activos = ScriptApp.getProjectTriggers();
  const lineas = [];
  const pendientes = [];
  esperados.forEach(esperado => {
    const cuantos = activos.filter(t => t.getHandlerFunction() === esperado.funcion &&
      t.getEventType() === esperado.tipo && t.getTriggerSource() === esperado.origen).length;
    lineas.push((cuantos === 1 ? 'OK' : cuantos === 0 ? 'FALTA' : 'DUPLICADO') + ' ' + esperado.funcion + ' (' + esperado.cuando + ')');
    if (cuantos !== 1) pendientes.push(esperado.funcion);
  });
  const extras = activos.length - esperados.length;
  let resumen = pendientes.length === 0
    ? 'Los ' + esperados.length + ' disparadores están registrados'
    : 'Revisar: ' + pendientes.join(', ');
  if (extras > 0 && pendientes.length === 0) resumen += ' (hay ' + extras + ' disparador(es) adicional(es) que no son de este flujo)';
  console.log(lineas.join('\n'));
  console.log(resumen);
  registrarBitacora(abrirLibro(), 'verificarDisparadores', resumen + ' | ' + lineas.join('; '));
  return pendientes.length === 0;
}

/**
 * Vuelve a leer zonas y franjas de la hoja y las pone como opciones del formulario.
 * La invoca alEditarCatalogos cada vez que se editan Repartidores o Franjas.
 */
function actualizarOpciones() {
  const libro = abrirLibro();
  const formulario = FormApp.openById(PropertiesService.getScriptProperties().getProperty('ID_FORM_PEDIDOS'));
  const zonas = [];
  leerRepartidores(libro).filter(r => r.activo).forEach(r => {
    if (zonas.indexOf(r.zona) === -1) zonas.push(r.zona);
  });
  const franjas = leerFranjas(libro).map(f => f.nombre);
  if (zonas.length === 0 || franjas.length === 0) {
    // Un formulario no puede quedarse sin opciones: se conservan las anteriores.
    console.warn('Opciones no actualizadas: faltan zonas o franjas en la hoja');
    return;
  }
  formulario.getItems(FormApp.ItemType.LIST).forEach(item => {
    const lista = item.asListItem();
    if (item.getTitle() === PREGUNTAS.ZONA) lista.setChoiceValues(zonas);
    if (item.getTitle() === PREGUNTAS.FRANJA) lista.setChoiceValues(franjas);
  });
  registrarBitacora(libro, 'catálogos', 'Opciones del formulario actualizadas: zonas ' + zonas.join(', ') +
    '; franjas ' + franjas.join(', '));
}

function armarPedidos(hoja) {
  hoja.getRange(1, 1, 1, ENCABEZADOS.length).setValues([ENCABEZADOS]).setFontWeight('bold');
  hoja.setFrozenRows(1);
  const filas = hoja.getMaxRows() - 1;
  hoja.getRange(2, COL.RECIBIDO, filas, 1).setNumberFormat('dd/mm/yyyy hh:mm');
  hoja.getRange(2, COL.FECHA, filas, 1).setNumberFormat('dd/mm/yyyy');
  hoja.getRange(2, COL.HORA, filas, 1).setNumberFormat('@');
  hoja.getRange(2, COL.SOLICITUD, filas, 1).setNumberFormat('dd/mm/yyyy hh:mm');
  hoja.getRange(2, COL.CONFIRMACION, filas, 1).setNumberFormat('dd/mm/yyyy hh:mm');
  const estados = SpreadsheetApp.newDataValidation()
    .requireValueInList(Object.keys(ESTADOS).map(k => ESTADOS[k]), true)
    .setAllowInvalid(true)
    .build();
  hoja.getRange(2, COL.ESTADO, filas, 1).setDataValidation(estados);
}

function armarTabla(hoja, encabezados, filas) {
  hoja.getRange(1, 1, 1, encabezados.length).setValues([encabezados]).setFontWeight('bold');
  hoja.setFrozenRows(1);
  hoja.getRange(2, 1, filas.length, encabezados.length).setValues(filas);
  hoja.autoResizeColumns(1, encabezados.length);
  return hoja;
}

function crearFormularioPedidos() {
  // Sin campos obligatorios a propósito: la validación vive en el sistema (RF2),
  // así los pedidos con errores también se detectan y se reportan.
  const f = FormApp.create('Florería - Nuevo pedido');
  f.setDescription('Haz tu pedido y te confirmaremos la hora de entrega por correo.');
  f.setConfirmationMessage('Recibimos tu pedido. Te llegará un correo con la hora de entrega.');
  f.addTextItem().setTitle(PREGUNTAS.CLIENTE);
  f.addTextItem().setTitle(PREGUNTAS.CORREO);
  f.addTextItem().setTitle(PREGUNTAS.TELEFONO);
  f.addTextItem().setTitle(PREGUNTAS.ARREGLO);
  f.addParagraphTextItem().setTitle(PREGUNTAS.DIRECCION);
  f.addListItem().setTitle(PREGUNTAS.ZONA).setChoiceValues(['Centro']);
  f.addDateItem().setTitle(PREGUNTAS.FECHA);
  f.addListItem().setTitle(PREGUNTAS.FRANJA).setChoiceValues(['Mañana']);
  return f;
}

function crearFormularioCalificacion() {
  const f = FormApp.create('Florería - Califica tu entrega');
  f.setConfirmationMessage('¡Gracias por tu calificación!');
  f.addTextItem().setTitle(PREGUNTAS.ID_PEDIDO).setRequired(true);
  f.addScaleItem().setTitle(PREGUNTAS.CALIFICACION).setBounds(1, 5).setLabels('Mala', 'Excelente').setRequired(true);
  f.addParagraphTextItem().setTitle(PREGUNTAS.COMENTARIO);
  return f;
}
