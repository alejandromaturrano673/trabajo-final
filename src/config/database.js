const mysql = require("mysql2/promise");
const { db } = require("./env");

const pool = mysql.createPool({
  host: db.host,
  port: db.port,
  user: db.user,
  password: db.password,
  database: db.database,
  waitForConnections: true,
  connectionLimit: db.connectionLimit,
  queueLimit: 0,
});

const probarConexion = async () => {
  const conexion = await pool.getConnection();
  await conexion.ping();
  conexion.release();
};

module.exports = { pool, probarConexion };
