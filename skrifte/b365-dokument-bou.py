import json, sys
from docx import Document
from docx.shared import Pt, RGBColor, Cm
from docx.enum.text import WD_BREAK
d = json.load(open(sys.argv[1]))
doc = Document()
for s in doc.sections:
    s.left_margin = s.right_margin = Cm(2.2); s.top_margin = s.bottom_margin = Cm(2)
st = doc.styles['Normal']; st.font.name = 'Calibri'; st.font.size = Pt(12)
st.paragraph_format.space_after = Pt(6); st.paragraph_format.line_spacing = 1.18
GROEN = RGBColor(0x3F, 0x55, 0x37); GRYS = RGBColor(0x77, 0x70, 0x68)
for n, k in (('Heading 1', 20), ('Heading 2', 15), ('Heading 3', 12.5)):
    h = doc.styles[n]; h.font.color.rgb = GROEN; h.font.size = Pt(k); h.font.name = 'Calibri'

def p(t, vet=False, kursief=False, kleur=None, grootte=None):
    para = doc.add_paragraph(); r = para.add_run(t); r.bold = vet; r.italic = kursief
    if kleur: r.font.color.rgb = kleur
    if grootte: r.font.size = Pt(grootte)
    return para
def kyk(t):
    para = doc.add_paragraph(); r = para.add_run('Kyk hiervoor: '); r.bold = True; para.add_run(t)
def nota(t): p(t, kursief=True, kleur=GRYS, grootte=10)
def nuweBladsy(h):
    # 'n Bladsybreuk OP die opskrif, nie 'n aparte breuk nie: 'n los breuk aan
    # die einde van 'n vol bladsy het leë bladsye in die PDF gelaat.
    h.paragraph_format.page_break_before = True
    return h
def woorde(*ts): return sum(len(str(t or '').split()) for t in ts)

doc.add_heading('Lees die hele Bybel in 365 dae', 0)
p('Die begeleiding vir Dag 1 tot 7, woord vir woord soos dit tans in die program verskyn (hersien 31 Desember 2026)', vet=True)
nota(f"Hierdie dokument is outomaties uit die program se eie inhoudslêer gemaak (public/b365/begeleiding.json, weergawe {d['weergawe']}), "
     "sodat dit presies dieselfde woorde bevat as wat 'n leser op die skerm sien. Niks is opgesom of weggelaat nie. "
     "Die grys skuinsdruk-notas soos hierdie een staan NIE in die program nie; dit sê net waar elke stuk op die skerm wys. "
     "Die Bybelteks self kom uit die Getroue Afrikaanse Bybel en is nie hier ingesluit nie.")

doc.add_heading('Hoe dit op die skerm lyk', 2)
for t in [
    "In die gewone Bybel is daar net 'n klein knoppie “365-dae-leesplan” regs bo. Dit maak die leesplan op vandag se dagblad oop.",
    "Die dagblad wys bo-aan “Dag N van 365”, die dag se opskrif en die leestyd. Is iemand lank weg, staan die welkom daaronder. Dan kom die groot groen knoppie (Begin Dag N / Lees verder), die Skrifgedeeltes, “Kyk hiervoor”, “Meer opsies”, en heel onder die begeleiding.",
    "Die begeleiding staan toegevou onder “Hoekom lees ons dit saam?” (op Dag 6: “Kyk 'n bietjie nader”). Wie dit oopmaak, sien die lering, “Doen dit vandag”, “Gebed” en, net waar nodig, “Help my verstaan”. Dieselfde begeleiding staan ook toegevou op die skerm ná die dag klaar is. Niemand hoef iets daarvan te lees om verder te lees nie.",
    "Elke vraag onder “Help my verstaan” is 'n knoppie; die verduideliking wys eers wanneer 'n mens daarop druk.",
    "'n Boekinleiding wys bo-aan die eerste hoofstuk van die boek, op die dag waar die boek die eerste keer gelees word, toegevou onder “Oor die boek …”.",
    "Die terugblik is opsioneel: dit word aangebied ná Dag 7 is klaar.",
]:
    doc.add_paragraph(t, style='List Bullet')

per = [(x['dag'], len(x.get('help') or [])) for x in d['dae']]
doc.add_heading('Help my verstaan: hoeveel vrae', 2)
p(f"Oor die sewe dae staan daar {sum(n for _, n in per)} vrae onder “Help my verstaan”: "
  + '; '.join(f"Dag {dg}: {n}" for dg, n in per) + '. Hierdie getal word outomaties uit die inhoudslêer getel.')

doc.add_heading('Die boekinleidings', 1)
for k in ('GEN', 'LEV', 'MAT'):
    b = d['boeke'][k]
    doc.add_heading(f"Oor die boek {b['naam']}", 2)
    nota(f"Wys bo-aan {b['naam']} 1, op Dag {d['inleidingDag'][k]}.")
    p(b['teks'])
    if b.get('kyk'): kyk(b['kyk'])

for x in d['dae']:
    nuweBladsy(doc.add_heading(f"Dag {x['dag']} van 365", 1))
    p(x['titel'], vet=True, grootte=15)
    if x['leestyd']: p(x['leestyd'], kleur=GRYS)
    hw = woorde(*[h['kop'] + ' ' + h['teks'] for h in x.get('help', [])])
    nota(f"Woordtelling (net vir jou beoordeling): {woorde(x['kyk'], x['verband']['teks'], x['doen'], x['gebed'])} woorde in Kyk hiervoor, {x['kop']}, Doen dit vandag en die gebed saam"
         + (f"; Help my verstaan (opsioneel) {hw}." if hw else "; geen Help my verstaan vandag nie."))
    doc.add_heading('Die Skrifgedeeltes vir vandag', 3)
    for g in x['gedeeltes']:
        doc.add_paragraph(f"{g['naam']}  ({g['afd']})", style='List Bullet')
    nota('Op die oorspronklike rooster én die nuwe rooster is hierdie dag dieselfde gedeeltes, dus kry albei dieselfde begeleiding.' if x['opV2']
         else 'Hierdie begeleiding wys net op die oorspronklike rooster.')
    if x.get('kyk'): kyk(x['kyk'])
    nota('“Kyk hiervoor” staan oop op die dagblad. Alles hieronder is toegevou onder een opskrif; wie dit nooit oopmaak nie, mis niks van die dag se leeswerk nie.')
    doc.add_heading(x['kop'], 2)
    v = x['verband']
    for para in v['teks'].split('\n\n'): p(para)
    doc.add_heading('Doen dit vandag', 3); p(x['doen'])
    doc.add_heading('Gebed', 3); p(x['gebed'], kursief=True)
    if x.get('help'):
        doc.add_heading('Help my verstaan', 3)
        nota('Opsioneel en toegevou: elke vraag is ’n knoppie; die verduideliking wys eers wanneer ’n mens daarop druk.')
        for h in x['help']:
            k = p(h['kop'], vet=True); k.paragraph_format.keep_with_next = True   # die vraag bly by sy antwoord
            a = p(h['teks']); a.paragraph_format.keep_together = True


t = d['terugblik']['1']
nuweBladsy(doc.add_heading('Die weeklikse terugblik ná Dag 7', 1))
nota('Opsioneel: dit word aangebied wanneer Dag 7 klaar is.')
doc.add_heading(t['titel'], 2)
p(t['ontdekking'])
p(t['vraag'], vet=True)
doc.save(sys.argv[2])
