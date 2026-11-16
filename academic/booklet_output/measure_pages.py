import docx

doc = docx.Document(r"booklet_output\Final_Project_Booklet.docx")

for idx, p in enumerate(doc.paragraphs):
    has_break = False
    for r in p.runs:
        if 'w:type="page"' in r._r.xml:
            has_break = True
            break
    if has_break or p.text.startswith("CHAPTER ") or p.text.startswith("APPENDIX ") or p.text.startswith("REFERENCES") or p.text.startswith("1.") or p.text.startswith("2.") or p.text.startswith("3.") or p.text.startswith("4.") or p.text.startswith("5.") or p.text.startswith("6.") or p.text.startswith("7.") or p.text.startswith("8."):
        print(f"Para {idx:>3}: {'[PAGE BREAK] ' if has_break else '             '}{p.text[:65]}")
