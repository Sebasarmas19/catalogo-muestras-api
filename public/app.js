/**
 * Interfaz web del catálogo de muestras.
 * Usa la API REST para listar, crear, editar y eliminar,
 * y permite ejecutar consultas contra la API GraphQL.
 */

const API = '/api/muestras';

/** Valores permitidos que devuelve `GET /api/muestras/opciones`. */
let opciones = { estados: [], propiedades: [], sectores: [] };
/** Nombre legible de cada sector, por su valor. */
const nombreSector = new Map();

const $ = (selector) => document.querySelector(selector);
const filtros = $('#filtros');
const formulario = $('#formulario');
const lista = $('#lista');
const mensajeLista = $('#mensaje-lista');
const errores = $('#errores');

/**
 * Crea un elemento HTML con atributos e hijos. El texto se inserta como texto,
 * nunca como HTML, para no interpretar lo que el usuario escribió.
 * @param {string} etiqueta
 * @param {Record<string, string>} [atributos]
 * @param {...(Node|string)} hijos
 * @returns {HTMLElement}
 */
function el(etiqueta, atributos = {}, ...hijos) {
  const nodo = document.createElement(etiqueta);
  for (const [clave, valor] of Object.entries(atributos)) nodo.setAttribute(clave, valor);
  nodo.append(...hijos);
  return nodo;
}

/**
 * Llama a la API REST y devuelve `data`. Si la API responde con error,
 * lanza un Error con la lista de mensajes en `detalles`.
 * @param {string} url
 * @param {RequestInit} [opcionesFetch]
 */
async function api(url, opcionesFetch = {}) {
  const respuesta = await fetch(url, {
    ...opcionesFetch,
    headers: { 'Content-Type': 'application/json', ...opcionesFetch.headers },
  });
  const cuerpo = await respuesta.json();
  if (!cuerpo.ok) {
    const detalles = Array.isArray(cuerpo.message) ? cuerpo.message : [cuerpo.message];
    throw Object.assign(new Error(detalles.join('. ')), { detalles });
  }
  return cuerpo.data;
}

/** Llena un <select> con opciones `[valor, texto]`, conservando la primera si se pide. */
function llenarSelect(select, pares, conservarPrimera = false) {
  if (!conservarPrimera) select.replaceChildren();
  for (const [valor, texto] of pares) select.append(el('option', { value: valor }, texto));
}

/** Carga los valores permitidos y arma los selects y las casillas. */
async function cargarOpciones() {
  opciones = await api(`${API}/opciones`);
  opciones.sectores.forEach(({ valor, nombre }) => nombreSector.set(valor, nombre));

  const estados = opciones.estados.map((e) => [e, e]);
  const sectores = opciones.sectores.map(({ valor, nombre }) => [valor, nombre]);
  const propiedades = opciones.propiedades.map((p) => [p, p]);

  llenarSelect(filtros.estado, estados, true);
  llenarSelect(filtros.sector, sectores, true);
  llenarSelect(filtros.propiedad, propiedades, true);
  llenarSelect(formulario.estado, estados);
  llenarSelect(formulario.sector, sectores);

  $('#propiedades').replaceChildren(
    ...opciones.propiedades.map((p) =>
      el('label', {}, el('input', { type: 'checkbox', name: 'propiedades', value: p }), p),
    ),
  );
}

/** Formatea una fecha ISO para mostrarla. */
const formatoFecha = (iso) =>
  new Date(iso).toLocaleString('es-VE', { dateStyle: 'medium', timeStyle: 'short' });

/** Construye la tarjeta de una muestra. */
function tarjeta(muestra) {
  const eliminar = el('button', { type: 'button', class: 'boton peligro pequeno' }, 'Eliminar');
  eliminar.addEventListener('click', () => pedirConfirmacion(eliminar, muestra));

  const editar = el('button', { type: 'button', class: 'boton secundario pequeno' }, 'Editar');
  editar.addEventListener('click', () => editarMuestra(muestra));

  return el(
    'li',
    { class: 'muestra' },
    el('h3', {}, muestra.titulo),
    el('div', { class: 'botones' }, editar, eliminar),
    el('p', {}, muestra.descripcion),
    el(
      'div',
      { class: 'meta' },
      el('span', { class: `estado estado-${muestra.estado}` }, muestra.estado),
      el('span', {}, nombreSector.get(muestra.sector) ?? muestra.sector),
      el('span', {}, formatoFecha(muestra.fechaRecoleccion)),
      ...muestra.propiedades.map((p) => el('span', { class: 'chip' }, p)),
    ),
  );
}

/** Pide un segundo clic antes de eliminar, en lugar de un diálogo del navegador. */
function pedirConfirmacion(boton, muestra) {
  if (boton.classList.contains('confirmar')) {
    void eliminarMuestra(muestra);
    return;
  }
  boton.classList.add('confirmar');
  boton.textContent = '¿Seguro?';
  setTimeout(() => {
    boton.classList.remove('confirmar');
    boton.textContent = 'Eliminar';
  }, 3000);
}

/** Pide la lista a la API con los filtros actuales y la muestra. */
async function cargarMuestras() {
  const parametros = new URLSearchParams();
  for (const [clave, valor] of new FormData(filtros)) {
    if (String(valor).trim()) parametros.set(clave, String(valor).trim());
  }

  try {
    const consulta = parametros.size ? `?${parametros}` : '';
    const muestras = await api(`${API}${consulta}`);
    lista.replaceChildren(...muestras.map(tarjeta));
    $('#contador').textContent = `(${muestras.length})`;
    mensajeLista.className = 'mensaje';
    mensajeLista.textContent = muestras.length ? '' : 'No hay muestras con esos filtros.';
  } catch (error) {
    mensajeLista.className = 'mensaje error';
    mensajeLista.textContent = `No se pudo cargar la lista: ${error.message}`;
  }
}

/** Convierte una fecha ISO al formato que espera un input datetime-local (hora local). */
function aInputLocal(iso) {
  const fecha = new Date(iso);
  fecha.setMinutes(fecha.getMinutes() - fecha.getTimezoneOffset());
  return fecha.toISOString().slice(0, 16);
}

/** Pone el formulario en modo edición con los datos de la muestra. */
function editarMuestra(muestra) {
  formulario.id.value = muestra.id;
  formulario.titulo.value = muestra.titulo;
  formulario.descripcion.value = muestra.descripcion;
  formulario.estado.value = muestra.estado;
  formulario.sector.value = muestra.sector;
  formulario.fechaRecoleccion.value = aInputLocal(muestra.fechaRecoleccion);
  for (const casilla of formulario.querySelectorAll('[name=propiedades]')) {
    casilla.checked = muestra.propiedades.includes(casilla.value);
  }
  $('#titulo-formulario').textContent = 'Editar muestra';
  $('#boton-guardar').textContent = 'Guardar cambios';
  $('#boton-cancelar').hidden = false;
  errores.replaceChildren();
  formulario.titulo.focus();
}

/** Vuelve el formulario al modo "registrar". */
function reiniciarFormulario() {
  formulario.reset();
  formulario.id.value = '';
  formulario.fechaRecoleccion.value = aInputLocal(new Date().toISOString());
  $('#titulo-formulario').textContent = 'Registrar muestra';
  $('#boton-guardar').textContent = 'Registrar';
  $('#boton-cancelar').hidden = true;
  errores.replaceChildren();
}

/** Envía el formulario: POST si es nueva, PATCH si se está editando. */
async function guardar(evento) {
  evento.preventDefault();
  const datos = {
    titulo: formulario.titulo.value,
    descripcion: formulario.descripcion.value,
    estado: formulario.estado.value,
    sector: formulario.sector.value,
    fechaRecoleccion: formulario.fechaRecoleccion.value
      ? new Date(formulario.fechaRecoleccion.value).toISOString()
      : '',
    propiedades: [...formulario.querySelectorAll('[name=propiedades]:checked')].map((c) => c.value),
  };
  const id = formulario.id.value;

  try {
    await api(id ? `${API}/${id}` : API, {
      method: id ? 'PATCH' : 'POST',
      body: JSON.stringify(datos),
    });
    reiniciarFormulario();
    await cargarMuestras();
  } catch (error) {
    errores.replaceChildren(...(error.detalles ?? [error.message]).map((m) => el('li', {}, m)));
  }
}

/** Elimina una muestra y recarga la lista. */
async function eliminarMuestra(muestra) {
  try {
    await api(`${API}/${muestra.id}`, { method: 'DELETE' });
    if (formulario.id.value === muestra.id) reiniciarFormulario();
    await cargarMuestras();
  } catch (error) {
    mensajeLista.className = 'mensaje error';
    mensajeLista.textContent = `No se pudo eliminar: ${error.message}`;
  }
}

/** Ejecuta la consulta escrita en el panel de GraphQL y muestra la respuesta. */
async function ejecutarGraphql(evento) {
  evento.preventDefault();
  const salida = $('#resultado-graphql');
  try {
    const respuesta = await fetch('/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: evento.target.consulta.value }),
    });
    salida.textContent = JSON.stringify(await respuesta.json(), null, 2);
    await cargarMuestras();
  } catch (error) {
    salida.textContent = `Error: ${error.message}`;
  }
}

let temporizadorBusqueda;
filtros.addEventListener('input', () => {
  clearTimeout(temporizadorBusqueda);
  temporizadorBusqueda = setTimeout(cargarMuestras, 250);
});
filtros.addEventListener('reset', () => setTimeout(cargarMuestras));
filtros.addEventListener('submit', (evento) => evento.preventDefault());
formulario.addEventListener('submit', guardar);
$('#boton-cancelar').addEventListener('click', reiniciarFormulario);
$('#graphql').addEventListener('submit', ejecutarGraphql);

try {
  await cargarOpciones();
  reiniciarFormulario();
  await cargarMuestras();
} catch (error) {
  mensajeLista.className = 'mensaje error';
  mensajeLista.textContent = `No se pudo conectar con la API: ${error.message}`;
}
