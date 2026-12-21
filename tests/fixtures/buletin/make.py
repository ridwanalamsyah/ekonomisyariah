"""Buat file Word contoh untuk tes unggah edisi buletin (python3 make.py)."""
import io, os
from docx import Document
from docx.shared import Inches
from PIL import Image

here = os.path.dirname(os.path.abspath(__file__))

def photo():
    buf = io.BytesIO()
    img = Image.new("RGB", (640, 400))
    for x in range(640):
        for y in range(0, 400, 4):
            img.putpixel((x, y), (20 + x // 5, 103, 94))
    img.save(buf, "PNG")
    buf.seek(0)
    return buf

d = Document()
d.add_heading("Zakat Produktif untuk UMKM Halal", level=1)
d.add_paragraph("Penulis: Ahmad Fauzi")
p = d.add_paragraph("Zakat produktif dapat menjadi modal usaha bagi mustahik. ")
p.add_run("Pendekatan ini").bold = True
p.add_run(" menggeser zakat dari konsumtif menjadi pemberdayaan jangka panjang bagi pelaku usaha kecil.")
d.add_heading("Peran Lembaga Amil", level=2)
d.add_paragraph("Lembaga amil perlu mendampingi penerima agar usaha berkelanjutan dan tercatat dengan baik.")
d.add_paragraph("Pendampingan usaha", style="List Bullet")
d.add_paragraph("Pencatatan keuangan sederhana", style="List Bullet")
d.add_picture(photo(), width=Inches(4))
d.add_paragraph("Dengan tata kelola yang baik, zakat produktif mendorong kemandirian ekonomi umat.")
d.save(os.path.join(here, "01-zakat-produktif.docx"))

d = Document()
d.add_heading("Wakaf Uang dan Pembiayaan Pendidikan", level=1)
d.add_paragraph("Wakaf uang memberi peluang baru untuk membiayai pendidikan tinggi secara berkelanjutan melalui pengelolaan nazir yang profesional.")
d.add_paragraph("Hasil investasi wakaf dapat disalurkan sebagai beasiswa tanpa mengurangi pokok wakaf yang terus terjaga.")
d.save(os.path.join(here, "02-wakaf-uang.docx"))
print("ok")
