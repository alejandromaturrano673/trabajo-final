const { pool } = require("../config/database");
const { errorResponse } = require("./utils");

const texto = (valor) =>
  valor === undefined || valor === null ? "" : String(valor).trim();

const normalizarGenero = (valor) => {
  const genero = texto(valor).toUpperCase();
  if (genero === "M" || genero === "MASCULINO") return "M";
  if (genero === "F" || genero === "FEMENINO") return "F";
  return "";
};

const normalizarContrato = (valor) => {
  const contrato = texto(valor).toUpperCase();
  if (contrato === "DIRECTO") return "DIRECTO";
  if (contrato === "TERCERO") return "TERCERO";
  return "";
};

const leerDatos = (body = {}) => ({
  dni: texto(body.dni),
  apellidos: texto(body.apellidos),
  nombres: texto(body.nombres),
  genero: normalizarGenero(body.genero),
  fechanacimiento: texto(body.fechanacimiento ?? body.fechaNacimiento),
  tipocontrato: normalizarContrato(body.tipocontrato ?? body.tipoContrato),
  telefono: texto(body.telefono),
  direccion: texto(body.direccion),
  area_trabajo: texto(body.area_trabajo ?? body.areaTrabajo),
  cargo: texto(body.cargo),
  fecha_ingreso: texto(body.fecha_ingreso ?? body.fechaIngreso),
  correo_corporativo: texto(
    body.correo_corporativo ?? body.correoCorporativo,
  ),
});

const validarCampos = (datos) => {
  const errores = [];

  if (!/^\d{8}$/.test(datos.dni))
    errores.push("El DNI debe tener 8 digitos");
  if (datos.apellidos === "") errores.push("Los apellidos son obligatorios");
  if (datos.nombres === "") errores.push("Los nombres son obligatorios");
  if (datos.genero === "")
    errores.push("El genero debe ser M/F o Masculino/Femenino");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(datos.fechanacimiento))
    errores.push("La fecha de nacimiento es obligatoria (AAAA-MM-DD)");
  if (datos.tipocontrato === "")
    errores.push("El tipo de contrato debe ser DIRECTO o TERCERO");
  if (
    datos.fecha_ingreso !== "" &&
    !/^\d{4}-\d{2}-\d{2}$/.test(datos.fecha_ingreso)
  )
    errores.push("La fecha de ingreso debe tener el formato AAAA-MM-DD");

  return errores;
};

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

const query = {
  listar: "SELECT * FROM personas ORDER BY id",
  obtener: "SELECT * FROM personas WHERE id = ?",
  crear:
    "INSERT INTO personas (dni,apellidos,nombres,genero,fechanacimiento,tipocontrato,telefono,direccion,area_trabajo,cargo,fecha_ingreso,correo_corporativo) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)",
  actualizar:
    "UPDATE personas SET dni=?,apellidos=?,nombres=?,genero=?,fechanacimiento=?,tipocontrato=?,telefono=?,direccion=?,area_trabajo=?,cargo=?,fecha_ingreso=?,correo_corporativo=? WHERE id=?",
  eliminar: "DELETE FROM personas WHERE id = ?",
};

const responderError = (res, e) => {
  if (e.code === "ER_DUP_ENTRY") {
    return res.status(409).json({
      ok: false,
      message: "El DNI o el correo corporativo ya estan registrados",
    });
  }

  if (e.code === "ER_ROW_IS_REFERENCED_2") {
    return res.status(409).json({
      ok: false,
      message:
        "No se puede eliminar: la persona tiene candidaturas o votos asociados",
    });
  }

  return errorResponse(res, e);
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
        message: "No existe la persona",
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
      datos.dni,
      datos.apellidos,
      datos.nombres,
      datos.genero,
      datos.fechanacimiento,
      datos.tipocontrato,
      datos.telefono,
      datos.direccion,
      datos.area_trabajo,
      datos.cargo,
      datos.fecha_ingreso || fechaHoy(),
      datos.correo_corporativo || null,
    ]);

    return res.status(201).json({
      ok: true,
      message: "Persona registrada",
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
        message: "No existe la persona",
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

    const actual = existe[0];
    const [resultado] = await pool.execute(query.actualizar, [
      datos.dni,
      datos.apellidos,
      datos.nombres,
      datos.genero,
      datos.fechanacimiento,
      datos.tipocontrato,
      datos.telefono || actual.telefono,
      datos.direccion || actual.direccion,
      datos.area_trabajo || actual.area_trabajo,
      datos.cargo || actual.cargo,
      datos.fecha_ingreso || fechaBD(actual.fecha_ingreso),
      datos.correo_corporativo || actual.correo_corporativo,
      id,
    ]);

    res.status(200).json({
      ok: true,
      message: "Persona actualizada",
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
        message: "No existe la persona",
      });
    }

    res.status(200).json({
      ok: true,
      message: "Persona eliminada",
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
