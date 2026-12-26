"""Rebuild the licensed, renamed web subset after changing Korean copy.
Requires fonttools and brotli: python -m pip install fonttools brotli.
"""
from pathlib import Path
import hashlib
import re
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

root = Path(__file__).resolve().parent.parent
text = ''.join(chr(i) for i in range(32, 127))
for path in (root / 'src').rglob('*'):
    if path.suffix in {'.svelte', '.ts'}:
        text += path.read_text(encoding='utf-8')
font = TTFont(root / 'scripts/fonts/SUIT-Variable.woff2')
options = subset.Options()
options.flavor = 'woff2'
subsetter = subset.Subsetter(options=options)
subsetter.populate(text=text)
subsetter.subset(font)
# The site uses Regular through Black. Keep those weights variable, with
# Regular as the fallback when a renderer can only draw the default instance.
instantiateVariableFont(font, {'wght': (400, 400, 900)}, inplace=True)
weight = next(axis for axis in font['fvar'].axes if axis.axisTag == 'wght')
if weight.defaultValue != 400 or font['OS/2'].usWeightClass != 400:
    raise RuntimeError('The default text weight must be Regular (400)')
# Respect the original SUIT Reserved Font Name for the modified font.
for record in font['name'].names:
    if record.nameID in (1, 2, 3, 4, 6, 16, 17):
        value = 'Regular' if record.nameID in (2, 17) else 'A2OSansSubset' if record.nameID == 6 else 'A2O Sans Subset'
        record.string = value.encode(record.getEncoding())
font.flavor = 'woff2'
font.save(root / 'static/fonts/A2OSans-Subset.woff2')
font_path = root / 'static/fonts/A2OSans-Subset.woff2'
version = hashlib.sha256(font_path.read_bytes()).hexdigest()[:12]
stylesheet = root / 'src/lib/styles.css'
style = stylesheet.read_text(encoding='utf-8')
style, count = re.subn(r"url\('/fonts/A2OSans-Subset\.woff2(?:\?v=[a-f0-9]+)?'\)",
                       f"url('/fonts/A2OSans-Subset.woff2?v={version}')", style)
if count != 1:
    raise RuntimeError('Expected one subset font URL in the stylesheet')
stylesheet.write_text(style, encoding='utf-8', newline='\n')
document = root / 'src/app.html'
html = document.read_text(encoding='utf-8')
html, count = re.subn(r'href="/fonts/A2OSans-Subset\.woff2(?:\?v=[a-f0-9]+)?"',
                      f'href="/fonts/A2OSans-Subset.woff2?v={version}"', html)
if count != 1:
    raise RuntimeError('Expected one subset font preload in app.html')
document.write_text(html, encoding='utf-8', newline='\n')
print('Web subset:', font_path.stat().st_size, 'bytes; version:', version)
