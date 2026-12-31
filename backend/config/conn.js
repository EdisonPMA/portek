require("dotenv").config();
const mysql = require("mysql2/promise");

let pool;

function getPool() {
  if (!pool) {
    pool = mysql.createPool({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT) || 3306,
      user: process.env.DB_USER,
      password: process.env.DB_PASS,
      database: process.env.DB_NAME,

      // Use SSL only for remote hosts (TiDB Cloud); skip for localhost
      ...(process.env.DB_HOST !== "localhost" && {
        ssl: {
          minVersion: "TLSv1.2",
          rejectUnauthorized: false,
        },
      }),

      waitForConnections: true,
      connectionLimit: 10,
      connectTimeout: 20000,
    });
  }
  return pool;
}

async function mysqlConnect() {
  const pool = getPool();
  const conn = await pool.getConnection();
  conn.release();
  return pool;
}

module.exports = mysqlConnect;