import docx
from lxml import etree

doc = docx.Document(r"booklet_output\Final_Project_Booklet.docx")

print("=" * 70)
print("COMPREHENSIVE AUDIT OF REFACTORED BOOKLET")
print("=" * 70)

print(f"Total Sections: {len(doc.sections)}")

for idx, sec in enumerate(doc.sections):
    print(f"\n--- SECTION {idx} ---")
    sectPr = sec._sectPr
    
    # Margins
    print(f"  Margins: Top={sec.top_margin.inches:.2f}\", Bottom={sec.bottom_margin.inches:.2f}\", Left={sec.left_margin.inches:.2f}\", Right={sec.right_margin.inches:.2f}\"")
    
    # Page Borders
    pgBorders = sectPr.find('{http://schemas.openxmlformats.org/wordprocessingml/2006/main}pgBorders')
    if pgBorders is not None:
        top_b = pgBorders.find('{http://schemas.openxmlformats.org/wordprocessingml/2006/main}top')
        val = top_b.attrib.get('{http://schemas.openxmlformats.org/wordprocessingml/2006/main}val', 'unknown') if top_b is not None else 'present'
        print(f"  Page Borders: PRESENT (style: {val})")
    else:
        print("  Page Borders: NOT FOUND")
        
    # Page Numbering Type
    pgNumTypes = sectPr.findall('{http://schemas.openxmlformats.org/wordprocessingml/2006/main}pgNumType')
    print(f"  pgNumType count: {len(pgNumTypes)}")
    for pnt in pgNumTypes:
        fmt = pnt.attrib.get('{http://schemas.openxmlformats.org/wordprocessingml/2006/main}fmt', 'default')
        st = pnt.attrib.get('{http://schemas.openxmlformats.org/wordprocessingml/2006/main}start', 'continue')
        print(f"    -> fmt={fmt}, start={st}")
        
    # Header & Footer linking
    print(f"  Header is_linked_to_previous: {sec.header.is_linked_to_previous}")
    print(f"  Footer is_linked_to_previous: {sec.footer.is_linked_to_previous}")
    
    # Footer content analysis
    footer_xml = etree.tostring(sec.footer._element, pretty_print=True).decode('utf-8')
    page_fields = [tag for tag in footer_xml.split('<w:instrText') if 'PAGE' in tag]
    print(f"  Footer Paragraphs: {len(sec.footer.paragraphs)}")
    print(f"  PAGE fields in footer XML: {len(page_fields)}")
    if idx == 0:
        if len(page_fields) == 0:
            print("  ✅ VERIFIED: Section 0 has ZERO page numbers (strictly unnumbered front matter).")
        else:
            print("  ❌ ERROR: Section 0 has page numbers!")
    else:
        if len(page_fields) == 1:
            print(f"  ✅ VERIFIED: Section {idx} has exactly ONE dynamic PAGE field (no duplicate 1 1 / i i bug).")
        else:
            print(f"  ❌ ERROR: Section {idx} has {len(page_fields)} PAGE fields!")

# Figures and Tables audit
print("\n" * 2 + "=" * 70)
print("FIGURES & TABLES AUDIT IN DOCUMENT BODY")
print("=" * 70)

figs = []
tables_captions = []
for p in doc.paragraphs:
    t = p.text.strip()
    if t.startswith("Figure "):
        figs.append(t)
    elif t.startswith("Table "):
        tables_captions.append(t)
        
print(f"\nTotal Figures Found in Body: {len(figs)}")
for f in figs:
    print(f"  • {f[:85]}")

print(f"\nTotal Tables Captions Found in Body: {len(tables_captions)}")
for tc in tables_captions:
    print(f"  • {tc[:85]}")
    
print(f"\nTotal Data Tables in Document: {len(doc.tables)}")

# Word count
total_words = sum(len(p.text.split()) for p in doc.paragraphs)
for t in doc.tables:
    for row in t.rows:
        for cell in row.cells:
            total_words += sum(len(p.text.split()) for p in cell.paragraphs)
            
print(f"\nTotal Words in Booklet: {total_words:,}")
print(f"Total Paragraphs: {len(doc.paragraphs)}")

