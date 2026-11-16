import os
from PIL import Image

diagram_dir = r"booklet_output\assets\diagrams"
for f in sorted(os.listdir(diagram_dir)):
    if f.endswith(".png"):
        p = os.path.join(diagram_dir, f)
        im = Image.open(p)
        w, h = im.size
        ratio = h / w
        h_at_5_8 = 5.8 * ratio
        print(f"{f:<35}: {w:>4}x{h:<4} (aspect: {w/h:.2f}, h at 5.8\" = {h_at_5_8:.2f}\" = {h_at_5_8*72:.1f} pt)")
