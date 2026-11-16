import os
import sys
import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH

# Ensure current directory is in sys.path
sys.path.insert(0, os.path.dirname(__file__))

from builder_core import set_section_geometry, COLOR_TEXT_MAIN
from content_front_matter import render_part_a, render_part_b
from content_chapters_1_2 import render_table_of_contents, render_chapter_1, render_chapter_2
from content_chapters_3_4 import render_chapter_3, render_chapter_4
from content_chapters_5_6_7_8 import (
    render_chapter_5, render_chapter_6, render_chapter_7,
    render_chapter_8, render_references
)

OUTPUT_PATH = os.path.join(os.path.dirname(__file__), "Final_Project_Booklet.docx")

def main():
    print("=" * 70)
    print("FINPILOT AI: MASTER THESIS BOOKLET COMPILATION")
    print("Target: G H Raisoni College of Engineering, Nagpur (Autonomous)")
    print("Degree: Bachelor of Technology in Computer Science and Engineering")
    print("Session: November 2026")
    print("Configuration: Core Academic Thesis (Chapters 1-8 + References)")
    print("Target Length: 65 - 67 Pages Total (Appendices Excluded)")
    print("=" * 70)
    
    doc = docx.Document()
    
    # Configure Default Styles to Calibri
    style_normal = doc.styles['Normal']
    font_normal = style_normal.font
    font_normal.name = 'Calibri'
    font_normal.size = Pt(12)
    font_normal.color.rgb = COLOR_TEXT_MAIN
    
    # 1. Part A: Front Matter (Cover, Inner, Declaration, Certificate, Industry Note, Ack)
    print("\n[1/5] Compiling Part A: Front Matter & Institutional Certificates (Pages 1-6)...")
    render_part_a(doc)
    print("      Part A successfully compiled (Strictly Unnumbered).")
    
    # 2. Part B: Preliminary Lists with Lowercase Roman Numerals (Abstract to Publications)
    print("\n[2/5] Compiling Part B: Preliminary Lists (Roman Page Numbering i-vi)...")
    render_part_b(doc)
    print("      Part B successfully compiled.")
    
    # 3. Part C: Table of Contents (Index) with Arabic Numbering
    print("\n[3/5] Compiling Part C: Table of Contents & Technical Chapters 1 & 2...")
    render_table_of_contents(doc)
    render_chapter_1(doc)
    render_chapter_2(doc)
    print("      Chapters 1 and 2 (Introduction & Literature Review) compiled.")
    
    # 4. Chapters 3 & 4 (Methodology & Data Collection/Tools)
    print("\n[4/5] Compiling Chapters 3 & 4 (Methodology, PCRE DAG & Platform Specifications)...")
    render_chapter_3(doc)
    render_chapter_4(doc)
    print("      Chapters 3 and 4 compiled.")
    
    # 5. Chapters 5, 6, 7, 8 & Chronological References
    print("\n[5/5] Compiling Chapters 5, 6, 7, 8 & Chronological IEEE References...")
    render_chapter_5(doc)
    render_chapter_6(doc)
    render_chapter_7(doc)
    render_chapter_8(doc)
    render_references(doc)
    print("      Chapters 5 through 8 and References compiled.")
    
    # Save the Final Document
    print("\nSaving final document to:", OUTPUT_PATH)
    os.makedirs(os.path.dirname(OUTPUT_PATH), exist_ok=True)
    doc.save(OUTPUT_PATH)
    
    file_size_kb = os.path.getsize(OUTPUT_PATH) / 1024
    print("=" * 70)
    print(f"SUCCESS: Final Project Booklet successfully created!")
    print(f"Location: {OUTPUT_PATH}")
    print(f"File Size: {file_size_kb:.2f} KB ({file_size_kb/1024:.2f} MB)")
    print("=" * 70)

if __name__ == "__main__":
    main()
