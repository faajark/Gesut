import { pool } from '../db/pool.js'

/** Catat tindakan admin. Kegagalan mencatat tidak boleh menggagalkan tindakan utama. */
export async function audit(req, action, targetType = null, targetId = null, detail = null, actor = req.user) {
  try {
    await pool.query(
      `INSERT INTO audit_logs (user_id, username, action, target_type, target_id, detail, ip)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        actor?.id ?? null,
        actor?.username ?? null,
        action,
        targetType,
        targetId,
        detail ? JSON.stringify(detail).slice(0, 2000) : null,
        (req.ip ?? '').slice(0, 45) || null,
      ],
    )
  } catch (err) {
    console.error('Gagal mencatat audit:', err.message)
  }
}

