const { pool } = require("../config/database");
const { responderError } = require("./utils");

const PROCESO_POR_DEFECTO = 1;

const consulta = `
  SELECT c.id_candidato, c.id_proceso, c.numero_lista,
         CONCAT(p.apellidos, ', ', p.nombres) AS nombre,
         c.lema_campana AS slogan,
         COUNT(v.id_voto) AS votos
  FROM candidatos c
  INNER JOIN personas p ON p.id = c.id_persona
  LEFT JOIN votos v ON v.id_candidato = c.id_candidato AND v.id_proceso = c.id_proceso
  WHERE c.id_proceso = ?
  GROUP BY c.id_candidato, c.id_proceso, c.numero_lista, p.apellidos, p.nombres, c.lema_campana
  ORDER BY votos DESC, c.id_candidato
`;

const consultar = async (req, res) => {
  try {
    const idProceso = Number(req.query.proceso) || PROCESO_POR_DEFECTO;

    if (!Number.isInteger(idProceso) || idProceso <= 0) {
      return res.status(400).json({
        ok: false,
        message: "El proceso debe ser un numero positivo",
      });
    }

    const [proceso] = await pool.execute(
      "SELECT id_proceso FROM procesos WHERE id_proceso = ?",
      [idProceso],
    );
    if (proceso.length === 0) {
      return res.status(404).json({
        ok: false,
        message: "No existe el proceso de eleccion",
      });
    }

    const [resultados] = await pool.execute(consulta, [idProceso]);

    res.status(200).json({
      ok: true,
      total: resultados.length,
      data: resultados.map((resultado) => ({
        ...resultado,
        votos: Number(resultado.votos),
      })),
    });
  } catch (e) {
    responderError(res, e);
  }
};

module.exports = {
  consultar,
};
