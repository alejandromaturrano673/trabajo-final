const { pool } = require("../config/database");
const { texto, responderError } = require("./utils");

const query = {
  listar: "SELECT * FROM propuestas ORDER BY id_propuesta",
  listarPorCandidato:
    "SELECT * FROM propuestas WHERE id_candidato = ? ORDER BY id_propuesta",
  obtener: "SELECT * FROM propuestas WHERE id_propuesta = ?",
  crear:
    "INSERT INTO propuestas (id_candidato,codigo_propuesta,titulo,descripcion,eje_tematico,plazo_ejecucion) VALUES (?,?,?,?,?,?)",
  actualizar:
    "UPDATE propuestas SET id_candidato=?,codigo_propuesta=?,titulo=?,descripcion=?,eje_tematico=?,plazo_ejecucion=? WHERE id_propuesta=?",
  eliminar: "DELETE FROM propuestas WHERE id_propuesta = ?",
};

const leerDatos = (body = {}) => ({
  id_candidato: Number(body.id_candidato ?? body.idCandidato),
  codigo_propuesta: texto(body.codigo_propuesta ?? body.codigoPropuesta),
  titulo: texto(body.titulo),
  descripcion: texto(body.descripcion),
  eje_tematico: texto(body.eje_tematico ?? body.ejeTematico),
  plazo_ejecucion: texto(body.plazo_ejecucion ?? body.plazoEjecucion),
});

const validarCampos = (datos) => {
  const errores = [];

  if (!Number.isInteger(datos.id_candidato) || datos.id_candidato <= 0)
    errores.push("El candidato es obligatorio");
  if (datos.codigo_propuesta === "")
    errores.push("El codigo de la propuesta es obligatorio");
  if (datos.titulo === "") errores.push("El titulo es obligatorio");
  if (datos.descripcion === "") errores.push("La descripcion es obligatoria");
  if (datos.eje_tematico === "") errores.push("El eje tematico es obligatorio");
  if (datos.plazo_ejecucion === "")
    errores.push("El plazo de ejecucion es obligatorio");

  return errores;
};

const listar = async (req, res) => {
  try {
    let registros;

    if (req.query.candidato !== undefined) {
      const idCandidato = Number(req.query.candidato);
      if (!idCandidato || idCandidato <= 0) {
        return res.status(400).json({
          ok: false,
          message: "El candidato debe ser un numero positivo",
        });
      }
      [registros] = await pool.execute(query.listarPorCandidato, [
        idCandidato,
      ]);
    } else {
      [registros] = await pool.query(query.listar);
    }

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
        message: "No existe la propuesta",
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

    const [registro] = await pool.execute(query.crear, [
      datos.id_candidato,
      datos.codigo_propuesta,
      datos.titulo,
      datos.descripcion,
      datos.eje_tematico,
      datos.plazo_ejecucion,
    ]);

    return res.status(201).json({
      ok: true,
      message: "Propuesta registrada",
      id: registro.insertId,
    });
  } catch (e) {
    responderError(res, e, {
      noExiste: "No existe el candidato indicado",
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
        message: "No existe la propuesta",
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

    const [resultado] = await pool.execute(query.actualizar, [
      datos.id_candidato,
      datos.codigo_propuesta,
      datos.titulo,
      datos.descripcion,
      datos.eje_tematico,
      datos.plazo_ejecucion,
      id,
    ]);

    res.status(200).json({
      ok: true,
      message: "Propuesta actualizada",
      filasAfectadas: resultado.affectedRows,
    });
  } catch (e) {
    responderError(res, e, {
      noExiste: "No existe el candidato indicado",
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
        message: "No existe la propuesta",
      });
    }

    res.status(200).json({
      ok: true,
      message: "Propuesta eliminada",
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
