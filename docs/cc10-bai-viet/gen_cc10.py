# -*- coding: utf-8 -*-
"""Sinh public/tekla/component/splice-bracket.html tu khung bai CC3 (dung sua tay file .html).
Chay o goc repo:
  python -I docs/cc10-bai-viet/num_cc10.py <thu muc anh chup> public/tekla/component/img/splice-bracket  (danh so anh)
  python -I docs/cc10-bai-viet/gen_cc10.py
"""
import io
import os

C = 'public/tekla/component/'
IMG = C + 'img/splice-bracket/'
base = io.open(C + 'peb-bracket.html', encoding='utf-8').read()
head = base[:base.index('<body>')]
header = base[base.index('<body>'):base.index('<main class="page">')]
tail = base[base.index('      <section aria-labelledby="tai-ve">'):]

TITLE_VI = 'iVidLab Splice Bracket (CC10) — Nối dầm qua đoạn chờ bằng bản ốp cánh, ốp bụng và bu-lông'
TITLE_EN = 'iVidLab Splice Bracket (CC10) – Shop-welded bracket with a bolted flange and web cover plate splice'
DESC = 'Splice Bracket (CC10): đoạn dầm chờ hàn vào cột hoặc dầm chính, nối với dầm bằng bản ốp cánh ngoài và trong, hai bản ốp bụng, tấm đệm và bu-lông trong Tekla Structures. Tekla 2016 trở lên, dùng thử 15 ngày.'
OG_DESC = 'Dầm vào cánh hoặc bụng cột, dầm vào dầm, đỉnh cột 1–4 dầm; bản ốp và bu-lông tự tính theo tiết diện. Dùng thử 15 ngày.'
URL = 'https://ividlab.com/tekla/component/splice-bracket.html'
COVER = 'https://ividlab.com/tekla/component/img/splice-bracket/tekla-moi-noi.png'

start = head.index('  <title')
end = head.index('  <link rel="icon"')
meta = f'''  <title data-en="{TITLE_EN} - iViDLab">{TITLE_VI} - iViDLab</title>
  <meta name="description" content="{DESC}" />
  <link rel="canonical" href="{URL}" />
  <meta property="og:type" content="article" />
  <meta property="og:site_name" content="iViDLab" />
  <meta property="og:title" content="{TITLE_VI}" />
  <meta property="og:description" content="{OG_DESC}" />
  <meta property="og:image" content="{COVER}" />
  <meta property="og:url" content="{URL}" />
  <meta name="twitter:card" content="summary_large_image" />
'''
head = head[:start] + meta + head[end:]
start = head.index('  <script type="application/ld+json">')
end = head.index('  <style>')
ld = f'''  <script type="application/ld+json">{{"@context":"https://schema.org","@type":"Article","headline":"{TITLE_VI}","url":"{URL}","description":"{DESC}","image":"{COVER}","inLanguage":"vi","datePublished":"2026-12-19","dateModified":"2026-12-27","author":{{"@type":"Organization","name":"iViDLab","url":"https://ividlab.com"}},"publisher":{{"@type":"Organization","name":"iViDLab","url":"https://ividlab.com","logo":{{"@type":"ImageObject","url":"https://ividlab.com/logo.svg"}}}}}}</script>
  <script type="application/ld+json">{{"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{{"@type":"ListItem","position":1,"name":"iViDLab","item":"https://ividlab.com/"}},{{"@type":"ListItem","position":2,"name":"Tekla App & Component","item":"https://ividlab.com/tekla-component/"}},{{"@type":"ListItem","position":3,"name":"{TITLE_VI}","item":"{URL}"}}]}}</script>
'''
head = head[:start] + ld + head[end:]


def png_size(path):
    with open(path, 'rb') as f:
        b = f.read(24)
    return int.from_bytes(b[16:20], 'big'), int.from_bytes(b[20:24], 'big')


def figure(name, alt, caption):
    path = IMG + name
    if not os.path.exists(path):
        return ''
    w, h = png_size(path)
    return (f'        <figure class="media">\n'
            f'          <img src="img/splice-bracket/{name}" width="{w}" height="{h}" alt="{alt}" loading="lazy">\n'
            f'          <figcaption>{caption}</figcaption>\n'
            f'        </figure>\n')


def table(rows, lang):
    th = ('Ô trên hộp thoại', 'Mặc định', 'Ý nghĩa') if lang == 'vi' else ('Field', 'Default', 'Meaning')
    out = ['        <div class="table-wrap">', '          <table>',
           f'            <thead><tr><th>{th[0]}</th><th>{th[1]}</th><th>{th[2]}</th></tr></thead>', '            <tbody>']
    for r in rows:
        num, label, attr, default = r[:4]
        text = r[4] if lang == 'vi' else r[5]
        n = f'<span class="dlg-num">{num}</span>' if num else ''
        code = f'<br><code>{attr}</code>' if attr else ''
        out.append(f'              <tr><td>{n}<strong>{label}</strong>{code}</td><td>{default}</td><td>{text}</td></tr>')
    out += ['            </tbody>', '          </table>', '        </div>']
    return '\n'.join(out) + '\n'


def bolts(p, b):
    """13 o hang tren, giong nhau o hai tab bu-long (1.07). p = tien to phia doan cho, b = phia dam."""
    return [
        (1, 'Bolt size', p + 'Size', '20', 'Đường kính bu-lông.', 'Bolt diameter.'),
        (2, 'Bolt standard', p + 'Std', '933 - GR8.8', 'Tiêu chuẩn bu-lông lấy từ catalog của Tekla.', 'Bolt standard from the Tekla bolt catalog.'),
        (3, 'Tolerance', p + 'Tol', '2', 'Dung sai lỗ (mm).', 'Hole tolerance (mm).'),
        (4, 'Thread in mat', p + 'Thread', 'Default', 'Default = Yes. Với bu-lông ren suốt (933), chọn No thì Tekla vẽ bu-lông không có đầu.', 'Default = Yes. With fully threaded bolts (933), "No" makes Tekla draw the bolts without heads.'),
        (5, 'Assembled', p + 'Site', 'Site', 'Site (bắt ở công trường) hoặc Workshop.', 'Site or Workshop.'),
        (6, 'Bolt parts', '', 'Bolt, 1 washer, 1 nut', 'Các ô tick: bu-lông, ba vị trí long đen, hai vị trí đai ốc (như tab bu-lông của Tekla).', 'Tick boxes: bolt, three washer positions, two nut positions (as on a Tekla bolt tab).'),
        (7, 'Effect in modify', '', '✓', 'Bỏ tick thì Modify không đổi các bộ phận bu-lông của liên kết đã có.', 'Untick to leave the bolt parts of existing connections unchanged on Modify.'),
        (8, 'Extra length', p + 'Extra', '0', 'Chiều dài bu-lông cộng thêm (ô trên cùng của khung).', 'Extra bolt length (the upper box of the frame).'),
        (9, 'Cut length', p + 'Cut', '0', '0 = tự động theo chiều dày chồng tấm.', '0 = automatic from the thickness of the plate pack.'),
        (10, 'Primary bolts: Slot X / Y', p + 'SlotX, ' + p + 'SlotY', '0', 'Phía đoạn chờ: chiều dài lỗ ô-van dọc dầm (X, ô dưới hình) và ngang (Y, ô bên trái). 0 = lỗ tròn.', 'Bracket side: slot length along the beam (X, box under the picture) and across (Y, box on the left). 0 = round hole.'),
        (11, 'Primary bolts: Hole type, Rotate Slots', p + 'Hole, ' + p + 'Rot', 'Default', 'Default, Slotted, Oversized: chỉ tác dụng khi có chiều dài ô-van (Default = slotted). Rotate Slots: Default, Odd, Even, Parallel.', 'Default, Slotted, Oversized: applies only when a slot length is given (Default = slotted). Rotate Slots: Default, Odd, Even, Parallel.'),
        (12, 'Secondary bolts: Slot X / Y', b + 'SlotX, ' + b + 'SlotY', '0', 'Như trên, cho các lỗ phía dầm.', 'Same, for the holes on the beam side.'),
        (13, 'Secondary bolts: Hole type, Rotate Slots', b + 'Hole, ' + b + 'Rot', 'Default', 'Như trên, cho các lỗ phía dầm.', 'Same, for the holes on the beam side.'),
    ]


PICTURE = [
    (1, 'Bracket length (to gap centre)', 'sbLen', '500', 'Từ mặt cột (hoặc dầm chính) tới tâm khe hở. Tự tăng nếu bản ốp sẽ chạm cấu kiện chính.', 'Column (or main beam) face to the centre of the gap. Increased automatically if the splice plates would touch the main member.'),
    (2, 'Gap', 'sbGap', '5', 'Khe hở giữa đầu đoạn chờ và đầu dầm.', 'Clear gap between the bracket end and the beam end.'),
    (3, 'Joint 2', 'sbLenJ2', '0', 'Chiều dài đoạn chờ của dầm thứ hai. 0 = như Joint 1.', 'Bracket length for the second beam. 0 = same as joint 1.'),
    (4, 'Joint 3', 'sbLenJ3', '0', 'Như trên, cho dầm thứ ba.', 'Same, for the third beam.'),
    (5, 'Joint 4', 'sbLenJ4', '0', 'Như trên, cho dầm thứ tư.', 'Same, for the fourth beam.'),
    (6, 'Bracket type (I/H beam)', 'sbBrType', 'Built-up plates', 'Built-up plates: đoạn chờ bằng tấm tổ hợp hàn. Rolled section: đoạn chờ là một thanh thép hình I/H. Chỉ áp dụng cho dầm thép hình; dầm PEB Member luôn là tấm tổ hợp.', 'Built-up plates: a welded plate bracket. Rolled section: the bracket is one rolled I/H member. Rolled beams only; PEB Member beams always get welded plates.'),
    (7, 'Rolled profile', 'sbBrProf', '—', 'Profile của đoạn chờ thép hình. Để trống = cùng profile với dầm.', 'Profile of the rolled bracket. Empty = the same profile as the beam.'),
]
PLATES = [
    (1, 'Outer plate width', 'sbFoW', '0', '0 = bằng bề rộng cánh.', '0 = the flange width.'),
    (2, 'Outer flange plate thickness', 'sbFoT', '0', '0 = chiều dày tấm tiêu chuẩn nhỏ nhất không mỏng hơn cánh.', '0 = the smallest standard plate not thinner than the flange.'),
    (3, 'Inner flange plate thickness', 'sbFiT', '0', '0 = tự động, như bản ốp ngoài.', '0 = automatic, as for the outer plate.'),
    (4, 'Web plate height', 'sbWH', '0', '0 = tự động theo khoảng trống giữa hai cánh.', '0 = automatic from the clear web depth.'),
    (5, 'Web plate thickness', 'sbWT', '0', '0 = tự động, không mỏng hơn bụng và tối thiểu 6.', '0 = automatic, not thinner than the web and at least 6.'),
    (6, 'Inner flange plates', 'sbInner', 'Both sides of web', 'Both sides of web: hai bản ốp trong ở hai bên bụng. None: không dùng bản ốp trong. Cánh quá hẹp thì tự bỏ và có cảnh báo.', 'Both sides of web: two inner plates, one each side of the web. None: no inner plates. Omitted with a warning if the flange is too narrow.'),
]
WEB = bolts('sb', 'sbB') + [
    (14, 'Bolt to top / bottom edge', 'sbWe', '40', 'Khoảng cách từ bu-lông tới mép trên và mép dưới bản ốp bụng.', 'Distance from the bolts to the top and bottom edges of the web plate.'),
    (15, 'Bolt rows, row pitch', 'sbWn, sbWp', '0', 'Số hàng và bước hàng. 0 = tự động.', 'Number of rows and row pitch. 0 = automatic.'),
    (16, 'Beam end to 1st column', 'sbWe1', '40', 'Từ đầu dầm tới cột bu-lông đầu tiên.', 'Beam end to the first bolt column.'),
    (17, 'Last column to plate end', 'sbWe2', '40', 'Từ cột bu-lông cuối tới đầu bản ốp bụng.', 'Last bolt column to the end of the web plate.'),
    (18, 'Bolt columns, column pitch', 'sbWc, sbWcp', '1 / 60', 'Số cột bu-lông mỗi bên khe và khoảng cách giữa các cột.', 'Bolt columns on each side of the gap and their spacing.'),
    (19, 'Head side', 'sbFlip', 'Default', 'Chọn bằng ảnh. Flipped đảo phía đầu bu-lông.', 'Picture combo. Flipped swaps the bolt head side.'),
]
FLANGE = bolts('sbF', 'sbFB') + [
    (14, 'Gauge, inner lines', 'sbFg', '0', 'Khoảng cách ngang giữa hai đường bu-lông gần bụng nhất. 0 = tự động.', 'Distance across the web between the bolt lines nearest to it. 0 = automatic.'),
    (15, 'Gauge, outer lines', 'sbFg2', '0', 'Khoảng cách ngang giữa hai đường phía ngoài. 0 = không có. Chỉ nhập ô này thì đường trong tự đặt sát bụng.', 'Distance across the web between the outer bolt lines. 0 = none. Entered on its own, the inner lines are placed next to the web automatically.'),
    (16, 'Beam end to 1st bolt', 'sbE1', '40', 'Từ đầu dầm tới hàng bu-lông đầu tiên.', 'Beam end to the first bolt row.'),
    (17, 'Last bolt to plate end', 'sbE2', '40', 'Từ hàng bu-lông cuối tới đầu bản ốp.', 'Last bolt row to the plate end.'),
    (18, 'Bolt rows, row pitch', 'sbFn, sbFp', '3 / 60', 'Số hàng bu-lông mỗi bên khe (đếm dọc dầm) và bước hàng.', 'Rows on each side of the gap (counted along the beam) and row pitch.'),
    (19, 'Lines per side of web', 'sbLines', 'Automatic', 'Chọn bằng ảnh: Automatic, 1 hoặc 2 đường bu-lông mỗi bên bụng.', 'Picture combo: Automatic, 1 or 2 bolt lines on each side of the web.'),
    (20, 'Head side', 'sbFFlip', 'Default', 'Chọn bằng ảnh. Flipped đảo phía đầu bu-lông.', 'Picture combo. Flipped swaps the bolt head side.'),
]
BRACKET = [
    (1, 'Top flange thickness', 'sbTfT', '0', '0 = như cánh trên của dầm.', '0 = same as the beam top flange.'),
    (2, 'Web thickness', 'sbTw', '0', '0 = như bụng dầm.', '0 = same as the beam web.'),
    (3, 'Bottom flange thickness', 'sbTfB', '0', '0 = như cánh dưới của dầm.', '0 = same as the beam bottom flange.'),
    (4, 'Web chamfer', 'sbWebCham', '15', 'Vát hai góc bụng đoạn chờ sát cột (lỗ thoát đường hàn).', 'Chamfers the two bracket web corners next to the column (weld access).'),
    (5, 'Top flange chamfer, Left', 'sbChamTL', 'Yes', 'Vát góc cánh trên sát bụng cột, bên trái (dầm vào bụng cột).', 'Chamfers the top flange corner next to the column web, left (beam into the column web).'),
    (6, 'Top flange chamfer, Right', 'sbChamTR', 'Yes', 'Như trên, bên phải.', 'Same, right side.'),
    (7, 'Bottom flange chamfer, Left', 'sbChamBL', 'Yes', 'Cánh dưới, bên trái.', 'Bottom flange, left.'),
    (8, 'Bottom flange chamfer, Right', 'sbChamBR', 'Yes', 'Cánh dưới, bên phải.', 'Bottom flange, right.'),
    (9, 'Flange re-entrant corner', 'sbFlgCorner', 'Default', 'Kiểu góc lõm khi cánh cắt bậc: Default, Line, Cope, Arc.', 'Re-entrant corner of a notched flange: Default, Line, Cope, Arc.'),
    (10, 'Corner radius', 'sbCornR', '20', 'Bán kính cho góc lõm.', 'Radius of the re-entrant corner.'),
]
COLWEB = [
    (1, 'Top, left', 'sbOffW', '0', 'Khoảng hở giữa cánh trên đoạn chờ và cánh cột, bên trái.', 'Clearance between the bracket top flange and the column flange, left.'),
    (2, 'Top, right', 'sbOffWR', '0', 'Bên phải. 0 = như bên trái.', 'Right side. 0 = same as left.'),
    (3, 'Bottom, left', 'sbOffWB', '0', 'Cánh dưới, bên trái.', 'Bottom flange, left.'),
    (4, 'Bottom, right', 'sbOffWBR', '0', 'Cánh dưới, bên phải. 0 = như bên trái.', 'Bottom flange, right. 0 = same as left.'),
    (5, 'Top: from flange edge', 'sbOffH', '0', 'Cánh trên: khoảng lùi tính từ mép cánh cột.', 'Top flange: set-back from the column flange edge.'),
    (6, 'Bottom: from flange edge', 'sbOffHB', '0', 'Như trên, cho cánh dưới.', 'Same, for the bottom flange.'),
    (7, 'Flange shape at the column', 'sbFlgShape', 'Chamfered', 'Chamfered (vát), Square notch (cắt bậc vuông) hoặc Chamfer + bevel.', 'Chamfered, Square notch or Chamfer + bevel.'),
]
STIFF = [
    (1, 'Thickness', 'sbCsThk', '0', 'Chiều dày gân cột. 0 = như cánh đoạn chờ.', 'Column stiffener thickness. 0 = the bracket flange.'),
    (2, 'Chamfer', 'sbCsCham', '15', 'Vát góc gân; cũng là cỡ vát góc cánh đoạn chờ ở tab Bracket.', 'Stiffener corner chamfer; also the size of the flange corner chamfers on the Bracket tab.'),
    (3, 'Create', 'sbColStif', 'Top and bottom', 'Top and bottom, None, Top only, Bottom only.', 'Top and bottom, None, Top only, Bottom only.'),
    (4, 'Direction', 'sbCsDir', 'Default', 'Default và Along beam: gân theo hướng dầm (theo độ dốc cánh). Square to column: gân vuông góc cấu kiện chính.', 'Default and Along beam: stiffeners follow the beam (flange slope). Square to column: square to the main member.'),
    (5, 'Joint labels in model', 'sbLabels', 'Bold on white', 'Chữ "Joint 1…4" khi nút có từ 2 dầm: Bold on white, Tekla text, Off.', '"Joint 1…4" labels when a node has 2 or more beams: Bold on white, Tekla text, Off.'),
    (6, 'Clear of flange edge', 'sbMsOff', '0', 'Gân dầm chính: lùi vào so với mép cánh.', 'Main beam stiffener: set-back from the flange edge.'),
    (7, 'Clear of flanges', 'sbMsOffH', '0', 'Gân dầm chính: khoảng hở với hai cánh.', 'Main beam stiffener: clearance to the two flanges.'),
    (8, 'Main beam deeper than the bracket', 'sbDeep', 'Gusset', 'Gusset: thêm tấm xiên từ cánh dưới đoạn chờ xuống cánh dưới dầm chính. Nothing: không thêm gì.', 'Gusset: adds a tapered plate from the bracket bottom flange to the main beam bottom flange. Nothing: adds nothing.'),
    (9, 'Gusset thickness', 'sbDeepThk', '0', '0 = như cánh dầm.', '0 = the beam flange.'),
    (10, 'Cap plate offset', 'sbCapOff', '0', 'Đỉnh cột: dịch mép bản đậy so với mặt ngoài cánh cột (dương = nhô ra, âm = thụt vào).', 'Column top: moves the cap plate edges from the outer column flange faces (positive = out, negative = in).'),
]
PARTS = [
    (1, 'Bracket top flange', 'sbT…', 'BRACKET, class 4', 'Cánh trên đoạn chờ.', 'Bracket top flange.'),
    (2, 'Bracket bottom flange', 'sbB…', 'BRACKET, class 4', 'Cánh dưới đoạn chờ.', 'Bracket bottom flange.'),
    (3, 'Bracket web', 'sbW…', 'BRACKET, class 4', 'Bụng đoạn chờ.', 'Bracket web.'),
    (4, 'Column stiffener', 'sbCs…', 'STIFFENER, class 5', 'Gân cột.', 'Column stiffeners.'),
    (5, 'Outer flange plate', 'sbFo…', 'SPLICE_PLATE, class 7', 'Bản ốp cánh ngoài.', 'Outer flange splice plates.'),
    (6, 'Inner flange plate', 'sbFi…', 'SPLICE_PLATE, class 7', 'Bản ốp cánh trong.', 'Inner flange splice plates.'),
    (7, 'Web plate', 'sbWs…', 'SPLICE_PLATE, class 7', 'Hai bản ốp bụng.', 'The two web splice plates.'),
    (8, 'Filler plate', 'sbFl…', 'FILLER, class 8', 'Tấm đệm khi hai bên lệch chiều dày.', 'Filler plates where the two sides differ in thickness.'),
]
WELDS = [
    (1, 'Size (0 = none)', 'sbWeldBr', '8', 'Hàn đoạn chờ vào cột hoặc dầm chính.', 'Bracket to the column or main beam.'),
    (2, 'Size', 'sbWeldFW', '6', 'Hàn bụng đoạn chờ vào hai cánh.', 'Bracket web to its flanges.'),
    (3, 'Size', 'sbWeldCs', '6', 'Hàn gân cột.', 'Column stiffeners.'),
    (4, 'Size', 'sbWeldSt', '6', 'Hàn tấm gusset.', 'Gusset.'),
]

# (id, ten tab, anh, gioi thieu vi, gioi thieu en, bang)
TABS = [
    ('picture', 'Picture', 'dlg-picture.png', 'Chiều dài đoạn chờ, khe hở và kiểu đoạn chờ. Trong ảnh đang chọn Rolled section; mặc định là Built-up plates. Ảnh chụp ở bản 1.08, từ 1.09 nhãn ô là Bracket type (I/H beam).', 'Bracket length, gap and bracket type. The picture shows Rolled section selected; the default is Built-up plates. Captured on 1.08; from 1.09 the label reads Bracket type (I/H beam).', PICTURE),
    ('plates', 'Plates', 'dlg-plates.png', 'Kích thước bản ốp, vẽ trên mặt cắt tại mối nối. Ô để 0 là tự tính theo tiết diện.', 'Splice plate sizes on the section at the splice. 0 = automatic from the section.', PLATES),
    ('web-bolts', 'Web bolts', 'dlg-web-bolts.png', 'Bu-lông của hai bản ốp bụng. Khung Primary bolts là phía đoạn chờ, Secondary bolts là phía dầm; hình bên dưới đặt kích thước.', 'Bolts of the web plates. Primary bolts is the bracket side, Secondary bolts the beam side; the picture below holds the dimensions.', WEB),
    ('flange-bolts', 'Flange bolts', 'dlg-flange-bolts.png', 'Bu-lông của bản ốp cánh, cài riêng với bu-lông bụng. Bố cục giống tab Web bolts.', 'Bolts of the flange plates, set separately from the web bolts. Same layout as Web bolts.', FLANGE),
    ('bracket', 'Bracket', 'dlg-bracket.png', 'Chiều dày ba tấm của đoạn chờ và các góc vát. Không áp dụng khi đoạn chờ là thép hình.', 'Thickness of the three bracket plates and the corner chamfers. Not used with a rolled section bracket.', BRACKET),
    ('column-web', 'Column web', 'dlg-column-web.png', 'Chỉ dùng khi dầm nối vào bụng cột: cánh đoạn chờ tránh hai cánh cột. Không áp dụng khi đoạn chờ là thép hình.', 'Used only for a beam into the column web: how the bracket flanges clear the column flanges. Not used with a rolled section bracket.', COLWEB),
    ('stiffeners', 'Stiffeners', 'dlg-stiffeners.png', 'Gân cột, gân dầm chính, gusset, bản đậy đỉnh cột và nhãn Joint.', 'Column and main beam stiffeners, gusset, cap plate and joint labels.', STIFF),
    ('parts', 'Parts', 'dlg-parts.png', 'Vật liệu, tên, tiền tố, số bắt đầu và class của từng nhóm tấm. Vật liệu mặc định SS400, tiền tố S, số bắt đầu 1. Đoạn chờ thép hình lấy theo dòng Bracket web.', 'Material, name, prefix, start number and class of each plate group. Default material SS400, prefix S, start number 1. A rolled bracket takes the Bracket web row.', PARTS),
    ('welds', 'Welds', 'dlg-welds.png', 'Cỡ đường hàn góc. Các bản ốp chỉ bắt bu-lông, không hàn.', 'Fillet weld sizes. The splice plates are bolted only.', WELDS),
]


def tabs(lang):
    out = []
    for tid, name, img, vi, en, rows in TABS:
        suffix = '' if lang == 'vi' else '-en'
        out.append(f'        <h3 id="tab-{tid}{suffix}">Tab {name}</h3>\n')
        out.append(f'        <p>{vi if lang == "vi" else en}</p>\n')
        out.append(figure(img, f'Splice Bracket (CC10), tab {name}', f'Tab {name}, Tekla 2017'))
        out.append(table(rows, lang))
    suffix = '' if lang == 'vi' else '-en'
    log = '%TEMP%\\iVidLabSpliceBracket.log'
    out.append(f'        <h3 id="tab-about{suffix}">Tab About</h3>\n')
    out.append(f'        <p>{"Số phiên bản, địa chỉ liên hệ và đường dẫn file log" if lang == "vi" else "Version number, contact address and the path of the log file"} (<code>{log}</code>).</p>\n')
    out.append(f'        <h3 id="tab-license{suffix}">Tab License</h3>\n')
    out.append(figure('dlg-license.png', 'Splice Bracket (CC10), tab License', 'Tab License'))
    if lang == 'vi':
        out.append('        <p>Bấm <strong>Copy</strong> để chép <strong>Product Key</strong> (dạng <code>CC10-…</code>), dán vào <a href="https://active.ividlab.com/" target="_blank" rel="noopener">active.ividlab.com</a> để lấy Active Key, dán vào ô <strong>Active Key</strong> rồi bấm <strong>Activate</strong>.</p>\n')
    else:
        out.append('        <p>Click <strong>Copy</strong> to copy the <strong>Product Key</strong> (<code>CC10-…</code>), paste it at <a href="https://active.ividlab.com/" target="_blank" rel="noopener">active.ividlab.com</a> to get the Active Key, paste that into <strong>Active Key</strong> and click <strong>Activate</strong>.</p>\n')
    return ''.join(out)


HISTORY = [
    ('1.16P', '27/12/2026', 'Dec 27, 2026', '<strong>Sửa lỗi Tekla bị treo</strong> sau khi bấm Modify khi hộp thoại đang mở, và hộp thoại nháy liên tục (nên cập nhật ngay nếu dùng bản 1.09P đến 1.15P). Thêm ô chọn <strong>Joint 1-4</strong> để chỉnh riêng từng mối nối. Ô Bracket type không còn tự khoá.', '<strong>Fixes Tekla hanging</strong> after Modify with the dialog open, and the dialog flickering (update if you use 1.09P to 1.15P). Adds a <strong>Joint 1-4</strong> selector to set each splice separately. The Bracket type box is no longer locked automatically.'),
    ('1.15P', '27/12/2026', 'Dec 27, 2026', 'Đỉnh cột có dầm dốc: bản đỉnh ở hai bên cột nay <strong>liền một tấm</strong>, gân cột không còn chồng vào bản đỉnh. Cột thấp hơn nút với dầm dốc không còn thiếu gân hoặc va chạm. Cột PEB Member đặt điểm theo Position option 2 và 4 nay dựng được. Lưu ý: Position option 3 của PEB Member chưa dùng được với liên kết này; nút ngang đỉnh cột với dầm dốc chưa tạo được gân trên.', 'Column top with sloped beams: the cap plate on both sides of the column is now <strong>one plate</strong>, and column stiffeners no longer overlap it. A column ending below the node under a sloped beam no longer loses stiffeners or clashes. PEB Member columns placed with Position option 2 or 4 now build. Note: PEB Member Position option 3 cannot be used with this connection yet; with sloped beams at a node level with the column top, no upper stiffener is created.'),
    ('1.10P', '26/12/2026', 'Dec 26, 2026', 'Sửa một trường hợp tấm đỉnh cột bị cụt khi mép cánh đoạn chờ lệch mép cột rất ít. Chọn ngược dầm và cột nay báo lỗi thay vì dựng mối nối hỏng.', 'Fixes one case of a truncated column cap plate when the bracket flange edge is very slightly off the column edge. Picking beam and column in the wrong order now raises an error instead of building a broken splice.'),
    ('1.09P', '19/12/2026', 'Dec 19, 2026', 'Đoạn chờ thép hình nay <strong>chỉ dùng cho dầm thép hình</strong> (một thanh I/H): dầm PEB Member luôn dựng tấm tổ hợp. Hộp thoại khoá ô Bracket type và Rolled profile khi liên kết đang chọn không có dầm thép hình (ở 1.08P, chọn Rolled section cho dầm PEB thì báo lỗi, hoặc dựng thép hình nếu đã gõ profile).', 'The rolled bracket now applies to <strong>rolled beams only</strong> (one I/H member): PEB Member beams always get welded plates. The dialog locks Bracket type and Rolled profile when the selected connection has no rolled beam (in 1.08P, Rolled section on a PEB beam raised an error, or built a rolled bracket if a profile had been typed).'),
    ('1.08P', '19/12/2026', 'Dec 19, 2026', 'Thêm <strong>đoạn chờ bằng thép hình</strong> (tab Picture, Bracket type = Rolled section). Sửa lỗi có từ 1.07: nút có cả dầm vào cánh cột và dầm vào bụng cột thì cánh đoạn chờ phía bụng bị hở khoảng 95 mm so với bụng cột.', 'Adds a <strong>rolled section bracket</strong> (Picture tab, Bracket type = Rolled section). Fixes a bug present since 1.07: at a node with beams into both the column flange and the column web, the web-side bracket flange stopped about 95 mm short of the web.'),
    ('1.07P', '19/12/2026', 'Dec 19, 2026', 'Hai tab <strong>Web bolts</strong>, <strong>Flange bolts</strong> dựng lại theo kiểu tab bu-lông của Tekla: lỗ ô-van riêng cho phía đoạn chờ và phía dầm, Rotate Slots, khoảng mép riêng cho bản ốp bụng; Hole type Default có chiều dài ô-van thì tạo lỗ slotted. Sửa: Get rồi Modify ghi đè bu-lông bằng mặc định (có ở 1.05P, 1.06P); nút 2 dầm trở lên giữa thân cột làm cột bị cắt; dầm vào dầm chính chọn Along beam ra gân sai hướng; chỉ nhập khoảng cách đường bu-lông cánh ngoài thì bị bỏ qua.', 'The <strong>Web bolts</strong> and <strong>Flange bolts</strong> tabs rebuilt like Tekla bolt tabs: separate slots for the bracket and beam sides, Rotate Slots, own edge distances for the web plates; Hole type Default now makes slotted holes when a slot length is given. Fixes: Get then Modify overwrote bolts with defaults (in 1.05P and 1.06P); a node with 2 or more beams at mid-column cut the column; Along beam on a main beam gave wrongly oriented stiffeners; an outer flange bolt gauge entered on its own was ignored.'),
    ('1.06P', '19/12/2026', 'Dec 19, 2026', 'Ba tab bu-lông và bản ốp kiểu Tekla: <strong>Plates</strong>, <strong>Web bolts</strong>, <strong>Flange bolts</strong>. Bu-lông cánh cài riêng với bu-lông bụng; mối nối tạo bằng bản trước giữ nguyên (cánh theo bụng).', 'Three Tekla-style tabs: <strong>Plates</strong>, <strong>Web bolts</strong>, <strong>Flange bolts</strong>. Flange bolts are set separately from web bolts; splices made with earlier versions are unchanged (flange bolts follow the web bolts).'),
    ('1.05P', '18/12/2026', 'Dec 18, 2026', 'Sửa lỗi bu-lông 933 không có đầu. Hộp thoại mới có hình; thêm tab <strong>Column web</strong>.', 'Fixes 933 bolts drawn without heads. New illustrated dialog; adds the <strong>Column web</strong> tab.'),
    ('1.04P', '18/12/2026', 'Dec 18, 2026', 'Sửa chữ về license: key trả phí, dùng thử 15 ngày.', 'Corrects the license wording: paid key with a 15-day trial.'),
    ('1.03P', '18/12/2026', 'Dec 18, 2026', 'Bản phát hành đầu tiên.', 'First release.'),
]


def history(lang):
    th = ('Phiên bản', 'Ngày', 'Sửa lỗi, nâng cấp') if lang == 'vi' else ('Version', 'Date', 'Fixes and improvements')
    rows = '\n'.join(f'              <tr><td><strong>{v}</strong></td><td>{dv if lang == "vi" else de}</td><td>{tv if lang == "vi" else te}</td></tr>' for v, dv, de, tv, te in HISTORY)
    return (f'        <div class="table-wrap">\n          <table class="version-history">\n'
            f'            <thead><tr><th>{th[0]}</th><th>{th[1]}</th><th>{th[2]}</th></tr></thead>\n'
            f'            <tbody>\n{rows}\n            </tbody>\n          </table>\n        </div>\n')


VI = f'''      <div data-lang="vi">
        <header class="article-hero">
          <div class="eyebrow">Tekla Component // Mối nối dầm qua đoạn chờ</div>
          <h1>{TITLE_VI}</h1>
          <p class="lead">Một đoạn dầm chờ (bracket) hàn xưởng vào cột hoặc dầm chính, nối với dầm bằng bản ốp cánh ngoài và trong, hai bản ốp bụng, tấm đệm và bu-lông. Chọn cấu kiện chính và 1 đến 4 dầm là có cả mối nối.</p>
          <ul class="meta-row"><li>Phiên bản 1.16P</li><li>Tekla 2016 trở lên</li><li>Dùng thử 15 ngày</li></ul>
          <div class="cta-row"><a class="btn btn--primary" href="#tai-ve">⬇ Tải Splice Bracket (CC10)</a><a class="btn btn--ghost" href="#lich-su">Lịch sử phiên bản</a></div>
        </header>

        <div class="callout">
          <p><strong>Tóm tắt nhanh</strong></p>
          <ul>
            <li><strong>Dầm vào cánh hoặc bụng cột</strong>, <strong>dầm phụ vào dầm chính</strong>, <strong>đỉnh cột 1 đến 4 dầm</strong>.</li>
            <li>Đoạn chờ bằng <strong>tấm tổ hợp hàn</strong> hoặc, với dầm thép hình, <strong>một thanh I/H</strong>.</li>
            <li>Dầm, cột là <strong>PEB Member</strong> hoặc part tiết diện <strong>I / H</strong> thẳng, đối xứng.</li>
            <li><strong>Bản ốp và bu-lông tự tính theo tiết diện</strong>: ô để 0 là tự động.</li>
            <li>Bu-lông cánh và bu-lông bụng cài riêng; tự thêm tấm đệm khi đoạn chờ và dầm lệch chiều dày.</li>
            <li>Component <strong>không kiểm tra chịu lực</strong>.</li>
          </ul>
        </div>

{figure('tekla-moi-noi.png', 'Dầm I nối vào bụng cột qua đoạn chờ, bản ốp và bu-lông', 'Dầm vào bụng cột, kích thước mặc định (Tekla 2017)')}
        <h2 id="bai-toan">1. Bài toán</h2>
        <p>Nhiều công trình không bắt dầm trực tiếp vào mặt cột mà hàn sẵn một đoạn chờ ở xưởng, rồi nối dầm ngoài công trường bằng bản ốp và bu-lông. Dựng tay đoạn chờ, các bản ốp, tấm đệm và từng nhóm bu-lông cho mỗi nút vừa lâu vừa dễ sai khi đổi tiết diện. Splice Bracket dựng cả cụm từ vài lần bấm và tính lại khi cấu kiện thay đổi.</p>

        <h2 id="cach-dung">2. Cách dùng</h2>
        <ol class="steps">
          <li>Mở bảng <strong>Applications &amp; components</strong>, gõ <code>CC10</code> và chọn <strong>Splice Bracket (CC10)</strong>.</li>
          <li>Chọn <strong>cấu kiện chính</strong>: cột hoặc dầm chính.</li>
          <li>Chọn <strong>1 đến 4 dầm</strong>, rồi bấm chuột giữa.</li>
          <li>Cần chỉnh thì mở hộp thoại của liên kết, sửa và bấm <strong>Modify</strong>.</li>
        </ol>
        <p>Hai cấu kiện đã có Splice Bracket thì component không tạo liên kết trùng.</p>

        <h2 id="kieu-lien-ket">3. Các trường hợp nối</h2>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Trường hợp</th><th>Component dựng gì</th></tr></thead>
            <tbody>
              <tr><td><strong>Dầm vào cánh cột</strong></td><td>Đoạn chờ hàn vào cánh cột; gân cột ở cao độ hai cánh đoạn chờ.</td></tr>
              <tr><td><strong>Dầm vào bụng cột</strong></td><td>Cánh đoạn chờ nằm giữa hai cánh cột, vát hoặc cắt bậc theo tab Column web; gân phía sau bụng cột.</td></tr>
              <tr><td><strong>Dầm phụ vào dầm chính</strong></td><td>Đoạn chờ tựa bụng dầm chính, khoét theo cánh; có gân dầm chính. Dầm chính cao hơn thì thêm tấm gusset.</td></tr>
              <tr><td><strong>Đỉnh cột</strong></td><td>Dầm bằng hoặc cao hơn đỉnh cột: cánh trên đoạn chờ làm bản đậy đỉnh cột; cột thấp hơn được kéo dài (Fit part end) lên tới cánh trên.</td></tr>
              <tr><td><strong>2 đến 4 dầm</strong></td><td>Mỗi dầm một mối nối; khi nút ở đỉnh cột thì cánh trên gộp thành một tấm (giữa thân cột thì cột giữ nguyên); mỗi mối nối chỉnh riêng được: ở góc dưới phải các tab Plates, Web bolts, Flange bolts, Bracket, Column web chọn <strong>Joint 2, 3 hoặc 4</strong> rồi nhập ô cần khác, ô để trống theo Joint 1 (chiều dài đoạn chờ ở tab Picture). Tấm đỉnh cột vẫn dùng chung cho cả nút. Trên model có chữ Joint 1…4.</td></tr>
            </tbody>
          </table>
        </div>

{figure('model-canh-cot.png', 'Dầm vào cánh cột, có gân cột', 'Dầm vào cánh cột, có gân cột (Tekla 2017)')}{figure('model-dam-phu.png', 'Dầm phụ vào dầm chính cao hơn, có gusset', 'Dầm phụ vào dầm chính cao hơn, có gusset (Tekla 2017)')}{figure('model-2-dam.png', 'Hai dầm vào bụng cột, giữa thân cột', 'Hai dầm vào bụng cột, giữa thân cột (Tekla 2017)')}{figure('model-dinh-cot.png', 'Hai dầm trên đỉnh cột', 'Hai dầm trên đỉnh cột (Tekla 2017)')}
        <h3 id="thep-hinh">Đoạn chờ bằng thép hình</h3>
        <p>Kiểu này chỉ dùng cho <strong>dầm thép hình</strong> (một thanh I/H). Ở tab Picture chọn <strong>Bracket type (I/H beam) = Rolled section</strong> thì đoạn chờ là một thanh I/H thay cho tấm tổ hợp. Vào cánh cột thì thanh được cắt tại mặt cột; vào dầm chính thì tự khoét quanh cánh dầm chính; vào bụng cột thì cắt phần cánh vướng cánh cột và khoét quanh gân cột có sẵn.</p>
{figure('model-thep-hinh.png', 'Đoạn chờ thép hình ở bốn kiểu liên kết', 'Đoạn chờ thép hình: vào cánh cột (trên trái), bụng cột (trên phải), dầm chính cao hơn (dưới trái), dầm chính cùng chiều cao (dưới phải). Tekla 2017')}
        <ul>
          <li>Profile phải là I/H đối xứng, cao và rộng lệch dầm tối đa 3 mm.</li>
          <li>Dầm PEB Member (tổ hợp hoặc vát) luôn dựng tấm tổ hợp; hai ô Bracket type và Rolled profile không có tác dụng với dầm này.</li>
          <li>Nút nhiều dầm xét từng dầm: dầm thép hình ra đoạn chờ thép hình, dầm PEB ra tấm tổ hợp.</li>
          <li>Cột thấp hơn mặt trên dầm (dầm đè đầu cột) thì không dựng được, hãy dùng tấm tổ hợp.</li>
        </ul>

        <h2 id="tu-dong">4. Phần tự động</h2>
        <ul>
          <li>Bản ốp cánh rộng bằng cánh; chiều dày là tấm tiêu chuẩn nhỏ nhất không mỏng hơn cánh.</li>
          <li>Bản ốp bụng cao theo khoảng trống giữa hai cánh; số hàng bu-lông theo chiều cao đó.</li>
          <li>Đoạn chờ và dầm lệch chiều dày từ khoảng 1 mm thì thêm tấm đệm.</li>
          <li>Bản ốp sắp chạm cấu kiện chính thì tự tăng chiều dài đoạn chờ và báo cảnh báo.</li>
          <li>Cánh quá hẹp thì bỏ bản ốp trong; bụng quá thấp để bắt bu-lông thì báo lỗi, không dựng.</li>
        </ul>

        <h2 id="hop-thoai">5. Hộp thoại</h2>
        <p>Số đỏ trên ảnh trùng số trong bảng của tab đó.</p>
{tabs('vi')}
        <h2 id="luu-y">6. Lưu ý</h2>
        <ul>
          <li>Kích thước tự động chỉ theo cấu tạo. Người thiết kế phải tự kiểm khả năng chịu lực.</li>
          <li>Dầm chính cao hơn mới có kiểu Gusset; chưa có kiểu Haunch, Straight và chưa có deck plate.</li>
          <li>Dầm phụ <strong>xiên trên mặt bằng</strong> vào dầm chính chưa được hỗ trợ trọn vẹn: thử ở góc 27° còn va chạm giữa bản của đoạn chờ và dầm chính, cần kiểm tra và chỉnh tay.</li>
          <li>Component luôn nối qua đoạn chờ, không dùng để nối thẳng hai đoạn dầm với nhau.</li>
          <li>Mới chạy thử trên <strong>Tekla 2017</strong>. Gặp vấn đề trên phiên bản khác, vui lòng gửi file log ở tab About để chúng tôi sửa.</li>
        </ul>

        <h2 id="cai-dat">7. Cài đặt và kích hoạt</h2>
        <ol class="steps">
          <li>Ở mục <a href="#tai-ve">Tải về</a> bên dưới, chọn phiên bản Tekla đang dùng để tải gói <code>.tsep</code> (từ Tekla 2016 trở lên).</li>
          <li>Nếu đã cài bản cũ, gỡ bản cũ trong <strong>Tekla Extension Manager</strong> trước.</li>
          <li>Nhấp đúp file <code>.tsep</code>, tick phiên bản Tekla rồi bấm <strong>Import</strong>. Gói được cài khi Tekla khởi động lần tiếp theo.</li>
        </ol>
        <p><strong>Chưa kích hoạt:</strong> chèn component sẽ hiện thông báo rồi mở sẵn hộp thoại ở tab <strong>License</strong>. Chưa có Active Key thì component không dựng chi tiết.</p>
        <p><strong>Dùng thử 15 ngày</strong> (mỗi máy một lần): chép Product Key ở tab License, dán vào <a href="https://active.ividlab.com/" target="_blank" rel="noopener">active.ividlab.com</a> để lấy Active Key, rồi dán vào tab License và bấm <strong>Activate</strong>. Xem <a href="/tekla/component/kich-hoat.html">hướng dẫn kích hoạt có hình từng bước</a>. Muốn dùng lâu dài, liên hệ <a href="mailto:ividlab.com@gmail.com">ividlab.com@gmail.com</a>. Key gắn với từng máy.</p>

        <h2 id="lich-su">8. Lịch sử phiên bản</h2>
        <p>Mới nhất ở trên.</p>
{history('vi')}      </div>

'''

EN = f'''      <div data-lang="en" lang="en">
        <header class="article-hero">
          <div class="eyebrow">Tekla Component // Bracket splice</div>
          <h1>{TITLE_EN}</h1>
          <p class="lead">A shop-welded bracket stub on a column or main beam, spliced to the beam with outer and inner flange plates, two web plates, filler plates and bolts. Pick the main member and 1 to 4 beams to get the whole joint.</p>
          <ul class="meta-row"><li>Version 1.16P</li><li>Tekla 2016 or newer</li><li>15-day trial</li></ul>
          <div class="cta-row"><a class="btn btn--primary" href="#tai-ve">⬇ Download Splice Bracket (CC10)</a><a class="btn btn--ghost" href="#version-history">Version history</a></div>
        </header>

        <div class="callout">
          <p><strong>At a glance</strong></p>
          <ul>
            <li><strong>Beam to column flange or web</strong>, <strong>secondary to main beam</strong>, <strong>column top with 1 to 4 beams</strong>.</li>
            <li>The bracket is <strong>welded plates</strong> or, for rolled beams, <strong>one I/H section</strong>.</li>
            <li>Members are <strong>PEB Members</strong> or straight, symmetric <strong>I / H</strong> parts.</li>
            <li><strong>Splice plates and bolts sized from the section</strong>: 0 means automatic.</li>
            <li>Flange and web bolts are set separately; filler plates are added where bracket and beam differ.</li>
            <li>The component <strong>does not check strength</strong>.</li>
          </ul>
        </div>

{figure('tekla-moi-noi.png', 'I beam spliced to a column web through a bracket, with cover plates and bolts', 'Beam to column web, default sizes (Tekla 2017)')}
        <h2 id="problem">1. The problem</h2>
        <p>Many jobs do not bolt the beam to the column face: a stub is welded in the shop and the beam is spliced on site with cover plates and bolts. Modelling the stub, plates, fillers and every bolt group by hand is slow and easy to get wrong when a section changes. Splice Bracket builds the whole set in a few clicks and recalculates it when the members change.</p>

        <h2 id="how-to-use">2. How to use it</h2>
        <ol class="steps">
          <li>Open <strong>Applications &amp; components</strong>, type <code>CC10</code> and choose <strong>Splice Bracket (CC10)</strong>.</li>
          <li>Pick the <strong>main member</strong>: a column or a main beam.</li>
          <li>Pick <strong>1 to 4 beams</strong>, then press the middle mouse button.</li>
          <li>To adjust, open the connection dialog, edit and click <strong>Modify</strong>.</li>
        </ol>
        <p>A second Splice Bracket is not created between members that already have one.</p>

        <h2 id="kinds">3. Cases</h2>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Case</th><th>What is built</th></tr></thead>
            <tbody>
              <tr><td><strong>Beam to column flange</strong></td><td>Bracket welded to the flange; column stiffeners at both bracket flange levels.</td></tr>
              <tr><td><strong>Beam to column web</strong></td><td>Bracket flanges between the column flanges, chamfered or notched per the Column web tab; stiffeners behind the web.</td></tr>
              <tr><td><strong>Secondary to main beam</strong></td><td>Bracket against the main web, coped around its flanges, with a main beam stiffener; a gusset if the main beam is deeper.</td></tr>
              <tr><td><strong>Column top</strong></td><td>Beam level with or above the top: the bracket top flange becomes the cap plate; a shorter column is extended (Fit part end) up to it.</td></tr>
              <tr><td><strong>2 to 4 beams</strong></td><td>One splice per beam; at a column top the top flanges merge into one plate (at mid-column the column is kept whole); each splice can be set separately: pick <strong>Joint 2, 3 or 4</strong> at the bottom right of the Plates, Web bolts, Flange bolts, Bracket and Column web tabs and fill only what differs; blank follows Joint 1 (bracket length is on the Picture tab). The column cap plate stays shared by the node. Joint 1…4 labels are shown in the model.</td></tr>
            </tbody>
          </table>
        </div>

{figure('model-canh-cot.png', 'Beam into the column flange, with column stiffeners', 'Beam into the column flange, with column stiffeners (Tekla 2017)')}{figure('model-dam-phu.png', 'Secondary beam into a deeper main beam, with gusset', 'Secondary beam into a deeper main beam, with gusset (Tekla 2017)')}{figure('model-2-dam.png', 'Two beams into the column web, at mid-column', 'Two beams into the column web, at mid-column (Tekla 2017)')}{figure('model-dinh-cot.png', 'Two beams on a column top', 'Two beams on a column top (Tekla 2017)')}
        <h3 id="rolled">Rolled section bracket</h3>
        <p>This applies to <strong>rolled beams</strong> (one I/H member) only. On the Picture tab, <strong>Bracket type (I/H beam) = Rolled section</strong> makes the bracket one I/H member instead of welded plates. On a column flange it is cut at the column face; on a main beam it is coped around the main beam flanges; on a column web the flange parts that hit the column flanges are cut and it is notched around existing column stiffeners.</p>
{figure('model-thep-hinh.png', 'Rolled section bracket in four cases', 'Rolled bracket: column flange (top left), column web (top right), deeper main beam (bottom left), main beam of equal depth (bottom right). Tekla 2017')}
        <ul>
          <li>The profile must be a symmetric I/H whose depth and width differ from the beam by 3 mm at most.</li>
          <li>PEB Member beams (built-up or tapered) always get welded plates; the Bracket type and Rolled profile boxes have no effect on them.</li>
          <li>At a node with several beams each one is judged on its own: rolled beams get a rolled bracket, PEB beams welded plates.</li>
          <li>A column lower than the beam top (beam over the column end) cannot be built this way; use welded plates.</li>
        </ul>

        <h2 id="automatic">4. What is automatic</h2>
        <ul>
          <li>Flange plates are as wide as the flange, in the smallest standard thickness not thinner than the flange.</li>
          <li>Web plate height follows the clear web depth, and the number of bolt rows follows the height.</li>
          <li>Filler plates are added when bracket and beam differ in thickness by about 1 mm or more.</li>
          <li>If the splice plates would touch the main member, the bracket is lengthened and a warning is shown.</li>
          <li>Inner plates are omitted on a narrow flange; a web too shallow for bolts raises an error and nothing is built.</li>
        </ul>

        <h2 id="dialog">5. The dialog</h2>
        <p>The red numbers on a picture match the table of that tab.</p>
{tabs('en')}
        <h2 id="notes">6. Notes</h2>
        <ul>
          <li>Automatic sizes follow detailing rules only. The designer must check capacity.</li>
          <li>For a deeper main beam only the Gusset type exists; no Haunch or Straight type and no deck plate yet.</li>
          <li>A secondary beam <strong>skewed in plan</strong> to the main beam is not fully supported: at 27° one bracket plate still clashes with the main beam, so check and adjust by hand.</li>
          <li>The component always splices through a bracket; it does not join two beam segments directly.</li>
          <li>Tested on <strong>Tekla 2017</strong> only so far. If something fails on another version, please send us the log file shown on the About tab.</li>
        </ul>

        <h2 id="install">7. Installing and activating</h2>
        <ol class="steps">
          <li>In <a href="#tai-ve">Download</a> below, choose your Tekla version to get the <code>.tsep</code> package (Tekla 2016 or newer).</li>
          <li>If an older version is installed, remove it in <strong>Tekla Extension Manager</strong> first.</li>
          <li>Double-click the <code>.tsep</code>, tick your Tekla version and click <strong>Import</strong>. It installs the next time Tekla starts.</li>
        </ol>
        <p><strong>Not activated:</strong> inserting the component shows a message and opens the dialog on the <strong>License</strong> tab. Without an Active Key nothing is built.</p>
        <p><strong>15-day trial</strong> (once per machine): copy the Product Key on the License tab, paste it at <a href="https://active.ividlab.com/" target="_blank" rel="noopener">active.ividlab.com</a> to get an Active Key, paste it into the License tab and click <strong>Activate</strong>. See the <a href="/tekla/component/kich-hoat.html">step-by-step activation guide</a>. For long-term use, contact <a href="mailto:ividlab.com@gmail.com">ividlab.com@gmail.com</a>. A key is tied to one machine.</p>

        <h2 id="version-history">8. Version history</h2>
        <p>Newest first.</p>
{history('en')}      </div>

'''

main_open = '''<main class="page">
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <a href="/">iViDLab</a><span aria-hidden="true">›</span><a href="/tekla-component/">Tekla App &amp; Component</a><span aria-hidden="true">›</span><span lang="vi" data-lang="vi">Splice Bracket (CC10)</span><span lang="en" data-lang="en">Splice Bracket (CC10)</span>
    </nav>

    <article class="article">
'''
page = head + header + main_open + VI + EN + tail.replace('downloads-peb-bracket.json', 'downloads-splice-bracket.json')
io.open(C + 'splice-bracket.html', 'w', encoding='utf-8', newline='\n').write(page)
print('ok', len(page))
