// Migrasi satu kali: ganti nama berkas upload lama (mis. mockup-<timestamp>-<angka>.png) menjadi nama acak
// 128-bit dan perbarui basis datanya. Aman dijalankan ulang; berkas yang sudah benar dilewati.
//   npm run migrate-uploads            -> simulasi (tidak mengubah apa pun)
//   npm run migrate-uploads -- --apply -> jalankan
import crypto from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'
import { pool } from '../src/db/pool.js'
import { FILE_NAME_RE, logosDir, mockupsDir, sniffImage } from '../src/lib/files.js'

const apply = process.argv.includes('--apply')
const stats = { renamed: 0, skipped: 0, missing: 0, invalid: 0 }

async function migrate(dir, name) {
  if (!name || FILE_NAME_RE.test(name)) return name
  const from = path.join(dir, name)
  let buf
  try {
    buf = await fs.readFile(from)
  } catch {
    stats.missing++
    console.log(`  hilang   ${name}`)
    return name
  }
  const ext = sniffImage(buf)
  if (!ext) {
    stats.invalid++
    console.log(`  BUKAN GAMBAR, dilewati: ${name}`)
    return name
  }
  const next = `${crypto.randomBytes(16).toString('hex')}.${ext}`
  console.log(`  ${apply ? 'ganti' : 'akan ganti'}  ${name} -> ${next}`)
  if (apply) await fs.rename(from, path.join(dir, next))
  stats.renamed++
  return next
}

try {
  console.log(apply ? 'MODE: TERAPKAN\n' : 'MODE: SIMULASI (tambahkan --apply untuk menjalankan)\n')

  const [designs] = await pool.query('SELECT id, mockup_front, mockup_back FROM designs')
  for (const d of designs) {
    for (const col of ['mockup_front', 'mockup_back']) {
      if (!d[col] || FILE_NAME_RE.test(d[col])) continue
      console.log(`design #${d.id} ${col}`)
      const next = await migrate(mockupsDir, d[col])
      if (apply && next !== d[col]) await pool.query(`UPDATE designs SET ${col} = ? WHERE id = ?`, [next, d.id])
    }
  }

  const [logos] = await pool.query("SELECT id, design_id, content FROM design_elements WHERE type = 'logo'")
  for (const e of logos) {
    if (!e.content || FILE_NAME_RE.test(e.content)) continue
    console.log(`elemen #${e.id} (design #${e.design_id}) logo`)
    const next = await migrate(logosDir, e.content)
    if (apply && next !== e.content) await pool.query('UPDATE design_elements SET content = ? WHERE id = ?', [next, e.id])
  }

  console.log(`\nSelesai: ${stats.renamed} diganti, ${stats.missing} hilang, ${stats.invalid} bukan gambar.`)
} catch (err) {
  console.error('Gagal:', err.message)
  process.exitCode = 1
} finally {
  await pool.end()
}
