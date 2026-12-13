# -*- coding: utf-8 -*-
"""Menghasilkan text/Diagram-UML-Skripsi.docx — penjelasan + kode Mermaid tiap diagram."""
from docx import Document
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_LINE_SPACING
from docx.shared import Pt, RGBColor

OUT = r"E:\plasticlove\text\Diagram-UML-Skripsi.docx"

doc = Document()

style = doc.styles["Normal"]
style.font.name = "Times New Roman"
style.font.size = Pt(12)
style.paragraph_format.line_spacing_rule = WD_LINE_SPACING.ONE_POINT_FIVE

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
        r.font.color.rgb = RGBColor(0, 0, 0)
    return h

def code_block(text):
    for line in text.split("\n"):
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.LEFT
        p.paragraph_format.space_before = Pt(0)
        p.paragraph_format.space_after = Pt(0)
        p.paragraph_format.line_spacing = 1.0
        r = p.add_run(line)
        r.font.name = "Courier New"
        r.font.size = Pt(9)
    doc.add_paragraph()

# ==================== ISI ====================
title = doc.add_paragraph()
title.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = title.add_run("DIAGRAM UML DAN ERD\nPerancangan Multimedia Interaktif untuk Kustomisasi Desain\nProduk Sablon Plastik Berbasis Web")
r.bold = True
r.font.size = Pt(14)

para("Dokumen ini berisi kode Mermaid untuk setiap diagram beserta penjelasan ringkasnya. "
     "Untuk merender, tempel kode ke https://mermaid.live atau gunakan Mermaid CLI. "
     "Setiap diagram disertai keterangan gambar yang dapat digunakan dalam laporan.", italic=True)

# ---------------------------------------------------------------
heading("1. Flowchart Alur Sistem", level=1)

para("Diagram ini menggambarkan alur kerja aplikasi dari perspektif pelanggan hingga pesanan diteruskan "
     "ke WhatsApp admin. Alur dimulai ketika pelanggan membuka aplikasi, memilih produk plastik, "
     "mengunggah logo, menambahkan teks, mengatur sisi dan posisi elemen, hingga mengklik tombol pesan. "
     "Sistem kemudian menangkap gambar mockup depan dan belakang, menyimpan desain beserta pesanan ke "
     "basis data, dan meneruskan gambar ke WhatsApp. Keterangan gambar yang dapat digunakan: "
     "\"Gambar 1.1 Flowchart Alur Sistem\".")

code_block(open(r"E:\plasticlove\docs\diagrams\01-flowchart-alur-sistem.mmd", encoding="utf-8").read())

# ---------------------------------------------------------------
heading("2. Use Case Diagram", level=1)

para("Diagram use case menampilkan dua aktor, yaitu pelanggan dan admin UMKM. Pelanggan tanpa login "
     "dapat mengakses seluruh fitur kustomisasi, sedangkan admin harus login terlebih dahulu untuk "
     "mengelola data produk dan pesanan. Relasi <<include>> menunjukkan bahwa use case tertentu wajib "
     "dilaksanakan sebelum use case lain, misalnya login sebelum mengelola produk. "
     "Keterangan gambar: \"Gambar 1.2 Use Case Diagram\".")

code_block(open(r"E:\plasticlove\docs\diagrams\02-usecase.mmd", encoding="utf-8").read())

# ---------------------------------------------------------------
heading("3. Activity Diagram: Desain dan Pemesanan", level=1)

para("Activity diagram ini menggambarkan aktivitas pelanggan, frontend Three.js, server Express, dan "
     "basis data MariaDB dalam satu diagram. Setiap kolom (subgraph) merepresentasikan aktor atau "
     "komponen sistem yang berbeda. Keputusan validasi berkas logo, pemilihan sisi elemen, dan "
     "tangkapan gambar mockup semuanya digambarkan di sini. "
     "Keterangan gambar: \"Gambar 1.3 Activity Diagram Desain dan Pemesanan\".")

code_block(open(r"E:\plasticlove\docs\diagrams\03-activity-desain-pesan.mmd", encoding="utf-8").read())

# ---------------------------------------------------------------
heading("4. Activity Diagram: Admin UMKM", level=1)

para("Activity diagram ini menggambarkan alur kerja admin mulai dari login menggunakan JWT, "
     "mengelola data produk dan pilihan warna/ukuran, hingga mengubah status pesanan dan mengunduh "
     "gambar mockup. Sistem memverifikasi kata sandi menggunakan Bcrypt sebelum menerbitkan token JWT "
     "yang dipakai untuk mengakses endpoint proteksi. "
     "Keterangan gambar: \"Gambar 1.4 Activity Diagram Admin UMKM\".")

code_block(open(r"E:\plasticlove\docs\diagrams\04-activity-admin.mmd", encoding="utf-8").read())

# ---------------------------------------------------------------
heading("5. Sequence Diagram: Pemesanan", level=1)

para("Sequence diagram ini menampilkan urutan pesan antarobjek saat pelanggan mengklik tombol pesan. "
     "Dimulai dari pengambilan gambar mockup via WebGL, pengiriman multipart ke Express, penyimpanan ke "
     "MariaDB, hingga pengiriman ke WhatsApp. Keputusan penggunaan Web Share API atau fallback "
     "mengunduh file juga digambarkan. "
     "Keterangan gambar: \"Gambar 1.5 Sequence Diagram Pemesanan\".")

code_block(open(r"E:\plasticlove\docs\diagrams\05-sequence-pemesanan.mmd", encoding="utf-8").read())

# ---------------------------------------------------------------
heading("6. Class Diagram", level=1)

para("Class diagram ini menggambarkan struktur kelas dalam kode sumber aplikasi, mencakup model data "
     "(Product, DesignElement, ElementTransform), store Zustand (DesignStore, ViewerStore), utilitas "
     "rendering (FrontTexture, PouchGeometry), komponen (ProductMesh, OrderSummary), layanan API "
     "(ApiClient), serta router backend (DesignRoutes, OrderRoutes, ProductRoutes). "
     "Relasi antarkelas ditampilkan dengan notasi UML standar. "
     "Keterangan gambar: \"Gambar 1.6 Class Diagram\".")

code_block(open(r"E:\plasticlove\docs\diagrams\06-class-diagram.mmd", encoding="utf-8").read())

# ---------------------------------------------------------------
heading("7. Entity Relationship Diagram (ERD)", level=1)

para("ERD ini menggambarkan lima tabel dalam basis data plasticlove: products, product_options, "
     "designs, design_elements, dan orders. Relasi satu-ke-banyak digambarkan dengan notasi crow's foot. "
     "Setiap kolom lengkap dengan tipe datanya. "
     "Keterangan gambar: \"Gambar 1.7 Entity Relationship Diagram\".")

code_block(open(r"E:\plasticlove\docs\diagrams\07-erd.mmd", encoding="utf-8").read())

doc.save(OUT)
print("OK:", OUT)
