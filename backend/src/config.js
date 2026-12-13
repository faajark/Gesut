import dotenv from 'dotenv'

dotenv.config()

const list = (v) =>
  String(v ?? '')
    .split(',')
    .map((s) => s.trim().replace(/\/$/, ''))
    .filter(Boolean)

const jwtSecret = process.env.JWT_SECRET ?? ''
if (jwtSecret.length < 32) {
  console.error(
    'JWT_SECRET wajib diisi (minimal 32 karakter). Buat dengan:\n' +
      `  node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"`,
  )
  process.exit(1)
}

const sameSite = String(process.env.COOKIE_SAMESITE ?? 'lax').toLowerCase()
if (!['lax', 'strict', 'none'].includes(sameSite)) {
  console.error('COOKIE_SAMESITE harus lax, strict, atau none.')
  process.exit(1)
}
const secure = String(process.env.COOKIE_SECURE ?? 'false').toLowerCase() === 'true'
if (sameSite === 'none' && !secure) {
  console.error('COOKIE_SAMESITE=none mensyaratkan COOKIE_SECURE=true (HTTPS).')
  process.exit(1)
}

const hours = Number(process.env.JWT_EXPIRES_HOURS ?? 8)

export const config = {
  port: Number(process.env.PORT ?? 3000),
  jwtSecret,
  sessionHours: Number.isFinite(hours) && hours > 0 && hours <= 72 ? hours : 8,
  corsOrigins: list(process.env.CORS_ORIGIN ?? 'http://localhost:5173'),
  cookie: {
    // Awalan __Host- mensyaratkan Secure + Path=/ + tanpa Domain, sehingga hanya dipakai di HTTPS.
    name: secure ? '__Host-pl_session' : 'pl_session',
    sameSite,
    secure,
  },
  trustProxy: Number(process.env.TRUST_PROXY ?? 0),
  maxFailedAttempts: 5,
  lockMinutes: 15,
  bcryptCost: 12,
}
