import os
import docx
from PIL import Image

def estimate_document_pages(doc_path):
    doc = docx.Document(doc_path)
    
    # Track pages per section and overall
    total_pages = 0
    section_page_counts = []
    
    # Diagrams cache for image heights
    diagram_dir = r"booklet_output\assets\diagrams"
    image_sizes = {}
    if os.path.exists(diagram_dir):
        for f in os.listdir(diagram_dir):
            if f.endswith(".png") or f.endswith(".jpg"):
                try:
                    im = Image.open(os.path.join(diagram_dir, f))
                    image_sizes[f] = im.size
                except Exception:
                    pass
    # Also check presentation_assets and launch-videos
    for extra_dir in [r"presentation_assets", r"launch-videos\video-1-product-teaser", r"launch-videos\video-2-financial-war-room", r"launch-videos\video-3-mobile-experience"]:
        if os.path.exists(extra_dir):
            for f in os.listdir(extra_dir):
                if f.endswith(".png") or f.endswith(".jpg"):
                    try:
                        im = Image.open(os.path.join(extra_dir, f))
                        image_sizes[f] = im.size
                    except Exception:
                        pass

    # Usable page height in pt: A4 (841.7 pt) - Top (72 pt) - Bottom (90 pt) = 679.7 pt
    USABLE_PAGE_HEIGHT = 679.7
    
    # We will simulate page flow through paragraphs and tables
    # Since doc.element.body contains both paragraphs (<w:p>) and tables (<w:tbl>) in order:
    current_page_height = 0.0
    current_page_number = 1
    chapter_starts = {}
    
    for child in doc.element.body:
        tag = child.tag.split('}')[-1]
        
        if tag == 'p':
            p = docx.text.paragraph.Paragraph(child, doc)
            text = p.text.strip()
            
            # Check for hard page break in runs
            has_page_break = False
            for r in p.runs:
                if '<w:br w:type="page"/>' in r._r.xml or 'w:type="page"' in r._r.xml:
                    has_page_break = True
                    break
                    
            if has_page_break:
                # Flush page
                current_page_number += 1
                current_page_height = 0.0
                continue
                
            # Check if this paragraph contains an image
            has_image = False
            img_height_pt = 0.0
            if 'w:drawing' in p._p.xml or 'w:pict' in p._p.xml:
                has_image = True
                # Look for picture extent in XML
                import xml.etree.ElementTree as ET
                try:
                    xml_root = ET.fromstring(p._p.xml)
                    for elem in xml_root.iter('{http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing}extent'):
                        cx = int(elem.attrib.get('cx', '0'))
                        cy = int(elem.attrib.get('cy', '0'))
                        # 1 EMU = 1/12700 pt
                        img_height_pt = cy / 12700.0
                except Exception:
                    img_height_pt = 220.0 # fallback
                    
            if has_image:
                elem_height = img_height_pt + 14.0 # before and after
            elif text.startswith("CHAPTER ") or text.startswith("INDEX (") or text.startswith("ABSTRACT") or text.startswith("LIST OF ") or text.startswith("DECLARATION") or text.startswith("CERTIFICATE") or text.startswith("INSTITUTIONAL ") or text.startswith("ACKNOWLEDGEMENT"):
                elem_height = 55.0
            elif text.startswith("1.") or text.startswith("2.") or text.startswith("3.") or text.startswith("4.") or text.startswith("5.") or text.startswith("6.") or text.startswith("7.") or text.startswith("8."):
                elem_height = 36.0
            elif p.style.name == 'List Bullet':
                lines = max(1, (len(text) // 76) + 1)
                elem_height = lines * 18.0 + 4.0
            else:
                lines = max(1, (len(text) // 80) + 1)
                elem_height = lines * 18.0 + 6.0
                
            # Check if chapter starts
            if text.startswith("CHAPTER "):
                chapter_starts[text] = current_page_number
                
            if current_page_height + elem_height > USABLE_PAGE_HEIGHT:
                current_page_number += 1
                current_page_height = elem_height
            else:
                current_page_height += elem_height
                
        elif tag == 'tbl':
            tbl = docx.table.Table(child, doc)
            # Estimate table height
            tbl_height = 0.0
            for row in tbl.rows:
                max_lines = 1
                for cell in row.cells:
                    cell_text = cell.text.strip()
                    # Approx 25 chars per cell col on average
                    col_width_chars = max(10, 80 // max(1, len(row.cells)))
                    lines = max(1, (len(cell_text) // col_width_chars) + 1)
                    if lines > max_lines:
                        max_lines = lines
                row_h = max_lines * 14.0 + 8.0 # font 9.5-10pt
                
                if current_page_height + row_h > USABLE_PAGE_HEIGHT:
                    current_page_number += 1
                    current_page_height = row_h
                else:
                    current_page_height += row_h

    print(f"Total Estimated Physical Pages: {current_page_number}")
    print("\nEstimated Chapter Starting Pages:")
    for ch, pg in chapter_starts.items():
        print(f"  {ch:<30}: Page {pg}")
        
    return current_page_number, chapter_starts

if __name__ == "__main__":
    estimate_document_pages(r"booklet_output\Final_Project_Booklet.docx")
