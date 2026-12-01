const { pool } = require("../config/database");
const { texto, responderError } = require("./utils");

const ESTADOS = ["ACTIVO", "INHABILITADO"];

const leerDatos = (body = {}) => {
  const estado = texto(body.estado).toUpperCase();
  return {
    nombre_proceso: texto(body.nombre_proceso ?? body.nombre),
    descripcion: texto(body.descripcion ?? body.objetivo),
    sede: texto(body.sede),
    fecha_inicio: texto(body.fecha_inicio ?? body.fechaInicio),
    fecha_fin: texto(body.fecha_fin ?? body.fechaFin),
    estado: estado === "" ? "ACTIVO" : estado,
  };
};

const validarCampos = (datos) => {
  const errores = [];

  if (datos.nombre_proceso === "")
    errores.push("El nombre del proceso es obligatorio");
  if (datos.descripcion === "") errores.push("La descripcion es obligatoria");
  if (datos.sede === "") errores.push("La sede es obligatoria");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(datos.fecha_inicio))
    errores.push("La fecha de inicio es obligatoria (AAAA-MM-DD)");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(datos.fecha_fin))
    errores.push("La fecha de fin es obligatoria (AAAA-MM-DD)");
  if (!ESTADOS.includes(datos.estado))
    errores.push("El estado debe ser ACTIVO o INHABILITADO");
  if (
    datos.fecha_inicio &&
    datos.fecha_fin &&
    datos.fecha_inicio > datos.fecha_fin
  )
    errores.push("La fecha de inicio no puede ser mayor que la fecha de fin");

  return errores;
};

const query = {
  listar: "SELECT * FROM procesos ORDER BY id_proceso",
  obtener: "SELECT * FROM procesos WHERE id_proceso = ?",
  crear:
    "INSERT INTO procesos (nombre_proceso,descripcion,sede,fecha_inicio,fecha_fin,estado) VALUES (?,?,?,?,?,?)",
  actualizar:
    "UPDATE procesos SET nombre_proceso=?,descripcion=?,sede=?,fecha_inicio=?,fecha_fin=?,estado=? WHERE id_proceso=?",
  eliminar: "DELETE FROM procesos WHERE id_proceso = ?",
};

const listar = async (req, res) => {
  try {
    const [registros] = await pool.query(query.listar);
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
        message: "No existe el proceso",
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
      datos.nombre_proceso,
      datos.descripcion,
      datos.sede,
      datos.fecha_inicio,
      datos.fecha_fin,
      datos.estado,
    ]);

    return res.status(201).json({
      ok: true,
      message: "Proceso registrado",
      id: registro.insertId,
    });
  } catch (e) {
    responderError(res, e);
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
        message: "No existe el proceso",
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
      datos.nombre_proceso,
      datos.descripcion,
      datos.sede,
      datos.fecha_inicio,
      datos.fecha_fin,
      datos.estado,
      id,
    ]);

    res.status(200).json({
      ok: true,
      message: "Proceso actualizado",
      filasAfectadas: resultado.affectedRows,
    });
  } catch (e) {
    responderError(res, e);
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
        message: "No existe el proceso",
      });
    }

    res.status(200).json({
      ok: true,
      message: "Proceso eliminado",
    });
  } catch (e) {
    responderError(res, e, {
      referenciado:
        "No se puede eliminar: el proceso tiene candidatos o votos asociados",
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
