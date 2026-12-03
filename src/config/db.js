const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'lab_user',
  password: process.env.DB_PASSWORD || 'LabPass123!',
  database: process.env.DB_NAME || 'lab_product',
  port: Number(process.env.DB_PORT) || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  decimalNumbers: true,
});

/**
 * Vérifie la connectivité au pool MySQL en acquérant et libérant une connexion.
 */
pool.checkConnection = async function checkConnection() {
  const connection = await pool.getConnection();
  try {
    await connection.ping();
    return true;
  } finally {
    connection.release();
  }
};

module.exports = pool;
