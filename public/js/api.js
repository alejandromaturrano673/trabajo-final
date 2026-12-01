const API_BASE = "/api";

async function obtenerJSON(ruta) {
  const respuesta = await fetch(API_BASE + ruta, { cache: "no-store" });
  const resultado = await respuesta.json().catch(() => null);

  if (!respuesta.ok) {
    throw new Error(
      (resultado && resultado.message) ||
        `El servidor respondió ${respuesta.status}`,
    );
  }

  if (resultado === null) {
    throw new Error("El servidor devolvió una respuesta inválida");
  }

  return resultado.data !== undefined ? resultado.data : resultado;
}

async function enviarJSON(ruta, datos, metodo = "POST") {
  const respuesta = await fetch(API_BASE + ruta, {
    method: metodo,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(datos),
    cache: "no-store",
  });

  const resultado = await respuesta.json().catch(() => null);

  if (resultado === null) {
    return {
      ok: false,
      message: `El servidor respondió ${respuesta.status}`,
    };
  }

  return resultado;
}

function formatearFecha(fecha) {
  if (!fecha) return "";
  const [anio, mes, dia] = String(fecha).slice(0, 10).split("-");
  return `${dia}/${mes}/${anio}`;
}
