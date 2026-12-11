"""Tai font tu Google Fonts ve public/fonts/ va viet public/fonts/fonts.css (chay tay, khong nam trong build).

Website khong goi Google Fonts luc khach xem trang (de khong gui IP khach ra nuoc ngoai), nen font phai luu san.
Can them font/do dam moi: sua URL ben duoi, chay  python -I scripts/fetch-fonts.py public/fonts  roi commit.
Chi giu bo ky tu vietnamese, latin-ext, latin.
"""
import os, re, sys, urllib.request
from collections import defaultdict

out = sys.argv[1]
UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36'
URL = ('https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,400'
       '&family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700;800'
       '&family=Plus+Jakarta+Sans:wght@600;700;800;900&display=swap')
SUBSETS = ('vietnamese', 'latin-ext', 'latin')


def get(u):
    return urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': UA}), timeout=30).read()


css = get(URL).decode('utf-8')
faces = []
for subset, block in re.findall(r'/\* ([a-z-]+) \*/\s*(@font-face \{.*?\})', css, re.S):
    if subset in SUBSETS:
        fam = re.search(r"font-family: '([^']+)'", block).group(1)
        style = re.search(r'font-style: (\w+)', block).group(1)
        wt = re.search(r'font-weight: (\d+)', block).group(1)
        url = re.search(r'url\((https://fonts\.gstatic\.com/[^)]+\.woff2)\)', block).group(1)
        faces.append((fam, style, wt, subset, url, block))

weights = defaultdict(set)  # font bien thien (variable): mot file dung cho moi do dam
for fam, style, wt, subset, url, _ in faces:
    weights[url].add(wt)

names, total, keep = {}, 0, []
for fam, style, wt, subset, url, block in faces:
    if url not in names:
        w = 'var' if len(weights[url]) > 1 else wt
        names[url] = f"{fam.lower().replace(' ', '-')}-{style}-{w}-{subset}.woff2"
        data = get(url)
        assert data[:4] == b'wOF2', url
        with open(os.path.join(out, names[url]), 'wb') as f:
            f.write(data)
        total += len(data)
    keep.append(block.replace(url, '/fonts/' + names[url]))

head = ('/* Font tu luu tren ividlab.com (khong tai tu Google Fonts de khong gui IP khach ra ngoai).\n'
        '   Be Vietnam Pro, Inter, JetBrains Mono, Plus Jakarta Sans: SIL Open Font License 1.1.\n'
        '   Chi giu cac bo ky tu vietnamese, latin-ext, latin. Tao lai: python -I scripts/fetch-fonts.py public/fonts. */\n')
with open(os.path.join(out, 'fonts.css'), 'w', encoding='utf-8', newline='\n') as f:
    f.write(head + '\n'.join(keep) + '\n')
print(f'{len(keep)} @font-face, {len(names)} file woff2, {total / 1024:.0f} KB')
