import docx
import xml.etree.ElementTree as ET
from docx.oxml.ns import qn

doc = docx.Document(r"booklet_output\Final_Project_Booklet.docx")

USABLE_HEIGHT = 679.7
USABLE_WIDTH = 429.8

def get_para_height(p):
    text = p.text.strip()
    
    # Check for actual drawing extent in XML
    if 'w:drawing' in p._p.xml:
        root = ET.fromstring(p._p.xml)
        for elem in root.iter('{http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing}extent'):
            cy = int(elem.attrib.get('cy', 0))
            if cy > 0:
                h_pt = cy / 12700.0
                sb = p.paragraph_format.space_before.pt if p.paragraph_format.space_before is not None else 6.0
                sa = p.paragraph_format.space_after.pt if p.paragraph_format.space_after is not None else 6.0
                return h_pt + sb + sa
        return 180.0 # fallback
        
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
page_items = {1: []}
chapter_starts = {}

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
            if text:
                page_items[current_page].append(text[:60])
            current_page += 1
            current_h = 0.0
            page_items[current_page] = []
            continue
            
        h = get_para_height(p)
        if text.startswith("CHAPTER "):
            chapter_starts[text] = current_page
            
        if current_h + h > USABLE_HEIGHT and current_h > 0:
            current_page += 1
            current_h = h
            page_items[current_page] = [text[:60] if text else "[Image/Blank]"]
            if text.startswith("CHAPTER "):
                chapter_starts[text] = current_page
        else:
            current_h += h
            if text and len(page_items[current_page]) < 3:
                page_items[current_page].append(text[:60])
                
    elif tag == 'tbl':
        tbl = docx.table.Table(child, doc)
        for r_idx, row in enumerate(tbl.rows):
            rh = get_table_row_height(row)
            if current_h + rh > USABLE_HEIGHT and current_h > 0:
                current_page += 1
                current_h = rh
                page_items[current_page] = [f"[Table cont. row {r_idx}]"]
            else:
                current_h += rh

print(f"==================================================")
print(f"PRECISE REAL-PHYSICAL PAGE COUNT: {current_page}")
print(f"==================================================")
for pg in range(1, current_page + 1):
    items = page_items.get(pg, [])
    summary = " | ".join(items) if items else "[Explicit Page Break / Next Section]"
    print(f"Page {pg:>2}: {summary[:85]}")

print("\nChapter Starting Pages:")
for ch, pg in chapter_starts.items():
    print(f"  {ch:<30}: Page {pg}")
