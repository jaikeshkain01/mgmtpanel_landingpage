import "server-only";
import mysql from "mysql2/promise";

/**
 * Standalone MySQL connection pool for the landing page's own API routes.
 * Mirrors the panel backend's init/db.js (mysql2 pool from DB_* env vars) but
 * uses the promise API for clean async/await in route handlers.
 *
 * These env vars are SERVER-ONLY (no NEXT_PUBLIC_ prefix) so credentials are
 * never shipped to the browser. Set them in .env.local.
 *
 * A single pool is cached on globalThis so Next.js's dev hot-reload doesn't
 * open a new pool on every request.
 */
const globalForDb = globalThis;

function createPool() {
  return mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    port: Number(process.env.DB_PORT) || 3306,
    timezone: "+05:30",
    waitForConnections: true,
    connectionLimit: Number(process.env.DB_POOL_LIMIT) || 10,
    queueLimit: 0,
    multipleStatements: false,
  });
}

export const pool = globalForDb.__stackpttPool ?? createPool();
if (!globalForDb.__stackpttPool) globalForDb.__stackpttPool = pool;

/**
 * Run a parameterised query and return the rows (mirrors the backend's
 * utils/queryTemplate.js contract: resolve with rows, reject on error).
 * @param {string} sql
 * @param {Array} params
 */
export async function query(sql, params = []) {
  const [rows] = await pool.query(sql, params);
  return rows;
}
