"""Dong so do len anh chup hop thoai CC10 (800x640). Chay: python -I num_cc10.py <thu muc nguon> <thu muc dich>"""
import os
import sys
from PIL import Image, ImageDraw, ImageFont

TOP = [(14, 129), (14, 155), (14, 181), (14, 208), (14, 234), (323, 128), (222, 237), (347, 128), (410, 189),
       (506, 124), (489, 225), (697, 124), (663, 225)]
POINTS = {
    'picture': [(192, 130), (552, 437), (139, 534), (276, 534), (412, 534), (532, 127), (729, 137)],
    'plates': [(214, 156), (704, 207), (700, 279), (648, 353), (665, 417), (16, 548)],
    'web-bolts': TOP + [(424, 342), (490, 376), (192, 497), (352, 497), (192, 522), (518, 556)],
    'flange-bolts': TOP + [(26, 338), (324, 338), (150, 451), (318, 451), (150, 476), (578, 389), (544, 446)],
    'bracket': [(467, 153), (437, 229), (483, 303), (756, 234), (88, 418), (325, 418), (395, 418), (635, 418), (184, 541), (336, 541)],
    'column-web': [(119, 180), (470, 179), (138, 362), (488, 362), (633, 197), (633, 407), (198, 479)],
    'stiffeners': [(108, 227), (346, 337), (97, 443), (108, 521), (352, 521), (749, 210), (727, 150), (617, 380), (736, 395), (666, 480)],
    'parts': [(147, 146 + 29 * i) for i in range(8)],
    'welds': [(378, 214), (759, 214), (378, 420), (759, 420)],
}
# anh model: cat quanh moi noi (bo phan vien trong)
MODEL = {'model-canh-cot.png': ('model-dam-vao-canh-cot.png', (480, 170, 1100, 600)),
         'model-dam-phu.png': ('model-dam-vao-dam-gusset.png', (520, 210, 1100, 590)),
         'model-2-dam.png': ('model-2-dam-vao-cot.png', (440, 220, 1140, 640)),
         'model-dinh-cot.png': ('model-dinh-cot-2-dam.png', (440, 240, 1140, 640))}


def rolled_grid(src, dst):
    """Ghep lai 4 o cua anh tong hop, bo chu tieng Viet in san (chu thich nam trong bai, 2 ngon ngu)."""
    im = Image.open(src).convert('RGB')
    cw, ch, gap = 480, 340, 10
    out = Image.new('RGB', (2 * cw + gap, 2 * ch + gap), 'white')
    for i, box in enumerate([(10, 36, 490, 356), (500, 36, 980, 376), (10, 406, 490, 746), (550, 406, 930, 676)]):
        cell = im.crop(box)
        out.paste(cell, ((i % 2) * (cw + gap) + (cw - cell.width) // 2, (i // 2) * (ch + gap) + (ch - cell.height) // 2))
    out.save(dst, optimize=True)


def lock_states(src, dst):
    """Hai o khi khoa (tren) va khi mo (duoi), bo tieu de tieng Viet khong dau in san."""
    im = Image.open(src).convert('RGB')
    a, b = im.crop((10, 50, 361, 120)), im.crop((395, 50, 746, 120))
    out = Image.new('RGB', (a.width, a.height + b.height + 12), 'white')
    out.paste(a, (0, 0))
    out.paste(b, (0, a.height + 12))
    out.save(dst, optimize=True)


def mark(src, dst, pts):
    im = Image.open(src).convert('RGB')
    s = 4
    layer = Image.new('RGBA', (im.width * s, im.height * s), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    f = ImageFont.truetype('arialbd.ttf', 11 * s)
    for i, (x, y) in enumerate(pts, 1):
        r = 9
        d.ellipse([(x - r) * s, (y - r) * s, (x + r) * s, (y + r) * s], fill=(214, 40, 40, 255), outline=(255, 255, 255, 255), width=s)
        d.text((x * s, y * s), str(i), font=f, fill=(255, 255, 255, 255), anchor='mm')
    layer = layer.resize(im.size, Image.LANCZOS)
    im.paste(layer, (0, 0), layer)
    im.save(dst, optimize=True)


if __name__ == '__main__':
    src, out = sys.argv[1], sys.argv[2]
    for tab, pts in POINTS.items():
        shot = 'dlg-picture-1.08.png' if tab == 'picture' else 'dlg-%s.png' % tab
        mark(os.path.join(src, shot), os.path.join(out, 'dlg-%s.png' % tab), pts)
    Image.open(os.path.join(src, 'dlg-license.png')).convert('RGB').save(os.path.join(out, 'dlg-license.png'), optimize=True)
    for name, (file, box) in MODEL.items():
        Image.open(os.path.join(src, file)).convert('RGB').crop(box).save(os.path.join(out, name), optimize=True)
    rolled_grid(os.path.join(src, 'CC10_1.08_bracket-thep-hinh.png'), os.path.join(out, 'model-thep-hinh.png'))
    lock_states(os.path.join(src, 'CC10_1.09_khoa-bracket-type.png'), os.path.join(out, 'khoa-bracket-type.png'))
    print('ok', len(POINTS) + 3 + len(MODEL))
