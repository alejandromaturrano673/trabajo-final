const { pool } = require("../config/database");
const { texto, responderError } = require("./utils");

const consultaBase = `
  SELECT c.id_candidato, c.id_proceso, c.id_persona, c.numero_lista,
         c.lista_postulacion, c.lema_campana, c.fecha_inscripcion,
         p.dni, p.apellidos, p.nombres,
         CONCAT(p.apellidos, ', ', p.nombres) AS nombre,
         c.lema_campana AS slogan
  FROM candidatos c
  INNER JOIN personas p ON p.id = c.id_persona
`;

const query = {
  listar: `${consultaBase} ORDER BY c.id_candidato`,
  obtener: `${consultaBase} WHERE c.id_candidato = ?`,
  buscar: "SELECT * FROM candidatos WHERE id_candidato = ?",
  crear:
    "INSERT INTO candidatos (id_proceso,id_persona,numero_lista,lista_postulacion,lema_campana,fecha_inscripcion) VALUES (?,?,?,?,?,?)",
  actualizar:
    "UPDATE candidatos SET id_proceso=?,id_persona=?,numero_lista=?,lista_postulacion=?,lema_campana=?,fecha_inscripcion=? WHERE id_candidato=?",
  eliminar: "DELETE FROM candidatos WHERE id_candidato = ?",
};

const esEnteroPositivo = (valor) => Number.isInteger(valor) && valor > 0;

const FECHA_HORA = /^\d{4}-\d{2}-\d{2}([ T]\d{2}:\d{2}(:\d{2})?)?$/;

const leerDatos = (body = {}) => ({
  id_proceso: Number(body.id_proceso ?? body.idProceso),
  id_persona: Number(body.id_persona ?? body.idPersona),
  numero_lista: Number(body.numero_lista ?? body.numeroLista),
  lista_postulacion: texto(body.lista_postulacion ?? body.listaPostulacion),
  lema_campana: texto(body.lema_campana ?? body.lemaCampana ?? body.slogan),
  fecha_inscripcion: texto(body.fecha_inscripcion ?? body.fechaInscripcion),
});

const validarCampos = (datos) => {
  const errores = [];

  if (!esEnteroPositivo(datos.id_proceso))
    errores.push("El proceso es obligatorio");
  if (!esEnteroPositivo(datos.id_persona))
    errores.push("La persona es obligatoria");
  if (!esEnteroPositivo(datos.numero_lista))
    errores.push("El numero de lista debe ser un entero positivo");
  if (datos.lista_postulacion === "")
    errores.push("La lista de postulacion es obligatoria");
  if (datos.lema_campana === "")
    errores.push("El lema de campana es obligatorio");
  if (datos.fecha_inscripcion !== "" && !FECHA_HORA.test(datos.fecha_inscripcion))
    errores.push("La fecha de inscripcion no es valida");

  return errores;
};

const verificarRelaciones = async (idProceso, idPersona) => {
  const [proceso] = await pool.execute(
    "SELECT id_proceso FROM procesos WHERE id_proceso = ?",
    [idProceso],
  );
  if (proceso.length === 0) return "No existe el proceso";

  const [persona] = await pool.execute("SELECT id FROM personas WHERE id = ?", [
    idPersona,
  ]);
  if (persona.length === 0) return "No existe la persona";

  return null;
};

const contarCandidatos = async (idProceso, excluirId = 0) => {
  const [filas] = await pool.execute(
    "SELECT COUNT(*) AS total FROM candidatos WHERE id_proceso = ? AND id_candidato <> ?",
    [idProceso, excluirId],
  );
  return filas[0].total;
};

const adjuntarPropuestas = async (registros) => {
  if (registros.length === 0) return registros;

  const ids = registros.map((registro) => registro.id_candidato);
  const [propuestas] = await pool.query(
    "SELECT * FROM propuestas WHERE id_candidato IN (?) ORDER BY id_propuesta",
    [ids],
  );

  const porCandidato = new Map();
  propuestas.forEach((propuesta) => {
    if (!porCandidato.has(propuesta.id_candidato)) {
      porCandidato.set(propuesta.id_candidato, []);
    }
    porCandidato.get(propuesta.id_candidato).push(propuesta);
  });

  registros.forEach((registro) => {
    registro.propuestas = porCandidato.get(registro.id_candidato) || [];
  });

  return registros;
};

const listar = async (req, res) => {
  try {
    let sql = consultaBase;
    const parametros = [];

    if (req.query.proceso !== undefined) {
      const idProceso = Number(req.query.proceso);
      if (!idProceso || idProceso <= 0) {
        return res.status(400).json({
          ok: false,
          message: "El proceso debe ser un numero positivo",
        });
      }
      sql += " WHERE c.id_proceso = ?";
      parametros.push(idProceso);
    }

    sql += " ORDER BY c.id_candidato";

    const [registros] = parametros.length
      ? await pool.execute(sql, parametros)
      : await pool.query(sql);

    await adjuntarPropuestas(registros);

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
        message: "No existe el candidato",
      });
    }

    await adjuntarPropuestas(registro);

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

    const problema = await verificarRelaciones(
      datos.id_proceso,
      datos.id_persona,
    );
    if (problema) {
      return res.status(404).json({ ok: false, message: problema });
    }

    const total = await contarCandidatos(datos.id_proceso);
    if (total >= 5) {
      return res.status(400).json({
        ok: false,
        message: "Un proceso permite como maximo 5 candidatos",
      });
    }

    const [registro] = await pool.execute(query.crear, [
      datos.id_proceso,
      datos.id_persona,
      datos.numero_lista,
      datos.lista_postulacion,
      datos.lema_campana,
      datos.fecha_inscripcion || new Date(),
    ]);

    return res.status(201).json({
      ok: true,
      message: "Candidato registrado",
      id: registro.insertId,
    });
  } catch (e) {
    responderError(res, e, {
      duplicado: "La persona ya esta inscrita en ese proceso",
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

    const [existe] = await pool.execute(query.buscar, [id]);
    if (existe.length === 0) {
      return res.status(404).json({
        ok: false,
        message: "No existe el candidato",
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

    const problema = await verificarRelaciones(
      datos.id_proceso,
      datos.id_persona,
    );
    if (problema) {
      return res.status(404).json({ ok: false, message: problema });
    }

    if (datos.id_proceso !== existe[0].id_proceso) {
      const total = await contarCandidatos(datos.id_proceso, id);
      if (total >= 5) {
        return res.status(400).json({
          ok: false,
          message: "Un proceso permite como maximo 5 candidatos",
        });
      }
    }

    const [resultado] = await pool.execute(query.actualizar, [
      datos.id_proceso,
      datos.id_persona,
      datos.numero_lista,
      datos.lista_postulacion,
      datos.lema_campana,
      datos.fecha_inscripcion || existe[0].fecha_inscripcion,
      id,
    ]);

    res.status(200).json({
      ok: true,
      message: "Candidato actualizado",
      filasAfectadas: resultado.affectedRows,
    });
  } catch (e) {
    responderError(res, e, {
      duplicado: "La persona ya esta inscrita en ese proceso",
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
        message: "No existe el candidato",
      });
    }

    res.status(200).json({
      ok: true,
      message: "Candidato eliminado",
    });
  } catch (e) {
    responderError(res, e, {
      referenciado:
        "No se puede eliminar: el candidato tiene propuestas o votos asociados",
    });
  }
};

module.exports = {
  listar,
  obtener,
  crear,
  actualizar,
  eliminar,
};
