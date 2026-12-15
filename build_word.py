import re
from pathlib import Path
from docx import Document
from docx.shared import Cm, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT, WD_ROW_HEIGHT_RULE
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

ROOT = Path.cwd()
source = ROOT / 'Пояснительная_записка_Услуги_Оша.md'
output = ROOT / 'Пояснительная_записка_Услуги_Оша_итог.docx'
lines = source.read_text(encoding='utf-8').splitlines()
doc = Document()
sec = doc.sections[0]
sec.page_width, sec.page_height = Cm(21), Cm(29.7)
sec.left_margin, sec.right_margin = Cm(3), Cm(1.5)
sec.top_margin, sec.bottom_margin = Cm(2), Cm(2)
sec.different_first_page_header_footer = True

def set_font(style, name='Times New Roman', size=14, bold=None, color=None):
    style.font.name = name
    style._element.rPr.rFonts.set(qn('w:eastAsia'), name)
    style.font.size = Pt(size)
    if bold is not None: style.font.bold = bold
    if color: style.font.color.rgb = RGBColor(*color)

normal = doc.styles['Normal']
set_font(normal)
normal.paragraph_format.line_spacing = 1.5
normal.paragraph_format.space_before = Pt(0)
normal.paragraph_format.space_after = Pt(0)
normal.paragraph_format.first_line_indent = Cm(1.25)
for key, size in [('Title',18),('Heading 1',16),('Heading 2',14),('Heading 3',14)]:
    st=doc.styles[key]
    set_font(st,size=size,bold=True,color=(0,0,0))
    st.paragraph_format.first_line_indent=Cm(0)
    st.paragraph_format.keep_with_next=True
    st.paragraph_format.space_before=Pt(12 if key!='Title' else 0)
    st.paragraph_format.space_after=Pt(6)
    st.paragraph_format.line_spacing=1.15
doc.styles['Title'].paragraph_format.alignment=WD_ALIGN_PARAGRAPH.CENTER
for key in ('List Bullet','List Number'):
    st=doc.styles[key]
    set_font(st,size=14)
    st.paragraph_format.line_spacing=1.5
    st.paragraph_format.space_after=Pt(0)

def shade(cell, fill):
    pr=cell._tc.get_or_add_tcPr(); shd=OxmlElement('w:shd'); shd.set(qn('w:fill'),fill); pr.append(shd)
def borders(table):
    tblPr=table._tbl.tblPr
    b=OxmlElement('w:tblBorders')
    for edge in ('top','left','bottom','right','insideH','insideV'):
        e=OxmlElement('w:'+edge); e.set(qn('w:val'),'single'); e.set(qn('w:sz'),'4'); e.set(qn('w:color'),'C8D0D8'); b.append(e)
    tblPr.append(b)
def add_page_field(p):
    fld=OxmlElement('w:fldSimple'); fld.set(qn('w:instr'),'PAGE'); p._p.append(fld)

footer=sec.footer.paragraphs[0]
footer.alignment=WD_ALIGN_PARAGRAPH.CENTER
run=footer.add_run(); run.font.name='Times New Roman'; run.font.size=Pt(10); add_page_field(footer)
sec.first_page_footer.paragraphs[0].text=''

def cover_line(text, size=14, bold=False, before=0, after=0):
    p=doc.add_paragraph(); p.alignment=WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.first_line_indent=Cm(0); p.paragraph_format.line_spacing=1.15
    p.paragraph_format.space_before=Pt(before); p.paragraph_format.space_after=Pt(after)
    r=p.add_run(text); r.bold=bold; r.font.name='Times New Roman'; r._element.get_or_add_rPr().rFonts.set(qn('w:eastAsia'),'Times New Roman'); r.font.size=Pt(size)
    return p

cover_line('[Полное наименование образовательной организации]',14,True)
cover_line('[Наименование факультета / института]')
cover_line('[Наименование кафедры]',after=70)
cover_line('ПОЯСНИТЕЛЬНАЯ ЗАПИСКА',16,True)
cover_line('к курсовой работе',14,True,after=18)
cover_line('по дисциплине: [Наименование дисциплины]',14,False,after=14)
cover_line('на тему:',14,False,after=6)
cover_line('«Информационная система поиска и заказа бытовых услуг города Ош («Услуги Оша»)»',14,True,after=64)
for txt in ('Выполнил(а): студент(ка) группы [номер группы]', '[ФИО студента]', 'Руководитель: [должность, ФИО преподавателя]'):
    p=doc.add_paragraph(); p.alignment=WD_ALIGN_PARAGRAPH.RIGHT; p.paragraph_format.first_line_indent=Cm(0); p.paragraph_format.line_spacing=1.15; p.paragraph_format.space_after=Pt(4)
    r=p.add_run(txt); r.font.name='Times New Roman'; r._element.get_or_add_rPr().rFonts.set(qn('w:eastAsia'),'Times New Roman'); r.font.size=Pt(14)
cover_line('[Город] — 2026',14,False,before=65)
doc.add_page_break()

def add_toc_field():
    p=doc.add_paragraph(); p.paragraph_format.first_line_indent=Cm(0)
    r=OxmlElement('w:fldSimple'); r.set(qn('w:instr'),'TOC \\o "1-3" \\h \\z \\u'); p._p.append(r)
    # Word updates this field on open when updateFields is enabled below.

def add_screenshot_slots():
    doc.add_paragraph('Места для скриншотов пользовательского интерфейса',style='Heading 3')
    slots=[
        ('Главная страница', 'index.html'),
        ('Каталог бытовых услуг', 'catalog.html'),
        ('Профиль исполнителя', 'provider.html'),
        ('Форма входа', 'login.html'),
        ('Форма регистрации', 'register.html'),
        ('Кабинет заказчика', 'customer.html'),
        ('Панель исполнителя', 'provider-dashboard.html'),
        ('Панель администратора', 'admin.html'),
        ('Swagger UI', '/swagger'),
    ]
    for n,(caption,ref) in enumerate(slots,5):
        t=doc.add_table(rows=1,cols=1); t.alignment=WD_TABLE_ALIGNMENT.CENTER; t.autofit=False; borders(t)
        cell=t.cell(0,0); cell.width=Cm(16.4); cell.vertical_alignment=WD_CELL_VERTICAL_ALIGNMENT.CENTER; shade(cell,'F8FAFC')
        row=t.rows[0]; row.height=Cm(4.5); row.height_rule=WD_ROW_HEIGHT_RULE.AT_LEAST
        p=cell.paragraphs[0]; p.alignment=WD_ALIGN_PARAGRAPH.CENTER; p.paragraph_format.first_line_indent=Cm(0); p.paragraph_format.line_spacing=1.1
        r=p.add_run('МЕСТО ДЛЯ СКРИНШОТА\n'); r.bold=True; r.font.size=Pt(11); r.font.color.rgb=RGBColor(110,120,130)
        r=p.add_run(f'{caption} ({ref})'); r.font.size=Pt(10); r.italic=True; r.font.color.rgb=RGBColor(110,120,130)
        cp=doc.add_paragraph(); cp.alignment=WD_ALIGN_PARAGRAPH.CENTER; cp.paragraph_format.first_line_indent=Cm(0); cp.paragraph_format.line_spacing=1.0; cp.paragraph_format.space_after=Pt(8)
        cr=cp.add_run(f'Рисунок {n} — {caption}'); cr.font.name='Times New Roman'; cr.font.size=Pt(12)

def add_inline(p, text, base_size=14, mono=False):
    # Remove Markdown links while keeping their human-readable labels; retain explicit URLs.
    text=re.sub(r'\[([^\]]+)\]\(([^)]+)\)',r'\1 (\2)',text)
    text=text.replace('  ',' ')
    parts=re.split(r'(\*\*.*?\*\*|`[^`]+`|\*[^*]+\*)',text)
    for part in parts:
        if not part: continue
        bold=part.startswith('**') and part.endswith('**')
        italic=part.startswith('*') and part.endswith('*') and not bold
        code=part.startswith('`') and part.endswith('`')
        content=part[2:-2] if bold else part[1:-1] if italic or code else part
        r=p.add_run(content); r.bold=bold; r.italic=italic
        r.font.name='Consolas' if code or mono else 'Times New Roman'
        r._element.get_or_add_rPr().rFonts.set(qn('w:eastAsia'), r.font.name)
        r.font.size=Pt(9 if code else base_size)

def add_table(block):
    rows=[]
    for raw in block:
        cells=[c.strip() for c in raw.strip().strip('|').split('|')]
        if cells and all(re.fullmatch(r':?-{3,}:?',c.replace(' ','')) for c in cells): continue
        rows.append(cells)
    if not rows:return
    ncols=max(map(len,rows)); t=doc.add_table(rows=0,cols=ncols); t.alignment=WD_TABLE_ALIGNMENT.CENTER; t.autofit=True
    t.style='Table Grid'; borders(t)
    for ri,row in enumerate(rows):
        cells=t.add_row().cells
        for j in range(ncols):
            c=cells[j]; c.vertical_alignment=WD_CELL_VERTICAL_ALIGNMENT.TOP
            c.text=''
            p=c.paragraphs[0]; p.paragraph_format.first_line_indent=Cm(0); p.paragraph_format.line_spacing=1.05; p.paragraph_format.space_after=Pt(1)
            add_inline(p,row[j] if j<len(row) else '', 11)
            for r in p.runs:r.font.size=Pt(11); r.font.name='Times New Roman'; r._element.get_or_add_rPr().rFonts.set(qn('w:eastAsia'),'Times New Roman')
            if ri==0:
                shade(c,'1E5CBE')
                for r in p.runs:r.bold=True; r.font.color.rgb=RGBColor(255,255,255)
            elif ri%2==0: shade(c,'F0F4F8')
    # Prevent header row from splitting away from the first record.
    trPr=t.rows[0]._tr.get_or_add_trPr(); rep=OxmlElement('w:tblHeader'); rep.set(qn('w:val'),'true'); trPr.append(rep)
    doc.add_paragraph().paragraph_format.space_after=Pt(2)

def add_code(block):
    for line in block:
        p=doc.add_paragraph(); p.paragraph_format.left_indent=Cm(.45); p.paragraph_format.right_indent=Cm(.2); p.paragraph_format.first_line_indent=Cm(0); p.paragraph_format.line_spacing=1.0; p.paragraph_format.space_after=Pt(0)
        p.paragraph_format.keep_together=True
        r=p.add_run(line or ' '); r.font.name='Consolas'; r._element.get_or_add_rPr().rFonts.set(qn('w:eastAsia'),'Consolas'); r.font.size=Pt(8)

title_header=next((n for n,x in enumerate(lines) if x.strip()=='## Титульный лист'),-1)
title_end=next((n for n in range(title_header+1,len(lines)) if lines[n].strip()=='---'),-1) if title_header>=0 else -1
lines=lines[title_end+1:] if title_end>=0 else lines
in_code=False; code=[]; i=0; in_toc=False; screenshots_added=False
while i<len(lines):
    line=lines[i]
    if line.strip().startswith('```'):
        if in_code: add_code(code); code=[]; in_code=False
        else: in_code=True
        i+=1; continue
    if in_code: code.append(line); i+=1; continue
    if not line.strip() or line.strip()=='<br><br>' or line.strip()=='<br><br><br>':
        i+=1; continue
    if in_toc and line.strip()!='---':
        i+=1; continue
    if line.strip()=='---':
        if in_toc:
            doc.add_page_break(); in_toc=False
        i+=1; continue
    if line.startswith('|'):
        block=[]
        while i<len(lines) and lines[i].startswith('|'): block.append(lines[i]); i+=1
        add_table(block); continue
    if line.startswith('# '):
        text=line[2:].strip()
        if text.startswith('Глава ') or text in ('Заключение','Список использованной литературы','Приложения'):
            doc.add_page_break()
        p=doc.add_paragraph(style='Heading 1'); add_inline(p,text)
        i+=1; continue
    if line.startswith('## '):
        text=line[3:].strip()
        if text=='Содержание':
            p=doc.add_paragraph(style='Heading 1'); add_inline(p,text)
            add_toc_field(); in_toc=True
        elif text=='Титульный лист':
            pass
        else:
            if text.startswith('3.5 Методика') and not screenshots_added:
                add_screenshot_slots(); screenshots_added=True
            p=doc.add_paragraph(style='Heading 2'); add_inline(p,text)
        i+=1; continue
    if line.startswith('### '):
        p=doc.add_paragraph(style='Heading 3'); add_inline(p,line[4:].strip()); i+=1; continue
    if line.startswith('> '):
        p=doc.add_paragraph(); p.paragraph_format.left_indent=Cm(.6); p.paragraph_format.first_line_indent=Cm(0); p.paragraph_format.space_after=Pt(6); add_inline(p,line[2:]); i+=1; continue
    if re.match(r'^\s*\d+\.\s+',line):
        m=re.match(r'^\s*(\d+)\.\s+(.*)',line)
        p=doc.add_paragraph(); p.paragraph_format.left_indent=Cm(.8); p.paragraph_format.first_line_indent=Cm(-.45)
        add_inline(p,m.group(1)+'. '+m.group(2)); i+=1; continue
    if re.match(r'^\s*[-*]\s+',line):
        p=doc.add_paragraph(style='List Bullet'); p.paragraph_format.left_indent=Cm(.8); p.paragraph_format.first_line_indent=Cm(-.45); add_inline(p,re.sub(r'^\s*[-*]\s+','',line)); i+=1; continue
    if line.strip().startswith('**Конец пояснительной'):
        p=doc.add_paragraph(); p.alignment=WD_ALIGN_PARAGRAPH.CENTER; p.paragraph_format.first_line_indent=Cm(0); add_inline(p,line.strip()); i+=1; continue
    p=doc.add_paragraph(); p.alignment=WD_ALIGN_PARAGRAPH.JUSTIFY; add_inline(p,line.strip()); i+=1

doc.core_properties.title='Пояснительная записка — Услуги Оша'
doc.core_properties.subject='Курсовая работа'
doc.core_properties.author=''
settings=doc.settings.element
update=OxmlElement('w:updateFields'); update.set(qn('w:val'),'true'); settings.append(update)
doc.save(output)
print(output.resolve())
