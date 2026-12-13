/**
 * Instalacion.gs
 * Se ejecuta una sola vez: crea la hoja de cálculo, los dos formularios y los
 * disparadores. Los identificadores quedan en las propiedades del script, no en el código.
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
    [['Carlos Ruiz', dueno, 'Centro', 4, 'Sí'],
     ['Lucía Mena', dueno, 'Centro', 3, 'Sí'],
     ['Mario Soto', dueno, 'Norte', 5, 'Sí'],
     ['Ana Prieto', dueno, 'Sur', 4, 'Sí']]);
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
  ScriptApp.newTrigger('reporteDiario').timeBased().everyDays(1).atHour(20).create();
  ScriptApp.newTrigger('alEditarCatalogos').forSpreadsheet(libro).onEdit().create();
  console.log('Hoja: ' + libro.getUrl());
  console.log('Formulario de pedidos: ' + formPedidos.getPublishedUrl());
}

/** Vuelve a leer zonas y franjas de la hoja y las pone como opciones del formulario. */
function actualizarOpciones() {
  const libro = abrirLibro();
  const formulario = FormApp.openById(PropertiesService.getScriptProperties().getProperty('ID_FORM_PEDIDOS'));
  const zonas = [];
  leerRepartidores(libro).filter(r => r.activo).forEach(r => {
    if (zonas.indexOf(r.zona) === -1) zonas.push(r.zona);
  });
  const franjas = leerFranjas(libro).map(f => f.nombre);
  formulario.getItems(FormApp.ItemType.LIST).forEach(item => {
    const lista = item.asListItem();
    if (item.getTitle() === PREGUNTAS.ZONA) lista.setChoiceValues(zonas);
    if (item.getTitle() === PREGUNTAS.FRANJA) lista.setChoiceValues(franjas);
  });
}

function alEditarCatalogos(e) {
  const nombreHoja = e.range.getSheet().getName();

  if (
    nombreHoja === HOJAS.REPARTIDORES ||
    nombreHoja === HOJAS.FRANJAS
  ) {
    actualizarOpciones();
  }
}

function registrarDisparadorCatalogos() {
  const libro = abrirLibro();

  const existe = ScriptApp.getProjectTriggers()
    .some(t => t.getHandlerFunction() === 'alEditarCatalogos');

  if (!existe) {
    ScriptApp.newTrigger('alEditarCatalogos')
      .forSpreadsheet(libro)
      .onEdit()
      .create();
  }
}

function armarPedidos(hoja) {
  hoja.getRange(1, 1, 1, ENCABEZADOS.length).setValues([ENCABEZADOS]).setFontWeight('bold');
  hoja.setFrozenRows(1);
  const filas = hoja.getMaxRows() - 1;
  hoja.getRange(2, COL.RECIBIDO, filas, 1).setNumberFormat('dd/mm/yyyy hh:mm');
  hoja.getRange(2, COL.FECHA, filas, 1).setNumberFormat('dd/mm/yyyy');
  hoja.getRange(2, COL.HORA, filas, 1).setNumberFormat('@');
  hoja.getRange(2, COL.SOLICITUD, filas, 1).setNumberFormat('dd/mm/yyyy hh:mm');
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
