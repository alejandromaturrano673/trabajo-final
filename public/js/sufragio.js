const PROCESO_ID = 1;
const RUTA_PROCESO = `/procesos/${PROCESO_ID}`;
const RUTA_CANDIDATOS = `/candidatos?proceso=${PROCESO_ID}`;
const RUTA_HABILITACION = "/sufragio/habilitacion";
const RUTA_SUFRAGIO = "/sufragio";

const formDni = document.getElementById("formDni");
const mensajeDni = document.getElementById("mensajeDni");
const pasoDos = document.getElementById("pasoDos");
const opcionesCandidato = document.getElementById("opcionesCandidato");
const formVoto = document.getElementById("formVoto");
const mensajeVoto = document.getElementById("mensajeVoto");
const subtituloProceso = document.getElementById("subtituloProceso");

let dniValidado = "";

function mostrarMensaje(elemento, texto, tipo) {
  elemento.textContent = texto;
  elemento.className = "mensaje mensaje--" + tipo;
}

function dibujarBoleta(candidatos) {
  if (!candidatos || candidatos.length === 0) {
    opcionesCandidato.innerHTML = `
      <p class="nota">No hay candidatos registrados para este proceso.</p>`;
    return;
  }

  opcionesCandidato.innerHTML = candidatos
    .map((candidato) => {
      const id = candidato.id_candidato || candidato.id;
      return `
      <label class="opcion">
        <input
          type="radio"
          name="candidato"
          value="${id}"
          data-nombre="${candidato.nombre}"
        />
        <span>
          <strong>${candidato.nombre}</strong>
          <span class="opcion__slogan">${candidato.slogan}</span>
        </span>
      </label>`;
    })
    .join("");
}

function dibujarSubtitulo(proceso) {
  subtituloProceso.textContent =
    `${proceso.nombre_proceso}. Disponible del ${formatearFecha(proceso.fecha_inicio)} ` +
    `al ${formatearFecha(proceso.fecha_fin)} (${proceso.sede}).`;
}

async function cargarProceso() {
  try {
    const proceso = await obtenerJSON(RUTA_PROCESO);
    dibujarSubtitulo(proceso);
  } catch (e) {
    subtituloProceso.textContent =
      "No se pudo cargar el proceso: " + e.message;
  }

  try {
    const candidatos = await obtenerJSON(RUTA_CANDIDATOS);
    dibujarBoleta(candidatos);
  } catch (e) {
    opcionesCandidato.innerHTML = `
      <p class="nota">No se pudieron cargar los candidatos: ${e.message}</p>`;
  }
}

async function consultarHabilitacion(dni) {
  try {
    return await obtenerJSON(
      `${RUTA_HABILITACION}?dni=${encodeURIComponent(dni)}&proceso=${PROCESO_ID}`,
    );
  } catch (e) {
    return {
      habilitado: false,
      motivo: "No se pudo validar el DNI: " + e.message,
    };
  }
}

async function registrarVoto(dni, candidatoId) {
  try {
    const resultado = await enviarJSON(RUTA_SUFRAGIO, {
      dni,
      candidatoId,
      proceso: PROCESO_ID,
    });

    return {
      ok: resultado.ok !== false,
      mensaje:
        resultado.message ||
        (resultado.ok === false
          ? "No se pudo registrar el voto."
          : "Voto registrado correctamente."),
      comprobante: resultado.comprobante || "",
    };
  } catch (e) {
    return {
      ok: false,
      mensaje: "No se pudo conectar con el API: " + e.message,
    };
  }
}

formDni.addEventListener("submit", async function (e) {
  e.preventDefault();

  const dni = formDni.elements.dni.value.trim();

  if (!/^\d{8}$/.test(dni)) {
    mostrarMensaje(mensajeDni, "Ingrese un DNI válido de 8 dígitos.", "error");
    pasoDos.classList.add("oculto");
    dniValidado = "";
    return;
  }

  const resultado = await consultarHabilitacion(dni);

  if (!resultado.habilitado) {
    mostrarMensaje(
      mensajeDni,
      resultado.motivo || "No está habilitado para sufragar.",
      "error",
    );
    pasoDos.classList.add("oculto");
    dniValidado = "";
    return;
  }

  dniValidado = dni;

  mostrarMensaje(
    mensajeDni,
    `DNI validado: ${resultado.trabajador.apellidos}, ${resultado.trabajador.nombres}. Ya puede sufragar.`,
    "exito",
  );

  pasoDos.classList.remove("oculto");
  mensajeVoto.className = "mensaje oculto";
});

formVoto.addEventListener("submit", async function (e) {
  e.preventDefault();

  const seleccion = formVoto.querySelector('input[name="candidato"]:checked');

  if (!seleccion) {
    mostrarMensaje(
      mensajeVoto,
      "Seleccione un candidato antes de continuar.",
      "error",
    );
    return;
  }

  const nombre = seleccion.dataset.nombre;

  if (!confirm(`¿Está seguro de emitir su voto por ${nombre}?`)) {
    return;
  }

  const resultado = await registrarVoto(dniValidado, Number(seleccion.value));

  if (!resultado.ok) {
    mostrarMensaje(mensajeVoto, resultado.mensaje, "error");
    return;
  }

  const comprobante = resultado.comprobante
    ? ` Comprobante: ${resultado.comprobante}.`
    : "";

  mostrarMensaje(mensajeVoto, `${resultado.mensaje}.${comprobante}`, "exito");

  formVoto.reset();
  formDni.reset();
  pasoDos.classList.add("oculto");
  dniValidado = "";
});

cargarProceso();
