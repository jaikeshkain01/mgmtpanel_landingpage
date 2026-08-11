import "server-only";
import { pool, query } from "./db";

/**
 * Company + feature inserts for self-service signups.
 * Ported from the panel backend (queries/company.js) so the row shape is
 * identical, but self-contained in this Next.js app.
 *
 * Required columns on `companyusers` (add manually if missing):
 *   ALTER TABLE companyusers ADD COLUMN email VARCHAR(255) NULL AFTER contact_number;
 *   ALTER TABLE companyusers ADD COLUMN issubscrived TINYINT(1) NOT NULL DEFAULT 0 AFTER email;
 */

/** @returns {Promise<Array>} rows (empty if no match) */
export async function findCompanyByUsername(username) {
  return query(
    `SELECT UserIndex, Username FROM companyusers WHERE Username = ?;`,
    [username]
  );
}

/** Insert the per-company feature flags (mirrors insertUserFeatures). */
async function insertUserFeatures(conn, {
  userId,
  grp_call,
  enc,
  priv_call,
  live_gps,
  geo_fence,
  chat,
}) {
  const sql = `
    INSERT INTO user_features (
      UserIndex, grp_call, enc, priv_call, live_gps, geo_fence, chat
    ) VALUES (?, ?, ?, ?, ?, ?, ?);
  `;
  await conn.query(sql, [
    userId,
    grp_call ? 1 : 0,
    enc ? 1 : 0,
    priv_call ? 1 : 0,
    live_gps ? 1 : 0,
    geo_fence ? 1 : 0,
    chat ? 1 : 0,
  ]);
}

/**
 * Create a company (companyusers row) plus its user_features row, in a single
 * transaction so a feature-insert failure never leaves an orphan company.
 *
 * @returns {Promise<number>} the new UserIndex
 */
export async function createCompany({
  username,
  password, // already hashed
  displayName,
  contact_number,
  email,
  issubscrived = 0,
  total_apps = 100,
  userRole = "Administrator",
  creatorID = 2,
  grp_call,
  enc,
  priv_call,
  live_gps,
  geo_fence,
  chat,
}) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const insertSql = `INSERT INTO companyusers
      (
        Username, Password, DisplayName, contact_number, email, issubscrived,
        UserRole, CreatorID, Total_Apps, Total_Roips, Total_Disps
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 100, 100);`;

    const [res] = await conn.query(insertSql, [
      username,
      password,
      displayName,
      contact_number || "",
      email || null,
      issubscrived ? 1 : 0,
      userRole || "Administrator",
      creatorID ? creatorID : 2,
      total_apps,
    ]);

    const userId = res.insertId;

    await insertUserFeatures(conn, {
      userId,
      grp_call,
      enc,
      priv_call,
      live_gps,
      geo_fence,
      chat,
    });

    await conn.commit();
    return userId;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}
