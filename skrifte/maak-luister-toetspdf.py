"""Maak die oudioboek-toets se PDF uit die nagemaakte boek (luisterToetsBoek.mjs).

    node -e "import('./src/data/luisterToetsBoek.mjs').then(m=>process.stdout.write(JSON.stringify(m.maakBoek().bladsye)))" > /tmp/boek.json
    python3 skrifte/maak-luister-toetspdf.py /tmp/boek.json src/data/toetsdata/luister-toetsboek.pdf

Elke reël word op presies sy plek en in sy grootte geteken, met 'n egte
lettertipe (DejaVu, vir ê, ë en die aandagstreep). Die toets lees dit dan met
pdf.js terug en eis dieselfde uitslag as die nagemaakte bladsye."""
import json, sys
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

pdfmetrics.registerFont(TTFont('DejaVu', '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'))
bladsye = json.load(open(sys.argv[1]))
c = canvas.Canvas(sys.argv[2], pagesize=(600, 800), invariant=1)
c.setTitle('Toetsboek'); c.setAuthor('toets'); c.setCreator('toets')
for b in bladsye:
    for r in b['reels']:
        h = r['h']
        c.setFont('DejaVu', h)
        basis = b['hoogte'] - r['y'] - h
        teks = r['teks']
        breedte = pdfmetrics.stringWidth(teks, 'DejaVu', h)
        # Uitgevul: rek die woordspasies tot die reël se breedte, soos 'n boek.
        if r['w'] >= 469 and ' ' in teks and breedte < r['w']:
            t = c.beginText(r['x'], basis)
            t.setFont('DejaVu', h)
            t.setWordSpace((r['w'] - breedte) / teks.count(' '))
            t.textOut(teks)
            c.drawText(t)
        else:
            c.drawString(r['x'], basis, teks)
    c.showPage()
c.save()
