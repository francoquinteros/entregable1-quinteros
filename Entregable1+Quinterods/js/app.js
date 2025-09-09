'use strict';
/*
  Entrega 1 — Simulador de Plan de Ahorro para Auto
  Autor: Quinterods (puedes renombrar el folder/autor antes de entregar)
  Interacción: Consola JS + prompt/confirm/alert
*/

// ====================== Datos base ======================
const MODELOS = [
  { id: 1, nombre: 'Compacto A', precio: 12000000 },
  { id: 2, nombre: 'Sedán B',    precio: 18500000 },
  { id: 3, nombre: 'SUV C',      precio: 27500000 },
  { id: 4, nombre: 'Pickup D',   precio: 34500000 },
];
const INTERES_MENSUAL = 0.035; // 3.5% mensual aproximado (simulación)
let historialOperaciones = []; // almacenará strings con las acciones del usuario

// ====================== Utilidades ======================
function toMoney(n) {
  return n.toLocaleString('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 });
}
function isNumber(value) {
  return typeof value === 'number' && !Number.isNaN(value) && Number.isFinite(value);
}
function pedirNumero(mensaje, minimo = 0) {
  // Prompt que reintenta hasta obtener un número válido o el usuario cancele
  while (true) {
    const txt = prompt(mensaje);
    if (txt === null) return null; // cancelado
    const num = Number(txt.replace(',', '.').trim());
    if (isNumber(num) && num >= minimo) return num;
    alert('Por favor, ingresá un número válido.');
  }
}

// ====================== Funciones principales ======================

// (1) Entradas de datos: nombre y presupuesto
function recolectarDatosUsuario() {
  const nombre = prompt('Ingresá tu nombre:');
  if (nombre === null) return null;

  const presupuesto = pedirNumero('Ingresá tu presupuesto máximo (ARS):', 0);
  if (presupuesto === null) return null;

  alert(`¡Hola ${nombre}! Se registró un presupuesto de ${toMoney(presupuesto)}.`);
  historialOperaciones.push(`Usuario: ${nombre}, Presupuesto: ${toMoney(presupuesto)}`);
  return { nombre, presupuesto };
}

// (2) Procesamiento: calcular cuota estimada
function calcularCuota(monto, meses) {
  // Fórmula simple de cuota fija con interés compuesto mensual (simulada)
  // cuota = (monto * i) / (1 - (1 + i)^-n)
  const i = INTERES_MENSUAL;
  if (meses <= 0) throw new Error('Los meses deben ser mayores a cero');
  const cuota = (monto * i) / (1 - Math.pow(1 + i, -meses));
  return cuota;
}

// (3) Procesamiento: filtrar modelos por presupuesto
function filtrarPorPresupuesto(presupuesto) {
  return MODELOS.filter(m => m.precio <= presupuesto);
}

// (4) Procesamiento: simular ahorro mensual hasta alcanzar un objetivo
function simularAhorro(montoMensual, objetivo) {
  let acumulado = 0;
  let meses = 0;
  const tabla = [];

  while (acumulado < objetivo && meses < 600) { // límite de seguridad
    meses++;
    acumulado += montoMensual;
    tabla.push({ mes: meses, acumulado });
  }
  return { meses, acumulado, tabla };
}

// (5) Salida: mostrar modelos en consola (con tabla)
function listarModelos() {
  console.log('Modelos disponibles:');
  console.table(MODELOS.map(m => ({ ID: m.id, Modelo: m.nombre, Precio: toMoney(m.precio) })));
}

// (6) Salida: resumen general
function mostrarResumen(usuario, seleccionado, meses, cuota) {
  const lineas = [
    `Resumen para ${usuario.nombre}:`,
    `- Modelo elegido: ${seleccionado.nombre}`,
    `- Precio: ${toMoney(seleccionado.precio)}`,
    `- Plazo: ${meses} meses`,
    `- Cuota estimada: ${toMoney(cuota)}`,
  ];
  console.log(lineas.join('\n'));
  alert(lineas.join('\n'));
}

// (7) Programa principal
function main() {
  console.clear();
  console.log('=== Simulador de Plan de Ahorro (Entrega 1) ===');
  listarModelos();

  const datos = recolectarDatosUsuario();
  if (datos === null) {
    alert('Operación cancelada. ¡Hasta la próxima!');
    return;
  }

  // Filtrado por presupuesto
  const opciones = filtrarPorPresupuesto(datos.presupuesto);
  if (opciones.length === 0) {
    alert('No hay modelos dentro de tu presupuesto. Podés simular un plan de ahorro para llegar al objetivo.');
    const objetivo = pedirNumero('¿Cuál es el precio objetivo? (ARS)', 1);
    const aporte = pedirNumero('¿Cuánto podés ahorrar por mes? (ARS)', 1);
    if (objetivo !== null && aporte !== null) {
      const { meses } = simularAhorro(aporte, objetivo);
      alert(`Necesitarías aproximadamente ${meses} meses para alcanzar ${toMoney(objetivo)} ahorrando ${toMoney(aporte)} por mes.`);
      historialOperaciones.push(`Simulación de ahorro: objetivo ${toMoney(objetivo)}, aporte ${toMoney(aporte)}.`);
    }
    return;
  }

  // Elegir modelo por ID
  console.table(opciones.map(m => ({ ID: m.id, Modelo: m.nombre, Precio: toMoney(m.precio) })));
  const idElegido = pedirNumero('Ingresá el ID del modelo que querés simular:', 1);
  const seleccionado = MODELOS.find(m => m.id === idElegido) || opciones[0];

  // Elegir plazo y calcular cuota
  const meses = pedirNumero('Elegí el plazo en meses (12, 24, 36, 48, 60):', 1);
  if (meses === null) {
    alert('Operación cancelada.');
    return;
  }
  const cuota = calcularCuota(seleccionado.precio, meses);

  mostrarResumen(datos, seleccionado, meses, cuota);
  historialOperaciones.push(`Elección: ${seleccionado.nombre} a ${meses} meses, cuota ${toMoney(cuota)}.`);

  // Confirmación extra para simular ahorro del anticipo
  const deseaAhorro = confirm('¿Querés simular cuánto tardarías en juntar un anticipo?');
  if (deseaAhorro) {
    const anticipo = pedirNumero('¿Cuánto querés juntar como anticipo? (ARS)', 1);
    const ahorroMensual = pedirNumero('¿Cuánto podés ahorrar por mes? (ARS)', 1);
    if (anticipo !== null && ahorroMensual !== null) {
      const { meses: m } = simularAhorro(ahorroMensual, anticipo);
      alert(`Tardarías ~${m} meses en juntar un anticipo de ${toMoney(anticipo)}.`);
      historialOperaciones.push(`Ahorro anticipo: objetivo ${toMoney(anticipo)}, aporte ${toMoney(ahorroMensual)}.`);
    }
  }

  console.log('Historial de operaciones:');
  console.table(historialOperaciones.map((h, i) => ({ '#': i + 1, Accion: h })));
}

// Ejecutar automáticamente al cargar la página
main();
