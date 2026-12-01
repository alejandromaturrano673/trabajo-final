const PROCESO_ID = 1;
const RUTA_PROCESO = `/procesos/${PROCESO_ID}`;
const RUTA_RESULTADOS = `/resultados?proceso=${PROCESO_ID}`;

const subtituloProceso = document.getElementById("subtituloProceso");
const infoProceso = document.getElementById("infoProceso");
const tablaResultados = document.getElementById("tablaResultados");
const totalVotos = document.getElementById("totalVotos");

function dibujarResultados(proceso, resultados) {
  subtituloProceso.textContent = proceso.nombre_proceso;

  infoProceso.innerHTML = `
    <div class="info__dato">
      <span>Sede</span> <strong>${proceso.sede}</strong>
    </div>
    <div class="info__dato">
      <span>Inicio</span> <strong>${formatearFecha(proceso.fecha_inicio)}</strong>
    </div>
    <div class="info__dato">
      <span>Fin</span> <strong>${formatearFecha(proceso.fecha_fin)}</strong>
    </div>
    <div class="info__dato">
      <span>Estado</span> <strong>${proceso.estado}</strong>
    </div>
  `;

  if (!resultados || resultados.length === 0) {
    tablaResultados.innerHTML = `
      <tr><td class="tabla__vacia" colspan="5">Aún no hay resultados registrados.</td></tr>`;
    totalVotos.textContent = "";
    return;
  }

  const total = resultados.reduce(
    (suma, resultado) => suma + Number(resultado.votos || 0),
    0,
  );

  const ordenados = [...resultados].sort(
    (a, b) => Number(b.votos) - Number(a.votos),
  );

  tablaResultados.innerHTML = ordenados
    .map((resultado, indice) => {
      const votos = Number(resultado.votos) || 0;
      const porcentaje = total > 0 ? (votos * 100) / total : 0;
      const ganador = total > 0 && indice === 0;

      return `
        <tr>
          <td>${indice + 1}</td>
          <td>
            ${resultado.nombre}
            ${ganador ? '<span class="etiqueta etiqueta--exito">Ganador</span>' : ""}
          </td>
          <td>${resultado.slogan || ""}</td>
          <td class="tabla__numero">${votos}</td>
          <td class="tabla__numero">${porcentaje.toFixed(1)} %</td>
        </tr>`;
    })
    .join("");

  totalVotos.textContent = `Total de votos registrados: ${total}`;
}

async function cargarResultados() {
  try {
    const proceso = await obtenerJSON(RUTA_PROCESO);
    const resultados = await obtenerJSON(RUTA_RESULTADOS);
    dibujarResultados(proceso, resultados);
  } catch (e) {
    subtituloProceso.textContent = "No se pudieron cargar los resultados.";
    infoProceso.innerHTML = "";
    tablaResultados.innerHTML = `
      <tr><td class="tabla__vacia" colspan="5">Error al consultar el API: ${e.message}</td></tr>`;
    totalVotos.textContent = "";
  }
}

cargarResultados();
