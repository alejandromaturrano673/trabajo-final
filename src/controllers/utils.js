const errorResponse = (res, e) => {
  console.error(e);
  return res.status(500).json({
    ok: false,
    message: "Error interno en el servidor",
  });
};

const texto = (valor) =>
  valor === undefined || valor === null ? "" : String(valor).trim();

const fechaHoy = () => {
  const fecha = new Date();
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  return `${fecha.getFullYear()}-${mes}-${dia}`;
};

const fechaBD = (valor) => {
  if (!valor) return "";
  if (typeof valor === "string") return valor.slice(0, 10);
  const mes = String(valor.getMonth() + 1).padStart(2, "0");
  const dia = String(valor.getDate()).padStart(2, "0");
  return `${valor.getFullYear()}-${mes}-${dia}`;
};

const responderError = (res, e, mensajes = {}) => {
  if (e.code === "ER_DUP_ENTRY") {
    return res.status(409).json({
      ok: false,
      message: mensajes.duplicado || "Ya existe un registro con esos datos",
    });
  }

  if (e.code === "ER_ROW_IS_REFERENCED_2") {
    return res.status(409).json({
      ok: false,
      message:
        mensajes.referenciado ||
        "No se puede eliminar o modificar: tiene registros asociados",
    });
  }

  if (e.code === "ER_NO_REFERENCED_ROW_2") {
    return res.status(409).json({
      ok: false,
      message: mensajes.noExiste || "El registro relacionado no existe",
    });
  }

  if (e.code === "ER_CHECK_CONSTRAINT_VIOLATED") {
    return res.status(400).json({
      ok: false,
      message: mensajes.check || "Los datos no cumplen una regla de la BD",
    });
  }

  return errorResponse(res, e);
};

module.exports = {
  errorResponse,
  texto,
  fechaHoy,
  fechaBD,
  responderError,
};
