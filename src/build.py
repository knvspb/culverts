"""Rebuild the offline application from the original supplied presentation."""
from pathlib import Path
from zipfile import ZipFile
from base64 import b64encode
src = Path(__file__).resolve().parent
root = src.parent
pptx = next((root / 'materials').glob('Лекция 2*.pptx'))
html = (src / 'interface.html').read_text(encoding='utf-8')
for key, name in [('MODEL','model.js'),('EXCEL','excel.js')]:
    html = html.replace('/*'+key+'*/',(src/name).read_text(encoding='utf-8'))
with ZipFile(pptx) as z:
    for key, name, mime in [('PHI','image89.png','png'),('RAIN','image98.png','png'),('SNOW','image102.jpeg','jpeg')]:
        url = 'data:image/'+mime+';base64,'+b64encode(z.read('ppt/media/'+name)).decode('ascii')
        html = html.replace('/*'+key+'*/',url)
(root/'index.html').write_text(html,encoding='utf-8')
