# -*- coding: utf-8 -*-
"""Menghasilkan text/Diagram-UML-Simple.docx — diagram versi ringkas + kodenya."""
from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_LINE_SPACING
from docx.shared import Pt, RGBColor

OUT = r"E:\plasticlove\text\Diagram-UML-Simple.docx"
SRC = r"E:\plasticlove\docs\diagrams-simple"

doc = Document()
style = doc.styles["Normal"]
style.font.name = "Times New Roman"
style.font.size = Pt(12)
style.paragraph_format.line_spacing_rule = WD_LINE_SPACING.ONE_POINT_FIVE

def para(text, italic=False, justify=True):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY if justify else WD_ALIGN_PARAGRAPH.CENTER
    r = p.add_run(text)
    r.italic = italic
    return p

def heading(text):
    h = doc.add_heading(text, level=1)
    for r in h.runs:
        r.font.name = "Times New Roman"
        r.font.color.rgb = RGBColor(0, 0, 0)

def code_block(text):
    for line in text.split("\n"):
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(0)
        p.paragraph_format.space_after = Pt(0)
        p.paragraph_format.line_spacing = 1.0
        r = p.add_run(line)
        r.font.name = "Courier New"
        r.font.size = Pt(9)
    doc.add_paragraph()

sections = [
    ("1. Flowchart Alur Sistem", "Alur inti dari membuka aplikasi hingga pesanan diteruskan ke WhatsApp. Keterangan: \"Gambar X.X Flowchart Alur Sistem\".", "01-flowchart.mmd"),
    ("2. Use Case Diagram", "Dua aktor: pelanggan tanpa login dan admin UMKM dengan login. Keterangan: \"Gambar X.X Use Case Diagram\".", "02-usecase.mmd"),
    ("3. Activity Diagram Desain dan Pemesanan", "Aktivitas inti pelanggan, sistem, dan WhatsApp. Keterangan: \"Gambar X.X Activity Diagram\".", "03-activity-desain.mmd"),
    ("4. Activity Diagram Admin", "Alur admin dari login hingga memproses pesanan. Keterangan: \"Gambar X.X Activity Diagram Admin\".", "04-activity-admin.mmd"),
    ("5. Sequence Diagram Pemesanan", "Urutan pesan saat pelanggan menekan tombol pesan. Keterangan: \"Gambar X.X Sequence Diagram Pemesanan\".", "05-sequence.mmd"),
    ("6. Class Diagram", "Kelas inti aplikasi. Keterangan: \"Gambar X.X Class Diagram\".", "06-class.mmd"),
    ("7. ERD", "Empat tabel inti beserta relasinya. Keterangan: \"Gambar X.X Entity Relationship Diagram\".", "07-erd.mmd"),
]

title = doc.add_paragraph()
title.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = title.add_run("DIAGRAM UML — VERSI RINGKAS\nPerancangan Multimedia Interaktif untuk Kustomisasi Desain\nProduk Sablon Plastik Berbasis Web")
r.bold = True
r.font.size = Pt(14)
para("Tempel kode pada https://mermaid.live (atau ekstensi Mermaid di VS Code) untuk menggambar.", italic=True)

for h, desc, fname in sections:
    heading(h)
    para(desc)
    code_block(open(f"{SRC}\\{fname}", encoding="utf-8").read())

doc.save(OUT)
print("OK:", OUT)
