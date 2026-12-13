// Tes keamanan terhadap server yang sedang berjalan (default http://localhost:3000).
//   npm test
// Tes membuat akun dan data sendiri, lalu membersihkannya di akhir.
import assert from 'node:assert/strict'
import { after, before, describe, test } from 'node:test'
import jwt from 'jsonwebtoken'
import { hashPassword } from '../src/auth/password.js'
import { config } from '../src/config.js'
import { pool } from '../src/db/pool.js'

const BASE = process.env.TEST_BASE_URL ?? 'http://localhost:3000'
const ORIGIN = config.corsOrigins[0]
const PW = 'Uji-Kata-Sandi-9876!'
const tag = `t${Date.now().toString(36)}`
const owner = { username: `${tag}_own`, role: 'owner' }
const staff = { username: `${tag}_stf`, role: 'staff' }
const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(32, 1)])

const createdOrders = []
const createdDesigns = []

/** Klien kecil yang menyimpan cookie sesi dan token CSRF. */
function client() {
  let cookie = ''
  let csrf = ''
  const c = {
    get cookie() {
      return cookie
    },
    set cookie(v) {
      cookie = v
    },
    get csrf() {
      return csrf
    },
    set csrf(v) {
      csrf = v
    },
    async req(method, path, { body, form, headers = {}, auth = true, csrfToken, origin = ORIGIN } = {}) {
      const h = { ...headers }
      if (origin) h.Origin = origin
      if (cookie) h.Cookie = cookie
      if (auth && method !== 'GET') h['X-CSRF-Token'] = csrfToken ?? csrf
      let payload
      if (form) payload = form
      else if (body !== undefined && method !== 'GET') {
        h['Content-Type'] = 'application/json'
        payload = typeof body === 'string' ? body : JSON.stringify(body)
      }
      const res = await fetch(BASE + path, { method, headers: h, body: payload })
      const setCookie = res.headers.getSetCookie?.() ?? []
      const sess = setCookie.find((s) => s.startsWith(config.cookie.name + '='))
      if (sess) cookie = sess.split(';')[0]
      const text = await res.text()
      let json = null
      try {
        json = JSON.parse(text)
      } catch {
        /* bukan JSON */
      }
      return { status: res.status, json, text, headers: res.headers, setCookie }
    },
    async login(u, pw = PW) {
      const r = await c.req('POST', '/api/auth/login', { body: { username: u, password: pw }, auth: false })
      assert.notEqual(r.status, 429, 'rate limit login terpicu; tunggu atau restart server')
      if (r.status === 200) csrf = r.json.csrf
      return r
    },
  }
  return c
}

async function makeDesign(c = client()) {
  const form = new FormData()
  form.set('product_id', '1')
  form.set('warna', '#ffffff')
  form.set('elements', JSON.stringify([{ type: 'text', content: 'Uji', color: '#000000', side: 'front' }]))
  form.set('mockup_front', new Blob([PNG], { type: 'image/png' }), 'm.png')
  const r = await c.req('POST', '/api/designs', { form, auth: false })
  if (r.json?.id) createdDesigns.push(r.json.id)
  return r
}

async function makeOrder() {
  const c = client()
  const d = await makeDesign(c)
  assert.equal(d.status, 201, d.text)
  const o = await c.req('POST', '/api/orders', {
    body: { design_id: d.json.id, quantity: 5, ukuran_label: 'S', warna_label: 'Putih' },
    auth: false,
  })
  assert.equal(o.status, 201, o.text)
  createdOrders.push(o.json.id)
  return { orderId: o.json.id, designId: d.json.id, mockup: d.json.mockup_front }
}

before(async () => {
  const hash = await hashPassword(PW)
  for (const u of [owner, staff]) {
    const [r] = await pool.query('INSERT INTO users (username, password_hash, display_name, role) VALUES (?, ?, ?, ?)', [
      u.username,
      hash,
      `Uji ${u.role}`,
      u.role,
    ])
    u.id = r.insertId
  }
  const health = await fetch(`${BASE}/api/health`).catch(() => null)
  assert.ok(health?.ok, `Server tidak berjalan di ${BASE}. Jalankan "npm start" lebih dulu.`)
})

after(async () => {
  if (createdOrders.length) await pool.query('DELETE FROM orders WHERE id IN (?)', [createdOrders])
  if (createdDesigns.length) await pool.query('DELETE FROM designs WHERE id IN (?)', [createdDesigns])
  await pool.query('DELETE FROM users WHERE username IN (?, ?)', [owner.username, staff.username])
  await pool.end()
})

describe('akses tanpa login', () => {
  const anon = client()
  for (const [method, path] of [
    ['GET', '/api/orders'],
    ['GET', '/api/orders/1'],
    ['PATCH', '/api/orders/1/status'],
    ['DELETE', '/api/orders/1'],
    ['GET', '/api/users'],
    ['POST', '/api/users'],
    ['GET', '/api/admin/logos/' + 'a'.repeat(32) + '.png'],
    ['GET', '/api/auth/me'],
  ]) {
    test(`${method} ${path} -> 401`, async () => {
      const r = await anon.req(method, path, { body: {}, auth: false })
      assert.equal(r.status, 401)
    })
  }

  test('endpoint publik tetap terbuka', async () => {
    assert.equal((await anon.req('GET', '/api/products', { auth: false })).status, 200)
    assert.equal((await anon.req('GET', '/api/health', { auth: false })).status, 200)
  })
})

describe('login', () => {
  test('sukses mengatur cookie httpOnly dan mengembalikan csrf', async () => {
    const c = client()
    const r = await c.login(owner.username)
    assert.equal(r.status, 200)
    assert.equal(r.json.user.role, 'owner')
    assert.ok(r.json.csrf.length >= 20)
    assert.equal(r.json.user.password_hash, undefined)
    const sc = r.setCookie.find((s) => s.startsWith(config.cookie.name))
    assert.match(sc, /HttpOnly/i)
    assert.match(sc, new RegExp(`SameSite=${config.cookie.sameSite}`, 'i'))
    if (config.cookie.secure) assert.match(sc, /Secure/i)
  })

  test('pesan galat sama untuk pengguna tidak ada dan sandi salah', async () => {
    const a = await client().login(owner.username, 'salah-salah-salah')
    const b = await client().login(`${tag}_tidakada`, 'salah-salah-salah')
    assert.equal(a.status, 401)
    assert.equal(b.status, 401)
    assert.equal(a.json.error, b.json.error)
  })

  test('username tidak peka huruf besar/kecil', async () => {
    assert.equal((await client().login(owner.username.toUpperCase())).status, 200)
  })

  test('akun terkunci setelah 5 kali gagal, termasuk dengan sandi benar', async () => {
    const [{ insertId }] = await pool.query(
      'INSERT INTO users (username, password_hash, display_name, role) VALUES (?, ?, ?, ?)',
      [`${tag}_lock`, await hashPassword(PW), 'Uji Kunci', 'staff'],
    )
    try {
      for (let i = 0; i < 5; i++) assert.equal((await client().login(`${tag}_lock`, 'salah-salah-salah')).status, 401)
      assert.equal((await client().login(`${tag}_lock`)).status, 401, 'sandi benar harus ditolak saat terkunci')
      await pool.query('UPDATE users SET locked_until = NULL, failed_attempts = 0 WHERE id = ?', [insertId])
      assert.equal((await client().login(`${tag}_lock`)).status, 200)
    } finally {
      await pool.query('DELETE FROM users WHERE id = ?', [insertId])
    }
  })

  test('input tidak valid ditolak 400', async () => {
    const c = client()
    assert.equal((await c.req('POST', '/api/auth/login', { body: {}, auth: false })).status, 400)
    assert.equal((await c.req('POST', '/api/auth/login', { body: { username: 'x', password: 1 }, auth: false })).status, 400)
    assert.equal((await c.req('POST', '/api/auth/login', { body: '{rusak', auth: false })).status, 400)
  })

  test('pengguna nonaktif tidak bisa login', async () => {
    await pool.query('UPDATE users SET is_active = 0 WHERE id = ?', [staff.id])
    try {
      assert.equal((await client().login(staff.username)).status, 401)
    } finally {
      await pool.query('UPDATE users SET is_active = 1 WHERE id = ?', [staff.id])
    }
  })
})

describe('token dan sesi', () => {
  test('token palsu, alg=none, dan salah tanda tangan ditolak', async () => {
    const c = client()
    const forged = [
      jwt.sign({ csrf: 'x', tv: 0 }, 'kunci-salah-kunci-salah-kunci-salah', { subject: String(owner.id) }),
      `${Buffer.from('{"alg":"none","typ":"JWT"}').toString('base64url')}.${Buffer.from(
        JSON.stringify({ sub: String(owner.id), csrf: 'x', tv: 0 }),
      ).toString('base64url')}.`,
      'bukan-token',
    ]
    for (const t of forged) {
      c.cookie = `${config.cookie.name}=${t}`
      assert.equal((await c.req('GET', '/api/orders', { auth: false })).status, 401)
    }
  })

  test('token kedaluwarsa ditolak', async () => {
    const c = client()
    const t = jwt.sign({ csrf: 'x', tv: 0 }, config.jwtSecret, { subject: String(owner.id), expiresIn: -10 })
    c.cookie = `${config.cookie.name}=${t}`
    assert.equal((await c.req('GET', '/api/orders', { auth: false })).status, 401)
  })

  test('mengganti kata sandi mencabut sesi lama', async () => {
    const a = client()
    const b = client()
    assert.equal((await a.login(staff.username)).status, 200)
    assert.equal((await b.login(staff.username)).status, 200)
    const r = await a.req('POST', '/api/auth/password', {
      body: { currentPassword: PW, newPassword: 'Sandi-Baru-54321!' },
    })
    assert.equal(r.status, 200, r.text)
    assert.equal((await b.req('GET', '/api/auth/me', { auth: false })).status, 401, 'sesi lain harus dicabut')
    a.csrf = r.json.csrf
    assert.equal((await a.req('GET', '/api/auth/me', { auth: false })).status, 200, 'sesi yang mengganti tetap hidup')
    await pool.query('UPDATE users SET password_hash = ?, token_version = token_version + 1 WHERE id = ?', [
      await hashPassword(PW),
      staff.id,
    ])
  })

  test('menonaktifkan pengguna mencabut sesi yang sedang aktif', async () => {
    const s = client()
    assert.equal((await s.login(staff.username)).status, 200)
    const o = client()
    await o.login(owner.username)
    const r = await o.req('PATCH', `/api/users/${staff.id}`, { body: { isActive: false } })
    assert.equal(r.status, 200, r.text)
    assert.equal((await s.req('GET', '/api/auth/me', { auth: false })).status, 401)
    await o.req('PATCH', `/api/users/${staff.id}`, { body: { isActive: true } })
  })

  test('logout menghapus cookie', async () => {
    const c = client()
    await c.login(owner.username)
    const r = await c.req('POST', '/api/auth/logout', { auth: false })
    assert.equal(r.status, 204)
    assert.match(r.setCookie.join(';'), /Expires=Thu, 01 Jan 1970|Max-Age=0/i)
  })
})

describe('CSRF dan origin', () => {
  test('PATCH tanpa X-CSRF-Token ditolak 403', async () => {
    const { orderId } = await makeOrder()
    const c = client()
    await c.login(staff.username)
    const r = await c.req('PATCH', `/api/orders/${orderId}/status`, { body: { status: 'diproses' }, csrfToken: '' })
    assert.equal(r.status, 403)
  })

  test('token CSRF salah ditolak, benar diterima', async () => {
    const { orderId } = await makeOrder()
    const c = client()
    await c.login(staff.username)
    assert.equal(
      (await c.req('PATCH', `/api/orders/${orderId}/status`, { body: { status: 'diproses' }, csrfToken: 'salah' })).status,
      403,
    )
    assert.equal((await c.req('PATCH', `/api/orders/${orderId}/status`, { body: { status: 'diproses' } })).status, 200)
  })

  test('Origin asing ditolak 403 pada request pengubah data', async () => {
    const c = client()
    await c.login(owner.username)
    const r = await c.req('PATCH', '/api/orders/1/status', { body: { status: 'baru' }, origin: 'https://jahat.example' })
    assert.equal(r.status, 403)
    const pub = await client().req('POST', '/api/orders', {
      body: { design_id: 1 },
      auth: false,
      origin: 'https://jahat.example',
    })
    assert.equal(pub.status, 403)
  })

  test('CORS tidak memberi izin pada origin asing dan mengizinkan origin resmi', async () => {
    const bad = await fetch(`${BASE}/api/health`, { headers: { Origin: 'https://jahat.example' } })
    assert.equal(bad.headers.get('access-control-allow-origin'), null)
    const good = await fetch(`${BASE}/api/health`, { headers: { Origin: ORIGIN } })
    assert.equal(good.headers.get('access-control-allow-origin'), ORIGIN)
    assert.equal(good.headers.get('access-control-allow-credentials'), 'true')
  })
})

describe('peran', () => {
  test('staff dapat melihat dan mengubah status, tetapi tidak menghapus pesanan', async () => {
    const { orderId } = await makeOrder()
    const c = client()
    await c.login(staff.username)
    assert.equal((await c.req('GET', '/api/orders')).status, 200)
    assert.equal((await c.req('GET', `/api/orders/${orderId}`)).status, 200)
    assert.equal((await c.req('PATCH', `/api/orders/${orderId}/status`, { body: { status: 'selesai' } })).status, 200)
    assert.equal((await c.req('DELETE', `/api/orders/${orderId}`)).status, 403)
    const [rows] = await pool.query('SELECT id FROM orders WHERE id = ?', [orderId])
    assert.equal(rows.length, 1, 'pesanan tidak boleh terhapus')
  })

  test('staff tidak dapat mengelola pengguna', async () => {
    const c = client()
    await c.login(staff.username)
    assert.equal((await c.req('GET', '/api/users')).status, 403)
    assert.equal(
      (await c.req('POST', '/api/users', { body: { username: `${tag}_x`, displayName: 'X', password: PW, role: 'owner' } })).status,
      403,
    )
    assert.equal((await c.req('PATCH', `/api/users/${staff.id}`, { body: { role: 'owner' } })).status, 403)
  })

  test('peran dibaca dari DB: menurunkan owner berlaku seketika tanpa login ulang', async () => {
    const [{ insertId }] = await pool.query(
      'INSERT INTO users (username, password_hash, display_name, role) VALUES (?, ?, ?, ?)',
      [`${tag}_dem`, await hashPassword(PW), 'Uji Turun', 'owner'],
    )
    try {
      const c = client()
      await c.login(`${tag}_dem`)
      assert.equal((await c.req('GET', '/api/users')).status, 200)
      await pool.query("UPDATE users SET role = 'staff' WHERE id = ?", [insertId])
      assert.equal((await c.req('GET', '/api/users')).status, 403)
    } finally {
      await pool.query('DELETE FROM users WHERE id = ?', [insertId])
    }
  })

  test('owner terakhir tidak bisa dinonaktifkan atau diturunkan, dan tidak bisa menonaktifkan diri', async () => {
    const o = client()
    await o.login(owner.username)
    assert.equal((await o.req('PATCH', `/api/users/${owner.id}`, { body: { isActive: false } })).status, 400)
    assert.equal((await o.req('PATCH', `/api/users/${owner.id}`, { body: { role: 'staff' } })).status, 400)
  })

  test('pembuatan pengguna: validasi username dan kata sandi lemah', async () => {
    const o = client()
    await o.login(owner.username)
    const mk = (b) => o.req('POST', '/api/users', { body: b })
    assert.equal((await mk({ username: 'A B', displayName: 'X', password: PW, role: 'staff' })).status, 400)
    assert.equal((await mk({ username: `${tag}_ok`, displayName: 'X', password: 'pendek', role: 'staff' })).status, 400)
    assert.equal((await mk({ username: `${tag}_ok`, displayName: 'X', password: PW, role: 'admin' })).status, 400)
    assert.equal((await mk({ username: owner.username, displayName: 'X', password: PW, role: 'staff' })).status, 409)
    const ok = await mk({ username: `${tag}_ok`, displayName: 'Baru', password: PW, role: 'staff' })
    assert.equal(ok.status, 201, ok.text)
    assert.equal(JSON.stringify(ok.json).includes('hash'), false, 'hash tidak boleh bocor')
    await pool.query('DELETE FROM users WHERE id = ?', [ok.json.id])
  })

  test('respons daftar pengguna tidak memuat hash kata sandi', async () => {
    const o = client()
    await o.login(owner.username)
    const r = await o.req('GET', '/api/users')
    assert.equal(r.status, 200)
    assert.equal(/\$2[aby]\$/.test(r.text) || r.text.includes('password'), false)
  })
})

describe('pesanan dan desain publik', () => {
  test('membuat desain lalu pesanan berhasil; desain yang sama tidak bisa dipakai dua kali', async () => {
    const { designId } = await makeOrder()
    const c = client()
    const again = await c.req('POST', '/api/orders', { body: { design_id: designId, quantity: 1 }, auth: false })
    assert.equal(again.status, 409)
  })

  test('desain lama (lewat 30 menit) tidak bisa dipesan', async () => {
    const d = await makeDesign()
    await pool.query('UPDATE designs SET created_at = DATE_SUB(NOW(), INTERVAL 2 HOUR) WHERE id = ?', [d.json.id])
    const r = await client().req('POST', '/api/orders', { body: { design_id: d.json.id }, auth: false })
    assert.equal(r.status, 409)
  })

  test('jumlah dibatasi dan design_id tidak valid ditolak', async () => {
    const d = await makeDesign()
    const r = await client().req('POST', '/api/orders', { body: { design_id: d.json.id, quantity: 9e12 }, auth: false })
    assert.equal(r.status, 201)
    createdOrders.push(r.json.id)
    const [rows] = await pool.query('SELECT quantity FROM orders WHERE id = ?', [r.json.id])
    assert.equal(rows[0].quantity, 1_000_000)
    for (const bad of ['abc', -1, 0, 1.5, null, {}, [1]]) {
      assert.equal((await client().req('POST', '/api/orders', { body: { design_id: bad }, auth: false })).status, 400)
    }
  })

  test('lebih dari 10 elemen ditolak', async () => {
    const form = new FormData()
    form.set('product_id', '1')
    form.set('elements', JSON.stringify(Array.from({ length: 11 }, () => ({ type: 'text', content: 'a' }))))
    assert.equal((await client().req('POST', '/api/designs', { form, auth: false })).status, 400)
  })

  test('hapus pesanan membersihkan desain, elemen, dan berkas', async () => {
    const { orderId, designId, mockup } = await makeOrder()
    const o = client()
    await o.login(owner.username)
    assert.equal((await client().req('GET', `/api/mockups/${mockup}`, { auth: false })).status, 200)
    assert.equal((await o.req('DELETE', `/api/orders/${orderId}`)).status, 204)
    const [d] = await pool.query('SELECT id FROM designs WHERE id = ?', [designId])
    const [e] = await pool.query('SELECT id FROM design_elements WHERE design_id = ?', [designId])
    assert.equal(d.length + e.length, 0)
    assert.equal((await client().req('GET', `/api/mockups/${mockup}`, { auth: false })).status, 404)
  })
})

describe('unggahan berkas', () => {
  const upload = (parts) => {
    const form = new FormData()
    form.set('product_id', '1')
    for (const [k, buf, type, name] of parts) form.append(k, new Blob([buf], { type }), name)
    return client().req('POST', '/api/designs', { form, auth: false })
  }

  test('HTML yang menyamar sebagai image/png ditolak', async () => {
    const r = await upload([['mockup_front', Buffer.from('<script>alert(1)</script>'.padEnd(40)), 'image/png', 'x.html']])
    assert.equal(r.status, 400)
  })

  test('SVG ditolak walau mimetype gambar', async () => {
    const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"></svg>'.padEnd(80))
    assert.equal((await upload([['logo', svg, 'image/png', 'logo.png']])).status, 400)
  })

  test('ekstensi ditentukan dari isi berkas, bukan nama kiriman klien', async () => {
    const r = await upload([['mockup_front', PNG, 'text/html', '../../evil.html']])
    assert.equal(r.status, 201, r.text)
    createdDesigns.push(r.json.id)
    assert.match(r.json.mockup_front, /^[a-f0-9]{32}\.png$/)
    const f = await client().req('GET', `/api/mockups/${r.json.mockup_front}`, { auth: false })
    assert.equal(f.status, 200)
    assert.equal(f.headers.get('content-type'), 'image/png')
    assert.equal(f.headers.get('x-content-type-options'), 'nosniff')
    assert.match(f.headers.get('content-security-policy'), /default-src 'none'/)
  })

  test('WebP tidak diterima sebagai mockup, tetapi diterima sebagai logo', async () => {
    const webp = Buffer.concat([Buffer.from('RIFF'), Buffer.alloc(4), Buffer.from('WEBP'), Buffer.alloc(16)])
    assert.equal((await upload([['mockup_front', webp, 'image/webp', 'a.webp']])).status, 400)
    const ok = await upload([['logo', webp, 'image/webp', 'a.webp']])
    assert.equal(ok.status, 201, ok.text)
    createdDesigns.push(ok.json.id)
  })

  test('terlalu banyak logo ditolak', async () => {
    const parts = Array.from({ length: 6 }, () => ['logo', PNG, 'image/png', 'a.png'])
    assert.equal((await upload(parts)).status, 400)
  })

  test('berkas lebih dari 5 MB ditolak', async () => {
    const big = Buffer.concat([PNG, Buffer.alloc(5 * 1024 * 1024 + 10)])
    assert.equal((await upload([['mockup_front', big, 'image/png', 'a.png']])).status, 400)
  })

  test('path traversal dan nama tebakan pada berkas mockup ditolak', async () => {
    const c = client()
    for (const n of ['..%2f..%2f.env', '%2e%2e%2fsrc%2fconfig.js', 'mockup-1792545967481-387755154.png', 'a.html', 'x'.repeat(32) + '.png']) {
      const r = await c.req('GET', `/api/mockups/${n}`, { auth: false })
      assert.equal(r.status, 404, `${n} -> ${r.status}`)
    }
  })

  test('logo tidak bisa dibuka lewat /uploads dan butuh login lewat rute admin', async () => {
    const c = client()
    const r = await upload([['logo', PNG, 'image/png', 'a.png']])
    assert.equal(r.status, 201)
    createdDesigns.push(r.json.id)
    const [rows] = await pool.query("SELECT content FROM design_elements WHERE design_id = ?", [r.json.id])
    // elemen logo hanya tersimpan bila dirujuk dari `elements`; cek lewat jalur langsung
    assert.equal((await c.req('GET', '/uploads/logos/apa-saja.png', { auth: false })).status, 404)
    assert.equal((await c.req('GET', `/api/admin/logos/${'a'.repeat(32)}.png`, { auth: false })).status, 401)
    assert.ok(Array.isArray(rows))
  })

  test('admin yang login dapat membuka logo, nama tidak sah ditolak', async () => {
    const form = new FormData()
    form.set('product_id', '1')
    form.set('elements', JSON.stringify([{ type: 'logo', fileIndex: 0, side: 'front' }]))
    form.append('logo', new Blob([PNG], { type: 'image/png' }), 'l.png')
    const made = await client().req('POST', '/api/designs', { form, auth: false })
    assert.equal(made.status, 201, made.text)
    createdDesigns.push(made.json.id)
    const [[el]] = await pool.query("SELECT content FROM design_elements WHERE design_id = ? AND type = 'logo'", [made.json.id])
    const a = client()
    await a.login(staff.username)
    const ok = await a.req('GET', `/api/admin/logos/${el.content}`)
    assert.equal(ok.status, 200)
    assert.equal(ok.headers.get('content-type'), 'image/png')
    assert.equal((await a.req('GET', '/api/admin/logos/..%2f..%2f.env')).status, 400)
  })
})

describe('header dan galat', () => {
  test('header keamanan terpasang dan x-powered-by dimatikan', async () => {
    const r = await fetch(`${BASE}/api/health`)
    assert.equal(r.headers.get('x-powered-by'), null)
    assert.equal(r.headers.get('x-content-type-options'), 'nosniff')
    assert.ok(r.headers.get('content-security-policy'))
  })

  test('JSON rusak menghasilkan 400, bukan 500', async () => {
    const r = await client().req('POST', '/api/orders', { body: '{rusak', auth: false })
    assert.equal(r.status, 400)
  })

  test('galat server tidak membocorkan detail internal', async () => {
    const r = await client().req('GET', '/api/tidak-ada', { auth: false })
    assert.equal(r.status, 404)
    assert.equal(/at .*\.js|stack|ER_/.test(r.text), false)
  })

  test('jejak audit mencatat aksi admin', async () => {
    const { orderId } = await makeOrder()
    const c = client()
    await c.login(staff.username)
    await c.req('PATCH', `/api/orders/${orderId}/status`, { body: { status: 'diproses' } })
    const [rows] = await pool.query(
      "SELECT username, action, ip FROM audit_logs WHERE target_type = 'order' AND target_id = ? AND action = 'order_status'",
      [orderId],
    )
    assert.equal(rows.length, 1)
    assert.equal(rows[0].username, staff.username)
    assert.ok(rows[0].ip)
  })
})
