/**
 * Logica.gs
 * Reglas de negocio de la florería. No usa servicios de Google: recibe datos
 * y devuelve decisiones, por eso Pruebas.gs puede comprobarlas con casos fijos.
 */

const ESTADOS = {
  ASIGNADO: 'Asignado',
  ENTREGADO: 'Entregado',
  SIN_CUPO: 'Sin cupo',
  ERROR: 'Error'
};

/** Minúsculas, sin acentos y sin espacios de sobra: "  CENTRO " y "Centro" son lo mismo. */
function normalizar(texto) {
  const t = (texto === null || texto === undefined) ? '' : String(texto);
  return t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
}

function esFecha(valor) {
  return Object.prototype.toString.call(valor) === '[object Date]' && !isNaN(valor.getTime());
}

/** Acepta Date, "2026-12-08" o "08/12/2026". Devuelve una Date a medianoche o null. */
function parsearFecha(valor) {
  if (esFecha(valor)) {
    return new Date(valor.getFullYear(), valor.getMonth(), valor.getDate());
  }
  const texto = String(valor === null || valor === undefined ? '' : valor).trim();
  let anio, mes, dia;
  let m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(texto);
  if (m) {
    anio = Number(m[1]); mes = Number(m[2]); dia = Number(m[3]);
  } else {
    m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(texto);
    if (!m) return null;
    dia = Number(m[1]); mes = Number(m[2]); anio = Number(m[3]);
  }
  const fecha = new Date(anio, mes - 1, dia);
  if (fecha.getFullYear() !== anio || fecha.getMonth() !== mes - 1 || fecha.getDate() !== dia) return null;
  return fecha;
}

/** "2026-12-08": sirve para comparar y para contar entregas por día. */
function claveFecha(fecha) {
  const mes = fecha.getMonth() + 1;
  const dia = fecha.getDate();
  return fecha.getFullYear() + '-' + (mes < 10 ? '0' : '') + mes + '-' + (dia < 10 ? '0' : '') + dia;
}

/** "08/12/2026": como se la mostramos a las personas. */
function formatearFecha(fecha) {
  const mes = fecha.getMonth() + 1;
  const dia = fecha.getDate();
  return (dia < 10 ? '0' : '') + dia + '/' + (mes < 10 ? '0' : '') + mes + '/' + fecha.getFullYear();
}

function correoValido(correo) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(correo === null || correo === undefined ? '' : correo).trim());
}

/**
 * Devuelve la lista de problemas del pedido (vacía si está bien).
 * zonasValidas: zonas ya normalizadas. franjas: [{nombre, horarios}].
 */
function validarPedido(pedido, zonasValidas, franjas, hoy, rechazarPasadas) {
  const errores = [];
  if (!normalizar(pedido.cliente)) errores.push('Falta el nombre del cliente');
  if (!correoValido(pedido.correo)) errores.push('Correo no válido');
  if (!normalizar(pedido.arreglo)) errores.push('Falta el arreglo floral');
  if (!normalizar(pedido.direccion)) errores.push('Falta la dirección de entrega');

  const zona = normalizar(pedido.zona);
  if (!zona) {
    errores.push('Falta la zona');
  } else if (zonasValidas.indexOf(zona) === -1) {
    errores.push('Zona no válida: ' + pedido.zona);
  }

  const fecha = parsearFecha(pedido.fecha);
  if (!fecha) {
    errores.push('Fecha de entrega no válida');
  } else if (rechazarPasadas && claveFecha(fecha) < claveFecha(hoy)) {
    errores.push('La fecha de entrega ya pasó');
  }

  const franja = normalizar(pedido.franja);
  if (franja && !franjas.some(f => normalizar(f.nombre) === franja)) {
    errores.push('Franja no válida: ' + pedido.franja);
  }
  return errores;
}

/** Entregas que un repartidor ya tiene ese día. ocupados: [{repartidor, fecha, hora}]. */
function contarEntregas(nombre, fecha, ocupados) {
  return ocupados.filter(o => o.repartidor === nombre && o.fecha === fecha).length;
}

function primeraHoraLibre(nombre, fecha, horarios, ocupados) {
  const usadas = ocupados
    .filter(o => o.repartidor === nombre && o.fecha === fecha)
    .map(o => o.hora);
  return horarios.find(h => usadas.indexOf(h) === -1) || null;
}

/** La franja que pidió el cliente va primero; si está llena se prueban las demás. */
function ordenFranjas(preferida, franjas) {
  const p = normalizar(preferida);
  const elegida = franjas.filter(f => normalizar(f.nombre) === p);
  const otras = franjas.filter(f => normalizar(f.nombre) !== p);
  return elegida.concat(otras);
}

/**
 * Elige repartidor y hora para un pedido ya validado.
 * Restricción del caso: nadie supera su máximo de entregas por día.
 * Entre quienes tienen lugar gana el que lleva menos entregas ese día.
 */
function asignar(pedido, repartidores, ocupados, franjas) {
  const fecha = claveFecha(parsearFecha(pedido.fecha));
  const zona = normalizar(pedido.zona);

  const delaZona = repartidores.filter(r => r.activo && normalizar(r.zona) === zona);
  if (delaZona.length === 0) {
    return { ok: false, motivo: 'No hay repartidores activos en la zona ' + pedido.zona };
  }

  const conCupo = delaZona.filter(r => contarEntregas(r.nombre, fecha, ocupados) < r.max);
  if (conCupo.length === 0) {
    return {
      ok: false,
      motivo: 'Sin cupo: los repartidores de la zona ' + pedido.zona +
        ' ya tienen su máximo de entregas el ' + formatearFecha(parsearFecha(pedido.fecha))
    };
  }

  const orden = ordenFranjas(pedido.franja, franjas);
  for (let i = 0; i < orden.length; i++) {
    let mejor = null;
    let mejorHora = null;
    let mejorCarga = 0;
    conCupo.forEach(r => {
      const hora = primeraHoraLibre(r.nombre, fecha, orden[i].horarios, ocupados);
      if (!hora) return;
      const carga = contarEntregas(r.nombre, fecha, ocupados);
      if (mejor === null || carga < mejorCarga) {
        mejor = r;
        mejorHora = hora;
        mejorCarga = carga;
      }
    });
    if (mejor) {
      return { ok: true, repartidor: mejor, hora: mejorHora, franja: orden[i].nombre };
    }
  }
  return {
    ok: false,
    motivo: 'Sin cupo: no queda horario libre con repartidores de la zona ' + pedido.zona +
      ' el ' + formatearFecha(parsearFecha(pedido.fecha))
  };
}

/**
 * Cifras del reporte diario. pedidos: [{estado, fecha, recibido, repartidor, calificacion}]
 * con fecha y recibido en formato "2026-12-08".
 */
function resumenDelDia(pedidos, clave) {
  const r = {
    recibidosHoy: 0,
    programadas: 0, entregadas: 0, pendientes: 0, proximas: 0, porRepartidor: {},
    totalAsignados: 0, totalEntregados: 0, totalSinCupo: 0, totalErrores: 0,
    calificaciones: 0, promedio: null
  };
  let suma = 0;
  pedidos.forEach(p => {
    const vigente = p.estado === ESTADOS.ASIGNADO || p.estado === ESTADOS.ENTREGADO;
    if (p.recibido === clave) r.recibidosHoy++;
    if (p.estado === ESTADOS.ASIGNADO) r.totalAsignados++;
    if (p.estado === ESTADOS.ENTREGADO) r.totalEntregados++;
    if (p.estado === ESTADOS.SIN_CUPO) r.totalSinCupo++;
    if (p.estado === ESTADOS.ERROR) r.totalErrores++;
    if (vigente && p.fecha === clave) {
      r.programadas++;
      if (p.estado === ESTADOS.ENTREGADO) r.entregadas++;
    }
    if (vigente && p.fecha > clave) r.proximas++;
    if (vigente && p.fecha >= clave) {
      r.porRepartidor[p.repartidor] = (r.porRepartidor[p.repartidor] || 0) + 1;
    }
    if (typeof p.calificacion === 'number' && !isNaN(p.calificacion)) {
      suma += p.calificacion;
      r.calificaciones++;
    }
  });
  r.pendientes = r.programadas - r.entregadas;
  r.promedio = r.calificaciones > 0 ? Math.round((suma / r.calificaciones) * 10) / 10 : null;
  return r;
}
