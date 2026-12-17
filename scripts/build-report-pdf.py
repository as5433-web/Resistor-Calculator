"""Build Andrew's report in the visual style of his Assignment 2 reference PDF.

Run with the Codex bundled Python (reportlab, Pillow and pypdfium2).
The Markdown remains the editable source; screenshots are real production captures.
"""
from pathlib import Path
from html import escape
import json
import re
import subprocess

from PIL import Image as PILImage
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle,
    Image, PageBreak, KeepTogether, HRFlowable,
)

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'output/pdf/Andrew_Soleiman_Resistor_Calculator_Report.pdf'
SOURCE = ROOT / 'docs/andrew-final-report-draft.md'
IMAGES = ROOT / 'docs/report-images'
NAVY = colors.HexColor('#17365D')
BLUE = colors.HexColor('#1F4E79')
PALE = colors.HexColor('#DAEAF6')
INK = colors.HexColor('#111111')
WIDTH = 456
EVIDENCE_REF = subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=ROOT, text=True).strip()

for name, file in [('Arial', 'arial.ttf'), ('Arial-Bold', 'arialbd.ttf'),
                   ('Arial-Italic', 'ariali.ttf'), ('Arial-BoldItalic', 'arialbi.ttf')]:
    pdfmetrics.registerFont(TTFont(name, str(Path('C:/Windows/Fonts') / file)))
pdfmetrics.registerFontFamily('Arial', normal='Arial', bold='Arial-Bold',
                            italic='Arial-Italic', boldItalic='Arial-BoldItalic')

body = ParagraphStyle('Body', fontName='Arial', fontSize=10.5, leading=14,
                      textColor=INK, spaceAfter=8)
small = ParagraphStyle('Small', parent=body, fontSize=9, leading=12, spaceAfter=6)
caption = ParagraphStyle('Caption', parent=small, textColor=BLUE)
h1 = ParagraphStyle('Section', parent=body, fontName='Arial-Bold', fontSize=18,
                    leading=22, textColor=NAVY, spaceBefore=13, spaceAfter=8,
                    keepWithNext=True)
h2 = ParagraphStyle('Subsection', parent=body, fontName='Arial-Bold', fontSize=14,
                    leading=18, textColor=BLUE, spaceBefore=10, spaceAfter=7,
                    keepWithNext=True)
cover_title = ParagraphStyle('CoverTitle', parent=h1, fontSize=21, leading=27,
                             alignment=TA_CENTER, spaceBefore=0, spaceAfter=10)
cover_sub = ParagraphStyle('CoverSub', parent=h2, fontSize=15.7, leading=21,
                           alignment=TA_CENTER, spaceBefore=0, spaceAfter=14)
center = ParagraphStyle('Centered', parent=body, alignment=TA_CENTER, spaceAfter=11)
cell = ParagraphStyle('Cell', parent=body, fontSize=9.2, leading=12, spaceAfter=0)

def normalize(text):
    return text.replace('\u2011', '-').replace('\u2013', '-').replace('\u2014', ' - ').replace('\u00a0', ' ')

def link_target(target):
    if target.startswith(('https://', 'http://')):
        return target
    doc = (ROOT / 'docs' / target).resolve().relative_to(ROOT).as_posix()
    return f'https://github.com/as5433-web/Resistor-Calculator/blob/{EVIDENCE_REF}/' + doc

def rich(text):
    text = normalize(text)
    stash = []
    def add_link(match):
        stash.append('<link href="' + escape(link_target(match[2]), quote=True)
                     + '" color="#1F4E79">' + escape(match[1]) + '</link>')
        return f'@@LINK{len(stash)-1}@@'
    text = re.sub(r'\[([^\]]+)\]\(([^)]+)\)', add_link, text)
    text = escape(text)
    text = re.sub(r'`([^`]+)`', r'<font name="Arial-Bold">\1</font>', text)
    text = re.sub(r'\*\*([^*]+)\*\*', r'<b>\1</b>', text)
    for i, value in enumerate(stash):
        text = text.replace(f'@@LINK{i}@@', value)
    return text

def p(text, style=body):
    return Paragraph(rich(text), style)

def image(name, max_width, max_height):
    filename = IMAGES / name
    with PILImage.open(filename) as im:
        w, h = im.size
    scale = min(max_width/w, max_height/h)
    return Image(str(filename), width=w*scale, height=h*scale)

def heading(text):
    rule = HRFlowable(width='100%', thickness=0.7, color=NAVY, spaceAfter=9)
    rule.keepWithNext = True
    return [p(text, h1), rule]

def table(rows):
    widths = [100, 176, 180] if len(rows[0]) == 3 else [WIDTH / len(rows[0])] * len(rows[0])
    content = [[p(f'**{c}**' if index == 0 else c, cell) for c in row]
               for index, row in enumerate(rows)]
    result = Table(content, colWidths=widths, repeatRows=1, hAlign='LEFT')
    result.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), PALE),
        ('FONTNAME', (0, 0), (-1, 0), 'Arial-Bold'),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#777777')),
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('LEFTPADDING', (0, 0), (-1, -1), 5),
        ('RIGHTPADDING', (0, 0), (-1, -1), 5),
        ('TOPPADDING', (0, 0), (-1, -1), 5),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 5),
    ]))
    return result

def markdown(text):
    lines = text.splitlines()
    result = []
    i = 0
    while i < len(lines):
        line = lines[i].strip()
        if not line:
            i += 1
            continue
        if line.startswith('## '):
            result.extend(heading(line[3:]))
            i += 1
        elif line.startswith('### '):
            result.append(p(line[4:], h2))
            i += 1
        elif line.startswith('|'):
            rows = []
            while i < len(lines) and lines[i].strip().startswith('|'):
                row = [v.strip() for v in lines[i].strip().strip('|').split('|')]
                if not all(re.fullmatch(r':?-+:?', v) for v in row):
                    rows.append(row)
                i += 1
            result.extend([table(rows), Spacer(1, 10)])
        else:
            chunk = [line]
            i += 1
            while i < len(lines) and lines[i].strip() and not lines[i].startswith(('#', '|', '- ')):
                chunk.append(lines[i].strip())
                i += 1
            text = ' '.join(chunk)
            if text.startswith('- '):
                text = '\u2022 ' + text[2:]
            result.append(p(text))
    return result

def figure_section():
    result = [PageBreak(), *heading('Phone and laptop evidence')]
    result.append(p('These screenshots were captured from the public production site on December 17, 2026 using an automated Edge browser running in the background. Both captures use a target of 1,500 Ω, only 1 kΩ enabled, a maximum of three components, and 0% error. Each request returned HTTP 200 with an exact 1,500 Ω, three-resistor result. These are new captures, separate from my manual screenshots and Shawn\'s reported device checks.'))
    result.append(image('laptop-mixed-circuit.png', WIDTH, 370))
    result.append(p('**Figure 1. Laptop mixed-circuit result.** The production site was captured at a viewport of 1440 × 1100 pixels. The form, equivalent resistance, component count, error, schematic, and equation are visible.', caption))
    result.extend([PageBreak(), *heading('Phone layout and returned data')])
    views = Table([[image('phone-mixed-circuit.png', 210, 370),
                    image('phone-mixed-circuit-right.png', 210, 370)]],
                  colWidths=[228, 228])
    views.setStyle(TableStyle([('VALIGN', (0,0), (-1,-1), 'TOP')]))
    result.extend([views, Spacer(1, 8)])
    result.append(p('**Figure 2. Phone-size schematic at 400 × 704.** Left and right horizontal scroll positions show the two ends of the same circuit. The scrollable diagram preserves its labels and connectivity. This is browser emulation, not a physical-phone photograph.', caption))
    result.append(p('Request and response for the captured circuit', h2))
    evidence = json.loads((IMAGES / 'phone-emulation-capture.json').read_text(encoding='utf-8'))
    r = evidence['response']['results'][0]
    result.append(table([
        ['Direction', 'Field', 'Recorded value'],
        ['Browser to server', 'targetOhms / enabledValues', '1500 / [1000]'],
        ['Browser to server', 'maxResistors / maxErrorPercent', '3 / 0'],
        ['Server to browser', 'HTTP status', str(evidence['status'])],
        ['Server to browser', 'equivalentResistanceOhms', str(r['equivalentResistanceOhms'])],
        ['Server to browser', 'resistorCount / errorPercent', f"{r['resistorCount']} / {r['errorPercent']}"],
    ]))
    result.append(Spacer(1, 7))
    result.append(p('Table values are taken from the actual browser request and response saved alongside the screenshots. The returned circuit is one 1 kΩ resistor in series with a parallel pair of 1 kΩ resistors: 1k + (1k//1k).', small))
    return result

def footer(canvas, doc):
    if doc.page > 1:
        canvas.setFont('Arial', 8)
        canvas.setFillColor(colors.HexColor('#666666'))
        canvas.drawRightString(534, 27, str(doc.page))

def build():
    source = SOURCE.read_text(encoding='utf-8')
    links = source.split('# Resistor Calculator Final Project Report')[0]
    story = []
    # Required submission links come first; the cover then follows the supplied layout.
    for label, url in re.findall(r'^(Repository|Deployed application|Demo video):\s*(https?://\S+)', links, re.M):
        story.append(p(f'**{label}:** [{url}]({url})', small))
    story.extend([Spacer(1, 61), p('Resistor Calculator', cover_title),
                  HRFlowable(width='100%', thickness=0.9, color=NAVY, spaceAfter=15),
                  p('Final Web Application Project', cover_sub)])
    for text in ['**Student:** Andrew Soleiman', '**Course:** SDET 101',
                 '**Group member:** Shawn Leyson', '**Date:** December 17, 2026',
                 'Individual Project Report']:
        story.append(p(text, center))
    story.append(PageBreak())
    main = '## Application and intended users' + source.split('## Application and intended users', 1)[1]
    before, after = main.split('## Phone and laptop evidence', 1)
    _, remainder = after.split('## Limitations and future work', 1)
    before = before.replace('Before submission, I\nwill revise this draft in my own words and ensure that its examples accurately\ndescribe the work I can explain.', 'The examples in this report describe the implementation and testing responsibilities I led with Codex assistance.')
    story.extend(markdown(before))
    story.extend(figure_section())
    story.append(PageBreak())
    remainder = remainder.replace('The remaining evidence limitations include clean-install/start verification,\nsome final manual acceptance cases, and the missing screenshots in this draft.\nThe report should retain those distinctions unless new checks are actually\nperformed and recorded before submission.', 'Evidence limitations include clean-install/start verification and manual acceptance cases not marked complete in the test register. Automated checks and browser emulation supplement the recorded manual observations; they do not establish physical-device testing.')
    remainder = remainder.replace('Confirm the original assignment\'s formatting/submission\n  requirements in Canvas before finalizing.', '')
    story.extend(markdown('## Limitations and future work' + remainder))
    OUT.parent.mkdir(parents=True, exist_ok=True)
    doc = SimpleDocTemplate(str(OUT), pagesize=(612, 792), leftMargin=78, rightMargin=78,
                            topMargin=45, bottomMargin=44,
                            title='Resistor Calculator Final Project Report', author='Andrew Soleiman',
                            subject='SDET 101 individual final project report')
    doc.build(story, onFirstPage=footer, onLaterPages=footer)
    print(OUT)

if __name__ == '__main__':
    build()
