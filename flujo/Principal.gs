/**
 * Principal.gs
 * Los disparadores y los pasos del flujo. Usa Sheets, Forms y correo de Google;
 * las decisiones las toma Logica.gs.
 *
 * Disparadores (los crea instalar() y registrarDisparadorCatalogos(); se revisan con verificarDisparadores()):
 *   alRecibirPedido        -> se envía el formulario de pedidos
 *   alRecibirCalificacion  -> se envía el formulario de calificación
 *   procesarPendientes     -> cada 5 min (respaldo: filas pegadas a mano, reintentos de correo, entregas marcadas)
 *   reporteDiario          -> todos los días; Apps Script lo ejecuta en algún momento entre las 20:00 y las 21:00
 *   alEditarCatalogos      -> al editar las hojas Repartidores o Franjas (actualiza las opciones del formulario)
 */

const HOJAS = {
  PEDIDOS: 'Pedidos', REPARTIDORES: 'Repartidores', FRANJAS: 'Franjas', CONFIG: 'Config', BITACORA: 'Bitácora'
};

const ENCABEZADOS = [
  'ID', 'Recibido', 'Cliente', 'Correo', 'Teléfono', 'Arreglo', 'Dirección', 'Zona',
  'Fecha de entrega', 'Franja', 'Repartidor', 'Hora confirmada', 'Estado', 'Detalle',
  'Calificación solicitada', 'Calificación', 'Comentario', 'Confirmación enviada'
];

// Número de columna (desde 1) de cada dato en la pestaña Pedidos.
const COL = {
  ID: 1, RECIBIDO: 2, CLIENTE: 3, CORREO: 4, TELEFONO: 5, ARREGLO: 6, DIRECCION: 7, ZONA: 8,
  FECHA: 9, FRANJA: 10, REPARTIDOR: 11, HORA: 12, ESTADO: 13, DETALLE: 14,
  SOLICITUD: 15, CALIFICACION: 16, COMENTARIO: 17, CONFIRMACION: 18
};

const PREGUNTAS = {
  CLIENTE: 'Nombre del cliente',
  CORREO: 'Correo electrónico',
  TELEFONO: 'Teléfono',
  ARREGLO: 'Arreglo floral',
  DIRECCION: 'Dirección de entrega',
  ZONA: 'Zona',
  FECHA: 'Fecha de entrega',
  FRANJA: 'Franja de entrega',
  ID_PEDIDO: 'ID del pedido',
  CALIFICACION: 'Calificación',
  COMENTARIO: 'Comentario'
};

// Notas que el flujo escribe en la columna Detalle cuando un correo falla y debe reintentarse.
const SEPARADOR_NOTAS = ' | ';
const NOTA_CONFIRMACION = 'Confirmación pendiente de reenviar: ';
const NOTA_CALIFICACION = 'Solicitud de calificación pendiente de reenviar: ';

// ---------------------------------------------------------------- lectura de datos

function abrirLibro() {
  const id = PropertiesService.getScriptProperties().getProperty('ID_HOJA');
  if (!id) throw new Error('Falta instalar: ejecuta instalar() una vez.');
  return SpreadsheetApp.openById(id);
}

function leerConfig(libro) {
  const config = {};
  libro.getSheetByName(HOJAS.CONFIG).getDataRange().getValues().forEach(fila => {
    if (fila[0]) config[String(fila[0]).trim()] = fila[1];
  });
  return config;
}

function leerRepartidores(libro) {
  const hoja = libro.getSheetByName(HOJAS.REPARTIDORES);
  if (hoja.getLastRow() < 2) return [];
  return hoja.getRange(2, 1, hoja.getLastRow() - 1, 5).getValues()
    .filter(f => String(f[0]).trim())
    .map(f => ({
      nombre: String(f[0]).trim(),
      correo: String(f[1]).trim(),
      zona: String(f[2]).trim(),
      max: Number(f[3]),
      activo: normalizar(f[4]) === 'si'
    }));
}

function leerFranjas(libro) {
  const hoja = libro.getSheetByName(HOJAS.FRANJAS);
  if (hoja.getLastRow() < 2) return [];
  return hoja.getRange(2, 1, hoja.getLastRow() - 1, 2).getValues()
    .filter(f => String(f[0]).trim())
    .map(f => ({
      nombre: String(f[0]).trim(),
      horarios: String(f[1]).split(',').map(h => h.trim()).filter(h => h)
    }));
}

/** La hora se guarda como texto "10:00"; si Sheets la convirtió en hora, se regresa a texto. */
function horaTexto(valor) {
  if (esFecha(valor)) return Utilities.formatDate(valor, Session.getScriptTimeZone(), 'HH:mm');
  return String(valor).trim();
}

/** Clave "aaaa-mm-dd" de una celda con fecha (Date o texto); vacía si no se puede leer. */
function claveDeCelda(valor) {
  const fecha = parsearFecha(valor);
  return fecha ? claveFecha(fecha) : '';
}

function textoDeCelda(fila, columna) {
  return String(fila[columna - 1]).trim();
}

/** Arma el pedido (los datos que usa Logica.gs) a partir de una fila de la hoja. */
function pedidoDeFila(fila) {
  return {
    id: textoDeCelda(fila, COL.ID),
    cliente: textoDeCelda(fila, COL.CLIENTE),
    correo: textoDeCelda(fila, COL.CORREO),
    telefono: textoDeCelda(fila, COL.TELEFONO),
    arreglo: textoDeCelda(fila, COL.ARREGLO),
    direccion: textoDeCelda(fila, COL.DIRECCION),
    zona: textoDeCelda(fila, COL.ZONA),
    fecha: fila[COL.FECHA - 1],
    franja: textoDeCelda(fila, COL.FRANJA)
  };
}

/** Una fila cuenta como pedido si tiene fecha de recepción o cualquier dato capturado. */
function filaConContenido(fila) {
  return [COL.RECIBIDO, COL.CLIENTE, COL.CORREO, COL.TELEFONO, COL.ARREGLO, COL.DIRECCION, COL.ZONA, COL.FECHA, COL.FRANJA]
    .some(c => textoDeCelda(fila, c) !== '');
}

function tieneAsignacion(fila) {
  return textoDeCelda(fila, COL.REPARTIDOR) !== '' && textoDeCelda(fila, COL.HORA) !== '';
}

/** Entregas que ya ocupan lugar: solo pedidos Asignado o Entregado con repartidor, fecha y hora. */
function entregasProgramadas(filas) {
  return filas
    .filter(f => [ESTADOS.ASIGNADO, ESTADOS.ENTREGADO].indexOf(textoDeCelda(f, COL.ESTADO)) !== -1)
    .filter(f => tieneAsignacion(f) && claveDeCelda(f[COL.FECHA - 1]) !== '')
    .map(f => ({
      repartidor: textoDeCelda(f, COL.REPARTIDOR),
      fecha: claveDeCelda(f[COL.FECHA - 1]),
      hora: horaTexto(f[COL.HORA - 1])
    }));
}

// ---------------------------------------------------------------- notas y bitácora

function sinNota(detalle, prefijo) {
  return String(detalle).split(SEPARADOR_NOTAS).filter(p => p && p.indexOf(prefijo) !== 0).join(SEPARADOR_NOTAS);
}

function conNota(detalle, nota) {
  return detalle ? detalle + SEPARADOR_NOTAS + nota : nota;
}

/** Deja constancia de lo que hizo el flujo (evidencia de ejecuciones programadas y correcciones). */
function registrarBitacora(libro, evento, detalle) {
  try {
    const hoja = libro.getSheetByName(HOJAS.BITACORA) || crearBitacora(libro);
    hoja.appendRow([new Date(), evento, detalle]);
  } catch (err) {
    console.warn('No se pudo escribir en la bitácora: ' + err);
  }
}

function crearBitacora(libro) {
  const hoja = libro.insertSheet(HOJAS.BITACORA);
  hoja.getRange(1, 1, 1, 3).setValues([['Fecha y hora', 'Evento', 'Detalle']]).setFontWeight('bold');
  hoja.setFrozenRows(1);
  hoja.getRange(2, 1, hoja.getMaxRows() - 1, 1).setNumberFormat('dd/mm/yyyy hh:mm:ss');
  return hoja;
}

/** Hojas creadas antes de esta versión no traen la columna 18: se agrega sin reenviar correos viejos. */
function asegurarColumnaConfirmacion(hoja) {
  if (String(hoja.getRange(1, COL.CONFIRMACION).getValue()).trim() !== '') return;
  hoja.getRange(1, COL.CONFIRMACION).setValue(ENCABEZADOS[COL.CONFIRMACION - 1]).setFontWeight('bold');
  const ultima = hoja.getLastRow();
  if (ultima >= 2) {
    const marcas = hoja.getRange(2, 1, ultima - 1, ENCABEZADOS.length).getValues().map(f => {
      const confirmado = [ESTADOS.ASIGNADO, ESTADOS.ENTREGADO].indexOf(textoDeCelda(f, COL.ESTADO)) !== -1 &&
        textoDeCelda(f, COL.DETALLE).indexOf('Correo no enviado') === -1;
      return [confirmado ? 'Anterior a la actualización' : ''];
    });
    hoja.getRange(2, COL.CONFIRMACION, marcas.length, 1).setValues(marcas);
  }
  hoja.getRange(2, COL.CONFIRMACION, hoja.getMaxRows() - 1, 1).setNumberFormat('dd/mm/yyyy hh:mm');
}

// ---------------------------------------------------------------- correos

/** Envía un correo de texto. Devuelve null si salió bien o el mensaje de error. */
function enviar(destino, asunto, cuerpo) {
  try {
    MailApp.sendEmail(destino, asunto, cuerpo);
    return null;
  } catch (err) {
    return String(err.message || err);
  }
}

function avisarDueno(ctx, asunto, cuerpo) {
  return enviar(ctx.config.correo_dueno, '[' + ctx.config.nombre_floreria + '] ' + asunto, cuerpo);
}

// ---------------------------------------------------------------- disparadores

/** Disparador del formulario de pedidos: agrega el pedido a la hoja y lo procesa. */
function alRecibirPedido(e) {
  const campos = respuestasPorTitulo(e.response);
  const dato = titulo => campos[normalizar(titulo)] || '';
  const fecha = parsearFecha(dato(PREGUNTAS.FECHA));
  abrirLibro().getSheetByName(HOJAS.PEDIDOS).appendRow([
    '', new Date(), dato(PREGUNTAS.CLIENTE), dato(PREGUNTAS.CORREO), dato(PREGUNTAS.TELEFONO),
    dato(PREGUNTAS.ARREGLO), dato(PREGUNTAS.DIRECCION), dato(PREGUNTAS.ZONA),
    fecha || dato(PREGUNTAS.FECHA), dato(PREGUNTAS.FRANJA), '', '', '', '', '', '', '', ''
  ]);
  procesarPendientes();
}

/** Disparador del formulario de calificación: guarda la nota solo si el pedido ya está Entregado. */
function alRecibirCalificacion(e) {
  const campos = respuestasPorTitulo(e.response);
  const id = String(campos[normalizar(PREGUNTAS.ID_PEDIDO)] || '').trim();
  const puntos = Number(campos[normalizar(PREGUNTAS.CALIFICACION)]);
  const comentario = campos[normalizar(PREGUNTAS.COMENTARIO)] || '';
  if (!id || !(puntos >= 1 && puntos <= 5)) {
    console.warn('Calificación ignorada: ID o puntos no válidos', id, puntos);
    return;
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const libro = abrirLibro();
    const hoja = libro.getSheetByName(HOJAS.PEDIDOS);
    if (hoja.getLastRow() < 2) return;
    const filas = hoja.getRange(2, 1, hoja.getLastRow() - 1, ENCABEZADOS.length).getValues();
    const posicion = filas.findIndex(f => textoDeCelda(f, COL.ID) === id);
    if (posicion === -1) {
      console.warn('Calificación ignorada: no existe el pedido', id);
      return;
    }
    const estado = textoDeCelda(filas[posicion], COL.ESTADO);
    if (estado !== ESTADOS.ENTREGADO) {
      const motivo = 'Calificación ignorada: el pedido ' + id + ' está en estado "' + estado + '" y solo se califican pedidos Entregado';
      console.warn(motivo);
      registrarBitacora(libro, 'calificación ignorada', motivo);
      return;
    }
    const numFila = posicion + 2;
    hoja.getRange(numFila, COL.CALIFICACION).setValue(puntos);
    hoja.getRange(numFila, COL.COMENTARIO).setValue(comentario);
  } finally {
    lock.releaseLock();
  }
}

/** Disparador al editar la hoja: si cambian Repartidores o Franjas, se actualizan las opciones del formulario. */
function alEditarCatalogos(e) {
  const nombre = e && e.range ? e.range.getSheet().getName() : '';
  if (nombre !== HOJAS.REPARTIDORES && nombre !== HOJAS.FRANJAS) return;
  try {
    actualizarOpciones();
  } catch (err) {
    registrarBitacora(abrirLibro(), 'catálogos', 'No se pudieron actualizar las opciones del formulario: ' + err);
  }
}

function respuestasPorTitulo(respuesta) {
  const mapa = {};
  respuesta.getItemResponses().forEach(r => {
    const valor = r.getResponse();
    mapa[normalizar(r.getItem().getTitle())] = Array.isArray(valor) ? valor.join(', ') : String(valor);
  });
  return mapa;
}

// ---------------------------------------------------------------- recorrido de la hoja

/**
 * Recorre la hoja Pedidos en orden. Para cada fila:
 *  - sin Estado y con contenido  -> valida, asigna repartidor y hora, y avisa (también si viene vacía: queda en Error)
 *  - Sin cupo o Error con repartidor/hora -> limpia la asignación residual
 *  - Asignado o Entregado sin repartidor u hora -> lo marca como Error (estado inconsistente)
 *  - Asignado sin confirmación enviada -> reintenta el correo al cliente
 *  - Entregado sin solicitud de calificación -> la envía (o la reintenta)
 * Es el mismo camino para pedidos del formulario y para filas pegadas a mano.
 */
function procesarPendientes(evento) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) return;
  try {
    const libro = abrirLibro();
    const hoja = libro.getSheetByName(HOJAS.PEDIDOS);
    asegurarColumnaConfirmacion(hoja);
    if (hoja.getLastRow() < 2) return;

    const datos = hoja.getRange(2, 1, hoja.getLastRow() - 1, ENCABEZADOS.length).getValues();
    const repartidores = leerRepartidores(libro);
    let mayor = 0;
    datos.forEach(f => {
      const m = /^P-(\d+)$/.exec(textoDeCelda(f, COL.ID));
      if (m) mayor = Math.max(mayor, Number(m[1]));
    });

    const ctx = {
      libro: libro,
      hoja: hoja,
      config: leerConfig(libro),
      repartidores: repartidores,
      franjas: leerFranjas(libro),
      zonas: repartidores.filter(r => r.activo).map(r => normalizar(r.zona)),
      ocupados: entregasProgramadas(datos),
      siguiente: mayor + 1,
      hoy: new Date(),
      resumen: { procesados: 0, reintentos: 0, depurados: 0 }
    };

    datos.forEach((fila, i) => {
      const numFila = i + 2;
      const estado = textoDeCelda(fila, COL.ESTADO);
      try {
        if (estado === '') {
          if (filaConContenido(fila)) {
            procesarFila(ctx, numFila, fila);
            ctx.resumen.procesados++;
          }
        } else if (estado === ESTADOS.SIN_CUPO || estado === ESTADOS.ERROR) {
          limpiarAsignacionResidual(ctx, numFila, fila, estado);
        } else if (estado === ESTADOS.ASIGNADO || estado === ESTADOS.ENTREGADO) {
          if (!tieneAsignacion(fila)) {
            marcarInconsistente(ctx, numFila, fila, estado);
          } else {
            if (estado === ESTADOS.ASIGNADO && textoDeCelda(fila, COL.CONFIRMACION) === '') {
              reenviarConfirmacion(ctx, numFila, fila);
            }
            if (estado === ESTADOS.ENTREGADO && solicitudPendiente(fila)) {
              solicitarCalificacion(ctx, numFila, fila);
            }
          }
        }
      } catch (err) {
        if (estado === '') {
          // Un pedido que no se pudo procesar se marca para no reintentarlo sin fin.
          hoja.getRange(numFila, COL.REPARTIDOR, 1, 4)
            .setValues([['', '', ESTADOS.ERROR, 'Falla interna: ' + (err.message || err)]]);
          avisarDueno(ctx, 'Falla al procesar la fila ' + numFila, String(err.stack || err));
        } else {
          // Un pedido ya procesado conserva su estado; el siguiente ciclo vuelve a intentarlo.
          registrarBitacora(libro, 'falla', 'Fila ' + numFila + ' (' + estado + '): ' + (err.message || err));
        }
      }
    });

    const r = ctx.resumen;
    if (r.procesados + r.reintentos + r.depurados > 0) {
      const origen = evento && evento['trigger-uid'] ? 'disparador programado' : 'manual o por formulario';
      registrarBitacora(libro, 'procesarPendientes', origen + ': ' + r.procesados + ' pedidos procesados, ' +
        r.reintentos + ' correos reenviados o solicitados, ' + r.depurados + ' filas depuradas');
    }
  } finally {
    lock.releaseLock();
  }
}

function procesarFila(ctx, numFila, fila) {
  const hoja = ctx.hoja;
  const id = textoDeCelda(fila, COL.ID) || ('P-' + ('0000' + (ctx.siguiente++)).slice(-4));
  const recibido = fila[COL.RECIBIDO - 1] || new Date();
  const pedido = pedidoDeFila(fila);
  pedido.id = id;

  hoja.getRange(numFila, COL.ID, 1, 2).setValues([[id, recibido]]);
  const fecha = parsearFecha(pedido.fecha);
  if (fecha) hoja.getRange(numFila, COL.FECHA).setValue(fecha);

  const rechazarPasadas = normalizar(ctx.config.rechazar_fechas_pasadas) === 'si';
  const errores = validarPedido(pedido, ctx.zonas, ctx.franjas, ctx.hoy, rechazarPasadas);
  if (errores.length > 0) {
    return cerrarSinAsignar(ctx, numFila, pedido, ESTADOS.ERROR, errores.join('; '));
  }

  const resultado = asignar(pedido, ctx.repartidores, ctx.ocupados, ctx.franjas);
  if (!resultado.ok) {
    return cerrarSinAsignar(ctx, numFila, pedido, ESTADOS.SIN_CUPO, resultado.motivo);
  }

  const cambioFranja = pedido.franja && normalizar(resultado.franja) !== normalizar(pedido.franja);
  const detalle = cambioFranja ? 'La franja pedida estaba llena; se asignó ' + resultado.franja : '';
  // Columnas contiguas: Repartidor, Hora confirmada, Estado y Detalle.
  hoja.getRange(numFila, COL.REPARTIDOR, 1, 4)
    .setValues([[resultado.repartidor.nombre, resultado.hora, ESTADOS.ASIGNADO, detalle]]);
  ctx.ocupados.push({ repartidor: resultado.repartidor.nombre, fecha: claveFecha(fecha), hora: resultado.hora });

  notificarAsignacion(ctx, numFila, pedido, fecha, resultado.repartidor, resultado.hora, detalle, false);
}

/**
 * Confirma al cliente (y avisa al repartidor). La columna "Confirmación enviada" solo se llena si el
 * correo al cliente salió; si falla queda una nota en Detalle y procesarPendientes lo reintenta.
 */
function notificarAsignacion(ctx, numFila, pedido, fecha, repartidor, hora, detalle, soloCliente) {
  const cuando = formatearFecha(fecha) + ' a las ' + hora;
  const fallaCliente = enviar(pedido.correo, 'Tu pedido ' + pedido.id + ' está confirmado',
    'Hola ' + pedido.cliente + ',\n\n' +
    'Confirmamos tu pedido ' + pedido.id + ' (' + pedido.arreglo + ').\n' +
    'Entrega: ' + cuando + '\n' +
    'Dirección: ' + pedido.direccion + '\n' +
    'Repartidor: ' + repartidor.nombre + '\n\n' +
    'Gracias por tu compra.\n' + ctx.config.nombre_floreria);

  let fallaRepartidor = null;
  if (!soloCliente && repartidor.correo) {
    fallaRepartidor = enviar(repartidor.correo, 'Nueva entrega ' + pedido.id + ' el ' + cuando,
      'Pedido ' + pedido.id + ': ' + pedido.arreglo + '\n' +
      'Cliente: ' + pedido.cliente + (pedido.telefono ? ' (tel. ' + pedido.telefono + ')' : '') + '\n' +
      'Dirección: ' + pedido.direccion + ' (zona ' + pedido.zona + ')\n' +
      'Entrega: ' + cuando + '\n\n' +
      'Cuando la entregues, cambia el Estado a "Entregado" en la hoja Pedidos.');
  }

  // También se quita la nota de la versión anterior ("Correo no enviado: ...") si el reintento salió bien.
  let nuevo = sinNota(sinNota(detalle, NOTA_CONFIRMACION), 'Correo no enviado');
  if (fallaCliente) nuevo = conNota(nuevo, NOTA_CONFIRMACION + fallaCliente);
  if (fallaRepartidor) nuevo = conNota(nuevo, 'Aviso al repartidor no enviado: ' + fallaRepartidor);
  if (nuevo !== detalle) ctx.hoja.getRange(numFila, COL.DETALLE).setValue(nuevo);
  if (!fallaCliente) ctx.hoja.getRange(numFila, COL.CONFIRMACION).setValue(new Date());
}

/** Pedido Asignado cuya confirmación no salió: se vuelve a mandar solo al cliente. */
function reenviarConfirmacion(ctx, numFila, fila) {
  const pedido = pedidoDeFila(fila);
  const fecha = parsearFecha(pedido.fecha);
  if (!fecha || !correoValido(pedido.correo)) return;
  notificarAsignacion(ctx, numFila, pedido, fecha, { nombre: textoDeCelda(fila, COL.REPARTIDOR), correo: '' },
    horaTexto(fila[COL.HORA - 1]), textoDeCelda(fila, COL.DETALLE), true);
  ctx.resumen.reintentos++;
}

/**
 * Pedido con error o sin cupo: queda marcado, sin repartidor ni hora, y se avisa al dueño
 * (y al cliente si hay correo).
 */
function cerrarSinAsignar(ctx, numFila, pedido, estado, motivo) {
  ctx.hoja.getRange(numFila, COL.REPARTIDOR, 1, 4).setValues([['', '', estado, motivo]]);
  avisarDueno(ctx, estado + ': pedido ' + pedido.id,
    'El pedido ' + pedido.id + ' de "' + pedido.cliente + '" quedó en estado ' + estado + '.\n\nMotivo: ' + motivo +
    '\n\nRevísalo en la hoja Pedidos (fila ' + numFila + ').');
  if (correoValido(pedido.correo)) {
    const texto = estado === ESTADOS.SIN_CUPO
      ? 'Por ahora no tenemos disponibilidad para tu zona en esa fecha. Nos pondremos en contacto contigo para ofrecerte otra.'
      : 'No pudimos procesar tu pedido por lo siguiente: ' + motivo + '. Por favor vuelve a enviarlo corregido.';
    enviar(pedido.correo, 'Sobre tu pedido ' + pedido.id,
      'Hola ' + (pedido.cliente || '') + ',\n\n' + texto + '\n\n' + ctx.config.nombre_floreria);
  }
}

/** Un pedido Sin cupo o con Error no puede conservar repartidor ni hora: se limpian y se deja constancia. */
function limpiarAsignacionResidual(ctx, numFila, fila, estado) {
  const repartidor = textoDeCelda(fila, COL.REPARTIDOR);
  const hora = textoDeCelda(fila, COL.HORA);
  if (!repartidor && !hora) return;
  const nota = 'Se quitó la asignación residual (' + [repartidor, hora].filter(x => x).join(' ') +
    ') porque el estado es ' + estado;
  ctx.hoja.getRange(numFila, COL.REPARTIDOR, 1, 2).setValues([['', '']]);
  ctx.hoja.getRange(numFila, COL.DETALLE).setValue(conNota(textoDeCelda(fila, COL.DETALLE), nota));
  registrarBitacora(ctx.libro, 'depuración', 'Fila ' + numFila + ': ' + nota);
  ctx.resumen.depurados++;
}

/** Asignado o Entregado sin repartidor u hora no se puede cumplir: pasa a Error y se avisa al dueño. */
function marcarInconsistente(ctx, numFila, fila, estado) {
  const motivo = 'Estado inconsistente: marcado ' + estado + ' sin repartidor u hora';
  ctx.hoja.getRange(numFila, COL.ESTADO, 1, 2).setValues([[ESTADOS.ERROR, motivo]]);
  avisarDueno(ctx, 'Estado inconsistente: pedido ' + (textoDeCelda(fila, COL.ID) || 'fila ' + numFila),
    motivo + '.\n\nRevísalo en la hoja Pedidos (fila ' + numFila + ').');
  registrarBitacora(ctx.libro, 'depuración', 'Fila ' + numFila + ': ' + motivo);
  ctx.resumen.depurados++;
}

/** Pendiente = nunca se envió, o quedó con el texto "No enviada" de la versión anterior. */
function solicitudPendiente(fila) {
  const solicitud = textoDeCelda(fila, COL.SOLICITUD);
  return solicitud === '' || solicitud.indexOf('No enviada') === 0;
}

/**
 * Entregado -> manda al cliente la liga del formulario con el ID del pedido ya escrito.
 * Si el envío falla por algo transitorio, la columna queda vacía y el siguiente ciclo lo reintenta.
 */
function solicitarCalificacion(ctx, numFila, fila) {
  const id = textoDeCelda(fila, COL.ID);
  const correo = textoDeCelda(fila, COL.CORREO);
  const detalle = textoDeCelda(fila, COL.DETALLE);

  if (!correoValido(correo)) {
    ctx.hoja.getRange(numFila, COL.SOLICITUD).setValue('No aplica: correo del cliente no válido');
    return;
  }

  let falla = null;
  try {
    const formulario = FormApp.openById(PropertiesService.getScriptProperties().getProperty('ID_FORM_CALIFICACION'));
    const pregunta = formulario.getItems(FormApp.ItemType.TEXT)[0].asTextItem();
    const liga = formulario.createResponse().withItemResponse(pregunta.createResponse(id)).toPrefilledUrl();
    falla = enviar(correo, 'Tu pedido ' + id + ' fue entregado: cuéntanos cómo te fue',
      'Hola ' + textoDeCelda(fila, COL.CLIENTE) + ',\n\nTu pedido ' + id + ' ya fue entregado. ' +
      '¿Nos regalas un minuto para calificar la entrega?\n' + liga + '\n\nGracias.\n' + ctx.config.nombre_floreria);
  } catch (err) {
    falla = String(err.message || err);
  }

  if (falla) {
    ctx.hoja.getRange(numFila, COL.DETALLE)
      .setValue(conNota(sinNota(detalle, NOTA_CALIFICACION), NOTA_CALIFICACION + falla));
    return;
  }
  ctx.hoja.getRange(numFila, COL.SOLICITUD).setValue(new Date());
  if (detalle.indexOf(NOTA_CALIFICACION) !== -1) {
    ctx.hoja.getRange(numFila, COL.DETALLE).setValue(sinNota(detalle, NOTA_CALIFICACION));
  }
  ctx.resumen.reintentos++;
}

// ---------------------------------------------------------------- reporte

/**
 * Disparador diario. Apps Script lo ejecuta en algún momento entre las 20:00 y las 21:00 y la hora
 * exacta no se puede fijar. También se puede ejecutar a mano para la demo.
 * Cada ejecución queda anotada en la pestaña Bitácora.
 */
function reporteDiario(evento) {
  const libro = abrirLibro();
  const config = leerConfig(libro);
  const hoja = libro.getSheetByName(HOJAS.PEDIDOS);
  const hoy = new Date();
  const clave = claveFecha(hoy);
  const origen = evento && evento['trigger-uid'] ? 'disparador programado (ventana 20:00 a 21:00)' : 'ejecución manual';

  const filas = hoja.getLastRow() < 2 ? [] :
    hoja.getRange(2, 1, hoja.getLastRow() - 1, ENCABEZADOS.length).getValues();
  const pedidos = filas.map(f => ({
    estado: textoDeCelda(f, COL.ESTADO),
    fecha: claveDeCelda(f[COL.FECHA - 1]),
    recibido: claveDeCelda(f[COL.RECIBIDO - 1]),
    repartidor: textoDeCelda(f, COL.REPARTIDOR),
    calificacion: typeof f[COL.CALIFICACION - 1] === 'number' ? f[COL.CALIFICACION - 1] : NaN
  }));
  const r = resumenDelDia(pedidos, clave);

  const porRepartidor = Object.keys(r.porRepartidor).length === 0
    ? '  (ninguna)'
    : Object.keys(r.porRepartidor).map(n => '  ' + n + ': ' + r.porRepartidor[n]).join('\n');
  const falla = enviar(config.correo_dueno, '[' + config.nombre_floreria + '] Reporte del ' + formatearFecha(hoy),
    'Reporte del ' + formatearFecha(hoy) + '\n\n' +
    'Pedidos recibidos hoy: ' + r.recibidosHoy + '\n\n' +
    'Entregas programadas para hoy: ' + r.programadas + '\n' +
    '  Entregadas: ' + r.entregadas + '\n' +
    '  Pendientes: ' + r.pendientes + '\n' +
    'Entregas en próximos días: ' + r.proximas + '\n\n' +
    'Entregas por repartidor (hoy y próximos días):\n' + porRepartidor + '\n\n' +
    'Todos los pedidos de la hoja:\n' +
    '  Asignados: ' + r.totalAsignados + '\n' +
    '  Entregados: ' + r.totalEntregados + '\n' +
    '  Sin cupo: ' + r.totalSinCupo + '\n' +
    '  Con error: ' + r.totalErrores + '\n\n' +
    'Calificación promedio: ' +
    (r.promedio === null ? 'sin calificaciones todavía' : r.promedio + ' de 5 (' + r.calificaciones + ' respuestas)'));

  registrarBitacora(libro, 'reporteDiario', origen + ': ' +
    (falla ? 'NO se envió (' + falla + ')' : 'enviado al correo del dueño; ' + pedidos.length + ' pedidos en la hoja'));
}
