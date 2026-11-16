import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import parse_xml, OxmlElement
from docx.oxml.ns import nsdecls, qn
import os

# Official Institutional Colors
COLOR_TEXT_MAIN = RGBColor(0x11, 0x18, 0x27)       # Dark Charcoal / Near Black
COLOR_PRIMARY_BLUE = RGBColor(0x1E, 0x3A, 0x8A)    # Deep Navy Blue
COLOR_MUTED_GRAY = RGBColor(0x4B, 0x55, 0x63)      # Muted Slate Gray

HEX_HEADER_BG = "E2E8F0"                           # Light Slate Gray for Table Headers
HEX_ROW_ALT = "F8FAFC"                             # Subtle alternating row
HEX_BORDER = "CBD5E1"                              # Subtle border line

def set_section_geometry(section, top=1.0, bottom=1.25, left=1.5, right=0.8):
    """Configures ISO A4 paper size and strict institutional margins."""
    section.page_width = Inches(8.27)
    section.page_height = Inches(11.69)
    section.top_margin = Inches(top)
    section.bottom_margin = Inches(bottom)
    section.left_margin = Inches(left)
    section.right_margin = Inches(right)
    section.header_distance = Inches(0.6)
    section.footer_distance = Inches(0.6)

def add_page_borders(section):
    """Adds formal institutional page borders matching GHRCE guidelines."""
    # Remove any existing pgBorders element first
    for child in list(section._sectPr):
        if child.tag.endswith("pgBorders"):
            section._sectPr.remove(child)
            
    borders_xml = parse_xml(
        f'<w:pgBorders {nsdecls("w")}>\n'
        f'  <w:top w:val="thickThinSmallGap" w:sz="12" w:space="1" w:color="auto"/>\n'
        f'  <w:left w:val="thickThinSmallGap" w:sz="12" w:space="4" w:color="auto"/>\n'
        f'  <w:bottom w:val="thinThickSmallGap" w:sz="12" w:space="1" w:color="auto"/>\n'
        f'  <w:right w:val="thinThickSmallGap" w:sz="12" w:space="4" w:color="auto"/>\n'
        f'</w:pgBorders>'
    )
    section._sectPr.append(borders_xml)

def setup_front_matter_section(section):
    """Configures Section 0 (Part A): Strictly unnumbered, isolated header/footer, page borders."""
    set_section_geometry(section, top=1.0, bottom=1.25, left=1.5, right=0.8)
    add_page_borders(section)
    section.header.is_linked_to_previous = False
    section.footer.is_linked_to_previous = False
    
    # Completely clear header and footer paragraphs
    for p in section.header.paragraphs:
        p.text = ""
        p._p.get_or_add_pPr()
    for p in section.footer.paragraphs:
        p.text = ""
        p._p.get_or_add_pPr()

def setup_numbered_section(section, fmt="lowerRoman", start=1):
    """Configures numbered sections (Part B or Part C) with clean unlinked footers and single PAGE field."""
    set_section_geometry(section, top=1.0, bottom=1.25, left=1.5, right=0.8)
    add_page_borders(section)
    
    # Strictly unlink headers and footers from previous sections
    section.header.is_linked_to_previous = False
    section.footer.is_linked_to_previous = False
    
    # Clear any inherited elements from header
    for p in section.header.paragraphs:
        p.text = ""
        
    # Configure clean page numbering type in OpenXML sectPr
    for child in list(section._sectPr):
        if child.tag.endswith("pgNumType"):
            section._sectPr.remove(child)
            
    start_attr = f' w:start="{start}"' if start is not None else ''
    pgNumType = parse_xml(f'<w:pgNumType {nsdecls("w")} w:fmt="{fmt}"{start_attr}/>')
    section._sectPr.append(pgNumType)
    
    # Configure footer: exactly ONE centered paragraph with single PAGE field
    footer = section.footer
    # Remove extra paragraphs in footer if any
    while len(footer.paragraphs) > 1:
        p_elem = footer.paragraphs[-1]._p
        p_elem.getparent().remove(p_elem)
        
    p_ft = footer.paragraphs[0]
    p_ft.text = ""
    p_ft.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_ft.paragraph_format.space_before = Pt(0)
    p_ft.paragraph_format.space_after = Pt(0)
    
    # Append the dynamic PAGE field ONCE
    run = p_ft.add_run()
    run.font.name = "Calibri"
    run.font.size = Pt(11)
    run.font.color.rgb = COLOR_TEXT_MAIN
    
    fldChar1 = parse_xml(f'<w:fldChar {nsdecls("w")} w:fldCharType="begin"/>')
    instrText = parse_xml(f'<w:instrText {nsdecls("w")} xml:space="preserve"> PAGE </w:instrText>')
    fldChar2 = parse_xml(f'<w:fldChar {nsdecls("w")} w:fldCharType="separate"/>')
    fldChar3 = parse_xml(f'<w:fldChar {nsdecls("w")} w:fldCharType="end"/>')
    run._r.append(fldChar1)
    run._r.append(instrText)
    run._r.append(fldChar2)
    run._r.append(fldChar3)

def add_body_paragraph(doc, text="", bold_prefix=None, space_after=6, line_spacing=1.5):
    """Adds a standard justified 12pt Calibri body paragraph with 1.5 line spacing."""
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    p.paragraph_format.line_spacing = line_spacing
    p.paragraph_format.space_after = Pt(space_after)
    p.paragraph_format.space_before = Pt(0)
    
    if bold_prefix:
        r_pre = p.add_run(bold_prefix)
        r_pre.font.name = "Calibri"
        r_pre.font.size = Pt(12)
        r_pre.font.bold = True
        r_pre.font.color.rgb = COLOR_TEXT_MAIN
        
    if text:
        # Strip raw markdown backticks cleanly
        clean_text = text.replace("`", "")
        r = p.add_run(clean_text)
        r.font.name = "Calibri"
        r.font.size = Pt(12)
        r.font.color.rgb = COLOR_TEXT_MAIN
    return p

def add_bullet_point(doc, text="", bold_prefix=None, space_after=4):
    """Adds a bullet point with 1.5 line spacing and Calibri 12pt."""
    p = doc.add_paragraph(style='List Bullet')
    p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    p.paragraph_format.line_spacing = 1.5
    p.paragraph_format.space_after = Pt(space_after)
    p.paragraph_format.space_before = Pt(0)
    
    if bold_prefix:
        r_pre = p.add_run(bold_prefix)
        r_pre.font.name = "Calibri"
        r_pre.font.size = Pt(12)
        r_pre.font.bold = True
        r_pre.font.color.rgb = COLOR_TEXT_MAIN
        
    if text:
        clean_text = text.replace("`", "")
        r = p.add_run(clean_text)
        r.font.name = "Calibri"
        r.font.size = Pt(12)
        r.font.color.rgb = COLOR_TEXT_MAIN
    return p

def add_math_equation(doc, equation_text, eq_number=None):
    """Adds a beautifully centered formal mathematical equation with optional equation number."""
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(8)
    p.paragraph_format.space_after = Pt(8)
    p.paragraph_format.line_spacing = 1.15
    
    r = p.add_run(equation_text)
    r.font.name = "Cambria Math"
    r.font.size = Pt(12.5)
    r.font.italic = True
    r.font.color.rgb = COLOR_TEXT_MAIN
    
    if eq_number:
        r_num = p.add_run(f"\t\t\t({eq_number})")
        r_num.font.name = "Calibri"
        r_num.font.size = Pt(11)
        r_num.font.italic = False
        r_num.font.bold = True
        r_num.font.color.rgb = COLOR_MUTED_GRAY
    return p

def add_chapter_title(doc, chapter_num, title_text):
    """Formats mandatory Chapter Header: 16pt Bold, UPPERCASE."""
    p_num = doc.add_paragraph()
    p_num.alignment = WD_ALIGN_PARAGRAPH.LEFT
    p_num.paragraph_format.space_before = Pt(18)
    p_num.paragraph_format.space_after = Pt(4)
    p_num.paragraph_format.keep_with_next = True
    r_num = p_num.add_run(f"CHAPTER {chapter_num}".upper())
    r_num.font.name = "Calibri"
    r_num.font.size = Pt(16)
    r_num.font.bold = True
    r_num.font.color.rgb = COLOR_PRIMARY_BLUE
    
    p_title = doc.add_paragraph()
    p_title.alignment = WD_ALIGN_PARAGRAPH.LEFT
    p_title.paragraph_format.space_before = Pt(0)
    p_title.paragraph_format.space_after = Pt(18)
    p_title.paragraph_format.keep_with_next = True
    r_title = p_title.add_run(title_text.upper())
    r_title.font.name = "Calibri"
    r_title.font.size = Pt(16)
    r_title.font.bold = True
    r_title.font.color.rgb = COLOR_TEXT_MAIN
    return p_title

def add_section_heading(doc, sec_num, sec_title):
    """Formats Section Heading: 14pt Bold, Title Case."""
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.LEFT
    p.paragraph_format.space_before = Pt(14)
    p.paragraph_format.space_after = Pt(6)
    p.paragraph_format.keep_with_next = True
    
    full_text = f"{sec_num} {sec_title}"
    r = p.add_run(full_text)
    r.font.name = "Calibri"
    r.font.size = Pt(14)
    r.font.bold = True
    r.font.color.rgb = COLOR_PRIMARY_BLUE
    return p

def add_subsection_heading(doc, subsec_num, subsec_title):
    """Formats Sub-section Heading: 12pt Bold, Title Case."""
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.LEFT
    p.paragraph_format.space_before = Pt(10)
    p.paragraph_format.space_after = Pt(4)
    p.paragraph_format.keep_with_next = True
    
    full_text = f"{subsec_num} {subsec_title}"
    r = p.add_run(full_text)
    r.font.name = "Calibri"
    r.font.size = Pt(12)
    r.font.bold = True
    r.font.color.rgb = COLOR_TEXT_MAIN
    return p

def add_caption(doc, caption_text, is_table=False):
    """Formats Figure/Table Caption: 12pt Bold, Centered."""
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    if is_table:
        p.paragraph_format.space_before = Pt(8)
        p.paragraph_format.space_after = Pt(4)
        p.paragraph_format.keep_with_next = True
    else:
        p.paragraph_format.space_before = Pt(4)
        p.paragraph_format.space_after = Pt(12)
        
    r = p.add_run(caption_text)
    r.font.name = "Calibri"
    r.font.size = Pt(12)
    r.font.bold = True
    r.font.color.rgb = COLOR_TEXT_MAIN
    return p

def add_image_with_caption(doc, image_path, caption_text, width_inches=5.8):
    """Adds a centered image with standard 12pt bold caption."""
    if not os.path.exists(image_path):
        print(f"Warning: Image path not found: {image_path}")
        return
        
    p_img = doc.add_paragraph()
    p_img.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_img.paragraph_format.space_before = Pt(10)
    p_img.paragraph_format.space_after = Pt(4)
    p_img.paragraph_format.keep_with_next = True
    run_img = p_img.add_run()
    run_img.add_picture(image_path, width=Inches(width_inches))
    
    add_caption(doc, caption_text, is_table=False)

def set_cell_margins(cell, top=100, bottom=100, left=150, right=150):
    """Sets internal padding (in twips/dxa) for a table cell."""
    tcPr = cell._tc.get_or_add_tcPr()
    tcMar = parse_xml(
        f'<w:tcMar {nsdecls("w")}>\n'
        f'  <w:top w:w="{top}" w:type="dxa"/>\n'
        f'  <w:bottom w:w="{bottom}" w:type="dxa"/>\n'
        f'  <w:left w:w="{left}" w:type="dxa"/>\n'
        f'  <w:right w:w="{right}" w:type="dxa"/>\n'
        f'</w:tcMar>'
    )
    tcPr.append(tcMar)

def set_cell_shading(cell, color_hex):
    """Sets background shading color for a table cell."""
    shading = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{color_hex}"/>')
    cell._tc.get_or_add_tcPr().append(shading)

def set_table_borders(table, color="CBD5E1", sz="4", val="single"):
    """Applies clean subtle borders to a table."""
    tblPr = table._tbl.tblPr
    borders = parse_xml(
        f'<w:tblBorders {nsdecls("w")}>\n'
        f'  <w:top w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>\n'
        f'  <w:bottom w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>\n'
        f'  <w:insideH w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>\n'
        f'  <w:insideV w:val="none"/>\n'
        f'  <w:left w:val="none"/>\n'
        f'  <w:right w:val="none"/>\n'
        f'</w:tblBorders>'
    )
    tblPr.append(borders)

def style_styled_table(table, col_widths, col_alignments=None, font_size=9.5, line_spacing=1.05, pad_v=50, pad_h=100):
    """Applies standardized academic styling to a data table with customizable typography and padding."""
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    set_table_borders(table)
    
    # Header Row
    header_tr = table.rows[0]
    header_tr._tr.get_or_add_trPr().append(parse_xml(f'<w:tblHeader {nsdecls("w")}/>'))
    for idx, cell in enumerate(header_tr.cells):
        set_cell_shading(cell, HEX_HEADER_BG)
        set_cell_margins(cell, top=pad_v + 30, bottom=pad_v + 30, left=pad_h, right=pad_h)
        cell.width = Inches(col_widths[idx])
        cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
        for p in cell.paragraphs:
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            p.paragraph_format.space_before = Pt(0)
            p.paragraph_format.space_after = Pt(0)
            p.paragraph_format.line_spacing = 1.0
            for r in p.runs:
                r.font.name = "Calibri"
                r.font.size = Pt(font_size + 0.5)
                r.font.bold = True
                r.font.color.rgb = COLOR_TEXT_MAIN
                
    # Data Rows
    for r_idx, row in enumerate(table.rows[1:]):
        bg = HEX_ROW_ALT if (r_idx % 2 == 1) else "FFFFFF"
        for idx, cell in enumerate(row.cells):
            set_cell_shading(cell, bg)
            set_cell_margins(cell, top=pad_v, bottom=pad_v, left=pad_h, right=pad_h)
            cell.width = Inches(col_widths[idx])
            cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
            for p in cell.paragraphs:
                p.paragraph_format.space_before = Pt(0)
                p.paragraph_format.space_after = Pt(0)
                p.paragraph_format.line_spacing = line_spacing
                if col_alignments and idx < len(col_alignments):
                    p.alignment = col_alignments[idx]
                else:
                    p.alignment = WD_ALIGN_PARAGRAPH.LEFT
                for r in p.runs:
                    r.font.name = "Calibri"
                    r.font.size = Pt(font_size)
                    r.font.color.rgb = COLOR_TEXT_MAIN
