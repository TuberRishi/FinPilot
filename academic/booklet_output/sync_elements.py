import docx
import xml.etree.ElementTree as ET
from docx.oxml.ns import qn

doc = docx.Document(r"booklet_output\Final_Project_Booklet.docx")

USABLE_HEIGHT = 679.7
USABLE_WIDTH = 429.8

def get_para_height(p):
    text = p.text.strip()
    if 'w:drawing' in p._p.xml:
        root = ET.fromstring(p._p.xml)
        for elem in root.iter('{http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing}extent'):
            cy = int(elem.attrib.get('cy', 0))
            if cy > 0:
                h_pt = cy / 12700.0
                sb = p.paragraph_format.space_before.pt if p.paragraph_format.space_before is not None else 6.0
                sa = p.paragraph_format.space_after.pt if p.paragraph_format.space_after is not None else 6.0
                return h_pt + sb + sa
        return 180.0
    if not text and len(p.runs) == 0:
        return 0.0
    font_size = 12.0
    for r in p.runs:
        if r.font.size is not None:
            font_size = r.font.size.pt
            break
    line_spacing = p.paragraph_format.line_spacing
    if line_spacing is None:
        line_spacing = 1.5
    elif isinstance(line_spacing, docx.shared.Length):
        line_spacing = line_spacing.pt / font_size
    line_h = font_size * line_spacing
    chars_per_line = max(20, int(USABLE_WIDTH / (font_size * 0.44)))
    lines = max(1, (len(text) // chars_per_line) + 1) if text else 1
    sb = p.paragraph_format.space_before.pt if p.paragraph_format.space_before is not None else 0.0
    sa = p.paragraph_format.space_after.pt if p.paragraph_format.space_after is not None else 6.0
    return lines * line_h + sb + sa

def get_table_row_height(row, col_widths=None):
    max_h = 14.0
    for idx, cell in enumerate(row.cells):
        font_size = 9.5
        line_spacing = 1.05
        cell_text = cell.text.strip()
        for p in cell.paragraphs:
            for r in p.runs:
                if r.font.size is not None:
                    font_size = r.font.size.pt
                    break
            if p.paragraph_format.line_spacing is not None:
                line_spacing = p.paragraph_format.line_spacing
        pad = 4.0
        tcPr = cell._tc.find(qn('w:tcPr'))
        if tcPr is not None:
            tcMar = tcPr.find(qn('w:tcMar'))
            if tcMar is not None:
                top_elem = tcMar.find(qn('w:top'))
                if top_elem is not None:
                    top_w = int(top_elem.attrib.get(qn('w:w'), '40'))
                    pad = (top_w / 20.0) * 2.0
        col_w_in = col_widths[idx] if col_widths and idx < len(col_widths) else (USABLE_WIDTH / (72.0 * max(1, len(row.cells))))
        col_w_pt = col_w_in * 72.0
        chars_per_line = max(8, int(col_w_pt / (font_size * 0.46)))
        lines = max(1, (len(cell_text) // chars_per_line) + 1) if cell_text else 1
        h = lines * (font_size * line_spacing) + pad
        if h > max_h:
            max_h = h
    return max_h

current_page = 1
current_h = 0.0

element_pages = {}

for child in doc.element.body:
    tag = child.tag.split('}')[-1]
    
    if tag == 'p':
        p = docx.text.paragraph.Paragraph(child, doc)
        text = p.text.strip()
        
        has_break = False
        for r in p.runs:
            if '<w:br w:type="page"/>' in r._r.xml or 'w:type="page"' in r._r.xml:
                has_break = True
                break
                
        if has_break:
            current_page += 1
            current_h = 0.0
            continue
            
        h = get_para_height(p)
        if current_h + h > USABLE_HEIGHT and current_h > 0:
            current_page += 1
            current_h = h
        else:
            current_h += h
            
        # Record elements
        if text.startswith("CHAPTER ") or text.startswith("Figure ") or text.startswith("Table ") or text.startswith("REFERENCES") or (len(text) > 3 and text[:3] in ["1.1", "1.2", "1.3", "1.4", "1.5", "1.6", "1.7", "2.1", "2.2", "2.3", "2.4", "2.5", "2.6", "2.7", "2.8", "2.9", "3.1", "3.2", "3.3", "3.4", "3.5", "3.6", "3.7", "3.8", "3.9", "4.1", "4.2", "4.3", "4.4", "4.5", "5.1", "5.2", "5.3", "5.4", "5.5", "6.1", "6.2", "6.3", "6.4", "6.5", "7.1"]):
            arabic_page = current_page - 11 # Part C starts at physical page 12 (Arabic 1)
            element_pages[text[:50]] = (current_page, arabic_page)
            
    elif tag == 'tbl':
        tbl = docx.table.Table(child, doc)
        for r_idx, row in enumerate(tbl.rows):
            rh = get_table_row_height(row)
            if current_h + rh > USABLE_HEIGHT and current_h > 0:
                current_page += 1
                current_h = rh
            else:
                current_h += rh

print(f"{'Element Identifier':<45} | {'Phys Pg':<8} | {'Arabic Pg':<10}")
print("-" * 70)
for k, (phys, arab) in sorted(element_pages.items(), key=lambda x: x[1][0]):
    print(f"{k:<45} | {phys:<8} | Page {arab:<5}")
