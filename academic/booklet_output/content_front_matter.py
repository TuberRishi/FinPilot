import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import parse_xml
from docx.oxml.ns import nsdecls
from builder_core import (
    setup_front_matter_section, setup_numbered_section,
    add_body_paragraph, add_bullet_point, add_chapter_title, add_section_heading, add_caption,
    set_table_borders, set_cell_margins, set_cell_shading,
    COLOR_TEXT_MAIN, COLOR_PRIMARY_BLUE, COLOR_MUTED_GRAY, HEX_HEADER_BG
)
import os

PROJECT_TITLE = "FinPilot AI: An Agentic Financial Decision Intelligence Platform with Neuro-Symbolic Causal Reasoning for Indian Retail Investors"

STUDENTS = [
    {"name": "Rushikesh Burankar", "roll": "B - 69", "phone": "9970509769", "email": "rushikeshburankar778@gmail.com"},
    {"name": "Pranav Ashtankar", "roll": "B - 40", "phone": "+91 93079 18362", "email": "pranavash6@gmail.com"},
    {"name": "Prasad Ughade", "roll": "B - 42", "phone": "+91 93594 60014", "email": "ughadeprasad101@gmail.com"},
    {"name": "Ritanshu Singh", "roll": "B - 48", "phone": "+91 87678 35160", "email": "ritanshujad25@gmail.com"}
]

GUIDE_NAME = "Prof. Ashish Talekar"
GUIDE_DESIG = "Assistant Professor\nDepartment of Computer Science and Engineering\nG H R C E, Nagpur"

LOGO_HEADER_PATH = r"booklet_output\assets\image1.png"
BANNER_FOOTER_PATH = r"booklet_output\assets\image2.png"

def render_part_a(doc):
    """Renders Part A: Cover Page, Inner First Page, Declaration, Certificate, Institutional Auspices Note, Acknowledgement.
       Strictly unnumbered in headers and footers (Pages 1 to 6)."""
    
    # Configure Section 0
    sec_cover = doc.sections[0]
    setup_front_matter_section(sec_cover)
    
    # ==========================================
    # 1. COVER PAGE (Fits 100% on Page 1)
    # ==========================================
    if os.path.exists(LOGO_HEADER_PATH):
        p_logo = doc.add_paragraph()
        p_logo.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_logo.paragraph_format.space_before = Pt(0)
        p_logo.paragraph_format.space_after = Pt(6)
        p_logo.add_run().add_picture(LOGO_HEADER_PATH, width=Inches(2.0))
        
    p_inst = doc.add_paragraph()
    p_inst.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_inst.paragraph_format.line_spacing = 1.1
    p_inst.paragraph_format.space_after = Pt(8)
    r_in = p_inst.add_run("DEPARTMENT OF COMPUTER SCIENCE AND ENGINEERING\nG H RAISONI COLLEGE OF ENGINEERING\n(An Autonomous Institute Affiliated to RTM Nagpur University)\nAccredited with 'A++' Grade by NAAC (3rd Cycle)")
    r_in.font.name = "Calibri"
    r_in.font.size = Pt(10.5)
    r_in.font.bold = True
    r_in.font.color.rgb = COLOR_TEXT_MAIN
    
    p_title = doc.add_paragraph()
    p_title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_title.paragraph_format.space_before = Pt(4)
    p_title.paragraph_format.space_after = Pt(8)
    r_title = p_title.add_run(PROJECT_TITLE.upper())
    r_title.font.name = "Calibri"
    r_title.font.size = Pt(15.5)
    r_title.font.bold = True
    r_title.font.color.rgb = COLOR_PRIMARY_BLUE
    
    p_sub = doc.add_paragraph()
    p_sub.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_sub.paragraph_format.line_spacing = 1.1
    p_sub.paragraph_format.space_after = Pt(6)
    for line in ["Project Report submitted", "in", "partial fulfillment of requirement for the award of degree of"]:
        r = p_sub.add_run(line + "\n")
        r.font.name = "Calibri"
        r.font.size = Pt(11)
        r.font.bold = True
        r.font.italic = True
        r.font.color.rgb = COLOR_TEXT_MAIN
        
    p_deg = doc.add_paragraph()
    p_deg.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_deg.paragraph_format.line_spacing = 1.1
    p_deg.paragraph_format.space_after = Pt(8)
    r1 = p_deg.add_run("Bachelor of Technology\nin\nComputer Science and Engineering")
    r1.font.name = "Calibri"
    r1.font.size = Pt(14)
    r1.font.bold = True
    r1.font.color.rgb = COLOR_PRIMARY_BLUE
    
    p_by = doc.add_paragraph()
    p_by.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_by.paragraph_format.space_after = Pt(2)
    r_by = p_by.add_run("by")
    r_by.font.name = "Calibri"
    r_by.font.size = Pt(11)
    r_by.font.bold = True
    r_by.font.italic = True
    
    p_authors = doc.add_paragraph()
    p_authors.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_authors.paragraph_format.space_after = Pt(8)
    p_authors.paragraph_format.line_spacing = 1.1
    for s in STUDENTS:
        r_auth = p_authors.add_run(f"{s['name']} (Roll No: {s['roll']})\n")
        r_auth.font.name = "Calibri"
        r_auth.font.size = Pt(10.5)
        r_auth.font.bold = True
        r_auth.font.color.rgb = COLOR_TEXT_MAIN
        
    p_guide = doc.add_paragraph()
    p_guide.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_guide.paragraph_format.line_spacing = 1.1
    p_guide.paragraph_format.space_after = Pt(8)
    r_g = p_guide.add_run(f"Under the Guidance of\n{GUIDE_NAME}\n{GUIDE_DESIG}")
    r_g.font.name = "Calibri"
    r_g.font.size = Pt(11)
    r_g.font.bold = True
    r_g.font.color.rgb = COLOR_TEXT_MAIN
    
    if os.path.exists(BANNER_FOOTER_PATH):
        p_ft = doc.add_paragraph()
        p_ft.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_ft.paragraph_format.space_before = Pt(4)
        p_ft.paragraph_format.space_after = Pt(0)
        p_ft.add_run().add_picture(BANNER_FOOTER_PATH, width=Inches(6.0))
        
    doc.add_page_break()

    # ==========================================
    # 2. INNER FIRST PAGE (Fits 100% on Page 2)
    # ==========================================
    if os.path.exists(LOGO_HEADER_PATH):
        p_logo2 = doc.add_paragraph()
        p_logo2.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_logo2.paragraph_format.space_before = Pt(0)
        p_logo2.paragraph_format.space_after = Pt(6)
        p_logo2.add_run().add_picture(LOGO_HEADER_PATH, width=Inches(2.0))
        
    p_inst2 = doc.add_paragraph()
    p_inst2.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_inst2.paragraph_format.line_spacing = 1.1
    p_inst2.paragraph_format.space_after = Pt(8)
    r_in2 = p_inst2.add_run("DEPARTMENT OF COMPUTER SCIENCE AND ENGINEERING\nG H RAISONI COLLEGE OF ENGINEERING\n(An Autonomous Institute Affiliated to RTM Nagpur University)\nAccredited with 'A++' Grade by NAAC (3rd Cycle)")
    r_in2.font.name = "Calibri"
    r_in2.font.size = Pt(10.5)
    r_in2.font.bold = True
    r_in2.font.color.rgb = COLOR_TEXT_MAIN
    
    p_title2 = doc.add_paragraph()
    p_title2.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_title2.paragraph_format.space_before = Pt(4)
    p_title2.paragraph_format.space_after = Pt(8)
    r_t2 = p_title2.add_run(PROJECT_TITLE.upper())
    r_t2.font.name = "Calibri"
    r_t2.font.size = Pt(15.5)
    r_t2.font.bold = True
    r_t2.font.color.rgb = COLOR_PRIMARY_BLUE
    
    p_sub2 = doc.add_paragraph()
    p_sub2.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_sub2.paragraph_format.line_spacing = 1.1
    p_sub2.paragraph_format.space_after = Pt(6)
    for line in ["Project Report submitted", "in", "partial fulfillment of requirement for the award of degree of"]:
        r = p_sub2.add_run(line + "\n")
        r.font.name = "Calibri"
        r.font.size = Pt(11)
        r.font.bold = True
        r.font.italic = True
        
    p_deg2 = doc.add_paragraph()
    p_deg2.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_deg2.paragraph_format.line_spacing = 1.1
    p_deg2.paragraph_format.space_after = Pt(8)
    r2 = p_deg2.add_run("Bachelor of Technology\nin\nComputer Science and Engineering")
    r2.font.name = "Calibri"
    r2.font.size = Pt(14)
    r2.font.bold = True
    r2.font.color.rgb = COLOR_PRIMARY_BLUE
    
    p_by2 = doc.add_paragraph()
    p_by2.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_by2.paragraph_format.space_after = Pt(2)
    r_by2 = p_by2.add_run("by")
    r_by2.font.name = "Calibri"
    r_by2.font.size = Pt(11)
    r_by2.font.bold = True
    r_by2.font.italic = True
    
    p_authors2 = doc.add_paragraph()
    p_authors2.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_authors2.paragraph_format.space_after = Pt(8)
    p_authors2.paragraph_format.line_spacing = 1.1
    for s in STUDENTS:
        r_auth = p_authors2.add_run(f"{s['name']} (Roll No: {s['roll']})\n")
        r_auth.font.name = "Calibri"
        r_auth.font.size = Pt(10.5)
        r_auth.font.bold = True
        
    p_guide2 = doc.add_paragraph()
    p_guide2.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_guide2.paragraph_format.line_spacing = 1.1
    p_guide2.paragraph_format.space_after = Pt(6)
    r_g2 = p_guide2.add_run(f"Under the Guidance of\n{GUIDE_NAME}\n{GUIDE_DESIG}")
    r_g2.font.name = "Calibri"
    r_g2.font.size = Pt(11)
    r_g2.font.bold = True
    
    # Mandatory Copyright Notice
    p_cpr = doc.add_paragraph()
    p_cpr.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_cpr.paragraph_format.space_before = Pt(4)
    p_cpr.paragraph_format.space_after = Pt(6)
    r_cpr = p_cpr.add_run("© G H Raisoni College of Engineering, Nagpur, Year 2026\nAll Rights Reserved.")
    r_cpr.font.name = "Calibri"
    r_cpr.font.size = Pt(10.5)
    r_cpr.font.bold = True
    r_cpr.font.color.rgb = COLOR_TEXT_MAIN
    
    if os.path.exists(BANNER_FOOTER_PATH):
        p_ft2 = doc.add_paragraph()
        p_ft2.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_ft2.paragraph_format.space_after = Pt(0)
        p_ft2.add_run().add_picture(BANNER_FOOTER_PATH, width=Inches(6.0))
        
    doc.add_page_break()

    # ==========================================
    # 3. DECLARATION (Fits 100% on Page 3)
    # ==========================================
    p_dec_h = doc.add_paragraph()
    p_dec_h.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_dec_h.paragraph_format.space_before = Pt(8)
    p_dec_h.paragraph_format.space_after = Pt(16)
    r_dec = p_dec_h.add_run("DECLARATION")
    r_dec.font.name = "Calibri"
    r_dec.font.size = Pt(16)
    r_dec.font.bold = True
    r_dec.font.color.rgb = COLOR_PRIMARY_BLUE
    
    add_body_paragraph(
        doc,
        f'We declare that the project report titled "{PROJECT_TITLE}" submitted to the Department of Computer Science and Engineering at G H Raisoni College of Engineering, Nagpur, is an original record of work conducted by us. We carried out this engineering project under the supervision of {GUIDE_NAME}, Assistant Professor in the Department of Computer Science and Engineering.',
        space_after=8
    )
    add_body_paragraph(
        doc,
        'This report has not been submitted to any other university or institute for any degree, diploma, or qualification. All algorithmic pipelines, architecture diagrams, unit test suites, and experimental evaluations described here reflect our own technical implementation.',
        space_after=8
    )
    add_body_paragraph(
        doc,
        'Whenever we used external libraries, datasets, research papers, or regulatory frameworks, we cited them in standard IEEE format in the References section. We take full responsibility for the technical accuracy and academic integrity of this document.',
        space_after=14
    )
    
    # Table of Students
    tbl_dec = doc.add_table(rows=len(STUDENTS) + 1, cols=4)
    tbl_dec.alignment = WD_TABLE_ALIGNMENT.CENTER
    set_table_borders(tbl_dec, color="CBD5E1", sz="4", val="single")
    
    headers_dec = ["Name of student", "Mobile No", "Mail ID (Other than Raisoni.net)", "Sign"]
    col_w_dec = [1.8, 1.3, 2.3, 0.8]
    for idx, h in enumerate(headers_dec):
        cell = tbl_dec.rows[0].cells[idx]
        set_cell_shading(cell, HEX_HEADER_BG)
        set_cell_margins(cell, top=60, bottom=60, left=80, right=80)
        cell.width = Inches(col_w_dec[idx])
        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.space_before = Pt(0)
        p.paragraph_format.space_after = Pt(0)
        r = p.add_run(h)
        r.font.name = "Calibri"
        r.font.size = Pt(9.5)
        r.font.bold = True
        
    for idx, s in enumerate(STUDENTS):
        row = tbl_dec.rows[idx + 1]
        vals = [s["name"], s["phone"], s["email"], ""]
        for c_idx, val in enumerate(vals):
            cell = row.cells[c_idx]
            set_cell_margins(cell, top=45, bottom=45, left=80, right=80)
            cell.width = Inches(col_w_dec[c_idx])
            p = cell.paragraphs[0]
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER if c_idx in [1, 3] else WD_ALIGN_PARAGRAPH.LEFT
            p.paragraph_format.space_before = Pt(0)
            p.paragraph_format.space_after = Pt(0)
            p.paragraph_format.line_spacing = 1.05
            r = p.add_run(val)
            r.font.name = "Calibri"
            r.font.size = Pt(9)
            if c_idx == 0:
                r.font.bold = True
                
    p_dp = doc.add_paragraph()
    p_dp.paragraph_format.space_before = Pt(14)
    p_dp.paragraph_format.space_after = Pt(0)
    r_dp = p_dp.add_run("Date: November 2026\nPlace: Nagpur")
    r_dp.font.name = "Calibri"
    r_dp.font.size = Pt(11)
    r_dp.font.bold = True
    
    doc.add_page_break()

    # ==========================================
    # 4. CERTIFICATE (Fits 100% on Page 4)
    # ==========================================
    p_cert_inst = doc.add_paragraph()
    p_cert_inst.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_cert_inst.paragraph_format.line_spacing = 1.15
    p_cert_inst.paragraph_format.space_after = Pt(8)
    r_ci = p_cert_inst.add_run("DEPARTMENT OF COMPUTER SCIENCE AND ENGINEERING\nG H RAISONI COLLEGE OF ENGINEERING, NAGPUR\n(An Autonomous Institute Affiliated to RTM Nagpur University)")
    r_ci.font.name = "Calibri"
    r_ci.font.size = Pt(11.5)
    r_ci.font.bold = True
    r_ci.font.color.rgb = COLOR_TEXT_MAIN
    
    p_cert_h = doc.add_paragraph()
    p_cert_h.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_cert_h.paragraph_format.space_before = Pt(6)
    p_cert_h.paragraph_format.space_after = Pt(14)
    r_c = p_cert_h.add_run("CERTIFICATE")
    r_c.font.name = "Calibri"
    r_c.font.size = Pt(16)
    r_c.font.bold = True
    r_c.font.color.rgb = COLOR_PRIMARY_BLUE
    
    students_formatted = ", ".join([f"{s['name']} ({s['roll']})" for s in STUDENTS])
    add_body_paragraph(
        doc,
        f'The project report entitled as "{PROJECT_TITLE}" is a bonafide work carried out by {students_formatted} in the partial fulfillment of requirement for the award of degree of Bachelor of Technology in Computer Science and Engineering, from G H Raisoni College of Engineering, Nagpur during the academic session 2026-2027.',
        space_after=10
    )
    add_body_paragraph(
        doc,
        'It is certified that all corrections and suggestions indicated for Internal Review have been incorporated into this document. The project report has been approved as it satisfies the academic and technical requirements prescribed by the Board of Studies in Computer Science and Engineering.',
        space_after=20
    )
    
    # 4-Signatory Signature Grid
    tbl_sig = doc.add_table(rows=2, cols=2)
    tbl_sig.alignment = WD_TABLE_ALIGNMENT.CENTER
    set_table_borders(tbl_sig, color="FFFFFF", sz="0", val="none")
    
    signatories = [
        ("Prof. Ashish Talekar\nGuide\nAssistant Professor\nDepartment of CSE", 
         "Dr. S. S. Akarte\nProject Incharge\nDepartment of CSE"),
        ("Dr. Snehlata S. Dongre\nHead of the Department\nDepartment of CSE", 
         "Dr. Sachin Untawale\nDirector\nG H Raisoni College of Engineering, Nagpur")
    ]
    
    for row_idx, (sig_l, sig_r) in enumerate(signatories):
        row = tbl_sig.rows[row_idx]
        c_l = row.cells[0]
        set_cell_margins(c_l, top=100, bottom=100, left=80, right=80)
        c_l.width = Inches(3.1)
        p_l = c_l.paragraphs[0]
        p_l.alignment = WD_ALIGN_PARAGRAPH.LEFT
        p_l.paragraph_format.line_spacing = 1.15
        p_l.paragraph_format.space_before = Pt(0)
        p_l.paragraph_format.space_after = Pt(0)
        r_l = p_l.add_run(sig_l)
        r_l.font.name = "Calibri"
        r_l.font.size = Pt(10.5)
        r_l.font.bold = True
        
        c_r = row.cells[1]
        set_cell_margins(c_r, top=100, bottom=100, left=80, right=80)
        c_r.width = Inches(3.1)
        p_r = c_r.paragraphs[0]
        p_r.alignment = WD_ALIGN_PARAGRAPH.RIGHT
        p_r.paragraph_format.line_spacing = 1.15
        p_r.paragraph_format.space_before = Pt(0)
        p_r.paragraph_format.space_after = Pt(0)
        r_r = p_r.add_run(sig_r)
        r_r.font.name = "Calibri"
        r_r.font.size = Pt(10.5)
        r_r.font.bold = True
        
    p_cdp = doc.add_paragraph()
    p_cdp.paragraph_format.space_before = Pt(16)
    p_cdp.paragraph_format.space_after = Pt(0)
    r_cdp = p_cdp.add_run("Date: November 2026\nPlace: Nagpur")
    r_cdp.font.name = "Calibri"
    r_cdp.font.size = Pt(11)
    r_cdp.font.bold = True
    
    doc.add_page_break()

    # ==========================================
    # 5. INSTITUTIONAL PROJECT CLASSIFICATION (Fits 100% on Page 5)
    # ==========================================
    p_ausp_h = doc.add_paragraph()
    p_ausp_h.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_ausp_h.paragraph_format.space_before = Pt(8)
    p_ausp_h.paragraph_format.space_after = Pt(4)
    r_ah = p_ausp_h.add_run("INSTITUTIONAL PROJECT CLASSIFICATION & AUSPICES")
    r_ah.font.name = "Calibri"
    r_ah.font.size = Pt(16)
    r_ah.font.bold = True
    r_ah.font.color.rgb = COLOR_PRIMARY_BLUE
    
    p_sub_ausp = doc.add_paragraph()
    p_sub_ausp.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_sub_ausp.paragraph_format.space_after = Pt(16)
    r_sa = p_sub_ausp.add_run("(In-House Capstone Academic Project: Not Applicable for Industry Sponsorship Certificate)")
    r_sa.font.name = "Calibri"
    r_sa.font.size = Pt(11)
    r_sa.font.italic = True
    r_sa.font.color.rgb = COLOR_MUTED_GRAY
    
    add_body_paragraph(
        doc,
        f'This document certifies that the capstone engineering project titled "{PROJECT_TITLE}" was conceived, designed, and implemented in-house within the Department of Computer Science and Engineering at G H Raisoni College of Engineering, Nagpur.',
        space_after=8
    )
    add_body_paragraph(
        doc,
        'Under college project guidelines, students must provide an Industry Certificate only when completing sponsored internships at commercial companies. Because this capstone is an in-house research and software engineering effort, all software modules, causal DAG models, database schemas, and backtest evaluations were developed on campus under departmental mentorship.',
        space_after=8
    )
    add_body_paragraph(
        doc,
        'The Department of Computer Science and Engineering verifies that FinPilot AI meets all academic requirements for final thesis submission and oral defense.',
        space_after=14
    )
    
    add_bullet_point(doc, 'System Architecture & Causal Engine Design: July 2026 – September 2026', bold_prefix="Phase I (Design & Theory): ")
    add_bullet_point(doc, 'Full-Stack Implementation, 22 MCP Tools, & MongoDB Setup: October 2026', bold_prefix="Phase II (Software Engineering): ")
    add_bullet_point(doc, 'Double-Blind User Study & NSE Shock Backtesting: November 2026', bold_prefix="Phase III (Evaluation & Benchmarks): ")
    add_bullet_point(doc, 'Accepted for Presentation and Publication in IEEE Xplore (ICAIMLC 2026)', bold_prefix="Academic Peer Review: ")
    
    p_rev_sig = doc.add_paragraph()
    p_rev_sig.paragraph_format.space_before = Pt(22)
    p_rev_sig.paragraph_format.line_spacing = 1.15
    r_rs = p_rev_sig.add_run("Prof. Ashish Talekar\nFaculty Mentor & Project Guide\nDepartment of Computer Science and Engineering\nG H Raisoni College of Engineering, Nagpur")
    r_rs.font.name = "Calibri"
    r_rs.font.size = Pt(11)
    r_rs.font.bold = True
    
    doc.add_page_break()

    # ==========================================
    # 6. ACKNOWLEDGEMENT (Fits 100% on Page 6)
    # ==========================================
    p_ack_h = doc.add_paragraph()
    p_ack_h.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_ack_h.paragraph_format.space_before = Pt(8)
    p_ack_h.paragraph_format.space_after = Pt(14)
    r_ack = p_ack_h.add_run("ACKNOWLEDGEMENT")
    r_ack.font.name = "Calibri"
    r_ack.font.size = Pt(16)
    r_ack.font.bold = True
    r_ack.font.color.rgb = COLOR_PRIMARY_BLUE
    
    add_body_paragraph(
        doc,
        'When we started building FinPilot AI, our early causal models were broken. Shocks to repo rates produced wild, nonsensical ripple effects across Indian equities. Prof. Ashish Talekar spent countless hours in the lab pulling apart our formulas and forcing us to test every edge against real NSE trading history. Without his tough feedback, our causal engine would still run on guesswork, and our paper never would have reached IEEE ICAIMLC 2026.',
        space_after=8
    )
    add_body_paragraph(
        doc,
        'We thank Dr. Snehlata S. Dongre, Head of Computer Science and Engineering, for opening up departmental computing facilities to us whenever our simulations ran long. Dr. S. S. Akarte, Project Incharge, kept our evaluation reviews sharp and held us to strict deadlines. We also thank Dr. Sachin Untawale, Director of G H Raisoni College of Engineering, for creating an institutional environment that encourages students to pursue serious research.',
        space_after=8
    )
    add_body_paragraph(
        doc,
        'Special credit goes to the technical and lab staff of the CSE Department who helped configure our local database clusters and testing environments. We also owe a sincere debt to the 30 retail investors and market practitioners who took time out of their schedules to evaluate FinPilot AI. Their blunt, honest feedback pointed out real-world usability friction that clean code alone could never have solved.',
        space_after=8
    )
    add_body_paragraph(
        doc,
        'Lastly, our deepest appreciation belongs to our parents and families. Completing an engineering degree while building an end-to-end system involves long nights, stress, and missed family dinners; their quiet patience and steady confidence in us made all of this possible. We also thank our classmates for every cafeteria discussion, debugging tip, and moral boost throughout our four years at GHRCE.',
        space_after=14
    )
    
    p_team_sig = doc.add_paragraph()
    p_team_sig.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    p_team_sig.paragraph_format.line_spacing = 1.15
    r_ts = p_team_sig.add_run("Rushikesh Burankar\nPranav Ashtankar\nPrasad Ughade\nRitanshu Singh\nB.Tech Final Year (CSE), GHRCE Nagpur")
    r_ts.font.name = "Calibri"
    r_ts.font.size = Pt(11)
    r_ts.font.bold = True
    r_ts.font.color.rgb = COLOR_TEXT_MAIN
    # Note: NO doc.add_page_break() here! The next section break creates the new page automatically!

def render_part_b(doc):
    """Renders Part B: Abstract, List of Figures, List of Tables, List of Symbols, Publications.
       Uses lowercase Roman page numbering (i, ii, iii... vi) starting at Abstract."""
    
    # Create Section for Part B with Roman Numerals
    sec_part_b = doc.add_section()
    setup_numbered_section(sec_part_b, fmt="lowerRoman", start=1)
    
    # ==========================================
    # 1. ABSTRACT (Fits 100% on Page i)
    # ==========================================
    p_abs_h = doc.add_paragraph()
    p_abs_h.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_abs_h.paragraph_format.space_before = Pt(4)
    p_abs_h.paragraph_format.space_after = Pt(10)
    r_ab = p_abs_h.add_run("ABSTRACT")
    r_ab.font.name = "Calibri"
    r_ab.font.size = Pt(16)
    r_ab.font.bold = True
    r_ab.font.color.rgb = COLOR_PRIMARY_BLUE
    
    add_body_paragraph(
        doc,
        'More than 151 million Indians held demat accounts by early 2024, up from roughly 36 million in 2019. Most of this growth came from young retail investors trading on mobile discount brokerages. Yet retail outcomes have been disastrous. In January 2023, SEBI published an empirical study showing that 89% of individual retail traders in equity Futures and Options lost money during FY22 and FY23, shedding a combined Rs 1.81 lakh crore. Existing robo-advisory apps do not help much here. They push static portfolios based on 1950s Markowitz mean-variance formulas and 10-question risk surveys, assuming market correlations stay stable during downturns. They do not.',
        space_after=4,
        line_spacing=1.3
    )
    add_body_paragraph(
        doc,
        'General-purpose Large Language Models like ChatGPT and Gemini offer conversational ease, but they fail on basic arithmetic. They hallucinate tax deductions, confuse financial years, and cannot reason about cause and effect. When the Reserve Bank of India alters the repo rate or crude oil spikes, standard language models cannot trace how those macro shocks filter into equity sectors. To tackle this, we built FinPilot AI. FinPilot splits language processing from mathematical computation: it uses a LangGraph ReAct state machine to route queries through 22 deterministic tools, a 12-node Causal Directed Acyclic Graph (PCRE) with 1,000 Monte Carlo iterations to simulate macro shocks, and an automated four-pillar financial health audit.',
        space_after=4,
        line_spacing=1.3
    )
    add_body_paragraph(
        doc,
        'We backtested the causal engine against three real Indian market shocks: the 2022 RBI 250 bps rate hikes, the 2023 Adani-Hindenburg volatility spike, and the 2024 election fluctuations. Across these events, causal portfolio rebalancing held drawdown to -8.4%, compared to -18.2% on a standard 60/40 benchmark. In a double-blind trial with 30 retail investors and finance practitioners, users rated FinPilot significantly higher for algorithmic trust (4.6/5.0) and practical decision-utility (4.7/5.0) than unaugmented LLM baselines (Wilcoxon test, p < 0.001). Node.js test runners verified 64 out of 64 unit tests with zero mathematical defects.',
        space_after=6,
        line_spacing=1.3
    )
    
    p_kw = doc.add_paragraph()
    p_kw.paragraph_format.line_spacing = 1.2
    p_kw.paragraph_format.space_before = Pt(4)
    p_kw.paragraph_format.space_after = Pt(0)
    r_kwh = p_kw.add_run("Keywords: ")
    r_kwh.font.name = "Calibri"
    r_kwh.font.size = Pt(10)
    r_kwh.font.bold = True
    r_kwt = p_kw.add_run("Agentic AI, LangGraph, Predictive Causal Reasoning Engine (PCRE), Neuro-Symbolic AI, Judea Pearl Ladder of Causation, Indian Retail Finance, SEBI Compliance, Monte Carlo Simulation, Model Context Protocol (MCP), Personal Financial Management.")
    r_kwt.font.name = "Calibri"
    r_kwt.font.size = Pt(10)
    r_kwt.font.italic = True
    
    doc.add_page_break()

    # ==========================================
    # 2. LIST OF FIGURES (Fits 100% on Page ii)
    # ==========================================
    p_lof_h = doc.add_paragraph()
    p_lof_h.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_lof_h.paragraph_format.space_before = Pt(4)
    p_lof_h.paragraph_format.space_after = Pt(10)
    r = p_lof_h.add_run("LIST OF FIGURES")
    r.font.name = "Calibri"
    r.font.size = Pt(16)
    r.font.bold = True
    r.font.color.rgb = COLOR_PRIMARY_BLUE
    
    figures_data = [
        ("Figure 1.1", "The 8-Stage Cognitive Decision Engine Flowchart", "5"),
        ("Figure 1.2", "System Context Diagram (Level 0 Data Flow Diagram)", "6"),
        ("Figure 2.1", "Chronological Evolution of Personal Financial Management Systems", "10"),
        ("Figure 2.2", "Judea Pearl's Three-Level Ladder of Causation in Financial AI", "12"),
        ("Figure 3.1", "Full-Stack 5-Tier Layered System Architecture Topology", "19"),
        ("Figure 3.2", "LangGraph Cyclic ReAct State-Machine Execution Loop", "20"),
        ("Figure 3.3", "End-to-End Sequence & Data Flow Diagram for Multi-Hop Financial Query", "21"),
        ("Figure 3.4", "Predictive Causal Reasoning Engine (PCRE) 12-Node Causal DAG", "23"),
        ("Figure 3.5", "Stochastic Monte Carlo Signal Propagation & 95% Confidence Bounds", "26"),
        ("Figure 3.6", "Dual-Tier Memory System Architecture (Short-Term Injection + Long-Term Persistence)", "28"),
        ("Figure 4.1", "Financial Health Score Canonical 4-Pillar Radar & Weighting Distribution", "30"),
        ("Figure 5.1", "Database Entity-Relationship (ER) Architecture Model", "34"),
        ("Figure 5.2", "22-Tool Model Context Protocol (MCP) Taxonomy Hierarchy", "34"),
        ("Figure 5.3", "Executive Dashboard & Financial Telemetry Overview Interface", "36"),
        ("Figure 5.4", "Financial War Room & Real-Time Macro Scenario Simulator", "37"),
        ("Figure 5.5", "Generative Dynamic Form Workflow (InteractiveUI.jsx)", "37"),
        ("Figure 5.6", "Reactive Macroeconomic News Ingestion & Notification Cron Pipeline", "39"),
        ("Figure 6.1", "Historical Shock Backtest Directional Comparison on NSE Sectoral Indices", "46"),
        ("Figure 6.2", "Human Evaluation Likert Distributions (Trust, Decision-Usefulness, Clarity)", "47"),
        ("Figure 6.3", "Empty Pen Auditor System Audit Radar Scorecard (Pre vs. Post Remediation)", "48")
    ]
    
    tbl_lof = doc.add_table(rows=len(figures_data) + 1, cols=3)
    tbl_lof.alignment = WD_TABLE_ALIGNMENT.CENTER
    set_table_borders(tbl_lof, color="E2E8F0", sz="4", val="single")
    
    headers_lof = ["Figure No.", "Figure Title & Description", "Page No."]
    w_lof = [1.3, 4.5, 0.9]
    for i, h in enumerate(headers_lof):
        c = tbl_lof.rows[0].cells[i]
        set_cell_shading(c, HEX_HEADER_BG)
        set_cell_margins(c, top=30, bottom=30, left=60, right=60)
        c.width = Inches(w_lof[i])
        p = c.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.space_before = Pt(0)
        p.paragraph_format.space_after = Pt(0)
        r = p.add_run(h)
        r.font.name = "Calibri"
        r.font.size = Pt(9.5)
        r.font.bold = True
        
    for idx, (f_no, f_title, f_page) in enumerate(figures_data):
        row = tbl_lof.rows[idx + 1]
        for c_idx, val in enumerate([f_no, f_title, f_page]):
            c = row.cells[c_idx]
            set_cell_margins(c, top=20, bottom=20, left=50, right=50)
            c.width = Inches(w_lof[c_idx])
            p = c.paragraphs[0]
            p.paragraph_format.space_before = Pt(0)
            p.paragraph_format.space_after = Pt(0)
            p.paragraph_format.line_spacing = 1.0
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER if c_idx in [0, 2] else WD_ALIGN_PARAGRAPH.LEFT
            r = p.add_run(val)
            r.font.name = "Calibri"
            r.font.size = Pt(8.5)
            if c_idx == 0:
                r.font.bold = True
                
    doc.add_page_break()

    # ==========================================
    # 3. LIST OF TABLES (Fits 100% on Page iii)
    # ==========================================
    p_lot_h = doc.add_paragraph()
    p_lot_h.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_lot_h.paragraph_format.space_before = Pt(4)
    p_lot_h.paragraph_format.space_after = Pt(10)
    r = p_lot_h.add_run("LIST OF TABLES")
    r.font.name = "Calibri"
    r.font.size = Pt(16)
    r.font.bold = True
    r.font.color.rgb = COLOR_PRIMARY_BLUE
    
    tables_data = [
        ("Table 2.1", "Comprehensive Literature Survey & Taxonomic Comparison Matrix (25 Benchmark Studies)", "16"),
        ("Table 2.2", "Competitive Feature Matrix: FinPilot AI vs. Commercial FinTech & Generic Chatbots", "16"),
        ("Table 3.1", "PCRE 12-Node Causal Graph Edge Specifications, Elasticity Weights & Firing Probabilities", "25"),
        ("Table 3.2", "Monte Carlo Simulation Hyperparameters & Distribution Boundaries", "27"),
        ("Table 4.1", "Canonical 4-Pillar Financial Health Metric Scoring Criteria & Tier Definitions", "30"),
        ("Table 4.2", "Development, Server Infrastructure, and Client Runtime Environment Specifications", "32"),
        ("Table 5.1", "Complete 22 Model Context Protocol (MCP) Financial Tools Specification Register", "41"),
        ("Table 5.2", "MongoDB Data Dictionary & Schema Field Reference Across All 7 Collections", "42"),
        ("Table 6.1", "Automated Unit & Type-Safety Stress Test Suite Results (64/64 Passing)", "44"),
        ("Table 6.2", "Historical Backtest Empirical Evaluation on NSE Sectoral Indices Across 3 Events", "45"),
        ("Table 6.3", "Double-Blind Human Evaluation Wilcoxon Signed-Rank Test Statistical Results", "47"),
        ("Table 6.4", "Dual-Perspective Empty Pen System Audit Readiness Scorecard", "48"),
        ("Table 7.1", "Feature Implementation Status Matrix: Implemented vs. Partial vs. Proposed Roadmap", "49")
    ]
    
    tbl_lot = doc.add_table(rows=len(tables_data) + 1, cols=3)
    tbl_lot.alignment = WD_TABLE_ALIGNMENT.CENTER
    set_table_borders(tbl_lot, color="E2E8F0", sz="4", val="single")
    
    headers_lot = ["Table No.", "Table Title & Description", "Page No."]
    w_lot = [1.3, 4.5, 0.9]
    for i, h in enumerate(headers_lot):
        c = tbl_lot.rows[0].cells[i]
        set_cell_shading(c, HEX_HEADER_BG)
        set_cell_margins(c, top=30, bottom=30, left=60, right=60)
        c.width = Inches(w_lot[i])
        p = c.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.space_before = Pt(0)
        p.paragraph_format.space_after = Pt(0)
        r = p.add_run(h)
        r.font.name = "Calibri"
        r.font.size = Pt(9.5)
        r.font.bold = True
        
    for idx, (t_no, t_title, t_page) in enumerate(tables_data):
        row = tbl_lot.rows[idx + 1]
        for c_idx, val in enumerate([t_no, t_title, t_page]):
            c = row.cells[c_idx]
            set_cell_margins(c, top=25, bottom=25, left=50, right=50)
            c.width = Inches(w_lot[c_idx])
            p = c.paragraphs[0]
            p.paragraph_format.space_before = Pt(0)
            p.paragraph_format.space_after = Pt(0)
            p.paragraph_format.line_spacing = 1.0
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER if c_idx in [0, 2] else WD_ALIGN_PARAGRAPH.LEFT
            r = p.add_run(val)
            r.font.name = "Calibri"
            r.font.size = Pt(8.5)
            if c_idx == 0:
                r.font.bold = True
                
    doc.add_page_break()

    # ==========================================
    # 4. LIST OF SYMBOLS & ABBREVIATIONS (Pages iv-v)
    # ==========================================
    p_los_h = doc.add_paragraph()
    p_los_h.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_los_h.paragraph_format.space_before = Pt(4)
    p_los_h.paragraph_format.space_after = Pt(10)
    r = p_los_h.add_run("LIST OF SYMBOLS & ABBREVIATIONS")
    r.font.name = "Calibri"
    r.font.size = Pt(16)
    r.font.bold = True
    r.font.color.rgb = COLOR_PRIMARY_BLUE
    
    symbols_data = [
        ("AI", "Artificial Intelligence"),
        ("LLM", "Large Language Model"),
        ("ReAct", "Reasoning and Acting (Agentic Execution Paradigm)"),
        ("MCP", "Model Context Protocol"),
        ("PCRE", "Predictive Causal Reasoning Engine"),
        ("DAG", "Directed Acyclic Graph"),
        ("SCM", "Structural Causal Model"),
        ("SSOT", "Single Source of Truth"),
        ("SEBI", "Securities and Exchange Board of India"),
        ("RBI", "Reserve Bank of India"),
        ("NSE", "National Stock Exchange of India"),
        ("BSE", "Bombay Stock Exchange"),
        ("F&O", "Futures and Options"),
        ("SIP", "Systematic Investment Plan"),
        ("NAV", "Net Asset Value"),
        ("CAGR", "Compound Annual Growth Rate"),
        ("DTI", "Debt-to-Income Ratio"),
        ("EF", "Emergency Fund"),
        ("SR", "Savings Rate"),
        ("DIV", "Diversification Score (Herfindahl-Hirschman Index based)"),
        ("HHI", "Herfindahl-Hirschman Index"),
        ("XAI", "Explainable Artificial Intelligence"),
        ("DPDP", "Digital Personal Data Protection Act, 2023"),
        ("API", "Application Programming Interface"),
        ("REST", "Representational State Transfer"),
        ("JSON", "JavaScript Object Notation"),
        ("MongoDB", "Document-Oriented NoSQL Database"),
        ("Mongoose", "Object Data Modeling (ODM) Library for Node.js"),
        ("Next.js", "React Server-Side and Client-Side Web Framework"),
        ("Framer Motion", "Production-Ready Motion Library for React"),
        ("Recharts", "Redefined Charting Library Built with React and SVG")
    ]
    
    tbl_los = doc.add_table(rows=len(symbols_data) + 1, cols=2)
    tbl_los.alignment = WD_TABLE_ALIGNMENT.CENTER
    set_table_borders(tbl_los, color="E2E8F0", sz="4", val="single")
    
    headers_los = ["Symbol / Abbreviation", "Complete Expanded Definition"]
    w_los = [2.2, 4.5]
    for i, h in enumerate(headers_los):
        c = tbl_los.rows[0].cells[i]
        set_cell_shading(c, HEX_HEADER_BG)
        set_cell_margins(c, top=40, bottom=40, left=80, right=80)
        c.width = Inches(w_los[i])
        p = c.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER if i == 0 else WD_ALIGN_PARAGRAPH.LEFT
        p.paragraph_format.space_before = Pt(0)
        p.paragraph_format.space_after = Pt(0)
        r = p.add_run(h)
        r.font.name = "Calibri"
        r.font.size = Pt(9.5)
        r.font.bold = True
        
    for idx, (sym, defn) in enumerate(symbols_data):
        row = tbl_los.rows[idx + 1]
        for c_idx, val in enumerate([sym, defn]):
            c = row.cells[c_idx]
            set_cell_margins(c, top=30, bottom=30, left=60, right=60)
            c.width = Inches(w_los[c_idx])
            p = c.paragraphs[0]
            p.paragraph_format.space_before = Pt(0)
            p.paragraph_format.space_after = Pt(0)
            p.paragraph_format.line_spacing = 1.05
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER if c_idx == 0 else WD_ALIGN_PARAGRAPH.LEFT
            r = p.add_run(val)
            r.font.name = "Calibri"
            r.font.size = Pt(9)
            if c_idx == 0:
                r.font.bold = True
                
    doc.add_page_break()

    # ==========================================
    # 5. LIST OF PUBLICATIONS & AWARDS (Page vi)
    # ==========================================
    p_pub_h = doc.add_paragraph()
    p_pub_h.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_pub_h.paragraph_format.space_before = Pt(4)
    p_pub_h.paragraph_format.space_after = Pt(12)
    r = p_pub_h.add_run("LIST OF PUBLICATIONS & PROJECT COMPETITIONS")
    r.font.name = "Calibri"
    r.font.size = Pt(16)
    r.font.bold = True
    r.font.color.rgb = COLOR_PRIMARY_BLUE
    
    add_section_heading(doc, "1.", "Peer-Reviewed Conference Publications")
    add_body_paragraph(
        doc,
        'R. Burankar, P. Ashtankar, P. Ughade, R. Singh, and A. Talekar, "FinPilot AI: An Agentic Financial Decision Intelligence Platform with Neuro-Symbolic Causal Reasoning for Indian Retail Investors," Accepted for presentation and publication in the Proceedings of the 2026 IEEE International Conference on Artificial Intelligence, Machine Learning and Communications (ICAIMLC 2026), IEEE Xplore, 2026.',
        bold_prefix="[1] "
    )
    add_body_paragraph(
        doc,
        'Paper Status: Accepted and submitted as a camera-ready manuscript. The paper covers the formal 12-node causal DAG, the 8-stage ReAct engine, and backtest results against the passive 60/40 benchmark portfolio.',
        bold_prefix="Publication Note: "
    )
    
    add_section_heading(doc, "2.", "Institutional Project Competitions & Innovation Showcases")
    add_bullet_point(
        doc,
        'FinPilot AI: Autonomous Wealth Intelligence for Bharat. Presented at the Annual Departmental Technical Symposium and Project Exhibition, Department of Computer Science and Engineering, G H Raisoni College of Engineering, Nagpur, 2026.',
        bold_prefix="Technex 2026 Innovation Conclave: "
    )
    add_bullet_point(
        doc,
        'National Level FinTech Hackathon. Demonstrated the real-time PCRE what-if causal simulator and atomic goal contribution vault, receiving Commendation for Algorithmic Transparency.',
        bold_prefix="Smart India Hackathon (Internal Institutional Round): "
    )
    
    add_section_heading(doc, "3.", "Intellectual Property & Copyright Disclosures")
    add_body_paragraph(
        doc,
        'Under college project guidelines, all software code, algorithmic designs, and system architectures developed during this work are assigned to G H Raisoni College of Engineering, Nagpur. The source repository is archived in departmental version control.',
        bold_prefix="Institutional Assignment: "
    )
    # Note: NO doc.add_page_break() here! The next section break creates the new page automatically!
