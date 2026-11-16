import os
import docx
import xml.etree.ElementTree as ET

doc = docx.Document(r"booklet_output\Final_Project_Booklet.docx")

USABLE_PAGE_HEIGHT = 679.7
current_page_height = 0.0
current_page_number = 1

page_contents = {1: []}

for child in doc.element.body:
    tag = child.tag.split('}')[-1]
    
    if tag == 'p':
        p = docx.text.paragraph.Paragraph(child, doc)
        text = p.text.strip()
        
        has_page_break = False
        for r in p.runs:
            if '<w:br w:type="page"/>' in r._r.xml or 'w:type="page"' in r._r.xml:
                has_page_break = True
                break
                
        if has_page_break:
            if text:
                page_contents[current_page_number].append(text[:60])
            current_page_number += 1
            current_page_height = 0.0
            page_contents[current_page_number] = []
            continue
            
        has_image = False
        img_height_pt = 0.0
        if 'w:drawing' in p._p.xml or 'w:pict' in p._p.xml:
            has_image = True
            try:
                xml_root = ET.fromstring(p._p.xml)
                for elem in xml_root.iter('{http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing}extent'):
                    cy = int(elem.attrib.get('cy', '0'))
                    img_height_pt = cy / 12700.0
            except Exception:
                img_height_pt = 220.0
                
        if has_image:
            elem_height = img_height_pt + 14.0
        elif text.startswith("CHAPTER ") or text.startswith("INDEX (") or text.startswith("ABSTRACT") or text.startswith("LIST OF ") or text.startswith("DECLARATION") or text.startswith("CERTIFICATE") or text.startswith("INSTITUTIONAL ") or text.startswith("ACKNOWLEDGEMENT") or text.startswith("REFERENCES") or text.startswith("APPENDIX "):
            elem_height = 55.0
        elif text.startswith("1.") or text.startswith("2.") or text.startswith("3.") or text.startswith("4.") or text.startswith("5.") or text.startswith("6.") or text.startswith("7.") or text.startswith("8.") or text.startswith("A.") or text.startswith("B."):
            elem_height = 36.0
        elif p.style.name == 'List Bullet':
            lines = max(1, (len(text) // 76) + 1)
            elem_height = lines * 18.0 + 4.0
        else:
            lines = max(1, (len(text) // 80) + 1)
            elem_height = lines * 18.0 + 6.0
            
        if current_page_height + elem_height > USABLE_PAGE_HEIGHT and current_page_height > 0:
            current_page_number += 1
            current_page_height = elem_height
            page_contents[current_page_number] = [text[:60] if text else "[Image/Blank]"]
        else:
            current_page_height += elem_height
            if text and len(page_contents[current_page_number]) < 3:
                page_contents[current_page_number].append(text[:60])
                
    elif tag == 'tbl':
        tbl = docx.table.Table(child, doc)
        tbl_height = 0.0
        for row_idx, row in enumerate(tbl.rows):
            max_lines = 1
            for cell in row.cells:
                cell_text = cell.text.strip()
                col_width_chars = max(10, 80 // max(1, len(row.cells)))
                lines = max(1, (len(cell_text) // col_width_chars) + 1)
                if lines > max_lines:
                    max_lines = lines
            row_h = max_lines * 14.0 + 8.0
            
            if current_page_height + row_h > USABLE_PAGE_HEIGHT and current_page_height > 0:
                current_page_number += 1
                current_page_height = row_h
                page_contents[current_page_number] = [f"[Table cont. row {row_idx}]"]
            else:
                current_page_height += row_h

print(f"Total Pages: {current_page_number}\n")
for pg in range(1, current_page_number + 1):
    items = page_contents.get(pg, [])
    summary = " | ".join(items) if items else "[Empty / Spacing]"
    print(f"Page {pg:>2}: {summary[:90]}")
