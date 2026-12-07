/**
 * Pruebas.gs
 * Casos fijos para comprobar las reglas de Logica.gs (RF2 a RF5 y RF8).
 * pruebas() los ejecuta y deja la tabla en la pestaña "Pruebas" de la hoja.
 * Los datos son inventados y no tocan los pedidos reales.
 */

function ejecutarCasos() {
  const franjas = [
    { nombre: 'Mañana', horarios: ['09:00', '10:00'] },
    { nombre: 'Tarde', horarios: ['14:00', '15:00'] }
  ];
  const repartidores = [
    { nombre: 'Ana', correo: '', zona: 'Centro', max: 2, activo: true },
    { nombre: 'Beto', correo: '', zona: 'Centro', max: 1, activo: true },
    { nombre: 'Carla', correo: '', zona: 'Norte', max: 3, activo: true },
    { nombre: 'Dani', correo: '', zona: 'Sur', max: 2, activo: false }
  ];
  const zonas = ['centro', 'norte'];
  const hoy = new Date(2026, 11, 7);
  const pedido = (extra) => Object.assign({
    cliente: 'Cliente Prueba', correo: 'cliente@example.com', arreglo: 'Ramo de rosas',
    direccion: 'Calle 1 #10', zona: 'Centro', fecha: '2030-01-15', franja: 'Mañana'
  }, extra || {});

  const resultados = [];
  const caso = (requisito, prueba, esperado, obtenido) => resultados.push({
    requisito: requisito, prueba: prueba, esperado: String(esperado), obtenido: String(obtenido),
    pasa: String(esperado) === String(obtenido)
  });

  // RF3: la zona decide el repartidor
  caso('RF3', 'Pedido de zona Norte se asigna a su repartidor', 'Carla',
    asignar(pedido({ zona: 'Norte' }), repartidores, [], franjas).repartidor.nombre);
  caso('RF3', 'Zona escrita " CENTRO " (mayúsculas y espacios) se reconoce', 'Centro',
    asignar(pedido({ zona: ' CENTRO ' }), repartidores, [], franjas).repartidor.zona);
  caso('RF3', 'Zona sin repartidores activos no se asigna', false,
    asignar(pedido({ zona: 'Sur' }), repartidores, [], franjas).ok);

  // RF4: máximo de entregas por día (Ana 2 + Beto 1 = 3 lugares en Centro el mismo día)
  const ocupados = [];
  const asignados = [];
  for (let i = 0; i < 4; i++) {
    const r = asignar(pedido(), repartidores, ocupados, franjas);
    asignados.push(r.ok);
    if (r.ok) ocupados.push({ repartidor: r.repartidor.nombre, fecha: '2030-01-15', hora: r.hora });
  }
  caso('RF4', '4 pedidos el mismo día en Centro: los 3 primeros se asignan y el 4.º queda sin cupo',
    'true,true,true,false', asignados.join(','));
  caso('RF4', 'Ningún repartidor supera su máximo ese día', true,
    contarEntregas('Ana', '2030-01-15', ocupados) <= 2 && contarEntregas('Beto', '2030-01-15', ocupados) <= 1);
  caso('RF4', 'Al día siguiente los repartidores vuelven a tener cupo', true,
    asignar(pedido({ fecha: '2030-01-16' }), repartidores, ocupados, franjas).ok);

  // RF5: hora confirmada sin empalmes
  const llaves = ocupados.map(o => o.repartidor + '|' + o.hora);
  caso('RF5', 'Un repartidor nunca tiene dos entregas a la misma hora', true,
    llaves.length === new Set(llaves).size);
  caso('RF5', 'Si el cliente pide la tarde, la hora cae en la tarde', true,
    ['14:00', '15:00'].indexOf(asignar(pedido({ franja: 'Tarde' }), repartidores, [], franjas).hora) !== -1);
  const horasCarla = [];
  const ocupadosCarla = [];
  for (let i = 0; i < 3; i++) {
    const r = asignar(pedido({ zona: 'Norte' }), repartidores, ocupadosCarla, franjas);
    horasCarla.push(r.hora);
    ocupadosCarla.push({ repartidor: 'Carla', fecha: '2030-01-15', hora: r.hora });
  }
  caso('RF5', 'Si la franja pedida se llena, pasa a la otra franja', '09:00,10:00,14:00', horasCarla.join(','));

  // RF2: validación
  caso('RF2', 'Pedido correcto no trae errores', 0,
    validarPedido(pedido(), zonas, franjas, hoy, true).length);
  caso('RF2', 'Correo sin arroba se rechaza', true,
    validarPedido(pedido({ correo: 'clientesinarroba.com' }), zonas, franjas, hoy, true).indexOf('Correo no válido') !== -1);
  caso('RF2', 'Zona que no existe se rechaza', true,
    validarPedido(pedido({ zona: 'Luna' }), zonas, franjas, hoy, true).some(e => e.indexOf('Zona no válida') === 0));
  caso('RF2', 'Fecha pasada se rechaza', true,
    validarPedido(pedido({ fecha: '2020-05-01' }), zonas, franjas, hoy, true).indexOf('La fecha de entrega ya pasó') !== -1);
  caso('RF2', 'Fecha escrita como 15/01/2030 se entiende', '2030-01-15',
    claveFecha(parsearFecha('15/01/2030')));
  caso('RF2', 'Pedido vacío acumula todos sus errores (5 o más)', true,
    validarPedido({}, zonas, franjas, hoy, true).length >= 5);

  // RF8: cifras del reporte (día de referencia: 2030-01-15)
  const resumen = resumenDelDia([
    { estado: 'Entregado', fecha: '2030-01-15', recibido: '2030-01-10', repartidor: 'Ana', calificacion: 5 },
    { estado: 'Asignado', fecha: '2030-01-15', recibido: '2030-01-10', repartidor: 'Ana', calificacion: NaN },
    { estado: 'Entregado', fecha: '2030-01-15', recibido: '2030-01-15', repartidor: 'Carla', calificacion: 4 },
    { estado: 'Sin cupo', fecha: '2030-01-15', recibido: '2030-01-15', repartidor: '', calificacion: NaN },
    { estado: 'Error', fecha: '2030-01-15', recibido: '2030-01-15', repartidor: '', calificacion: NaN },
    { estado: 'Asignado', fecha: '2030-01-16', recibido: '2030-01-15', repartidor: 'Beto', calificacion: NaN }
  ], '2030-01-15');
  caso('RF8', 'Reporte: recibidos hoy, programadas, entregadas, próximas, sin cupo, errores y promedio',
    '4,3,2,1,1,1,4.5',
    [resumen.recibidosHoy, resumen.programadas, resumen.entregadas, resumen.proximas,
      resumen.totalSinCupo, resumen.totalErrores, resumen.promedio].join(','));

  return resultados;
}

/** Ejecuta los casos y los escribe en la pestaña Pruebas (la crea si no existe). */
function pruebas() {
  const resultados = ejecutarCasos();
  const libro = abrirLibro();
  const hoja = libro.getSheetByName('Pruebas') || libro.insertSheet('Pruebas');
  hoja.clear();
  const filas = resultados.map(r => [r.requisito, r.prueba, r.esperado, r.obtenido, r.pasa ? 'Sí' : 'No']);
  hoja.getRange(1, 1, 1, 5).setValues([['Requisito', 'Prueba', 'Esperado', 'Obtenido', 'Pasa']]).setFontWeight('bold');
  hoja.getRange(2, 1, filas.length, 5).setValues(filas);
  hoja.autoResizeColumns(1, 5);
  console.log(resultados.filter(r => r.pasa).length + ' de ' + resultados.length + ' pruebas pasan');
}
