const { pool } = require("../config/database");
const { texto, responderError } = require("./utils");

const PROCESO_POR_DEFECTO = 1;

const obtenerProceso = async (idProceso) => {
  const [filas] = await pool.execute(
    "SELECT * FROM procesos WHERE id_proceso = ?",
    [idProceso],
  );
  return filas[0] || null;
};

const obtenerPersona = async (dni) => {
  const [filas] = await pool.execute(
    "SELECT id, dni, apellidos, nombres FROM personas WHERE dni = ?",
    [dni],
  );
  return filas[0] || null;
};

const yaVoto = async (idProceso, idPersona) => {
  const [filas] = await pool.execute(
    "SELECT id_voto FROM votos WHERE id_proceso = ? AND id_persona = ?",
    [idProceso, idPersona],
  );
  return filas.length > 0;
};

const habilitacion = async (req, res) => {
  try {
    const dni = texto(req.query.dni);
    const idProceso =
      Number(req.query.proceso) || PROCESO_POR_DEFECTO;

    if (!/^\d{8}$/.test(dni)) {
      return res.status(400).json({
        ok: false,
        message: "El DNI debe tener 8 digitos",
      });
    }

    const proceso = await obtenerProceso(idProceso);
    if (!proceso) {
      return res.status(404).json({
        ok: false,
        message: "No existe el proceso de eleccion",
      });
    }

    const persona = await obtenerPersona(dni);
    if (!persona) {
      return res.status(200).json({
        ok: true,
        data: {
          habilitado: false,
          motivo: "El DNI no figura en el padron de trabajadores.",
        },
      });
    }

    if (proceso.estado !== "ACTIVO") {
      return res.status(200).json({
        ok: true,
        data: {
          habilitado: false,
          motivo: "El proceso de eleccion esta INHABILITADO.",
        },
      });
    }

    if (await yaVoto(idProceso, persona.id)) {
      return res.status(200).json({
        ok: true,
        data: {
          habilitado: false,
          motivo: "Este DNI ya sufrago en el proceso de eleccion.",
        },
      });
    }

    return res.status(200).json({
      ok: true,
      data: {
        habilitado: true,
        trabajador: {
          dni: persona.dni,
          apellidos: persona.apellidos,
          nombres: persona.nombres,
        },
        proceso: {
          id_proceso: proceso.id_proceso,
          nombre_proceso: proceso.nombre_proceso,
        },
      },
    });
  } catch (e) {
    responderError(res, e);
  }
};

const votar = async (req, res) => {
  try {
    const dni = texto(req.body.dni);
    const idCandidato = Number(
      req.body.candidatoId ?? req.body.id_candidato ?? req.body.idCandidato,
    );
    const idProceso =
      Number(req.body.proceso ?? req.body.id_proceso) || PROCESO_POR_DEFECTO;

    if (!/^\d{8}$/.test(dni)) {
      return res.status(400).json({
        ok: false,
        message: "El DNI debe tener 8 digitos",
      });
    }

    if (!Number.isInteger(idCandidato) || idCandidato <= 0) {
      return res.status(400).json({
        ok: false,
        message: "Debe seleccionar un candidato valido",
      });
    }

    const proceso = await obtenerProceso(idProceso);
    if (!proceso) {
      return res.status(404).json({
        ok: false,
        message: "No existe el proceso de eleccion",
      });
    }

    if (proceso.estado !== "ACTIVO") {
      return res.status(400).json({
        ok: false,
        message: "El proceso de eleccion esta INHABILITADO, no se puede votar",
      });
    }

    const persona = await obtenerPersona(dni);
    if (!persona) {
      return res.status(404).json({
        ok: false,
        message: "El DNI no figura en el padron de trabajadores",
      });
    }

    if (await yaVoto(idProceso, persona.id)) {
      return res.status(409).json({
        ok: false,
        message: "Este DNI ya sufrago en el proceso de eleccion",
      });
    }

    const [candidato] = await pool.execute(
      "SELECT id_candidato FROM candidatos WHERE id_candidato = ? AND id_proceso = ?",
      [idCandidato, idProceso],
    );
    if (candidato.length === 0) {
      return res.status(400).json({
        ok: false,
        message: "El candidato no pertenece al proceso indicado",
      });
    }

    const [registro] = await pool.execute(
      "INSERT INTO votos (id_proceso,estado_proceso,id_persona,id_candidato,fecha_voto,canal_voto) VALUES (?,?,?,?,?,?)",
      [idProceso, "ACTIVO", persona.id, idCandidato, new Date(), "WEB"],
    );

    return res.status(201).json({
      ok: true,
      message: "Voto registrado correctamente",
      comprobante: `VOT-${String(registro.insertId).padStart(6, "0")}`,
      id: registro.insertId,
    });
  } catch (e) {
    responderError(res, e, {
      duplicado: "Este DNI ya sufrago en el proceso de eleccion",
      check: "Solo se puede votar en un proceso ACTIVO",
      noExiste: "El proceso, la persona o el candidato no existe",
    });
  }
};

module.exports = {
  habilitacion,
  votar,
};
