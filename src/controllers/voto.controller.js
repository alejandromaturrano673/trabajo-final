const { pool } = require("../config/database");
const { texto, responderError } = require("./utils");

const CANALES = ["WEB", "APP_MOVIL", "CABINA_SEDE"];

const FECHA_HORA = /^\d{4}-\d{2}-\d{2}([ T]\d{2}:\d{2}(:\d{2})?)?$/;

const leerDatos = (body = {}) => {
  const canal = texto(body.canal_voto ?? body.canalVoto).toUpperCase();
  return {
    id_proceso: Number(body.id_proceso ?? body.idProceso),
    estado_proceso: "ACTIVO",
    id_persona: Number(body.id_persona ?? body.idPersona),
    id_candidato: Number(body.id_candidato ?? body.idCandidato),
    fecha_voto: texto(body.fecha_voto ?? body.fechaVoto),
    canal_voto: canal === "" ? "WEB" : canal,
  };
};

const validarCampos = (datos) => {
  const errores = [];

  if (!Number.isInteger(datos.id_proceso) || datos.id_proceso <= 0)
    errores.push("El proceso es obligatorio");
  if (!Number.isInteger(datos.id_persona) || datos.id_persona <= 0)
    errores.push("La persona es obligatoria");
  if (!Number.isInteger(datos.id_candidato) || datos.id_candidato <= 0)
    errores.push("El candidato es obligatorio");
  if (!CANALES.includes(datos.canal_voto))
    errores.push("El canal debe ser WEB, APP_MOVIL o CABINA_SEDE");
  if (datos.fecha_voto !== "" && !FECHA_HORA.test(datos.fecha_voto))
    errores.push("La fecha del voto no es valida");

  return errores;
};

const verificarVoto = async (datos) => {
  const [proceso] = await pool.execute(
    "SELECT estado FROM procesos WHERE id_proceso = ?",
    [datos.id_proceso],
  );
  if (proceso.length === 0) return "No existe el proceso";
  if (proceso[0].estado !== "ACTIVO")
    return "El proceso esta INHABILITADO, no se puede votar";

  const [persona] = await pool.execute("SELECT id FROM personas WHERE id = ?", [
    datos.id_persona,
  ]);
  if (persona.length === 0) return "No existe la persona";

  const [candidato] = await pool.execute(
    "SELECT id_candidato FROM candidatos WHERE id_candidato = ? AND id_proceso = ?",
    [datos.id_candidato, datos.id_proceso],
  );
  if (candidato.length === 0)
    return "El candidato no pertenece al proceso indicado";

  return null;
};

const query = {
  listar: "SELECT * FROM votos ORDER BY id_voto",
  obtener: "SELECT * FROM votos WHERE id_voto = ?",
  crear:
    "INSERT INTO votos (id_proceso,estado_proceso,id_persona,id_candidato,fecha_voto,canal_voto) VALUES (?,?,?,?,?,?)",
  actualizar:
    "UPDATE votos SET id_proceso=?,estado_proceso=?,id_persona=?,id_candidato=?,fecha_voto=?,canal_voto=? WHERE id_voto=?",
  eliminar: "DELETE FROM votos WHERE id_voto = ?",
};

const listar = async (req, res) => {
  try {
    const condiciones = [];
    const parametros = [];

    if (req.query.proceso !== undefined) {
      const idProceso = Number(req.query.proceso);
      if (!idProceso || idProceso <= 0) {
        return res.status(400).json({
          ok: false,
          message: "El proceso debe ser un numero positivo",
        });
      }
      condiciones.push("id_proceso = ?");
      parametros.push(idProceso);
    }

    if (req.query.persona !== undefined) {
      const idPersona = Number(req.query.persona);
      if (!idPersona || idPersona <= 0) {
        return res.status(400).json({
          ok: false,
          message: "La persona debe ser un numero positivo",
        });
      }
      condiciones.push("id_persona = ?");
      parametros.push(idPersona);
    }

    let sql = query.listar;
    if (condiciones.length > 0) {
      sql = `SELECT * FROM votos WHERE ${condiciones.join(" AND ")} ORDER BY id_voto`;
    }

    const [registros] = parametros.length
      ? await pool.execute(sql, parametros)
      : await pool.query(sql);

    res.status(200).json({
      ok: true,
      total: registros.length,
      data: registros,
    });
  } catch (e) {
    responderError(res, e);
  }
};

const obtener = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!id || id <= 0) {
      return res.status(400).json({
        ok: false,
        message: "El ID debe ser un numero positivo",
      });
    }

    const [registro] = await pool.execute(query.obtener, [id]);
    if (registro.length === 0) {
      return res.status(404).json({
        ok: false,
        message: "No existe el voto",
      });
    }

    return res.status(200).json({
      ok: true,
      data: registro[0],
    });
  } catch (e) {
    responderError(res, e);
  }
};

const crear = async (req, res) => {
  try {
    const datos = leerDatos(req.body);
    const errores = validarCampos(datos);
    if (errores.length > 0) {
      return res.status(400).json({
        ok: false,
        message: "Verifique los datos solicitados",
        errores,
      });
    }

    const problema = await verificarVoto(datos);
    if (problema) {
      return res.status(400).json({ ok: false, message: problema });
    }

    const [registro] = await pool.execute(query.crear, [
      datos.id_proceso,
      datos.estado_proceso,
      datos.id_persona,
      datos.id_candidato,
      datos.fecha_voto || new Date(),
      datos.canal_voto,
    ]);

    return res.status(201).json({
      ok: true,
      message: "Voto registrado",
      id: registro.insertId,
    });
  } catch (e) {
    responderError(res, e, {
      duplicado: "La persona ya voto en este proceso",
      check: "Solo se puede votar en un proceso ACTIVO",
    });
  }
};

const actualizar = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!id || id <= 0) {
      return res.status(400).json({
        ok: false,
        message: "El ID debe ser un numero positivo",
      });
    }

    const [existe] = await pool.execute(query.obtener, [id]);
    if (existe.length === 0) {
      return res.status(404).json({
        ok: false,
        message: "No existe el voto",
      });
    }

    const datos = leerDatos(req.body);
    const errores = validarCampos(datos);
    if (errores.length > 0) {
      return res.status(400).json({
        ok: false,
        message: "Verifique los datos solicitados",
        errores,
      });
    }

    const problema = await verificarVoto(datos);
    if (problema) {
      return res.status(400).json({ ok: false, message: problema });
    }

    const [resultado] = await pool.execute(query.actualizar, [
      datos.id_proceso,
      datos.estado_proceso,
      datos.id_persona,
      datos.id_candidato,
      datos.fecha_voto || existe[0].fecha_voto,
      datos.canal_voto,
      id,
    ]);

    res.status(200).json({
      ok: true,
      message: "Voto actualizado",
      filasAfectadas: resultado.affectedRows,
    });
  } catch (e) {
    responderError(res, e, {
      duplicado: "La persona ya voto en este proceso",
      check: "Solo se puede votar en un proceso ACTIVO",
    });
  }
};

const eliminar = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!id || id <= 0) {
      return res.status(400).json({
        ok: false,
        message: "El ID debe ser un numero positivo",
      });
    }

    const [resultado] = await pool.execute(query.eliminar, [id]);
    if (resultado.affectedRows === 0) {
      return res.status(404).json({
        ok: false,
        message: "No existe el voto",
      });
    }

    res.status(200).json({
      ok: true,
      message: "Voto eliminado",
    });
  } catch (e) {
    responderError(res, e);
  }
};

module.exports = {
  listar,
  obtener,
  crear,
  actualizar,
  eliminar,
};
