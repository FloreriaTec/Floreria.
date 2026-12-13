/**
 * Principal.gs
 * Los disparadores y los pasos del flujo. Usa Sheets, Forms y correo de Google;
 * las decisiones las toma Logica.gs.
 *
 * Disparadores (los crea instalar()):
 *   alRecibirPedido        -> se envía el formulario de pedidos
 *   alRecibirCalificacion  -> se envía el formulario de calificación
 *   procesarPendientes     -> cada 5 min (respaldo: filas pegadas a mano, entregas marcadas)
 *   reporteDiario          -> todos los días a las 20:00
 */

const HOJAS = { PEDIDOS: 'Pedidos', REPARTIDORES: 'Repartidores', FRANJAS: 'Franjas', CONFIG: 'Config' };

const ENCABEZADOS = [
  'ID', 'Recibido', 'Cliente', 'Correo', 'Teléfono', 'Arreglo', 'Dirección', 'Zona',
  'Fecha de entrega', 'Franja', 'Repartidor', 'Hora confirmada', 'Estado', 'Detalle',
  'Calificación solicitada', 'Calificación', 'Comentario'
];

// Número de columna (desde 1) de cada dato en la pestaña Pedidos.
const COL = {
  ID: 1, RECIBIDO: 2, CLIENTE: 3, CORREO: 4, TELEFONO: 5, ARREGLO: 6, DIRECCION: 7, ZONA: 8,
  FECHA: 9, FRANJA: 10, REPARTIDOR: 11, HORA: 12, ESTADO: 13, DETALLE: 14,
  SOLICITUD: 15, CALIFICACION: 16, COMENTARIO: 17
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

function claveFechaPedido(valor) {
  return claveFecha(parsearFecha(valor) || new Date(0));
}

function entregasProgramadas(filas) {
  return filas
    .filter(f => [ESTADOS.ASIGNADO, ESTADOS.ENTREGADO].indexOf(String(f[COL.ESTADO - 1]).trim()) !== -1)
    .map(f => ({
      repartidor: String(f[COL.REPARTIDOR - 1]).trim(),
      fecha: claveFechaPedido(f[COL.FECHA - 1]),
      hora: horaTexto(f[COL.HORA - 1])
    }));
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
function reintentarCorreosPendientes() {
  const propiedades = PropertiesService.getScriptProperties();
  const todas = propiedades.getProperties();
  const prefijo = 'CORREOS_PENDIENTES_';
  const maxIntentos = 3;

  const libro = abrirLibro();
  const hoja = libro.getSheetByName(HOJAS.PEDIDOS);

  Object.keys(todas).forEach(clave => {
    if (!clave.startsWith(prefijo)) return;

    const id = clave.substring(prefijo.length);
    let pendientes;

    try {
      pendientes = JSON.parse(todas[clave]);
      if (!Array.isArray(pendientes)) throw new Error('Formato inválido');
    } catch (err) {
      console.error('No se pudieron leer los correos pendientes: ' + clave);
      return;
    }

    const restantes = [];
    const agotados = [];

    pendientes.forEach(correo => {
      const error = enviar(correo.destino, correo.asunto, correo.cuerpo);

      if (!error) return;

      correo.intentos = Number(correo.intentos || 0) + 1;

      if (correo.intentos >= maxIntentos) {
        agotados.push(correo.destino);
      } else {
        restantes.push(correo);
      }
    });

    const filaIds = hoja.getLastRow() < 2 ? [] :
      hoja.getRange(2, COL.ID, hoja.getLastRow() - 1, 1)
        .getValues().map(f => String(f[0]).trim());

    const posicion = filaIds.indexOf(id);

    if (restantes.length === 0) {
      propiedades.deleteProperty(clave);
    } else {
      propiedades.setProperty(clave, JSON.stringify(restantes));
    }

    if (posicion !== -1) {
      const numFila = posicion + 2;
      let detalle = String(
        hoja.getRange(numFila, COL.DETALLE).getValue()
      );

      detalle = detalle.replace(
        /;?\s*Correos pendientes de reintento:.*$/i, ''
      ).trim();

      if (restantes.length > 0) {
        detalle += (detalle ? '; ' : '') +
          'Correos pendientes de reintento: ' +
          restantes.map(c => c.destino).join(', ');
      }

      if (agotados.length > 0) {
        detalle += (detalle ? '; ' : '') +
          'No se pudieron enviar después de 3 intentos: ' +
          agotados.join(', ');
      }

      hoja.getRange(numFila, COL.DETALLE).setValue(detalle);
    }
  });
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
    fecha || dato(PREGUNTAS.FECHA), dato(PREGUNTAS.FRANJA), '', '', '', '', '', '', ''
  ]);
  procesarPendientes();
}

/** Disparador del formulario de calificación: guarda la nota en la fila del pedido. */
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
    const hoja = abrirLibro().getSheetByName(HOJAS.PEDIDOS);
    if (hoja.getLastRow() < 2) return;
    const ids = hoja.getRange(2, COL.ID, hoja.getLastRow() - 1, 1).getValues().map(f => String(f[0]).trim());
    const posicion = ids.indexOf(id);
    if (posicion === -1) {
      console.warn('Calificación ignorada: no existe el pedido', id);
      return;
    }
    
    const estadoPedido = String(
      hoja.getRange(posicion + 2, COL.ESTADO).getValue()
    ).trim();
    
    if (estadoPedido !== ESTADOS.ENTREGADO) {
      console.warn('Calificación ignorada: el pedido aún no está entregado', id);
      return;
    }

    hoja.getRange(posicion + 2, COL.CALIFICACION, 1, 2)
      .setValues([[puntos, comentario]]);
  } finally {
    lock.releaseLock();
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

/**
 * Recorre la hoja Pedidos en orden:
 *  - fila sin Estado  -> la valida, asigna repartidor y hora, y avisa
 *  - Estado Entregado sin solicitud -> pide la calificación al cliente
 * Es el mismo camino para pedidos del formulario y para filas pegadas a mano.
 */
function procesarPendientes() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) return;
  try {
    const libro = abrirLibro();
    const hoja = libro.getSheetByName(HOJAS.PEDIDOS);
    if (hoja.getLastRow() < 2) return;

    const datos = hoja.getRange(2, 1, hoja.getLastRow() - 1, ENCABEZADOS.length).getValues();
    const repartidores = leerRepartidores(libro);
    let mayor = 0;
    datos.forEach(f => {
      const m = /^P-(\d+)$/.exec(String(f[COL.ID - 1]).trim());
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
      hoy: new Date()
    };

    reintentarCorreosPendientes();

  datos.forEach((fila, i) => {
    const numFila = i + 2;
    const estado = String(fila[COL.ESTADO - 1]).trim();
  
    const tieneDatos = [COL.CLIENTE, COL.CORREO, COL.ARREGLO, COL.DIRECCION, COL.ZONA, COL.FECHA]
      .some(c => String(fila[c - 1]).trim() !== '');
  
    const tieneRecepcion = String(fila[COL.RECIBIDO - 1]).trim() !== '';
  
    try {
      if (estado === '' && (tieneDatos || tieneRecepcion)) {
        procesarFila(ctx, numFila, fila);
      } else if (
        estado === ESTADOS.ENTREGADO &&
        (
          String(fila[COL.SOLICITUD - 1]).trim() === '' ||
          String(fila[COL.SOLICITUD - 1]).trim().startsWith('No enviada:')
        )
      ) {
        solicitarCalificacion(ctx, numFila, fila);
      }
    } catch (err) {
      hoja.getRange(numFila, COL.ESTADO, 1, 2).setValues([[ESTADOS.ERROR, 'Falla interna: ' + (err.message || err)]]);
      avisarDueno(ctx, 'Falla al procesar la fila ' + numFila, String(err.stack || err));
    }
  });
  } finally {
    lock.releaseLock();
  }
}

function procesarFila(ctx, numFila, fila) {
  const hoja = ctx.hoja;
  const id = String(fila[COL.ID - 1]).trim() || ('P-' + ('0000' + (ctx.siguiente++)).slice(-4));
  const recibido = fila[COL.RECIBIDO - 1] || new Date();
  const pedido = {
    id: id,
    cliente: String(fila[COL.CLIENTE - 1]).trim(),
    correo: String(fila[COL.CORREO - 1]).trim(),
    arreglo: String(fila[COL.ARREGLO - 1]).trim(),
    direccion: String(fila[COL.DIRECCION - 1]).trim(),
    zona: String(fila[COL.ZONA - 1]).trim(),
    fecha: fila[COL.FECHA - 1],
    franja: String(fila[COL.FRANJA - 1]).trim()
  };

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
  let detalle = cambioFranja ? 'La franja pedida estaba llena; se asignó ' + resultado.franja : '';
  hoja.getRange(numFila, COL.REPARTIDOR, 1, 4)
    .setValues([[resultado.repartidor.nombre, resultado.hora, ESTADOS.ASIGNADO, detalle]]);
  ctx.ocupados.push({ repartidor: resultado.repartidor.nombre, fecha: claveFecha(fecha), hora: resultado.hora });

    const cuando = formatearFecha(fecha) + ' a las ' + resultado.hora;

  const correosPendientes = [];

  const correoCliente = enviar(
    pedido.correo,
    'Tu pedido ' + id + ' está confirmado',
    'Hola ' + pedido.cliente + ',\n\n' +
    'Confirmamos tu pedido ' + id + ' (' + pedido.arreglo + ').\n' +
    'Entrega: ' + cuando + '\n' +
    'Dirección: ' + pedido.direccion + '\n' +
    'Repartidor: ' + resultado.repartidor.nombre + '\n\n' +
    'Gracias por tu compra.\n' + ctx.config.nombre_floreria
  );

  if (correoCliente) {
    correosPendientes.push({
      destino: pedido.correo,
      asunto: 'Tu pedido ' + id + ' está confirmado',
      cuerpo: 'Hola ' + pedido.cliente + ',\n\n' +
        'Confirmamos tu pedido ' + id + ' (' + pedido.arreglo + ').\n' +
        'Entrega: ' + cuando + '\n' +
        'Dirección: ' + pedido.direccion + '\n' +
        'Repartidor: ' + resultado.repartidor.nombre + '\n\n' +
        'Gracias por tu compra.\n' + ctx.config.nombre_floreria
    });
  }

  if (resultado.repartidor.correo) {
    const asuntoRepartidor = 'Nueva entrega ' + id + ' el ' + cuando;
    const cuerpoRepartidor =
      'Pedido ' + id + ': ' + pedido.arreglo + '\n' +
      'Cliente: ' + pedido.cliente + '\n' +
      'Dirección: ' + pedido.direccion + ' (zona ' + pedido.zona + ')\n' +
      'Entrega: ' + cuando + '\n\n' +
      'Cuando la entregues, cambia el Estado a "Entregado" en la hoja Pedidos.';

    const correoRepartidor = enviar(
      resultado.repartidor.correo,
      asuntoRepartidor,
      cuerpoRepartidor
    );

    if (correoRepartidor) {
      correosPendientes.push({
        destino: resultado.repartidor.correo,
        asunto: asuntoRepartidor,
        cuerpo: cuerpoRepartidor
      });
    }
  }

  if (correosPendientes.length > 0) {
    PropertiesService.getScriptProperties().setProperty(
      'CORREOS_PENDIENTES_' + id,
      JSON.stringify(correosPendientes)
    );

    hoja.getRange(numFila, COL.DETALLE).setValue(
      (detalle ? detalle + '; ' : '') +
      'Correos pendientes de reintento: ' +
      correosPendientes.map(c => c.destino).join(', ')
    );
  }
}

/** Pedido con error o sin cupo: queda marcado y se avisa al dueño (y al cliente si hay correo). */
function cerrarSinAsignar(ctx, numFila, pedido, estado, motivo) {
  ctx.hoja.getRange(numFila, COL.REPARTIDOR, 1, 4)
    .setValues([['', '', estado, motivo]]);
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

/** Entregado -> manda al cliente la liga del formulario con el ID del pedido ya escrito. */
function solicitarCalificacion(ctx, numFila, fila) {
  const id = String(fila[COL.ID - 1]).trim();
  const correo = String(fila[COL.CORREO - 1]).trim();
  const formulario = FormApp.openById(PropertiesService.getScriptProperties().getProperty('ID_FORM_CALIFICACION'));
  const pregunta = formulario.getItems(FormApp.ItemType.TEXT)[0].asTextItem();
  const liga = formulario.createResponse().withItemResponse(pregunta.createResponse(id)).toPrefilledUrl();

  const falla = enviar(correo, 'Tu pedido ' + id + ' fue entregado: cuéntanos cómo te fue',
    'Hola ' + fila[COL.CLIENTE - 1] + ',\n\nTu pedido ' + id + ' ya fue entregado. ' +
    '¿Nos regalas un minuto para calificar la entrega?\n' + liga + '\n\nGracias.\n' + ctx.config.nombre_floreria);
  ctx.hoja.getRange(numFila, COL.SOLICITUD).setValue(falla ? 'No enviada: ' + falla : new Date());
}

// ---------------------------------------------------------------- reporte

/** Disparador diario (20:00). También se puede ejecutar a mano para la demo. */
function reporteDiario() {
  const libro = abrirLibro();
  const config = leerConfig(libro);
  const hoja = libro.getSheetByName(HOJAS.PEDIDOS);
  const hoy = new Date();
  const clave = claveFecha(hoy);

  const filas = hoja.getLastRow() < 2 ? [] :
    hoja.getRange(2, 1, hoja.getLastRow() - 1, ENCABEZADOS.length).getValues();
  const pedidos = filas.map(f => ({
    estado: String(f[COL.ESTADO - 1]).trim(),
    fecha: claveFechaPedido(f[COL.FECHA - 1]),
    recibido: esFecha(f[COL.RECIBIDO - 1]) ? claveFecha(f[COL.RECIBIDO - 1]) : '',
    repartidor: String(f[COL.REPARTIDOR - 1]).trim(),
    calificacion: typeof f[COL.CALIFICACION - 1] === 'number' ? f[COL.CALIFICACION - 1] : NaN
  }));
  const r = resumenDelDia(pedidos, clave);

  const porRepartidor = Object.keys(r.porRepartidor).length === 0
    ? '  (ninguna)'
    : Object.keys(r.porRepartidor).map(n => '  ' + n + ': ' + r.porRepartidor[n]).join('\n');
  enviar(config.correo_dueno, '[' + config.nombre_floreria + '] Reporte del ' + formatearFecha(hoy),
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
}
