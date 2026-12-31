require("dotenv").config();
const mysql = require("mysql2/promise");

let pool;

function getPool() {
  if (!pool) {
    pool = mysql.createPool({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT) || 4000,   // TiDB Cloud default port
      user: process.env.DB_USER,
      password: process.env.DB_PASS,
      database: process.env.DB_NAME,

      ssl: {
        minVersion: "TLSv1.2",
        rejectUnauthorized: false,  // TiDB Cloud Serverless — CA bundled in Node.js
      },

      waitForConnections: true,
      connectionLimit: 10,
      connectTimeout: 20000,
    });
  }
  return pool;
}

async function mysqlConnect() {
  // Debug: log what credentials are actually being used
  console.log("DB_HOST:", process.env.DB_HOST);
  console.log("DB_PORT:", process.env.DB_PORT);
  console.log("DB_USER:", process.env.DB_USER);
  console.log("DB_NAME:", process.env.DB_NAME);
  const pool = getPool();
  const conn = await pool.getConnection();
  conn.release();
  return pool;
}

module.exports = mysqlConnect;