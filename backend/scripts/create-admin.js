// Membuat akun owner pertama (atau akun lain) dari terminal. Tidak ada endpoint pendaftaran publik.
//   npm run create-admin -- <username> "<Nama Tampilan>" [owner|staff]
// Kata sandi diketik tersembunyi. Bila username sudah ada, kata sandinya diatur ulang
// (pemulihan bila owner lupa sandi) dan semua sesi lamanya dicabut.
import readline from 'node:readline'
import { checkPassword, hashPassword, normalizeUsername, USERNAME_RE } from '../src/auth/password.js'
import { pool } from '../src/db/pool.js'

function askHidden(question) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true })
    rl._writeToOutput = (s) => {
      if (s.includes(question)) rl.output.write(s)
    }
    rl.question(question, (answer) => {
      rl.output.write('\n')
      rl.close()
      resolve(answer)
    })
  })
}

const [, , rawUser, displayArg, roleArg = 'owner'] = process.argv
const username = normalizeUsername(rawUser)
if (!USERNAME_RE.test(username) || !['owner', 'staff'].includes(roleArg)) {
  console.error('Pemakaian: npm run create-admin -- <username> "<Nama Tampilan>" [owner|staff]')
  console.error('Username 3-30 karakter: huruf kecil, angka, titik, garis bawah, atau strip.')
  process.exit(1)
}

try {
  const password = await askHidden('Kata sandi: ')
  const confirm = await askHidden('Ulangi kata sandi: ')
  if (password !== confirm) throw new Error('Kata sandi tidak sama')
  const problem = checkPassword(password, username)
  if (problem) throw new Error(problem)

  const hash = await hashPassword(password)
  const [rows] = await pool.query('SELECT id FROM users WHERE username = ?', [username])
  if (rows.length > 0) {
    await pool.query(
      `UPDATE users SET password_hash = ?, is_active = 1, token_version = token_version + 1,
              failed_attempts = 0, locked_until = NULL WHERE id = ?`,
      [hash, rows[0].id],
    )
    console.log(`Kata sandi "${username}" diatur ulang dan semua sesi lamanya dicabut.`)
  } else {
    await pool.query('INSERT INTO users (username, password_hash, display_name, role) VALUES (?, ?, ?, ?)', [
      username,
      hash,
      (displayArg || username).slice(0, 100),
      roleArg,
    ])
    console.log(`Akun ${roleArg} "${username}" dibuat.`)
  }
} catch (err) {
  console.error('Gagal:', err.message)
  process.exitCode = 1
} finally {
  await pool.end()
}
