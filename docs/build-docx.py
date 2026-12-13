# -*- coding: utf-8 -*-
"""Menghasilkan text/Revisi-Bab2-3-Tools.docx — potongan revisi proposal tugas akhir."""
from docx import Document
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_LINE_SPACING
from docx.shared import Pt, Cm

OUT = r"E:\plasticlove\text\Revisi-Bab2-3-Tools.docx"

doc = Document()

# ----- gaya dasar: Times New Roman 12, spasi 1,5, rata kiri-kanan -----
style = doc.styles["Normal"]
style.font.name = "Times New Roman"
style.font.size = Pt(12)
pf = style.paragraph_format
pf.line_spacing_rule = WD_LINE_SPACING.ONE_POINT_FIVE
pf.space_after = Pt(6)


def para(text, bold=False, italic=False, align=None, justify=True):
    p = doc.add_paragraph()
    if align is not None:
        p.alignment = align
    elif justify:
        p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    r = p.add_run(text)
    r.bold = bold
    r.italic = italic
    return p


def heading(text, level=1):
    h = doc.add_heading(text, level=level)
    for r in h.runs:
        r.font.name = "Times New Roman"
        r.font.color.rgb = None
    return h


def bullet(text):
    p = doc.add_paragraph(text, style="List Bullet")
    p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    return p


def numbered(text):
    p = doc.add_paragraph(text, style="List Number")
    p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    return p


def set_cell(cell, text, bold=False, center=False):
    cell.text = ""
    p = cell.paragraphs[0]
    if center:
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p.add_run(text)
    r.bold = bold
    r.font.size = Pt(11)
    r.font.name = "Times New Roman"


def make_table(headers, rows, widths=None):
    t = doc.add_table(rows=1, cols=len(headers))
    t.style = "Table Grid"
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    for i, htext in enumerate(headers):
        set_cell(t.rows[0].cells[i], htext, bold=True, center=True)
    for row in rows:
        cells = t.add_row().cells
        for i, val in enumerate(row):
            set_cell(cells[i], val, center=(i == 0 and len(val) <= 3))
    if widths:
        for i, w in enumerate(widths):
            for row in t.rows:
                row.cells[i].width = Cm(w)
    return t


# ============================ ISI DOKUMEN ============================
title = doc.add_paragraph()
title.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = title.add_run("REVISI PROPOSAL TUGAS AKHIR\nPotongan Penyelarasan Bab 2 dan Bab 3\nPerancangan Multimedia Interaktif untuk Kustomisasi Desain Produk Sablon Plastik Berbasis Web")
r.bold = True
r.font.size = Pt(14)

para("Catatan: dokumen ini berisi potongan revisi untuk menggantikan bagian bersangkutan pada proposal. "
     "Bagian yang tidak disebutkan dibiarkan apa adanya.", italic=True)

# ---------------------------------------------------------------
heading("1. Pengganti Sub-bab 2.1.3 — Visualisasi 3D Berbasis Web", level=1)

para("Three.js adalah pustaka JavaScript untuk menampilkan grafis tiga dimensi pada peramban dengan "
     "memanfaatkan WebGL [7]. React Three Fiber merupakan renderer React untuk Three.js sehingga adegan "
     "tiga dimensi dapat disusun sebagai komponen React, sedangkan @react-three/drei menyediakan komponen "
     "dan utilitas bantu seperti pengaturan pencahayaan lingkungan dan bayangan kontak.")

para("Pada penelitian ini, permukaan produk tidak dimodelkan sebagai bidang datar, melainkan sebagai "
     "jaring poli (polygon mesh) tiga dimensi yang dibangun secara prosedural menggunakan BufferGeometry. "
     "Setiap produk (kantong HD, PE, PP, dan kemasan) dibentuk dari dua sisi permukaan yang menyatu pada "
     "tepi sehingga menyerupai bentuk kantong plastik nyata, dengan penyesuaian titik-titik tegak (vertex) "
     "untuk memberikan efek menggembung pada bagian tengah permukaan. Material yang digunakan adalah "
     "MeshPhysicalMaterial dengan parameter kekasaran dan clearcoat agar permukaan plastik terlihat "
     "mengkilap. Fitur tampilkan jaring poli (wireframe) juga disediakan agar struktur tiga dimensi model "
     "dapat diamati secara langsung.")

para("Logo dan teks pelanggan dipetakan ke permukaan model menggunakan pemetaan tekstur (texture mapping) "
     "melalui kanvas dua dimensi yang dirender ulang secara waktu-nyata setiap elemen desain diubah. "
     "Interaksi pengguna, seperti klik, geser, ubah ukuran, dan putar pada elemen desain, ditangani "
     "melalui Raycaster yang memetakan titik sentuh atau klik pada layar menjadi koordinat permukaan "
     "model. Pencahayaan memanfaatkan lingkungan buatan berbasis Lightformer sehingga visualisasi tetap "
     "berjalan tanpa mengunduh berkas HDRI eksternal.")

para("Sebagai keluaran pemesanan, hasil desain ditangkap menjadi dua gambar pratinjau, yaitu tampak depan "
     "dan tampak belakang, melalui metode toDataURL pada kanvas WebGL, kemudian diperkecil dan dikirim ke "
     "server untuk disimpan pada basis data serta dibagikan melalui WhatsApp bila peramban mendukung "
     "Web Share API.")

# ---------------------------------------------------------------
heading("2. Tambahan Sub-bab 2.1.6 — Perangkat Lunak Pendukung", level=1)

para("Pengembangan sistem pada penelitian ini memanfaatkan perangkat lunak berikut.")

make_table(
    ["Perangkat Lunak", "Peran dalam Sistem"],
    [
        ["React 19", "Pustaka antarmuka pengguna berbasis komponen untuk membangun halaman interaktif."],
        ["TypeScript", "Pemberian tipe statis pada JavaScript untuk mencegah kesalahan saat pengembangan."],
        ["Vite", "Alat bantu pengembangan dan pembangunan (build) aplikasi web berbasis modul ES."],
        ["Tailwind CSS 4", "Kerangka gaya utilitas untuk penataan antarmuka."],
        ["Three.js", "Pustaka grafis tiga dimensi berbasis WebGL."],
        ["@react-three/fiber dan @react-three/drei", "Renderer React untuk Three.js beserta komponen bantu."],
        ["Zustand", "Pengelola state global yang ringan untuk menyimpan kondisi desain."],
        ["Node.js dan Express", "Lingkungan eksekusi dan kerangka server untuk API."],
        ["MariaDB 10.4", "Sistem manajemen basis data relasional yang kompatibel dengan MySQL."],
        ["mysql2", "Penggerak basis data Node.js untuk menjalankan kueri SQL."],
        ["Multer", "Middleware Express untuk menangani unggahan berkas logo dan gambar mockup."],
        ["JSON Web Token (JWT) dan Bcrypt", "Token autentikasi dan hashing kata sandi untuk login admin (rencana)."],
    ],
    widths=[6, 10],
)
para("Tabel 2.2 Perangkat lunak pendukung", italic=True, align=WD_ALIGN_PARAGRAPH.CENTER, justify=False)

# ---------------------------------------------------------------
doc.add_page_break()
heading("3. Pengganti Tabel 3.1 — Teknologi yang Dipakai (tahap Assembly)", level=1)

para("Tabel 3.1 pada proposal direvisi agar sesuai dengan teknologi yang benar-benar digunakan dalam "
     "implementasi sistem sebagai berikut.")

make_table(
    ["Lapisan", "Teknologi", "Fungsi"],
    [
        ["Antarmuka", "React 19, TypeScript, Vite", "Pustaka UI, keamanan tipe data, build tool dan development server"],
        ["Gaya dan ikon", "Tailwind CSS 4, Lucide React", "Penataan gaya utilitas dan ikon antarmuka"],
        ["Visualisasi 3D", "Three.js, @react-three/fiber, @react-three/drei, BufferGeometry, MeshPhysicalMaterial, Raycaster", "Mockup jaring poli tiga dimensi, material plastik, interaksi langsung pada permukaan model"],
        ["State dan interaksi", "Zustand, Pointer Events", "State global desain (elemen, warna, ukuran), geser-ubah ukuran-putar elemen pada mockup"],
        ["Server", "Node.js 20+, Express 5", "Lingkungan eksekusi dan REST API"],
        ["Basis data", "MariaDB 10.4 (XAMPP), mysql2", "Penyimpanan data produk, desain, elemen desain, dan pesanan; kueri SQL langsung"],
        ["Penyimpanan berkas", "Multer, folder uploads/ pada server", "Penanganan unggahan logo dan gambar mockup"],
        ["Autentikasi admin", "JWT, Bcrypt", "Token autentikasi dan hashing kata sandi untuk pengelola UMKM (direncanakan)"],
        ["Pengujian dan kualitas", "Blackbox testing, System Usability Scale (SUS), oxlint, TypeScript", "Pengujian fungsional, pengukuran kebergunaan, pemeriksaan kode"],
        ["Penyebaran", "Hosting web (Vercel atau VPS), Let's Encrypt", "Penyajian aplikasi dan sertifikat SSL"],
    ],
    widths=[3.5, 6, 6.5],
)
para("Tabel 3.1 Teknologi yang dipakai (revisi)", italic=True, align=WD_ALIGN_PARAGRAPH.CENTER, justify=False)

# ---------------------------------------------------------------
heading("4. Pengganti Butir 3.5.1 angka 4 (Assembly)", level=1)

para("Rancangan diimplementasikan menjadi aplikasi dengan struktur tiga bagian, yaitu folder frontend "
     "berisi aplikasi React, folder backend berisi server Express, dan folder database berisi skema basis "
     "data beserta berkas migrasi. Basis data plasticlove terdiri atas lima tabel: products (data produk), "
     "product_options (pilihan warna dan ukuran per produk), designs (desain pelanggan beserta gambar "
     "mockup tampak depan dan belakang), design_elements (elemen desain berupa logo dan teks dengan sisi "
     "penempatan, posisi, skala, dan rotasi), serta orders (pesanan).")

para("Antarmuka pelanggan menyediakan editor desain dengan kemampuan menambahkan hingga lima logo dan lima "
     "teks, menempatkannya pada sisi depan maupun belakang produk, serta menggeser, mengubah ukuran, dan "
     "memutarnya secara langsung pada mockup tiga dimensi. Server menyediakan API antara lain GET "
     "/api/products untuk katalog produk, POST /api/designs untuk menyimpan desain beserta unggahan logo "
     "dan gambar mockup, serta POST /api/orders untuk membuat pesanan yang selanjutnya diteruskan ke "
     "WhatsApp pemilik usaha.")

# ---------------------------------------------------------------
heading("5. Pengganti Butir 3.5.1 angka 5 (Testing) dan 3.4", level=1)

para("Pengujian dilakukan dalam dua cara. Pertama, pengujian black box yang dilakukan oleh peneliti untuk "
     "memastikan seluruh fitur berfungsi sesuai rancangan. Skenario pengujian mencakup pemilihan produk, "
     "pemilihan warna dan ukuran, unggah logo (termasuk penolakan format dan ukuran berkas yang tidak "
     "sesuai), penambahan dan penyuntingan teks, penggeseran, pengubahan ukuran, dan pemutaran elemen "
     "langsung pada mockup, pemindahan elemen antar sisi depan dan belakang, penyimpanan desain dan "
     "pesanan ke basis data, pembuatan gambar mockup depan dan belakang, serta pengiriman pesanan melalui "
     "WhatsApp.")

para("Kedua, pengujian kebergunaan menggunakan System Usability Scale (SUS) sebagaimana saran dosen "
     "pembimbing. Kuesioner SUS terdiri atas sepuluh pernyataan berskala Likert lima tingkat yang diberikan "
     "kepada pemilik usaha dan sampel calon konsumen. Skor SUS dihitung sesuai pedoman standar dan "
     "d digunakan untuk menilai tingkat kebergunaan media interaktif yang dibangun.".replace("d digunakan", "digunakan"))

para("Persentase keberhasilan pengujian black box dihitung dengan membagi jumlah skenario yang berhasil "
     "dengan jumlah seluruh skenario, lalu mengalikannya dengan 100%.")

# ---------------------------------------------------------------
heading("6. Tambahan pada Sub-bab 3.5.2 — Autentikasi Pengelola", level=1)

para("Sesuai saran dosen pembimbing, mekanisme autentikasi diselaraskan dengan alur pesanan sebagai "
     "berikut. Pelanggan umum tidak perlu melakukan login sehingga seluruh fitur kustomisasi dan "
     "pemesanan dapat langsung diakses; data desain dan pesanan pelanggan disimpan pada basis data "
     "melalui API publik tanpa identitas akun. Login hanya dikhususkan bagi admin atau pengelola UMKM "
     "yang memerlukan akses untuk mengelola data produk serta melihat daftar pesanan dan hasil desain "
     "pelanggan. Autentikasi admin direncanakan menggunakan JSON Web Token (JWT) dengan kata sandi "
     "yang di-hash menggunakan Bcrypt, sehingga endpoint pengelolaan hanya dapat diakses setelah "
     "verifikasi token.")

# ---------------------------------------------------------------
heading("7. Respons terhadap Saran Dosen", level=1)
numbered("Instrumen pengujian kebergunaan ditambahkan dalam bentuk System Usability Scale (SUS) yang "
         "melibatkan pemilik UMKM dan sampel calon konsumen, sebagaimana diuraikan pada bagian 5 dokumen ini.")
numbered("Penyelarasan autentikasi dijelaskan pada bagian 6: pelanggan umum tanpa login dengan penyimpanan "
         "riwayat desain dan pesanan melalui API publik, sedangkan login JWT/Bcrypt dikhususkan bagi admin UMKM.")
numbered("Pemodelan visual ditulis sesuai implementasi saat ini, yaitu jaring poli prosedural dua sisi "
         "(BufferGeometry) yang menyerupai bentuk kantong plastik, bukan bidang datar PlaneGeometry. Struktur "
         "basis data telah menyediakan kolom model_file pada tabel products agar model .glb hasil pemodelan "
         "dapat dimuat pada pengembangan lanjutan tanpa mengubah skema.")

# ---------------------------------------------------------------
heading("8. Daftar Sumber Resmi untuk Sitasi Tambahan", level=1)
para("Sumber berikut disarankan untuk dikutip pada bagian perangkat lunak pendukung (silakan lengkapi "
     "detail edisi/tahun dari dokumentasi resmi):", italic=False)
bullet("Dokumentasi resmi React — react.dev")
bullet("Dokumentasi resmi Three.js — threejs.org/docs")
bullet("Dokumentasi React Three Fiber — r3f.docs.pmnd.rs")
bullet("Dokumentasi drei — drei.docs.pmnd.rs")
bullet("Dokumentasi Zustand — github.com/pmndrs/zustand")
bullet("Dokumentasi Express — expressjs.com")
bullet("Dokumentasi Node.js — nodejs.org/docs")
bullet("Dokumentasi MariaDB — mariadb.com/kb")
bullet("README mysql2 — github.com/sidorares/node-mysql2")
bullet("Dokumentasi Multer — github.com/expressjs/multer")
bullet("RFC 7519 — JSON Web Token (JWT), IETF")
bullet("Brooke, J. (1996). SUS: A Quick and Dirty Usability Scale. (rujukan standar SUS)")
bullet("Dokumentasi Tailwind CSS — tailwindcss.com/docs")

doc.save(OUT)
print("OK:", OUT)
