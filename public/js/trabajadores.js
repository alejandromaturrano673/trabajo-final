const RUTA_TRABAJADORES = "/personas";

const formTrabajador = document.getElementById("formTrabajador");
const tablaTrabajadores = document.getElementById("tablaTrabajadores");
const mensajeTrabajador = document.getElementById("mensajeTrabajador");
const notaTrabajadores = document.getElementById("notaTrabajadores");

let trabajadores = [];

function mostrarMensaje(texto, tipo) {
  mensajeTrabajador.textContent = texto;
  mensajeTrabajador.className = "mensaje mensaje--" + tipo;
}

function textoGenero(genero) {
  return { M: "Masculino", F: "Femenino" }[genero] || genero || "";
}

function textoContrato(contrato) {
  return { DIRECTO: "Directo", TERCERO: "Tercero" }[contrato] || contrato || "";
}

function dibujarTabla(lista) {
  trabajadores = lista;

  if (lista.length === 0) {
    tablaTrabajadores.innerHTML = `
      <tr><td class="tabla__vacia" colspan="6">No hay trabajadores registrados.</td></tr>`;
  } else {
    tablaTrabajadores.innerHTML = lista
      .map(
        (trabajador) => `
        <tr>
          <td>${trabajador.dni}</td>
          <td>${trabajador.apellidos}</td>
          <td>${trabajador.nombres}</td>
          <td>${textoGenero(trabajador.genero)}</td>
          <td>${formatearFecha(trabajador.fechanacimiento)}</td>
          <td>${textoContrato(trabajador.tipocontrato)}</td>
        </tr>`,
      )
      .join("");
  }

  notaTrabajadores.textContent = `Total de trabajadores: ${lista.length}`;
}

function dibujarError(mensaje) {
  trabajadores = [];
  tablaTrabajadores.innerHTML = `
    <tr><td class="tabla__vacia" colspan="6">${mensaje}</td></tr>`;
  notaTrabajadores.textContent = "";
}

async function cargarTrabajadores() {
  try {
    const lista = await obtenerJSON(RUTA_TRABAJADORES);
    dibujarTabla(lista);
  } catch (e) {
    dibujarError("No se pudieron cargar los trabajadores desde el API.");
    mostrarMensaje("Error al consultar el API: " + e.message, "error");
  }
}

async function guardarTrabajador(trabajador) {
  if (trabajadores.some((t) => t.dni === trabajador.dni)) {
    mostrarMensaje("El DNI ya está registrado.", "error");
    return;
  }

  try {
    const resultado = await enviarJSON(RUTA_TRABAJADORES, trabajador);

    if (!resultado.ok) {
      mostrarMensaje(
        resultado.message || "No se pudo registrar el trabajador.",
        "error",
      );
      return;
    }

    mostrarMensaje(
      resultado.message || "Trabajador registrado correctamente.",
      "exito",
    );
    formTrabajador.reset();
    cargarTrabajadores();
  } catch (e) {
    mostrarMensaje("Error al conectar con el API: " + e.message, "error");
  }
}

formTrabajador.addEventListener("submit", function (e) {
  e.preventDefault();

  const trabajador = {
    dni: formTrabajador.elements.dni.value.trim(),
    apellidos: formTrabajador.elements.apellidos.value.trim(),
    nombres: formTrabajador.elements.nombres.value.trim(),
    genero: formTrabajador.elements.genero.value,
    fechaNacimiento: formTrabajador.elements.fechaNacimiento.value,
    tipoContrato: formTrabajador.elements.tipoContrato.value,
  };

  if (!/^\d{8}$/.test(trabajador.dni)) {
    mostrarMensaje("El DNI debe tener 8 dígitos.", "error");
    return;
  }

  guardarTrabajador(trabajador);
});

cargarTrabajadores();
