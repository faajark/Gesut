import fs from 'node:fs'
import mysql from 'mysql2/promise'
import dotenv from 'dotenv'

dotenv.config()

const sslConfig = process.env.DB_SSL === 'true'
  ? {
      ...(process.env.DB_SSL_CA ? { ca: fs.readFileSync(process.env.DB_SSL_CA) } : {}),
      rejectUnauthorized: !!process.env.DB_SSL_CA
    }
  : { rejectUnauthorized: false }

export const pool = mysql.createPool({
  host: process.env.DB_HOST ?? '127.0.0.1',
  port: Number(process.env.DB_PORT ?? 3306),
  user: process.env.DB_USER ?? 'root',
  password: process.env.DB_PASSWORD ?? '',
  database: process.env.DB_NAME ?? 'plasticlove',
  waitForConnections: true,
  connectionLimit: 10,
  charset: 'utf8mb4_general_ci',
  ssl: sslConfig,
})
